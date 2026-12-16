using System;
using System.Collections.Generic;
using Carabuff.Engine;
using UnityEngine;

// Kara's gym seen from above. Train → earn Iron → place and upgrade equipment (Engine/Gym.cs). The placed pieces live in
// the log's save (db.game.gym); the room dresses itself by growth stage (empty → starting → filling → full, docs 04).
// Builds itself at startup, so any empty scene works. 2D isometric sprites (Resources/Gym); a placeholder block if one is missing.
public class Town : MonoBehaviour
{
    const int Grid = 12;
    static Db Db => Store.Db;
    readonly Dictionary<GymPiece, GameObject> views = new();
    int dressedStage = -1; Light sun;
    public Camera cam;
    public string placing;       // building id being placed, or null
    Hud hud; public Flow flow; public Hud Hud => hud;
    public static readonly Vector3 KaraSpot = new(6.5f, 0, 4.5f);
    public void KaraMood(string mood) => hud?.SetMood(mood);

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void Boot() { if (!FindAnyObjectByType<Town>()) new GameObject("Town").AddComponent<Town>(); }

    // 2D isometric gym (owner, 2026-12-11): a pre-drawn dark + lime room and one sprite per piece, all rendered in Blender by
    // assets-src/iso_sprite.py at the same true-isometric angle and one pixels-per-unit, so they sit exactly on this 12x12 grid.
    // sprite sizes in world units (the Blender ortho scale each was rendered at); the import may resize the texture
    const float RoomUnits = 21f, PieceUnits = 6f;
    static readonly Vector3 Mid = new(Grid / 2f, 0, Grid / 2f);
    void Start()
    {
        Reminders.StreakSaver(Store.Db); // an app update or force-stop clears scheduled notices, so rebuild them on every launch
        cam = Camera.main ? Camera.main : new GameObject("Main Camera") { tag = "MainCamera" }.AddComponent<Camera>();
        // true isometric, matching the sprites; the whole room fits the width and sits in the band between the HUD and today's card
        // fit the room (17.8 units wide, ~12 tall) into the band between the HUD and today's card (about 28% of the screen height)
        cam.orthographic = true; cam.orthographicSize = Mathf.Max(23f, 17.8f / (2f * Mathf.Max(0.3f, (float)Screen.width / Screen.height)));
        var rot = Quaternion.Euler(35.264f, 45, 0); var target = Mid + Vector3.up * 1.0f;
        cam.transform.SetPositionAndRotation(target - rot * Vector3.forward * 60f, rot);
        cam.transform.position -= cam.transform.up * cam.orthographicSize * 0.30f; // room centre at ~35% from the top
        cam.nearClipPlane = 0.1f; cam.farClipPlane = 200f;
        cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = new Color(0.07f, 0.075f, 0.09f);
        sun = FindAnyObjectByType<Light>() ?? new GameObject("Sun").AddComponent<Light>(); // lights Kara (3D)
        sun.type = LightType.Directional; sun.transform.rotation = Quaternion.Euler(50, -30, 0); sun.shadows = LightShadows.None;
        RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Flat; RenderSettings.ambientLight = new Color(0.55f, 0.58f, 0.62f);
        // floor collider for taps (the room itself is a picture)
        var floor = GameObject.CreatePrimitive(PrimitiveType.Plane); floor.transform.position = Mid; floor.transform.localScale = Vector3.one * Grid / 10f;
        Destroy(floor.GetComponent<Renderer>());
        room = Billboard("room", Mid, 50f); // far behind everything along the view, so Kara and pieces always draw over it
        WarmGlow(); // soft amber light pool behind the room
        foreach (var p in Db.game.gym) Spawn(p);
        Dress();
        // Kara stands in the room as the 2D figure (Hud draws her at KaraSpot), like the demos. The 3D model is retired.
        hud = Hud.Create(this); flow = Flow.Create(this);
    }
    SpriteRenderer room;
    // Warm radial glow behind the room (made in code, no baked asset): a camera-facing sprite pushed behind the room sprite.
    void WarmGlow()
    {
        const int n = 128; var tex = new Texture2D(n, n, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp };
        for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) { float d = Mathf.Clamp01(Vector2.Distance(new(x + 0.5f, y + 0.5f), new(n / 2f, n / 2f)) / (n / 2f)); float a = Mathf.Pow(1 - d, 2.2f); tex.SetPixel(x, y, new Color(1, 1, 1, a)); }
        tex.Apply();
        var g = new GameObject("warm_glow"); var sr = g.AddComponent<SpriteRenderer>(); sr.sprite = Sprite.Create(tex, new Rect(0, 0, n, n), new Vector2(0.5f, 0.5f), n);
        sr.color = new Color(1f, 0.62f, 0.25f, 0.32f); sr.sortingOrder = -100;
        g.transform.rotation = cam.transform.rotation; g.transform.position = Mid + Vector3.up * 1.5f + cam.transform.forward * 70f; g.transform.localScale = Vector3.one * 34f;
    }

    // A camera-facing sprite whose centre is the floor point `at` (sprites are rendered centred on their footprint).
    // push > 0 slides it away along the view: invisible in an orthographic view, but it changes what draws on top.
    SpriteRenderer Billboard(string id, Vector3 at, float push = 0, Transform parent = null)
    {
        var tex = Resources.Load<Texture2D>("Gym/" + id); if (!tex) return null;
        var g = new GameObject("sprite_" + id); if (parent) g.transform.SetParent(parent, false);
        g.transform.SetPositionAndRotation(at + cam.transform.forward * push, cam.transform.rotation);
        var sr = g.AddComponent<SpriteRenderer>();
        sr.sprite = Sprite.Create(tex, new Rect(0, 0, tex.width, tex.height), new Vector2(0.5f, 0.5f), tex.width / (id == "room" ? RoomUnits : PieceUnits));
        return sr;
    }

    static Shader toon;
    // Growth stages (docs 04): empty → starting → filling → full. The room picture brightens a little per stage.
    public void Dress()
    {
        int stage = Gym.Stage(Db); if (stage == dressedStage) return; dressedStage = stage;
        if (room) room.color = Color.Lerp(new Color(0.72f, 0.74f, 0.78f), Color.white, stage / 3f);
        sun.intensity = 1.0f + 0.07f * stage;
    }

    static GameObject Prop(PrimitiveType type, Vector3 pos, Vector3 scale, Color color, bool keepCollider = false, float outline = 0.03f)
    {
        var g = GameObject.CreatePrimitive(type); if (!keepCollider) Destroy(g.GetComponent<Collider>());
        g.transform.position = pos; g.transform.localScale = scale;
        toon ??= Shader.Find("Carabuff/Toon");
        var m = g.GetComponent<Renderer>().material; if (toon) m.shader = toon; m.color = color; m.SetFloat("_Outline", outline);
        return g;
    }
    void Spawn(GymPiece p, bool drop = false)
    {
        if (views.TryGetValue(p, out var old)) Destroy(old);
        var def = Gym.Get(p.id); if (def == null) return;
        var center = new Vector3(p.x + def.size / 2f, 0, p.y + def.size / 2f);
        var root = new GameObject(def.name); root.transform.position = center;
        if (!Billboard(p.id, center, 0, root.transform))
        { // no sprite yet: steel block with a lime top
            float h = 0.7f + 0.15f * def.size;
            Prop(PrimitiveType.Cube, center + Vector3.up * h / 2, new Vector3(def.size * 0.8f, h, def.size * 0.8f), new Color(0.24f, 0.27f, 0.32f)).transform.SetParent(root.transform, true);
            Prop(PrimitiveType.Cube, center + Vector3.up * (h + 0.04f), new Vector3(def.size * 0.8f, 0.08f, def.size * 0.8f), new Color(0.78f, 1f, 0f), false, 0.01f).transform.SetParent(root.transform, true);
        }
        root.transform.localScale = Vector3.one * (1f + 0.06f * (p.level - 1)); // upgrades grow the piece a little
        views[p] = root;
        if (drop && !Ui.ReduceMotion) StartCoroutine(DropIn(root.transform));
    }
    // A new piece drops into the room with a small bounce.
    static System.Collections.IEnumerator DropIn(Transform t)
    {
        var end = t.position; float k = 0;
        while (k < 1 && t) { k = Mathf.Min(1, k + Time.deltaTime / 0.45f); t.position = end + Vector3.up * 6f * (1 - Ui.Back(k)); yield return null; }
        if (t) t.position = end;
    }

    bool Free(int x, int y, int size)
    {
        if (x < 0 || y < 0 || x + size > Grid || y + size > Grid) return false;
        foreach (var b in Db.game.gym)
        {
            int s = Gym.Get(b.id)?.size ?? 1;
            if (x < b.x + s && b.x < x + size && y < b.y + s && b.y < y + size) return false;
        }
        return true;
    }

    GymPiece At(Vector3 hit) // the placed piece covering this floor point, if any
    {
        foreach (var b in Db.game.gym) { int s = Gym.Get(b.id)?.size ?? 1; if (hit.x >= b.x && hit.x < b.x + s && hit.z >= b.y && hit.z < b.y + s) return b; }
        return null;
    }

    void Update()
    {
        if (!Input.GetMouseButtonDown(0) || hud.OverUi(Input.mousePosition) || flow.IsOpen) return;
        var ray = cam.ScreenPointToRay(Input.mousePosition);
        if (!new Plane(Vector3.up, 0).Raycast(ray, out float d)) return;
        var hit = ray.GetPoint(d);
        if (placing == null) { var tapped = At(hit); if (tapped != null) flow.OpenPiece(tapped.id); return; }
        var def = Gym.Get(placing);
        int x = Mathf.FloorToInt(hit.x - def.size / 2f + 0.5f), y = Mathf.FloorToInt(hit.z - def.size / 2f + 0.5f);
        if (!Free(x, y, def.size)) { Say("No room there. Tap an empty spot."); return; }
        var why = Gym.WhyNotBuild(Db, Dates.Today(), placing); if (why != null) { Say(why); placing = null; hud.Refresh(); return; }
        var p = Gym.Build(Db, Dates.Today(), placing, x, y, Now); Store.Save();
        Spawn(p, true); placing = null; Dress(); Say($"{def.name} is being built"); hud.Refresh();
    }

    // After an upgrade: redraw that piece and the room.
    public void Rebuilt(string id) { var p = Gym.Piece(Db, id); if (p != null) Spawn(p, true); Dress(); hud.Refresh(); }

    public static long Now => DateTimeOffset.UtcNow.ToUnixTimeSeconds();
    public void Say(string t) => hud?.Toast(t);
    public void RefreshHud() { hud?.Refresh(); Reminders.StreakSaver(Store.Db); } // every log change passes here

    // Called after something was added to the log: Iron is derived, so just measure the change and refresh.
    public int Earned(int ironBefore) { hud?.Refresh(); return Gym.Iron(Db, Dates.Today()) - ironBefore; }
    public static string IronNote(int got) => got > 0 ? $" · +{got} Iron" : "";

    // Build timers float over the equipment (kept on IMGUI: tiny and world-positioned).
    void OnGUI()
    {
        var st = new GUIStyle(GUI.skin.label) { fontSize = 22, fontStyle = FontStyle.Bold, alignment = TextAnchor.MiddleCenter };
        st.normal.textColor = new Color(0.78f, 1f, 0f);
        long now = Now;
        foreach (var p in Db.game.gym)
            if (p.readyAt > now && views.TryGetValue(p, out var v))
            {
                var sp = cam.WorldToScreenPoint(v.transform.position + Vector3.up * 2.6f); long left = p.readyAt - now;
                GUI.Label(new Rect(sp.x - 60, Screen.height - sp.y - 15, 120, 30), left >= 60 ? $"{left / 60}m {left % 60}s" : $"{left}s", st);
            }
    }
}
