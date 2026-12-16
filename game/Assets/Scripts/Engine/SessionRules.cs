using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/session.js (F5): pre-fill from last time, ramp-up sets, PRs, mid-session swaps.
namespace Carabuff.Engine
{
    public class LiveSet { public int reps; public double weight; public bool done, warmup; public int pct; public int? rpe; }
    public class Prefill { public int targetReps; public double targetWeight; public string why, last; public List<LiveSet> sets = new(); }

    public static class SessionRules
    {
        // This exercise's logs, newest first.
        public static List<LoggedExercise> HistoryFor(string id, IEnumerable<Session> sessions) =>
            sessions.OrderByDescending(s => s.date, StringComparer.Ordinal).SelectMany(s => s.exercises.Where(e => e.id == id && e.sets.Count > 0)).ToList();

        public static Prefill For(string id, int sets, IEnumerable<Session> sessions, string units = "kg", bool lowerWeight = false, int[] repRange = null)
        {
            var b = Library.Get(id); var type = Load.TypeOf(b);
            var ex = new Exercise { id = b.id, name = b.name, progression = b.progression, repRange = repRange ?? b.repRange, increment = (float)Load.IncrementKg(b, units) };
            var hist = HistoryFor(id, sessions);
            var t = Coach.NextTarget(ex, hist, lowerWeight, w => Load.ShowWeight(w, units, type));
            // Assisted: progress means LESS help.
            if (type == "assisted" && hist.Count > 0 && t.weight != null) t.weight = Math.Max(0, 2 * (hist[0].target.weight ?? 0) - t.weight.Value);
            double weight = t.weight ?? (type == "barbell" ? (units == "lb" ? 45 * 0.45359237 : 20) : new[] { "bodyweight", "timed", "added", "assisted" }.Contains(type) ? 0 : 10);
            var p = new Prefill { targetReps = t.reps, targetWeight = weight, why = t.why };
            if (hist.Count > 0) p.last = string.Join(", ", hist[0].sets.Select(s => s.reps)) + (hist[0].sets[0].weight is > 0 ? $" at {Load.ShowWeight(hist[0].sets[0].weight.Value, units, type)}" : "");
            for (int i = 0; i < sets; i++) p.sets.Add(new LiveSet { reps = t.reps, weight = weight });
            return p;
        }

        // 50% × 8, 70% × 5, 85% × 3 before the first heavy lift. Excluded from PRs, progression and volume.
        public static List<LiveSet> RampSets(double working, double step = 2.5)
        {
            if (working < 40) return new();
            return new[] { (50, 8), (70, 5), (85, 3) }.Select(r => new LiveSet { pct = r.Item1, reps = r.Item2, weight = Math.Max(20, Js.Round(working * r.Item1 / 100 / step) * step), warmup = true }).ToList();
        }

        public static bool IsPR(string id, SetLog set, IEnumerable<Session> sessions)
        {
            var type = Load.TypeOf(Library.Get(id));
            if ((type == "barbell" || type == "dumbbell" || type == "machine") && !(set.weight > 0)) return false;
            double best = Math.Max(0, HistoryFor(id, sessions).SelectMany(e => e.sets).Select(s => Load.SetScore(type, s)).DefaultIfEmpty(0).Max());
            return best > 0 && Load.SetScore(type, set) > best;
        }

        public static List<Exercise> SwapOptions(string id, IEnumerable<string> sore = null, bool gentleMode = false, string place = "gym", IEnumerable<string> exclude = null)
        {
            var orig = Library.Get(id); var soreL = sore?.ToList() ?? new();
            var seen = new HashSet<string>(new[] { id }.Concat(exclude ?? Enumerable.Empty<string>()));
            return orig.swaps.Select(Library.Get).Concat(Library.All.Where(e => e.muscle == orig.muscle))
                .Where(e => e != null && seen.Add(e.id) && !e.stresses.Any(soreL.Contains) && (!gentleMode || e.level == "gentle") && e.place.Contains(place)).ToList();
        }
    }
}
