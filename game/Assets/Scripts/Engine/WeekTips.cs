using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/weektips.js: onboarding tips on overlap and fatigue. They never block.
namespace Carabuff.Engine
{
    public record WeekTip(string kind, string text);

    public static class WeekTips
    {
        static readonly Dictionary<string, string[]> Works = new()
        {
            ["full_a"] = new[] { "legs", "chest", "back", "shoulders" }, ["full_b"] = new[] { "legs", "chest", "back", "shoulders" },
            ["upper_a"] = new[] { "chest", "back", "shoulders", "arms" }, ["upper_b"] = new[] { "chest", "back", "shoulders", "arms" },
            ["lower_a"] = new[] { "legs" }, ["lower_b"] = new[] { "legs" }, ["legs"] = new[] { "legs" },
            ["push"] = new[] { "chest", "shoulders", "arms" }, ["pull"] = new[] { "back", "arms" },
            ["home"] = new[] { "legs", "chest", "back" }, ["cali"] = new[] { "legs", "chest", "back" }, ["gentle"] = new[] { "legs", "chest", "back" },
        };
        public static string[] WorksOf(string key) => key != null && Works.TryGetValue(key, out var w) ? w : Array.Empty<string>();

        // slots: weekday indexes (0 = Monday); keys: the day keys in the same order.
        public static List<WeekTip> For(IList<int> slots, IList<string> keys, Func<string, string[]> works = null)
        {
            works ??= WorksOf;
            var tips = new List<WeekTip>(); var on = new HashSet<int>(slots);
            string At(int i) => on.Contains(i) ? keys[slots.IndexOf(i)] : null;
            int run = 0, longest = 0;
            for (int i = 0; i < 14; i++) { run = on.Contains(i % 7) ? run + 1 : 0; longest = Math.Max(longest, Math.Min(run, 7)); }
            if (longest >= 4) tips.Add(new("warn", $"{longest} training days in a row. Fatigue builds up: put a rest day in the middle."));
            else if (longest == 3) tips.Add(new("info", "3 days in a row is fine. Rest well after the third."));
            var wd = PlanBuilder.Weekdays;
            for (int i = 0; i < 7; i++)
            {
                string a = At(i), b = At((i + 1) % 7); if (a == null || b == null) continue;
                var both = works(a).Where(m => works(b).Contains(m)).ToList();
                if (both.Count > 0) tips.Add(new("warn", $"{wd[i]} and {wd[(i + 1) % 7]} both train {string.Join(", ", both)}. Muscles need about 48 hours to recover."));
            }
            if (!tips.Any(t => t.kind == "warn")) tips.Add(new("good", "Nice spacing: every muscle gets time to recover."));
            return tips.Take(3).ToList();
        }
    }
}
