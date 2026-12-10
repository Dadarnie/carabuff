using System.Linq;
using Carabuff.Engine;
using NUnit.Framework;

// Same cases as gps.test.js and formcheck.test.js.
public class CardioFormTests
{
    static Fix F(int i, long? t = null, double acc = 5) => new() { lat = 14.5 + i * 0.001, lng = 121, t = t ?? i * 30000L, acc = acc };
    [Test] public void Metres() => Assert.Less(System.Math.Abs(Gps.Metres(F(0), F(1)) - 111.2), 1);
    [Test] public void TrackDropsGlitches()
    {
        var tr = new Track(); for (int i = 0; i <= 10; i++) Gps.Add(tr, F(i));
        Assert.IsFalse(Gps.Add(tr, F(50, 11 * 30000))); Assert.IsFalse(Gps.Add(tr, F(11, null, 80)));
        var s = Gps.Stats(tr); Assert.Less(System.Math.Abs(s.km - 1.112), 0.01); Assert.AreEqual(300, s.seconds); Assert.AreEqual(1, s.splits.Count);
        Assert.AreEqual("4:30", Gps.PaceText(s.seconds, s.km));
    }
    [Test] public void PauseDoesNotJoin()
    {
        var tr = new Track(); Gps.Add(tr, F(0)); Gps.Add(tr, F(1)); Gps.Pause(tr); Gps.Add(tr, F(5, 600000)); Gps.Add(tr, F(6, 630000));
        Assert.Less(System.Math.Abs(Gps.Stats(tr).km - 0.222), 0.01);
    }

    static P2[] Pose(float hipY, bool cave = false, float lean = 0)
    {
        var p = Enumerable.Repeat(new P2(0.5f, 0.5f), 33).ToArray(); float kx = cave ? 0.03f : 0.1f;
        p[11] = new(0.45f + lean, hipY - 0.3f); p[12] = new(0.55f + lean, hipY - 0.3f); p[23] = new(0.42f, hipY); p[24] = new(0.58f, hipY);
        p[25] = new(0.5f - kx, 0.7f); p[26] = new(0.5f + kx, 0.7f); p[27] = new(0.4f, 0.95f); p[28] = new(0.6f, 0.95f);
        float fwd = System.Math.Max(0, hipY - 0.45f) * 1.2f;
        foreach (var i in new[] { 23, 24, 11, 12 }) p[i].x -= fwd;
        return p;
    }
    [Test] public void AngleStraight() => Assert.AreEqual(180, System.Math.Round(FormRules.Angle(new P2(0, 0), new P2(0, 1), new P2(0, 2))));
    [Test] public void CountsRepsWithTips()
    {
        var s = new RepTracker(); var path = new[] { 0.4f, 0.6f, 0.66f, 0.72f, 0.65f, 0.5f, 0.4f };
        for (int i = 0; i < path.Length; i++) FormRules.Step(s, Pose(path[i]), i * 1000);
        Assert.AreEqual(1, s.reps); Assert.IsEmpty(s.lastTips);
        var p2 = new[] { 0.4f, 0.6f, 0.64f, 0.45f, 0.4f };
        for (int i = 0; i < p2.Length; i++) FormRules.Step(s, Pose(p2[i], true), 10000 + i * 200);
        Assert.AreEqual(2, s.reps);
        Assert.IsTrue(s.lastTips.Any(t => t.Contains("knees out"))); Assert.IsTrue(s.lastTips.Any(t => t.Contains("Slow"))); Assert.IsTrue(s.lastTips.Any(t => t.Contains("deeper")));
    }
}
