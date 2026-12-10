using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// M3 core loop, full-screen over the gym: onboarding → plan → check-in → warm-up → session → finish.
// Same steps and words as the web app's screens (Onboarding, PlanScreen, CheckIn, Warmup, Session, Finish).
public partial class Flow : MonoBehaviour
{
    Town town; UIDocument doc; VisualElement root, screen; Toaster toaster;
    public bool IsOpen => screen != null && screen.style.display == DisplayStyle.Flex;

    public static Flow Create(Town t)
    {
        var doc = MakeDocument("Flow"); doc.panelSettings.sortingOrder = 10;
        var f = doc.gameObject.AddComponent<Flow>(); f.town = t; f.doc = doc;
        doc.gameObject.SetActive(true);
        return f;
    }

    void Start()
    {
        root = doc.rootVisualElement; root.pickingMode = PickingMode.Ignore; Theme(root);
        screen = Fill(new VisualElement()); screen.style.backgroundColor = Base; screen.style.display = DisplayStyle.None; root.Add(screen);
        toaster = new Toaster(root, 24);
        if (!Store.Onboarded) Onboarding(1);
    }

    void Update()
    {
        toaster?.Tick(); TickGps(); TickMission();
        if (rest > 0 && restBar != null)
        {
            rest -= Time.deltaTime;
            if (rest <= 0) { rest = 0; restBar.style.display = DisplayStyle.None; toaster.Show("Rest done. Next set!"); }
            else { restTime.text = Clock(rest); restFill.style.width = new Length(100 * (1 - rest / restTotal), LengthUnit.Percent); }
        }
    }

    public void Open()
    {
        if (!Store.Onboarded) Onboarding(1);
        else if (active != null) SessionScreen();
        else PlanScreen();
    }
    void Close() { screen.style.display = DisplayStyle.None; screen.Clear(); town?.RefreshHud(); }

    // ---- screen frame: top bar, scrolling body, bottom buttons ----
    (VisualElement body, VisualElement bottom) Frame(string title, Action back)
    {
        screen.Clear(); screen.style.display = DisplayStyle.Flex;
        screen.style.paddingTop = 28; screen.style.paddingLeft = screen.style.paddingRight = 16; screen.style.paddingBottom = 20;
        var bar = Row(); bar.style.marginBottom = 10;
        if (back != null) { bar.Add(Round("<", back)); bar.Children().First().style.marginRight = 10; }
        if (title != null) { var t = H1(title); t.style.fontSize = 22; bar.Add(t); }
        screen.Add(bar);
        var body = new ScrollView(); body.style.flexGrow = 1; screen.Add(body);
        var bottom = new VisualElement(); bottom.style.paddingTop = 8; screen.Add(bottom);
        return (body.contentContainer, bottom);
    }
    static Button Choice(string label, string sub, bool on, Action click)
    {
        var b = new Button(click) { text = "" }; Outline(b, 2, on ? Volt : Line); Radius(b, 20); Pad(b, 12, 14);
        b.style.marginLeft = b.style.marginRight = 0; b.style.marginBottom = 8; b.style.alignItems = Align.FlexStart;
        b.style.backgroundColor = on ? new Color(Volt.r, Volt.g, Volt.b, 0.14f) : CardBg;
        var l = Para(label, 16); l.style.unityFontDefinition = new StyleFontDefinition(FontDefinition.FromFont(BodyBlack)); b.Add(l);
        if (sub != null) b.Add(Sub(sub));
        return b;
    }
    static VisualElement Wrap() { var r = Row(); r.style.flexWrap = UnityEngine.UIElements.Wrap.Wrap; return r; }
    static VisualElement Spaced(VisualElement e, float right = 8, float bottom = 8) { e.style.marginRight = right; e.style.marginBottom = bottom; return e; }

    // ================= Onboarding (F1): 5 steps =================
    static readonly (string id, string label, string sub)[] Goals = { ("consistent", "Show up consistently", "Build the habit first. Kara’s favorite."), ("muscle", "Build muscle", "Get bigger and stronger"), ("lose", "Get fitter", "Move more, feel stronger"), ("healthy", "Stay healthy", "Feel good, move well") };
    static readonly (string id, string label, string sub)[] Styles = { ("gym", "Gym", "Machines and free weights"), ("home", "Home basics", "Nothing, or a band and a chair"), ("cali", "Calisthenics", "Bodyweight skills, a bar helps") };
    static readonly (string id, string q)[] Screener = { ("heart", "Heart condition?"), ("bp", "High blood pressure?"), ("joint", "Joint or back problem?"), ("preg", "Pregnant?"), ("dizzy", "Dizziness or chest pain when active?") };
    static readonly Dictionary<string, string> Voice = new() { ["gentle"] = "Hi! We’ll go at your pace. Every bit of movement counts.", ["normal"] = "Hey! I’ll keep you showing up. Don’t you dare run.", ["savage"] = "Your couch is not your friend. I am. Let’s go." };
    static readonly Dictionary<string, string> Short = new() { ["full_a"] = "Full", ["full_b"] = "Full", ["upper_a"] = "Upper", ["upper_b"] = "Upper", ["lower_a"] = "Legs", ["lower_b"] = "Legs", ["legs"] = "Legs", ["push"] = "Push", ["pull"] = "Pull" };

    string goal = "consistent", experience = "some", voice = "normal"; List<int> slots = Splits.ByDays[4].slots.ToList();
    readonly List<string> styles = new() { "gym" }; readonly HashSet<string> screener = new();
    bool AnyYes => screener.Count > 0;

    void Onboarding(int step)
    {
        var (body, bottom) = Frame(null, step > 1 ? () => Onboarding(step - 1) : null);
        body.Add(Eyebrow($"Step {step} of 5{(step == 1 ? " · I’m Kara" : "")}"));
        switch (step)
        {
            case 1:
                body.Add(H1("What’s your main goal?")); body.Add(Gap(12));
                foreach (var g in Goals) body.Add(Choice(g.label, g.sub, goal == g.id, () => { goal = g.id; Onboarding(1); }));
                break;
            case 2:
                body.Add(H1("How many days a week can you train?")); body.Add(Sub("Fewer days you keep beats more you skip.")); body.Add(Gap(12));
                var nums = Row();
                foreach (var n in new[] { 2, 3, 4, 5, 6 }) { var p = Pill(n.ToString(), slots.Count == n, () => { slots = Splits.ByDays[n].slots.ToList(); Onboarding(2); }); p.style.flexGrow = 1; nums.Add(Spaced(p, 6, 0)); }
                body.Add(nums); body.Add(Gap(12));
                var card = Card(); var keys = Splits.ByDays[slots.Count].days;
                card.Add(Eyebrow("Kara picks for you")); card.Add(Para(Splits.ByDays[slots.Count].name, 20)); card.Add(Sub("Tap a day to train or rest on it.")); card.Add(Gap(8));
                var week = Row();
                for (int i = 0; i < 7; i++)
                {
                    int d = i; var k = slots.Contains(i) ? keys[slots.IndexOf(i)] : null;
                    var b = Pill($"{PlanBuilder.Weekdays[i]}\n{(k != null ? Short[k] : "Rest")}", k != null, () => TapDay(d)); b.style.flexGrow = 1; b.style.minHeight = 56; Pad(b, 4, 2);
                    b.Q<Label>().style.fontSize = 11; b.Q<Label>().style.unityTextAlign = TextAnchor.MiddleCenter; week.Add(Spaced(b, 3, 0));
                }
                card.Add(week); card.Add(Gap(8));
                foreach (var t in WeekTips.For(slots, keys)) card.Add(Para((t.kind == "good" ? "✓ " : t.kind == "warn" ? "! " : "• ") + t.text, 13));
                body.Add(card);
                break;
            case 3:
                body.Add(H1("How do you train?")); body.Add(Sub("Pick one or more.")); body.Add(Gap(12));
                foreach (var s in Styles) body.Add(Choice(s.label, s.sub, styles.Contains(s.id), () => { if (!styles.Remove(s.id)) styles.Add(s.id); Onboarding(3); }));
                var ex = Wrap(); ex.Add(Spaced(LabelText("Experience")));
                foreach (var (id, l) in new[] { ("new", "New"), ("some", "Some"), ("experienced", "Experienced") }) ex.Add(Spaced(Pill(l, experience == id, () => { experience = id; Onboarding(3); })));
                body.Add(ex);
                break;
            case 4:
                body.Add(H1("Quick safety check")); body.Add(Sub("Stays on your phone.")); body.Add(Gap(12));
                foreach (var (id, q) in Screener)
                {
                    var r = Row(); r.style.marginBottom = 8; var t = Para(q); t.style.flexGrow = 1; t.style.flexShrink = 1; r.Add(t);
                    r.Add(Spaced(Pill("No", !screener.Contains(id), () => { screener.Remove(id); Onboarding(4); }), 6, 0));
                    r.Add(Pill("Yes", screener.Contains(id), () => { screener.Add(id); Onboarding(4); }));
                    body.Add(r);
                }
                if (AnyYes) { var w = Card(true); w.style.backgroundColor = Hex(0x5A2A12); w.Add(Para("Check with a doctor before hard training. We’ll start you in gentle mode. You can change it later.")); body.Add(w); }
                body.Add(Gap(8)); body.Add(Sub("Carabuff gives general guidance, not medical advice."));
                break;
            case 5:
                if (AnyYes) voice = "gentle";
                var kc = Card(true); kc.style.alignItems = Align.Center;
                kc.Add(Para(Voice[voice], 16)); kc.Add(Gap(8)); kc.Add(H1("Meet Kara")); kc.Add(Eyebrow("Your gym buddy. How should Kara talk to you?"));
                body.Add(kc); body.Add(Gap(12));
                var vr = Row();
                foreach (var v in new[] { "gentle", "normal", "savage" })
                {
                    var p = Pill(char.ToUpper(v[0]) + v.Substring(1), voice == v, () => { if (!AnyYes || v == "gentle") { voice = v; Onboarding(5); } });
                    p.style.flexGrow = 1; p.SetEnabled(!AnyYes || v == "gentle"); vr.Add(Spaced(p, 6, 0));
                }
                body.Add(vr);
                break;
        }
        bottom.Add(Btn(step == 5 ? "See my plan" : step == 4 ? "Continue" : "Next", Kind.Primary, () =>
        {
            if (step == 3 && styles.Count == 0) { toaster.Show("Pick at least one way you train.", ToastKind.Warn); return; }
            if (step < 5) { Onboarding(step + 1); return; }
            var db = Store.Db;
            db.profile = new Profile { createdAt = DateTime.Now.ToString("s"), days = slots.Count, slots = slots.ToList(), styles = styles.ToList(), gentleMode = AnyYes };
            db.plan = PlanBuilder.Build(db.profile); Store.Save();
            PlanScreen();
        }));
    }
    void TapDay(int i)
    {
        var next = slots.Contains(i) ? slots.Where(x => x != i).ToList() : slots.Append(i).OrderBy(x => x).ToList();
        if (next.Count < 2 || next.Count > 6) { toaster.Show(next.Count < 2 ? "At least 2 days a week." : "At most 6: keep one rest day."); return; }
        slots = next; Onboarding(2);
    }

    // ================= Plan (F2) =================
    string TodayKey(out string today)
    {
        var db = Store.Db; today = Dates.Today();
        db.overrides.TryGetValue(Dates.WeekStart(today), out var ov);
        return PlanRules.KeyForWeekday(db.plan, Dates.WeekdayIndex(today), ov ?? new Dictionary<int, string>(), Dates.WeekdayIndex(today));
    }
    void PlanScreen()
    {
        var db = Store.Db; var (body, bottom) = Frame("Your week", Close);
        body.Add(Eyebrow(db.plan.name ?? "")); body.Add(Gap(8));
        db.overrides.TryGetValue(Dates.WeekStart(Dates.Today()), out var ov); int todayIdx = Dates.WeekdayIndex(Dates.Today());
        for (int i = 0; i < 7; i++)
        {
            var key = PlanRules.KeyForWeekday(db.plan, i, ov ?? new Dictionary<int, string>(), todayIdx); var day = PlanBuilder.DayFor(key, db.sessions);
            var c = Card(i != todayIdx, true); c.style.marginBottom = 8; if (i == todayIdx) Outline(c, 2, Volt);
            var r = Row(); r.Add(Spaced(Chip(PlanBuilder.Weekdays[i], i == todayIdx), 10, 0));
            var name = Para(day?.title ?? "Rest day", 16); name.style.flexGrow = 1; r.Add(name);
            if (day != null) r.Add(Sub($"{PlanBuilder.Minutes(day)} min"));
            c.Add(r);
            if (day != null) c.Add(Sub(string.Join(", ", day.items.Take(4).Select(it => Library.Get(it.id)?.name)) + (day.items.Count > 4 ? "…" : "")));
            body.Add(c);
        }
        body.Add(Gap(4)); body.Add(LabelText("Training tools")); var tools = Wrap(); tools.style.marginTop = 6;
        tools.Add(Spaced(Pill("My splits", false, OpenSplits), 6, 6)); tools.Add(Spaced(Pill("Coach", false, OpenCoach), 6, 6)); tools.Add(Spaced(Pill("Plan for family", false, OpenForSomeone), 6, 6)); body.Add(tools);
        var todayKey = TodayKey(out var today);
        bool done = db.sessions.Any(s => s.date == today);
        bottom.Add(Btn(done ? "Done today. Train again?" : todayKey != null ? "Start today’s workout" : "Rest day. Train anyway?", todayKey != null && !done ? Kind.Primary : Kind.Soft, StartToday));
    }

    // ================= Check-in (F3) → adapted workout (F4) =================
    class Active { public string key, title; public Checkin checkin; public AdaptedWorkout w; public List<Prefill> pre = new(); public int idx; public bool warmup; public float started; }
    Active active;

    void StartToday()
    {
        var key = TodayKey(out var today);
        key ??= Store.Db.plan.week.FirstOrDefault(k => k != null); // rest day: train the first plan day
        var checkin = Store.Db.checkins.LastOrDefault(c => c.date == today);
        if (checkin == null) CheckIn(key, null, null, null);
        else Begin(key, checkin);
    }

    static readonly string[] Moods = { "Awful", "Low", "Okay", "Good", "Great" };
    static readonly (string id, string label)[] Energy = { ("low", "Low"), ("okay", "Okay"), ("high", "High") };
    static readonly string[] Joints = { "knee", "back", "shoulder", "wrist", "neck" };

    void CheckIn(string key, int? mood, string energy, Dictionary<string, string> pain)
    {
        var (body, bottom) = Frame("Daily check-in", PlanScreen);
        int answered = (mood != null ? 1 : 0) + (energy != null ? 1 : 0) + (pain != null ? 1 : 0);
        var head = Row(); var h = H1("How do you feel?"); h.style.flexGrow = 1; head.Add(h); head.Add(Chip($"{answered}/3")); body.Add(head); body.Add(Gap(10));

        var c1 = Card(); c1.style.marginBottom = 10; c1.Add(LabelText(mood != null ? "✓ Your mood" : "1  Your mood")); c1.Add(Gap(6));
        var mr = Row(); for (int i = 0; i < 5; i++) { int m = i + 1; var p = Pill(Moods[i], mood == m, () => CheckIn(key, m, energy, pain)); p.style.flexGrow = 1; Pad(p, 0, 4); p.Q<Label>().style.fontSize = 12; mr.Add(Spaced(p, 4, 0)); }
        c1.Add(mr); body.Add(c1);

        var c2 = Card(); c2.style.marginBottom = 10; c2.Add(LabelText(energy != null ? "✓ Your energy" : "2  Your energy")); c2.Add(Gap(6));
        var er = Row(); foreach (var (id, l) in Energy) { var p = Pill(l, energy == id, () => CheckIn(key, mood, id, pain)); p.style.flexGrow = 1; er.Add(Spaced(p, 6, 0)); }
        c2.Add(er); body.Add(c2);

        var c3 = Card(); c3.Add(LabelText(pain != null ? "✓ Any pain today?" : "3  Any pain today?")); c3.Add(Gap(6));
        c3.Add(Pill("Nothing hurts", pain != null && pain.Count == 0, () => CheckIn(key, mood, energy, new Dictionary<string, string>())));
        c3.Add(Gap(8)); c3.Add(Sub("Or tap a joint: once = mild, twice = sharp."));
        var jr = Wrap(); jr.style.marginTop = 6;
        foreach (var j in Joints)
        {
            string lvl = pain != null && pain.TryGetValue(j, out var v) ? v : null;
            var p = Pill(lvl == null ? j : $"{j}: {lvl}", lvl != null, () =>
            {
                var n = new Dictionary<string, string>(pain ?? new());
                if (lvl == null) n[j] = "mild"; else if (lvl == "mild") n[j] = "sharp"; else n.Remove(j);
                CheckIn(key, mood, energy, n);
            });
            if (lvl == "sharp") p.style.backgroundColor = Warn;
            jr.Add(Spaced(p, 6, 6));
        }
        c3.Add(jr); body.Add(c3);
        if (pain != null)
        {
            var sharp = pain.Where(x => x.Value == "sharp").Select(x => x.Key).ToList(); var sore = pain.Keys.ToList();
            body.Add(Gap(8)); body.Add(Sub(sharp.Count > 0 ? $"Sharp {string.Join(", ", sharp)} pain: today is a rest day." : sore.Count > 0 ? $"Kara swaps moves that load your {string.Join(", ", sore)}." : "Nothing hurts. Full plan today."));
        }
        var go = Btn("See today’s workout", Kind.Primary, () =>
        {
            var ci = new Checkin { date = Dates.Today(), mood = mood, energy = energy, pain = pain };
            Store.Db.checkins.Add(ci); Store.Save(); Begin(key, ci);
        });
        go.SetEnabled(answered == 3); bottom.Add(go);
    }

    void Begin(string key, Checkin checkin)
    {
        var db = Store.Db; var day = PlanBuilder.DayFor(key, db.sessions);
        var place = db.profile.styles.Contains("gym") ? "gym" : "home";
        var w = Adapt.Workout(day, checkin, db.profile, place);
        active = new Active { key = key, title = day.title ?? day.name, checkin = checkin, w = w };
        Preview();
    }

    void Preview()
    {
        var (body, bottom) = Frame(active.title, () => { active = null; PlanScreen(); });
        var w = active.w;
        foreach (var n in w.notes) { var c = Card(true, true); c.style.marginBottom = 8; c.Add(Para(n, 14)); body.Add(c); }
        if (w.rest)
        {
            bottom.Add(Btn("Rest today", Kind.Primary, () => { active = null; Close(); town.Say("Rest well. Your streak is safe."); }));
            return;
        }
        foreach (var e in w.exercises)
        {
            var c = Card(false, true); c.style.marginBottom = 8;
            var r = Row(); var n = Para(e.name, 16); n.style.flexGrow = 1; r.Add(n); r.Add(Chip($"{e.sets} × {e.repRange[0]}–{e.repRange[1]}")); c.Add(r);
            if (e.why != null) c.Add(Sub(e.why));
            body.Add(c);
        }
        if (w.optionalExtraSet) body.Add(Sub("High energy: add one extra set to your last move if you like."));
        bottom.Add(Btn("Warm up first", Kind.Primary, Warmup)); bottom.Add(Gap(8));
        bottom.Add(Btn("Skip warm-up", Kind.Ghost, () => Confirm(root, "Skip the warm-up?", "Five easy minutes make heavy sets safer and stronger.", "Skip it", "Warm up", ok => { if (ok) StartSession(); else Warmup(); })));
    }

    // ================= Warm-up (F5) =================
    static readonly Dictionary<string, string[]> Mobility = new() { ["legs"] = new[] { "Leg swings", "Hip circles" }, ["back"] = new[] { "Cat-cow", "Arm swings" }, ["chest"] = new[] { "Arm circles", "Wall chest opener" }, ["shoulders"] = new[] { "Shoulder rolls", "Arm circles" }, ["arms"] = new[] { "Wrist and elbow circles" }, ["core"] = new[] { "Hip circles" } };
    static readonly Dictionary<string, string[]> Drills = new() { ["knee"] = new[] { "Knee circles", "Bodyweight half squats" }, ["back"] = new[] { "Pelvic tilts", "Cat-cow" }, ["shoulder"] = new[] { "Wall slides", "Shoulder rolls" }, ["wrist"] = new[] { "Wrist circles", "Fist-to-palm flips" }, ["neck"] = new[] { "Slow neck nods", "Chin tucks" } };
    List<(string name, string meta)> WarmupItems()
    {
        if (Store.Db.profile.gentleMode) return new() { ("Walk or march in place", "5 min") };
        var list = new List<(string, string)> { ("Easy movement", "2–3 min, walk or bike") }; var seen = new HashSet<string>();
        foreach (var m in active.w.exercises.Select(e => Library.Get(e.id).muscle).Distinct())
            if (Mobility.TryGetValue(m, out var ms)) foreach (var n in ms) if (seen.Add(n)) list.Add((n, "30 s"));
        foreach (var p in active.checkin?.pain ?? new()) if (p.Value == "mild" && Drills.TryGetValue(p.Key, out var ds)) foreach (var n in ds) list.Add((n, $"30 s, gentle ({p.Key})"));
        return list;
    }
    readonly HashSet<int> warmDone = new();
    void Warmup()
    {
        var (body, bottom) = Frame("Warm-up", Preview);
        body.Add(Sub("About 5 minutes. Tap each move when done.")); body.Add(Gap(10));
        var items = WarmupItems();
        for (int i = 0; i < items.Count; i++)
        {
            int k = i; var on = warmDone.Contains(i);
            body.Add(Choice((on ? "✓ " : "") + items[i].name, items[i].meta, on, () => { if (!warmDone.Remove(k)) warmDone.Add(k); Warmup(); }));
        }
        bottom.Add(Btn("Start workout", Kind.Primary, () => { active.warmup = warmDone.Count > 0; StartSession(); }));
    }

    // ================= Session (F5): sets, rest timer, PRs, skip =================
    float rest, restTotal; VisualElement restBar, restFill; Label restTime;
    static string Clock(float s) { int t = Mathf.CeilToInt(s); return $"{t / 60}:{t % 60:00}"; }

    void StartSession()
    {
        var db = Store.Db; warmDone.Clear();
        active.pre = active.w.exercises.Select(e => SessionRules.For(e.id, e.sets, db.sessions, db.profile.units, repRange: e.repRange)).ToList();
        // Heavy first lift gets ramp-up sets (50/70/85%), not counted as work.
        var ramp = SessionRules.RampSets(active.pre[0].targetWeight);
        active.pre[0].sets.InsertRange(0, ramp);
        active.idx = 0; active.started = Time.realtimeSinceStartup; SessionScreen();
    }

    void SessionScreen()
    {
        var db = Store.Db; var e = active.w.exercises[active.idx]; var p = active.pre[active.idx]; var ex = Library.Get(e.id);
        var (body, bottom) = Frame(e.name, () => Confirm(root, "Leave the workout?", "Your sets so far are kept until you finish or leave.", "Leave", "Stay", ok => { if (ok) Close(); }));
        body.Add(Eyebrow($"Exercise {active.idx + 1} of {active.w.exercises.Count}"));
        body.Add(Sub(p.why)); if (p.last != null) body.Add(Sub("Last time: " + p.last));
        if (DemoStage.Has(e.id)) { body.Add(Gap(6)); var demoBtn = Btn("▶ Watch how", Kind.Soft, () => ShowDemo(e.id, e.name), true); demoBtn.style.alignSelf = Align.FlexStart; body.Add(demoBtn); }
        body.Add(Gap(10));
        var step = (float)Load.StepFor(ex, db.profile.units); var type = Load.TypeOf(ex);
        bool weighted = !(type is "bodyweight" or "timed");
        for (int i = 0; i < p.sets.Count; i++)
        {
            var s = p.sets[i]; int k = i;
            var c = Card(!s.done, true); c.style.marginBottom = 8; if (s.done) Outline(c, 2, Volt);
            var r = Row();
            r.Add(Spaced(Chip(s.warmup ? $"Ramp {s.pct}%" : $"Set {p.sets.Take(i + 1).Count(x => !x.warmup)}", s.done), 8, 0));
            r.Add(Num(s.reps + " reps", () => { s.reps = Math.Max(1, s.reps - 1); SessionScreen(); }, () => { s.reps++; SessionScreen(); }));
            if (weighted) r.Add(Num(Load.ShowWeight(s.weight, db.profile.units, type), () => { s.weight = Math.Max(0, s.weight - step); SessionScreen(); }, () => { s.weight += step; SessionScreen(); }));
            var spacer = new VisualElement(); spacer.style.flexGrow = 1; r.Add(spacer);
            r.Add(Round(s.done ? "✓" : "○", () => TickSet(k)));
            c.Add(r); body.Add(c);
        }
        var add = Btn("+ Add set", Kind.Ghost, () => { var last = p.sets.Last(); p.sets.Add(new LiveSet { reps = last.reps, weight = last.weight }); SessionScreen(); }, true);
        body.Add(add);

        // rest timer bar
        restBar = new VisualElement(); restBar.style.display = rest > 0 ? DisplayStyle.Flex : DisplayStyle.None; restBar.style.marginBottom = 8;
        var rr = Row(); restTime = Game(Clock(rest), 26); rr.Add(Spaced(LabelText("REST"), 8, 0)); rr.Add(restTime);
        var sp = new VisualElement(); sp.style.flexGrow = 1; rr.Add(sp); rr.Add(Btn("Skip", Kind.Soft, () => { rest = 0; restBar.style.display = DisplayStyle.None; }, true));
        var track = Box(0, 8, Steel, 4); track.style.width = new Length(100, LengthUnit.Percent); track.style.marginTop = 6; restFill = Box(0, 8, Volt, 4); track.Add(restFill);
        restBar.Add(rr); restBar.Add(track); bottom.Add(restBar);

        bool last = active.idx == active.w.exercises.Count - 1;
        var nav = Row();
        var skip = Btn("Skip move", Kind.Soft, () => Confirm(root, $"Skip {e.name}?", "It won’t count today. You can still finish the rest.", "Skip it", "Keep it", ok => { if (ok) { p.sets.ForEach(x => x.done = false); Next(); } }));
        skip.style.flexGrow = 1; nav.Add(Spaced(skip, 8, 0));
        var next = Btn(last ? "Finish" : "Next move", Kind.Primary, () =>
        {
            if (p.sets.Any(x => !x.done && !x.warmup)) Confirm(root, "Sets not ticked", "Unticked sets won’t be saved. Move on anyway?", "Move on", "Go back", ok => { if (ok) Next(); });
            else Next();
        });
        next.style.flexGrow = 2; nav.Add(next); bottom.Add(nav);
    }
    VisualElement Num(string text, Action minus, Action plus)
    {
        var r = Row(); r.style.marginRight = 8;
        var m = Round("−", minus); m.style.width = m.style.height = 34; r.Add(m);
        var t = Para(text, 15); t.style.minWidth = 64; t.style.unityTextAlign = TextAnchor.MiddleCenter; r.Add(t);
        var pl = Round("+", plus); pl.style.width = pl.style.height = 34; r.Add(pl);
        return r;
    }
    void TickSet(int i)
    {
        var db = Store.Db; var e = active.w.exercises[active.idx]; var s = active.pre[active.idx].sets[i];
        s.done = !s.done;
        if (s.done && !s.warmup)
        {
            if (SessionRules.IsPR(e.id, new SetLog { reps = s.reps, weight = (float)s.weight }, db.sessions)) toaster.Show($"New record on {e.name}!", ToastKind.Success);
            rest = restTotal = e.restSec;
        }
        SessionScreen();
    }
    void Next()
    {
        rest = 0;
        if (active.idx < active.w.exercises.Count - 1) { active.idx++; SessionScreen(); }
        else FinishSession();
    }

    // ================= Finish =================
    void FinishSession()
    {
        var db = Store.Db; var today = Dates.Today();
        int xpBefore = Xp.Total(db, today);
        var s = new Session { date = today, type = "lift", dayKey = active.key, title = active.title, warmup = active.warmup, minutes = Mathf.Max(1, Mathf.RoundToInt((Time.realtimeSinceStartup - active.started) / 60)) };
        int prs = 0; double volume = 0; var gameSets = new List<LoggedSet>();
        for (int i = 0; i < active.w.exercises.Count; i++)
        {
            var e = active.w.exercises[i]; var p = active.pre[i];
            var done = p.sets.Where(x => x.done && !x.warmup).ToList(); if (done.Count == 0) continue;
            var log = new LoggedExercise { id = e.id, target = new Target { reps = p.targetReps, weight = (float)p.targetWeight } };
            foreach (var d in done)
            {
                var set = new SetLog { reps = d.reps, weight = (float)d.weight };
                bool pr = SessionRules.IsPR(e.id, set, db.sessions); if (pr) prs++;
                log.sets.Add(set); volume += d.reps * d.weight;
                gameSets.Add(new LoggedSet { exercise = e.id, reps = d.reps, weightKg = (float)d.weight, isPR = pr });
            }
            s.exercises.Add(log);
        }
        if (s.exercises.Count == 0) { toaster.Show("No sets ticked, nothing to save.", ToastKind.Warn); SessionScreen(); return; }
        db.sessions.Add(s); Store.Save();
        town.FinishWorkout(gameSets, 0); // game rewards: Iron, Energy, Coins

        int xpGain = Xp.Total(db, today) - xpBefore; var lvl = Xp.LevelFor(Xp.Total(db, today)); var streak = Streak.Of(db, today);
        var t = active.title; active = null;
        var (body, bottom) = Frame(null, null);
        body.Add(Eyebrow($"{t} done")); body.Add(H1("Nice work!")); body.Add(Gap(12));
        var grid = Row();
        foreach (var (label, value, hot) in new[] { ("Sets", gameSets.Count.ToString(), false), ("Volume", $"{Math.Round(volume)} kg", false), ("New PRs", prs.ToString(), prs > 0), ("Streak", $"{streak.current} {(streak.current == 1 ? "day" : "days")}", true) })
        {
            var c = Card(!hot, true); c.style.flexGrow = 1; c.style.alignItems = Align.Center; c.Add(LabelText(label)); c.Add(Para(value, 18)); if (hot) Outline(c, 2, Reward);
            grid.Add(Spaced(c, 6, 0));
        }
        body.Add(grid); body.Add(Gap(12));
        var xc = Card(); xc.Add(Para($"+{xpGain} XP · Level {lvl.level} {lvl.title}", 16));
        var bar = Box(0, 10, Steel, 5); bar.style.width = new Length(100, LengthUnit.Percent); bar.style.marginTop = 6;
        var fill = Box(0, 10, Volt, 5); fill.style.width = new Length(100f * lvl.into / Math.Max(1, lvl.need), LengthUnit.Percent); bar.Add(fill); xc.Add(bar);
        xc.Add(Sub($"{lvl.toNext} XP to the next level")); body.Add(xc);
        bottom.Add(Btn("Share", Kind.Soft, () => ShareElement(body, "carabuff-workout.png", $"{t} done with Carabuff"))); bottom.Add(Gap(8));
        bottom.Add(Btn("Back to the gym", Kind.Primary, Close));
    }
}
