using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/splits.js (F25), forSomeone.js (F28) and the built-in half of aicoach.js (F21).
// A split: name, mode ("week" | "rotation"), days by key, order of keys, and a 7-slot week of keys (or "x" / null).
namespace Carabuff.Engine
{
    public class Split { public string id, name, mode = "week"; public Dictionary<string, Day> days = new(); public List<string> order = new(); public string[] week = new string[7]; public bool gentle; }
    public class Change { public string day, op, id, to, why; public int sets; }

    public static class MySplits
    {
        public static readonly string[] Muscles = { "legs", "back", "chest", "shoulders", "arms", "core" };
        static int n;
        public static string Uid(string p) => p + DateTime.UtcNow.Ticks.ToString("x") + (n++ % 1000);
        public static Split Clone(Split s) => new() { id = s.id, name = s.name, mode = s.mode, gentle = s.gentle, order = s.order.ToList(), week = s.week.ToArray(),
            days = s.days.ToDictionary(k => k.Key, k => new Day { name = k.Value.name, title = k.Value.title, type = k.Value.type, items = k.Value.items.Select(i => new DayItem { id = i.id, sets = i.sets, ladderId = i.ladderId, reps = i.reps?.ToArray(), restSec = i.restSec }).ToList() }) };

        public static List<string> Order(Split s) => (s.order.Count > 0 ? s.order : s.days.Keys.ToList()).Where(s.days.ContainsKey).ToList();

        public static List<string> WeekDays(Split s)
        {
            var slots = s.week.Where(k => k != null).ToList();
            if (s.mode != "rotation") return slots;
            var cycle = Order(s).Where(k => s.days[k].type != "rest").ToList();
            return cycle.Count == 0 ? new() : slots.Select((_, i) => cycle[i % cycle.Count]).ToList();
        }
        public static Dictionary<string, double> Volume(Split s)
        {
            var v = Muscles.ToDictionary(m => m, _ => 0.0);
            foreach (var k in WeekDays(s)) if (s.days.TryGetValue(k, out var d)) foreach (var it in d.items)
            {
                var e = Library.Get(it.id); if (e == null) continue;
                v[e.muscle] = v.GetValueOrDefault(e.muscle) + it.sets; foreach (var m in e.secondary) v[m] = v.GetValueOrDefault(m) + it.sets / 2.0;
            }
            return v;
        }
        public static (List<string> changes, List<string> fresh) SwitchPreview(Split from, Split to)
        {
            var a = from != null ? Volume(from) : new(); var b = Volume(to);
            var ch = Muscles.Where(m => Math.Round(a.GetValueOrDefault(m)) != Math.Round(b.GetValueOrDefault(m)))
                .Select(m => $"{char.ToUpper(m[0]) + m[1..]} {Math.Round(a.GetValueOrDefault(m))} → {Math.Round(b.GetValueOrDefault(m))}").ToList();
            var had = new HashSet<string>(from?.days.Values.SelectMany(d => d.items.Select(i => i.id)) ?? Enumerable.Empty<string>());
            var fresh = to.days.Values.SelectMany(d => d.items.Select(i => i.id)).Distinct().Where(id => !had.Contains(id)).Select(id => Library.Get(id)?.name).Where(x => x != null).ToList();
            return (ch, fresh);
        }

        // The current plan as a split (splitFromPlan in plan.js).
        public static Split FromPlan(Plan plan, List<Session> sessions)
        {
            var s = new Split { id = plan.splitId ?? Uid("s"), name = plan.name, mode = plan.cycle != null ? "rotation" : "week" };
            for (int i = 0; i < 7; i++)
            {
                var k = plan.week[i]; if (k == null) continue;
                if (!s.days.ContainsKey(k))
                {
                    var d = plan.days != null && plan.days.TryGetValue(k, out var pd) ? pd : PlanBuilder.DayFor(k, sessions);
                    if (d == null) continue;
                    s.days[k] = new Day { name = d.name ?? d.title, title = d.title, type = d.type ?? (k == "home" ? "home" : k == "cali" ? "cali" : "lift"), items = d.items.Select(x => new DayItem { id = x.id, sets = x.sets }).ToList() };
                    s.order.Add(k);
                }
                s.week[i] = k;
            }
            if (plan.cycle != null) { foreach (var k in plan.cycle) if (!s.order.Contains(k) && plan.days != null && plan.days.ContainsKey(k)) { s.days[k] = plan.days[k]; s.order.Add(k); } s.week = plan.week.Select(k => k != null ? "x" : null).ToArray(); }
            return s;
        }
        // planFromSplit in splits.js.
        public static Plan ToPlan(Split s, string date)
        {
            var order = Order(s); var days = order.ToDictionary(k => k, k => s.days[k]);
            var p = new Plan { style = "custom", name = s.name, splitId = s.id, days = days, startedAt = date };
            if (s.mode == "rotation") { var cycle = order.Where(k => days[k].type != "rest").ToList(); p.cycle = cycle; p.week = s.week.Select(k => k != null && cycle.Count > 0 ? cycle[0] : null).ToArray(); }
            else p.week = s.week.Select(k => k != null && days.TryGetValue(k, out var d) && d.type != "rest" ? k : null).ToArray();
            return p;
        }
        public static Split FromTemplate(int daysPerWeek)
        {
            var t = Splits.ByDays[daysPerWeek]; var s = new Split { id = Uid("s"), name = t.name };
            foreach (var k in t.days) if (!s.days.ContainsKey("c_" + k)) { var d = Splits.Days[k]; s.days["c_" + k] = new Day { name = d.name, title = d.title, type = "lift", items = d.items.Select(i => new DayItem { id = i.id, sets = i.sets }).ToList() }; s.order.Add("c_" + k); }
            for (int i = 0; i < 7; i++) { int j = Array.IndexOf(t.slots, i); s.week[i] = j >= 0 ? "c_" + t.days[j] : null; }
            return s;
        }

        // ---- F28 plan for someone ----
        static readonly Dictionary<int, int[]> Slots = new() { [2] = new[] { 0, 3 }, [3] = new[] { 0, 2, 4 }, [4] = new[] { 0, 1, 3, 4 } };
        static readonly Dictionary<string, string[]> Pref = new()
        {
            ["legs"] = new[] { "chair_sit_to_stand", "glute_bridge", "bodyweight_squat", "leg_press", "heel_raise" }, ["back"] = new[] { "band_row", "seated_cable_row", "lat_pulldown", "towel_door_row" },
            ["chest"] = new[] { "wall_push_up", "band_chest_press", "incline_push_up", "chest_press_machine" }, ["shoulders"] = new[] { "band_overhead_press", "lateral_raise" }, ["core"] = new[] { "dead_bug", "wall_plank", "side_plank" },
        };
        public static Split DraftFor(string name, string age, int daysPerWeek, string place, List<string> joints)
        {
            bool gentle = age == "60plus"; int days = Math.Min(4, Math.Max(2, daysPerWeek));
            bool Ok(Exercise e) => e != null && e.place.Contains(place) && !e.stresses.Any(joints.Contains) && (!gentle || e.level == "gentle");
            int sets = gentle ? 2 : 3;
            Day Mk(string n, string[] muscles)
            {
                var used = new List<string>(); var items = new List<DayItem>();
                foreach (var m in muscles)
                {
                    var e = Pref[m].Select(Library.Get).Concat(Library.All.Where(x => x.muscle == m)).FirstOrDefault(x => Ok(x) && !used.Contains(x.id));
                    if (e != null) { used.Add(e.id); items.Add(new DayItem { id = e.id, sets = sets }); }
                }
                if (gentle && Library.Get("single_leg_stand") != null && items.All(i => i.id != "single_leg_stand")) items.Add(new DayItem { id = "single_leg_stand", sets = 1 });
                return new Day { name = n, title = n, type = place == "home" ? "home" : "lift", items = items.Take(gentle ? 5 : 6).ToList() };
            }
            var s = new Split { id = "for" + DateTime.UtcNow.Ticks.ToString("x"), name = $"{(string.IsNullOrWhiteSpace(name) ? "Their" : name)} plan", gentle = gentle, order = new() { "p_a", "p_b", "p_walk" } };
            s.days["p_a"] = Mk("Strength A", new[] { "legs", "back", "chest", "core" }); s.days["p_b"] = Mk("Strength B", new[] { "legs", "shoulders", "back", "core" });
            s.days["p_walk"] = new Day { name = "Easy walk", title = "Easy walk", type = "cardio" };
            var sl = Slots[days]; for (int i = 0; i < 7; i++) { int j = Array.IndexOf(sl, i); s.week[i] = j >= 0 ? (j % 2 == 1 ? "p_b" : "p_a") : i == 5 ? "p_walk" : null; }
            return s;
        }

        // ---- F21 built-in coach (localDraft, cleanChanges, applyChanges, describe) ----
        public static (string note, List<Change> changes) CoachDraft(Split split, List<Session> sessions)
        {
            var planned = new Dictionary<string, int>(); var where = new Dictionary<string, List<(string day, DayItem it)>>();
            foreach (var (day, d) in split.days) foreach (var it in d.items)
            {
                var e = Library.Get(it.id); if (e == null) continue;
                planned[e.muscle] = planned.GetValueOrDefault(e.muscle) + it.sets; if (!where.ContainsKey(e.muscle)) where[e.muscle] = new(); where[e.muscle].Add((day, it));
            }
            var ch = new List<Change>();
            foreach (var (m, sets) in planned)
            {
                if (sets < 10) { var low = where[m].Where(w => w.it.sets < 5).OrderBy(w => w.it.sets).FirstOrDefault(); if (low.it != null) ch.Add(new Change { day = low.day, op = "sets", id = low.it.id, sets = low.it.sets + 1, why = $"{m}: {sets} sets a week planned; 10+ grows it." }); }
                if (sets > 20) { var hi = where[m].OrderByDescending(w => w.it.sets).First(); ch.Add(new Change { day = hi.day, op = "sets", id = hi.it.id, sets = hi.it.sets - 1, why = $"{m}: {sets} sets a week is a lot; recovery first." }); }
            }
            foreach (var (day, it) in where.Values.SelectMany(x => x))
            {
                var s = Stats.LiftSeries(sessions, it.id); s = s.Skip(Math.Max(0, s.Count - 4)).ToList();
                if (s.Count < 4 || s[3].value > s[0].value) continue;
                var e = Library.Get(it.id); var inDay = split.days[day].items.Select(x => x.id).ToHashSet();
                var alt = Library.All.FirstOrDefault(x => x.muscle == e.muscle && x.id != e.id && !inDay.Contains(x.id) && x.equipment == e.equipment) ?? Library.All.FirstOrDefault(x => x.muscle == e.muscle && x.id != e.id && !inDay.Contains(x.id));
                if (alt != null) ch.Add(new Change { day = day, op = "swap", id = it.id, to = alt.id, sets = it.sets, why = "No progress in 4 sessions; a fresh angle restarts it." });
            }
            var outp = ch.Take(5).ToList();
            return (outp.Count > 0 ? "Here’s what I’d tweak, based on your plan and log." : "Your plan looks balanced. Keep showing up!", outp);
        }
        public static Split Apply(Split split, IEnumerable<Change> changes)
        {
            var s = Clone(split);
            foreach (var c in changes)
            {
                var d = s.days[c.day];
                if (c.op == "sets") foreach (var i in d.items.Where(i => i.id == c.id)) i.sets = c.sets;
                if (c.op == "swap") foreach (var i in d.items.Where(i => i.id == c.id)) i.id = c.to;
                if (c.op == "remove") d.items.RemoveAll(i => i.id == c.id);
                if (c.op == "add" && d.items.All(i => i.id != c.id)) d.items.Add(new DayItem { id = c.id, sets = c.sets });
            }
            return s;
        }
        public static string Describe(Change c)
        {
            string N(string id) => Library.Get(id)?.name ?? id;
            return c.op switch { "sets" => $"{N(c.id)}: {c.sets} sets", "swap" => $"Swap {N(c.id)} for {N(c.to)}", "add" => $"Add {N(c.id)}, {c.sets} sets", _ => $"Remove {N(c.id)}" };
        }
    }
}
