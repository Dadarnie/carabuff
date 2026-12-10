using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/load.js (F25): load types, kg/lb, PR scores, plates. Weights are stored in kg.
namespace Carabuff.Engine
{
    public static class Load
    {
        public const double KgPerLb = 0.45359237;
        static readonly string[] Bw = { "bodyweight", "band", "chair", "towel", "table", "bar", "dip_bars" };

        public static string TypeOf(Exercise ex)
        {
            if (ex == null) return "bodyweight";
            if (!string.IsNullOrEmpty(ex.load)) return ex.load;
            if (ex.unit == "s") return "timed";
            if (ex.equipment == "barbell") return "barbell";
            if (ex.equipment == "dumbbell" || ex.equipment == "kettlebell") return "dumbbell";
            if (Bw.Contains(ex.equipment)) return "bodyweight";
            return "machine";
        }

        public static double ToUnit(double kg, string u) => u == "lb" ? kg / KgPerLb : kg;
        public static double FromUnit(double v, string u) => u == "lb" ? v * KgPerLb : v;
        static double R2(double n) => Math.Round(n * 100) / 100;

        public static string ShowWeight(double kg, string u = "kg", string type = "barbell")
        {
            var n = $"{R2(ToUnit(kg, u))} {u}";
            return type switch { "added" => "+" + n, "assisted" => "−" + n + " assist", "dumbbell" => n + " each", _ => n };
        }

        public static double StepFor(Exercise ex, string u = "kg") { bool small = (ex?.increment ?? 2.5f) < 2.5f; return u == "lb" ? (small ? 2.5 : 5) : (small ? 1 : 2.5); }
        public static double IncrementKg(Exercise ex, string u = "kg") => FromUnit(StepFor(ex, u), u);

        // One number per set for PRs, so every type compares the right way round.
        public static double SetScore(string type, SetLog s)
        {
            double w = s.weight ?? 0;
            return type switch
            {
                "assisted" => s.reps * 1000 - w,
                "added" => s.reps * (70 + w),
                "distance" => s.reps * (1 + w),
                "timed" or "bodyweight" => s.reps,
                _ => w * s.reps,
            };
        }

        public static string PlatesText(double totalKg, string u = "kg", IEnumerable<double> available = null)
        {
            double bar = u == "lb" ? 45 : 20;
            var plates = (available != null && available.Any() ? available : u == "lb" ? new double[] { 45, 35, 25, 10, 5, 2.5 } : new[] { 25, 20, 15, 10, 5, 2.5, 1.25 }).OrderByDescending(p => p).ToList();
            double side = (ToUnit(totalKg, u) - bar) / 2;
            if (side <= 0) return "Just the bar";
            var output = new List<double>();
            foreach (var p in plates) while (side + 1e-6 >= p) { output.Add(p); side -= p; }
            return output.Count > 0 ? $"{string.Join(" + ", output)} per side{(side > 0.01 ? $" (+{R2(side)} {u} short)" : "")}" : "Just the bar";
        }
    }
}
