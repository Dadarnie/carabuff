using System;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using UnityEngine;
using UnityEngine.UIElements;

// 2D Kara exercise demo (port of the PWA's Demo.jsx Figure / MiniDemo; owner 2026-12-11: "we're 2D", the 3D demo is retired).
// Poses come from scripts/export-unity-demos.mjs (the JS rig solves them; 21 frames per move), drawn here with Painter2D
// on the same 220 x 220 stage: side view, main muscle red, helpers pale red, far limbs lighter, props behind or in front.
public class Kara2D : VisualElement
{
    // ---- data ----
    class Pat { public string key, props; public float[][] frames; }
    class Hl { public string part, kind; }
    class Ex { public string id, pattern; public List<Hl> hl; }
    class File { public string[] joints; public List<Pat> patterns; public List<Ex> exercises; }
    class Prop { public string type, at; public float x, y, w, angle; public float[] from; }
    static File data;
    static File Data => data ??= JsonConvert.DeserializeObject<File>(Resources.Load<TextAsset>("Data/demos2d").text);
    // Own exercises (F9) borrow the demo of the move they're "like".
    static Ex Find(string id) => id == null ? null : Data.exercises.FirstOrDefault(e => e.id == id) ?? (Carabuff.Engine.Library.Get(id)?.demoOf is string d ? Data.exercises.FirstOrDefault(e => e.id == d) : null);
    public static string PatternOf(string exerciseId) => Find(exerciseId)?.pattern;
    public static bool Has(string exerciseId) => Find(exerciseId) != null;

    readonly Pat pat; readonly Dictionary<string, string> hl = new(); readonly List<Prop> props;
    public float t;                 // 0 = start pose, 1 = end pose
    public bool guide;              // the dashed arrow for the joint that moves most (full demo)
    public bool floor = true;       // off for Kara standing in the gym room
    public string mood;             // F8 face: determined, cheering, resting, sad (ui.jsx Kara); null = calm demo face
    public Kara2D(string exerciseId, float size, string pattern = null)
    {
        var ex = Find(exerciseId);
        var key = pattern ?? ex?.pattern;
        pat = Data.patterns.FirstOrDefault(p => p.key == key);
        if (ex != null) foreach (var h in ex.hl) hl[h.part] = h.kind;
        props = pat == null ? new List<Prop>() : JsonConvert.DeserializeObject<List<Prop>>(pat.props);
        style.width = style.height = size; style.flexShrink = 0;
        generateVisualContent += Draw;
    }
    public bool Valid => pat != null;
    public bool HasHelpers => hl.Values.Contains("helper");

    // Loop the move like MiniDemo: 3 s, eased back and forth.
    public Kara2D Loop(bool still = false)
    {
        if (still || pat == null) { t = 0.5f; return this; }
        float t0 = Time.realtimeSinceStartup;
        schedule.Execute(() => { float p = (Time.realtimeSinceStartup - t0) % 3f / 3f; t = 0.5f - Mathf.Cos(p * 2 * Mathf.PI) / 2; MarkDirtyRepaint(); }).Every(33);
        return this;
    }

    // ---- pose ----
    Vector2[] Joints(float tt)
    {
        var fr = pat.frames; float f = Mathf.Clamp01(tt) * (fr.Length - 1); int i = Mathf.Min((int)f, fr.Length - 2); float k = f - i;
        var j = new Vector2[11];
        for (int n = 0; n < 11; n++) j[n] = Vector2.Lerp(new Vector2(fr[i][2 * n], fr[i][2 * n + 1]), new Vector2(fr[i + 1][2 * n], fr[i + 1][2 * n + 1]), k);
        return j;
    }
    const int HIP = 0, SH = 1, HEAD = 2, EL = 3, HAND = 4, EL2 = 5, HAND2 = 6, KN = 7, FOOT = 8, KN2 = 9, FOOT2 = 10;
    const float GROUND = 185;
    static Color H(int rgb) => Ui.Hex(rgb);
    static readonly Color Main = H(0xE5372B), Helper = H(0xF4A39B), Near = H(0x3A3D43), Far = H(0x6A6E75), MainFar = H(0xEF8A82), HelperFar = H(0xF9D3CF),
        PropC = H(0x9AA39A), Dark = H(0x2B2E33), Lime = H(0xC8FF00), Wood = H(0xB5833A), Shorts = H(0x0F5C45), Floor = H(0xD9E8C8), Muscle = H(0x6A707A);

    Painter2D pa; float sc;
    Vector2 P(Vector2 v) => new(v.x * sc, (v.y + 20) * sc); // viewBox 0 -20 220 220
    void Line(Vector2 a, Vector2 b, float w, Color c) { pa.strokeColor = c; pa.lineWidth = w * sc; pa.lineCap = LineCap.Round; pa.BeginPath(); pa.MoveTo(P(a)); pa.LineTo(P(b)); pa.Stroke(); }
    void Poly(IList<Vector2> pts, Color fill, Color? stroke = null, float sw = 1)
    {
        pa.fillColor = fill; pa.BeginPath(); pa.MoveTo(P(pts[0])); for (int i = 1; i < pts.Count; i++) pa.LineTo(P(pts[i])); pa.ClosePath(); pa.Fill();
        if (stroke is Color s) { pa.strokeColor = s; pa.lineWidth = sw * sc; pa.Stroke(); }
    }
    static Vector2 Rot(Vector2 p, Vector2 pivot, float deg) { float a = deg * Mathf.Deg2Rad, c = Mathf.Cos(a), s = Mathf.Sin(a); var d = p - pivot; return pivot + new Vector2(d.x * c - d.y * s, d.x * s + d.y * c); }
    void Ellipse(Vector2 c, float rx, float ry, float deg, Color fill, Color? stroke = null)
    {
        var pts = new List<Vector2>(28); for (int i = 0; i < 28; i++) { float a = i * Mathf.PI * 2 / 28; pts.Add(Rot(c + new Vector2(Mathf.Cos(a) * rx, Mathf.Sin(a) * ry), c, deg)); }
        Poly(pts, fill, stroke);
    }
    void Circle(Vector2 c, float r, Color fill) => Ellipse(c, r, r, 0, fill);
    void Rect(float x, float y, float w, float h, float r, Color fill, float deg = 0, Vector2? pivot = null)
    {
        r = Mathf.Min(r, w / 2, h / 2); var pts = new List<Vector2>();
        void Corner(float cx, float cy, float a0) { for (int i = 0; i <= 4; i++) { float a = (a0 + i * 22.5f) * Mathf.Deg2Rad; pts.Add(new Vector2(cx + Mathf.Cos(a) * r, cy + Mathf.Sin(a) * r)); } }
        Corner(x + w - r, y + r, -90); Corner(x + w - r, y + h - r, 0); Corner(x + r, y + h - r, 90); Corner(x + r, y + r, 180);
        if (deg != 0) { var pv = pivot ?? new Vector2(x, y); for (int i = 0; i < pts.Count; i++) pts[i] = Rot(pts[i], pv, deg); }
        Poly(pts, fill);
    }
    void Curve(Vector2 a, Vector2 c1, Vector2 c2, Vector2 b, float w, Color col) { pa.strokeColor = col; pa.lineWidth = w * sc; pa.lineCap = LineCap.Round; pa.BeginPath(); pa.MoveTo(P(a)); pa.BezierCurveTo(P(c1), P(c2), P(b)); pa.Stroke(); }
    void Quad(Vector2 a, Vector2 c, Vector2 b, float w, Color col) { pa.strokeColor = col; pa.lineWidth = w * sc; pa.lineCap = LineCap.Round; pa.BeginPath(); pa.MoveTo(P(a)); pa.QuadraticCurveTo(P(c), P(b)); pa.Stroke(); }

    // ---- draw ----
    void Draw(MeshGenerationContext ctx)
    {
        if (pat == null) return;
        pa = ctx.painter2D; sc = contentRect.width / 220f;
        var j = Joints(t);
        if (floor) Rect(-20, GROUND, 260, 40, 0, Floor);
        bool Behind(Prop p) => p.at == null || p.type is "band" or "cable" or "landmine" or "backpack";
        foreach (var p in props.Where(Behind)) DrawProp(p, j);
        if (guide) Arrow();
        Body(j);
        foreach (var p in props.Where(p => !Behind(p))) DrawProp(p, j);
    }

    Color C(string part, bool near = true) => hl.TryGetValue(part, out var k) ? (k == "main" ? (near ? Main : MainFar) : (near ? Helper : HelperFar)) : near ? Near : Far;
    Color M(string part) => hl.TryGetValue(part, out var k) ? (k == "main" ? Main : Helper) : Muscle;

    void Body(Vector2[] j)
    {
        Vector2 toe(Vector2 f) => new(f.x + 10, f.y);
        var u = (j[HEAD] - j[SH]) / 16f; var front = new Vector2(-u.y, u.x);
        Vector2 f(Vector2 p) => new(p.x - 11, p.y - 3); // far side: a little back and up (slight 3/4 view)
        var stroke = new Color(0.17f, 0.18f, 0.2f, 0.35f);
        void Mus(Vector2 a, Vector2 b, float tt, float len, float w, float side, Color fill)
        {
            var d = b - a; float L = Mathf.Max(d.magnitude, 1); var c = a + d * tt + front * side;
            Ellipse(c, L * len / 2, w / 2, Mathf.Atan2(d.y, d.x) * Mathf.Rad2Deg, fill, stroke);
        }
        Line(f(j[SH]), f(j[EL2]), 12, C("upperArm", false)); Line(f(j[EL2]), f(j[HAND2]), 10, C("forearm", false));
        Circle(f(j[HAND2]), 5, hl.TryGetValue("forearm", out var fk) ? (fk == "main" ? MainFar : HelperFar) : Far);
        Line(f(j[HIP]), f(j[KN2]), 15, C("thigh", false)); Line(f(j[KN2]), f(j[FOOT2]), 13, C("shin", false)); Line(f(j[FOOT2]), toe(f(j[FOOT2])), 9, Dark);
        // tail
        var bk = -front; var t0 = j[HIP] + bk * 9;
        Quad(t0, t0 + bk * 14 - u * 4, t0 + bk * 10 - u * 18, 3, Near);
        Ellipse(t0 + bk * 10 - u * 20, 3.5f, 5, 0, Dark);
        Line(j[HIP], j[SH], 32, C("torso"));
        Line(j[HIP], j[HIP] + u * 9, 34, Shorts);
        Line(j[HIP] + u * 9 - front * 15, j[HIP] + u * 9 + front * 15, 3, Lime);
        var mt = M("torso");
        Mus(j[HIP], j[SH], .82f, .42f, 22, -9, mt); Mus(j[HIP], j[SH], .78f, .34f, 16, 10, mt);
        foreach (var tt in new[] { .36f, .5f, .63f }) Mus(j[HIP], j[SH], tt, .12f, 7, 9, mt);
        Mus(j[HIP], j[SH], .98f, .2f, 10, -8, mt);
        Head(j[HEAD], u);
        Line(j[HIP], j[KN], 19, C("thigh")); Line(j[KN], j[FOOT], 15, C("shin")); Line(j[FOOT], toe(j[FOOT]), 9, Dark);
        Line(j[SH], j[EL], 17, C("upperArm")); Line(j[EL], j[HAND], 13, C("forearm"));
        Mus(j[HIP], j[KN], .45f, .8f, 15, 5, M("thigh")); Mus(j[HIP], j[KN], .5f, .6f, 10, -6, M("thigh"));
        Mus(j[KN], j[FOOT], .3f, .5f, 10, -5, M("shin"));
        Mus(j[SH], j[EL], .5f, .7f, 11, 4, M("upperArm")); Mus(j[SH], j[EL], .45f, .6f, 9, -4, M("upperArm"));
        Circle(j[SH], 11, M("upperArm"));
        Mus(j[EL], j[HAND], .3f, .55f, 11, 0, M("forearm"));
        Circle(j[HAND], 5.5f, hl.TryGetValue("forearm", out var hk) ? (hk == "main" ? Main : Helper) : Dark);
    }

    // Kara's carabao head, drawn facing +x with up = -y, then turned to match the neck.
    void Head(Vector2 at, Vector2 u)
    {
        float deg = Mathf.Atan2(u.y, u.x) * Mathf.Rad2Deg + 90;
        Vector2 T(float x, float y) => at + Rot(new Vector2(x, y), Vector2.zero, deg);
        Curve(T(0, -10), T(-6, -22), T(-26, -24), T(-30, -12), 5, H(0xD9CCB2));
        Ellipse(T(-9, -3), 6, 3, deg - 25, H(0x3A3E45));
        Ellipse(T(0, 0), 13.5f, 12, deg, Near);
        Ellipse(T(10, 5), 8.5f, 7, deg, H(0x8E949C));
        Curve(T(-5, -8), T(-20, -16), T(-36, -8), T(-32, 6), 6.5f, H(0xF1E4CC));
        Circle(T(14, 3.5f), 1.5f, Dark);
        // mouth, eye and brow follow the mood (ui.jsx Kara: resting = closed eyes, determined/sad = slanted brows, cheering = big smile)
        if (mood == "cheering" || mood == "happy") Quad(T(7, 8.5f), T(11, 13.5f), T(15, 8.5f), 1.8f, Dark);
        else if (mood == "sad") Quad(T(8, 10), T(11, 7.5f), T(14, 10), 1.4f, Dark);
        else Quad(T(8, 9), T(11, 11), T(14, 9), 1.4f, Dark);
        if (mood == "resting") Quad(T(0, -3), T(3.5f, -0.5f), T(7, -3), 1.6f, Dark);
        else { Circle(T(3, -3), 3.4f, Color.white); Circle(T(4.2f, -3), 1.8f, Dark); Circle(T(4.8f, -3.6f), .6f, Color.white); }
        if (mood == "determined") Line(T(-1, -9.5f), T(6, -7), 1.8f, Dark);
        else if (mood == "sad") Line(T(-1, -7), T(6, -9.5f), 1.6f, Dark);
        else if (mood == "cheering" || mood == "happy") Quad(T(-1, -7.5f), T(2.5f, -10.5f), T(6, -8), 1.6f, Dark);
        else Line(T(-1, -7.5f), T(6, -8), 1.6f, Dark);
        Quad(T(-12, -5), T(0, -14), T(11, -7), 4, Lime);
    }

    void DrawProp(Prop p, Vector2[] j)
    {
        Vector2 at = p.at switch { "hand" => j[HAND], "shoulder" => j[SH], "hip" => j[HIP], "foot" => j[FOOT], _ => Vector2.zero };
        Vector2 from = p.from != null ? new Vector2(p.from[0], p.from[1]) : Vector2.zero;
        switch (p.type)
        {
            case "bar": Rect(at.x - 3, at.y - 3, 6, 6, 2, Dark); Ring(at, 11, 5, Dark); break;
            case "dumbbell": Rect(at.x - 9, at.y - 5, 18, 10, 4, Dark); break;
            case "handle": Circle(at, 5, Dark); break;
            case "plate": Rect(at.x + 2, at.y - 22, 8, 44, 3, PropC, -30, at); break;
            case "backpack": Rect(at.x - 22, at.y + 2, 16, 26, 5, H(0xE0663A)); break;
            case "bench": Rect(p.x, p.y, p.w, 8, 4, PropC); Rect(p.x + 8, p.y + 8, 6, GROUND - p.y - 8, 0, PropC); Rect(p.x + p.w - 14, p.y + 8, 6, GROUND - p.y - 8, 0, PropC); break;
            case "incline": Rect(p.x - 20, p.y - 4, 74, 8, 4, PropC, -40, new Vector2(p.x - 20, p.y)); Rect(p.x - 23, p.y, 6, GROUND - p.y, 0, PropC); break;
            case "seat": Rect(p.x, p.y, p.w, 8, 4, PropC, p.angle, new Vector2(p.x + p.w, p.y)); Rect(p.x + p.w - 10, p.y, 6, GROUND - p.y, 0, PropC); break;
            case "chair": Rect(p.x, p.y, 40, 7, 3, Wood); Rect(p.x, p.y - 40, 6, 40, 0, Wood); Rect(p.x + 2, p.y + 7, 5, GROUND - p.y - 7, 0, Wood); Rect(p.x + 33, p.y + 7, 5, GROUND - p.y - 7, 0, Wood); break;
            case "table": Rect(p.x, p.y, p.w, 7, 3, Wood); Rect(p.x + p.w - 10, p.y + 7, 6, GROUND - p.y - 7, 0, Wood); break;
            case "step": Rect(p.x, p.y - 8, p.w, 8, 2, PropC); break;
            case "wall": Rect(p.x, 0, 10, GROUND, 0, Floor); break;
            case "door": Rect(p.x, 10, 12, GROUND - 10, 0, H(0xD9C2A0)); Circle(new Vector2(p.x + 4, 100), 3, H(0x7A5A2A)); break;
            case "pullbar": Line(new Vector2(60, p.y), new Vector2(170, p.y), 5, Dark); Line(new Vector2(60, p.y), new Vector2(60, 0), 4, PropC); Line(new Vector2(170, p.y), new Vector2(170, 0), 4, PropC); break;
            case "dipbars": Line(new Vector2(96, p.y), new Vector2(140, p.y), 6, Dark); Line(new Vector2(136, p.y), new Vector2(136, GROUND), 4, PropC); break;
            case "blocks": Rect(p.x - 10, p.y, 20, GROUND - p.y, 2, PropC); break;
            case "band": Circle(from, 4, Dark); Line(from, at, 4, H(0xE0663A)); break;
            case "cable": Rect(from.x, 0, 12, GROUND, 3, PropC); Circle(from, 4, Dark); Line(from, at, 2, Dark); break;
            case "landmine": Line(from, at, 5, Dark); break;
        }
    }
    void Ring(Vector2 c, float r, float w, Color col) { pa.strokeColor = col; pa.lineWidth = w * sc; pa.BeginPath(); pa.Arc(P(c), r * sc, Angle.Degrees(0), Angle.Degrees(360)); pa.Stroke(); }

    // Dashed arrow for the joint that travels most (hand, hip, foot or shoulder), from where it is toward the other end.
    void Arrow()
    {
        var a = Joints(0); var b = Joints(1);
        var best = new[] { HAND, HIP, FOOT, SH }.OrderByDescending(n => (b[n] - a[n]).magnitude).First();
        if ((b[best] - a[best]).magnitude <= 12) return;
        Vector2 from = t < 0.5f ? a[best] : b[best], to = t < 0.5f ? b[best] : a[best];
        var d = (to - from); float L = d.magnitude; var dir = d / L;
        for (float s = 0; s < L - 6; s += 9) Line(from + dir * s, from + dir * Mathf.Min(s + 5, L - 6), 3, Lime);
        var n = new Vector2(-dir.y, dir.x);
        Poly(new[] { to, to - dir * 8 + n * 4, to - dir * 8 - n * 4 }, Lime);
    }

    // ---- full player (Demo.jsx): hold the start, move, hold the end, come back ----
    const float HOLD = 0.6f, MOVE = 1.5f, CYCLE = 2 * (HOLD + MOVE);
    static readonly string[] Steps = { "Start position", "Move", "End position", "Back to start" };
    public static VisualElement Player(string exerciseId, float size, string pattern = null)
    {
        var fig = new Kara2D(exerciseId, size, pattern) { guide = true };
        var box = new VisualElement(); box.style.backgroundColor = Ui.Steel; Ui.Radius(box, 20); Ui.Pad(box, 8, 8); box.style.alignItems = Align.Center;
        var top = Ui.Row(); top.style.width = new Length(100, LengthUnit.Percent); top.style.justifyContent = Justify.SpaceBetween;
        var step = Ui.Chip(Steps[0], true); top.Add(step);
        if (pattern == null)
        {
            var leg = Ui.Row(); leg.Add(Ui.Box(12, 12, Main, 4)); leg.Add(Sp(Ui.Sub("Main"), 4, 0));
            if (fig.HasHelpers) { leg.Add(Sp(Ui.Box(12, 12, Helper, 4), 6, 0)); leg.Add(Sp(Ui.Sub("Helpers"), 4, 0)); }
            top.Add(leg);
        }
        var clip = new VisualElement(); clip.style.width = clip.style.height = size; clip.style.overflow = Overflow.Hidden; Ui.Radius(clip, 14); clip.Add(fig); // the floor runs past the stage edge
        box.Add(top); box.Add(clip);
        bool playing = true; float clock = 0, last = Time.realtimeSinceStartup;
        void Set(float v) { playing = false; fig.t = v; step.text = v <= 0.02f ? Steps[0] : v >= 0.98f ? Steps[2] : "Moving"; fig.MarkDirtyRepaint(); }
        Button play = null;
        var btns = Ui.Row(); btns.style.width = new Length(100, LengthUnit.Percent); btns.style.marginTop = 6;
        void B(Button b) { b.style.flexGrow = 1; btns.Add(Sp(b, 6, 0)); }
        B(Ui.Btn("Start", Ui.Kind.Soft, () => { Set(0); play.Q<Label>().text = "Play"; }, true));
        play = Ui.Btn("Pause", Ui.Kind.Soft, () => { playing = !playing; play.Q<Label>().text = playing ? "Pause" : "Play"; if (playing) clock = HOLD + MOVE * fig.t; }, true); B(play);
        B(Ui.Btn("End", Ui.Kind.Soft, () => { Set(1); play.Q<Label>().text = "Play"; }, true));
        box.Add(btns);
        fig.schedule.Execute(() =>
        {
            float now = Time.realtimeSinceStartup, dt = now - last; last = now; if (!playing) return;
            clock = (clock + dt) % CYCLE; float p = clock; int s;
            if (p < HOLD) { fig.t = 0; s = 0; }
            else if (p < HOLD + MOVE) { fig.t = Ease((p - HOLD) / MOVE); s = 1; }
            else if (p < 2 * HOLD + MOVE) { fig.t = 1; s = 2; }
            else { fig.t = 1 - Ease((p - 2 * HOLD - MOVE) / MOVE); s = 3; }
            step.text = Steps[s]; fig.MarkDirtyRepaint();
        }).Every(33);
        return box;
    }
    static VisualElement Sp(VisualElement e, float right, float bottom) { e.style.marginRight = right; e.style.marginBottom = bottom; return e; }
    static float Ease(float x) => 0.5f - Mathf.Cos(Mathf.PI * x) / 2;

    // Small looping thumbnail for lists (split builder, session): dark tile, or a dumbbell icon when there is no pose.
    public static VisualElement Mini(string exerciseId, float size, bool still = false)
    {
        var tile = new VisualElement(); tile.style.width = tile.style.height = size; tile.style.flexShrink = 0; tile.style.backgroundColor = Ui.Hex(0x121418); Ui.Radius(tile, 14);
        tile.style.overflow = Overflow.Hidden; tile.style.alignItems = Align.Center; tile.style.justifyContent = Justify.Center;
        if (Has(exerciseId)) tile.Add(new Kara2D(exerciseId, size).Loop(still)); else tile.Add(Ui.Icon("dumbbell", size * 0.6f));
        return tile;
    }
}
