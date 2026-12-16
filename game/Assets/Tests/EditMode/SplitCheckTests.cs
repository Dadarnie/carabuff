using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using NUnit.Framework;

// Mirrors src/engine/f25.test.js "split checker": each check flags, Fix it changes the split, Keep it hides it.
public class SplitCheckTests
{
    [OneTimeSetUp] public void Setup() => TestLib.Load();
    static readonly Dictionary<string, string> Pose = new() { ["bench_press"] = "bench", ["db_bench_neutral"] = "db_bench", ["chest_press_machine"] = "seated_press", ["push_up"] = "pushup", ["overhead_press"] = "ohp", ["dips"] = "dips" };
    static string PoseOf(string id) => Pose.TryGetValue(id, out var p) ? p : null;
    static Day D(params (string id, int sets)[] items) => new() { name = "D", type = "lift", items = items.Select(i => new DayItem { id = i.id, sets = i.sets }).ToList() };
    static Split S() => new() { id = "x", name = "x", mode = "week", order = new() { "a", "b" },
        days = new() { ["a"] = D(("bench_press", 10), ("db_bench_neutral", 10), ("chest_press_machine", 8), ("push_up", 3)), ["b"] = D(("bench_press", 6), ("overhead_press", 3)) },
        week = new[] { "a", "b", null, null, null, null, null } };

    static string Key(Split s) => string.Join("|", s.week.Select(w => w ?? "-")) + "#" + string.Join(";", s.days.OrderBy(d => d.Key).Select(d => d.Key + ":" + string.Join(",", d.Value.items.Select(i => i.id + "x" + i.sets))));
    [Test] public void EachCheckFlagsAndFixes()
    {
        var s = S(); var f = SplitCheck.Check(s, poseOf: PoseOf); var ids = f.Select(x => x.id).ToList();
        foreach (var want in new[] { "long-a", "overlap-0-chest", "vol-low-legs", "vol-high-chest", "balance-push-pull", "redundant-a-horizontal press" }) Assert.Contains(want, ids);
        foreach (var x in f.Where(y => y.fix != null)) Assert.AreNotEqual(Key(s), Key(x.fix(s)), x.id);
        Assert.Greater(MySplits.Volume(f.First(x => x.id == "vol-low-legs").fix(s))["legs"], 0);
        Assert.IsFalse(SplitCheck.Check(s, kept: new Dictionary<string, bool> { ["long-a"] = true }, poseOf: PoseOf).Any(x => x.id == "long-a"));
    }
    [Test] public void JointLoadHasASwap()
    {
        var s = S(); s.days["a"] = D(("bench_press", 3), ("dips", 3), ("overhead_press", 3));
        Assert.IsTrue(SplitCheck.Check(s, poseOf: PoseOf).Any(x => x.id == "joint-a-shoulder" && x.fix != null));
    }
    [Test] public void ScreenerJointIsStricter()
    {
        var s = S(); s.days["a"] = D(("bench_press", 3), ("overhead_press", 3));
        Assert.IsFalse(SplitCheck.Check(s, poseOf: PoseOf).Any(x => x.id == "joint-a-shoulder"));
        var p = new Profile(); p.screener["joint"] = true;
        Assert.IsTrue(SplitCheck.Check(s, p, poseOf: PoseOf).Any(x => x.id == "joint-a-shoulder"));
    }
    [Test] public void GentleWantsBalance()
    {
        var s = S(); s.days = new() { ["a"] = D(("chair_sit_to_stand", 2)), ["b"] = D(("wall_push_up", 2)) };
        Assert.IsTrue(SplitCheck.Check(s, new Profile { gentleMode = true }).Any(x => x.id == "gentle-balance"));
    }
}
