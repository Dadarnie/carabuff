using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.Animations;
using UnityEngine.Playables;

// 3D Kara for the exercise demo panel only (never in the 2D gym room). Kara (Models/Kara3D/kara3d.fbx, Mixamo bone names)
// plays a clip made by assets-src/kara_retarget.py: Models/Kara3D/Anims/<exercise id>.fbx, else Anims/<2D pattern>.fbx.
// The stage sits far below the gym on its own layer and renders into a texture that the demo sheet shows. Toon-shaded
// soft Pixar-style PBR (Shaders/KaraPBR) under a 3-point light. Exercises without a clip keep the 2D demo.
// Weights snap to the grip sockets (LeftGrip / RightGrip bones, assets-src/kara_grip_socket.py): the centre of each closed
// fist, local Y along the bar. A dumbbell sits in each socket; a barbell runs through both sockets' centres.
public class Demo3D : MonoBehaviour
{
    const int Layer = 31; static readonly Vector3 Origin = new(0, -200, 0);
    static Demo3D inst;
    public RenderTexture Texture { get; private set; }
    public float theta = 0.45f;   // camera angle around Kara, dragged from the UI
    public bool playing = true;
    Camera cam; GameObject kara, rig; AnimationClip clip; float t;
    Animator anim; PlayableGraph graph; AnimationClipPlayable play;
    Material faceMat, bodyMat;
    Transform gripL, gripR, barbell; GameObject gear; readonly List<(Transform obj, Transform grip)> held = new();

    public static AnimationClip ClipFor(string exerciseId)
    {
        foreach (var key in new[] { exerciseId, Kara2D.PatternOf(exerciseId) }.Where(k => k != null).Distinct())
        {
            var c = Resources.LoadAll<AnimationClip>("Models/Kara3D/Anims/" + key).FirstOrDefault(x => !x.name.StartsWith("__preview__"));
            if (c != null) return c;
        }
        return null;
    }
    public static bool Has(string exerciseId) => ClipFor(exerciseId) != null;

    public static Demo3D Get()
    {
        if (inst != null) return inst;
        var go = new GameObject("Demo3D"); go.transform.position = Origin;
        inst = go.AddComponent<Demo3D>(); inst.Build(); return inst;
    }

    void Build()
    {
        Texture = new RenderTexture(1024, 1024, 24) { antiAliasing = 4 };
        cam = new GameObject("DemoCam").AddComponent<Camera>(); cam.transform.SetParent(transform, false);
        cam.targetTexture = Texture; cam.cullingMask = 1 << Layer; cam.clearFlags = CameraClearFlags.SolidColor;
        cam.backgroundColor = Ui.Hex(0x121418); cam.fieldOfView = 30; cam.nearClipPlane = 0.1f; cam.farClipPlane = 40; cam.enabled = false;
        if (Camera.main) Camera.main.cullingMask &= ~(1 << Layer);   // the gym camera never sees the stage
        foreach (var l in FindObjectsByType<Light>(FindObjectsSortMode.None)) l.cullingMask &= ~(1 << Layer);   // nor do the gym's lights
        // soft 3-point studio light, stage layer only (Kara faces +Z, the camera sits on the +Z side)
        Light3("key", new Vector3(-2.2f, 2.8f, 3.0f), 1.15f, new Color(1f, 0.95f, 0.88f), true);
        Light3("fill", new Vector3(2.6f, 1.4f, 2.4f), 0.45f, new Color(0.86f, 0.9f, 1f), false);
        Light3("rim", new Vector3(1.4f, 2.6f, -3.0f), 0.9f, new Color(1f, 0.98f, 0.95f), false);

        kara = Instantiate(Resources.Load<GameObject>("Models/Kara3D/kara3d"), transform); kara.name = "kara3d";
        kara.transform.localPosition = Vector3.zero;
        rig = kara.transform.Find("Kara")?.gameObject ?? kara;   // clip FBX files hold only the armature, so their paths start below "Kara"
        var bones = kara.GetComponentsInChildren<Transform>(true);
        gripL = bones.FirstOrDefault(b => b.name == "LeftGrip"); gripR = bones.FirstOrDefault(b => b.name == "RightGrip");
        foreach (var r in kara.GetComponentsInChildren<Renderer>(true))
        {
            bool body = r.name == "kara_master";   // the body samples the baked colour texture; other pieces are flat colours
            r.sharedMaterials = r.sharedMaterials.Select(m =>
            {
                var n = m ? m.name.Replace(" (Instance)", "") : "";
                if (body && n == "face")   // shaded skin + the painted face layered on (UV1), swapped per mood
                {
                    faceMat = BodyMat(); faceMat.SetFloat("_FaceOn", 1); return faceMat;
                }
                if (body) return bodyMat ??= BodyMat();
                return Pbr(Paint(n), n == "belt" ? 0.55f : 0.35f);
            }).ToArray();
            if (r is SkinnedMeshRenderer s) s.updateWhenOffscreen = true;
        }
        SetFace("rest");
        Disc(1.7f, -0.02f, Ui.Hex(0xC8FF00));    // lime ring
        Disc(1.6f, -0.01f, Ui.Hex(0x1B1E24));    // dark floor
        foreach (var tr in GetComponentsInChildren<Transform>(true)) tr.gameObject.layer = Layer;
    }

    void Light3(string name, Vector3 from, float intensity, Color color, bool shadows)
    {
        var l = new GameObject(name).AddComponent<Light>(); l.transform.SetParent(transform, false);
        l.type = LightType.Directional; l.intensity = intensity; l.color = color; l.cullingMask = 1 << Layer;
        l.shadows = shadows ? LightShadows.Soft : LightShadows.None; l.shadowStrength = 0.6f;
        l.transform.rotation = Quaternion.LookRotation(-from.normalized);
    }

    // Kara's parts in the concept's colours: grey body (fur the same grey, so the face reads as one surface), green legs,
// dark-green shorts, cream horns, lime headband and belt. The face is a painted texture on the "face" material.
    static readonly Dictionary<string, int> Colors = new()
    {
        // flat pieces outside the body texture (headband, shorts hems): the soft-look palette
        ["PBR_Material"] = 0x26292E, ["fur"] = 0x26292E, ["leggings"] = 0x4C9A3A, ["shorts"] = 0x1F5E35, ["belt"] = 0x8CCB3A, ["lime"] = 0x8CCB3A,
        ["hoof"] = 0x1B1C20, ["horn"] = 0xC9BC9E, ["ear_inner"] = 0x3A3336, ["ear_outer"] = 0x26292E, ["face"] = 0xFFFFFF,
    };
    static Color Paint(string name) { name = name.Replace(" (Instance)", ""); return Ui.Hex(Colors.TryGetValue(name, out var c) ? c : 0x3A3D43); }
    // Soft PBR material (Shaders/KaraPBR, Standard lighting): the Pixar-style look. Smoothness 0.42 = roughness 0.58.
    static Material Pbr(Color c, float smooth = 0.42f, float sheen = 0f)
    {
        var m = new Material(Resources.Load<Shader>("Shaders/KaraPBR")); m.SetColor("_Color", c);
        m.SetFloat("_Glossiness", smooth); m.SetFloat("_Sheen", sheen); return m;
    }
    static Material BodyMat()   // the body's baked colours (assets-src/kara_bake_albedo.py): soft occlusion, padded UV islands
    {
        var m = Pbr(Color.white, 0.42f, 0.18f); var tex = Resources.Load<Texture2D>("Models/Kara3D/kara_albedo");
        if (tex) { tex.wrapMode = TextureWrapMode.Clamp; m.SetTexture("_MainTex", tex); }
        return m;
    }
    void Disc(float size, float y, Color c)
    {
        var d = GameObject.CreatePrimitive(PrimitiveType.Cylinder); Destroy(d.GetComponent<Collider>());
        d.transform.SetParent(transform, false); d.transform.localPosition = new Vector3(0, y, 0); d.transform.localScale = new Vector3(size, 0.01f, size);
        d.GetComponent<Renderer>().sharedMaterial = Pbr(c, 0.2f);
    }

    // Kara's face is painted, not modeled (assets-src/kara_face_paint.py): moods are texture swaps.
    // Faces: rest, smile, frown, open (Resources/Models/Kara3D/Face/face_<mood>.png).
    static readonly Dictionary<string, Texture2D> faces = new();
    public void SetFace(string mood)
    {
        if (!faceMat) return;
        if (!faces.TryGetValue(mood, out var tex))
        {
            tex = Resources.Load<Texture2D>("Models/Kara3D/Face/face_" + mood);
            if (tex) tex.wrapMode = TextureWrapMode.Clamp;
            faces[mood] = tex;
        }
        if (tex) faceMat.SetTexture("_FaceTex", tex);
    }

    // Clips are played through a Playables graph that is stepped by hand (pause, loop); the rig has no controller.
    public void Play(AnimationClip c, string equipment = null)
    {
        Stop(); clip = c; t = 0; playing = true; cam.enabled = true; SetGear(equipment);
        if (!anim) anim = rig.GetComponent<Animator>() ?? rig.AddComponent<Animator>();
        graph = PlayableGraph.Create("Demo3D"); graph.SetTimeUpdateMode(DirectorUpdateMode.Manual);
        play = AnimationClipPlayable.Create(graph, c);
        AnimationPlayableOutput.Create(graph, "kara", anim).SetSourcePlayable(play);
        graph.Play();
    }
    public void Stop() { cam.enabled = false; clip = null; if (graph.IsValid()) graph.Destroy(); SetGear(null); }

    // ---- weights, snapped to the grip sockets ----
    void SetGear(string equipment)
    {
        if (gear) Destroy(gear); gear = null; barbell = null; held.Clear();
        if (gripL == null || gripR == null) return;
        if (equipment == "dumbbell")
        {
            gear = new GameObject("dumbbells"); gear.transform.SetParent(transform, false);
            foreach (var g in new[] { gripL, gripR })
            {
                var db = Dumbbell(); db.SetParent(gear.transform, false); held.Add((db, g));   // placed on the socket every frame
            }
        }
        else if (equipment == "barbell")
        {
            gear = new GameObject("barbell"); gear.transform.SetParent(transform, false); barbell = gear.transform;
            Rod(barbell, 0, 1.9f, 0.016f, Steel);
            foreach (var side in new[] { -1f, 1f }) { Rod(barbell, side * 0.72f, 0.06f, 0.2f, Plate); Rod(barbell, side * 0.66f, 0.02f, 0.035f, Lime); }
        }
        if (gear) foreach (var tr in gear.GetComponentsInChildren<Transform>(true)) tr.gameObject.layer = Layer;
    }
    static Color Steel => Ui.Hex(0x9AA0A6); static Color Plate => Ui.Hex(0x2B2E33); static Color Lime => Ui.Hex(0xC8FF00);
    Transform Dumbbell()
    {
        var root = new GameObject("dumbbell").transform;
        Rod(root, 0, 0.30f, 0.016f, Steel);                                         // handle through the fist (fist is ~0.19 m across)
        foreach (var side in new[] { -1f, 1f }) Rod(root, side * 0.17f, 0.06f, 0.075f, Plate);
        return root;
    }
    // A cylinder along the parent's local Y: centre offset, length, radius.
    static void Rod(Transform parent, float at, float length, float radius, Color c)
    {
        var d = GameObject.CreatePrimitive(PrimitiveType.Cylinder); Destroy(d.GetComponent<Collider>());
        d.transform.SetParent(parent, false); d.transform.localPosition = new Vector3(0, at, 0);
        d.transform.localScale = new Vector3(radius * 2, length / 2, radius * 2);
        d.GetComponent<Renderer>().sharedMaterial = Pbr(c, c == Steel ? 0.7f : 0.35f);
    }

    void OnDestroy() { if (graph.IsValid()) graph.Destroy(); }

    void LateUpdate()
    {
        if (clip == null || !cam.enabled) return;
        if (playing) t += Time.deltaTime;
        play.SetTime(clip.length > 0 ? t % clip.length : 0); graph.Evaluate();
        foreach (var (obj, grip) in held) obj.SetPositionAndRotation(grip.position, grip.rotation);   // dumbbell centred in the fist
        if (barbell)   // the bar runs through the centre of both fists
            barbell.SetPositionAndRotation((gripL.position + gripR.position) / 2, Quaternion.FromToRotation(Vector3.up, gripR.position - gripL.position));
        var p = transform.position;
        // Kara faces +Z. 4 m at 30 deg FOV frames ~2.15 m: horns to hooves fill the panel.
        cam.transform.position = p + new Vector3(4f * Mathf.Sin(theta), 1.2f, 4f * Mathf.Cos(theta));
        cam.transform.LookAt(p + new Vector3(0, 1.0f, 0));
    }
}
