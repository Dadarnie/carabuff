using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using UnityEngine;

// M4 3D exercise demo (port of src/screens/Demo3D.jsx). Kara (kara_rig.fbx) is posed every frame from poses
// precomputed by scripts/export-unity-demos.mjs, with the same equipment and a blinking red highlight on
// the worked muscles. The stage sits far below the gym on its own layer and renders into a texture for the UI.
public class DemoStage : MonoBehaviour
{
    // ---- data (demos.json) ----
    class Seg { public float[] a, b; }
    class Joint { public string name; public float[] p; }
    class Frame { public List<Seg> segs; public float[] head; public List<Joint> joints; }
    class Pattern { public string key, props; public float grip, stance; public List<Frame> frames; }
    class Hl { public string part, kind; }
    class ExDemo { public string id, pattern; public List<Hl> hl; }
    class DemoFile { public List<Pattern> patterns; public List<ExDemo> exercises; }
    static DemoFile data;
    static DemoFile Data => data ??= JsonConvert.DeserializeObject<DemoFile>(Resources.Load<TextAsset>("Data/demos").text);
    public static bool Has(string exerciseId) => Data.exercises.Any(e => e.id == exerciseId);

    const int Layer = 31; static readonly Vector3 Origin = new(0, -200, 0);
    const float Ground = 185, S = 0.01f;
    static Vector3 To3(float x, float y, float z = 0) => new((x - 110) * S, (Ground - y) * S, -z); // three.js Z (Kara's right) → Unity −Z
    static Vector3 V(float[] p) => new(p[0], p[1], -p[2]);

    public RenderTexture Texture { get; private set; }
    public float theta = 0.35f; // camera angle, dragged from the UI
    Camera cam; Transform world; Pattern pat; ExDemo ex; float clock;
    readonly List<Material> pulsing = new();

    public static DemoStage Create()
    {
        var go = new GameObject("DemoStage"); go.transform.position = Origin;
        return go.AddComponent<DemoStage>();
    }

    void Awake() => Init();
    void Init()
    {
        if (cam) return;
        Texture = new RenderTexture(600, 600, 24) { antiAliasing = 4 };
        cam = new GameObject("DemoCam").AddComponent<Camera>(); cam.transform.SetParent(transform, false);
        cam.fieldOfView = 35; cam.nearClipPlane = 0.1f; cam.farClipPlane = 30; cam.cullingMask = 1 << Layer;
        cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = Ui.CardBg; cam.targetTexture = Texture; cam.enabled = false;
        var sun = new GameObject("DemoSun").AddComponent<Light>(); sun.transform.SetParent(transform, false);
        sun.type = LightType.Directional; sun.intensity = 1.1f; sun.cullingMask = 1 << Layer; sun.shadows = LightShadows.Soft;
        sun.transform.rotation = Quaternion.LookRotation(-new Vector3(1.5f, 3, -2));
    }

    public void Show(string exerciseId)
    {
        Hide();
        ex = Data.exercises.FirstOrDefault(e => e.id == exerciseId); if (ex == null) return;
        Build();
    }
    // A pattern with no highlight (flex poses: "flex_<id>").
    public void ShowPattern(string key) { Hide(); ex = new ExDemo { pattern = key, hl = new List<Hl>() }; Build(); }
    void Build()
    {
        pat = Data.patterns.First(p => p.key == ex.pattern);
        world = new GameObject("demo").transform; world.SetParent(transform, false);
        var ground = Prim(PrimitiveType.Cylinder, new Color(0.15f, 0.17f, 0.2f)); ground.localScale = new Vector3(4.4f, 0.005f, 4.4f);
        BuildKara(); BuildProps();
        cam.enabled = true; clock = 0; Pose(0);
    }
    public void Hide()
    {
        if (world) Kill(world.gameObject);
        foreach (var m in pulsing) Kill(m); pulsing.Clear(); kara = null; props.Clear();
        if (cam) cam.enabled = false;
    }

    void LateUpdate()
    {
        if (pat == null || !world) return;
        clock += Time.deltaTime;
        float t = 0.5f - Mathf.Cos(clock / 3f * 2 * Mathf.PI) / 2; // same 3 s loop as the mini demo
        Pose(t);
        float pulse = 0.55f + 0.45f * Mathf.Sin(clock * 6);
        foreach (var m in pulsing) m.SetFloat("_Pulse", pulse);
        cam.transform.position = Origin + new Vector3(5.2f * Mathf.Sin(theta), 1.7f, -5.2f * Mathf.Cos(theta));
        cam.transform.LookAt(Origin + new Vector3(0, 1.05f, 0));
    }

    // ---- Kara ----
    // [rig segment (-1 = neck to head), parent group, pivot bone, aims at, bones] — same as Demo3D.jsx GROUPS.
    static readonly (int seg, int par, string pivot, string aim, string[] bones)[] Groups =
    {
        (0, -1, "spine", "spine.004", new[] { "spine", "spine.001", "spine.002", "spine.003", "pelvis.L", "pelvis.R", "breast.L", "breast.R", "shoulder.L", "shoulder.R" }),
        (-1, 0, "spine.004", "spine.006", new[] { "spine.004", "spine.005", "spine.006" }),
        (1, 0, "upper_arm.R", "forearm.R", new[] { "upper_arm.R", "upper_arm.R.001" }), (2, 2, "forearm.R", "hand.R", new[] { "forearm.R", "forearm.R.001", "hand.R" }),
        (3, 0, "upper_arm.L", "forearm.L", new[] { "upper_arm.L", "upper_arm.L.001" }), (4, 4, "forearm.L", "hand.L", new[] { "forearm.L", "forearm.L.001", "hand.L" }),
        (5, -1, "thigh.R", "shin.R", new[] { "thigh.R", "thigh.R.001" }), (6, 6, "shin.R", "foot.R", new[] { "shin.R", "shin.R.001", "foot.R", "toe.R" }),
        (7, -1, "thigh.L", "shin.L", new[] { "thigh.L", "thigh.L.001" }), (8, 8, "shin.L", "foot.L", new[] { "shin.L", "shin.L.001", "foot.L", "toe.L" }),
    };
    class Kara { public Transform root; public Dictionary<string, Transform> bones = new(); public Dictionary<string, (Vector3 p, Quaternion q)> rest = new(); public List<string> order; }
    Kara kara; readonly Dictionary<string, Vector3> joints = new();

    void BuildKara()
    {
        var prefab = Resources.Load<GameObject>("Models/kara_rig"); if (!prefab) { Debug.LogWarning("kara_rig.fbx missing"); return; }
        var go = Instantiate(prefab, world); SetLayer(go);
        var k = new Kara { root = go.transform };
        var all = go.GetComponentsInChildren<Transform>().ToDictionary(t => t.name, t => t, StringComparer.Ordinal);
        foreach (var n in Groups.SelectMany(g => g.bones)) { if (!all.TryGetValue("DEF-" + n, out var b)) { Debug.LogWarning("Kara bone missing: " + n); Kill(go); return; } k.bones[n] = b; }
        foreach (var r in go.GetComponentsInChildren<Renderer>()) r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.On;
        foreach (var smr in go.GetComponentsInChildren<SkinnedMeshRenderer>()) smr.updateWhenOffscreen = true;

        // Face +X (Kara walks toward the camera's right), then size her so leg length matches the rig (feet land on the floor).
        Vector3 fwd = k.bones["toe.R"].position - k.bones["foot.R"].position; fwd.y = 0;
        go.transform.rotation = Quaternion.FromToRotation(fwd.normalized, Vector3.right) * go.transform.rotation;
        float leg = Vector3.Distance(k.bones["thigh.R"].position, k.bones["shin.R"].position) + Vector3.Distance(k.bones["shin.R"].position, k.bones["foot.R"].position);
        go.transform.localScale *= 0.8f / leg;
        // rest pose in world space, parents first
        k.order = k.bones.Keys.OrderBy(n => Depth(k.bones[n])).ToList();
        foreach (var n in k.order) k.rest[n] = (k.bones[n].position, k.bones[n].rotation);
        kara = k;
        Highlight(go);
    }
    static void Kill(UnityEngine.Object o) { if (Application.isPlaying) Destroy(o); else DestroyImmediate(o); }

    // Editor check: pose at t and save what the camera sees (used by Editor/DemoSnapshot.cs).
    public void Snapshot(string exerciseId, float t, string path)
    {
        Init(); Show(exerciseId); Pose(t);
        foreach (var m in pulsing) m.SetFloat("_Pulse", 1);
        cam.transform.position = Origin + new Vector3(5.2f * Mathf.Sin(theta), 1.7f, -5.2f * Mathf.Cos(theta)); cam.transform.LookAt(Origin + new Vector3(0, 1.05f, 0));
        cam.Render(); var prev = RenderTexture.active; RenderTexture.active = Texture;
        var tex = new Texture2D(Texture.width, Texture.height, TextureFormat.RGB24, false); tex.ReadPixels(new Rect(0, 0, Texture.width, Texture.height), 0, 0); tex.Apply();
        RenderTexture.active = prev; System.IO.File.WriteAllBytes(path, tex.EncodeToPNG()); Kill(tex); Hide();
    }
    static int Depth(Transform t) { int d = 0; while (t.parent) { d++; t = t.parent; } return d; }

    void PoseKara(Frame f)
    {
        var k = kara; var R = new Quaternion[Groups.Length]; var P0 = new Vector3[Groups.Length]; var P1 = new Vector3[Groups.Length];
        Vector3 Dir(int seg) => (seg < 0 ? V(f.head) - V(f.segs[0].b) : V(f.segs[seg].b) - V(f.segs[seg].a)).normalized;
        Vector3 T(int gi, Vector3 p) => R[gi] * (p - P0[gi]) + P1[gi];
        var want = new Dictionary<string, (Vector3 p, Quaternion q)>();
        for (int gi = 0; gi < Groups.Length; gi++)
        {
            var g = Groups[gi]; var p0 = k.rest[g.pivot].p; var rp = g.par < 0 ? Quaternion.identity : R[g.par];
            R[gi] = Quaternion.FromToRotation(rp * (k.rest[g.aim].p - p0).normalized, Dir(g.seg)) * rp;
            P0[gi] = p0; P1[gi] = g.par < 0 ? p0 : T(g.par, p0);
            foreach (var n in g.bones) want[n] = (T(gi, k.rest[n].p), R[gi] * k.rest[n].q);
        }
        // put Kara's hips on the rig's hip
        var hips = (want["thigh.R"].p + want["thigh.L"].p) / 2; var shift = Origin + V(f.segs[0].a) - hips;
        foreach (var n in k.order) { var b = k.bones[n]; b.SetPositionAndRotation(want[n].p + shift, want[n].q); }

        Vector3 Hand(string s, int i) => k.bones["hand." + s].position + (V(f.segs[i].b) - V(f.segs[i].a)).normalized * 0.06f;
        joints["hand"] = Hand("R", 2); joints["hand2"] = Hand("L", 4);
        joints["foot"] = k.bones["foot.R"].position; joints["foot2"] = k.bones["foot.L"].position;
        joints["shoulder"] = (k.bones["upper_arm.R"].position + k.bones["upper_arm.L"].position) / 2 + Dir(-1) * 0.06f + new Vector3(-0.14f, 0, 0); // the bar spot on the upper back
        joints["hip"] = hips + shift;
    }

    // Muscle highlight: tint skin and leggings by how much each vertex follows the worked parts' bones (not above the neck).
    void Highlight(GameObject go)
    {
        var hl = ex.hl.ToDictionary(h => h.part, h => h.kind);
        if (hl.Count == 0) return;
        var exercise = Library.Get(ex.id);
        var torsoM = new[] { exercise?.muscle }.Concat(exercise?.secondary ?? new List<string>()).FirstOrDefault(m => m is "chest" or "core" or "back");
        (System.Text.RegularExpressions.Regex re, int side) torso = torsoM switch
        {
            "chest" => (new("breast|spine\\.00[23]"), 1), "core" => (new("^DEF-spine(\\.001)?$|pelvis"), 1), "back" => (new("spine\\.00[123]"), -1),
            _ => (new("$^"), 0),
        };
        string PartOf(string n) => System.Text.RegularExpressions.Regex.IsMatch(n, "spine\\.00[4-6]") ? null : torso.re.IsMatch(n) ? "torso" : n.Contains("upper_arm") ? "upperArm"
            : n.Contains("forearm") || n.Contains("hand") ? "forearm" : n.Contains("thigh") ? "thigh" : n.Contains("shin") || n.Contains("foot") || n.Contains("toe") ? "shin" : null;
        float neckY = kara.rest["spine.004"].p.y; var front = Vector3.right; var shader = Shader.Find("Carabuff/DemoHighlight");
        foreach (var smr in go.GetComponentsInChildren<SkinnedMeshRenderer>())
        {
            var mats = smr.sharedMaterials; int[] targets = Enumerable.Range(0, mats.Length).Where(i => mats[i] && (mats[i].name.StartsWith("PBR_Material") || mats[i].name.StartsWith("leggings"))).ToArray();
            if (targets.Length == 0) continue;
            var kind = smr.bones.Select(b => b && hl.TryGetValue(PartOf(b.name) ?? "", out var h) ? h : null).ToArray();
            var isTorso = smr.bones.Select(b => b && PartOf(b.name) == "torso").ToArray();
            var mesh = Instantiate(smr.sharedMesh); var baked = new Mesh(); smr.BakeMesh(baked, true);
            var bw = mesh.boneWeights; var vs = baked.vertices; var ns = baked.normals; var cols = new Color[bw.Length];
            for (int v = 0; v < bw.Length; v++)
            {
                if (smr.transform.TransformPoint(vs[v]).y >= neckY) continue;
                float nz = Vector3.Dot(smr.transform.TransformDirection(ns[v]), front);
                void Add(int bi, float w) { if (w <= 0) return; var h = isTorso[bi] && nz * torso.side < 0.15f ? null : kind[bi]; if (h == "main") cols[v].r += w; else if (h == "helper") cols[v].g += w; }
                Add(bw[v].boneIndex0, bw[v].weight0); Add(bw[v].boneIndex1, bw[v].weight1); Add(bw[v].boneIndex2, bw[v].weight2); Add(bw[v].boneIndex3, bw[v].weight3);
            }
            Kill(baked); mesh.colors = cols; smr.sharedMesh = mesh;
            var copy = smr.materials; // instances
            foreach (var i in targets)
            {
                var m = new Material(shader); m.mainTexture = mats[i].mainTexture; m.color = mats[i].HasProperty("_Color") ? mats[i].color : Color.white;
                copy[i] = m; pulsing.Add(m);
            }
            smr.materials = copy;
        }
    }

    // ---- equipment (same shapes and places as Demo3D.jsx) ----
    class Prop { public Transform t; public string at; public int side; public float[] from; public bool line; public float lineSide; }
    readonly List<Prop> props = new();
    static readonly Color Steel = new(0.6f, 0.64f, 0.6f), Dark = new(0.17f, 0.18f, 0.2f), Wood = Ui.Hex(0xb5833a), BandC = Ui.Hex(0xe0663a), Orange = Ui.Hex(0xff7a1a);

    void BuildProps()
    {
        foreach (var p in JArray.Parse(pat.props).Cast<JObject>())
        {
            string type = (string)p["type"], at = (string)p["at"]; float F(string k, float d = 0) => p[k]?.Value<float>() ?? d;
            float x = F("x"), y = F("y"), w = F("w");
            float[] from = p["from"]?.ToObject<float[]>();
            switch (type)
            {
                case "band": Line(from, at, BandC, 0.024f, true); break;
                case "cable": Line(from, at, Dark, 0.012f, true); Box(0.1f, 2, 0.1f, Steel, To3(from[0] + 6, 85, -0.45f)); Box(0.1f, 0.06f, 0.9f, Steel, To3(from[0] + 6, from[1])); break;
                case "landmine": Line(from, at, Dark, 0.04f, false); break;
                case "handle": for (int s = -1; s <= 1; s += 2) Attach(Cyl(0.04f, 0.14f, Dark, Quaternion.Euler(90, 0, 0)), at, s); break;
                case "dumbbell": for (int s = -1; s <= 1; s += 2) Attach(Cyl(0.08f, 0.22f, Dark, Quaternion.Euler(90, 0, 0)), at, s); break;
                case "plate": Attach(Box(0.06f, 0.5f, 0.8f, Steel, Vector3.zero), at, 0); break;
                case "backpack": Attach(Box(0.16f, 0.28f, 0.3f, BandC, Vector3.zero), at, 0); break;
                case "bar":
                {
                    float len = Mathf.Max(2.2f, pat.grip * 2 + 1.2f); var b = Cyl(0.05f, len, new Color(0.75f, 0.78f, 0.8f), Quaternion.Euler(90, 0, 0));
                    foreach (var py in new[] { -len / 2 + 0.1f, len / 2 - 0.1f }) { var d = Prim(PrimitiveType.Cylinder, Orange, b); d.localScale = new Vector3(0.44f / 0.05f, 0.03f / (len / 2), 0.44f / 0.05f); d.localPosition = new Vector3(0, py / (len / 2), 0); }
                    Attach(b, at, 0); break;
                }
                case "incline": { var o = Box(0.8f, 0.06f, 0.34f, Steel, To3(x + 8, y - 20)); o.localRotation = Quaternion.Euler(0, 0, 40); Legs(x - 20, x - 20, y, Steel); break; }
                case "seat": { var o = Box(w * S, 0.06f, 0.4f, Steel, To3(x + w / 2, y + 4)); o.localRotation = Quaternion.Euler(0, 0, -F("angle")); Legs(x + w - 8, x + w - 8, y + 6, Steel, 0.16f); break; }
                case "table": Box(w * S, 0.05f, 0.7f, Wood, To3(x + w / 2, y + 3)); Legs(x + 4, x + w - 4, y + 6, Wood, 0.3f); break;
                case "step": Box(w * S, 0.08f, 0.5f, Steel, To3(x + w / 2, y - 4)); break;
                case "door": Box(0.08f, (Ground - 10) * S, 0.9f, Ui.Hex(0xd9c2a0), To3(x + 6, (Ground + 10) / 2)); break;
                case "blocks": foreach (var z in new[] { -0.22f, 0.22f }) Box(0.2f, (Ground - y) * S, 0.16f, Steel, To3(x, (y + Ground) / 2, z)); break;
                case "bench": Box(w * S, 0.06f, 0.32f, Steel, To3(x + w / 2, y + 4)); Legs(x + 10, x + w - 10, y + 7, Steel, 0.1f); break;
                case "chair": Box(0.4f, 0.05f, 0.4f, Wood, To3(x + 20, y + 3)); Box(0.05f, 0.4f, 0.4f, Wood, To3(x + 3, y - 20)); Legs(x + 4, x + 36, y + 5, Wood, 0.17f); break;
                case "wall": Box(0.1f, 2, 1.6f, Ui.Hex(0xe3efd6), To3(x + 5, 85)); break;
                case "pullbar": { var c = Cyl(0.04f, 1, Dark, Quaternion.Euler(90, 0, 0)); c.localPosition = To3(112, y); foreach (var z in new[] { -0.5f, 0.5f }) Box(0.05f, (Ground - y) * S + 0.3f, 0.05f, Steel, To3(112, (y + Ground) / 2 - 15, z)); break; }
                case "dipbars":
                    foreach (var z in new[] { 0.2f, -0.2f })
                    {
                        var c = Cyl(0.05f, 0.5f, Dark, Quaternion.Euler(0, 0, 90)); c.localPosition = To3(118, y, z);
                        foreach (var px in new[] { 98f, 138f }) Box(0.04f, (Ground - y) * S, 0.04f, Steel, To3(px, (y + Ground) / 2, z));
                    }
                    break;
            }
        }
    }
    void Legs(float x0, float x1, float top, Color c, float d = 0.14f) { foreach (var x in new[] { x0, x1 }) foreach (var z in new[] { -d, d }) Box(0.04f, (Ground - top) * S, 0.04f, c, To3(x, (top + Ground) / 2, z)); }
    void Attach(Transform t, string at, int side) => props.Add(new Prop { t = t, at = at, side = side });
    void Line(float[] from, string at, Color c, float thick, bool sides)
    {
        foreach (var s in sides ? new[] { 1, -1 } : new[] { 0 }) { var t = Cyl(thick, 1, c, Quaternion.identity); props.Add(new Prop { t = t, at = at, from = from, line = true, lineSide = s }); }
    }
    void PlaceProps(Frame f)
    {
        Vector3 J(string n) => joints.TryGetValue(n, out var v) ? v : Origin + V(f.joints.First(j => j.name == n).p);
        foreach (var p in props)
        {
            if (p.line)
            {
                var a = Origin + To3(p.from[0], p.from[1], p.lineSide * pat.grip);
                var b = p.at == "hand" && kara != null ? (p.lineSide < 0 ? J("hand2") : J("hand")) : Origin + V(f.joints.First(j => j.name == p.at).p);
                if (p.at == "hand" && kara != null) a.z = b.z; // anchor in line with the hand so the band stays outside the arm
                p.t.position = (a + b) / 2; var d = b - a; p.t.up = d.normalized; var sc = p.t.localScale; p.t.localScale = new Vector3(sc.x, d.magnitude / 2, sc.z);
            }
            else if (p.at != null)
            {
                string two = p.at == "hand" ? "hand2" : p.at == "foot" ? "foot2" : null;
                p.t.position = p.side != 0 ? (p.side < 0 && two != null ? J(two) : J(p.at)) : two != null ? (J(p.at) + J(two)) / 2 : J(p.at);
            }
        }
    }

    void Pose(float t)
    {
        float fi = t * (pat.frames.Count - 1); int i = Mathf.Min((int)fi, pat.frames.Count - 2); float u = fi - i;
        var a = pat.frames[i]; var b = pat.frames[i + 1];
        float[] L(float[] x, float[] y) => new[] { Mathf.Lerp(x[0], y[0], u), Mathf.Lerp(x[1], y[1], u), Mathf.Lerp(x[2], y[2], u) };
        var f = new Frame
        {
            segs = a.segs.Select((s, k) => new Seg { a = L(s.a, b.segs[k].a), b = L(s.b, b.segs[k].b) }).ToList(), head = L(a.head, b.head),
            joints = a.joints.Select((j, k) => new Joint { name = j.name, p = L(j.p, b.joints[k].p) }).ToList(),
        };
        joints.Clear();
        if (kara != null) PoseKara(f);
        PlaceProps(f);
    }

    // ---- primitives on the demo layer ----
    Transform Prim(PrimitiveType type, Color c, Transform parent = null)
    {
        var go = GameObject.CreatePrimitive(type); Kill(go.GetComponent<Collider>()); go.layer = Layer;
        go.transform.SetParent(parent ? parent : world, false);
        var r = go.GetComponent<Renderer>(); r.material.color = c; pulsing.Add(r.material); // destroyed with the rest
        return go.transform;
    }
    Transform Box(float w, float h, float d, Color c, Vector3 at) { var t = Prim(PrimitiveType.Cube, c); t.localScale = new Vector3(w, h, d); t.localPosition = at; return t; }
    Transform Cyl(float dia, float len, Color c, Quaternion rot) { var t = Prim(PrimitiveType.Cylinder, c); t.localScale = new Vector3(dia, len / 2, dia); t.localRotation = rot; return t; }
    static void SetLayer(GameObject go) { foreach (var t in go.GetComponentsInChildren<Transform>(true)) t.gameObject.layer = Layer; }
}
