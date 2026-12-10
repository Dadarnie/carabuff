using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/coach.js (F4 rules coach): progression, deload, weekly sets per muscle, untrained hint, plate math.
namespace Carabuff.Engine
{
    public class NextTargetResult { public int reps; public double? weight; public string why; }
    public record MuscleSets(string muscle, double sets, bool low, string message);
    public record Untrained(string muscle, int? days, string message);

    public static class Coach
    {
        static double RoundTo(double n, double step) => Js.Round(n / step) * step;
        static bool HitAll(LoggedExercise log, int reps) => log.sets.Count > 0 && log.sets.All(s => s.reps >= reps);
        static string Cap(string s) => char.ToUpper(s[0]) + s.Substring(1);
        static string Kg(double w) => $"{Js.N(w)} kg";

        // history = this exercise's logs, newest first. ex.increment and ex.repRange may be overridden by the caller.
        public static NextTargetResult NextTarget(Exercise ex, IList<LoggedExercise> history, bool lowerWeight = false, Func<double, string> fmt = null)
        {
            fmt ??= Kg;
            int min = ex.repRange[0], max = ex.repRange[1];
            if (history.Count == 0) return new() { reps = min, weight = null, why = $"First time: pick a weight you can do for {min} clean reps." };
            var last = history[0];
            double w = last.target.weight ?? 0; int tReps = last.target.reps;
            var was = $"Last time {last.sets.Count}×{tReps} at {fmt(w)}";
            bool Missed(LoggedExercise l) => !HitAll(l, l.target.reps);
            NextTargetResult t;
            if (history.Count >= 2 && Missed(history[0]) && Missed(history[1]) && (history[1].target.weight ?? 0) == w)
                t = new() { reps = min, weight = RoundTo(w * 0.9, ex.increment), why = $"{was}, missed twice: deload 10%." };
            else if (ex.progression == "linear")
                t = HitAll(last, tReps) ? new() { reps = tReps, weight = w + ex.increment, why = $"{was}, all reps done: +{fmt(ex.increment)}." }
                                        : new() { reps = tReps, weight = w, why = $"{was}, some reps missed: same weight." };
            else if (HitAll(last, max)) t = new() { reps = min, weight = w + ex.increment, why = $"{was}, top of the range: +{fmt(ex.increment)}." };
            else
            {
                int best = last.sets.Min(s => s.reps);
                int reps = Math.Min(max, Math.Max(tReps, best + (HitAll(last, tReps) ? 1 : 0)));
                t = new() { reps = reps, weight = w, why = $"{was}: same weight, aim for {reps} reps." };
            }
            if (lowerWeight && t.weight is > 0) t = new() { reps = t.reps, weight = RoundTo(t.weight.Value * 0.9, ex.increment), why = t.why + " Hard last time and low energy today: -10%." };
            return t;
        }

        // Working sets per muscle in the given sessions (pass one week). Secondary muscles count half.
        public static List<MuscleSets> WeeklySets(IEnumerable<Session> sessions, int aim = 10)
        {
            var count = new Dictionary<string, double>(); var order = new List<string>();
            void Add(string m, double n) { if (!count.ContainsKey(m)) { count[m] = 0; order.Add(m); } count[m] += n; }
            foreach (var s in sessions) foreach (var log in s.exercises)
            {
                var e = Library.Get(log.id); if (e == null) continue;
                Add(e.muscle, log.sets.Count);
                foreach (var m in e.secondary) Add(m, log.sets.Count / 2.0);
            }
            return order.Select(m => new MuscleSets(m, count[m], count[m] < aim,
                count[m] < aim ? $"{Cap(m)}: {Js.N(count[m])} sets this week, aim for {aim}+." : $"{Cap(m)}: {Js.N(count[m])} sets, on track.")).ToList();
        }

        // Muscles with no direct work for `days` or more, counted back from `today`.
        public static List<Untrained> UntrainedMuscles(IEnumerable<Session> sessions, string today, IEnumerable<string> muscles, int days = 7)
        {
            var last = new Dictionary<string, string>();
            foreach (var s in sessions) foreach (var log in s.exercises)
            {
                var m = Library.Get(log.id)?.muscle;
                if (m != null && (!last.ContainsKey(m) || string.CompareOrdinal(s.date, last[m]) > 0)) last[m] = s.date;
            }
            return muscles.Select(m => (m, d: last.TryGetValue(m, out var l) ? (int?)(int)Js.Round((Dates.Parse(today) - Dates.Parse(l)).TotalDays) : null))
                .Where(r => r.d == null || r.d >= days)
                .Select(r => new Untrained(r.m, r.d, r.d == null ? $"{Cap(r.m)} hasn't had work yet." : $"Your {r.m} hasn't had work in {r.d} days.")).ToList();
        }

        public static (List<double> perSide, double leftover) PlateMath(double total, double bar = 20, double[] plates = null)
        {
            plates ??= new[] { 25, 20, 15, 10, 5, 2.5, 1.25 };
            double side = (total - bar) / 2;
            if (side < 0) return (new(), total - bar);
            var per = new List<double>();
            foreach (var p in plates) while (side + 1e-9 >= p) { per.Add(p); side -= p; }
            return (per, Js.Round(side * 2 * 100) / 100);
        }
    }
}
