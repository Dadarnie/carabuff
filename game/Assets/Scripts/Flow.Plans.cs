using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// Plan tools (port of SplitBuilder.jsx, Coach.jsx, PlanForSomeone.jsx, ImportPlan.jsx and the break card):
// your splits and a split editor, Kara's built-in plan check, a plan for someone shared as a file, importing one.
public partial class Flow
{
    Split CurrentSplit() => MySplits.FromPlan(Store.Db.plan, Store.Db.sessions);

    void UsePlan(Split s, bool today)
    {
        var db = Store.Db; var plan = MySplits.ToPlan(s, Dates.Today());
        db.splits.RemoveAll(x => x.id == s.id); db.splits.Add(MySplits.Clone(s));
        if (today) { db.plan = plan; db.pendingPlan = null; } else db.pendingPlan = new PendingPlan { from = Dates.AddDays(Dates.WeekStart(Dates.Today()), 7), plan = plan };
        Store.Save(); toaster.Show(today ? $"Now training “{s.name}”." : $"“{s.name}” starts on Monday.", ToastKind.Success);
    }

    // ---- My splits ----
    public void OpenSplits()
    {
        var db = Store.Db; var (body, bottom) = Frame("My splits", PlanScreen);
        var cur = Card(true, true); cur.Add(LabelText("Using now")); cur.Add(Para(db.plan.name ?? "My plan", 17));
        cur.Add(Sub(db.pendingPlan != null ? $"Switching to “{db.pendingPlan.plan.name}” on Monday." : "Edit it, or build a new one below."));
        cur.Add(Gap(6)); cur.Add(Btn("Edit this split", Kind.Soft, () => EditSplit(CurrentSplit()), true)); body.Add(cur); body.Add(Gap(10));
        if (db.splits.Count > 0) body.Add(LabelText("Saved splits"));
        foreach (var s in db.splits.ToList())
        {
            var c = Card(false, true); c.style.marginTop = 6;
            var r = Row(); var n = Para(s.name, 16); n.style.flexGrow = 1; r.Add(n); r.Add(Chip(s.mode == "rotation" ? "Rotation" : "Fixed week")); c.Add(r);
            c.Add(Sub(string.Join(" · ", s.days.Values.Select(d => d.name))));
            var br = Row(); br.style.marginTop = 6;
            var e = Btn("Edit", Kind.Soft, () => EditSplit(MySplits.Clone(s)), true); e.style.flexGrow = 1; br.Add(Spaced(e, 8, 0));
            var u = Btn(s.id == db.plan.splitId ? "In use" : "Use this", Kind.Primary, () => { if (s.id != db.plan.splitId) UseSheet(s); }, true); u.style.flexGrow = 1; br.Add(u);
            c.Add(br); body.Add(c);
        }
        body.Add(Gap(10)); body.Add(LabelText("New split")); body.Add(Gap(6));
        body.Add(Btn("Start from my current plan", Kind.Soft, () => { var s = CurrentSplit(); s.id = MySplits.Uid("s"); s.name += " (copy)"; EditSplit(s); }, true)); body.Add(Gap(6));
        body.Add(LabelText("Gym templates")); var w = Wrap(); w.style.marginTop = 6;
        foreach (var (d, t) in Splits.ByDays) w.Add(Spaced(Pill(t.name, false, () => EditSplit(MySplits.FromTemplate(d))), 6, 6));
        body.Add(w);
        body.Add(Btn("Make a plan for someone (mom, dad, a friend)", Kind.Soft, OpenForSomeone, true)); body.Add(Gap(6));
        body.Add(Btn("Blank split", Kind.Ghost, () => { var k = MySplits.Uid("c_"); var s = new Split { id = MySplits.Uid("s"), name = "My split" }; s.days[k] = new Day { name = "Day 1", title = "Day 1", type = "lift" }; s.order.Add(k); s.week[0] = k; EditSplit(s); }, true));
    }

    void UseSheet(Split to)
    {
        var (ch, fresh) = MySplits.SwitchPreview(CurrentSplit(), to);
        var sh = MakeSheet(root, $"Switch to “{to.name}”");
        sh.body.Add(Para("Kara: here’s what changes", 15));
        sh.body.Add(Sub(ch.Count > 0 ? "Weekly sets: " + string.Join(", ", ch) + "." : "Weekly sets per muscle stay about the same."));
        if (fresh.Count > 0) sh.body.Add(Sub("New for you: " + string.Join(", ", fresh.Take(6)) + (fresh.Count > 6 ? "…" : "") + ". They start from an easy estimate."));
        sh.body.Add(Sub("Your history carries over.")); sh.body.Add(Gap(8));
        var r = Row(); void Done() { root.Remove(sh.wrap); OpenSplits(); town.RefreshHud(); }
        var a = Btn("Next week", Kind.Soft, () => { UsePlan(to, false); Done(); }); a.style.flexGrow = 1; r.Add(Spaced(a, 8, 0));
        var b = Btn("Start today", Kind.Primary, () => { UsePlan(to, true); Done(); }); b.style.flexGrow = 1; r.Add(b);
        sh.body.Add(r); sh.onClose = () => root.Remove(sh.wrap); sh.Open();
    }

    // ---- split editor ----
    static readonly (string id, string label)[] DayTypes = { ("lift", "Lifting"), ("cali", "Calisthenics"), ("home", "Home"), ("cardio", "Cardio"), ("rest", "Rest") };
    void EditSplit(Split s)
    {
        var (body, bottom) = Frame("Edit split", () => Confirm(root, "Leave without saving?", "Your changes to this split will be lost.", "Leave", "Stay", ok => { if (ok) OpenSplits(); }));
        var order = MySplits.Order(s); bool rot = s.mode == "rotation";
        body.Add(Field("Name", s.name, v => s.name = v));
        var mr = Row(); mr.style.marginBottom = 4;
        var fw = Pill("Fixed week", !rot, () => { s.mode = "week"; s.week = s.week.Select((w, i) => w != null && order.Count > 0 ? order[i % order.Count] : null).ToArray(); EditSplit(s); }); fw.style.flexGrow = 1; mr.Add(Spaced(fw, 6, 0));
        var rt = Pill("Rotation", rot, () => { s.mode = "rotation"; s.week = s.week.Select(w => w != null ? "x" : null).ToArray(); EditSplit(s); }); rt.style.flexGrow = 1; mr.Add(rt);
        body.Add(mr); body.Add(Sub(rot ? "Rotation: A, B, C, A…" : "Fixed week: each weekday has its own workout.")); body.Add(Gap(8));

        for (int di = 0; di < order.Count; di++)
        {
            var k = order[di]; var d = s.days[k]; int idx = di;
            var c = Card(false, true); c.style.marginBottom = 10;
            var hr = Row(); var nf = Field("", d.name, v => { d.name = v; d.title = v; }); nf.labelElement.style.display = DisplayStyle.None; nf.style.flexGrow = 1; hr.Add(nf);
            hr.Add(Spaced(Round("↑", () => { if (idx > 0) { (s.order[idx - 1], s.order[idx]) = (order[idx], order[idx - 1]); } EditSplit(s); }), 4, 0));
            hr.Add(Spaced(Round("↓", () => { if (idx < order.Count - 1) { s.order = order.ToList(); (s.order[idx + 1], s.order[idx]) = (order[idx], order[idx + 1]); } EditSplit(s); }), 4, 0));
            hr.Add(Round("✕", () => { s.days.Remove(k); s.order = order.Where(x => x != k).ToList(); s.week = s.week.Select(w => w == k ? null : w).ToArray(); EditSplit(s); }));
            c.Add(hr);
            var tw = Wrap(); foreach (var (t, l) in DayTypes) tw.Add(Spaced(Pill(l, (d.type ?? "lift") == t, () => { d.type = t; EditSplit(s); }), 6, 6)); c.Add(tw);
            if (d.type is not ("cardio" or "rest"))
            {
                for (int ii = 0; ii < d.items.Count; ii++)
                {
                    var it = d.items[ii]; var ir = Row(); ir.style.marginTop = 6;
                    var nm = Para(Library.Get(it.id)?.name ?? it.id, 15); nm.style.flexGrow = 1; nm.style.flexShrink = 1; ir.Add(nm);
                    ir.Add(Num($"{it.sets} sets", () => { it.sets = Math.Max(1, it.sets - 1); EditSplit(s); }, () => { it.sets = Math.Min(10, it.sets + 1); EditSplit(s); }));
                    ir.Add(Spaced(Round("✕", () => { d.items.Remove(it); EditSplit(s); }), 6, 0)); c.Add(ir);
                }
                c.Add(Gap(6)); c.Add(Btn("+ Add exercise", Kind.Ghost, () => PickExercise(s, d), true));
            }
            if (!rot) c.Add(Sub("On: " + (Enumerable.Range(0, 7).Where(i => s.week[i] == k).Select(i => PlanBuilder.Weekdays[i]).DefaultIfEmpty("no days yet").Aggregate((a, b) => a + ", " + b))));
            body.Add(c);
        }
        body.Add(Btn("+ Add a day", Kind.Soft, () => { var k = MySplits.Uid("c_"); s.days[k] = new Day { name = $"Day {order.Count + 1}", title = $"Day {order.Count + 1}", type = "lift" }; s.order = order.Append(k).ToList(); EditSplit(s); }, true));
        body.Add(Gap(10)); body.Add(LabelText(rot ? "Training days (the rotation runs on these)" : "Week: tap a day to change its workout")); body.Add(Gap(6));
        var wk = Row();
        for (int i = 0; i < 7; i++)
        {
            int ix = i; var cur = s.week[i]; var label = cur == null ? "Rest" : rot ? "Train" : s.days.TryGetValue(cur, out var dd) ? dd.name : "?";
            var col = new VisualElement(); col.style.flexGrow = 1; col.style.alignItems = Align.Center; col.Add(Sub(PlanBuilder.Weekdays[i].Substring(0, 2)));
            var p = Pill(label.Length > 6 ? label[..6] : label, cur != null, () =>
            {
                if (rot) s.week[ix] = s.week[ix] == null ? "x" : null;
                else { var opts = new List<string> { null }; opts.AddRange(order); s.week[ix] = opts[(opts.IndexOf(s.week[ix]) + 1) % opts.Count]; }
                EditSplit(s);
            });
            col.Add(p); wk.Add(col);
        }
        body.Add(wk); body.Add(Gap(10));
        var vol = MySplits.Volume(s);
        body.Add(Sub("Weekly sets: " + string.Join(" · ", MySplits.Muscles.Select(m => $"{m} {Math.Round(vol[m])}")) + ". About 10–20 per muscle grows it."));
        var r = Row();
        var sv = Btn("Save", Kind.Soft, () => SaveSplit(s, false)); sv.style.flexGrow = 1; r.Add(Spaced(sv, 8, 0));
        var su = Btn("Save & use", Kind.Primary, () => SaveSplit(s, true)); su.style.flexGrow = 1; r.Add(su);
        bottom.Add(r);
    }
    void SaveSplit(Split s, bool andUse)
    {
        if (string.IsNullOrWhiteSpace(s.name)) s.name = "My split";
        var db = Store.Db; db.splits.RemoveAll(x => x.id == s.id); db.splits.Add(MySplits.Clone(s)); Store.Save();
        toaster.Show($"Saved “{s.name}”.", ToastKind.Success); OpenSplits(); if (andUse) UseSheet(s);
    }
    void PickExercise(Split s, Day d)
    {
        var (body, bottom) = Frame("Add an exercise", () => EditSplit(s));
        var list = new VisualElement();
        void Fill(string q)
        {
            list.Clear(); var w = Norm(q).Split(' ', StringSplitOptions.RemoveEmptyEntries);
            foreach (var e in Library.All.Where(e => w.All(Norm($"{e.name} {e.muscle} {e.equipment}").Contains)).Take(30))
                list.Add(Choice(e.name, $"{e.muscle} · {e.equipment}", false, () => { if (d.items.All(i => i.id != e.id)) d.items.Add(new DayItem { id = e.id, sets = 3 }); EditSplit(s); }));
        }
        var f = Field("Search", "", Fill); body.Add(f); body.Add(list); Fill("");
    }

    // ---- Coach (F21, built-in rules; works offline) ----
    (string note, List<Change> changes, Split split) coachRes; HashSet<int> coachPick = new();
    public void OpenCoach()
    {
        var db = Store.Db; var (body, bottom) = Frame("Coach", () => { coachRes = default; PlanScreen(); });
        var c = Card(false, true); c.Add(Para("Kara’s plan check", 16)); c.Add(Sub("Built in. Works offline. You approve every change.")); c.Add(Gap(6));
        c.Add(Btn("Check my plan", Kind.Primary, () => { var sp = CurrentSplit(); var (n, ch) = MySplits.CoachDraft(sp, db.sessions); coachRes = (n, ch, sp); coachPick.Clear(); OpenCoach(); }, true));
        body.Add(c); body.Add(Gap(8));
        if (coachRes.split != null)
        {
            var rc = Card(true, true); rc.Add(Para(coachRes.note, 15));
            if (coachRes.changes.Count == 0) rc.Add(Sub("No changes suggested. Your plan looks fine."));
            for (int i = 0; i < coachRes.changes.Count; i++)
            {
                var ch = coachRes.changes[i]; int ix = i;
                var b = Choice((coachPick.Contains(i) ? "✓ " : "") + $"{coachRes.split.days[ch.day].name}: {MySplits.Describe(ch)}", ch.why, coachPick.Contains(i), () => { if (!coachPick.Remove(ix)) coachPick.Add(ix); OpenCoach(); });
                b.style.marginTop = 6; rc.Add(b);
            }
            if (coachRes.changes.Count > 0) rc.Add(Btn("Apply ticked changes", Kind.Primary, () =>
            {
                if (coachPick.Count == 0) { toaster.Show("Tick the changes you want.", ToastKind.Warn); return; }
                var chosen = coachPick.Select(i => coachRes.changes[i]).ToList();
                var sp = MySplits.Apply(coachRes.split, chosen); sp.id = "ai" + DateTime.UtcNow.Ticks.ToString("x"); sp.name = (db.plan.name ?? "My plan").Replace(" (coach)", "") + " (coach)";
                db.coachUndo = db.plan; db.splits.Add(sp); db.plan = MySplits.ToPlan(sp, Dates.Today()); Store.Save();
                toaster.Show($"{chosen.Count} change{(chosen.Count == 1 ? "" : "s")} applied. Undo any time here.", ToastKind.Success); coachRes = default; OpenCoach();
            }, true));
            body.Add(rc); body.Add(Gap(8));
        }
        if (db.coachUndo != null) body.Add(Btn("Undo the coach’s changes", Kind.Soft, () => { db.plan = db.coachUndo; db.coachUndo = null; Store.Save(); toaster.Show("Back to your plan before the coach.", ToastKind.Info); OpenCoach(); }, true));
    }

    // ---- plan for someone (F28) ----
    string fsName = "", fsAge = "60plus", fsPlace = "home"; int fsDays = 3; List<string> fsJoints = new(); Split fsDraft;
    public void OpenForSomeone()
    {
        if (fsDraft != null) { ForSomeoneDraft(); return; }
        var (body, bottom) = Frame("Plan for someone", OpenSplits);
        body.Add(H1("Who’s it for?")); body.Add(Gap(6)); body.Add(Field("Name", fsName, v => fsName = v));
        void Pills(string label, IEnumerable<(string id, string l)> opts, Func<string, bool> on, Action<string> set)
        { body.Add(LabelText(label)); var w = Wrap(); w.style.marginTop = 6; w.style.marginBottom = 8; foreach (var (id, l) in opts) w.Add(Spaced(Pill(l, on(id), () => { set(id); OpenForSomeone(); }), 6, 6)); body.Add(w); }
        Pills("Age", new[] { ("under40", "Under 40"), ("40to59", "40–59"), ("60plus", "60+") }, x => fsAge == x, x => fsAge = x);
        if (fsAge == "60plus") body.Add(Sub("60+: gentle mode with balance work."));
        Pills("Days a week", new[] { ("2", "2 days"), ("3", "3 days"), ("4", "4 days") }, x => fsDays.ToString() == x, x => fsDays = int.Parse(x));
        Pills("Where", new[] { ("home", "Home"), ("gym", "Gym") }, x => fsPlace == x, x => fsPlace = x);
        Pills("Joints to be careful with", new[] { ("knee", "Knee"), ("back", "Back"), ("shoulder", "Shoulder"), ("wrist", "Wrist") }, fsJoints.Contains, x => { if (!fsJoints.Remove(x)) fsJoints.Add(x); });
        bottom.Add(Btn("Let Kara draft it", Kind.Primary, () => { if (string.IsNullOrWhiteSpace(fsName)) { toaster.Show("Add their name first.", ToastKind.Warn); return; } fsDraft = MySplits.DraftFor(fsName, fsAge, fsDays, fsPlace, fsJoints); ForSomeoneDraft(); }));
    }
    void ForSomeoneDraft()
    {
        var s = fsDraft; var (body, bottom) = Frame($"Plan for {fsName}", () => { fsDraft = null; OpenForSomeone(); });
        var k = Card(true, true); k.Add(Para("Kara’s draft", 15)); k.Add(Sub((s.gentle ? "Gentle home moves, balance work every session and an easy walk. " : "") + "They can change anything after they import it.")); body.Add(k); body.Add(Gap(8));
        foreach (var key in s.order)
        {
            var d = s.days[key]; var c = Card(false, true); c.style.marginBottom = 8;
            var r = Row(); var n = Para(d.name, 15); n.style.flexGrow = 1; r.Add(n); r.Add(Sub(string.Join(", ", Enumerable.Range(0, 7).Where(i => s.week[i] == key).Select(i => PlanBuilder.Weekdays[i])))); c.Add(r);
            if (d.type == "cardio") c.Add(Sub("Walk 10–30 minutes at an easy, chatty pace."));
            foreach (var it in d.items) c.Add(Sub($"{Library.Get(it.id)?.name} · {it.sets} {(it.sets == 1 ? "set" : "sets")}"));
            body.Add(c);
        }
        body.Add(Sub("They do their own safety check when they open it."));
        bottom.Add(Btn("Share the plan file", Kind.Primary, () =>
        {
            var file = JsonConvert.SerializeObject(new { app = "carabuff", kind = "carabuff-plan", version = 1, from = Store.Db.profile.name ?? "A friend", to = fsName, made = DateTime.UtcNow.ToString("o"), split = s }, Formatting.Indented);
            Share.File(Share.Write($"carabuff-plan-{System.Text.RegularExpressions.Regex.Replace(fsName.ToLowerInvariant(), "[^a-z0-9]+", "-")}.json", file), "A Carabuff plan for you");
        }));
    }

    // ---- import a plan someone made (F28) ----
    (string from, Split split) importing; Dictionary<string, bool> impAns = new();
    void ImportScreen()
    {
        if (importing.split == null)
        {
            var (b0, bt0) = Frame("Import a plan", SettingsScreen);
            b0.Add(Sub("Open the plan file they sent you, copy all its text, then tap below.")); b0.Add(Gap(8));
            bt0.Add(Btn("Paste plan from clipboard", Kind.Primary, () =>
            {
                try
                {
                    var j = JObject.Parse(GUIUtility.systemCopyBuffer);
                    if ((string)j["app"] != "carabuff" || (string)j["kind"] != "carabuff-plan" || j["split"]?["days"] == null) throw new Exception();
                    var sp = j["split"].ToObject<Split>();
                    if (sp.days.Values.SelectMany(d => d.items).Any(i => Library.Get(i.id) == null)) { toaster.Show("This plan uses an exercise this app doesn’t have. Update Carabuff first.", ToastKind.Warn); return; }
                    importing = ((string)j["from"] ?? "A friend", sp); impAns.Clear(); ImportScreen();
                }
                catch { toaster.Show("That’s not a Carabuff plan.", ToastKind.Warn); }
            }));
            return;
        }
        var (body, bottom) = Frame("A plan for you", () => { importing = default; ImportScreen(); });
        var s = importing.split; var k = Card(true, true); k.Add(Para($"{importing.from} made you a plan", 16));
        k.Add(Sub($"{s.name} · " + string.Join(", ", s.days.Values.SelectMany(d => d.items.Select(i => Library.Get(i.id)?.name)).Where(x => x != null).Take(6)) + "…")); body.Add(k); body.Add(Gap(10));
        body.Add(H1("Quick safety check")); body.Add(Sub($"Just for you. Your answers stay on this phone and are never sent to {importing.from}.")); body.Add(Gap(8));
        foreach (var (id, q) in Screener)
        {
            var r = Row(); r.style.marginBottom = 8; var l = Para(q, 15); l.style.flexGrow = 1; r.Add(l);
            r.Add(Spaced(Pill("No", impAns.TryGetValue(id, out var a) && !a, () => { impAns[id] = false; ImportScreen(); }), 6, 0));
            r.Add(Pill("Yes", impAns.TryGetValue(id, out var b) && b, () => { impAns[id] = true; ImportScreen(); })); body.Add(r);
        }
        bool anyYes = impAns.Values.Any(x => x);
        if (anyYes) { var w = Card(true); w.style.backgroundColor = Hex(0x5A2A12); w.Add(Para("Check with a doctor before hard training. Gentle mode will be on. You can change it later.")); body.Add(w); }
        bottom.Add(Btn("Use this plan", Kind.Primary, () =>
        {
            if (Screener.Any(x => !impAns.ContainsKey(x.id))) { toaster.Show("Answer each question with Yes or No.", ToastKind.Warn); return; }
            if (anyYes || s.gentle) Store.Db.profile.gentleMode = true;
            UsePlan(s, true); importing = default; Close();
        }));
    }

    // ---- take a break: streak freezes, Kara goes quiet ----
    void BreakScreen()
    {
        var db = Store.Db; var today = Dates.Today(); var (body, bottom) = Frame("Take a break", SettingsScreen);
        var cur = db.pauses.LastOrDefault(p => string.CompareOrdinal(p.to, today) >= 0);
        if (cur != null)
        {
            body.Add(Para($"You’re on a break until {cur.to}.", 16)); body.Add(Gap(8));
            bottom.Add(Btn("I’m back, end the break", Kind.Primary, () => { cur.to = Dates.AddDays(today, -1); Store.Save(); Close(); }));
            return;
        }
        body.Add(Sub("Travel, sickness, a hard week: your streak freezes and reminders stop. Pick how long.")); body.Add(Gap(8));
        foreach (var n in new[] { 3, 7, 14 })
            body.Add(Choice($"{n} days", $"Until {Dates.AddDays(today, n - 1)}", false, () => { db.pauses.Add(new Pause { from = today, to = Dates.AddDays(today, n - 1) }); Store.Save(); Close(); town.Say($"Break on for {n} days. Rest up."); }));
    }
}
