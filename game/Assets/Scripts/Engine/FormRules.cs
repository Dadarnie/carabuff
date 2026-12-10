using System;
using System.Collections.Generic;

// Port of src/engine/formcheck.js (F22): squat form tips from pose landmarks (MediaPipe indices, x/y 0..1, y down).
// Form tips only, not medical advice.
namespace Carabuff.Engine
{
    public struct P2 { public float x, y; public P2(float x, float y) { this.x = x; this.y = y; } }
    public record Measure(double knee, bool deep, double lean, bool cave);
    public class RepTracker { public string phase = "up"; public int reps; public long t0; public long? bottomAt; public bool deep, cave; public double lean; public List<string> tips = new(); public List<string> lastTips; public long lastDownMs; }

    public static class FormRules
    {
        static P2 Mid(P2[] p, int a, int b) => new((p[a].x + p[b].x) / 2, (p[a].y + p[b].y) / 2);

        public static double Angle(P2 a, P2 b, P2 c)
        {
            double v1 = Math.Atan2(a.y - b.y, a.x - b.x), v2 = Math.Atan2(c.y - b.y, c.x - b.x);
            double d = Math.Abs((v1 - v2) * 180 / Math.PI); return d > 180 ? 360 - d : d;
        }

        public static Measure Measure(P2[] p)
        {
            P2 sh = Mid(p, 11, 12), hip = Mid(p, 23, 24), knee = Mid(p, 25, 26), ank = Mid(p, 27, 28);
            float kneeW = Math.Abs(p[25].x - p[26].x), ankW = Math.Abs(p[27].x - p[28].x);
            return new Measure(Angle(hip, knee, ank), hip.y >= knee.y - 0.02f, Math.Abs(Math.Atan2(sh.x - hip.x, hip.y - sh.y) * 180 / Math.PI), ankW > 0.05f && kneeW < ankW * 0.75f);
        }

        // Standing (knee > 160°) → bottom (< 110°) → standing = 1 rep, with tips for that rep.
        public static Measure Step(RepTracker s, P2[] p, long t)
        {
            var m = Measure(p);
            if (s.phase == "up" && m.knee < 140) { s.phase = "down"; s.t0 = t; s.deep = false; s.lean = 0; s.cave = false; }
            if (s.phase == "down")
            {
                s.deep |= m.deep; s.lean = Math.Max(s.lean, m.lean); s.cave |= m.cave;
                if (m.knee < 110) s.bottomAt ??= t;
                if (m.knee > 160 && s.bottomAt != null)
                {
                    var tips = new List<string>();
                    if (!s.deep) tips.Add("Go a little deeper: hips to knee height.");
                    if (s.cave) tips.Add("Push your knees out over your toes.");
                    if (s.lean > 45) tips.Add("Keep your chest up.");
                    if (s.bottomAt.Value - s.t0 < 1000) tips.Add("Slow the way down: about 2 seconds.");
                    s.reps++; s.lastTips = tips; s.lastDownMs = s.bottomAt.Value - s.t0; s.tips.AddRange(tips);
                    s.phase = "up"; s.bottomAt = null;
                }
            }
            return m;
        }
    }
}
