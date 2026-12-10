using System.Collections.Generic;
using System.Linq;

// keyForWeekday from src/plan.js: the planned day key for a weekday, after rest/train switches (F2) and rotation splits (F25).
namespace Carabuff.Engine
{
    public static class PlanRules
    {
        public static string KeyForWeekday(Plan plan, int i, Dictionary<int, string> overrides, int today)
        {
            overrides ??= new();
            string Ov(int j) => overrides.TryGetValue(j, out var v) ? v : null;
            if (Ov(i) == "rest") return null;
            var basis = Ov(i) == "train" ? plan.week[i] ?? plan.week.FirstOrDefault(k => !string.IsNullOrEmpty(k)) : plan.week[i];
            if (string.IsNullOrEmpty(basis) || plan.cycle == null || plan.cycle.Count == 0) return string.IsNullOrEmpty(basis) ? null : basis;
            bool Trains(int j) => Ov(j) != "rest" && (Ov(j) == "train" || !string.IsNullOrEmpty(plan.week[j]));
            int ahead = Enumerable.Range(0, 7).Count(j => j >= today && j < i && Trains(j));
            return plan.cycle[(plan.cycleDone + (i >= today ? ahead : 0)) % plan.cycle.Count];
        }
    }
}
