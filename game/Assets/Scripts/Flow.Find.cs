using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using Carabuff.Engine;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// Find anything + exercise detail (port of FindAnything.jsx, ExerciseDetail.jsx and ExerciseExtras.jsx).
public partial class Flow
{
    static readonly (string title, string where, string go, string words)[] Places =
    {
        ("Check in & train", "Home", "checkin", "workout start today check-in mood energy pain sore"),
        ("Log cardio", "Cardio button", "cardio", "walk run bike swim row jump rope hike sports distance pace"),
        ("My splits", "Plan", "splits", "split builder edit plan program routine days rotation template custom exercise"),
        ("Plan for family", "Plan", "forSomeone", "mom dad parent friend someone share gentle"),
        ("This week’s plan", "Plan tab", "plan", "week schedule rest day switch calendar reminders"),
        ("Can’t today? 5-minute mission", "Home", "skip", "skip mission busy streak save"),
        ("Daily quests", "Quests button", "quests", "quest chest reward coins"),
        ("Protein shop", "Shop tab", "shop", "shop outfit shirt headband decor buy coins"),
        ("Activity rings & streaks", "Progress tab", "activity", "rings move train streak history progress"),
        ("Badges", "Progress tab", "badges", "badge milestone trophy"),
        ("Ranks: family leaderboard", "Family tab", "leaders", "leaderboard rank friends compete race league score points"),
        ("Notifications", "Bell", "inbox", "inbox alerts news"),
        ("Settings", "More", "settings", "options preferences"),
        ("Units: kg / lb", "Settings", "settings", "kg lb pounds kilos miles km plates units"),
        ("Workout reminders", "Settings", "settings", "reminder notification time alarm"),
        ("Take a break", "Settings", "break", "pause break vacation sick holiday freeze streak"),
        ("Backup & restore", "Settings", "settings", "backup export import restore data"),
        ("Import a plan from family", "Settings", "import", "import file plan friend"),
        ("Avatar", "Settings", "avatar", "avatar character body man woman"),
        ("Flex poses & progress photos", "Find", "flex", "flex pose photo progress picture mirror physique"),
        ("Kara’s voice & modes", "Settings", "settings", "voice gentle savage quiet mode"),
        ("Coach", "Progress", "coach", "coach advice tips weak muscles plateau"),
    };

    static string Norm(string s)
    {
        var d = s.ToLowerInvariant().Normalize(NormalizationForm.FormD); var b = new StringBuilder();
        foreach (var c in d) b.Append(c is >= 'a' and <= 'z' or >= '0' and <= '9' or ' ' ? c : CharUnicodeInfo.GetUnicodeCategory(c) == UnicodeCategory.NonSpacingMark ? '\0' : ' ');
        return b.ToString().Replace("\0", "");
    }

    // Find result icons, by destination (same art as the screen each one opens).
    static string GoIcon(string go) => go switch
    {
        "checkin" => "nav_checkin", "cardio" => "cardio_run", "splits" => "clipboard", "forSomeone" => "family", "plan" => "calendar", "skip" => "bolt",
        "quests" => "target", "shop" => "bag", "activity" => "recent_bars", "badges" => "trophy", "leaders" => "name_badge", "flex" => "dumbbell",
        "inbox" => "bell", "break" => "bandage", "import" => "import_plan", "avatar" => "kara_bust", "coach" => "coach", _ => "gear",
    };
    void Go(string where)
    {
        switch (where)
        {
            case "checkin": StartToday(); break; case "cardio": OpenCardio(); break; case "splits": OpenSplits(); break;
            case "forSomeone": OpenForSomeone(); break; case "plan": PlanScreen(); break; case "skip": SkipScreen(); break;
            case "quests": OpenQuests(); break; case "shop": OpenShop(); break; case "activity": OpenProgress("activity"); break;
            case "badges": OpenProgress("awards"); break; case "leaders": OpenLeaders(); break; case "flex": FlexScreen(); break;
            case "inbox": OpenInbox(); break; case "break": BreakScreen(); break; case "import": ImportScreen(); break;
            case "avatar": OpenAvatar(); break; case "coach": OpenCoach(); break; default: SettingsScreen(); break;
        }
    }

    public void OpenFind()
    {
        var (body, bottom) = Frame("Find anything", Close);
        var results = new VisualElement();
        var f = Field("", "", v => FillFind(results, v)); f.labelElement.style.display = DisplayStyle.None;
        f.textEdition.placeholder = "Try “cardio”, “kg”, “break”, “bench”…";
        body.Add(f); body.Add(results); FillFind(results, "");
    }
    void FillFind(VisualElement box, string q)
    {
        box.Clear(); var words = Norm(q).Split(' ', StringSplitOptions.RemoveEmptyEntries);
        bool Hit(string t) { var n = Norm(t); return words.All(n.Contains); }
        var places = words.Length > 0 ? Places.Where(p => Hit($"{p.title} {p.where} {p.words}")).ToList() : Places.Take(6).ToList();
        var moves = words.Length > 0 ? Library.All.Where(e => Hit($"{e.name} {e.muscle} {e.equipment} {string.Join(" ", e.place)}")).Take(8).ToList() : new List<Exercise>();
        if (places.Count > 0)
        {   // places: one card, list rows with an icon slot each
            box.Add(Gap(10)); box.Add(LabelText(words.Length == 0 ? "Popular" : "Places")); box.Add(Gap(6));
            var pc = Card(false, true); Pad(pc, 4, 12); for (int i = 0; i < places.Count; i++) { var p = places[i]; pc.Add(LinkRow(p.title, p.where, () => Go(p.go), i == places.Count - 1, Icon(GoIcon(p.go), 30))); } box.Add(pc);
        }
        if (moves.Count > 0)
        {
            box.Add(Gap(12)); box.Add(LabelText("Exercises · tap to see how")); box.Add(Gap(6));
            var mc = Card(false, true); Pad(mc, 4, 12);
            for (int i = 0; i < moves.Count; i++) { var e = moves[i]; mc.Add(LinkRow(e.name, $"{e.muscle} · {(e.place.Contains("home") ? "home or gym" : "gym")}", () => ExerciseScreen(e.id, OpenFind), i == moves.Count - 1, Icon("dumbbell", 30))); }
            box.Add(mc);
        }
        if (words.Length > 0 && places.Count == 0 && moves.Count == 0) box.Add(Sub($"Nothing found for “{q}”. Try a simpler word."));
    }

    // ---- exercise detail ----
    string exTab = "summary", exMetric = "heaviest", exRange = "3m";
    public void ExerciseScreen(string id, Action back)
    {
        var db = Store.Db; var ex = Library.Get(id); if (ex == null) return;
        var units = db.profile.units; double k = units == "lb" ? 2.20462 : 1;
        string Fmt(string m, double v) => m == "reps" ? $"{v} reps" : $"{Math.Round(v * k, 1)} {units}";
        var (body, bottom) = Frame(ex.name, back);
        var et = new[] { ("summary", "Summary"), ("history", "History"), ("how", "How to") };
        var tabs = Tabs("exercise", et.Select(x => x.Item2).ToList(), Math.Max(0, Array.FindIndex(et, x => x.Item1 == exTab)), i => { exTab = et[i].Item1; ExerciseScreen(id, back); }); tabs.style.marginBottom = 10;
        body.Add(tabs);
        if (exTab != "history") body.Add(KaraDemo(id, ex.name));

        if (exTab == "summary")
        {
            body.Add(Sub($"Primary: {ex.muscle}" + (ex.secondary.Count > 0 ? $" · Secondary: {string.Join(", ", ex.secondary)}" : "")));
            int days = exRange == "3m" ? 91 : exRange == "1y" ? 365 : 0;
            var since = days > 0 ? Dates.AddDays(Dates.Today(), -days) : null;
            var pts = Stats.MetricSeries(db.sessions, id, exMetric, since).Select(p => (p.date, exMetric == "reps" ? p.value : Math.Round(p.value * k, 1))).ToList();
            var c = Card(false, true); c.style.marginTop = 8;
            c.Add(Para(pts.Count > 0 ? (exMetric == "reps" ? $"{pts[^1].Item2} reps" : $"{pts[^1].Item2} {units}") + $"  ·  {pts[^1].date}" : "–", 18));
            var rr = Row(); foreach (var (r, n) in new[] { ("3m", "3 months"), ("1y", "Year"), ("all", "All") }) rr.Add(Spaced(Pill(n, exRange == r, () => { exRange = r; ExerciseScreen(id, back); }), 6, 0));
            c.Add(rr); c.Add(Chart(pts, exMetric == "reps" ? "reps" : units));
            var mr = Wrap(); foreach (var (m, n) in Stats.Metrics) mr.Add(Spaced(Pill(n, exMetric == m, () => { exMetric = m; ExerciseScreen(id, back); }), 6, 6));
            c.Add(mr); body.Add(c); body.Add(Gap(8));
            body.Add(LabelText("Personal records")); var rec = Stats.Records(db.sessions, id); var rc = Card(false, true);
            foreach (var (m, n) in Stats.Metrics) { var row = Row(); var l = Para(n, 15); l.style.flexGrow = 1; row.Add(l); row.Add(Sub(rec.TryGetValue(m, out var p) && p != null ? $"{Fmt(m, p.value)} · {p.date}" : "–")); rc.Add(row); }
            body.Add(rc);
        }
        else if (exTab == "history")
        {
            var log = Stats.ExerciseLog(db.sessions, id);
            if (log.Count == 0) body.Add(Sub("No sets logged yet. Do it once and it shows up here."));
            foreach (var (date, sets) in log)
            {
                var c = Card(false, true); c.style.marginBottom = 8; c.Add(Para(date, 15));
                for (int i = 0; i < sets.Count; i++) { var s = sets[i]; c.Add(Sub($"{i + 1}.  " + (s.weight > 0 ? $"{Math.Round(s.weight.Value * k, 1)} {units} × {s.reps}" : $"{s.reps} reps") + (s.rpe != null ? $"  RPE {s.rpe}" : ""))); }
                body.Add(c);
            }
        }
        else
        {
            var c = Card(false, true);
            for (int i = 0; i < ex.how.Count; i++) c.Add(Para($"{i + 1}. {ex.how[i]}", 15));
            if (ex.cues.Count > 0) { c.Add(Gap(6)); c.Add(Sub("Cues: " + string.Join(" ", ex.cues))); }
            if (ex.mistake != null) c.Add(Sub("Common mistake: " + ex.mistake));
            body.Add(c); body.Add(Gap(8));
            var gear = Gear.For(id);
            if (gear.Count > 0) { body.Add(LabelText("Gear that helps")); foreach (var g in gear) { var gc = Card(false, true); gc.style.marginTop = 6; gc.Add(Para(g.name, 15)); gc.Add(Sub(g.why)); body.Add(gc); } body.Add(Gap(8)); }
            var (easier, harder) = Splits.Variants(id);
            var alts = SessionRules.SwapOptions(id, place: "gym").Take(4).ToList();
            var home = SessionRules.SwapOptions(id, place: "home").Where(e => !alts.Contains(e)).Take(2).ToList();
            var list = new List<(Exercise e, string tag)>();
            if (Library.Get(easier) is { } ea) list.Add((ea, "Easier")); if (Library.Get(harder) is { } ha) list.Add((ha, "Harder"));
            list.AddRange(alts.Select(e => (e, e.equipment))); list.AddRange(home.Select(e => (e, "home")));
            list = list.GroupBy(x => x.e.id).Select(g => g.First()).Take(6).ToList();
            if (list.Count > 0) { body.Add(LabelText("Alternatives")); body.Add(Gap(6)); foreach (var (e, tag) in list) body.Add(Choice(e.name, tag, false, () => ExerciseScreen(e.id, back))); }
        }
    }
}
