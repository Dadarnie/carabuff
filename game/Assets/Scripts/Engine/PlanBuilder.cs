using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/plan.js: onboarding answers → weekly plan (F1 → F2), and the workout for a day key.
namespace Carabuff.Engine
{
    public static class PlanBuilder
    {
        public static readonly string[] Weekdays = { "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };
        public static Dictionary<string, Day> Custom = new(); // F25: the user's own split days (plan.days)

        // Style priority: the screener's gentle mode wins, then gym, calisthenics, home.
        public static string MainStyle(Profile p) => p.gentleMode ? "gentle" : new[] { "gym", "cali", "home" }.FirstOrDefault(s => p.styles?.Contains(s) == true) ?? "home";

        public static Plan Build(Profile profile)
        {
            int n = Math.Min(6, Math.Max(2, profile.days == 0 ? 3 : profile.days));
            var style = MainStyle(profile);
            if (style == "gym")
            {
                var s = Splits.ByDays[n];
                var slots = profile.slots?.Count == n ? profile.slots.ToArray() : s.slots; // days picked in onboarding
                return new Plan { style = style, name = s.name, week = Enumerable.Range(0, 7).Select(i => Array.IndexOf(slots, i) is var k && k >= 0 ? s.days[k] : null).ToArray() };
            }
            // Home, calisthenics and gentle are full body: at most 3 days with a rest day between (F23).
            var sl = profile.slots != null && profile.slots.Count > 0 && profile.slots.Count <= 3 ? profile.slots.ToArray() : Splits.ByDays[Math.Min(n, 3)].slots;
            var name = new Dictionary<string, string> { ["home"] = "Home basics, full body", ["cali"] = "Calisthenics, full body", ["gentle"] = "Gentle full body" }[style] + $", {sl.Length} days";
            return new Plan { style = style, name = name, week = Enumerable.Range(0, 7).Select(i => sl.Contains(i) ? style : null).ToArray() };
        }

        public static Day DayFor(string key, IEnumerable<Session> sessions = null)
        {
            if (key == null) return null;
            if (Custom.TryGetValue(key, out var c)) return new Day { name = c.name, title = c.title ?? c.name, type = c.type, items = c.items };
            var oldest = (sessions ?? Enumerable.Empty<Session>()).OrderBy(s => s.date, StringComparer.Ordinal).ToList();
            if (key == "home") { var d = Ladder.DayFrom("Home basics", Splits.HomeLadders, oldest); d.title = "Home workout"; return d; }
            if (key == "cali") { var d = Ladder.DayFrom("Calisthenics", Splits.CaliLadders, oldest); d.title = "Skills day"; return d; }
            if (key == "gentle") { var d = Splits.GentleDay; d.title = "Gentle day"; return d; }
            return Splits.Days.TryGetValue(key, out var day) ? day : null;
        }

        // Estimate: 5 min warm-up, 1 min setup per exercise, each set = 45 s work + its rest.
        public static int Minutes(Day day)
        {
            double s = 300 + day.items.Count * 60 + day.items.Sum(i => i.sets * (45 + (Library.Get(i.id)?.restSec ?? 90)));
            return (int)Math.Max(10, Js.Round(s / 60 / 5) * 5);
        }
    }
}
