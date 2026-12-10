using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using NUnit.Framework;

// Same cases as the cardio/gear parts of f25.test.js and xp.test.js, and weektips.test.js.
public class TipsTests
{
    [OneTimeSetUp] public void Setup() => TestLib.Load();

    [Test] public void CardioPaceUnitsAerobic()
    {
        var run = new Cardio { date = "2026-11-24", activity = "run", minutes = 45, km = 8, effort = "moderate" };
        var db = new Db { profile = new Profile { createdAt = "2026-11-23T08:00:00" } };
        db.plan.week = Enumerable.Repeat("upper_a", 7).ToArray(); db.cardio.Add(run);
        Assert.AreEqual("train", Streak.DayStatuses(db, "2026-11-24").Last().status);
        Assert.AreEqual("5:38 /km", CardioRules.Pace(45, 8, "km"));
        Assert.AreEqual(8, System.Math.Round(CardioRules.FromDist(CardioRules.ToDist(8, "mi"), "mi"), 10));
        Assert.AreEqual(105, CardioRules.WeeklyAerobic(new[] { run, new Cardio { date = "2026-11-25", activity = "bike", minutes = 30, effort = "hard" } }, "2026-11-23", "2026-11-29"));
        Assert.AreEqual("swim", CardioRules.ActivityOrder(new[] { new Cardio { activity = "swim" }, new Cardio { activity = "swim" } })[0].id);
    }

    static bool Has(string id, string name) => Gear.For(id).Any(g => g.name == name);
    [Test] public void GearFitsExercise()
    {
        Assert.IsTrue(Has("deadlift", "Lifting straps")); Assert.IsTrue(Has("back_squat", "Knee sleeves")); Assert.IsTrue(Has("bench_press", "Wrist wraps"));
        Assert.IsTrue(Has("hip_thrust", "Ankle cuff strap")); Assert.IsTrue(Has("pull_up", "Resistance band"));
        Assert.IsTrue(Gear.For("back_squat").All(g => g.icon != null && g.why.Length > 10));
    }
    [Test] public void GearWholeWordsOnly()
    {
        var n = Gear.For("chest_press_machine").Select(g => g.name).ToList();
        Assert.IsFalse(n.Contains("Lifting straps") || n.Contains("Chalk") || n.Contains("Dip belt"), string.Join(",", n)); Assert.Contains("Wrist wraps", n);
        Assert.IsTrue(Has("lat_pulldown", "Lifting straps")); Assert.IsFalse(Has("leg_curl", "EZ bar or rope"));
    }
    [Test] public void GearTipsOnlyWhenCalledFor()
    {
        var mild = new Dictionary<string, string>();
        Assert.IsNull(Gear.Tip("bench_press"));
        StringAssert.Contains("wrist wraps", Gear.Tip("bench_press", new Dictionary<string, string> { { "wrist", "mild" } }));
        var knee = Gear.Tip("leg_press", new Dictionary<string, string> { { "knee", "mild" } }); StringAssert.Contains("sleeves", knee);
        StringAssert.EndsWith(Gear.SeePro, Gear.WithPro(knee));
        StringAssert.Contains("bands", Gear.Tip("band_row", place: "home"));
        Session Miss(string d) => new() { date = d, exercises = { new LoggedExercise { id = "barbell_row", target = new Target { reps = 8 }, sets = { new SetLog { reps = 8 }, new SetLog { reps = 6 } } } } };
        StringAssert.Contains("straps", Gear.Tip("barbell_row", sessions: new[] { Miss("2026-11-20"), Miss("2026-11-23") }));
        Assert.IsNull(Gear.Tip("barbell_row", sessions: new[] { Miss("2026-11-23") }));
    }

    [Test] public void WeekTipsSpreadIsGood() => Assert.AreEqual("good", WeekTips.For(new[] { 0, 2, 4 }, new[] { "full_a", "full_b", "full_a" })[0].kind);
    [Test] public void WeekTipsFlagOverlap()
    {
        var t = string.Join(" ", WeekTips.For(new[] { 0, 1, 2, 3 }, new[] { "full_a", "full_b", "full_a", "full_b" }).Select(x => x.text));
        StringAssert.Contains("4 training days in a row", t); StringAssert.Contains("Mon and Tue both train legs", t);
        Assert.IsFalse(WeekTips.For(new[] { 0, 1 }, new[] { "push", "legs" }).Any(x => x.kind == "warn"));
    }
}

public class ShopFamilyTests
{
    [Test] public void ShopCoinsOnly()
    {
        StringAssert.Contains("Protein shop", Shop.WhyNotBuy(500, 60, false)); StringAssert.Contains("Needs 60 coins", Shop.WhyNotBuy(30, 60, true));
        Assert.IsNull(Shop.WhyNotBuy(60, 60, true));
        Assert.IsTrue(Shop.Owns(new string[0], "shirt", "lime")); Assert.IsFalse(Shop.Owns(new string[0], "shirt", "orange")); Assert.IsTrue(Shop.Owns(new[] { "shirt:orange" }, "shirt", "orange"));
        CollectionAssert.AreEqual(new[] { "bench", "lamp" }, Shop.Unplaced(new[] { "bench", "bench", "lamp" }, new[] { "bench" }));
        Assert.AreEqual(0x8fd14f, Shop.OutfitColor("shirt", "nope"));
    }
    [Test] public void FamilyCodesQuestBoard()
    {
        var c = Family.NewCode(); Assert.AreEqual(6, c.Length); Assert.IsFalse(c.Any(ch => "0O1I".Contains(ch)));
        Assert.AreEqual("AB12CD", Family.CleanCode("ab-12 cd99"));
        var m = new[] { new Member { name = "a", week = "w", moves = 4, streak = 3 }, new Member { name = "b", week = "old", moves = 9, streak = 5 }, new Member { name = "c", week = "w", moves = 2, gentle = true } };
        Assert.AreEqual((6, 10, 60), Family.Quest(m, "w", 10));
        var b = Family.CoopBoard(m, "w"); CollectionAssert.AreEqual(new[] { "b", "a" }, b.ranked.Select(x => x.name)); Assert.AreEqual(0, b.ranked[0].moves); Assert.AreEqual("c", b.gentle.Single().name);
    }
}
