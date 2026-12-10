using System;
using System.Collections.Generic;
using UnityEngine;

// G-0 prototype (game-plan.md 7): Kara's gym seen from above (rubber floor, two walls), log a workout, earn Iron, place a squat rack.
// Builds itself at startup, so any empty scene works. Placeholder cubes until the Blender buildings come in.
public class Town : MonoBehaviour
{
    const int Grid = 12;
    public SaveData data;
    readonly Dictionary<Placed, GameObject> views = new();
    public Camera cam;
    public string placing;       // building id being placed, or null
    Hud hud; public Flow flow;

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void Boot() { if (!FindAnyObjectByType<Town>()) new GameObject("Town").AddComponent<Town>(); }

    void Start()
    {
        data = SaveData.Load();
        cam = Camera.main ? Camera.main : new GameObject("Main Camera") { tag = "MainCamera" }.AddComponent<Camera>();
        // Camera: closer isometric view, aimed so the gym sits in the band between the HUD and today's card
        cam.orthographic = true; cam.orthographicSize = 9.5f;
        var rot = Quaternion.Euler(38, 45, 0); var target = new Vector3(6.2f, 0.6f, 6.2f);
        cam.transform.SetPositionAndRotation(target - rot * Vector3.forward * 30f, rot);
        cam.transform.position += cam.transform.up * cam.orthographicSize * 0.02f; // push the room up the screen
        cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = new Color(0.45f, 0.72f, 0.36f);
        // soft, warm light with gentle shadows; ambient keeps the dark side readable
        var sun = FindAnyObjectByType<Light>() ?? new GameObject("Sun").AddComponent<Light>();
        sun.type = LightType.Directional; sun.transform.rotation = Quaternion.Euler(55, -20, 0);
        sun.color = new Color(1f, 0.96f, 0.9f); sun.intensity = 1.15f; sun.shadows = LightShadows.Soft; sun.shadowStrength = 0.45f;
        RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Trilight;
        RenderSettings.ambientSkyColor = new Color(0.75f, 0.78f, 0.85f); RenderSettings.ambientEquatorColor = new Color(0.6f, 0.6f, 0.58f); RenderSettings.ambientGroundColor = new Color(0.4f, 0.36f, 0.3f);
        var ground = Prop(PrimitiveType.Plane, new Vector3(Grid / 2f, 0, Grid / 2f), Vector3.one * Grid / 10f, new Color(0.8f, 0.62f, 0.45f), true, 0); // warm wood floor
        for (int i = 1; i < Grid; i++) // plank seams
            Prop(PrimitiveType.Cube, new Vector3(Grid / 2f, 0.003f, i), new Vector3(Grid, 0.004f, 0.04f), new Color(0.68f, 0.5f, 0.36f), false, 0);
        Outdoors();
        // back walls: slate with sky windows and the lime stripe, like the app's gym
        foreach (bool alongX in new[] { true, false })
        {
            var wp = alongX ? new Vector3(Grid / 2f, 2f, Grid + 0.15f) : new Vector3(Grid + 0.15f, 2f, Grid / 2f);
            Prop(PrimitiveType.Cube, wp, alongX ? new Vector3(Grid + 0.6f, 4, 0.3f) : new Vector3(0.3f, 4, Grid + 0.6f), new Color(0.96f, 0.9f, 0.78f));
            var inward = alongX ? new Vector3(0, 0, -0.16f) : new Vector3(-0.16f, 0, 0);
            Prop(PrimitiveType.Cube, wp + inward + Vector3.down * 1.1f, alongX ? new Vector3(Grid + 0.6f, 0.25f, 0.02f) : new Vector3(0.02f, 0.25f, Grid + 0.6f), new Color(0.78f, 1f, 0f), false, 0.015f);
            for (float t = 1.5f; t < Grid; t += 3f) // windows
                Prop(PrimitiveType.Cube, (alongX ? new Vector3(t, 2.6f, Grid) : new Vector3(Grid, 2.6f, t)) + inward * 0.2f, alongX ? new Vector3(2.2f, 1.6f, 0.04f) : new Vector3(0.04f, 1.6f, 2.2f), new Color(0.55f, 0.8f, 0.95f), false, 0.015f);
        }
        // fixed decor along the walls: plants in the corners, dumbbell racks, plate stacks
        foreach (var at in new[] { new Vector3(Grid - 0.7f, 0, Grid - 0.7f), new Vector3(0.7f, 0, Grid - 0.7f), new Vector3(Grid - 0.7f, 0, 0.7f) }) Plant(at);
        DumbbellRack(new Vector3(Grid / 2f + 2.5f, 0, Grid - 0.6f), true); DumbbellRack(new Vector3(Grid - 0.6f, 0, Grid / 2f - 2.5f), false);
        foreach (var at in new[] { new Vector3(3f, 0, Grid - 0.7f), new Vector3(Grid - 0.7f, 0, 3.5f) })
            for (int i = 0; i < 3; i++) Prop(PrimitiveType.Cylinder, at + Vector3.up * (0.04f + i * 0.08f), new Vector3(0.7f - i * 0.12f, 0.04f, 0.7f - i * 0.12f), new Color(0.15f, 0.15f, 0.17f));
        foreach (var p in data.buildings) Spawn(p);
        // Kara stands in the gym (dashboard Kara, public/models/kara.glb → Resources/Models/kara.fbx)
        var kara = Resources.Load<GameObject>("Models/kara");
        if (kara) { var k = Instantiate(kara, new Vector3(6.5f, 0, 4.5f), Quaternion.Euler(0, 200, 0)); k.transform.localScale = Vector3.one * 0.85f; k.name = "Kara"; k.AddComponent<Bob>(); }
        hud = Hud.Create(this); flow = Flow.Create(this);
    }

    static Shader toon;
    static GameObject Prop(PrimitiveType type, Vector3 pos, Vector3 scale, Color color, bool keepCollider = false, float outline = 0.03f)
    {
        var g = GameObject.CreatePrimitive(type); if (!keepCollider) Destroy(g.GetComponent<Collider>());
        g.transform.position = pos; g.transform.localScale = scale;
        toon ??= Shader.Find("Carabuff/Toon");
        var m = g.GetComponent<Renderer>().material; if (toon) m.shader = toon; m.color = color; m.SetFloat("_Outline", outline);
        return g;
    }
    // swap imported models to the cartoon shader, keeping their colour and texture
    static void Toonify(GameObject root)
    {
        toon ??= Shader.Find("Carabuff/Toon"); if (!toon) return;
        foreach (var r in root.GetComponentsInChildren<Renderer>())
            foreach (var m in r.materials)
            {
                var c = m.HasProperty("_Color") ? m.color : Color.white; var t = m.HasProperty("_MainTex") ? m.mainTexture : null;
                m.shader = toon; m.color = c; if (t) m.mainTexture = t; m.SetFloat("_Outline", 0.02f);
            }
    }
    // grass, a dirt path to the door, and a ring of round cartoon trees and bushes around the gym
    static void Outdoors()
    {
        Prop(PrimitiveType.Plane, new Vector3(Grid / 2f, -0.02f, Grid / 2f), Vector3.one * 6f, new Color(0.47f, 0.74f, 0.36f), false, 0);
        Prop(PrimitiveType.Cube, new Vector3(Grid / 2f, -0.01f, -6f), new Vector3(2.4f, 0.02f, 12f), new Color(0.88f, 0.74f, 0.5f), false, 0);
        Prop(PrimitiveType.Cube, new Vector3(-6f, -0.01f, Grid / 2f), new Vector3(12f, 0.02f, 2.4f), new Color(0.88f, 0.74f, 0.5f), false, 0);
        var rnd = new System.Random(7);
        for (int i = 0; i < 70; i++)
        {
            float a = (float)(rnd.NextDouble() * Mathf.PI * 2), d = 10f + (float)rnd.NextDouble() * 9f;
            var at = new Vector3(Grid / 2f + Mathf.Cos(a) * d, 0, Grid / 2f + Mathf.Sin(a) * d);
            if (Mathf.Abs(at.x - Grid / 2f) < 1.6f && at.z < 0) continue; // keep the paths clear
            if (Mathf.Abs(at.z - Grid / 2f) < 1.6f && at.x < 0) continue;
            float s = 0.8f + (float)rnd.NextDouble() * 0.7f;
            if (rnd.NextDouble() < 0.7) Tree(at, s, rnd.NextDouble() < 0.15); else Bush(at, s);
        }
    }
    static void Tree(Vector3 at, float s, bool autumn)
    {
        Prop(PrimitiveType.Cylinder, at + Vector3.up * 0.5f * s, new Vector3(0.3f, 0.5f, 0.3f) * s, new Color(0.55f, 0.36f, 0.24f));
        var leaf = autumn ? new Color(0.95f, 0.6f, 0.25f) : new Color(0.25f, 0.55f, 0.32f);
        Prop(PrimitiveType.Sphere, at + Vector3.up * 1.4f * s, new Vector3(1.5f, 1.3f, 1.5f) * s, leaf);
        Prop(PrimitiveType.Sphere, at + Vector3.up * 2.15f * s, new Vector3(1.0f, 0.95f, 1.0f) * s, leaf * 1.12f);
    }
    static void Bush(Vector3 at, float s)
    {
        Prop(PrimitiveType.Sphere, at + Vector3.up * 0.35f * s, new Vector3(1.1f, 0.7f, 1.1f) * s, new Color(0.33f, 0.64f, 0.3f));
        if (s > 1.1f) Prop(PrimitiveType.Sphere, at + new Vector3(0.3f, 0.6f, 0.2f) * s, Vector3.one * 0.35f * s, new Color(0.98f, 0.55f, 0.6f), false, 0.015f); // flower
    }
    static void Plant(Vector3 at)
    {
        Prop(PrimitiveType.Cylinder, at + Vector3.up * 0.3f, new Vector3(0.6f, 0.3f, 0.6f), new Color(0.93f, 0.52f, 0.25f));
        Prop(PrimitiveType.Sphere, at + Vector3.up * 0.95f, new Vector3(0.9f, 0.9f, 0.9f), new Color(0.3f, 0.62f, 0.3f));
        Prop(PrimitiveType.Sphere, at + new Vector3(0.15f, 1.45f, -0.1f), new Vector3(0.65f, 0.65f, 0.65f), new Color(0.36f, 0.7f, 0.34f));
    }
    static void DumbbellRack(Vector3 at, bool alongX)
    {
        var len = new Vector3(alongX ? 2.6f : 0.5f, 0.08f, alongX ? 0.5f : 2.6f);
        Prop(PrimitiveType.Cube, at + Vector3.up * 0.45f, len, new Color(0.75f, 1f, 0.1f));
        Prop(PrimitiveType.Cube, at + Vector3.up * 0.8f, len, new Color(0.75f, 1f, 0.1f));
        foreach (float e in new[] { -1.25f, 1.25f }) Prop(PrimitiveType.Cube, at + (alongX ? new Vector3(e, 0.45f, 0) : new Vector3(0, 0.45f, e)), new Vector3(0.08f, 0.9f, 0.08f), new Color(0.3f, 0.32f, 0.36f));
        for (int row = 0; row < 2; row++) for (float t = -1f; t <= 1.01f; t += 0.4f)
            {
                var c = at + Vector3.up * (0.56f + row * 0.35f) + (alongX ? new Vector3(t, 0, 0) : new Vector3(0, 0, t));
                Prop(PrimitiveType.Sphere, c, Vector3.one * 0.18f, row == 0 ? new Color(0.2f, 0.45f, 0.85f) : new Color(0.15f, 0.16f, 0.2f));
            }
    }

    void Spawn(Placed p)
    {
        var def = BuildingDefs.Get(p.id);
        var center = new Vector3(p.x + def.size / 2f, 0, p.y + def.size / 2f);
        var model = Resources.Load<GameObject>("Models/" + p.id); // Blender models (assets-src/gym_equipment.py)
        GameObject go;
        if (model)
        {
            go = Instantiate(model, center, Quaternion.Euler(0, 180, 0)); // front faces the camera
        }
        else
        { // fallback block
            go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            float h = 0.6f + 0.4f * p.level;
            go.transform.position = center + Vector3.up * h / 2; go.transform.localScale = new Vector3(def.size * 0.9f, h, def.size * 0.9f);
            go.GetComponent<Renderer>().material.color = def.color;
        }
        if (model) Toonify(go);
        go.name = def.name;
        views[p] = go;
    }

    bool Free(int x, int y, int size)
    {
        if (x < 0 || y < 0 || x + size > Grid || y + size > Grid) return false;
        foreach (var b in data.buildings)
        {
            int s = BuildingDefs.Get(b.id).size;
            if (x < b.x + s && b.x < x + size && y < b.y + s && b.y < y + size) return false;
        }
        return true;
    }

    void Update()
    {
        if (placing == null || !Input.GetMouseButtonDown(0) || hud.OverUi(Input.mousePosition) || flow.IsOpen) return;
        var ray = cam.ScreenPointToRay(Input.mousePosition);
        if (!new Plane(Vector3.up, 0).Raycast(ray, out float d)) return;
        var hit = ray.GetPoint(d); var def = BuildingDefs.Get(placing);
        int x = Mathf.FloorToInt(hit.x - def.size / 2f + 0.5f), y = Mathf.FloorToInt(hit.z - def.size / 2f + 0.5f);
        if (!Free(x, y, def.size)) { Say("No room there"); return; }
        if (!data.bank.Pay(def.cost)) { Say("Not enough Iron. Go train!"); placing = null; return; }
        var p = new Placed { id = placing, x = x, y = y, readyAtUnix = Now + def.buildSeconds };
        data.buildings.Add(p); Spawn(p); data.Save(); placing = null; Say(def.name + " placed"); hud.Refresh();
    }

    static long Now => DateTimeOffset.UtcNow.ToUnixTimeSeconds();
    public void Say(string t) => hud?.Toast(t);
    public void RefreshHud() => hud?.Refresh();

    // Workout → resources, XP (1 per Iron) and the streak day. Returns the summary line.
    public void FinishWorkout(List<LoggedSet> sets, int cardio)
    {
        string today = DateTime.Now.ToString("yyyy-MM-dd");
        if (data.ironDay != today) { data.ironDay = today; data.ironToday = 0; }
        var got = WorkoutRewards.For(sets, cardio, data.ironToday);
        foreach (var g in got) data.bank.Add(g.Key, g.Value);
        data.ironToday += got[Res.Iron];
        data.xp += got[Res.Iron] + got[Res.Energy] / 2;
        if ((sets.Count > 0 || cardio > 0) && !data.workoutDays.Contains(today)) data.workoutDays.Add(today);
        data.Save(); hud.Refresh();
        Say($"+{got[Res.Iron]} Iron  +{got[Res.Energy]} Energy  +{got[Res.Coins]} Coins");
    }

    // Build timers float over the equipment (kept on IMGUI: tiny and world-positioned).
    void OnGUI()
    {
        var st = new GUIStyle(GUI.skin.label) { fontSize = 22, fontStyle = FontStyle.Bold, alignment = TextAnchor.MiddleCenter };
        foreach (var p in data.buildings)
            if (p.readyAtUnix > Now && views.TryGetValue(p, out var v))
            {
                var sp = cam.WorldToScreenPoint(v.transform.position + Vector3.up * 2.6f);
                GUI.Label(new Rect(sp.x - 50, Screen.height - sp.y - 15, 100, 30), $"{p.readyAtUnix - Now}s", st);
            }
    }
}

// Kara's idle: a gentle breathing bob and sway.
public class Bob : MonoBehaviour
{
    Vector3 p0; float r0;
    void Start() { p0 = transform.position; r0 = transform.eulerAngles.y; }
    void Update() { float t = Time.time; transform.position = p0 + Vector3.up * Mathf.Abs(Mathf.Sin(t * 2f)) * 0.06f; transform.rotation = Quaternion.Euler(0, r0 + Mathf.Sin(t * 0.7f) * 12f, 0); }
}
