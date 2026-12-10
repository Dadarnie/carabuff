using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using NUnit.Framework;

// Same cases as src/engine/streak.test.js. Mon 2026-11-23 start; plan trains Mon, Wed, Fri.
public class StreakTests
{
    static Db Base()
    {
        var db = new Db { profile = new Profile { createdAt = "2026-11-23T08:00:00" } };
        db.plan.week = new[] { "upper_a", null, "lower_a", null, "upper_a", null, null };
        return db;
    }
    static Session S(string date) => new() { date = date, minutes = 45 };
    static string[] Statuses(StreakInfo r) => r.days.Select(d => d.status).ToArray();

    [Test] public void TrainingMissionsAndPlannedRestAllCount()
    {
        var db = Base(); db.sessions.AddRange(new[] { S("2026-11-23"), S("2026-11-27") }); db.missions.Add(new Mission { date = "2026-11-25", minutes = 5 });
        var r = Streak.Of(db, "2026-11-28");
        Assert.AreEqual(6, r.current);
        CollectionAssert.AreEqual(new[] { "train", "rest", "mission", "rest", "train", "rest" }, Statuses(r));
    }

    [Test] public void OneMissedDayAWeekIsCoveredByTheToken()
    {
        var db = Base(); db.sessions.AddRange(new[] { S("2026-11-23"), S("2026-11-27") });
        var r = Streak.Of(db, "2026-11-28");
        Assert.AreEqual("token", r.days[2].status); Assert.AreEqual(6, r.current); Assert.IsFalse(r.tokenLeft);
    }

    [Test] public void ASecondMissedDayBreaksTheStreak()
    {
        var db = Base(); db.sessions.Add(S("2026-11-23"));
        var r = Streak.Of(db, "2026-11-29");
        Assert.AreEqual("missed", r.days[4].status); Assert.AreEqual(2, r.current); Assert.AreEqual(4, r.best);
    }

    [Test] public void ANewWeekGetsANewToken()
    {
        var db = Base(); db.sessions.AddRange(new[] { S("2026-11-23"), S("2026-11-27") });
        var r = Streak.Of(db, "2026-12-02");
        Assert.AreEqual("token", r.days.First(d => d.date == "2026-11-30").status); Assert.IsFalse(r.tokenLeft);
    }

    [Test] public void TodayDoesNotBreakTheStreak()
    {
        var db = Base(); db.sessions.Add(S("2026-11-23"));
        var r = Streak.Of(db, "2026-11-25");
        Assert.AreEqual("today", r.days.Last().status); Assert.AreEqual(2, r.current);
    }

    [Test] public void SkippingTodayUsesTheTokenThenBreaks()
    {
        var db = Base(); db.sessions.Add(S("2026-11-23")); db.skips.Add(new DateEntry { date = "2026-11-25" });
        Assert.AreEqual("token", Streak.Of(db, "2026-11-25").days.Last().status);
        var db2 = Base(); db2.sessions.Add(S("2026-11-23")); db2.skips.AddRange(new[] { new DateEntry { date = "2026-11-25" }, new DateEntry { date = "2026-11-27" } });
        var r = Streak.Of(db2, "2026-11-27");
        Assert.AreEqual("missed", r.days.Last().status); Assert.AreEqual(0, r.current);
    }

    [Test] public void SharpPainRestAndRestSwitchCount()
    {
        var db = Base();
        db.checkins.Add(new Checkin { date = "2026-11-23", pain = new() { { "knee", "sharp" } } });
        db.overrides["2026-11-23"] = new Dictionary<int, string> { { 2, "rest" } };
        var r = Streak.Of(db, "2026-11-26");
        CollectionAssert.AreEqual(new[] { "rest", "rest", "rest", "rest" }, Statuses(r).Take(4).ToArray());
    }

    [Test] public void DaysBeforeSignUpAreIgnored()
    {
        var db = Base(); db.profile.createdAt = "2026-11-25T20:00:00";
        Assert.AreEqual(1, Streak.DayStatuses(db, "2026-11-25").Count);
    }

    [Test] public void CheckinStreakCountsBackFromTodayOrYesterday()
    {
        var c = new[] { "2026-11-23", "2026-11-24", "2026-11-25" }.Select(d => new Checkin { date = d }).ToList();
        Assert.AreEqual(3, Streak.CheckinStreak(c, "2026-11-25"));
        Assert.AreEqual(3, Streak.CheckinStreak(c, "2026-11-26"));
        Assert.AreEqual(0, Streak.CheckinStreak(c, "2026-11-27"));
    }

    [Test] public void RingsComeFromTheLog()
    {
        var db = Base(); db.sessions.Add(S("2026-11-23")); db.missions.Add(new Mission { date = "2026-11-24", minutes = 5 }); db.checkins.Add(new Checkin { date = "2026-11-24" });
        var a = Streak.Rings(db, "2026-11-23");
        Assert.AreEqual(1, a.moveP); Assert.AreEqual(1, a.trainP); Assert.AreEqual(0, a.checkP);
        var b = Streak.Rings(db, "2026-11-24");
        Assert.AreEqual(5, b.move); Assert.AreEqual(0.5, b.trainP); Assert.AreEqual(1, b.checkP);
    }

    [Test] public void MilestonesTriggerOnce()
    {
        Assert.IsEmpty(Streak.NewMilestones(6));
        CollectionAssert.AreEqual(new[] { 7, 30 }, Streak.NewMilestones(31).Select(m => m.day).ToArray());
        CollectionAssert.AreEqual(new[] { 30 }, Streak.NewMilestones(31, new[] { "m7" }).Select(m => m.day).ToArray());
    }
}
