using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;

// Port of buildICS in src/io.js (F10): one weekly event per training day with an alarm 1 hour before.
namespace Carabuff.Engine
{
    public static class Ics
    {
        static readonly string[] ByDay = { "MO", "TU", "WE", "TH", "FR", "SA", "SU" };
        static string Esc(string s) => Regex.Replace(s, @"[\;,]", m => "\\" + m.Value);

        public static string Build(Plan plan, string weekStart, string time = "18:00", DateTime? now = null)
        {
            var t = time.Split(':'); int hh = int.Parse(t[0]), mm = int.Parse(t[1]);
            var stamp = (now ?? DateTime.UtcNow).ToUniversalTime().ToString("yyyyMMdd'T'HHmmss") + "Z";
            var l = new List<string> { "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Carabuff//Plan//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH" };
            for (int i = 0; i < 7; i++)
            {
                var key = plan.week[i]; if (key == null) continue;
                var day = PlanBuilder.DayFor(key); int min = PlanBuilder.Minutes(day);
                var d = Dates.Parse(weekStart).Date.AddDays(i); var start = d.AddHours(hh).AddMinutes(mm); var end = start.AddMinutes(min);
                var title = day.title ?? day.name;
                l.AddRange(new[]
                {
                    "BEGIN:VEVENT", $"UID:carabuff-{ByDay[i].ToLower()}-{key}@carabuff.app", $"DTSTAMP:{stamp}",
                    $"DTSTART:{start:yyyyMMdd'T'HHmm}00", $"DTEND:{end:yyyyMMdd'T'HHmm}00", $"RRULE:FREQ=WEEKLY;BYDAY={ByDay[i]}",
                    $"SUMMARY:{Esc("Carabuff: " + title)}", $"DESCRIPTION:{Esc($"{PlanBuilder.Weekdays[i]}: {day.items.Count} exercises, about {min} min. Kara is waiting.")}",
                    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT1H", $"DESCRIPTION:{Esc(title + " in 1 hour")}", "END:VALARM", "END:VEVENT",
                });
            }
            l.Add("END:VCALENDAR");
            return string.Join("\r\n", l) + "\r\n";
        }
    }
}
