using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/stats.js (F17) and src/engine/lifts.js: 1RM, lift series, weekly volume, blocks and deloads,
// per-exercise records and live workout totals. Everything from db.sessions, never stored.
namespace Carabuff.Engine
{
    public record Point(string date, double value);
    public record BlockInfo(int week, bool deload, string why);

    public static class Stats
    {
        public const int Block = 4;
        // Epley, trustworthy up to ~12 reps; a single rep is the weight itself; bodyweight has no 1RM.
        public static double E1rm(double? weight, int reps)
        {
            if (!(weight > 0) || reps <= 0 || reps > 12) return 0;
            return reps == 1 ? weight.Value : Js.Round(weight.Value * (1 + reps / 30.0) * 10) / 10;
        }

        public static List<Point> LiftSeries(IEnumerable<Session> sessions, string id)
        {
            var by = new Dictionary<string, double>();
            foreach (var s in sessions) foreach (var ex in s.exercises.Where(e => e.id == id))
            {
                double best = ex.sets.Select(x => E1rm(x.weight, x.reps)).DefaultIfEmpty(0).Max();
                if (best > 0) by[s.date] = Math.Max(by.TryGetValue(s.date, out var v) ? v : 0, best);
            }
            return by.OrderBy(k => k.Key, StringComparer.Ordinal).Select(k => new Point(k.Key, k.Value)).ToList();
        }

        public static List<string> TrackedLifts(IEnumerable<Session> sessions)
        {
            var n = new Dictionary<string, int>(); var order = new List<string>();
            foreach (var s in sessions) foreach (var ex in s.exercises) if (ex.sets.Any(x => x.weight > 0)) { if (!n.ContainsKey(ex.id)) { n[ex.id] = 0; order.Add(ex.id); } n[ex.id]++; }
            return order.OrderByDescending(id => n[id]).ToList(); // stable, like JS sort
        }

        public static List<(string week, Dictionary<string, double> sets)> WeeklyVolume(List<Session> sessions, string today, int weeks = 8)
        {
            var last = Dates.WeekStart(today);
            return Enumerable.Range(0, weeks).Select(i =>
            {
                var from = Dates.AddDays(last, (i - weeks + 1) * 7); var to = Dates.AddDays(from, 6);
                var rows = Coach.WeeklySets(sessions.Where(s => string.CompareOrdinal(s.date, from) >= 0 && string.CompareOrdinal(s.date, to) <= 0));
                return (from, rows.ToDictionary(r => r.muscle, r => r.sets));
            }).ToList();
        }

        // 3 build weeks then 1 deload week from the first session; early deload after 3 low-energy check-ins.
        public static BlockInfo BlockFor(List<Session> sessions, List<Checkin> checkins, string today)
        {
            if (sessions.Count == 0) return new(1, false, "Log a workout to start your first block.");
            var first = sessions.Select(s => s.date).OrderBy(d => d, StringComparer.Ordinal).First();
            int w = (int)Math.Floor((Dates.Parse(Dates.WeekStart(today)) - Dates.Parse(Dates.WeekStart(first))).TotalDays / 7);
            int week = w % Block + 1;
            if (week == Block) return new(week, true, "Week 4 of your block: a planned deload. Same moves, about 40% fewer sets, lighter weights.");
            var recent = checkins.OrderBy(c => c.date, StringComparer.Ordinal).TakeLast(3).ToList();
            if (recent.Count == 3 && recent.All(c => c.energy == "low")) return new(week, true, "Three low-energy check-ins in a row. An early deload week helps you bounce back.");
            return new(week, false, $"Build week {week} of {Block - 1}. Add a rep or a little weight when it feels good.");
        }
        public static int DeloadSets(int sets) => Math.Max(1, (int)Js.Round(sets * 0.6));

        // ---- lifts.js: Hevy-style metrics ----
        public static readonly (string id, string name)[] Metrics = { ("heaviest", "Heaviest weight"), ("e1rm", "Est. 1RM"), ("bestSet", "Best set volume"), ("session", "Session volume"), ("reps", "Most reps") };
        static double Val(string metric, List<SetLog> sets) => metric switch
        {
            "heaviest" => sets.Select(s => (double)(s.weight ?? 0)).DefaultIfEmpty(0).Max(),
            "e1rm" => sets.Select(s => E1rm(s.weight, s.reps)).DefaultIfEmpty(0).Max(),
            "bestSet" => sets.Select(s => (s.weight ?? 0) * (double)s.reps).DefaultIfEmpty(0).Max(),
            "session" => sets.Sum(s => (s.weight ?? 0) * (double)s.reps),
            _ => sets.Select(s => (double)s.reps).DefaultIfEmpty(0).Max(),
        };

        public static List<Point> MetricSeries(IEnumerable<Session> sessions, string id, string metric = "heaviest", string since = null)
        {
            var by = new Dictionary<string, double>();
            foreach (var s in sessions)
            {
                if (since != null && string.CompareOrdinal(s.date, since) < 0) continue;
                foreach (var ex in s.exercises.Where(e => e.id == id && e.sets.Count > 0)) by[s.date] = Math.Max(by.TryGetValue(s.date, out var v) ? v : 0, Math.Max(0, Val(metric, ex.sets)));
            }
            return by.Where(k => k.Value > 0).OrderBy(k => k.Key, StringComparer.Ordinal).Select(k => new Point(k.Key, Js.Round(k.Value * 10) / 10)).ToList();
        }

        public static Dictionary<string, Point> Records(IEnumerable<Session> sessions, string id) =>
            Metrics.ToDictionary(m => m.id, m => MetricSeries(sessions, id, m.id).Aggregate((Point)null, (a, b) => a == null || b.value > a.value ? b : a));

        public static List<(string date, List<SetLog> sets)> ExerciseLog(IEnumerable<Session> sessions, string id) =>
            sessions.OrderByDescending(s => s.date, StringComparer.Ordinal).SelectMany(s => s.exercises.Where(e => e.id == id && e.sets.Count > 0).Select(e => (s.date, e.sets))).ToList();
        public static List<SetLog> PreviousSets(IEnumerable<Session> sessions, string id) => ExerciseLog(sessions, id).Select(x => x.sets).FirstOrDefault() ?? new();

        public static (long volume, int sets, int reps) LiveTotals(IEnumerable<List<LiveSet>> items)
        {
            double volume = 0; int sets = 0, reps = 0;
            foreach (var it in items) foreach (var s in it) if (s.done && !s.warmup) { sets++; reps += s.reps; volume += s.weight * s.reps; }
            return ((long)Js.Round(volume), sets, reps);
        }
    }
}
