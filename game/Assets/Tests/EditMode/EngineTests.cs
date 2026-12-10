using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using NUnit.Framework;

// Same cases as src/engine/engine.test.js, session.test.js, ladder basics and plan.test.js.
public class EngineTests
{
    [OneTimeSetUp] public void Setup() => TestLib.Load();
    static Day Upper => Splits.Days["upper_a"]; static Day Lower => Splits.Days["lower_a"];
    static string[] Ids(AdaptedWorkout w) => w.exercises.Select(e => e.id).ToArray();
    static Checkin Pain(string joint, string level) => new() { pain = new() { { joint, level } } };

    // ---- adapt (F4) ----
    [Test] public void NoPainPlanUnchanged()
    {
        var w = Adapt.Workout(Lower, new Checkin { mood = 4, energy = "okay" });
        CollectionAssert.AreEqual(Lower.items.Select(i => i.id).ToArray(), Ids(w));
        CollectionAssert.AreEqual(Lower.items.Select(i => i.sets).ToArray(), w.exercises.Select(e => e.sets).ToArray());
        Assert.IsFalse(w.optionalExtraSet);
    }
    [Test] public void SharpPainRests() { var w = Adapt.Workout(Lower, Pain("knee", "sharp")); Assert.IsTrue(w.rest); StringAssert.Contains("doctor", w.notes[0]); }
    [Test] public void MildKneeSwaps()
    {
        var w = Adapt.Workout(Lower, Pain("knee", "mild"));
        Assert.IsFalse(Ids(w).Contains("back_squat") || Ids(w).Contains("leg_press")); Assert.Contains("glute_bridge", Ids(w));
        Assert.AreEqual("Back squat swapped for Glute bridge (knee)", w.exercises[0].why);
        Assert.AreEqual(Ids(w).Length, Ids(w).Distinct().Count());
    }
    [Test] public void SwapsNeverRepeat()
    {
        foreach (var j in new[] { "knee", "back", "shoulder", "wrist" }) foreach (var d in new[] { Upper, Lower })
        { var w = Adapt.Workout(d, Pain(j, "mild")); Assert.AreEqual(Ids(w).Length, Ids(w).Distinct().Count(), $"{j} on {d.name}"); }
    }
    [Test] public void MildBack() { var w = Adapt.Workout(Upper, Pain("back", "mild")); Assert.Contains("chest_supported_row", Ids(w)); Assert.IsFalse(Ids(w).Contains("barbell_row") || Ids(w).Contains("overhead_press")); }
    [Test] public void MildShoulder() { var w = Adapt.Workout(Upper, Pain("shoulder", "mild")); Assert.Contains("landmine_press", Ids(w)); Assert.IsFalse(Ids(w).Contains("bench_press")); }
    [Test] public void MildWrist() => Assert.AreEqual("chest_press_machine", Adapt.Workout(Upper, Pain("wrist", "mild")).exercises[0].id);
    [Test] public void LowEnergyFewerSets()
    {
        foreach (var c in new[] { new Checkin { energy = "low" }, new Checkin { mood = 2, energy = "okay" } })
        {
            var w = Adapt.Workout(Lower, c);
            CollectionAssert.AreEqual(Lower.items.Select(i => System.Math.Max(1, (int)Js.Round(i.sets * 0.7))).ToArray(), w.exercises.Select(e => e.sets).ToArray());
        }
    }
    [Test] public void HighEnergyExtraSet() => Assert.IsTrue(Adapt.Workout(Lower, new Checkin { energy = "high" }).optionalExtraSet);
    [Test] public void GentleMode()
    {
        var w = Adapt.Workout(Upper, profile: new Profile { gentleMode = true });
        Assert.IsTrue(w.exercises.All(e => Library.Get(e.id).level == "gentle"));
        Assert.Contains("band_chest_press", Ids(w)); Assert.Contains("band_row", Ids(w));
        Assert.AreEqual(135, w.exercises.First(e => e.id == "band_row").restSec);
    }
    [Test] public void QuietMode() { var w = Adapt.Workout(Upper, profile: new Profile { quietMode = true }); Assert.AreEqual("chest_press_machine", w.exercises[0].id); StringAssert.Contains("quiet mode", w.exercises[0].why); }
    [Test] public void HomeSwaps() => Assert.IsTrue(Adapt.Workout(Lower, place: "home").exercises.All(e => Library.Get(e.id).place.Contains("home")));

    // ---- coach ----
    static LoggedExercise Log(float weight, int reps, params int[] done) => new() { id = "x", target = new Target { reps = reps, weight = weight }, sets = done.Select(r => new SetLog { reps = r, weight = weight }).ToList() };
    static Exercise Bench => Library.Get("bench_press"); static Exercise Curl => Library.Get("db_curl");
    [Test] public void FirstTimeNoWeight() => Assert.IsNull(Coach.NextTarget(Bench, new List<LoggedExercise>()).weight);
    [Test] public void LinearAddsWeight() { var t = Coach.NextTarget(Bench, new[] { Log(40, 5, 5, 5, 5) }); Assert.AreEqual(42.5, t.weight); StringAssert.Contains("Last time 3×5 at 40 kg", t.why); }
    [Test] public void MissedRepsNeverAddLoad() => Assert.AreEqual(40, Coach.NextTarget(Bench, new[] { Log(40, 5, 5, 5, 4) }).weight);
    [Test] public void TwoStallsDeload() { var t = Coach.NextTarget(Bench, new[] { Log(60, 5, 5, 4, 4), Log(60, 5, 5, 5, 3) }); Assert.AreEqual(55, t.weight); StringAssert.Contains("deload", t.why); }
    [Test] public void DoubleProgression()
    {
        var a = Coach.NextTarget(Curl, new[] { Log(10, 10, 10, 10) }); Assert.AreEqual(11, a.reps); Assert.AreEqual(10, a.weight);
        var top = Coach.NextTarget(Curl, new[] { Log(10, 15, 15, 15) }); Assert.AreEqual(10, top.reps); Assert.AreEqual(11, top.weight);
    }
    [Test] public void LowerWeight() => Assert.AreEqual(37.5, Coach.NextTarget(Bench, new[] { Log(40, 5, 5, 5, 5) }, lowerWeight: true).weight);
    [Test] public void WeeklySecondaryHalf()
    {
        var week = new[] { new Session { date = "2026-11-23", exercises = { new LoggedExercise { id = "barbell_row", sets = { new(), new(), new() } }, new LoggedExercise { id = "lat_pulldown", sets = { new(), new(), new() } } } } };
        var r = Coach.WeeklySets(week).ToDictionary(x => x.muscle);
        Assert.AreEqual(6, r["back"].sets); Assert.AreEqual(3, r["arms"].sets); Assert.AreEqual("Back: 6 sets this week, aim for 10+.", r["back"].message);
    }
    [Test] public void UntrainedHint()
    {
        var s = new[] { new Session { date = "2026-11-17", exercises = { new LoggedExercise { id = "barbell_row", sets = { new() } } } }, new Session { date = "2026-11-24", exercises = { new LoggedExercise { id = "back_squat", sets = { new() } } } } };
        var r = Coach.UntrainedMuscles(s, "2026-11-25", new[] { "back", "legs", "chest" });
        CollectionAssert.AreEqual(new[] { "back", "chest" }, r.Select(x => x.muscle).ToArray()); Assert.AreEqual("Your back hasn't had work in 8 days.", r[0].message);
    }
    [Test] public void PlateMath()
    {
        CollectionAssert.AreEqual(new[] { 20.0 }, Coach.PlateMath(60).perSide); CollectionAssert.AreEqual(new[] { 25, 15, 1.25 }, Coach.PlateMath(102.5).perSide);
        Assert.AreEqual(1, Coach.PlateMath(21).leftover);
    }

    // ---- session (F5) ----
    static List<Session> Past => new()
    {
        new() { date = "2026-11-20", exercises = { new LoggedExercise { id = "bench_press", target = new Target { reps = 5, weight = 60 }, sets = { new SetLog { reps = 5, weight = 60 }, new SetLog { reps = 5, weight = 60 }, new SetLog { reps = 5, weight = 60 } } } } },
        new() { date = "2026-11-17", exercises = { new LoggedExercise { id = "bench_press", target = new Target { reps = 5, weight = 57.5f }, sets = { new SetLog { reps = 5, weight = 57.5f } } } } },
    };
    [Test] public void PrefillNewest() { var p = SessionRules.For("bench_press", 3, Past); Assert.AreEqual(5, p.targetReps); Assert.AreEqual(62.5, p.targetWeight); Assert.AreEqual(3, p.sets.Count); Assert.AreEqual("5, 5, 5 at 60 kg", p.last); }
    [Test] public void PrefillFirstTime() { var p = SessionRules.For("back_squat", 3, new List<Session>()); Assert.AreEqual(20, p.targetWeight); Assert.IsNull(p.last); Assert.AreEqual(0, SessionRules.For("push_up", 3, new List<Session>()).targetWeight); }
    [Test] public void RampSets()
    {
        CollectionAssert.AreEqual(new[] { 50.0, 70, 85 }, SessionRules.RampSets(100).Select(s => s.weight)); CollectionAssert.AreEqual(new[] { 8, 5, 3 }, SessionRules.RampSets(100).Select(s => s.reps));
        CollectionAssert.AreEqual(new[] { 32.5, 45, 52.5 }, SessionRules.RampSets(62.5).Select(s => s.weight)); Assert.IsEmpty(SessionRules.RampSets(30));
    }
    [Test] public void PRs()
    {
        Assert.IsFalse(SessionRules.IsPR("bench_press", new SetLog { weight = 60, reps = 5 }, Past)); Assert.IsTrue(SessionRules.IsPR("bench_press", new SetLog { weight = 62.5f, reps = 5 }, Past));
        Assert.IsTrue(SessionRules.IsPR("bench_press", new SetLog { weight = 60, reps = 6 }, Past)); Assert.IsFalse(SessionRules.IsPR("back_squat", new SetLog { weight = 60, reps = 5 }, Past));
    }
    [Test] public void MidSessionSwap()
    {
        var o = SessionRules.SwapOptions("bench_press", sore: new[] { "wrist" }, exclude: new[] { "db_bench_neutral" });
        Assert.AreEqual("chest_press_machine", o[0].id); Assert.IsTrue(o.All(e => e.muscle == "chest" && !e.stresses.Contains("wrist") && e.id != "db_bench_neutral"));
    }

    // ---- ladders and plan (F23, F2) ----
    [Test] public void LadderNoSessions() { var r = Ladder.Step(new LadderDef("cali_push", "Push", new[] { "incline_push_up", "push_up", "diamond_push_up" }), new List<Session>()); Assert.AreEqual("incline_push_up", r.exerciseId); Assert.AreEqual(2, r.toGo); }
    [Test] public void GymSplitsHitWeeklyVolume()
    {
        foreach (var days in new[] { 3, 4, 5, 6 })
        {
            var plan = PlanBuilder.Build(new Profile { days = days, styles = { "gym" } });
            var sessions = plan.week.Where(k => k != null).Select(k => new Session { exercises = PlanBuilder.DayFor(k).items.Select(i => new LoggedExercise { id = i.id, sets = Enumerable.Range(0, i.sets).Select(_ => new SetLog()).ToList() }).ToList() });
            var sets = Coach.WeeklySets(sessions).ToDictionary(x => x.muscle, x => x.sets);
            foreach (var m in new[] { "legs", "back", "chest", "shoulders" }) Assert.IsTrue(sets[m] >= 9 && sets[m] <= 24, $"{days} days, {m}: {sets[m]}");
        }
    }
    [Test] public void PlanDaysNamedTimed()
    {
        foreach (var days in new[] { 2, 3, 4, 5, 6 })
        {
            var p = PlanBuilder.Build(new Profile { days = days, styles = { "gym" } });
            Assert.AreEqual(days, p.week.Count(k => k != null));
            foreach (var k in p.week.Where(k => k != null)) { var d = PlanBuilder.DayFor(k); Assert.IsTrue(d.title != null && d.items.Count >= 5, k); var m = PlanBuilder.Minutes(d); Assert.IsTrue(m >= 30 && m <= 75, $"{k}: {m} min"); }
        }
    }
    [Test] public void GentleHomeCali()
    {
        Assert.AreEqual("gentle", PlanBuilder.Build(new Profile { days = 4, styles = { "gym" }, gentleMode = true }).style);
        Assert.AreEqual(3, PlanBuilder.Build(new Profile { days = 5, styles = { "home" } }).week.Count(k => k != null));
        Assert.AreEqual("chair_sit_to_stand", PlanBuilder.DayFor("home").items[0].id);
        Assert.AreEqual("cali", PlanBuilder.Build(new Profile { days = 4, styles = { "home", "cali" } }).style);
    }
}
