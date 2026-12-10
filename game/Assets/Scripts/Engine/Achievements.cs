using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/achievements.js: 3-star goals in Training, Habit and Town. Progress from the log; db.achieved = stars claimed.
namespace Carabuff.Engine
{
    public record AchievementDef(string id, string group, string name, Func<long, string> desc, long[] tiers, int[] coins, Func<Db, int, long> get);
    public record AchievementRow(AchievementDef def, long value, int stars, int claimed, long target, int reward, bool canClaim, bool done);

    public static class Achievements
    {
        public static readonly (string id, string name)[] Groups = { ("training", "Training"), ("habit", "Habit"), ("town", "Town") };
        static long Sets(Db db) => db.sessions.Sum(s => s.exercises.Sum(e => (long)e.sets.Count));
        static long Kg(Db db) => (long)Js.Round(db.sessions.Sum(s => s.exercises.Sum(e => e.sets.Sum(x => x.reps * (double)(x.weight ?? 0)))));
        static string Thousands(long n) => n.ToString("N0", System.Globalization.CultureInfo.InvariantCulture);

        public static readonly AchievementDef[] All =
        {
            new("sessions", "training", "Iron Regular", n => $"Finish {n} workouts", new long[] { 10, 50, 200 }, new[] { 50, 200, 600 }, (db, _) => db.sessions.Count),
            new("sets", "training", "Set Stacker", n => $"Log {n} working sets", new long[] { 100, 1000, 5000 }, new[] { 50, 200, 600 }, (db, _) => Sets(db)),
            new("volume", "training", "Heavy Lifter", n => $"Lift {Thousands(n)} kg in total", new long[] { 10000, 100000, 1000000 }, new[] { 50, 250, 800 }, (db, _) => Kg(db)),
            new("prs", "training", "Record Breaker", n => $"Set {n} personal records", new long[] { 5, 25, 100 }, new[] { 60, 250, 700 }, (db, _) => Xp.PrEvents(db.sessions).Count),
            new("cardio", "training", "Steady Engine", n => $"Log {n} minutes of cardio", new long[] { 150, 1500, 6000 }, new[] { 50, 200, 600 }, (db, _) => db.cardio.Sum(c => c.minutes)),
            new("streak", "habit", "Unbroken", n => $"Reach a {n}-day streak", new long[] { 7, 30, 100 }, new[] { 60, 300, 1000 }, (db, best) => best),
            new("checkins", "habit", "Honest Check-in", n => $"Check in on {n} days", new long[] { 10, 60, 250 }, new[] { 40, 200, 600 }, (db, _) => db.checkins.Select(c => c.date).Distinct().Count()),
            new("missions", "habit", "Skip Saver", n => $"Turn {n} skips into 5-minute missions", new long[] { 3, 15, 50 }, new[] { 40, 150, 500 }, (db, _) => db.missions.Count),
            new("photos", "habit", "Mirror, Mirror", n => $"Take {n} progress photos", new long[] { 1, 6, 24 }, new[] { 30, 120, 400 }, (db, _) => db.photoLog.Count),
            new("buildings", "town", "Town Planner", n => $"Build {n} buildings", new long[] { 4, 8, 11 }, new[] { 60, 200, 500 }, (db, _) => db.game.levels.Count),
            new("hq", "town", "Headquarters", n => $"Upgrade Gym HQ to level {n}", new long[] { 2, 4, 6 }, new[] { 80, 250, 700 }, (db, _) => db.game.levels.TryGetValue("gym", out var l) ? l : 1),
            new("quests", "town", "Quest Hunter", n => $"Finish {n} daily quests", new long[] { 10, 75, 300 }, new[] { 50, 200, 600 }, (db, _) => db.questLog.Values.Sum(ids => ids.Count)),
        };

        public static List<AchievementRow> Progress(Db db, int bestStreak = 0) => All.Select(a =>
        {
            long value = a.get(db, bestStreak);
            int stars = a.tiers.Count(t => value >= t);
            int claimed = Math.Min(stars, db.achieved.TryGetValue(a.id, out var c) ? c : 0);
            int next = Math.Min(claimed, 2);
            return new AchievementRow(a, value, stars, claimed, a.tiers[next], a.coins[next], claimed < stars, claimed == 3);
        }).ToList();

        public static int Claimable(IEnumerable<AchievementRow> rows) => rows.Count(r => r.canClaim);
        public static int Coins(Db db) => All.Sum(a => a.coins.Take(db.achieved.TryGetValue(a.id, out var c) ? c : 0).Sum());
    }
}
