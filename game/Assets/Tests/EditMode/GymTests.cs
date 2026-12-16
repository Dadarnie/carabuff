using System.Linq;
using Carabuff.Engine;
using NUnit.Framework;

// The v1 economy (Engine/Gym.cs): Iron + Coins derived from the log, building, upgrades, stages, save migration.
public class GymTests
{
    [OneTimeSetUp] public void LoadLibrary() => TestLib.Load();
    const string Today = "2026-11-28";
    const long Now = 1_000_000;

    // Same log as XpTests: check-ins on 23/24/25, sessions on 23 and 27 (a bench PR on 27), a mission on 25,
    // and 24 is an honest rest (planned rest day with a check-in).
    static Db TheDb()
    {
        var db = new Db { profile = new Profile { createdAt = "2026-11-23T08:00:00" } };
        db.plan.week = new[] { "upper_a", null, "lower_a", null, "upper_a", null, null };
        db.checkins.AddRange(new[] { "2026-11-23", "2026-11-24", "2026-11-25" }.Select(d => new Checkin { date = d }));
        LoggedExercise Bench(float tw, float w) => new() { id = "bench_press", target = new Target { reps = 5, weight = tw }, sets = new() { new SetLog { weight = w, reps = 5 } } };
        db.sessions.Add(new Session { date = "2026-11-23", exercises = new() { Bench(60, 60) } });
        db.sessions.Add(new Session { date = "2026-11-27", exercises = new() { Bench(55, 62.5f) } });
        db.missions.Add(new Mission { date = "2026-11-25", minutes = 5 });
        return Gym.Migrate(db);
    }

    [Test] public void IronComesFromTraining() =>
        Assert.AreEqual(2 * Gym.IronWorkout + Gym.IronPr + 2 * Gym.IronHonestRest, Gym.Iron(TheDb(), Today)); // 140

    [Test] public void CardioDaysPayIronOncePerDay()
    {
        var db = TheDb(); int before = Gym.Iron(db, Today);
        db.cardio.Add(new Cardio { date = "2026-11-28", activity = "walk", minutes = 20 });
        db.cardio.Add(new Cardio { date = "2026-11-28", activity = "run", minutes = 10 });
        Assert.AreEqual(before + Gym.IronCardio, Gym.Iron(db, Today));
    }

    [Test] public void CoinsComeFromShowingUp()
    {
        var db = TheDb();
        Assert.AreEqual(3 * Gym.CoinCheckin, Gym.Coins(db));
        db.questLog["2026-11-25"] = new() { "checkin", "train" };
        Assert.AreEqual(3 * Gym.CoinCheckin + 2 * Quests.QuestCoins, Gym.Coins(db));
        db.game.coinsSpent = 10;
        Assert.AreEqual(3 * Gym.CoinCheckin + 2 * Quests.QuestCoins - 10, Gym.Coins(db));
    }

    [Test] public void CurrenciesNeverCross()
    {
        var db = TheDb(); int iron = Gym.Iron(db, Today);
        db.questLog["2026-11-25"] = new() { "checkin", "train", "water" }; db.game.coinsSpent = 5;
        Assert.AreEqual(iron, Gym.Iron(db, Today), "coins never change Iron");
        int coins = Gym.Coins(db); Gym.Build(db, Today, "rack", 4, 4, Now);
        Assert.AreEqual(coins, Gym.Coins(db), "building never spends coins");
    }

    [Test] public void FirstRackAfterOneWorkout()
    {
        var db = Gym.Migrate(new Db());
        db.sessions.Add(new Session { date = Today, exercises = new() });
        Assert.IsNull(Gym.WhyNotBuild(db, Today, "rack"));
        Assert.IsNotNull(Gym.WhyNotBuild(db, Today, "bench"));
    }

    [Test] public void BuildSpendsIronOnce()
    {
        var db = TheDb();
        var p = Gym.Build(db, Today, "rack", 4, 4, Now);
        Assert.NotNull(p); Assert.AreEqual(Now + 30, p.readyAt);
        Assert.AreEqual(140 - 50, Gym.Iron(db, Today));
        Assert.IsNull(Gym.Build(db, Today, "rack", 6, 6, Now), "one of each piece");
        Assert.AreEqual(1, Gym.Built(db));
    }

    [Test] public void NotEnoughIronSaysHowMuch()
    {
        var db = TheDb(); Gym.Build(db, Today, "bench", 4, 4, Now); // 140 → 40
        StringAssert.Contains("Needs 150 Iron, you have 40", Gym.WhyNotBuild(db, Today, "dumbbells"));
    }

    [Test] public void UpgradesCostHalfAgainAndWaitForTheBuild()
    {
        var rack = Gym.Get("rack");
        CollectionAssert.AreEqual(new[] { 50, 75, 115 }, new[] { 1, 2, 3 }.Select(l => Gym.CostFor(rack, l)).ToArray());
        var db = TheDb(); Gym.Build(db, Today, "rack", 4, 4, Now); // 90 left
        Assert.AreEqual("Still being built.", Gym.WhyNotUpgrade(db, Today, "rack", Now + 10));
        Assert.IsTrue(Gym.Upgrade(db, Today, "rack", Now + 31));
        Assert.AreEqual(2, Gym.Piece(db, "rack").level); Assert.AreEqual(15, Gym.Iron(db, Today));
        StringAssert.Contains("Needs 115 Iron", Gym.WhyNotUpgrade(db, Today, "rack", Now + 100));
    }

    [Test] public void MaxLevelStops()
    {
        var db = TheDb(); db.game.gym.Add(new GymPiece { id = "rack", level = Gym.MaxLevel });
        StringAssert.Contains("top level", Gym.WhyNotUpgrade(db, Today, "rack", Now));
        Assert.AreEqual(1, Gym.Maxed(db));
    }

    [Test] public void GrowthStages()
    {
        var db = Gym.Migrate(new Db());
        int[] expect = { 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3 };
        for (int n = 0; n <= Gym.Catalog.Length; n++)
        {
            db.game.gym = db.game.gym.Where(p => p.id == "desk").Concat(Gym.Catalog.Take(n).Select(e => new GymPiece { id = e.id })).ToList();
            Assert.AreEqual(expect[n], Gym.Stage(db), $"{n} pieces");
        }
    }

    [Test] public void AlwaysANextGoal()
    {
        var db = Gym.Migrate(new Db());
        Assert.AreEqual(("rack", "Squat rack", 50), Gym.NextGoal(db));
        db.game.gym.AddRange(Gym.Catalog.Select(e => new GymPiece { id = e.id }));
        Assert.AreEqual("rack", Gym.NextGoal(db)?.id, "then the cheapest upgrade");
        foreach (var p in db.game.gym) p.level = Gym.MaxLevel;
        Assert.IsNull(Gym.NextGoal(db));
    }

    [Test] public void MigrationAddsTheDeskOnce()
    {
        var db = new Db(); Assert.AreEqual(0, db.schemaVersion);
        Gym.Migrate(db); Gym.Migrate(db);
        Assert.AreEqual(Gym.SchemaVersion, db.schemaVersion);
        Assert.AreEqual(1, db.game.gym.Count(p => p.id == "desk"));
        Assert.AreEqual(0, Gym.Built(db), "the desk is free and not counted");
    }

    [Test] public void MigrationKeepsAWebBackupsTown()
    {
        var db = new Db { game = new GameState { gym = null } }; db.game.levels["gym"] = 3;
        Gym.Migrate(db);
        Assert.AreEqual(3, db.game.levels["gym"]); Assert.NotNull(db.game.gym);
    }

    [Test] public void BuilderAwardsCountGymPieces()
    {
        var db = TheDb(); db.game.gym.AddRange(Gym.Catalog.Take(5).Select(e => new GymPiece { id = e.id }));
        var row = Achievements.Progress(db).First(r => r.def.id == "buildings");
        Assert.IsTrue(row.canClaim);
    }
}
