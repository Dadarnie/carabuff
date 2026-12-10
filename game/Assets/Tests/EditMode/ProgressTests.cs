using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using NUnit.Framework;

// Same cases as achievements.test.js, stats.test.js, lifts.test.js and the quest/chest part of game.test.js.
public class ProgressTests
{
    [OneTimeSetUp] public void Setup() => TestLib.Load();
    static SetLog W(float w, int r) => new() { weight = w, reps = r };

    [Test] public void AchievementStarsAndClaims()
    {
        var db = new Db();
        for (int i = 1; i <= 12; i++) db.sessions.Add(new Session { date = $"2026-11-{i:00}", exercises = { new LoggedExercise { id = "x", sets = { W(100, 5) } } } });
        var r = Achievements.Progress(db).First(a => a.def.id == "sessions");
        Assert.AreEqual((12L, 1, 0, true, 10L, 50), (r.value, r.stars, r.claimed, r.canClaim, r.target, r.reward));
        db.achieved["sessions"] = 1;
        r = Achievements.Progress(db).First(a => a.def.id == "sessions");
        Assert.AreEqual((false, 50L, 200), (r.canClaim, r.target, r.reward));
        Assert.AreEqual(50, Achievements.Coins(db));
    }
    [Test] public void StreakAchievementUsesContext()
    {
        var rows = Achievements.Progress(new Db(), 31);
        Assert.AreEqual(2, rows.First(a => a.def.id == "streak").stars); Assert.AreEqual(1, Achievements.Claimable(rows));
    }

    static List<Session> S => new()
    {
        new() { date = "2026-11-02", exercises = { new LoggedExercise { id = "back_squat", sets = { W(100, 5), W(90, 5) } } } },
        new() { date = "2026-11-09", exercises = { new LoggedExercise { id = "back_squat", sets = { W(110, 3) } }, new LoggedExercise { id = "bench_press", sets = { W(0, 10) } } } },
    };
    [Test] public void E1rm() { Assert.AreEqual(116.7, Stats.E1rm(100, 5)); Assert.AreEqual(100, Stats.E1rm(100, 1)); Assert.AreEqual(0, Stats.E1rm(100, 15)); Assert.AreEqual(0, Stats.E1rm(0, 10)); }
    [Test] public void LiftSeriesBestPerDay()
    {
        var s = Stats.LiftSeries(S, "back_squat"); Assert.AreEqual(2, s.Count); Assert.AreEqual(116.7, s[0].value); Assert.AreEqual(121, s[1].value);
        Assert.IsEmpty(Stats.LiftSeries(S, "bench_press"));
    }
    [Test] public void TrackedLiftsSkipBodyweight() => CollectionAssert.AreEqual(new[] { "back_squat" }, Stats.TrackedLifts(S));
    [Test] public void WeeklyVolume() { var v = Stats.WeeklyVolume(S, "2026-11-10", 2); Assert.AreEqual("2026-11-02", v[0].week); Assert.AreEqual(2, v[0].sets["legs"]); Assert.AreEqual(1, v[1].sets["legs"]); }
    [Test] public void Blocks()
    {
        Assert.AreEqual(4, Stats.BlockFor(S, new(), "2026-11-23").week); Assert.IsTrue(Stats.BlockFor(S, new(), "2026-11-23").deload);
        Assert.IsFalse(Stats.BlockFor(S, new(), "2026-11-10").deload);
        var low = new[] { "2026-11-08", "2026-11-09", "2026-11-10" }.Select(d => new Checkin { date = d, energy = "low" }).ToList();
        Assert.IsTrue(Stats.BlockFor(S, low, "2026-11-10").deload); Assert.AreEqual(2, Stats.DeloadSets(4)); Assert.AreEqual(1, Stats.DeloadSets(1));
    }

    static List<Session> B => new()
    {
        new() { date = "2026-11-01", exercises = { new LoggedExercise { id = "bench", sets = { W(50, 10), W(55, 8) } } } },
        new() { date = "2026-11-08", exercises = { new LoggedExercise { id = "bench", sets = { W(57.5f, 6), W(50, 12) } } } },
    };
    [Test] public void MetricSeries()
    {
        CollectionAssert.AreEqual(new[] { 55, 57.5 }, Stats.MetricSeries(B, "bench", "heaviest").Select(p => p.value));
        CollectionAssert.AreEqual(new[] { 940.0, 945 }, Stats.MetricSeries(B, "bench", "session").Select(p => p.value));
        CollectionAssert.AreEqual(new[] { 10.0, 12 }, Stats.MetricSeries(B, "bench", "reps").Select(p => p.value));
        Assert.AreEqual(1, Stats.MetricSeries(B, "bench", "heaviest", "2026-11-05").Count);
    }
    [Test] public void RecordsPreviousLive()
    {
        Assert.AreEqual(57.5, Stats.Records(B, "bench")["heaviest"].value); Assert.AreEqual(57.5f, Stats.PreviousSets(B, "bench")[0].weight);
        Assert.AreEqual((300L, 1, 5), Stats.LiveTotals(new[] { new List<LiveSet> { new() { weight = 60, reps = 5, done = true }, new() { weight = 60, reps = 5 } } }));
    }

    [Test] public void DailyQuestsFitTheDay()
    {
        var db = new Db(); db.checkins.Add(new Checkin { date = "2026-11-26" });
        var q = Quests.Daily(db, "2026-11-26", new Day { type = "lift" }, null);
        Assert.AreEqual(3, q.Count); CollectionAssert.AreEqual(new[] { "checkin", "train" }, q.Take(2).Select(x => x.id)); Assert.IsTrue(q[0].done);
        for (int i = 1; i <= 28; i++) { var d = $"2026-12-{i:00}"; Assert.IsFalse(Quests.Daily(db, d, null, new Checkin { pain = new() { { "knee", "mild" } } }).Any(x => x.id == "walk"), d); }
        Assert.AreEqual("Log today’s cardio", Quests.Daily(db, "2026-11-26", new Day { type = "cardio" }, null)[1].title);
    }
    [Test] public void WeeklyChest()
    {
        var db = new Db { profile = new Profile { createdAt = "2026-11-23T08:00:00" } };
        db.plan.week = new[] { "upper_a", null, "upper_a", null, "upper_a", null, null };
        db.sessions.AddRange(new[] { "2026-11-23", "2026-11-25" }.Select(d => new Session { date = d }));
        var p = Quests.ChestProgress(db, "2026-11-23", "2026-11-26"); Assert.AreEqual(4, p.good); Assert.IsTrue(p.ready);
        db.chests["2026-11-23"] = new Chest { coins = 50 }; Assert.IsFalse(Quests.ChestProgress(db, "2026-11-23", "2026-11-26").ready);
        var r = Quests.ChestReward("2026-11-23"); Assert.IsTrue(r.coins >= 40 && r.coins <= 80);
        Assert.AreEqual(r.coins, Quests.ChestReward("2026-11-23").coins); Assert.AreEqual(r.decor, Quests.ChestReward("2026-11-23").decor);
        Assert.IsTrue(Enumerable.Range(1, 30).Any(i => Quests.ChestReward($"2027-01-{i:00}").decor != null));
        Assert.IsNull(Quests.ChestReward("2026-11-23", Quests.Decor.Select(d => d.id)).decor);
        var b = new Db(); b.questLog["a"] = new() { "x", "y" }; b.chests["w"] = new Chest { coins = 50 }; Assert.AreEqual(70, Quests.BonusCoins(b));
    }
}
