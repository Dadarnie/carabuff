using System.Collections.Generic;
using System.IO;
using System.Linq;
using Carabuff.Engine;
using NUnit.Framework;
using UnityEngine;

// Same cases as src/engine/xp.test.js (minus backup and gear, which move later).
public class XpTests
{
    [OneTimeSetUp] public void LoadLibrary() => TestLib.Load();

    static Db TheDb()
    {
        var db = new Db { profile = new Profile { createdAt = "2026-11-23T08:00:00" } };
        db.plan.week = new[] { "upper_a", null, "lower_a", null, "upper_a", null, null };
        db.checkins.AddRange(new[] { "2026-11-23", "2026-11-24", "2026-11-25" }.Select(d => new Checkin { date = d }));
        LoggedExercise Bench(float tw, float w) => new() { id = "bench_press", target = new Target { reps = 5, weight = tw }, sets = new() { new SetLog { weight = w, reps = 5 } } };
        db.sessions.Add(new Session { date = "2026-11-23", exercises = new() { Bench(60, 60) } });
        db.sessions.Add(new Session { date = "2026-11-27", exercises = new() { Bench(55, 62.5f) } });
        db.missions.Add(new Mission { date = "2026-11-25", minutes = 5 });
        return db;
    }

    [Test] public void XpFromTheLog() =>
        Assert.AreEqual(3 * Xp.Checkin + 2 * Xp.SessionXp + Xp.MissionXp + Xp.HonestRest + Xp.Pr, Xp.Total(TheDb(), "2026-11-28"));

    [Test] public void LevelsAndTitles()
    {
        CollectionAssert.AreEqual(new[] { 1, 1, 2, 3 }, new[] { 0, 99, 100, 225 }.Select(x => Xp.LevelFor(x).level).ToArray());
        Assert.AreEqual(4, Xp.LevelFor(390).level); Assert.AreEqual(4, Xp.LevelFor(375).level); Assert.AreEqual(160, Xp.LevelFor(390).toNext);
        Assert.AreEqual("Rookie", Xp.LevelFor(0).title); Assert.AreEqual("Regular", Xp.LevelFor(1000).title);
    }

    [Test] public void BadgesComeFromTheLog()
    {
        var b = Xp.Badges(TheDb(), "2026-11-28").ToDictionary(x => x.id, x => x.earned);
        Assert.AreEqual("2026-11-23", b["first_session"]); Assert.AreEqual("2026-11-27", b["first_pr"]);
        Assert.AreEqual("2026-11-25", b["first_save"]); Assert.AreEqual("2026-11-27", b["first_deload"]); Assert.IsNull(b["streak_28"]);
    }

    [Test] public void TownUnlocks()
    {
        Assert.AreEqual(11, Xp.TownFor(1, 0).list.Count);
        CollectionAssert.AreEqual(new[] { "hut", "gym" }, Xp.TownFor(1, 0).list.Where(b => b.open).Select(b => b.id).ToArray());
        Assert.AreEqual(6, Xp.TownFor(4, 7).built);
        Assert.AreEqual("shop", Xp.TownFor(3, 7).nextByLevel.id);
        Assert.AreEqual(4, Xp.TownFor(1, 0, new Dictionary<string, bool> { ["rested"] = true, ["badge"] = true }).built);
    }

    [Test] public void PlatesPerSide()
    {
        Assert.AreEqual("Just the bar", Load.PlatesText(20));
        Assert.AreEqual("20 + 2.5 per side", Load.PlatesText(65));
    }
}
