using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// M5 progress screens (port of Stats.jsx, ExerciseDetail.jsx, Achievements.jsx, Activity.jsx and the built-in coach):
// one Progress screen with tabs. Everything is worked out from the log by the Engine rules, never stored.
public partial class Flow
{
    static readonly string[] MuscleGroups = { "legs", "back", "chest", "shoulders", "arms", "core" };
    static readonly Dictionary<string, string> AchIcon = new() { ["sessions"] = "dumbbell", ["sets"] = "clipboard", ["volume"] = "dumbbell", ["prs"] = "badge", ["cardio"] = "stopwatch", ["streak"] = "flame", ["checkins"] = "calendar", ["missions"] = "bolt", ["photos"] = "badge", ["buildings"] = "hammer", ["hq"] = "house", ["quests"] = "clipboard" };
    string progTab = "stats", achTab = "training", lift;

    public void OpenProgress(string tab = null) { if (tab != null) progTab = tab; Progress(); }

    void Progress()
    {
        var (body, bottom) = Frame("Progress", Close);
        var tabs = Row(); tabs.style.marginBottom = 12;
        var rows = Achievements.Progress(Store.Db, Streak.Of(Store.Db).best);
        foreach (var (id, name) in new[] { ("stats", "Stats"), ("lifts", "Lifts"), ("awards", "Awards"), ("activity", "Activity") })
        {
            int ready = id == "awards" ? Achievements.Claimable(rows) : 0;
            var p = Pill(ready > 0 ? $"{name} ({ready})" : name, progTab == id, () => { progTab = id; Progress(); }); p.style.flexGrow = 1; Pad(p, 0, 6); tabs.Add(Spaced(p, 4, 0));
        }
        body.Add(tabs);
        switch (progTab)
        {
            case "stats": StatsTab(body); break;
            case "lifts": LiftsTab(body); break;
            case "awards": AwardsTab(body, rows); break;
            default: ActivityTab(body); break;
        }
    }

    // ---- Stats (F17) and Kara's plan check (built-in coach) ----
    void StatsTab(VisualElement body)
    {
        var db = Store.Db; var today = Dates.Today();
        var b = Stats.BlockFor(db.sessions, db.checkins, today);
        var bc = Card(false, true); bc.style.marginBottom = 10; bc.Add(Para($"Training block · week {b.week} of 4{(b.deload ? " · deload" : "")}", 15)); bc.Add(Sub(b.why)); body.Add(bc);

        var lifts = Stats.TrackedLifts(db.sessions); lift ??= lifts.FirstOrDefault(); if (lift != null && !lifts.Contains(lift)) lift = lifts.FirstOrDefault();
        var c = Card(false, true); c.style.marginBottom = 10; c.Add(Para("Estimated 1RM", 15));
        if (lift == null) c.Add(Sub("Log a lift with weight to see your progress here."));
        else
        {
            var pick = Wrap(); pick.style.marginTop = 6;
            foreach (var id in lifts.Take(6)) pick.Add(Spaced(Pill(Library.Get(id)?.name ?? id, id == lift, () => { lift = id; Progress(); }), 6, 6));
            c.Add(pick);
            var series = Stats.LiftSeries(db.sessions, lift); var unit = db.profile.units;
            c.Add(Chart(series.Select(p => (p.date, p.value)).ToList(), unit));
            if (series.Count > 0) c.Add(Sub($"Best estimate: {Js.N(series.Max(p => p.value))} {unit} · {series.Count} days logged. Estimate from your best set."));
        }
        body.Add(c);

        var vol = Stats.WeeklyVolume(db.sessions, today, 8);
        double max = Math.Max(20, vol.SelectMany(w => w.sets.Values).DefaultIfEmpty(0).Max());
        var vc = Card(false, true); vc.style.marginBottom = 10; vc.Add(Para("Sets per muscle, last 8 weeks", 15)); vc.Add(Sub("Aim for 10–20 sets a week."));
        foreach (var g in MuscleGroups)
        {
            var r = Row(); r.style.alignItems = Align.FlexEnd; r.style.marginTop = 6;
            var n = Para(Cap(g), 13); n.style.width = 76; r.Add(n);
            for (int i = 0; i < vol.Count; i++)
            {
                double s = vol[i].sets.TryGetValue(g, out var v) ? v : 0;
                var bar = Box(14, Mathf.Max(2, (float)(s / max * 40)), Volt, 3); bar.style.marginRight = 5; bar.style.opacity = i == vol.Count - 1 ? 1 : 0.35f; r.Add(bar);
            }
            r.Add(Sub(Js.N(vol.Last().sets.TryGetValue(g, out var last) ? last : 0)));
            vc.Add(r);
        }
        body.Add(vc);

        // Kara's plan check: this week's sets per muscle and muscles left out.
        var week = db.sessions.Where(s => string.CompareOrdinal(s.date, Dates.WeekStart(today)) >= 0).ToList();
        var kc = Card(true, true); kc.Add(Para("Kara’s plan check", 15));
        var tips = Coach.WeeklySets(week).Where(x => MuscleGroups.Contains(x.muscle)).Select(x => x.message)
            .Concat(Coach.UntrainedMuscles(db.sessions, today, MuscleGroups).Select(x => x.message)).ToList();
        if (tips.Count == 0) kc.Add(Sub("Log a workout this week and Kara checks your volume."));
        foreach (var t in tips) kc.Add(Sub("• " + t));
        body.Add(kc);
    }

    // A small line chart drawn with the vector API (port of Stats.jsx Chart).
    static VisualElement Chart(List<(string date, double value)> pts, string unit)
    {
        var box = new VisualElement(); box.style.height = 140; box.style.marginTop = 8;
        if (pts.Count < 2) { box.style.height = StyleKeyword.Auto; box.Add(Sub("Log this lift on two different days to see a line.")); return box; }
        double lo = pts.Min(p => p.value) * 0.95, hi = pts.Max(p => p.value) * 1.05;
        box.generateVisualContent += ctx =>
        {
            var r = box.contentRect; float P = 18; var pa = ctx.painter2D;
            Vector2 At(int i) => new(P + i * (r.width - 2 * P) / (pts.Count - 1), (float)(r.height - P - (pts[i].value - lo) / Math.Max(1e-6, hi - lo) * (r.height - 2 * P)));
            pa.strokeColor = Volt; pa.lineWidth = 3; pa.lineJoin = LineJoin.Round; pa.BeginPath(); pa.MoveTo(At(0));
            for (int i = 1; i < pts.Count; i++) pa.LineTo(At(i));
            pa.Stroke(); pa.fillColor = Volt;
            for (int i = 0; i < pts.Count; i++) { pa.BeginPath(); pa.Arc(At(i), 4, 0, 360); pa.Fill(); }
        };
        var top = Sub($"{Math.Round(hi)} {unit}"); top.style.position = Position.Absolute; top.style.top = 0; box.Add(top);
        var l = Sub(pts[0].date.Substring(5)); l.style.position = Position.Absolute; l.style.bottom = 0; l.style.left = 0; box.Add(l);
        var rt = Sub(pts.Last().date.Substring(5)); rt.style.position = Position.Absolute; rt.style.bottom = 0; rt.style.right = 0; box.Add(rt);
        return box;
    }
    static string Cap(string s) => string.IsNullOrEmpty(s) ? s : char.ToUpper(s[0]) + s.Substring(1);

    // ---- Lifts: records and history per exercise (lifts.js) ----
    void LiftsTab(VisualElement body)
    {
        var db = Store.Db; var ids = db.sessions.SelectMany(s => s.exercises).Where(e => e.sets.Count > 0).Select(e => e.id).Distinct().ToList();
        if (ids.Count == 0) { body.Add(Sub("Finish a workout and every lift shows up here with its records.")); return; }
        lift ??= ids[0]; if (!ids.Contains(lift)) lift = ids[0];
        var pick = Wrap(); foreach (var id in ids) pick.Add(Spaced(Pill(Library.Get(id)?.name ?? id, id == lift, () => { lift = id; Progress(); }), 6, 6));
        body.Add(pick); body.Add(Gap(6));
        var rec = Stats.Records(db.sessions, lift); var unit = db.profile.units;
        var rc = Card(false, true); rc.style.marginBottom = 10; rc.Add(Para("Records", 15));
        foreach (var (id, name) in Stats.Metrics)
        {
            var p = rec[id]; if (p == null) continue;
            var r = Row(); var n = Sub(name); n.style.flexGrow = 1; r.Add(n); r.Add(Para(id == "reps" ? $"{Js.N(p.value)} reps" : $"{Js.N(p.value)} {unit}", 14)); r.Add(Spaced(Sub("  " + p.date.Substring(5)), 0, 0)); rc.Add(r);
        }
        body.Add(rc);
        var hc = Card(false, true); hc.Add(Para("History", 15));
        foreach (var (date, sets) in Stats.ExerciseLog(db.sessions, lift).Take(10))
            hc.Add(Sub($"{date}:  " + string.Join(", ", sets.Select(s => s.weight > 0 ? $"{s.reps}×{Js.N(s.weight.Value)}" : $"{s.reps}"))));
        body.Add(hc);
    }

    // ---- Awards: 3-level achievements with Claim, and badges ----
    void AwardsTab(VisualElement body, List<AchievementRow> rows)
    {
        var tabs = Row(); tabs.style.marginBottom = 10;
        foreach (var (id, name) in Achievements.Groups.Append(("badges", "Badges")))
        {
            int ready = Achievements.Claimable(rows.Where(r => r.def.group == id));
            var p = Pill(ready > 0 ? $"{name} ({ready})" : name, achTab == id, () => { achTab = id; Progress(); }); p.style.flexGrow = 1; Pad(p, 0, 4); tabs.Add(Spaced(p, 4, 0));
        }
        body.Add(tabs);
        if (achTab == "badges")
        {
            foreach (var b in Xp.Badges(Store.Db, Dates.Today()))
            {
                var c = Row(Card(b.earned == null, true)); c.style.marginBottom = 8; c.style.opacity = b.earned != null ? 1 : 0.55f;
                c.Add(Spaced(Icon(b.earned != null ? "badge" : "clipboard", 40), 10, 0));
                var col = new VisualElement(); col.style.flexGrow = 1; col.Add(Para(b.name, 15)); col.Add(Sub(b.earned != null ? $"Earned {b.earned}" : "Not yet")); c.Add(col);
                body.Add(c);
            }
            return;
        }
        foreach (var r in rows.Where(x => x.def.group == achTab).OrderByDescending(x => x.canClaim).ThenBy(x => x.done))
        {
            var c = Row(Card(false, true)); c.style.marginBottom = 8; if (r.canClaim) Outline(c, 2, Volt);
            var ic = new VisualElement(); ic.style.alignItems = Align.Center; ic.style.marginRight = 10; ic.Add(Icon(AchIcon.TryGetValue(r.def.id, out var i) ? i : "badge", 40));
            var pips = Row(); for (int k = 0; k < 3; k++) { var d = Box(8, 8, k < r.claimed ? Volt : Steel, 4); d.style.marginRight = 2; pips.Add(d); } ic.Add(pips); c.Add(ic);
            var col = new VisualElement(); col.style.flexGrow = 1; col.style.flexShrink = 1;
            col.Add(Para(r.def.name + (r.claimed > 0 ? $"  Lv {r.claimed}" : ""), 15)); col.Add(Sub(r.def.desc(r.target)));
            if (!r.done && !r.canClaim)
            {
                var track = Box(0, 8, Steel, 4); track.style.width = new Length(100, LengthUnit.Percent); track.style.marginTop = 4;
                var fill = Box(0, 8, Volt, 4); fill.style.width = new Length(Mathf.Min(100, 100f * r.value / r.target), LengthUnit.Percent); track.Add(fill); col.Add(track);
                col.Add(Sub($"{Math.Min(r.value, r.target):N0}/{r.target:N0}"));
            }
            c.Add(col);
            if (r.done) c.Add(Para("✓", 22));
            else if (r.canClaim) c.Add(Btn($"Claim {r.reward}", Kind.Primary, () => Claim(r), true));
            else { var rw = new VisualElement(); rw.style.alignItems = Align.Center; rw.Add(LabelText("Reward")); var rr = Row(); rr.Add(Icon("coin", 20)); rr.Add(Para(r.reward.ToString(), 14)); rw.Add(rr); c.Add(rw); }
            body.Add(c);
        }
    }
    void Claim(AchievementRow r)
    {
        var db = Store.Db; db.achieved[r.def.id] = r.claimed + 1; Store.Save();
        town.data.bank.Add(Res.Coins, r.reward); town.data.Save(); town.RefreshHud();
        toaster.Show($"{r.def.name} level {r.claimed + 1}! +{r.reward} coins", ToastKind.Success);
        Progress();
    }

    // ---- Activity: rings, the last two weeks, cardio vs the WHO goal, recent workouts ----
    void ActivityTab(VisualElement body)
    {
        var db = Store.Db; var today = Dates.Today(); var st = Streak.Of(db, today); var rings = Streak.Rings(db, today);
        var top = Row(Card(false, true)); top.style.marginBottom = 10;
        foreach (var (label, p, text) in new[] { ("Move", rings.moveP, $"{rings.move}/{rings.moveGoal} min"), ("Train", rings.trainP, rings.trainP >= 1 ? "done" : rings.trainP > 0 ? "mission" : "not yet"), ("Check-in", rings.checkP, rings.checkP >= 1 ? "done" : "not yet") })
        {
            var col = new VisualElement(); col.style.flexGrow = 1; col.style.alignItems = Align.Center; col.Add(Ring((float)p)); col.Add(LabelText(label)); col.Add(Sub(text)); top.Add(col);
        }
        body.Add(top);

        var sc = Card(false, true); sc.style.marginBottom = 10; sc.Add(Para($"Streak: {st.current} {(st.current == 1 ? "day" : "days")} · best {st.best}", 15));
        var dots = Row(); dots.style.marginTop = 6;
        foreach (var d in st.days.Skip(Math.Max(0, st.days.Count - 14)))
        {
            var col = d.status switch { "train" => Volt, "mission" => Hex(0xA6E07A), "rest" => Steel, "token" => Reward, "missed" => Warn, "pause" => Muted, _ => Line };
            var dot = Box(16, 16, col, 8); dot.style.marginRight = 4; dots.Add(dot);
        }
        sc.Add(dots); sc.Add(Sub("Lime: trained · pale: mission · grey: rest · orange: skip token · red: missed"));
        body.Add(sc);

        var ws = Dates.WeekStart(today); var aer = CardioRules.WeeklyAerobic(db.cardio, ws, Dates.AddDays(ws, 6));
        var cc = Card(false, true); cc.style.marginBottom = 10; cc.Add(Para("Cardio this week", 15));
        cc.Add(Sub($"{Js.N(aer)} of {CardioRules.Who[0]} moderate minutes (WHO). Hard minutes count double."));
        var track = Box(0, 8, Steel, 4); track.style.width = new Length(100, LengthUnit.Percent); track.style.marginTop = 4;
        var fill = Box(0, 8, Volt, 4); fill.style.width = new Length(Mathf.Min(100, (float)(100 * aer / CardioRules.Who[0])), LengthUnit.Percent); track.Add(fill); cc.Add(track);
        body.Add(cc);

        var hc = Card(false, true); hc.Add(Para("Recent workouts", 15));
        var recent = db.sessions.OrderByDescending(s => s.date, StringComparer.Ordinal).Take(8).ToList();
        if (recent.Count == 0) hc.Add(Sub("Nothing yet. Your first workout shows up here."));
        foreach (var s in recent) hc.Add(Sub($"{s.date} · {s.title ?? "Workout"} · {s.exercises.Sum(e => e.sets.Count)} sets{(s.minutes > 0 ? $" · {s.minutes} min" : "")}"));
        body.Add(hc);
    }
    static VisualElement Ring(float p)
    {
        var e = new VisualElement(); e.style.width = e.style.height = 56; e.style.marginBottom = 4;
        e.generateVisualContent += ctx =>
        {
            var pa = ctx.painter2D; var c = new Vector2(28, 28); pa.lineWidth = 7; pa.lineCap = LineCap.Round;
            pa.strokeColor = Steel; pa.BeginPath(); pa.Arc(c, 22, 0, 360); pa.Stroke();
            if (p > 0) { pa.strokeColor = Volt; pa.BeginPath(); pa.Arc(c, 22, -90, -90 + 360 * Mathf.Clamp01(p)); pa.Stroke(); }
        };
        return e;
    }
}
