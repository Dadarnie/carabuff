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

    int restShown = -1, liveShown = -1;   // timer text is rebuilt only when the shown second changes, not every frame
    void Update()
    {
        toaster?.Tick(); TickGps(); TickMission();
        if (rest > 0 && restBar != null)
        {
            rest -= Time.deltaTime;
            if (rest <= 0) { rest = 0; restBar.style.display = DisplayStyle.None; Fx.Play("timer"); toaster.Show("Rest done. Next set!"); }
            else { if (Mathf.CeilToInt(rest) != restShown) { restShown = Mathf.CeilToInt(rest); restTime.text = Clock(rest); } restFill.style.width = new Length(100 * (1 - rest / restTotal), LengthUnit.Percent); restRing?.MarkDirtyRepaint(); }
        }
        if (active != null && liveTime?.panel != null) { int t = Mathf.CeilToInt(Time.realtimeSinceStartup - active.started); if (t != liveShown) { liveShown = t; liveTime.text = Clock(t); } }
    }

    public void Open()
    {
        if (!Store.Onboarded) Onboarding(1);
        else if (active != null) { if (active.pre.Count > active.idx) SessionScreen(); else Preview(); } // preview has no sets yet
        else { curTab = "PLAN"; PlanScreen(); }
    }
    string curTab = "HOME"; // which nav tab the open page belongs to
    void Close() { if (peek) peek.enabled = false; screen.style.display = DisplayStyle.None; screen.Clear(); curTab = "HOME"; town?.Hud?.Page(false, "HOME"); town?.RefreshHud(); }
    public void OpenPlan() { if (!Store.Onboarded) { Onboarding(1); return; } curTab = "PLAN"; PlanScreen(); } // PLAN tab: always the plan page
    public void CloseAll() { if (IsOpen) Close(); }
    public void OpenGym() { curTab = "GYM"; GymPage(); }
    public void OpenActivity() { curTab = "ACTIVITY"; ActivityPage(); }
    public (int, int) QuestCount() => (QuestsDone(), 3);
    // Tab page header (PWA): small grey eyebrow over a big title, optional things on the right.
    VisualElement PageHead(string eyebrow, string title, params VisualElement[] right)
    {
        var r = Row(); r.style.alignItems = Align.Center; var col = new VisualElement(); col.style.flexGrow = 1;
        if (eyebrow != null) col.Add(Strong(eyebrow, 14, Muted)); col.Add(Game(title, 34, Ink, 0)); r.Add(col);
        foreach (var e in right) { e.style.marginLeft = 8; r.Add(e); } return r;
    }

    // ---- screen frame: top bar, scrolling body, bottom buttons ----
    string frameTitle; ScrollView frameScroll;
    (VisualElement body, VisualElement bottom) Frame(string title, Action back, VisualElement head = null)
    {
        // Same screen drawn again (a stepper tap re-renders it): keep the scroll position instead of jumping to the top.
        var keep = title != null && title == frameTitle && frameScroll != null ? frameScroll.scrollOffset : (Vector2?)null; frameTitle = title;
        screen.Clear(); screen.style.display = DisplayStyle.Flex;
        screen.style.paddingTop = 28; screen.style.paddingLeft = screen.style.paddingRight = 16; screen.style.paddingBottom = 112; if (peek) peek.enabled = false; town?.Hud?.Page(true, curTab); // room for the nav bar
        var bar = Row(); bar.style.marginBottom = 10; bar.style.flexShrink = 0;
        // PWA top bar: square back button, centred title, a matching spacer on the right
        if (head != null) { if (back != null) bar.Add(Back(back)); head.style.flexGrow = 1; head.style.marginLeft = back != null ? 12 : 0; bar.Add(head); } // a screen's own left-aligned header
        else if (back != null) bar.Add(Back(back)); else if (title != null) bar.Add(Box(44, 44, Color.clear, 0));
        if (title != null && head == null) { var t = H1(title); t.style.fontSize = 20; t.style.flexGrow = 1; t.style.unityTextAlign = TextAnchor.MiddleCenter; bar.Add(t); bar.Add(Box(44, 44, Color.clear, 0)); }
        screen.Add(bar);
        var body = new ScrollView(); body.style.flexGrow = 1; body.verticalScrollerVisibility = ScrollerVisibility.Hidden; screen.Add(body); frameScroll = body;
        if (keep == null && !ReduceMotion) { body.style.opacity = 0; body.style.translate = new Translate(0, 16); Ease(body, 180, "opacity", "translate"); body.schedule.Execute(() => { body.style.opacity = 1; body.style.translate = new Translate(0, 0); }).StartingIn(16); }
        if (keep is Vector2 k) { void Restore(GeometryChangedEvent _) { body.scrollOffset = k; body.contentContainer.UnregisterCallback<GeometryChangedEvent>(Restore); } body.contentContainer.RegisterCallback<GeometryChangedEvent>(Restore); }
        var bottom = new VisualElement(); bottom.style.paddingTop = 8; bottom.style.flexShrink = 0; screen.Add(bottom);
        return (body.contentContainer, bottom);
    }
    static Button Choice(string label, string sub, bool on, Action click)
    {
        var b = new Button(click) { text = "" }; Outline(b, 2, on ? Volt : Line); Radius(b, 20); Pad(b, 12, 14);
        b.style.marginLeft = b.style.marginRight = 0; b.style.marginBottom = 8; b.style.alignItems = Align.FlexStart;
        b.style.backgroundColor = CardBg; b.style.backgroundImage = on ? Grad(Hex(0x2C4519), Hex(0x16230E)) : Grad(Hex(0x2B313C), Hex(0x171A20)); // check-in house style
        bool tick = label.StartsWith("✓ "); if (tick) label = label.Substring(2);
        var l = Para(label, 16); l.style.unityFontDefinition = new StyleFontDefinition(FontDefinition.FromFont(BodyBlack)); l.style.flexShrink = 1;
        if (tick) { var tr = Row(); tr.style.alignItems = Align.Center; var db = DoneBox(true, 24); db.style.marginRight = 10; tr.Add(db); tr.Add(l); b.Add(tr); } else b.Add(l);
        if (sub != null) b.Add(Sub(sub));
        Press(b); return b;
    }
    // A choice row with a demo slot on its left (Skip today, Warm-up).
    VisualElement WithDemo(VisualElement choice, string id, string title)
    {
        var r = Row(); r.style.alignItems = Align.Center; r.style.marginBottom = 8; var slot = MoveDemo(id, title); slot.style.marginRight = 10; r.Add(slot);
        choice.style.flexGrow = 1; choice.style.flexShrink = 1; choice.style.marginBottom = 0; r.Add(choice); return r;
    }
    static VisualElement Wrap() { var r = Row(); r.style.flexWrap = UnityEngine.UIElements.Wrap.Wrap; return r; }
    // Short screens: centre the content vertically so they never read as blank.
    static void CenterBody(VisualElement body)
    {
        var cc = body is ScrollView sv ? sv.contentContainer : body;
        cc.style.minHeight = Length.Percent(100); cc.style.justifyContent = Justify.Center;
    }
    static VisualElement Spaced(VisualElement e, float right = 8, float bottom = 8) { e.style.marginRight = right; e.style.marginBottom = bottom; return e; }

    // ================= Onboarding (F1): 5 steps =================
    static readonly (string id, string label, string sub)[] Goals = { ("consistent", "Show up consistently", "Build the habit first. Kara’s favorite."), ("muscle", "Build muscle", "Get bigger and stronger"), ("lose", "Get fitter", "Move more, feel stronger"), ("healthy", "Stay healthy", "Feel good, move well") };
    static readonly (string id, string label, string sub)[] Styles = { ("gym", "Gym", "Machines and free weights"), ("home", "Home basics", "Nothing, or a band and a chair"), ("cali", "Calisthenics", "Bodyweight skills, a bar helps") };
    static (string id, string q)[] Screener => Safety.Questions;
    static readonly Dictionary<string, string> Voice = new() { ["gentle"] = "Hi! We’ll go at your pace. Every bit of movement counts.", ["normal"] = "Hey! I’ll keep you showing up. Don’t you dare run.", ["savage"] = "Your couch is not your friend. I am. Let’s go." };
    static readonly Dictionary<string, string> Short = new() { ["full_a"] = "Full", ["full_b"] = "Full", ["upper_a"] = "Upper", ["upper_b"] = "Upper", ["lower_a"] = "Legs", ["lower_b"] = "Legs", ["legs"] = "Legs", ["push"] = "Push", ["pull"] = "Pull" };

    string goal = "consistent", experience = "some", voice = "normal"; List<int> slots = Splits.ByDays[4].slots.ToList();
    readonly List<string> styles = new() { "gym" }; readonly Screener screener = new();
    bool AnyYes => Safety.NeedsGentle(screener);

    int obShown; // last onboarding step drawn: a new step slides in, a re-draw of the same step doesn't
    void Onboarding(int step)
    {
        // Top bar: back button and "Step X of 5" on one row, then a 5-segment progress bar.
        var head = Eyebrow($"Step {step} of 5{(step == 1 ? " · I’m Kara" : "")}"); head.style.minHeight = 44; head.style.unityTextAlign = TextAnchor.MiddleLeft;
        var (outer, bottom) = Frame(null, step > 1 ? () => Onboarding(step - 1) : null, head);
        var prog = Row(); prog.style.marginBottom = 14; prog.style.flexShrink = 0;
        for (int i = 1; i <= 5; i++)
        {
            var seg = Box(0, 6, Steel, 3); seg.style.width = StyleKeyword.Auto; seg.style.flexGrow = 1; seg.style.overflow = Overflow.Hidden; if (i < 5) seg.style.marginRight = 6;
            var fill = Box(0, 6, Volt, 3); fill.style.width = Length.Percent(i < step || (i == step && obShown == step) ? 100 : 0); seg.Add(fill); prog.Add(seg);
            if (i == step && obShown != step) { Ease(fill, 320, "width"); fill.schedule.Execute(() => fill.style.width = Length.Percent(100)).StartingIn(ReduceMotion ? 0 : 30); }
        }
        screen.Insert(1, prog); frameScroll.mode = ScrollViewMode.Vertical; frameScroll.horizontalScrollerVisibility = ScrollerVisibility.Hidden; // the slide-in must not show a sideways scrollbar
        // Content column: capped width, centred in the space above the bottom button.
        CenterBody(outer); var body = new VisualElement(); body.style.width = Length.Percent(100); body.style.maxWidth = 520; body.style.alignSelf = Align.Center; outer.Add(body);
        if (obShown != step && obShown != 0 && !ReduceMotion)
        {
            body.style.opacity = 0; body.style.translate = new Translate(step > obShown ? 28 : -28, 0); Ease(body, 220, "opacity", "translate");
            body.schedule.Execute(() => { body.style.opacity = 1; body.style.translate = new Translate(0, 0); }).StartingIn(20);
        }
        obShown = step;
        Label Title(string t) { var l = H1(t); l.style.whiteSpace = WhiteSpace.Normal; return l; } // long questions wrap instead of clipping
        switch (step)
        {
            case 1:
                var kara1 = IconSlot(96); kara1.style.alignSelf = Align.Center; kara1.style.marginBottom = 12; body.Add(kara1); // TODO Kara intro art
                body.Add(Title("What’s your main goal?")); body.Add(Gap(12));
                foreach (var g in Goals) body.Add(Choice(g.label, g.sub, goal == g.id, () => { goal = g.id; Onboarding(1); }));
                break;
            case 2:
                body.Add(Title("How many days a week can you train?")); body.Add(Sub("Fewer days you keep beats more you skip.")); body.Add(Gap(12));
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
                body.Add(Title("How do you train?")); body.Add(Sub("Pick one or more.")); body.Add(Gap(12));
                foreach (var s in Styles) body.Add(Choice(s.label, s.sub, styles.Contains(s.id), () => { if (!styles.Remove(s.id)) styles.Add(s.id); Onboarding(3); }));
                var ex = Wrap(); ex.style.alignItems = Align.Center; if (body.childCount > 0) body[body.childCount - 1].style.marginBottom = 4; ex.Add(Spaced(LabelText("Experience")));
                foreach (var (id, l) in new[] { ("new", "New"), ("some", "Some"), ("experienced", "Experienced") }) ex.Add(Spaced(Pill(l, experience == id, () => { experience = id; Onboarding(3); })));
                body.Add(ex);
                break;
            case 4:
                body.Add(Title("Quick safety check")); body.Add(Sub("Stays on your phone.")); body.Add(Gap(12));
                HealthFields(body, screener, () => Onboarding(4));
                if (AnyYes) { var w = Card(true); w.style.backgroundColor = Hex(0x5A2A12); w.Add(Para("Check with a doctor before hard training. We’ll start you in gentle mode. You can change it later.")); body.Add(w); }
                body.Add(Gap(8)); body.Add(Sub("Carabuff gives general guidance, not medical advice."));
                break;
            case 5:
                if (AnyYes) voice = "gentle";
                var kara5 = IconSlot(140); kara5.style.alignSelf = Align.Center; kara5.style.marginBottom = 14; body.Add(kara5); // TODO Kara hero art
                var mk = Title("Meet Kara"); mk.style.unityTextAlign = TextAnchor.MiddleCenter; body.Add(mk);
                var mkSub = Eyebrow("Your gym buddy. How should Kara talk to you?"); mkSub.style.unityTextAlign = TextAnchor.MiddleCenter; mkSub.style.whiteSpace = WhiteSpace.Normal; body.Add(mkSub); body.Add(Gap(14));
                var kc = Card(true); kc.style.alignItems = Align.Center; var greet = Para(Voice[voice], 16); greet.style.unityTextAlign = TextAnchor.MiddleCenter; kc.Add(greet);
                body.Add(kc); body.Add(Gap(10));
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
            db.profile = new Profile { createdAt = DateTime.Now.ToString("s"), days = slots.Count, slots = slots.ToList(), styles = styles.ToList(), gentleMode = AnyYes, screener = new(screener) };
            db.plan = PlanBuilder.Build(db.profile); Store.Save();
            PlanScreen();
        }));
    }
    // The safety questions plus "Anything else?" extras, shared by onboarding and Settings (Onboarding.jsx HealthFields).
    void HealthFields(VisualElement body, Screener ans, Action draw)
    {
        bool before = Safety.NeedsGentle(ans); // Kara says the doctor warning out loud the moment it first applies
        void redraw() { if (!before && Safety.NeedsGentle(ans)) KaraVoice.Say("Check with a doctor before hard training. We'll start you in gentle mode."); draw(); }
        foreach (var (id, q) in Safety.Questions)
        {
            var r = Row(); r.style.marginBottom = 8; var t = Para(q); t.style.flexGrow = 1; t.style.flexShrink = 1; r.Add(t);
            r.Add(Spaced(Pill("No", !Safety.Yes(ans, id), () => { ans[id] = false; redraw(); }), 6, 0));
            r.Add(Pill("Yes", Safety.Yes(ans, id), () => { ans[id] = true; redraw(); }));
            body.Add(r);
        }
        body.Add(Gap(6)); body.Add(LabelText("Anything else? Tap all that fit")); body.Add(Gap(6));
        var grid = Wrap(); grid.style.justifyContent = Justify.SpaceBetween;
        foreach (var e in Safety.Extras)
        {
            var c = Choice(e.label, e.sub, Safety.Yes(ans, e.id), () => { ans[e.id] = !Safety.Yes(ans, e.id); redraw(); });
            c.style.width = Length.Percent(48.5f); grid.Add(c);
        }
        body.Add(grid);
        // Optional free text (Onboarding.jsx health-note): kept on the phone with the answers, never sent anywhere.
        body.Add(Gap(6)); body.Add(LabelText("Something else Kara should know?")); body.Add(Gap(4));
        var nf = Field("", ans.note, v => { ans.note = string.IsNullOrWhiteSpace(v) ? null : v; Store.Save(); }); nf.maxLength = 120;
        nf.textEdition.placeholder = "e.g. bad left knee, night shifts"; nf.labelElement.style.display = DisplayStyle.None; body.Add(nf);
    }
    void TapDay(int i)
    {
        var next = slots.Contains(i) ? slots.Where(x => x != i).ToList() : slots.Append(i).OrderBy(x => x).ToList();
        if (next.Count < 2 || next.Count > 6) { toaster.Show(next.Count < 2 ? "At least 2 days a week." : "At most 6: keep one rest day."); return; }
        slots = next; Onboarding(2);
    }

    // ================= Plan (F2) =================
    bool calSaved;
    string TodayKey(out string today)
    {
        var db = Store.Db; today = Dates.Today();
        db.overrides.TryGetValue(Dates.WeekStart(today), out var ov);
        return PlanRules.KeyForWeekday(db.plan, Dates.WeekdayIndex(today), ov ?? new Dictionary<int, string>(), Dates.WeekdayIndex(today));
    }
    void PlanScreen()
    {
        var db = Store.Db; var (body, _) = Frame(null, null, PageHead("This week", "Your plan", Chip(db.plan.name ?? "Plan", true), RoundBtn("search", OpenFind)));
        // 2 x 2 shortcut cards
        var g1 = Row(); var g2 = Row(); g2.style.marginTop = 10; g2.style.marginBottom = 14;
        g1.Add(QuickCard("clipboard", "My splits", "Edit or build your own", OpenSplits, true)); g1.Add(QuickCard("cardio_run", "Log cardio", "Walk, run, ride", OpenCardio, false));
        g2.Add(QuickCard("family", "Plan for family", "Mom, dad, a friend", OpenForSomeone, true));
        g2.Add(QuickCard("calendar", "Calendar", "Add reminders", () => Share.File(Share.Write("carabuff-plan.ics", Ics.Build(db.plan, Dates.WeekStart(Dates.Today()), db.profile.remindAt)), "Carabuff plan"), false));
        body.Add(g1); body.Add(g2);
        // the week: one card per day, today outlined in lime
        db.overrides.TryGetValue(Dates.WeekStart(Dates.Today()), out var ov); int todayIdx = Dates.WeekdayIndex(Dates.Today());
        for (int i = 0; i < 7; i++)
        {
            var key = PlanRules.KeyForWeekday(db.plan, i, ov ?? new Dictionary<int, string>(), todayIdx); var day = PlanBuilder.DayFor(key, db.sessions); bool now = i == todayIdx;
            var c = Card(false, true); c.style.marginBottom = 10; Pad(c, 12, 14); if (now) Outline(c, 3, Volt);
            var r = Row(); r.style.alignItems = Align.Center;
            var chip = Box(60, 54, now ? Volt : new Color(1, 1, 1, 0.05f), 14); Center(chip); chip.Add(Strong(PlanBuilder.Weekdays[i], 15, now ? Navy : day == null ? Muted : Ink)); r.Add(chip);
            var col = new VisualElement(); col.style.flexGrow = 1; col.style.flexShrink = 1; col.style.marginLeft = 14;
            col.Add(Strong(day?.title ?? "Rest day", 18, Ink));
            col.Add(Sub(day != null ? $"{day.items.Count} exercises · {PlanBuilder.Minutes(day)} min" : "Planned rest · counts for streak"));
            r.Add(col); if (now) { var t = Chip("Today", true); t.style.marginRight = 10; r.Add(t); }
            if (day != null) { var (mm, hh) = MusclesOf(day.items.Select(x => x.id)); r.Add(BodyMap(mm, hh, 54)); }
            c.Add(r); body.Add(c);
        }
        var more = Card(false, true); Pad(more, 4, 12); more.Add(LinkRow("Coach", "Kara checks your plan", OpenCoach, true)); body.Add(more);
    }
    // Shortcut card: icon tile top-left, bold title, grey line under it.
    Button QuickCard(string icon, string title, string sub, Action click, bool left)
    {
        var b = new Button(click) { text = "" }; b.style.flexGrow = 1; b.style.flexBasis = 0; b.style.marginLeft = left ? 0 : 6; b.style.marginRight = left ? 6 : 0; b.style.alignItems = Align.FlexStart;
        Pad(b, 14, 14); Radius(b, 20); b.style.backgroundImage = Grad(Hex(0x262B34), Hex(0x1C2027)); Outline(b, 1, new Color(1, 1, 1, 0.05f)); b.style.borderBottomWidth = 4; b.style.borderBottomColor = Hex(0x0C0E12);
        b.Add(Slot(icon, 52, 0.8f)); var t = Strong(title, 17, Ink); t.style.marginTop = 10; b.Add(t); var s = Sub(sub); s.style.unityTextAlign = TextAnchor.UpperLeft; b.Add(s); Press(b); return b;
    }
    static Button RoundBtn(string icon, Action click)
    {
        var b = new Button(click) { text = "" }; b.style.width = b.style.height = 52; Radius(b, 26); Pad(b, 0, 0); b.style.marginRight = 0; Center(b);
        b.style.backgroundColor = Hex(0x262B34); Outline(b, 1, new Color(1, 1, 1, 0.06f)); b.Add(Icon(icon, 30)); Press(b); return b;
    }

    // ================= Check-in (F3) → adapted workout (F4) =================
    class Active { public string key, title; public Checkin checkin; public AdaptedWorkout w; public List<Prefill> pre = new(); public int idx; public bool warmup; public float started; public List<bool> seen = new(); } // seen: moved on from (done or skipped), follows reordering
    Active active;

    void StartToday()
    {
        var key = TodayKey(out var today);
        key ??= Store.Db.plan.week.FirstOrDefault(k => k != null); // rest day: train the first plan day
        var checkin = Store.Db.checkins.LastOrDefault(c => c.date == today);
        if (checkin == null) { soreOpen = false; CheckIn(key, null, null, null); }
        else Begin(key, checkin);
    }

    static readonly string[] Moods = { "Awful", "Low", "Okay", "Good", "Great" };
    static readonly (string id, string label)[] Energy = { ("low", "Low"), ("okay", "Okay"), ("high", "High") };
    static readonly string[] Joints = { "knee", "back", "shoulder", "wrist", "neck" };

    bool soreOpen, ciAdvance; int ciMask = -1; // ciMask: which check-in sections were answered on the last draw (for the tick pops)
    // Pain choices start neutral grey until picked, so an unpicked lime tick doesn't read as selected.
    static VisualElement Neutral(VisualElement icon, bool on) { if (!on) { icon.style.opacity = 0.55f; icon.Children().Last().style.unityBackgroundImageTintColor = new Color(0.72f, 0.75f, 0.8f); } return icon; }
    // Smoothly scroll so `target` sits in the middle of the view (ease-out, ~0.35 s).
    static void ScrollCenter(ScrollView sv, VisualElement target)
    {
        float t0 = -1; float from = 0;
        sv.schedule.Execute(_ =>
        {
            if (target.panel == null) return;
            if (t0 < 0) { t0 = Time.realtimeSinceStartup; from = sv.scrollOffset.y; }
            float view = sv.contentViewport.layout.height, max = Mathf.Max(0, sv.contentContainer.layout.height - view);
            float to = Mathf.Clamp(target.layout.y + target.layout.height / 2 - view / 2, 0, max);
            float k = Mathf.Clamp01((Time.realtimeSinceStartup - t0) / 0.35f); k = 1 - (1 - k) * (1 - k) * (1 - k);
            sv.scrollOffset = new Vector2(sv.scrollOffset.x, Mathf.Lerp(from, to, k));
        }).StartingIn(60).Every(16).ForDuration(520);
    }
    void CheckIn(string key, int? mood, string energy, Dictionary<string, string> pain)
    {
        int answered = (mood != null ? 1 : 0) + (energy != null ? 1 : 0) + (pain != null ? 1 : 0);
        // header: "Daily check-in" left-aligned right above the question, the n/3 counter inline top-right
        var hd = new VisualElement(); var hr = Row(); var ey = Strong("Daily check-in", 14, Muted); ey.style.flexGrow = 1; hr.Add(ey); hr.Add(Chip($"{answered}/3")); hd.Add(hr);
        var h = H1("How do you feel?"); h.style.fontSize = 26; hd.Add(h);
        var (body, bottom) = Frame("Daily check-in", PlanScreen, hd); body.Add(Gap(4)); Backdrop(screen);
        int mask = (mood != null ? 1 : 0) | (energy != null ? 2 : 0) | (pain != null ? 4 : 0), was = ciMask < 0 ? mask : ciMask; ciMask = mask;
        bool justDone = answered == 3 && was != 7; // the 3rd answer just landed
        // Check-in tile: fixed size; a picked tile scales up in place, and the one just tapped bounces in.
        float TileH = 108;
        // Even row: the same 8 px gap between tiles and none after the last.
        VisualElement Even(VisualElement row) { for (int x = 0; x < row.childCount; x++) { row[x].style.marginRight = x < row.childCount - 1 ? 8 : 0; row[x].style.marginBottom = 0; } return row; }
        Button T(VisualElement art, string label, bool on, Action click, Color? tint = null)
        {
            bool fresh = on && FreshPick == label; var t = Tile(art, label, on, click);
            t.style.height = t.style.minHeight = TileH; t.style.paddingTop = t.style.paddingBottom = 0; t.style.flexShrink = 0; // one fixed size per row: no reflow
            t[1].style.marginTop = 8; t[1].style.height = 18; // label sits the same distance under every icon
            if (tint is Color tc && !on) t.style.backgroundImage = Grad(Color.Lerp(Hex(0x2C323D), tc, 0.13f), Color.Lerp(Hex(0x20252D), tc, 0.07f)); // faint mood colour
            if (on) Picked(t, fresh); return t;
        }

        int step = mood == null ? 0 : energy == null ? 1 : pain == null ? 2 : 3; VisualElement summary = null;
        VisualElement StepCard(int n, string title, bool done)
        {
            var c = Card(); c.style.marginBottom = 12; c.style.backgroundImage = Grad(Hex(0x2B313C), Hex(0x171A20)); var sh = StepHead(n, title, done); c.Add(sh);
            if (done && (was & (1 << (n - 1))) == 0) Pop(sh[0], 0.3f, 0.34f); // number flips to a tick with a pop
            // same border widths on every panel, so the highlight recolours the rim without moving the content
            c.style.borderTopWidth = c.style.borderLeftWidth = c.style.borderRightWidth = 2; c.style.borderBottomWidth = 3;
            var rim = step == n - 1 ? Volt : new Color(1, 1, 1, 0.06f); c.style.borderTopColor = c.style.borderLeftColor = c.style.borderRightColor = rim; // the next question is highlighted, like the app
            if (step == n - 1) c.style.borderBottomColor = Volt;
            return c;
        }
        var c1 = StepCard(1, "Your mood", mood != null);
        var mr = Row(); for (int i = 0; i < 5; i++) { int m = i + 1; var t = T(Face(i, 41), Moods[i], mood == m, () => { ciAdvance = true; FreshPick = Moods[m - 1]; CheckIn(key, m, energy, pain); }, MoodColors[i]); mr.Add(t); }
        c1.Add(Even(mr)); body.Add(c1); TileH = 100;

        var c2 = StepCard(2, "Your energy", energy != null);
        var er = Row(); foreach (var (id, l) in Energy) { var t = T(Battery(id == "low" ? 1 : id == "okay" ? 2 : 4, 56), l, energy == id, () => { ciAdvance = true; FreshPick = l; CheckIn(key, mood, id, pain); }); er.Add(t); }
        c2.Add(Even(er)); body.Add(c2);

        var c3 = StepCard(3, "Any pain today?", pain != null);
        bool sorePicked = pain != null && pain.Count > 0;
        var pr = Row();
        bool noneOn = pain != null && pain.Count == 0 && !soreOpen;
        pr.Add(Spaced(T(Neutral(Icon("check", 40), noneOn), "Nothing hurts", noneOn, () => { FreshPick = "Nothing hurts"; soreOpen = false; ciAdvance = true; CheckIn(key, mood, energy, new Dictionary<string, string>()); }), 4, 0));
        bool soreOn = sorePicked || soreOpen;
        pr.Add(Spaced(T(Neutral(Icon("bandage", 40), soreOn), "Something’s sore", soreOn, () => { FreshPick = "Something’s sore"; soreOpen = true; ciAdvance = true; CheckIn(key, mood, energy, pain is { Count: > 0 } ? pain : null); }), 4, 0));
        c3.Add(Even(pr));
        var jr = Wrap(); jr.style.marginTop = 6;
        if (soreOn) { c3.Add(Gap(10)); c3.Add(Sub("Tap a joint: once = mild, twice = sharp.")); c3.Add(jr); } // joints show only once "sore" is picked, like the PWA
        foreach (var j in Joints)
        {
            string lvl = pain != null && pain.TryGetValue(j, out var v) ? v : null;
            var p = Pill(lvl == null ? j : $"{j}: {lvl}", lvl != null, () =>
            {
                var n = new Dictionary<string, string>(pain ?? new());
                if (lvl == null) n[j] = "mild"; else if (lvl == "mild") { n[j] = "sharp"; KaraVoice.Say($"Sharp {j} pain. Today is a rest day."); } else n.Remove(j);
                CheckIn(key, mood, energy, n);
            });
            if (lvl == "sharp") p.style.backgroundColor = Warn;
            jr.Add(Spaced(p, 6, 6));
        }
        body.Add(c3);
        if (pain != null)
        {
            var sharp = pain.Where(x => x.Value == "sharp").Select(x => x.Key).ToList(); var sore = pain.Keys.ToList();
            body.Add(Gap(8)); body.Add(summary = Sub(sharp.Count > 0 ? $"Sharp {string.Join(", ", sharp)} pain: today is a rest day." : sore.Count > 0 ? $"Kara swaps moves that load your {string.Join(", ", sore)}." : "Nothing hurts. Full plan today."));
        }
        body.Add(Gap(8)); body.Add(LabelText("Not medical advice."));
        if (ciAdvance) { ciAdvance = false; ScrollCenter(frameScroll, step < 3 ? new[] { c1, c2, c3 }[step] : summary ?? c3); } // bring the next question to the middle
        if (answered < 3) { var wait = Btn($"{3 - answered} more to go", Kind.Soft, null); wait.SetEnabled(false); bottom.Add(wait); return; } // PWA: a quiet countdown, not a dimmed lime button
        var go = Btn("See today’s workout ›", Kind.Primary, () =>
        {
            soreOpen = false;
            var ci = new Checkin { date = Dates.Today(), mood = mood, energy = energy, pain = pain };
            Store.Db.checkins.Add(ci); Store.Save(); Begin(key, ci);
        });
        bottom.Add(go); ShineLoop(go);
        if (justDone) { GlowPulse(bottom, go); Confetti(screen, 120); }
    }

    void Begin(string key, Checkin checkin)
    {
        var db = Store.Db; var day = PlanBuilder.DayFor(key, db.sessions);
        var place = db.profile.styles.Contains("gym") ? "gym" : "home";
        var w = Adapt.Workout(day, checkin, db.profile, place);
        var blk = Stats.BlockFor(db.sessions, db.checkins, Dates.Today()); // F17: a deload week trims sets (App.jsx)
        if (blk.deload && !w.rest) { foreach (var r in w.exercises) r.sets = Stats.DeloadSets(r.sets); w.notes.Add(blk.why); }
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
            var r = Row(); r.style.alignItems = Align.Center; var dm = MoveDemo(e.id, e.name, 48); dm.style.marginRight = 10; r.Add(dm);
            var n = Para(e.name, 16); n.style.flexGrow = 1; n.style.flexShrink = 1; r.Add(n); var ck = Chip($"{e.sets} × {e.repRange[0]}–{e.repRange[1]}"); ck.style.alignSelf = Align.Center; r.Add(ck); c.Add(r);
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
            var ch = Choice(items[i].name, items[i].meta, on, () => { if (!warmDone.Remove(k)) { warmDone.Add(k); PopNext = $"warm{k}"; } Warmup(); }); ch.style.paddingRight = 64;
            var box = DoneBox(on, 40); box.style.position = Position.Absolute; box.style.right = 12; box.style.top = new Length(50, LengthUnit.Percent); box.style.translate = new Translate(0, new Length(-50, LengthUnit.Percent)); ch.Add(box);
            if (on && PopNext == $"warm{k}") { PopNext = null; Pop(box, 0.5f, 0.34f); }
            body.Add(WithDemo(ch, items[i].name.ToLower().Replace(' ', '_'), items[i].name));
        }
        bottom.Add(Btn("Start workout", Kind.Primary, () => { active.warmup = warmDone.Count > 0; StartSession(); }));
    }

    // ================= Session (F5): sets, rest timer, PRs, skip =================
    float rest, restTotal; VisualElement restBar, restFill, restRing; Label restTime, liveTime;
    static string Clock(float s) { int t = Mathf.CeilToInt(s); return $"{t / 60}:{t % 60:00}"; }

    void StartSession()
    {
        var db = Store.Db; warmDone.Clear();
        // Advanced mode: hard last time (RPE 9+) and low energy today lowers the weight (F4, App.jsx lowerWeight).
        bool Lower(string id) => db.profile.advanced && active.checkin?.energy == "low" && (SessionRules.HistoryFor(id, db.sessions).FirstOrDefault()?.sets.Any(x => x.rpe >= 9) ?? false);
        active.pre = active.w.exercises.Select(e => SessionRules.For(e.id, e.sets, db.sessions, db.profile.units, Lower(e.id), e.repRange)).ToList();
        // Heavy first lift gets ramp-up sets (50/70/85%), not counted as work.
        var ramp = SessionRules.RampSets(active.pre[0].targetWeight);
        active.pre[0].sets.InsertRange(0, ramp);
        active.idx = 0; active.seen = active.w.exercises.Select(_ => false).ToList(); active.started = Time.realtimeSinceStartup; SessionScreen();
    }

    void SessionScreen()
    {
        var db = Store.Db; var e = active.w.exercises[active.idx]; var p = active.pre[active.idx]; var ex = Library.Get(e.id);
        var (body, bottom) = Frame(active.title, () => Confirm(root, "Leave the workout?", "Your sets so far are kept until you finish or leave.", "Leave", "Stay", ok => { if (ok) Close(); }));
        // Live bar (Session.jsx .live-bar): time, volume and ticked working sets so far.
        var lt = Stats.LiveTotals(active.pre.Select(x => x.sets)); var gu = db.profile.units ?? "kg";
        // Three equal cells, centred, thin dividers; check-in panel gradient and rim.
        var live = Row(); live.style.backgroundImage = Grad(Hex(0x2B313C), Hex(0x171A20)); Radius(live, 18); Pad(live, 10, 0); live.style.marginBottom = 12;
        live.style.borderTopWidth = live.style.borderLeftWidth = live.style.borderRightWidth = 1; live.style.borderBottomWidth = 3;
        live.style.borderTopColor = live.style.borderLeftColor = live.style.borderRightColor = new Color(1, 1, 1, 0.06f); live.style.borderBottomColor = Hex(0x0C0E12);
        VisualElement Cell(string label, Label v, bool divider)
        {
            var c = new VisualElement(); c.style.flexGrow = 1; c.style.flexBasis = 0; c.style.alignItems = Align.Center;
            if (divider) { c.style.borderLeftWidth = 1; c.style.borderLeftColor = new Color(1, 1, 1, 0.08f); }
            var l = Strong(label.ToUpper(), 11, Muted); l.style.letterSpacing = 1; c.Add(l); v.style.marginTop = 2; c.Add(v); return c;
        }
        liveTime = Strong(Clock(Time.realtimeSinceStartup - active.started), 20, Volt);
        live.Add(Cell("Time", liveTime, false)); live.Add(Cell("Volume", Strong($"{Math.Round(Load.ToUnit(lt.volume, gu)):N0} {(gu == "lb" ? "lbs" : gu)}", 20, Ink), true)); live.Add(Cell("Sets", Strong(lt.sets.ToString(), 20, Ink), true));
        body.Add(live);
        // "Exercise 2 of 5 ▾" opens the picker: jump to any move (machine taken) or reorder.
        var pick = new Button(() => { Fx.Play("tap"); OrderSheet(); }) { text = "" }; pick.style.flexDirection = FlexDirection.Row; pick.style.alignItems = Align.Center; pick.style.alignSelf = Align.FlexStart;
        pick.style.marginLeft = pick.style.marginRight = pick.style.marginTop = pick.style.marginBottom = 0; Pad(pick, 6, 12); Radius(pick, 16); Outline(pick, 1, new Color(1, 1, 1, 0.08f));
        pick.style.backgroundImage = Grad(Hex(0x2B313C), Hex(0x171A20)); var pkl = Eyebrow($"Exercise {active.idx + 1} of {active.w.exercises.Count}"); pkl.pickingMode = PickingMode.Ignore; pick.Add(pkl);
        var pc0 = Chev(false, 14); pc0.style.marginLeft = 6; pick.Add(pc0); Press(pick); body.Add(pick);
        // Head (Session.jsx .ex-head): the name (tap = progress and how-to), ⋯ = swap sheet; the Kara demo square below.
        var head = Row(); head.style.alignItems = Align.Center; head.style.marginTop = 6;
        var nm = Strong(e.name, 20, Ink); nm.style.flexGrow = 1; nm.style.flexShrink = 1; nm.style.whiteSpace = WhiteSpace.Normal; head.Add(nm);
        nm.RegisterCallback<ClickEvent>(_ => ExerciseScreen(e.id, SessionScreen)); // tap the name: its progress and how-to
        head.Add(Round("⋯", () => SwapSheet(e.id))); body.Add(head); body.Add(KaraDemo(e.id, e.name));
        if (e.why != null) { var wy = Strong(e.why, 13, Reward); wy.style.whiteSpace = WhiteSpace.Normal; wy.style.marginTop = 6; body.Add(wy); }
        if (active.idx == 0) foreach (var n in active.w.notes) body.Add(Sub(n));
        // Progression card: last time (or "First time") and the coach's hint ("Feeling strong…").
        var pc = Card(false, true); pc.style.marginTop = 8;
        pc.Add(Sub(p.last != null ? "Last: " + p.last : "First time"));
        if (!string.IsNullOrEmpty(p.why)) { var cw = Strong(p.why, 14, Volt); cw.style.whiteSpace = WhiteSpace.Normal; cw.style.marginTop = 2; pc.Add(cw); }
        body.Add(pc);
        var place = db.profile.styles.Contains("gym") ? "gym" : "home";
        var tip = Gear.WithPro(Gear.Tip(e.id, active.checkin?.pain, place, db.sessions));
        if (tip != null) { var tc = Card(false, true); tc.style.marginTop = 8; var tt = Strong("Gear tip  ", 14, Volt); tc.Add(tt); var tx = Para(tip, 14); tc.Add(tx); body.Add(tc); }
        body.Add(Gap(10));
        // kg / lb per exercise (profile.exUnits, like the PWA); weights are stored in kg and shown in this unit.
        var u = db.profile.exUnits.TryGetValue(e.id, out var eu) ? eu : db.profile.units ?? "kg";
        var step = Load.StepFor(ex, u); var type = Load.TypeOf(ex);
        bool weighted = !(type is "bodyweight" or "timed") || p.sets.Any(x => x.weight > 0); // + Add weight shows it on bodyweight moves
        var prev = Stats.PreviousSets(db.sessions, e.id);
        var rng = e.repRange ?? ex?.repRange ?? new[] { 8, 12 };
        var lr = Row(); lr.style.alignItems = Align.Center; lr.style.justifyContent = Justify.SpaceBetween;
        var wl = LabelText($"Working sets · {rng[0]}–{rng[1]} reps · {Cap(type)}"); wl.style.flexShrink = 1; lr.Add(wl);
        if (weighted) lr.Add(Segmented(new[] { "kg", "lbs" }, u == "kg" ? 0 : 1, i => { db.profile.exUnits[e.id] = i == 0 ? "kg" : "lb"; Store.Save(); SessionScreen(); }));
        body.Add(lr);
        var first = p.sets.FirstOrDefault(x => !x.warmup);
        if (type == "barbell" && first != null && first.weight > 0) { var pl = Sub("Plates: " + Load.PlatesText(first.weight, u)); pl.style.marginBottom = 4; body.Add(pl); }
        body.Add(Gap(6));
        string W(double kg) => (type == "added" ? "+" : type == "assisted" ? "−" : "") + Js.N(Math.Round(Load.ToUnit(kg, u) * 10) / 10) + " " + (u == "lb" ? "lbs" : u) + (type == "dumbbell" ? " ea" : ""); // Session.jsx: 1 decimal
        double Bump(double kg, int d) { var shown = Math.Round(Load.ToUnit(kg, u) * 100) / 100; return Math.Max(0, Load.FromUnit(Math.Round((shown + d * step) / step) * step, u)); }
        for (int i = 0; i < p.sets.Count; i++)
        {
            var s = p.sets[i]; int k = i; int setNo = p.sets.Take(i + 1).Count(x => !x.warmup);
            var pv = !s.warmup && setNo - 1 < prev.Count ? prev[setNo - 1] : null; // last time's matching set
            string pvText = pv == null ? null : pv.weight > 0 ? $"Last {Js.N(Math.Round(Load.ToUnit(pv.weight.Value, u) * 10) / 10)}×{pv.reps}" : $"Last {pv.reps}{(type == "timed" ? "s" : "")}";
            body.Add(SetRow(s.warmup ? "Ramp" : $"Set {setNo}", s.warmup ? $"{s.pct}%" : pvText, s.done,
                weighted ? W(s.weight) : null, () => { s.weight = Bump(s.weight, -1); SessionScreen(); }, () => { s.weight = Bump(s.weight, 1); SessionScreen(); },
                type == "timed" ? $"{s.reps} s" : $"{s.reps} reps", () => { s.reps = Math.Max(1, s.reps - 1); SessionScreen(); }, () => { s.reps++; SessionScreen(); },
                () => TickSet(k), PopNext == $"set{active.idx}:{k}" && s.done,
                db.profile.advanced && !s.warmup ? Pill(s.rpe != null ? $"RPE {s.rpe}" : "RPE", s.rpe != null, () => { s.rpe = s.rpe >= 10 ? null : (s.rpe ?? 6) + 1; SessionScreen(); }) : null));
            if (s.done && PopNext == $"set{active.idx}:{k}") PopNext = null;
        }
        var add = Btn("+ Add set", Kind.Ghost, () => { var last = p.sets.Last(); p.sets.Add(new LiveSet { reps = last.reps, weight = last.weight }); SessionScreen(); }, true);
        body.Add(add);
        if (p.sets.Count(x => !x.warmup) > 1) body.Add(Btn("− Remove last set", Kind.Ghost, () => { p.sets.RemoveAt(p.sets.Count - 1); SessionScreen(); }, true));
        if (!weighted) body.Add(Btn("+ Add weight", Kind.Ghost, () => { foreach (var x in p.sets.Where(x => !x.done)) x.weight = Load.FromUnit(step, u); SessionScreen(); }, true));
        if (p.sets.Any(x => x.done && !x.warmup && SessionRules.IsPR(e.id, new SetLog { reps = x.reps, weight = (float)x.weight }, db.sessions)))
        { var prc = Card(false, true); prc.style.marginTop = 8; Outline(prc, 2, Reward); prc.Add(Strong("New PR", 16, Reward)); prc.Add(Sub("Beat your best.")); body.Add(prc); }

        // rest timer bar
        restBar = new VisualElement(); restBar.style.display = rest > 0 ? DisplayStyle.Flex : DisplayStyle.None; restBar.style.marginBottom = 8;
        var rr = Row(); restTime = Game(Clock(rest), 26); rr.Add(Spaced(LabelText("REST"), 8, 0));
        restRing = new VisualElement { pickingMode = PickingMode.Ignore }; restRing.style.width = restRing.style.height = 34; restRing.style.marginRight = 8; // ring empties as the rest runs down
        restRing.generateVisualContent += ctx => { var pz = ctx.painter2D; var mid = new Vector2(17, 17); pz.lineWidth = 5; pz.lineCap = LineCap.Round;
            pz.strokeColor = new Color(Volt.r, Volt.g, Volt.b, 0.18f); pz.BeginPath(); pz.Arc(mid, 14, 0, 360); pz.Stroke();
            float left = restTotal > 0 ? Mathf.Clamp01(rest / restTotal) : 0; if (left > 0.003f) { pz.strokeColor = Volt; pz.BeginPath(); pz.Arc(mid, 14, -90, -90 + 360 * left); pz.Stroke(); } };
        rr.Add(restRing); rr.Add(restTime);
        var sp = new VisualElement(); sp.style.flexGrow = 1; rr.Add(sp); rr.Add(Spaced(Btn("−15", Kind.Soft, () => { rest = Mathf.Max(0.01f, rest - 15); }, true), 6, 0));
        rr.Add(Spaced(Btn("+15", Kind.Soft, () => { rest += 15; restTotal += 15; }, true), 6, 0));
        rr.Add(Btn("Skip", Kind.Soft, () => { rest = 0; restBar.style.display = DisplayStyle.None; }, true));
        var track = Box(0, 8, Steel, 4); track.style.width = new Length(100, LengthUnit.Percent); track.style.marginTop = 6; restFill = Box(0, 8, Volt, 4); track.Add(restFill);
        restBar.Add(rr); restBar.Add(track); bottom.Add(restBar);

        bool last = Enumerable.Range(0, active.w.exercises.Count).All(j => j == active.idx || active.seen[j]);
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
    // Swap this exercise (Session.jsx sheet): up to 3 safe options for today's sore joints, mode and place.
    void SwapSheet(string id)
    {
        var db = Store.Db; var sh = MakeSheet(root, "Swap this exercise");
        var place = db.profile.styles.Contains("gym") ? "gym" : "home";
        var opts = SessionRules.SwapOptions(id, active.checkin?.pain?.Keys, db.profile.gentleMode, place, active.w.exercises.Select(x => x.id)).Take(3).ToList();
        sh.body.Add(Sub("Same muscle, kinder to what’s sore today.")); sh.body.Add(Gap(8));
        if (opts.Count == 0) sh.body.Add(Para("No safe swap here. Do fewer sets, or skip it.", 15));
        foreach (var o in opts)
        {
            var row = Row(); row.style.alignItems = Align.Center; row.style.marginBottom = 8; row.style.backgroundColor = Steel; Radius(row, 18); Pad(row, 8, 10);
            row.Add(Spaced(Kara2D.Mini(o.id, 56), 10, 0));
            var col = new VisualElement(); col.style.flexGrow = 1; col.style.flexShrink = 1; col.Add(Strong(o.name, 16, Ink)); col.Add(Sub($"{o.muscle} · {o.equipment}")); row.Add(col);
            row.Add(Icon("check", 32));
            row.RegisterCallback<ClickEvent>(_ =>
            {
                var cur = active.w.exercises[active.idx];
                var nr = new WorkoutRow { id = o.id, name = o.name, sets = cur.sets, repRange = o.repRange, restSec = o.restSec, swappedFrom = cur.id, why = $"{cur.name} swapped for {o.name} (your pick)" };
                active.w.exercises[active.idx] = nr;
                var u = db.profile.exUnits.TryGetValue(o.id, out var eu) ? eu : db.profile.units;
                active.pre[active.idx] = SessionRules.For(o.id, cur.sets, db.sessions, u, repRange: o.repRange);
                root.Remove(sh.wrap); toaster.Show($"Swapped to {o.name}.", ToastKind.Success); SessionScreen();
            });
            sh.body.Add(row);
        }
        sh.onClose = () => root.Remove(sh.wrap); sh.Open();
    }
    // Set row (every page that logs sets): label · weight stepper · reps stepper · Done box. weight == null hides the weight stepper.
    VisualElement SetRow(string label, string sub, bool done, string weight, Action wMinus, Action wPlus, string reps, Action rMinus, Action rPlus, Action tick, bool pop, VisualElement extra = null)
    {
        var c = new VisualElement(); c.style.marginBottom = 8; Radius(c, 18); Pad(c, 10, 10);
        c.style.backgroundImage = done ? Grad(Hex(0x2C4519), Hex(0x16230E)) : Grad(Hex(0x2B313C), Hex(0x171A20));
        c.style.borderTopWidth = c.style.borderLeftWidth = c.style.borderRightWidth = 2; c.style.borderBottomWidth = 3;
        c.style.borderTopColor = c.style.borderLeftColor = c.style.borderRightColor = c.style.borderBottomColor = done ? Volt : new Color(1, 1, 1, 0.06f);
        var r = Row(); r.style.alignItems = Align.Center;
        var lc = new VisualElement(); lc.style.width = 54; lc.style.flexShrink = 0; lc.style.marginRight = 6;
        lc.Add(Strong(label, 15, done ? Volt : Ink));
        if (sub != null) { var sl = Strong(sub, 11, Muted); sl.style.whiteSpace = WhiteSpace.Normal; sl.style.marginTop = 1; lc.Add(sl); }
        r.Add(lc);
        if (weight != null) r.Add(Stepper(weight, wMinus, wPlus));
        r.Add(Stepper(reps, rMinus, rPlus));
        var box = DoneBox(done, 44); var btn = new Button(() => { Fx.Play("tap"); tick(); }) { text = "" }; btn.style.backgroundColor = Color.clear; Outline(btn, 0, Color.clear); Pad(btn, 0, 0);
        btn.style.marginLeft = 2; btn.style.marginRight = btn.style.marginTop = btn.style.marginBottom = 0; btn.Add(box); Press(btn); r.Add(btn);
        if (pop) Pop(box, 0.5f, 0.34f);
        c.Add(r);
        if (extra != null) { extra.style.marginTop = 8; extra.style.alignSelf = Align.FlexStart; c.Add(extra); }
        return c;
    }
    // Compact stepper for set rows: [−] value [+], fills its share of the row.
    VisualElement Stepper(string text, Action minus, Action plus)
    {
        var r = Row(); r.style.flexGrow = 1; r.style.flexBasis = 0; r.style.flexShrink = 1; r.style.marginRight = 6; r.style.height = 44; r.style.alignItems = Align.Center;
        r.style.backgroundColor = Hex(0x121418); Radius(r, 22); Pad(r, 0, 3); Outline(r, 1, new Color(1, 1, 1, 0.06f));
        Button B(string g, Action a) { var b = Round(g, a); b.style.width = b.style.height = 32; Radius(b, 16); b.Q<Label>().style.fontSize = 16; return b; }
        r.Add(B("−", minus));
        var t = Strong(text, text.Length > 6 ? 12 : 14, Ink); t.style.flexGrow = 1; t.style.flexShrink = 1; t.style.unityTextAlign = TextAnchor.MiddleCenter; t.style.overflow = Overflow.Hidden; r.Add(t);
        r.Add(B("+", plus));
        return r;
    }
    VisualElement Num(string text, Action minus, Action plus)
    {
        // PWA .stepper: one dark pill, round − and + at the ends, the value in bold between
        var r = Row(); r.style.marginRight = 8; r.style.backgroundColor = Hex(0x121418); Radius(r, 22); Pad(r, 3, 3); r.style.alignItems = Align.Center;
        var m = Round("−", minus); m.style.width = m.style.height = 36; r.Add(m);
        var t = Strong(text, 15, Ink); t.style.minWidth = 70; t.style.unityTextAlign = TextAnchor.MiddleCenter; r.Add(t);
        var pl = Round("+", plus); pl.style.width = pl.style.height = 36; r.Add(pl);
        return r;
    }
    void TickSet(int i)
    {
        var db = Store.Db; var e = active.w.exercises[active.idx]; var s = active.pre[active.idx].sets[i];
        s.done = !s.done; if (s.done) { Fx.Play("done"); PopNext = $"set{active.idx}:{i}"; }
        if (s.done && !s.warmup)
        {
            if (SessionRules.IsPR(e.id, new SetLog { reps = s.reps, weight = (float)s.weight }, db.sessions)) toaster.Show($"New record on {e.name}!", ToastKind.Success);
            rest = restTotal = e.restSec;
        }
        SessionScreen();
    }
    // Next: mark this move seen, then go to the next unseen move in list order (wrapping); none left = finish.
    void Next()
    {
        rest = 0; int n = active.w.exercises.Count; active.seen[active.idx] = true;
        for (int k = 1; k < n; k++) { int j = (active.idx + k) % n; if (!active.seen[j]) { active.idx = j; frameTitle = null; SessionScreen(); return; } } // new exercise starts at the top
        FinishSession();
    }
    static VisualElement Chev(bool up, float size = 16)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size;
        e.generateVisualContent += ctx => { var p = ctx.painter2D; p.strokeColor = Volt; p.lineWidth = 2.6f; p.lineCap = LineCap.Round; p.lineJoin = LineJoin.Round; float m = size / 2, a = size * 0.28f, y0 = up ? m + a / 2 : m - a / 2, y1 = up ? m - a / 2 : m + a / 2;
            p.BeginPath(); p.MoveTo(new(m - a, y0)); p.LineTo(new(m, y1)); p.LineTo(new(m + a, y0)); p.Stroke(); };
        return e;
    }
    // Exercise picker: the program's moves with their progress; tap one to jump there, arrows to reorder. Logs stay with their move.
    void OrderSheet()
    {
        var sh = MakeSheet(root, "Pick an exercise"); sh.body.Add(Sub("Machine taken? Jump to any move, or change the order.")); sh.body.Add(Gap(8));
        var list = new VisualElement(); sh.body.Add(list);
        void Move(int i, int j)
        {
            var w = active.w.exercises; (w[i], w[j]) = (w[j], w[i]); (active.pre[i], active.pre[j]) = (active.pre[j], active.pre[i]); (active.seen[i], active.seen[j]) = (active.seen[j], active.seen[i]);
            if (active.idx == i) active.idx = j; else if (active.idx == j) active.idx = i; Draw();
        }
        void Draw()
        {
            list.Clear(); int n = active.w.exercises.Count;
            for (int i = 0; i < n; i++)
            {
                int k = i; var e = active.w.exercises[i]; var p = active.pre[i]; bool cur = i == active.idx;
                int work = p.sets.Count(x => !x.warmup), done = p.sets.Count(x => x.done && !x.warmup);
                var row = Row(); row.style.alignItems = Align.Center; row.style.marginBottom = 8; Radius(row, 18); Pad(row, 8, 10);
                row.style.backgroundImage = cur ? Grad(Hex(0x2C4519), Hex(0x16230E)) : Grad(Hex(0x2B313C), Hex(0x171A20)); Outline(row, cur ? 2 : 1, cur ? Volt : new Color(1, 1, 1, 0.06f));
                var num = Strong((i + 1).ToString(), 14, cur ? OnVolt : Volt); num.style.width = num.style.height = 28; Radius(num, 14); num.style.unityTextAlign = TextAnchor.MiddleCenter;
                num.style.backgroundColor = cur ? Volt : Hex(0x121418); num.style.marginRight = 10; num.style.flexShrink = 0; row.Add(num);
                var col = new VisualElement(); col.style.flexGrow = 1; col.style.flexShrink = 1; var nm = Strong(e.name, 16, Ink); nm.style.whiteSpace = WhiteSpace.Normal; col.Add(nm);
                col.Add(Sub($"{done}/{work} sets" + (cur ? " · now" : active.seen[i] && done == 0 ? " · skipped" : done >= work && work > 0 ? " · done" : ""))); row.Add(col);
                Button Arrow(bool up, bool on) { var b = Round("", () => Move(k, up ? k - 1 : k + 1)); b.Clear(); b.Add(Chev(up)); b.style.width = b.style.height = 40; b.style.marginLeft = 6; b.SetEnabled(on); if (!on) b.style.opacity = 0.3f; return b; }
                row.Add(Arrow(true, i > 0)); row.Add(Arrow(false, i < n - 1));
                Press(row); row.RegisterCallback<ClickEvent>(ev => { if (ev.target is Button || (ev.target as VisualElement)?.parent is Button) return; Fx.Play("tap"); if (active.idx != k) { active.idx = k; frameTitle = null; } sh.Close(); });
                list.Add(row);
            }
        }
        Draw(); sh.onClose = () => { root.Remove(sh.wrap); SessionScreen(); }; sh.Open();
    }

    // ================= Finish =================
    void FinishSession()
    {
        var db = Store.Db; var today = Dates.Today();
        int xpBefore = Xp.Total(db, today), ironBefore = Gym.Iron(db, today), coinsBefore = Gym.Coins(db), lvlBefore = Xp.LevelFor(xpBefore).level;
        int claimBefore = Achievements.Claimable(Achievements.Progress(db, Streak.Of(db, today).best)), streakBefore = Streak.Of(db, today).current;
        var s = new Session { date = today, type = "lift", dayKey = active.key, title = active.title, warmup = active.warmup, minutes = Mathf.Max(1, Mathf.RoundToInt((Time.realtimeSinceStartup - active.started) / 60)) };
        var prNames = new List<string>(); int setCount = 0;
        for (int i = 0; i < active.w.exercises.Count; i++)
        {
            var e = active.w.exercises[i]; var p = active.pre[i];
            var done = p.sets.Where(x => x.done && !x.warmup).ToList(); if (done.Count == 0) continue;
            var log = new LoggedExercise { id = e.id, target = new Target { reps = p.targetReps, weight = (float)p.targetWeight } };
            bool pr = false;
            foreach (var d in done)
            {
                var set = new SetLog { reps = d.reps, weight = (float)d.weight, rpe = d.rpe };
                pr |= SessionRules.IsPR(e.id, set, db.sessions); log.sets.Add(set); setCount++;
            }
            if (pr) prNames.Add(e.name);
            s.exercises.Add(log);
        }
        if (s.exercises.Count == 0) { toaster.Show("No sets ticked, nothing to save.", ToastKind.Warn); SessionScreen(); return; }
        db.sessions.Add(s); Store.Save(); town.RefreshHud();

        // Everything below is derived from the log after the save.
        int xpAfter = Xp.Total(db, today); var lvl = Xp.LevelFor(xpAfter); var streak = Streak.Of(db, today);
        int ironGain = Gym.Iron(db, today) - ironBefore, coinGain = Gym.Coins(db) - coinsBefore;
        int newAwards = Achievements.Claimable(Achievements.Progress(db, streak.best)) - claimBefore;
        var next = Gym.NextGoal(db); bool canBuild = next is { } ng && Gym.Iron(db, today) >= ng.cost;
        var t = active.title; active = null;

        // The reward moment (docs 03): feel first, numbers second, forward pull last. Each beat fades in after the last.
        var (body, bottom) = Frame(null, null); int beat = 0;
        VisualElement Beat(VisualElement v)
        {
            v.style.opacity = 0; body.Add(v); body.Add(Gap(10)); int at = ReduceMotion ? 0 : 350 * beat++;
            Ease(v, 260, "opacity", "translate"); if (!ReduceMotion) v.style.translate = new Translate(0, 12);
            v.schedule.Execute(() => { v.style.opacity = 1; v.style.translate = new Translate(0, 0); }).StartingIn(at); return v;
        }
        // 1. Workout complete + Kara
        var (_, line) = KaraSay("finished", db.profile.voice, db.profile.gentleMode, today);
        // A result card with a glossy icon on its left; the card's own content moves into a column beside it.
        VisualElement Iconed(VisualElement card, string icon, Color tint)
        {
            var col = new VisualElement(); col.style.flexGrow = 1; col.style.flexShrink = 1; foreach (var ch in card.Children().ToList()) col.Add(ch);
            var row = Row(); row.style.alignItems = Align.Center; var gi = icon is "xp" or "iron" or "flame" ? Icon(icon, 58) : GlossIcon(icon, tint, 52); gi.style.marginRight = 12; row.Add(gi); row.Add(col); card.Add(row); // 3D set art stands on its own; others keep the orb
            Pop(gi, 0.6f, 0.4f, 0.35f * beat); return card; // TODO real badge art for the gym card
        }
        var hero = new VisualElement();
        var kara = IconSlot(120); kara.style.alignSelf = Align.Center; kara.style.marginBottom = 10; hero.Add(kara); // TODO Kara celebration art
        Pop(kara, 0.5f, 0.45f); Confetti(body, 150); // light burst on entry
        hero.Add(Eyebrow($"{t} done")); hero.Add(H1("Workout complete!")); hero.Add(Para($"Kara: “{line}”", 16)); Beat(hero);
        // 2. XP bar fills (level-up pop if crossed)
        if (lvl.level > lvlBefore) Fx.Play("level");
        var xl = Para(lvl.level > lvlBefore ? $"LEVEL UP! Level {lvl.level} {lvl.title}" : $"+{xpAfter - xpBefore} XP · Level {lvl.level} {lvl.title}", 16); var xc = Card(); xc.Add(xl);
        if (lvl.level <= lvlBefore) CountUp(xl, xpAfter - xpBefore, n => $"+{n} XP · Level {lvl.level} {lvl.title}", 0.7f, 0.35f * beat);
        if (lvl.level > lvlBefore) Outline(xc, 2, Reward);
        var bar = Box(0, 10, Steel, 5); bar.style.width = new Length(100, LengthUnit.Percent); bar.style.marginTop = 6;
        var fill = Box(0, 10, Volt, 5); fill.style.width = new Length(0, LengthUnit.Percent); bar.Add(fill); xc.Add(bar);
        xc.Add(Sub($"{lvl.toNext} XP to the next level")); Iconed(xc, "xp", Hex(0xB8F000)); Beat(xc);
        float target = 100f * lvl.into / Math.Max(1, lvl.need); Ease(fill, 700, "width"); fill.schedule.Execute(() => fill.style.width = new Length(target, LengthUnit.Percent)).StartingIn(ReduceMotion ? 0 : 350 * beat); // fills left to right
        // 3. Iron + Coins count up
        var money = Row(); var ironLabel = Para("+0 Iron", 20); var ironCard = Card(true, true); ironCard.style.flexGrow = 1; ironCard.Add(LabelText("IRON")); ironCard.Add(ironLabel); Iconed(ironCard, "iron", Hex(0x8FA3BF)); money.Add(Spaced(ironCard, 6, 0));
        Label coinLabel = null; if (coinGain > 0) { var cc = Card(true, true); cc.style.flexGrow = 1; coinLabel = Para("+0 coins", 20); cc.Add(LabelText("COINS")); cc.Add(coinLabel); Iconed(cc, "coin", Hex(0xFFC83D)); money.Add(cc); }
        Beat(money); int tick = 0, start = 350 * beat;
        money.schedule.Execute(() =>
        {
            tick++; float k = Mathf.Clamp01(tick / 20f);
            ironLabel.text = $"+{Mathf.RoundToInt(ironGain * k)} Iron"; if (coinLabel != null) coinLabel.text = $"+{Mathf.RoundToInt(coinGain * k)} coins";
        }).StartingIn(start).Every(40).Until(() => tick >= 20);
        // 4. PRs, called out loud
        if (prNames.Count > 0) { var pc = Card(false, true); Outline(pc, 2, Reward); pc.Add(LabelText(prNames.Count == 1 ? "NEW RECORD" : $"{prNames.Count} NEW RECORDS")); pc.Add(Para(string.Join(", ", prNames), 16)); Beat(pc); }
        // 5. Badge unlock: a real reveal, not a toast
        if (newAwards > 0) { var bc = Card(true, true); Outline(bc, 2, Reward); bc.Add(LabelText("AWARD UNLOCKED")); bc.Add(Para($"{newAwards} new award{(newAwards == 1 ? "" : "s")} to claim. Coins inside.", 16)); bc.Add(Btn("Open awards", Kind.Reward, () => OpenProgress("awards"), true)); Beat(bc); }
        // 6. Streak +1, held for last among the stats
        bool up = streak.current > streakBefore; string Days(int n) => $"{n} {(n == 1 ? "day" : "days")}{(up ? " · +1" : "")}";
        var sl = Para(Days(streak.current), 20); var sc = Card(false, true); sc.Add(LabelText("STREAK")); sc.Add(sl); Iconed(sc, "flame", Hex(0xFF8A3D)); int sAt = beat; Beat(sc);
        CountUp(sl, streak.current, Days, 0.5f, 0.35f * sAt);
        // 7. Forward pull: your gym can grow
        if (canBuild && next is { } goal) { var gc = Card(true, true); Outline(gc, 2, Volt); gc.Add(LabelText("YOUR GYM CAN GROW")); gc.Add(Para($"You can afford the {goal.label.ToLower()} ({goal.cost} Iron).", 16)); Iconed(gc, "rack", Hex(0xB8F000)); gc.style.paddingRight = 44;
            var chev = Strong("›", 30, Volt); chev.style.position = Position.Absolute; chev.style.right = 16; chev.style.top = 0; chev.style.bottom = 0; chev.style.unityTextAlign = TextAnchor.MiddleCenter; chev.pickingMode = PickingMode.Ignore; gc.Add(chev);
            Press(gc); gc.RegisterCallback<ClickEvent>(_ => { Fx.Play("tap"); Close(); OpenBuild(); }); // the card is a button: same as "Build it now"
            int gAt = beat; Beat(gc);
            Pop(gc, 0.85f, 0.4f, 0.35f * gAt); Confetti(gc, 350 * gAt + 120); bottom.Add(Btn("Build it now", Kind.Primary, () => { Close(); OpenBuild(); })); bottom.Add(Gap(8)); }
        bottom.Add(Btn("Share", Kind.Soft, () => ShareElement(body, "carabuff-workout.png", $"{t} done with Carabuff"))); bottom.Add(Gap(8));
        bottom.Add(Btn("Back to the gym", canBuild ? Kind.Soft : Kind.Primary, Close));
        town.Dress();
    }
}
