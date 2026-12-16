using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using Newtonsoft.Json;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;
#if UNITY_ANDROID
using UnityEngine.Android;
#endif

// M8 extras (port of Settings.jsx, FlexPoses.jsx and FormCheck.jsx): settings, reminders, calendar file, backup
// and restore, flex poses with progress photos, and the camera squat form check.
public partial class Flow
{
    public void OpenSettings() => SettingsScreen();
    void ShareElement(VisualElement e, string name, string text) => StartCoroutine(Share.Element(e, name, text));

    VisualElement Toggle(string label, string sub, bool on, Action<bool> set, string info = null)
    {
        var r = Row(Card(false, true)); r.style.marginBottom = 8;
        var col = new VisualElement(); col.style.flexGrow = 1; col.style.flexShrink = 1;
        if (info == null) col.Add(Para(label, 15)); else { var lr = Row(); lr.Add(Para(label, 15)); var d = InfoDot(label, info); d.style.marginLeft = 0; lr.Add(d); col.Add(lr); } if (sub != null) col.Add(Sub(sub)); r.Add(col);
        r.Add(Pill(on ? "On" : "Off", on, () => set(!on)));
        return r;
    }

    // Icon for a Settings section or list row, by its label (art from icon-lab/settings-row.html and the earlier rows).
    static readonly Dictionary<string, string> RowIcons = new()
    {
        ["Profile"] = "person", ["Training"] = "tpl_gym", ["Sound and feel"] = "speaker", ["Reminders"] = "bell", ["Health and safety"] = "heart_shield",
        ["Backup"] = "cloud_up", ["More"] = "more_dots", ["Avatar"] = "kara_bust", ["Add plan to my calendar"] = "calendar", ["Health check"] = "clip_heart",
        ["Save a backup"] = "import_plan", ["Restore from copied backup"] = "restore", ["Import from Strong or Hevy"] = "import_plan", ["Take a break"] = "bandage", ["Import a plan from family"] = "import_plan",
        ["Squat form check (camera)"] = "camera", ["Daily quests"] = "target", ["Search"] = "search", ["Coach"] = "coach", ["Flex poses & progress photos"] = "camera", ["Stats and lifts"] = "chart",
    };
    static VisualElement RowArt(string label, float size) => RowIcons.TryGetValue(label, out var ic) ? Icon(ic, size) : IconSlot(size);
    // Settings: one card per group, each headed by an icon and a title; links are list rows.
    VisualElement Section(VisualElement body, string title)
    {
        var head = Row(); head.style.alignItems = Align.Center; head.style.marginTop = 14; head.style.marginBottom = 8;
        head.Add(RowArt(title, 26)); var l = Strong(title, 16, Ink); l.style.marginLeft = 10; head.Add(l); body.Add(head);
        var c = Card(false, true); Pad(c, 6, 12); body.Add(c); return c;
    }
    VisualElement LinkRow(string label, Action click, bool last = false) => LinkRow(label, null, click, last);
    // List row: icon slot (art TBD), title with an optional grey line under it, chevron; thin divider unless last.
    VisualElement LinkRow(string label, string sub, Action click, bool last = false, VisualElement art = null)
    {
        var r = new Button(() => { Fx.Play("tap"); click?.Invoke(); }) { text = "" }; Row(r); r.style.alignItems = Align.Center; Pad(r, 10, 2); r.style.marginLeft = r.style.marginRight = 0; r.style.marginTop = r.style.marginBottom = 0;
        r.style.backgroundColor = Color.clear; Outline(r, 0, Color.clear); if (!last) { r.style.borderBottomWidth = 1; r.style.borderBottomColor = new Color(1, 1, 1, 0.07f); }
        r.Add(art ?? RowArt(label, 30)); var col = new VisualElement(); col.style.flexGrow = 1; col.style.flexShrink = 1; col.style.marginLeft = 12;
        var l = Para(label, 15); l.style.unityTextAlign = TextAnchor.MiddleLeft; col.Add(l); if (sub != null) { var s = Sub(sub); s.style.unityTextAlign = TextAnchor.MiddleLeft; col.Add(s); }
        r.Add(col); if (click != null) r.Add(Strong("›", 22, Muted)); return r;
    }
    VisualElement OldLinkRow(string label, Action click, bool last = false)
    {
        var r = new Button(() => { Fx.Play("tap"); click(); }) { text = "" }; Row(r); r.style.alignItems = Align.Center; Pad(r, 10, 2); r.style.marginLeft = r.style.marginRight = 0; r.style.marginTop = r.style.marginBottom = 0;
        r.style.backgroundColor = Color.clear; Outline(r, 0, Color.clear); if (!last) { r.style.borderBottomWidth = 1; r.style.borderBottomColor = new Color(1, 1, 1, 0.07f); }
        r.Add(IconSlot(30)); var l = Para(label, 15); l.style.flexGrow = 1; l.style.marginLeft = 12; l.style.unityTextAlign = TextAnchor.MiddleLeft; r.Add(l); r.Add(Strong("›", 22, Muted)); return r;
    }
    void HealthScreen()
    {
        var db = Store.Db; var p = db.profile; var (body, bottom) = Frame("Health check", SettingsScreen);
        body.Add(Sub("Stays on this phone. A yes turns on gentle mode.")); body.Add(Gap(6));
        p.screener ??= new(); bool neededGentle = Safety.NeedsGentle(p.screener);
        HealthFields(body, p.screener, () =>
        {   // a new "yes" that needs gentle mode turns it on (Settings.jsx); a "no" never turns it off
            if (Safety.NeedsGentle(p.screener) && !neededGentle) { p.gentleMode = true; db.plan = PlanBuilder.Build(p); toaster.Show("Gentle mode is on. Check with a doctor before hard training.", ToastKind.Warn); }
            Store.Save(); HealthScreen();
        });
        body.Add(Gap(6)); body.Add(Sub("Carabuff gives general guidance, not medical advice."));
    }
    void SettingsScreen()
    {
        var db = Store.Db; var p = db.profile; var (body, bottom) = Frame("Settings", Close);
        void Save() { Store.Save(); SettingsScreen(); }

        var you = Section(body, "Profile");
        you.Add(Field("Name", p.name, v => { p.name = v; Store.Save(); }));
        var u = Row(); u.style.alignItems = Align.Center; u.style.marginTop = 8; var ul = Para("Units", 15); ul.style.flexGrow = 1; u.Add(ul);
        u.Add(Spaced(Pill("kg", p.units == "kg", () => { p.units = "kg"; Save(); }), 6, 0)); u.Add(Pill("lb", p.units == "lb", () => { p.units = "lb"; Save(); })); you.Add(u);
        var du = Row(); du.style.alignItems = Align.Center; du.style.marginTop = 8; du.style.marginBottom = 6; var dl = Para("Distance", 15); dl.style.flexGrow = 1; du.Add(dl);
        du.Add(Spaced(Pill("km", DistUnit == "km", () => { p.dist = "km"; Save(); }), 6, 0)); du.Add(Pill("mi", DistUnit == "mi", () => { p.dist = "mi"; Save(); })); you.Add(du);
        you.Add(LinkRow("Avatar", OpenAvatar, true));

        var tr = Section(body, "Training");
        tr.Add(Toggle("Gentle mode", "Gentle moves only, longer rests.", p.gentleMode, v => { p.gentleMode = v; db.plan = PlanBuilder.Build(p); Save(); },
            "Gentle mode builds your plan from easier moves with longer rests, so you can train safely while your body needs it."));
        tr.Add(Toggle("Quiet mode", "Swap free weights for machines where possible.", p.quietMode, v => { p.quietMode = v; Save(); },
            "Quiet mode picks machines over barbells and dumbbells where it can, for a calmer session."));
        tr.Add(Toggle("Advanced mode", "Log RPE per set", p.advanced, v => { p.advanced = v; Save(); },
            "Advanced mode lets you rate how hard each set felt, on a 1 to 10 scale (RPE)."));

        var fx = Section(body, "Sound and feel");
        fx.Add(Toggle("Sounds", "Little sounds for taps, sets and rest", p.sound != false, v => { p.sound = v; Save(); }));
        fx.Add(Toggle("Kara speaks warnings", "Reads warnings aloud", p.speech != false, v => { p.speech = v; Save(); }));
        fx.Add(Toggle("Vibration", "A buzz for sets, rest and rewards", p.haptics != false, v => { p.haptics = v; Save(); }));

        var rm = Section(body, "Reminders");
        rm.Add(Toggle("Workout reminders", $"On training days at {p.remindAt}.", p.reminders, v => { p.reminders = v; Reminders.Set(db, v, p.remindAt); toaster.Show(v ? "Reminders on. Kara will nudge you." : "Reminders off.", v ? ToastKind.Success : ToastKind.Info); Save(); }));
        var times = Row(); times.style.marginBottom = 8;
        foreach (var t in new[] { "07:00", "12:00", "18:00", "20:00" }) { var b = Pill(t, p.remindAt == t, () => { p.remindAt = t; if (p.reminders) Reminders.Set(db, true, t); Save(); }); b.style.flexGrow = 1; times.Add(Spaced(b, 6, 0)); }
        rm.Add(times);
        rm.Add(Toggle("Evening streak saver", "8:30 pm on a missed day", p.streakNudge != false, v => { p.streakNudge = v; Store.Save(); Reminders.StreakSaver(db); SettingsScreen(); }));
        rm.Add(LinkRow("Add plan to my calendar", () => Share.File(Share.Write("carabuff-plan.ics", Ics.Build(db.plan, Dates.WeekStart(Dates.Today()), p.remindAt)), "Carabuff plan"), true));

        var hs = Section(body, "Health and safety");
        hs.Add(LinkRow("Health check", HealthScreen, true));

        var bk = Section(body, "Backup");
        bk.Add(Sub("Everything lives on this phone. Save a backup now and then (it works with the web app too)."));
        bk.Add(LinkRow("Save a backup", () => { db.lastBackup = DateTime.UtcNow.ToString("o"); Store.Save(); Share.File(Share.Write($"carabuff-backup-{Dates.Today()}.json", Store.Export()), "Carabuff backup"); }));
        bk.Add(LinkRow("Restore from copied backup", () => Confirm(root, "Restore this backup?", "Copy the backup file's text first. It replaces everything on this phone.", "Restore", "Cancel", ok =>
        {
            if (!ok) return;
            try { Store.Import(GUIUtility.systemCopyBuffer); town.RefreshHud(); toaster.Show("Backup restored.", ToastKind.Success); SettingsScreen(); }
            catch (Exception e) { toaster.Show(e.Message, ToastKind.Warn); }
        })));
        bk.Add(LinkRow("Import from Strong or Hevy", "Copy the CSV export's text, then tap", () =>
        {
            try
            {
                var db = Store.Db; var r = CsvImport.Read(GUIUtility.systemCopyBuffer, Library.All, db.profile.units ?? "kg");
                var have = new HashSet<string>(db.sessions.Select(s => s.date + "|" + s.title)); var add = r.sessions.Where(s => !have.Contains(s.date + "|" + s.title)).ToList();
                if (add.Count == 0) { toaster.Show(r.unknown.Count > 0 ? $"No matching exercises. Unknown: {string.Join(", ", r.unknown.Take(3))}" : "Nothing new to import.", ToastKind.Warn); return; }
                Confirm(root, $"Import {add.Count} workouts?", $"{r.sets} sets matched." + (r.unknown.Count > 0 ? $" {r.unknown.Count} exercises we don't have yet are skipped ({string.Join(", ", r.unknown.Take(3))}…)." : ""), "Import", "Cancel", ok =>
                {
                    if (!ok) return; db.sessions.AddRange(add); db.sessions.Sort((a, b) => string.CompareOrdinal(a.date, b.date)); Store.Save(); town.RefreshHud(); toaster.Show($"Imported {add.Count} workouts.", ToastKind.Success);
                });
            }
            catch (Exception e) { toaster.Show(e.Message, ToastKind.Warn); }
        }, true));

        var more = Section(body, "More");
        more.Add(LinkRow("Take a break", BreakScreen));
        more.Add(LinkRow("Import a plan from family", ImportScreen));
        more.Add(LinkRow("Squat form check (camera)", FormCheckScreen, true));
        body.Add(Gap(10)); body.Add(Sub("Carabuff gives general guidance, not medical advice."));
    }

    // ---- flex poses + progress photos ----
    class FlexPose { public string id, name, view; public bool core; public string[] tips; }
    string flexPose; // which pose the camera is shooting
    static string PhotoDir => System.IO.Path.Combine(Application.persistentDataPath, "photos");
    // Photos for one pose, oldest first (file name: pose_yyyy-MM-dd_HHmmss.png).
    static string[] PosePhotos(string id) => System.IO.Directory.Exists(PhotoDir) ? System.IO.Directory.GetFiles(PhotoDir, id + "_*.png").OrderBy(x => x, StringComparer.Ordinal).ToArray() : new string[0];
    static VisualElement PhotoThumb(string file, string label)
    {
        var col = new VisualElement(); col.style.flexGrow = 1; col.style.flexBasis = 0; col.style.marginRight = 8;
        var img = new VisualElement(); img.style.height = 200; Radius(img, 16); img.style.backgroundColor = Steel;
        var tex = new Texture2D(2, 2); if (tex.LoadImage(System.IO.File.ReadAllBytes(file))) { img.style.backgroundImage = tex; img.style.backgroundSize = new BackgroundSize(BackgroundSizeType.Cover); }
        col.Add(img); var n = System.IO.Path.GetFileNameWithoutExtension(file); var d = n.Substring(n.IndexOf('_') + 1, 10);
        var l = Sub($"{label} · {d}"); l.style.unityTextAlign = TextAnchor.MiddleCenter; l.style.marginTop = 4; col.Add(l); return col;
    }
    void FlexScreen()
    {
        var (body, _) = Frame("Flex poses", Close);
        var poses = JsonConvert.DeserializeObject<FlexList>(Resources.Load<TextAsset>("Data/flex").text).items;
        // when the next round is due: 28 days after the last photo
        var last = Store.Db.photoLog.Select(p => p.date).OrderBy(d => d, StringComparer.Ordinal).LastOrDefault();
        int due = last == null ? 0 : Math.Max(0, 28 - (int)(Dates.Parse(Dates.Today()) - Dates.Parse(last)).TotalDays);
        var hc = Card(true, true); hc.style.marginBottom = 12; var hr = Row(); hr.style.alignItems = Align.Center; hr.Add(Slot("camera", 48, 0.8f));
        var hcol = new VisualElement(); hcol.style.marginLeft = 12; hcol.style.flexShrink = 1;
        hcol.Add(Strong(due == 0 ? "Photo day! Take all four" : $"Next photos in {due} days", 18, due == 0 ? Volt : Ink));
        var hs = Sub("Same spot, same light, same time of day, so the change you see is real. Photos stay on this phone."); hs.style.whiteSpace = WhiteSpace.Normal; hcol.Add(hs); hr.Add(hcol); hc.Add(hr); body.Add(hc);
        foreach (var f in poses)
        {
            var c = Card(false, true); c.style.marginBottom = 12;
            var r = Row(); r.style.alignItems = Align.Center; var n = Strong(f.name, 18, Ink); n.style.flexGrow = 1; r.Add(n); r.Add(Chip(f.view, true)); c.Add(r);
            var stage = new VisualElement(); stage.style.height = 240; stage.style.marginTop = 10; Radius(stage, 18); stage.style.backgroundImage = Grad(Hex(0x22301A), Hex(0x15181D)); Outline(stage, 1, new Color(1, 1, 1, 0.06f)); Center(stage); stage.style.overflow = Overflow.Hidden;
            var k = new Kara2D(null, 220, "flex_" + f.id); k.style.width = k.style.height = 220; k.pickingMode = PickingMode.Ignore; stage.Add(k); stage.RegisterCallback<ClickEvent>(_ => ShowFlex(f)); c.Add(stage);
            for (int i = 0; i < f.tips.Length; i++)
            {
                var tr = Row(); tr.style.alignItems = Align.Center; tr.style.marginTop = 10;
                var dot = Box(28, 28, Volt, 14); Center(dot); dot.Add(Strong((i + 1).ToString(), 14, Navy)); tr.Add(dot);
                var t = Para(f.tips[i], 15); t.style.marginLeft = 12; t.style.flexShrink = 1; tr.Add(t); c.Add(tr);
            }
            var shots = PosePhotos(f.id);
            if (shots.Length > 0)
            {
                var pr = Row(); pr.style.marginTop = 12; pr.style.marginRight = -8;
                if (shots.Length > 1) pr.Add(PhotoThumb(shots[0], "First")); pr.Add(PhotoThumb(shots[^1], shots.Length > 1 ? "Latest" : "Your photo")); c.Add(pr);
            }
            var id = f.id; var take = Btn("Take photo (5 s timer)", Kind.Soft, () => { flexPose = id; CameraScreen(photo: true); }, true); take.style.marginTop = 12; c.Add(take);
            body.Add(c);
        }
    }
    class FlexList { public FlexPose[] items; }
    // ================= Kara demo (one component, 3D only) =================
    // Normal: a full-width square inline. Expanded: floats large over a dimmed backdrop (✕ returns).
    // Minimized: − shrinks the inline square so the rest of the screen is free; restore brings it back.
    // No 3D clip yet: an empty placeholder square (TODO Kara demo art). Motion: UI Toolkit transitions, off with ReduceMotion.
    static bool demoMin; object demoOwner; string inlineDemo;
    const float MinDemo = 96;

    static VisualElement Overlay(VisualElement e) { e.style.position = Position.Absolute; e.style.left = e.style.right = e.style.top = e.style.bottom = 0; return e; }
    static Button Corner(VisualElement icon, Action click)
    {
        var b = new Button(() => { Fx.Play("tap"); click(); }) { text = "" }; b.style.position = Position.Absolute; b.style.width = b.style.height = 36; Radius(b, 18);
        b.style.marginLeft = b.style.marginRight = b.style.marginTop = b.style.marginBottom = 0; Pad(b, 0, 0); Outline(b, 0, Color.clear);
        b.style.backgroundColor = new Color(0.17f, 0.2f, 0.24f, 0.9f); Outline(b, 1, new Color(1, 1, 1, 0.12f)); Center(b); icon.pickingMode = PickingMode.Ignore; b.Add(icon); Press(b); return b;
    }
    static VisualElement Dash(float size = 18)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size;
        e.generateVisualContent += ctx => { var p = ctx.painter2D; p.strokeColor = Volt; p.lineWidth = 2.6f; p.lineCap = LineCap.Round; p.BeginPath(); p.MoveTo(new(4, size / 2)); p.LineTo(new(size - 4, size / 2)); p.Stroke(); };
        return e;
    }
    // The square itself: live 3D Kara (drag to turn) or the placeholder.
    VisualElement DemoFace(string id, bool live)
    {
        var face = new VisualElement(); face.style.overflow = Overflow.Hidden; Overlay(face); Radius(face, 22);
        var clip = Demo3D.ClipFor(id);
        if (clip == null || !live) { face.style.backgroundImage = Grad(Hex(0x2C323D), Hex(0x1A1E25)); Outline(face, 1, new Color(1, 1, 1, 0.10f)); return face; } // TODO Kara demo art
        var st = Demo3D.Get(); face.style.backgroundImage = Background.FromRenderTexture(st.Texture);
        float lastX = 0; bool drag = false; // drag sideways to walk around Kara
        face.RegisterCallback<PointerDownEvent>(e => { drag = true; lastX = e.position.x; });
        face.RegisterCallback<PointerMoveEvent>(e => { if (drag) { st.theta += (e.position.x - lastX) * 0.012f; lastX = e.position.x; } });
        face.RegisterCallback<PointerUpEvent>(_ => drag = false); face.RegisterCallback<PointerLeaveEvent>(_ => drag = false);
        return face;
    }
    void PlayDemo(string id, object owner) { var c = Demo3D.ClipFor(id); if (c == null) return; demoOwner = owner; Demo3D.Get().Play(c, Library.Get(id)?.equipment); }
    void StopDemo(object owner) { if (demoOwner == owner) { demoOwner = null; Demo3D.Get().Stop(); } }

    // Inline demo for single-exercise screens (workout, mission, exercise detail).
    VisualElement KaraDemo(string id, string title)
    {
        var host = new VisualElement(); host.style.marginTop = 8; host.style.marginBottom = 12; // width = the screen's content width
        var shadow = new VisualElement { pickingMode = PickingMode.Ignore }; shadow.style.position = Position.Absolute; shadow.style.left = 0; shadow.style.top = 0; Radius(shadow, 22);
        shadow.style.backgroundColor = new Color(0, 0, 0, 0.45f); host.Add(shadow);
        var sq = new VisualElement(); Radius(sq, 22); host.Add(sq); Button mini = null, restore = null; float full = 0; var rim = Overlay(new VisualElement { pickingMode = PickingMode.Ignore }); Radius(rim, 22); Outline(rim, 1, new Color(1, 1, 1, 0.12f));
        sq.Add(DemoFace(id, true)); sq.Add(rim);
        var grow = Corner(ExpandIcon(() => false, 18), () => OpenDemo(id, title)); grow.style.right = grow.style.top = 8; sq.Add(grow);
        mini = Corner(Dash(), () => { demoMin = true; Layout(); }); mini.style.left = mini.style.top = 8; sq.Add(mini);
        restore = Corner(ExpandIcon(() => false, 16), () => { demoMin = false; Layout(); }); restore.style.right = restore.style.top = 4; restore.style.width = restore.style.height = 30; sq.Add(restore);
        Press(sq); Vector2 downAt = default; sq.RegisterCallback<PointerDownEvent>(e => downAt = e.position, TrickleDown.TrickleDown);
        sq.RegisterCallback<ClickEvent>(e =>
        {   // a drag (turning Kara) or a corner button is not a tap on the square
            if (e.target is Button || (e.target as VisualElement)?.parent is Button || ((Vector2)e.position - downAt).sqrMagnitude > 100) return;
            Fx.Play("tap"); if (demoMin) { demoMin = false; Layout(); } else OpenDemo(id, title);
        });
        Ease(sq, 260, "width", "height", "scale"); Ease(shadow, 260, "width", "height", "top", "left", "background-color"); Ease(host, 260, "height");
        void Layout()
        {
            float w = demoMin ? MinDemo : full; if (w <= 0) return;
            sq.style.width = sq.style.height = w; host.style.height = w + (demoMin ? 4 : 10);
            float off = demoMin ? 3 : 10; shadow.style.width = w - (demoMin ? 4 : 12); shadow.style.height = w; shadow.style.left = demoMin ? 2 : 6; shadow.style.top = off;
            shadow.style.backgroundColor = new Color(0, 0, 0, demoMin ? 0.30f : 0.45f);
            mini.style.display = demoMin ? DisplayStyle.None : DisplayStyle.Flex; grow.style.display = mini.style.display; restore.style.display = demoMin ? DisplayStyle.Flex : DisplayStyle.None;
        }
        host.RegisterCallback<GeometryChangedEvent>(_ => { var w = host.contentRect.width; if (w > 0 && Mathf.Abs(w - full) > 0.5f) { full = w; Layout(); } });
        host.RegisterCallback<AttachToPanelEvent>(_ => { inlineDemo = id; PlayDemo(id, host); });
        host.RegisterCallback<DetachFromPanelEvent>(_ => { if (inlineDemo == id) inlineDemo = null; StopDemo(host); });
        return host;
    }
    // Compact tile for list rows (Warm-up, Skip today): same look, opens the expanded window.
    VisualElement MoveDemo(string id, string title, float size = 56)
    {
        var t = new VisualElement(); t.style.width = t.style.height = size; t.style.flexShrink = 0;
        var sh = new VisualElement { pickingMode = PickingMode.Ignore }; sh.style.position = Position.Absolute; sh.style.left = 2; sh.style.right = 2; sh.style.top = 4; sh.style.bottom = -4; Radius(sh, 16); sh.style.backgroundColor = new Color(0, 0, 0, 0.35f); t.Add(sh);
        var f = DemoFace(id, false); Radius(f, 16); f.pickingMode = PickingMode.Ignore; t.Add(f);
        var ic = ExpandIcon(() => false, 14); ic.style.position = Position.Absolute; ic.style.right = 5; ic.style.top = 5; t.Add(ic);
        Press(t); t.RegisterCallback<ClickEvent>(_ => { Fx.Play("tap"); OpenDemo(id, title); }); return t;
    }
    void ShowDemo(string id, string title) => OpenDemo(id, title);
    // Expanded: a big floating square over a dimmed backdrop; scale + fade in, the shadow grows with it.
    void OpenDemo(string id, string title)
    {
        var token = new object(); bool hasClip = Demo3D.ClipFor(id) != null; if (inlineDemo != id) PlayDemo(id, token);
        var scrim = Overlay(new VisualElement()); scrim.style.backgroundColor = new Color(0.02f, 0.03f, 0.05f, 0.78f); scrim.style.alignItems = Align.Center; scrim.style.justifyContent = Justify.Center; scrim.style.opacity = 0;
        float S = Mathf.Min(root.resolvedStyle.width - 32, root.resolvedStyle.height * 0.66f);
        var win = new VisualElement(); win.style.width = S; win.style.opacity = 0; win.style.scale = new Scale(new Vector3(0.82f, 0.82f, 1));
        var shadow = new VisualElement { pickingMode = PickingMode.Ignore }; shadow.style.position = Position.Absolute; shadow.style.left = 10; shadow.style.right = 10; shadow.style.top = 30; shadow.style.bottom = -24; Radius(shadow, 30); shadow.style.backgroundColor = new Color(0, 0, 0, 0.6f); win.Add(shadow);
        var card = new VisualElement(); card.style.backgroundImage = Grad(Hex(0x2B313C), Hex(0x171A20)); Radius(card, 28); Pad(card, 12, 12); Outline(card, 1, new Color(1, 1, 1, 0.08f)); win.Add(card);
        var head = Row(); head.style.alignItems = Align.Center; head.style.marginBottom = 10; var tl = Strong(title, 18, Ink); tl.style.flexGrow = 1; tl.style.flexShrink = 1; tl.style.marginLeft = 4; head.Add(tl);
        var sqr = new VisualElement(); sqr.style.width = sqr.style.height = S - 24; Radius(sqr, 22); sqr.Add(DemoFace(id, true)); 
        card.Add(head); card.Add(sqr);
        var hint = Sub(hasClip ? "Drag to turn Kara around." : "Kara’s demo for this move is on the way."); hint.style.marginTop = 8; hint.style.marginLeft = 4; card.Add(hint);
        bool closing = false;
        void Close()
        {
            if (closing) return; closing = true; scrim.style.opacity = 0; win.style.opacity = 0; win.style.scale = new Scale(new Vector3(0.86f, 0.86f, 1));
            scrim.schedule.Execute(() => { StopDemo(token); if (scrim.parent != null) root.Remove(scrim); }).StartingIn(ReduceMotion ? 0 : 230);
        }
        var x = Round("×", Close); head.Add(x);
        scrim.RegisterCallback<PointerDownEvent>(e => { if (e.target == scrim) Close(); });
        scrim.Add(win); root.Add(scrim);
        Ease(scrim, 220, "opacity"); Ease(win, 240, "opacity", "scale");
        scrim.schedule.Execute(() => { scrim.style.opacity = 1; win.style.opacity = 1; win.style.scale = new Scale(Vector3.one); }).StartingIn(16);
    }
    void ShowFlex(FlexPose f)
    {
        var sh = MakeSheet(root, f.name);
        var pl = Kara2D.Player(null, 300, "flex_" + f.id); pl.style.alignSelf = Align.Center; sh.body.Add(pl);
        foreach (var t in f.tips) sh.body.Add(Sub("• " + t));
        sh.onClose = () => root.Remove(sh.wrap); sh.Open();
    }

    // ---- camera: progress photo or squat form check ----
    WebCamTexture webcam; RenderTexture camRT; PoseRunner pose; RepTracker reps; Label formReps, formTips; bool formMode; float poseEvery;

    void FormCheckScreen() => CameraScreen(photo: false);

    void CameraScreen(bool photo)
    {
#if UNITY_ANDROID
        if (!Permission.HasUserAuthorizedPermission(Permission.Camera)) Permission.RequestUserPermission(Permission.Camera);
#endif
        StopCamera(); formMode = !photo;
        var devices = WebCamTexture.devices; if (devices.Length == 0) { toaster.Show("No camera found.", ToastKind.Warn); return; }
        var dev = devices.FirstOrDefault(d => d.isFrontFacing).name ?? devices[0].name;
        webcam = new WebCamTexture(dev, 640, 480, 30); webcam.Play();
        camRT = new RenderTexture(480, 480, 0);
        var (body, bottom) = Frame(photo ? "Progress photo" : "Squat form check", () => { StopCamera(); if (photo) FlexScreen(); else SettingsScreen(); });
        var view = new VisualElement(); view.style.width = new Length(100, LengthUnit.Percent); view.style.height = 340; Radius(view, 20);
        view.style.backgroundImage = Background.FromRenderTexture(camRT); body.Add(view); body.Add(Gap(8));
        if (photo)
        {
            body.Add(Sub("Stand in the middle, same pose and light as last time."));
            var count = Game("", 72, Volt, 0); count.style.position = Position.Absolute; count.style.alignSelf = Align.Center; count.style.top = 120; view.Add(count); bool busy = false;
            bottom.Add(Btn("Take photo (5 s timer)", Kind.Primary, () =>
            {
                if (busy) return; busy = true; int left = 5; count.text = "5";
                count.schedule.Execute(() => { left--; count.text = left > 0 ? left.ToString() : ""; if (left == 0) { Snap(); busy = false; } }).Every(1000).Until(() => left <= 0);
            }));
            void Snap()
            {
                var tex = new Texture2D(camRT.width, camRT.height, TextureFormat.RGB24, false); var prev = RenderTexture.active; RenderTexture.active = camRT;
                tex.ReadPixels(new Rect(0, 0, camRT.width, camRT.height), 0, 0); tex.Apply(); RenderTexture.active = prev;
                var dir = System.IO.Path.Combine(Application.persistentDataPath, "photos"); System.IO.Directory.CreateDirectory(dir);
                System.IO.File.WriteAllBytes(System.IO.Path.Combine(dir, $"{flexPose ?? "pose"}_{DateTime.Now:yyyy-MM-dd_HHmmss}.png"), tex.EncodeToPNG()); Destroy(tex);
                Store.Db.photoLog.Add(new DateEntry { date = Dates.Today() }); Store.Save();
                toaster.Show("Photo saved on this phone.", ToastKind.Success); StopCamera(); FlexScreen();
            }
            return;
        }
        body.Add(Sub("Prop the phone up, step back so your whole body is in the middle, then squat. Form tips only, not medical advice."));
        formReps = Game("0 reps", 28); formTips = Sub("Waiting for you…"); body.Add(formReps); body.Add(formTips);
        try { pose = new PoseRunner(); } catch (Exception e) { formTips.text = "Form check can't start on this phone: " + e.Message; }
        reps = new RepTracker();
        bottom.Add(Btn("Done", Kind.Primary, () => { StopCamera(); SettingsScreen(); }));
    }

    void LateUpdate()
    {
        if (webcam == null || !webcam.isPlaying || webcam.width < 32) return;
        float s = Mathf.Min(webcam.width, webcam.height);
        Graphics.Blit(webcam, camRT, new Vector2(s / webcam.width, s / webcam.height), new Vector2((1 - s / webcam.width) / 2, (1 - s / webcam.height) / 2));
        if (!formMode || pose == null || (poseEvery -= Time.deltaTime) > 0) return;
        poseEvery = 1 / 15f; // about 15 checks a second
        var p = pose.Run(webcam);
        if (p == null) { formTips.text = "Step into the middle so Kara can see all of you."; return; }
        int before = reps.reps; FormRules.Step(reps, p, (long)(Time.time * 1000));
        if (reps.reps != before)
        {
            formReps.text = $"{reps.reps} reps";
            formTips.text = reps.lastTips.Count == 0 ? "Great rep!" : string.Join("\n", reps.lastTips);
        }
    }
    void StopCamera()
    {
        if (webcam != null) { webcam.Stop(); Destroy(webcam); webcam = null; }
        pose?.Dispose(); pose = null; if (camRT) { camRT.Release(); camRT = null; }
    }
}
