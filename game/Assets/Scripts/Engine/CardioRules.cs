using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/cardio.js (F26). Distance is stored in km and shown in km or mi.
namespace Carabuff.Engine
{
    public static class CardioRules
    {
        public static readonly (string id, string label, string icon)[] Activities =
        {
            ("walk", "Walk", "cardio_walk"), ("run", "Run", "cardio_run"), ("bike", "Bike", "cardio_bike"), ("swim", "Swim", "cardio_swim"), ("row", "Row", "cardio_row"),
            ("rope", "Jump rope", "cardio_rope"), ("hike", "Hike", "cardio_hike"), ("sports", "Sports", "cardio_ball"), ("other", "Other", "cardio_other"),
        };
        public const double KmPerMi = 1.609344;
        public static readonly int[] Who = { 150, 300 }; // moderate minutes a week (WHO); hard minutes count double

        // Favourites first (most logged), then the usual order. OrderBy is stable, like JS sort.
        public static List<(string id, string label, string icon)> ActivityOrder(IEnumerable<Cardio> cardio)
        {
            var n = (cardio ?? Enumerable.Empty<Cardio>()).GroupBy(c => c.activity).ToDictionary(g => g.Key ?? "", g => g.Count());
            return Activities.OrderByDescending(a => n.TryGetValue(a.id, out var v) ? v : 0).ToList();
        }

        public static double ToDist(double km, string u) => u == "mi" ? km / KmPerMi : km;
        public static double FromDist(double v, string u) => u == "mi" ? v * KmPerMi : v;

        // "6:05 /km" (or /mi) from minutes and distance.
        public static string Pace(double minutes, double? km, string u = "km")
        {
            double d = ToDist(km ?? 0, u);
            if (minutes <= 0 || d <= 0) return null;
            double per = minutes / d; int m = (int)Math.Floor(per); int s = (int)Js.Round((per - m) * 60);
            if (s == 60) { m++; s = 0; }
            return $"{m}:{s:00} /{u}";
        }

        // Moderate-equivalent minutes between two dates (inclusive).
        public static double WeeklyAerobic(IEnumerable<Cardio> cardio, string weekStart, string weekEnd) =>
            cardio.Where(c => string.CompareOrdinal(c.date, weekStart) >= 0 && string.CompareOrdinal(c.date, weekEnd) <= 0)
                .Sum(c => c.minutes * (c.effort == "hard" || (c.rpe ?? 0) >= 8 ? 2 : c.effort == "easy" && c.activity != "walk" ? 0.5 : 1));
    }
}
