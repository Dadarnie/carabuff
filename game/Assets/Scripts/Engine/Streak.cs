using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/streak.js: F7 streak, F15 rings, F18 milestones, breaks and the burnout check.
// All calculated from the log, never stored. A day counts when it has a session, cardio, a mini mission or a
// valid rest (planned rest, or sharp-pain rest). 1 free rest token per week (Mon–Sun) covers the first missed day.
namespace Carabuff.Engine
{
    public record DayStatus(string date, string status); // train | mission | rest | token | missed | today | pause
    public record StreakInfo(int current, int best, bool tokenLeft, List<DayStatus> days);
    public record RingInfo(int move, int moveGoal, double moveP, double trainP, double checkP);
    public record Milestone(int day, string id, string name, string line);

    public static class Streak
    {
        static readonly HashSet<string> Counts = new() { "train", "mission", "rest", "token" };

        public static List<DayStatus> DayStatuses(Db db, string today = null, int? todayWeekday = null)
        {
            today ??= Dates.Today();
            int wdNow = todayWeekday ?? Dates.WeekdayIndex(DateTime.Now); // the app uses the real clock here (rotation splits)
            string start = db.profile?.createdAt != null ? Dates.DayOf(db.profile.createdAt) : today;
            var trained = new HashSet<string>(db.sessions.Select(s => s.date).Concat(db.cardio.Select(c => c.date)));
            var missions = new HashSet<string>(db.missions.Select(m => m.date));
            var skipped = new HashSet<string>(db.skips.Select(s => s.date));
            var painRest = new HashSet<string>(db.checkins.Where(c => c.pain != null && c.pain.Values.Contains("sharp")).Select(c => c.date));
            var tokenUsed = new HashSet<string>();
            var output = new List<DayStatus>();
            for (var d = start; string.CompareOrdinal(d, today) <= 0; d = Dates.AddDays(d, 1))
            {
                var wk = Dates.WeekStart(d);
                db.overrides.TryGetValue(wk, out var ov);
                var planned = PlanRules.KeyForWeekday(db.plan, Dates.WeekdayIndex(d), ov, wdNow);
                string s;
                if (PausedOn(db, d) && !trained.Contains(d)) s = "pause"; // breaks freeze the streak
                else if (trained.Contains(d)) s = "train";
                else if (missions.Contains(d)) s = "mission";
                else if (planned == null || painRest.Contains(d)) s = "rest";
                else if (d == today && !skipped.Contains(d)) s = "today"; // still time to go
                else if (tokenUsed.Add(wk)) s = "token";
                else s = "missed";
                output.Add(new DayStatus(d, s));
            }
            return output;
        }

        public static StreakInfo Of(Db db, string today = null, int? todayWeekday = null)
        {
            today ??= Dates.Today();
            var days = DayStatuses(db, today, todayWeekday);
            int current = 0;
            for (int i = days.Count - 1; i >= 0; i--)
            {
                var s = days[i].status;
                if (s == "today" || s == "pause") continue;
                if (!Counts.Contains(s)) break;
                current++;
            }
            int best = 0, run = 0;
            foreach (var d in days)
            {
                if (Counts.Contains(d.status)) best = Math.Max(best, ++run);
                else if (d.status != "today" && d.status != "pause") run = 0;
            }
            var wk = Dates.WeekStart(today);
            bool tokenThisWeek = days.Any(d => d.status == "token" && string.CompareOrdinal(d.date, wk) >= 0);
            return new StreakInfo(current, Math.Max(best, current), !tokenThisWeek, days);
        }

        public static int CheckinStreak(IEnumerable<Checkin> checkins, string today = null)
        {
            today ??= Dates.Today();
            var set = new HashSet<string>(checkins.Select(c => c.date));
            var d = set.Contains(today) ? today : Dates.AddDays(today, -1);
            int n = 0;
            while (set.Contains(d)) { n++; d = Dates.AddDays(d, -1); }
            return n;
        }

        public static RingInfo Rings(Db db, string date, int moveGoal = 45)
        {
            var sessions = db.sessions.Where(s => s.date == date).ToList();
            var missions = db.missions.Where(m => m.date == date).ToList();
            var cardio = db.cardio.Where(c => c.date == date).ToList();
            int move = sessions.Sum(s => s.minutes) + missions.Sum(m => m.minutes ?? 5) + cardio.Sum(c => c.minutes);
            return new RingInfo(move, moveGoal, Math.Min(1.0, move / (double)moveGoal),
                sessions.Count > 0 || cardio.Count > 0 ? 1 : missions.Count > 0 ? 0.5 : 0,
                db.checkins.Any(c => c.date == date) ? 1 : 0);
        }

        public static readonly Milestone[] Milestones =
        {
            new(7, "m7", "First week", "A whole week of showing up. This is how it starts."),
            new(30, "m30", "30 days", "30 days! Most people quit before this. Not you."),
            new(60, "m60", "60 days", "60 days. This is turning into who you are."),
            new(90, "m90", "Habit formed", "90 days. Habit formed. I’m so proud of you."),
        };

        public static List<Milestone> NewMilestones(int best, IEnumerable<string> badgeIds = null)
        {
            var have = new HashSet<string>(badgeIds ?? Enumerable.Empty<string>());
            return Milestones.Where(m => best >= m.day && !have.Contains(m.id)).ToList();
        }

        public static bool PausedOn(Db db, string date) => db.pauses.Any(p => string.CompareOrdinal(date, p.from) >= 0 && string.CompareOrdinal(date, p.to) <= 0);

        // Burnout check: the last 3 check-ins (within 5 days) all low energy or low mood.
        public static bool TiredSignal(IEnumerable<Checkin> checkins, string today = null)
        {
            today ??= Dates.Today();
            var from = Dates.AddDays(today, -5);
            var recent = checkins.Where(c => string.CompareOrdinal(c.date, today) <= 0 && string.CompareOrdinal(c.date, from) >= 0)
                .OrderByDescending(c => c.date, StringComparer.Ordinal).Take(3).ToList();
            return recent.Count == 3 && recent.All(c => c.energy == "low" || (c.mood != null && c.mood <= 2));
        }
    }
}
