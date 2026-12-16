using System;
using System.Collections.Generic;
using System.Linq;

namespace Carabuff.Engine
{
    // F27 split checker (port of src/engine/splitcheck.js): plain rules, never blocks. "Keep it, I like it" stores the id
    // in db.kept and it is never shown again. The screen shows at most 3, ranked.
    public class Finding { public string id, text, day, joint, muscle; public int rank; public List<string> items = new(), days = new(); public Func<Split, Split> fix; }

    public static class SplitCheck
    {
        static readonly Dictionary<string, string[]> Patterns = new()
        {
            ["squat"] = new[] { "back_squat", "leg_press", "split", "squat", "bulgarian", "shrimp", "pistol", "sit_to_stand" },
            ["hinge"] = new[] { "rdl", "deadlift", "hip_thrust", "bridge", "single_bridge", "leg_curl" },
            ["horizontal press"] = new[] { "bench", "db_bench", "seated_press", "band_press", "wall_pushup", "incline_pushup", "knee_pushup", "pushup", "dips", "bench_dip" },
            ["overhead press"] = new[] { "ohp", "landmine", "seated_band_press", "wall_handstand", "handstand", "wall_walk" },
            ["row"] = new[] { "bent_row", "db_row", "seated_row", "band_row", "towel_row", "inverted_row" },
            ["vertical pull"] = new[] { "pulldown", "pullup", "muscle_up", "hang" },
        };
        // poseOf: exercise id → its demo pose key (the screen passes the demo data; tests can pass null).
        public static string Pattern(Exercise e, Func<string, string> poseOf)
        {
            var pose = e == null ? null : poseOf?.Invoke(e.id);
            return Patterns.FirstOrDefault(p => p.Value.Contains(pose)).Key ?? e?.muscle ?? "other";
        }
        static readonly Dictionary<string, string> Add = new() { ["legs"] = "leg_press", ["back"] = "seated_cable_row", ["chest"] = "db_bench_neutral", ["shoulders"] = "lateral_raise", ["arms"] = "db_curl", ["core"] = "dead_bug", ["row"] = "seated_cable_row", ["vertical pull"] = "lat_pulldown", ["hinge"] = "romanian_deadlift", ["squat"] = "leg_press" };
        static readonly Dictionary<string, string> AddHome = new() { ["legs"] = "bodyweight_squat", ["back"] = "band_row", ["chest"] = "push_up", ["shoulders"] = "band_overhead_press", ["arms"] = "bench_dip", ["core"] = "dead_bug", ["row"] = "band_row", ["vertical pull"] = "band_row", ["hinge"] = "glute_bridge", ["squat"] = "split_squat" };
        static string PickFor(string key, Day day) { var m = day?.type is "home" or "cali" ? AddHome : Add; return m.TryGetValue(key, out var id) && Library.Get(id) != null ? id : null; }
        static string Cap(string m) => char.ToUpper(m[0]) + m[1..];
        static int DaySets(Day d) => d.items.Sum(i => i.sets);

        public static List<Finding> Check(Split split, Profile profile = null, IDictionary<string, bool> kept = null, IEnumerable<string> joints = null, Func<string, string> poseOf = null)
        {
            profile ??= new Profile(); var outp = new List<Finding>();
            var vol = MySplits.Volume(split);
            var days = MySplits.Order(split).Where(k => split.days[k].type is not ("rest" or "cardio")).ToList();
            string Lightest() => days.OrderBy(k => DaySets(split.days[k])).FirstOrDefault();
            Exercise E(string id) => Library.Get(id);

            // Joint load: 3+ moves loading the same joint in one session (2+ for a joint sore in recent check-ins).
            var flagged = (Safety.Yes(profile?.screener, "joint") ? new[] { "knee", "back", "shoulder" } : new string[0]).Concat(joints ?? Enumerable.Empty<string>()).ToList();
            foreach (var k in days) foreach (var j in new[] { "knee", "back", "shoulder", "wrist" })
            {
                var hits = split.days[k].items.Where(i => E(i.id)?.stresses.Contains(j) == true).ToList();
                if (hits.Count < (flagged.Contains(j) ? 2 : 3)) continue;
                var last = hits[^1]; var e = E(last.id);
                var alt = Library.All.FirstOrDefault(x => x.muscle == e.muscle && !x.stresses.Contains(j) && x.place.Any(e.place.Contains) && !split.days[k].items.Any(i => i.id == x.id));
                outp.Add(new Finding { id = $"joint-{k}-{j}", rank = 1, day = k, joint = j, items = hits.Select(h => h.id).ToList(),
                    text = $"{split.days[k].name}: {hits.Count} moves load your {j}{(flagged.Contains(j) ? ", and it’s been sore" : "")}. Just a heads-up, your call.",
                    fix = alt == null ? null : s => { var n = MySplits.Clone(s); foreach (var i in n.days[k].items.Where(i => i.id == last.id)) i.id = alt.id; return n; } });
            }
            // Session too long: over 25 working sets.
            foreach (var k in days)
            {
                int n = DaySets(split.days[k]); if (n <= 25) continue;
                outp.Add(new Finding { id = $"long-{k}", rank = 2, day = k, text = $"{split.days[k].name} has {n} working sets, about {Math.Round(n * 2.7)} min. Trim some isolation work?",
                    fix = s => { var c = MySplits.Clone(s); var d = c.days[k];
                        while (DaySets(d) > 22) { int i = Enumerable.Range(0, d.items.Count).Reverse().Cast<int?>().FirstOrDefault(x => E(d.items[x.Value].id)?.secondary.Count == 0) ?? d.items.Count - 1; if (d.items[i].sets > 2) d.items[i].sets--; else d.items.RemoveAt(i); }
                        return c; } });
            }
            // Overlap: the same muscle trained hard (6+ direct sets) on back-to-back days (fixed week only).
            if (split.mode != "rotation") for (int i = 0; i < 6; i++)
            {
                var a = split.week[i]; var b = split.week[i + 1];
                if (a == null || b == null || !split.days.ContainsKey(a) || !split.days.ContainsKey(b)) continue;
                foreach (var m in MySplits.Muscles)
                {
                    bool Hard(string k) => split.days[k].items.Where(x => E(x.id)?.muscle == m).Sum(x => x.sets) >= 6;
                    if (m == "core" || !Hard(a) || !Hard(b)) continue;
                    int ii = i; int? free = Enumerable.Range(0, 7).Cast<int?>().FirstOrDefault(j => j > ii + 1 && split.week[j.Value] == null && split.week[j.Value - 1] != a);
                    outp.Add(new Finding { id = $"overlap-{i}-{m}", rank = 3, days = new() { a, b }, muscle = m, text = $"{Cap(m)} goes hard two days in a row ({split.days[a].name}, then {split.days[b].name}). Recovery helps growth.",
                        fix = free == null ? null : s => { var c = MySplits.Clone(s); c.week[free.Value] = c.week[ii + 1]; c.week[ii + 1] = null; return c; } });
                    break;
                }
            }
            // Volume per muscle: under 10 (gentle: 4, main muscles only) or over ~22 weekly sets.
            int aim = profile.gentleMode ? 4 : 10;
            foreach (var m in profile.gentleMode ? new[] { "legs", "back", "chest" } : MySplits.Muscles)
            {
                int v = (int)Math.Round(vol[m]);
                if (v < aim && days.Count > 0) outp.Add(new Finding { id = $"vol-low-{m}", rank = v == 0 ? 3 : 4, muscle = m, text = v == 0 ? $"{Cap(m)} isn’t trained at all this week." : $"{Cap(m)}: {v} sets a week, aim for {aim}+.",
                    fix = s => { var c = MySplits.Clone(s); var has = days.Where(k => c.days[k].items.Any(i => E(i.id)?.muscle == m)).ToList();
                        if (has.Count > 0) { int need = aim - v; while (need > 0) { bool added = false; foreach (var k in has) foreach (var it in c.days[k].items) if (need > 0 && E(it.id)?.muscle == m && it.sets < 6) { it.sets++; need--; added = true; } if (!added) break; } }
                        else { var k = Lightest(); var id = PickFor(m, c.days[k]); if (id != null) c.days[k].items.Add(new DayItem { id = id, sets = 3 }); }
                        return c; } });
                if (v > 22) outp.Add(new Finding { id = $"vol-high-{m}", rank = 6, muscle = m, text = $"{Cap(m)}: {v} sets a week is a lot. Over ~20 rarely adds more growth.",
                    fix = s => { var c = MySplits.Clone(s); int extra = v - 20; foreach (var k in days) foreach (var it in c.days[k].items) if (extra > 0 && E(it.id)?.muscle == m && it.sets > 2) { it.sets--; extra--; } return c; } });
            }
            // Balance: pushing vs pulling.
            double push = vol["chest"] + vol["shoulders"], pull = vol["back"];
            if (days.Count > 0 && (push > pull * 1.6 + 2 || pull > push * 1.6 + 2))
            {
                var more = push > pull ? "row" : "chest";
                outp.Add(new Finding { id = "balance-push-pull", rank = 5, text = $"Push {Math.Round(push)} vs pull {Math.Round(pull)} sets. Balanced shoulders like it closer to even.",
                    fix = s => { var c = MySplits.Clone(s); var k = Lightest(); var id = PickFor(more, c.days[k]); if (id != null) c.days[k].items.Add(new DayItem { id = id, sets = 3 }); return c; } });
            }
            // Redundant: 3+ moves of the same pattern in one session.
            foreach (var k in days)
            {
                foreach (var g in split.days[k].items.GroupBy(it => Pattern(E(it.id), poseOf)))
                {
                    var list = g.ToList(); if (list.Count < 3 || !Patterns.ContainsKey(g.Key)) continue;
                    var missing = new[] { "row", "vertical pull", "hinge", "squat", "horizontal press", "overhead press" }.FirstOrDefault(x => !split.days[k].items.Any(i => Pattern(E(i.id), poseOf) == x));
                    var id = missing == null ? null : PickFor(missing, split.days[k]); var last = list[^1];
                    outp.Add(new Finding { id = $"redundant-{k}-{g.Key}", rank = 6, day = k, items = list.Select(x => x.id).ToList(), text = $"{split.days[k].name} has {list.Count} {g.Key} moves.{(id != null ? $" Swap one for a {missing}?" : "")}",
                        fix = id == null ? null : s => { var c = MySplits.Clone(s); foreach (var i in c.days[k].items.Where(i => i.id == last.id)) i.id = id; return c; } });
                }
            }
            // Gentle profile: balance work and at least 2 strength days.
            if (profile.gentleMode && days.Count > 0)
            {
                if (!days.Any(k => split.days[k].items.Any(i => i.id == "single_leg_stand" || (E(i.id)?.name.ToLower().Contains("balance") ?? false))) && E("single_leg_stand") != null)
                    outp.Add(new Finding { id = "gentle-balance", rank = 2, text = "Add a little balance work. It helps prevent falls.", fix = s => { var c = MySplits.Clone(s); foreach (var k in days) c.days[k].items.Add(new DayItem { id = "single_leg_stand", sets = 1 }); return c; } });
                if (split.week.Count(w => w != null) < 2) outp.Add(new Finding { id = "gentle-days", rank = 2, text = "Two or three gentle strength days a week work best." });
            }
            return outp.Where(f => kept == null || !kept.ContainsKey(f.id)).OrderBy(f => f.rank).ToList();
        }
    }
}
