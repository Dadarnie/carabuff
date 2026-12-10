using System;
using System.Globalization;

// Day helpers from src/plan.js. Dates are local "yyyy-MM-dd" strings, compared as text like the app does.
namespace Carabuff.Engine
{
    public static class Dates
    {
        public static string Iso(DateTime d) => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        public static string Today() => Iso(DateTime.Now);
        public static DateTime Parse(string iso) => DateTime.ParseExact(iso, "yyyy-MM-dd", CultureInfo.InvariantCulture).AddHours(12);
        public static string AddDays(string iso, int n) => Iso(Parse(iso).AddDays(n));
        /// 0 = Monday … 6 = Sunday
        public static int WeekdayIndex(DateTime d) => ((int)d.DayOfWeek + 6) % 7;
        public static int WeekdayIndex(string iso) => WeekdayIndex(Parse(iso));
        public static string WeekStart(string iso) { var d = Parse(iso); return Iso(d.AddDays(-WeekdayIndex(d))); }
        /// Local day of an ISO timestamp like "2026-11-23T08:00:00" (createdAt).
        public static string DayOf(string timestamp) => Iso(DateTime.Parse(timestamp, CultureInfo.InvariantCulture, DateTimeStyles.AssumeLocal | DateTimeStyles.AdjustToUniversal).ToLocalTime());
    }
}
