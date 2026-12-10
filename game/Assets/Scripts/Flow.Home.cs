using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using Newtonsoft.Json;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// Home (port of Home.jsx + Skip.jsx + data/kara.js + data/missions.js): Kara's line and today's card above the
// gym, the earned-skip screen with 5-minute missions, and the daily quests sheet.
public partial class Flow
{
    // ---- Kara's lines (same line all day, seeded by date, like karaSay) ----
    class KaraData { public Dictionary<string, string> moods; public Dictionary<string, Dictionary<string, string[]>> lines; }
    static KaraData kara;
    public static (string mood, string line) KaraSay(string moment, string voice, bool gentle, string seed)
    {
        kara ??= JsonConvert.DeserializeObject<KaraData>(Resources.Load<TextAsset>("Data/kara").text);
        var v = gentle ? "gentle" : voice ?? "normal";
        if (!kara.lines.TryGetValue(moment, out var set)) set = kara.lines["gymDay"];
        if (!set.TryGetValue(v, out var arr)) arr = set["normal"];
        int h = 7; foreach (var c in moment + seed) h = unchecked(h * 31 + c);
        return (kara.moods.TryGetValue(moment, out var m) ? m : "determined", arr[(int)(Math.Abs((long)h) % arr.Length)]);
    }

    // ---- today's card (Hud shows it above the tabs) ----
    int pets;
    public VisualElement TodayCard()
    {
        var db = Store.Db; var wrap = new VisualElement();
        if (!Store.Onboarded)
        {
            var c0 = Card(); c0.Add(Eyebrow("Welcome")); c0.Add(H1("Meet Kara")); c0.Add(Gap(8)); c0.Add(Btn("Let’s set you up", Kind.Primary, () => Onboarding(1)));
            wrap.Add(c0); return wrap;
        }
        var key = TodayKey(out var today); var day = key != null ? PlanBuilder.DayFor(key, db.sessions) : null;
        var st = Streak.Of(db, today);
        bool missionToday = db.missions.Any(m => m.date == today);
        bool done = db.sessions.Any(s => s.date == today) || missionToday || db.cardio.Any(c => c.date == today);
        var pause = db.pauses.LastOrDefault(p => string.CompareOrdinal(p.from, today) <= 0 && string.CompareOrdinal(p.to, today) >= 0);
        bool skipped = db.skips.Any(s => s.date == today);
        var state = pause != null && !done ? "pause" : done ? "done" : skipped ? "skipped" : day != null ? "train" : "rest";
        bool early = st.best < 90;
        var moment = state switch { "pause" => "restDay", "done" => missionToday ? "streakSaved" : "done", "skipped" => "skip", "rest" => "restDay", _ => early ? "early" : "gymDay" };
        var say = KaraSay(moment, db.profile.voice, db.profile.gentleMode, today + (pets > 0 ? "#" + pets : ""));

        // Kara's speech bubble above the card, like the app
        var bub = new VisualElement(); bub.style.backgroundColor = new Color(0.1f, 0.11f, 0.14f, 0.92f); Radius(bub, 18); Pad(bub, 10, 14); bub.style.marginBottom = 10; bub.style.marginRight = 60;
        var line = Para(say.line, 15); line.style.color = Ink; bub.Add(line); bub.RegisterCallback<PointerUpEvent>(_ => { pets++; town.RefreshHud(); }); wrap.Add(bub);
        var c = Card(false, true); c.style.backgroundColor = new Color(0.1f, 0.11f, 0.14f, 0.94f);
        var top = Row(); var eb = Eyebrow(early ? $"Day {Math.Max(1, st.current)} of 90" : "Today"); eb.style.flexGrow = 1; top.Add(eb);
        if (state == "train" && day.type != "cardio") top.Add(Chip($"{PlanBuilder.Minutes(day)} min", true));
        c.Add(top);
        var (title, sub) = state switch
        {
            "train" => (db.profile.gentleMode ? "Today’s movement" : day.title ?? day.name, day.type == "cardio" ? "Cardio day: walk, run, ride or swim. Any of it counts." : $"{day.items.Count} {(db.profile.gentleMode ? "easy moves" : "exercises")}"),
            "pause" => ("On a break", $"Rest up. Your streak is frozen until {pause.to}."),
            "rest" => ("Rest day", "Recovery is training too. It counts for your streak."),
            "done" => ("Done for today ✓", missionToday ? "Mission done, streak saved." : "Workout logged. Your gym grew."),
            _ => ("Skipped today", "That’s okay. Tomorrow we go again."),
        };
        var t = H1(title); t.style.fontSize = 30; c.Add(t); c.Add(Sub(sub)); c.Add(Gap(4));
        // week strip
        var strip = Row(); var byDate = st.days.GroupBy(d => d.date).ToDictionary(g => g.Key, g => g.Last().status); var ws = Dates.WeekStart(today); int ti = Dates.WeekdayIndex(today);
        for (int i = 0; i < 7; i++)
        {
            var d = Dates.AddDays(ws, i); byDate.TryGetValue(d, out var s);
            var cell = new VisualElement(); cell.style.flexGrow = 1; cell.style.alignItems = Align.Center;
            cell.Add(Sub(PlanBuilder.Weekdays[i].Substring(0, 1)));
            var dot = Box(22, 22, s is "train" or "mission" ? Volt : s == "token" ? Reward : Color.clear, 11); Outline(dot, 2, i == ti ? Ink : Volt); cell.Add(dot);
            strip.Add(cell);
        }
        c.Add(strip); c.Add(Gap(6));
        if (state == "train" && day.type == "cardio") { c.Add(Btn("Log today’s cardio", Kind.Primary, OpenCardio)); c.Add(Btn("Can’t today?", Kind.Ghost, SkipScreen, true)); }
        else if (state == "train") { c.Add(Btn(db.profile.gentleMode ? "Start today’s movement" : "Check in & start", Kind.Primary, StartToday)); var links = Row(); links.style.justifyContent = Justify.Center; links.Add(Btn("Can’t today?", Kind.Ghost, SkipScreen, true)); links.Add(Btn("Need a break?", Kind.Ghost, BreakScreen, true)); c.Add(links); }
        else if (state == "pause") c.Add(Btn("I’m back, end the break", Kind.Soft, () => { pause.to = Dates.AddDays(today, -1); Store.Save(); town.RefreshHud(); }));
        else if (state == "rest") c.Add(Btn("Train anyway", Kind.Soft, StartToday));
        else if (state == "skipped") c.Add(Btn("Changed my mind, let’s train", Kind.Soft, () => { db.skips.RemoveAll(s => s.date == today); Store.Save(); StartToday(); }));
        else c.Add(Btn("See your progress", Kind.Soft, () => OpenProgress()));
        wrap.Add(c);
        return wrap;
    }
    public void CheckInNow() => StartToday();
    void StartTodayFromHome() { screen.style.display = DisplayStyle.Flex; StartToday(); }

    // ---- earned skip (F6) ----
    class MissionDef { public string id, name, dose, exerciseId; public int seconds; public string[] stresses = { }, steps = { }; public bool gentle, isReason, backFriendly; }
    class MissionList { public List<MissionDef> items; }
    static List<MissionDef> missionDefs;

    void SkipScreen()
    {
        var db = Store.Db; var today = Dates.Today(); var st = Streak.Of(db, today);
        missionDefs ??= JsonConvert.DeserializeObject<MissionList>(Resources.Load<TextAsset>("Data/missions").text).items;
        var ci = db.checkins.LastOrDefault(c => c.date == today);
        var sore = ci?.pain?.Keys.ToList() ?? new List<string>();
        var rated = missionDefs.Where(m => !m.isReason).Select(m =>
        {
            var hurts = m.stresses.Where(sore.Contains).ToList(); bool blocked = db.profile.gentleMode && !m.gentle;
            int score = (ci?.energy == "low" && m.seconds > 0 ? 2 : 0) + (sore.Contains("back") && m.backFriendly ? 1 : 0);
            return (m, dim: hurts.Count > 0 || blocked, why: hurts.Count > 0 ? "Loads your " + string.Join(", ", hurts) : blocked ? "Not in gentle mode" : null, score);
        }).ToList();
        var list = rated.Where(r => !r.dim).OrderByDescending(r => r.score).Concat(rated.Where(r => r.dim)).ToList();
        var best = list.FirstOrDefault(r => !r.dim).m?.id;

        var (body, bottom) = Frame("Skip today?", Close);
        var k = Card(true, true); k.Add(Para(db.seen.ContainsKey("skip") ? "Five minutes. That’s all I ask." : "Do a 5-minute mission and your streak stays.", 16)); body.Add(k); body.Add(Gap(10));
        body.Add(LabelText("Do a mini mission (keeps your streak)")); body.Add(Gap(6));
        foreach (var r in list)
        {
            var b = Choice(r.m.name, r.why ?? r.m.dose, r.m.id == best, () => { if (r.dim) toaster.Show($"{r.m.name}: {r.why}. Pick another one.", ToastKind.Warn); else MissionScreen(r.m); });
            if (r.dim) b.style.opacity = 0.5f; b.style.marginBottom = 8; body.Add(b);
        }
        var rc = Card(false, true); rc.Add(Para("Rest counts too", 15)); rc.Add(Sub("Planned rest and pain rest always count.")); body.Add(rc); body.Add(Gap(8));
        string reason = null; body.Add(Field("Why?", "", v => reason = v));
        bottom.Add(Sub(st.tokenLeft ? "Skipping without a mission uses this week’s free rest token." : "No rest token left this week, so skipping ends your streak.")); bottom.Add(Gap(6));
        bottom.Add(Btn("Skip anyway", Kind.Soft, () =>
        {
            db.skips.RemoveAll(s => s.date == today); db.skips.Add(new DateEntry { date = today, reason = string.IsNullOrWhiteSpace(reason) ? null : reason }); db.seen["skip"] = true; Store.Save();
            Close(); town.RefreshHud(); town.Say(st.tokenLeft ? "Skipped. This week’s rest token covers it." : "Skipped. Your streak starts again tomorrow.");
        }));
    }

    float missionLeft; bool missionRun; Label missionClock;
    void MissionScreen(MissionDef m)
    {
        int total = m.seconds > 0 ? m.seconds : 300; missionLeft = total; missionRun = false;
        var (body, bottom) = Frame("Mini mission", SkipScreen);
        body.Add(H1(m.name)); body.Add(Chip(m.dose)); body.Add(Gap(8));
        if (m.exerciseId != null && DemoStage.Has(m.exerciseId)) body.Add(Btn("▶ Watch how", Kind.Soft, () => ShowDemo(m.exerciseId, m.name), true));
        var tc = Card(false, true); tc.style.alignItems = Align.Center; missionClock = Game(Gps.Clock(total), 40); tc.Add(missionClock);
        Button run = null; run = Btn("Start timer", Kind.Soft, () => { missionRun = !missionRun; run.Q<Label>().text = missionRun ? "Pause" : "Resume"; }, true); tc.Add(run);
        body.Add(tc); body.Add(Gap(8));
        foreach (var s in m.steps) { bool on = false; Button b = null; b = Choice(s, null, false, () => { on = !on; Outline(b, 2, on ? Volt : Line); }); b.style.marginBottom = 6; body.Add(b); }
        body.Add(Sub("Honor system. Kara trusts you."));
        bottom.Add(Btn("I did it", Kind.Primary, () =>
        {
            int mins = missionLeft >= total ? Mathf.RoundToInt(total / 60f) : Mathf.Max(1, Mathf.RoundToInt((total - missionLeft) / 60f));
            var db = Store.Db; db.missions.Add(new Mission { date = Dates.Today(), minutes = mins }); db.seen["skip"] = true; Store.Save();
            missionClock = null; town.FinishWorkout(new List<LoggedSet>(), mins); Close(); town.Say("Mission done, streak saved");
        }));
    }
    void TickMission()
    {
        if (missionClock == null || !missionRun || missionLeft <= 0) return;
        missionLeft = Mathf.Max(0, missionLeft - Time.unscaledDeltaTime); missionClock.text = Gps.Clock(missionLeft);
    }

    // ---- daily quests ----
    public void OpenQuests()
    {
        var db = Store.Db; var key = TodayKey(out var today); var day = key != null ? PlanBuilder.DayFor(key, db.sessions) : null;
        var qs = Quests.Daily(db, today, day, db.checkins.LastOrDefault(c => c.date == today));
        var (body, bottom) = Frame("Today’s quests", Close);
        body.Add(Sub("Three a day. Honor ones you tick yourself.")); body.Add(Gap(8));
        foreach (var q in qs)
        {
            var b = Choice((q.done ? "✓ " : "") + q.title, q.honor ? "Tap when done" : null, q.done, () =>
            {
                if (!q.honor) return;
                if (!db.questTicks.TryGetValue(today, out var t)) db.questTicks[today] = t = new();
                t[q.id] = !q.done; Store.Save(); OpenQuests(); town.RefreshHud();
            });
            b.style.marginBottom = 8; body.Add(b);
        }
    }
    public int QuestsDone() { var db = Store.Db; if (!Store.Onboarded) return 0; var key = TodayKey(out var today); return Quests.Daily(db, today, key != null ? PlanBuilder.DayFor(key, db.sessions) : null, db.checkins.LastOrDefault(c => c.date == today)).Count(q => q.done); }
}
