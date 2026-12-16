using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// The dashboard HUD over the gym, built from the M2 UI kit (Ui.cs). Game-style like the app's home:
// level + XP and streak top-left, resource counters top-right, stand-alone icon buttons on the right,
// a big TRAIN button, and bottom tabs.
public class Hud : MonoBehaviour
{
    Town town; UIDocument doc;
    VisualElement root; Label level, xpText, streak, iron, coins, week;
    VisualElement xpFill; Toaster toaster;

    public static Hud Create(Town t)
    {
        var doc = MakeDocument("HUD");
        var h = doc.gameObject.AddComponent<Hud>(); h.town = t; h.doc = doc; doc.panelSettings.sortingOrder = 20; // nav sits over Flow pages
        doc.gameObject.SetActive(true);
        return h;
    }

    void Start()
    {
        root = doc.rootVisualElement; root.pickingMode = PickingMode.Ignore; Theme(root);

        // Same layout as the app's Home (Home.jsx): HUD bar, greeting + streak + search/bell/gear, a row of widgets,
        // Kara's bubble and today's card near the thumb, then HOME / PLAN / CHECK IN / TOWN / ACTIVITY tabs.
        var top = Abs(new VisualElement(), top: 10, left: 10, right: 10); top.pickingMode = PickingMode.Ignore;
        // Safe area: keep the HUD under the status bar / notch (inset converted from screen pixels to panel units).
        root.RegisterCallback<GeometryChangedEvent>(_ => { float k = root.layout.height / Mathf.Max(1, Screen.height); top.style.top = 10 + (Screen.height - Screen.safeArea.yMax) * k; });
        // Row 1: player unit (round avatar + level badge + XP bar in one bronze-rimmed pill), Iron and Coin capsules, gear button.
        var r1 = Row(); r1.pickingMode = PickingMode.Ignore; r1.style.alignItems = Align.Center;
        var unit = new Button(OpenProfile) { text = "" }; Row(unit); unit.style.flexGrow = 1; unit.style.flexShrink = 1; unit.style.height = 44; Radius(unit, 22); Pad(unit, 0, 0); unit.style.paddingRight = 6; unit.style.marginLeft = unit.style.marginRight = 0; unit.style.overflow = Overflow.Visible;
        Raised(unit); Outline(unit, 1, Line); unit.style.borderBottomWidth = 3; unit.style.borderBottomColor = Hex(0x0A0C10);
        var face = new VisualElement { pickingMode = PickingMode.Ignore }; face.style.width = face.style.height = 52; Radius(face, 26); face.style.marginLeft = -4; face.style.backgroundColor = Steel; Outline(face, 2, Volt); Center(face); face.style.overflow = Overflow.Visible;
        var avGlow = new VisualElement { pickingMode = PickingMode.Ignore }; avGlow.style.position = Position.Absolute; avGlow.style.left = avGlow.style.top = avGlow.style.right = avGlow.style.bottom = -18; // lime glow around the avatar
        avGlow.style.backgroundImage = new StyleBackground(RingGlow()); avGlow.style.unityBackgroundImageTintColor = new Color(Volt.r, Volt.g, Volt.b, 0.22f);
        face.Add(Portrait(38)); // TODO avatar art: the player's portrait replaces this silhouette
        var lvB = new VisualElement { pickingMode = PickingMode.Ignore }; lvB.style.position = Position.Absolute; lvB.style.right = -6; lvB.style.bottom = -6; lvB.style.width = lvB.style.height = 22; Radius(lvB, 11);
        lvB.style.backgroundColor = Volt; Outline(lvB, 1.5f, Navy); lvB.style.alignItems = Align.Center; lvB.style.justifyContent = Justify.Center;
        level = Game("1", 13, Navy, 0); lvB.Add(level); face.Add(lvB); var avWrap = new VisualElement { pickingMode = PickingMode.Ignore }; avWrap.style.marginLeft = -4; face.style.marginLeft = 0; avWrap.Add(avGlow); avWrap.Add(face); unit.Add(avWrap); // glow sits behind the circle
        var bar = new VisualElement { pickingMode = PickingMode.Ignore }; bar.style.flexGrow = 1; bar.style.height = 20; bar.style.marginLeft = 10; Radius(bar, 10); bar.style.backgroundColor = new Color(0, 0, 0, 0.45f); bar.style.overflow = Overflow.Hidden; bar.style.justifyContent = Justify.Center;
        xpFill = Abs(new VisualElement { pickingMode = PickingMode.Ignore }, top: 0, left: 0, bottom: 0); xpFill.style.backgroundColor = Volt; Radius(xpFill, 8); bar.Add(xpFill);   // app neon lime
        xpText = Game("0 / 100 XP", 12, Ink, 0); xpText.style.unityTextOutlineWidth = 1f; xpText.style.unityTextOutlineColor = Navy; xpText.style.unityTextAlign = TextAnchor.MiddleCenter; bar.Add(xpText); unit.Add(bar); Press(unit); r1.Add(unit);
        iron = Capsule(r1, "iron", Hex(0xA9B3C6), Hex(0x6E7A90), Hex(0x3A4252), () => ShowInfo(r1, "Iron", "Iron comes only from training, and you spend it on new pieces for your gym."));
        coins = Capsule(r1, "coin", Hex(0xFFCF40), Hex(0xE89A00), Hex(0x8A5600), () => town.flow.OpenShop()); // coins are spent in the shop
        top.Add(r1); root.Add(top);
        var gear = new Button(() => town.flow.OpenSettings()) { text = "" }; gear.style.width = gear.style.height = 42; Radius(gear, 12); Pad(gear, 0, 0); gear.style.marginLeft = 8; gear.style.marginRight = 0; Center(gear); Raised(gear); Outline(gear, 1, Line); gear.style.borderBottomWidth = 3; gear.style.borderBottomColor = Hex(0x0A0C10);
        gear.Add(Icon("gear", 30)); Press(gear); r1.Add(gear);
        // Side rails, clear of the gym stage: Week + Streak on the left, Bell + Build on the right.
        var railL = Abs(new VisualElement(), top: 0, left: 10); railL.pickingMode = PickingMode.Ignore;
        var railR = Abs(new VisualElement(), top: 0, right: 10); railR.pickingMode = PickingMode.Ignore;
        top.RegisterCallback<GeometryChangedEvent>(_ => { float y = top.layout.yMax + 12; railL.style.top = y; railR.style.top = y; });
        week = Rail(railL, "calendar", () => town.flow.OpenPlan()).Item2;
        var (flameBtn, stk) = Rail(railL, "flame", () => town.flow.OpenActivity()); streak = stk; StreakFx(flameBtn, stk);
        var (bellBtn, _) = Rail(railR, "bell", () => town.flow.OpenInbox());
        bellBadge = Game("", 11, Color.white, 0); var bb = Abs(Box(18, 18, Hex(0xE53935), 9), top: -5, right: -5); Outline(bb, 1.5f, Navy); Center(bb); bb.pickingMode = PickingMode.Ignore; bb.Add(bellBadge); bellBtn.Add(bb); bellDot = bb;
        buildLabel = Rail(railR, "hammer", BuildTap).Item2;
        root.Add(railL); root.Add(railR); rails = new[] { railL, railR };

        // bottom: Kara + today's card, then tabs with the big CHECK IN in the middle
        bottom = Abs(new VisualElement(), bottom: 0, left: 0, right: 0); bottom.pickingMode = PickingMode.Ignore; topBox = top;
        todayBox = new VisualElement(); todayBox.style.paddingLeft = todayBox.style.paddingRight = 12; todayBox.style.marginBottom = 8;
        bottom.Add(todayBox);
        var tabs = Row(); tabs.style.backgroundColor = Color.clear; tabs.style.paddingTop = 34; tabs.style.alignItems = Align.FlexEnd; tabs.style.paddingBottom = 10; tabs.style.overflow = Overflow.Visible;
        tabs.style.marginLeft = tabs.style.marginRight = 6; tabs.style.paddingLeft = tabs.style.paddingRight = 5; tabs.style.marginBottom = 6; tabs.style.overflow = Overflow.Visible;
        // Dark brushed-metal panel behind the tabs, starting just above the tiles (they begin 34 down); a short fade softens its top edge.
        var metal = new VisualElement { pickingMode = PickingMode.Ignore }; metal.style.position = Position.Absolute;
        metal.style.left = metal.style.right = 0; metal.style.top = 20; metal.style.bottom = 4; Radius(metal, 14); // raised slab, 6 px in from the screen edges
        metal.style.borderTopWidth = 1; metal.style.borderTopColor = new Color(1, 1, 1, 0.12f); metal.style.borderBottomWidth = 3; metal.style.borderBottomColor = Hex(0x0A0C10);
        var barShadow = new VisualElement { pickingMode = PickingMode.Ignore }; barShadow.style.position = Position.Absolute; // drop shadow under the whole bar
        barShadow.style.left = barShadow.style.right = -6; barShadow.style.top = 34; barShadow.style.bottom = -16;
        var bs = Resources.Load<Texture2D>("Icons/nav_tileshadow"); if (bs) barShadow.style.backgroundImage = new StyleBackground(bs);
        tabs.Add(barShadow);
        var mt = Resources.Load<Texture2D>("Icons/nav_metal"); if (mt) { metal.style.backgroundImage = new StyleBackground(mt); metal.style.backgroundSize = new BackgroundSize(BackgroundSizeType.Cover); metal.style.overflow = Overflow.Hidden; }
        tabs.Add(metal);
        foreach (var (ic, name, on) in new[] { ("nav_home", "HOME", true), ("nav_plan", "PLAN", false), ("nav_checkin", "CHECK IN", false), ("nav_gym", "GYM", false), ("nav_activity", "ACTIVITY", false) })
        {
            VisualElement art = null; Button tab = null;
            tab = new Button(() =>
            {
                Bounce(art, tab); // let the press show before a screen covers the bar
                Action go = name == "PLAN" ? town.flow.OpenPlan : name == "CHECK IN" ? town.flow.CheckInNow : name == "GYM" ? town.flow.OpenGym : name == "ACTIVITY" ? town.flow.OpenActivity : name == "HOME" ? town.flow.CloseAll : null;
                if (go != null) { if (ReduceMotion) go(); else tab.schedule.Execute(go).StartingIn(180); }
            }); tab.text = "";
            tab.style.flexGrow = 1; tab.style.alignItems = Align.Center; tab.style.justifyContent = Justify.FlexEnd; Outline(tab, 0, Color.clear); Pad(tab, 0, 0);
            tab.style.overflow = Overflow.Visible; tab.style.height = 76; tab.style.paddingBottom = 10; Radius(tab, 10); // squarer, like the reference
            Solid(tab, on ? Hex(0xC8FF00) : Hex(0x252A33), on ? Hex(0x7FA300) : Hex(0x0A0C10)); // solid fill, the active tab differs by colour only
            if (name == "CHECK IN") Outline(tab, 2, Volt); // lime edge marks the main action
            Plate(tab, on ? Hex(0x6F8F00) : Hex(0x737B8E)); // bolts: deeper lime on the picked tile, lighter grey on dark ones
            if (name == "CHECK IN") { var glow = NavArt("nav_glow", 124, -60); tab.Add(glow); Breathe(glow); } // soft lime halo behind the coin, breathing
            art = name == "CHECK IN" ? NavArt(ic, 92, -44) : NavArt(ic, 66, -26); // PWA numbers: 66 px art, 26 px above the tile
            tab.Add(art);
            var lbl = Game(name, NavLabel, name == "CHECK IN" ? Volt : on ? Navy : Ink, 0); navTabs[name] = (tab, lbl); lbl.style.letterSpacing = 0; lbl.style.whiteSpace = WhiteSpace.NoWrap; lbl.style.unityTextAlign = TextAnchor.MiddleCenter; lbl.style.alignSelf = Align.Stretch; lbl.style.overflow = Overflow.Hidden; tab.Add(lbl); // plain text, no outline
            // Cell = soft shadow + tile, so the shadow can sit behind the tile.
            var cell = new VisualElement(); cell.style.flexGrow = 0; cell.style.flexShrink = 0; cell.style.width = Length.Percent(20); cell.style.overflow = Overflow.Visible; cell.style.paddingLeft = cell.style.paddingRight = 3; // five fixed 20% columns, so content never changes a tab's width; even 6 px gaps
            var sh = new VisualElement { pickingMode = PickingMode.Ignore }; sh.style.position = Position.Absolute; sh.style.left = sh.style.right = -5; sh.style.top = 4; sh.style.bottom = -16;
            var st = Resources.Load<Texture2D>("Icons/nav_tileshadow"); if (st) sh.style.backgroundImage = new StyleBackground(st);
            cell.Add(sh); cell.Add(tab);
            Press(tab); tabs.Add(cell);
        }
        bottom.Add(tabs); root.Add(bottom);
        profile = MakeSheet(root, "Profile"); // after the nav so its scrim covers the tabs

        toaster = new Toaster(root);
        Refresh();
    }

    // 2D Kara in the room (F8 moods): drawn in this panel, pinned to Town.KaraSpot, with a small breathing bob.
    Kara2D kara;
    public void SetMood(string mood) { if (kara != null && kara.mood != mood) { kara.mood = mood; kara.MarkDirtyRepaint(); } }
    void Update()
    {
        toaster?.Tick();
        if (root?.panel == null || town?.cam == null) return;
        if (kara == null) { kara = new Kara2D(null, 10, "flex_relaxed") { floor = false, mood = "determined" }; kara.t = 0; kara.pickingMode = PickingMode.Ignore; kara.style.position = Position.Absolute; root.Insert(0, kara); }
        var a = RuntimePanelUtils.CameraTransformWorldToPanel(root.panel, Town.KaraSpot, town.cam);
        var b = RuntimePanelUtils.CameraTransformWorldToPanel(root.panel, Town.KaraSpot + Vector3.up * 2.4f, town.cam);
        float s = Mathf.Abs(a.y - b.y) / 0.8f, bob = Mathf.Abs(Mathf.Sin(Time.time * 2f)) * s * 0.012f;
        kara.style.width = kara.style.height = s; kara.style.left = a.x - s * 0.5f; kara.style.top = a.y - s * 205f / 220f - bob;
    }

    public void Toast(string t) => toaster?.Show(t);
    public void Toast(string t, ToastKind kind) => toaster?.Show(t, kind);

    public bool OverUi(Vector3 screen)
    {
        var panel = root?.panel; if (panel == null) return false;
        var e = panel.Pick(RuntimePanelUtils.ScreenToPanel(panel, new Vector2(screen.x, Screen.height - screen.y)));
        return e != null && e != root;
    }

    // Hammer / TOWN: open the build menu, or cancel placing.
    void BuildTap() { if (town.placing != null) { town.placing = null; Toast("Placing cancelled."); Refresh(); } else town.flow.OpenBuild(); }

    // Everything here is derived from the log (Store.Db): level, streak, Iron and Coins are never stored.
    public void Refresh()
    {
        if (root == null) return;
        var db = Store.Db; var today = Dates.Today();
        var lvl = Xp.LevelFor(Xp.Total(db, today));
        level.text = lvl.level.ToString(); xpText.text = $"{lvl.into} / {lvl.need} XP"; xpFill.style.width = new Length(100f * lvl.into / Math.Max(1, lvl.need), LengthUnit.Percent);
        streak.text = Streak.Of(db, today).current.ToString();
        iron.text = Gym.Iron(db, today).ToString(); coins.text = Gym.Coins(db).ToString();
        var ws = Dates.WeekStart(today);
        int thisWeek = db.sessions.Select(x => x.date).Concat(db.cardio.Select(x => x.date)).Concat(db.missions.Select(x => x.date)).Where(d => string.CompareOrdinal(d, ws) >= 0).Distinct().Count();
        week.text = $"{thisWeek}/{Math.Max(1, db.profile?.days ?? 3)}"; 
        if (town.flow != null) { todayBox.Clear(); todayBox.Add(town.flow.TodayCard()); int n = town.flow.AlertCount(); bellBadge.text = n.ToString(); bellDot.style.display = n > 0 ? DisplayStyle.Flex : DisplayStyle.None; }
        var next = Gym.NextGoal(db); // always a next goal: what you're saving Iron toward
        buildLabel.text = town.placing != null ? "TAP" : next is { } g ? g.cost.ToString() : "MAX";
    }

    VisualElement todayBox, bellDot; Label bellBadge, buildLabel;

    // Profile sheet: portrait, name, level and XP, the XP rule, and a way to the Avatar screen.
    Sheet profile;
    void OpenProfile()
    {
        var db = Store.Db; var lvl = Xp.LevelFor(Xp.Total(db, Dates.Today())); var b = profile.body; b.Clear();
        var head = Row(); head.style.alignItems = Align.Center; head.Add(Portrait(56));
        var col = new VisualElement(); col.style.marginLeft = 12; col.Add(Game(db.profile?.name ?? "You", 20)); col.Add(Sub($"Level {lvl.level}")); head.Add(col); b.Add(head);
        var track = Box(0, 14, new Color(0, 0, 0, 0.35f), 7); track.style.width = Length.Percent(100); track.style.marginTop = 16; track.style.overflow = Overflow.Hidden;
        var fill = Box(0, 14, Volt, 7); fill.style.width = Length.Percent(100f * lvl.into / Math.Max(1, lvl.need)); track.Add(fill); b.Add(track);
        var xp = Sub($"{lvl.into} / {lvl.need} XP to level {lvl.level + 1}"); xp.style.marginTop = 6; b.Add(xp);
        var why = Sub("Check-ins, workouts, missions, cardio and new records all earn XP, and every level needs a bit more than the last."); why.style.marginTop = 10; why.style.whiteSpace = WhiteSpace.Normal; b.Add(why);
        b.Add(Gap(14)); b.Add(Btn("Change avatar", Kind.Soft, () => { profile.Close(); town.flow.OpenAvatar(); }, true));
        profile.Open();
    }
    const int NavLabel = 11; // one size for all five tab labels; ACTIVITY must fit a 20% tab
    // ---- Home HUD pieces: dark raised containers (light top edge, dark bottom lip), no gloss or glow ----
    static void Raised(VisualElement e) => e.style.backgroundImage = Grad(Hex(0x2E343F), Hex(0x1A1E25));
    // Currency capsule: raised silver or gold pill, the icon overlapping its left end, then the number.
    Label Capsule(VisualElement parent, string icon, Color top, Color bottom, Color lip, Action click)
    {
        var cap = new Button(click) { text = "" }; Row(cap); cap.style.height = 32; Radius(cap, 16); Pad(cap, 0, 0); cap.style.marginLeft = 22; cap.style.marginRight = 0; cap.style.paddingRight = 12; cap.style.overflow = Overflow.Visible;
        Depth(cap, top, bottom, lip, 3); cap.style.borderTopColor = new Color(1, 1, 1, 0.35f); // silver / gold raised fill
        var ic = Icon(icon, 36); ic.style.marginLeft = -16; ic.style.marginRight = 4; ic.style.overflow = Overflow.Visible;
        cap.Add(ic);
        var t = Game("0", 16, Ink, 0); t.style.minWidth = 16; cap.Add(t); Press(cap); parent.Add(cap); return t;
    }
    // Rail button: subtle dark rounded square, the icon, its value on the lower edge.
    (Button, Label) Rail(VisualElement parent, string icon, Action click)
    {
        var b = new Button(click) { text = "" }; b.style.width = 50; b.style.height = 52; Radius(b, 12); Pad(b, 0, 0); b.style.marginLeft = b.style.marginRight = 0; b.style.marginBottom = 10; b.style.alignItems = Align.Center; b.style.overflow = Overflow.Visible;
        Raised(b); Outline(b, 1, Line); b.style.borderBottomWidth = 3; b.style.borderBottomColor = Hex(0x0A0C10);
        var ic = Icon(icon, 32); ic.style.marginTop = 3; b.Add(ic); var v = Game("", 12, Ink, 0); v.style.marginTop = -6; b.Add(v); Press(b); parent.Add(b); return (b, v);
    }
    // Halo texture made in code: full strength inside 60% of the radius (hidden under the avatar), fading out to the edge.
    static Texture2D ringGlow;
    static Texture2D RingGlow()
    {
        if (ringGlow) return ringGlow; const int n = 64; ringGlow = new Texture2D(n, n, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp };
        for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) { float d = Vector2.Distance(new(x + 0.5f, y + 0.5f), new(n / 2f, n / 2f)) / (n / 2f); float a = d < 0.6f ? 1 : Mathf.Pow(Mathf.Clamp01(1 - (d - 0.6f) / 0.4f), 2); ringGlow.SetPixel(x, y, new Color(1, 1, 1, a)); }
        ringGlow.Apply(); return ringGlow;
    }
    // Placeholder portrait: a soft head-and-shoulders silhouette drawn in code, no box of its own.
    static VisualElement Portrait(float size)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size;
        e.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; p.fillColor = new Color(Muted.r, Muted.g, Muted.b, 0.55f);
            p.BeginPath(); p.Arc(new Vector2(size / 2, size * 0.36f), size * 0.2f, 0, 360); p.Fill();
            p.BeginPath(); p.Arc(new Vector2(size / 2, size * 1.02f), size * 0.4f, 180, 360); p.Fill();
        };
        return e;
    }
    Button Bare(string icon, float size, Action click)
    {
        var b = new Button(click) { text = "" }; Outline(b, 0, Color.clear); Pad(b, 0, 0); b.style.backgroundColor = Color.clear; b.style.overflow = Overflow.Visible;
        b.style.width = b.style.height = Mathf.Max(44, size + 6); b.style.marginLeft = b.style.marginRight = 0; Center(b); b.Add(Icon(icon, size)); Press(b); return b;
    }

    // ---- HUD-only builders ----
    Label Counter(VisualElement parent, string icon, string title, string info)
    {
        // Owner-supplied art: gold dumbbell coin and navy-stroked iron ingots (icon-lab/coin-dumbbell.html, iron-ingots.html).
        var row = Row(); row.style.marginLeft = 10; row.Add(Icon(icon, 34)); InfoOn(row, title, info);
        var t = Game("0", 18); t.style.marginLeft = 4; t.style.minWidth = 26; row.Add(t); parent.Add(row); return t;
    }
    Label Mini(VisualElement parent, string icon)
    {
        var row = Row(); row.style.marginRight = 10; row.Add(Icon(icon, 26));
        var t = Game("", 14, Ink, 2); t.style.marginLeft = 3; row.Add(t); parent.Add(row); return t;
    }
    VisualElement[] rails = new VisualElement[0]; VisualElement bottom, topBox;
    // A Flow page is open: hide the Home HUD and Kara, keep only the nav, light its tab.
    public void Page(bool open, string tab)
    {
        if (root == null) return; var d = open ? DisplayStyle.None : DisplayStyle.Flex;
        topBox.style.display = d; foreach (var r in rails) r.style.display = d; todayBox.style.display = d; if (kara != null) kara.style.display = d; SetTab(tab);
    }
    // Round dark button (search / bell / gear), 46 px.
    Button Round(string icon, Action click)
    {
        var b = new Button(click) { text = "" }; b.style.width = b.style.height = 46; Radius(b, 23); Pad(b, 0, 0); b.style.marginLeft = 8; b.style.marginRight = 0; Center(b);
        Raised(b); Outline(b, 1, Line); b.style.borderBottomWidth = 3; b.style.borderBottomColor = Hex(0x0A0C10); b.style.overflow = Overflow.Visible; b.Add(Icon(icon, 30)); Press(b); return b;
    }
    // Counter chip: icon hanging off the left end of a dark capsule, value on the right.
    Label Counter(VisualElement parent, string icon, Action click)
    {
        var b = new Button(click) { text = "" }; Row(b); b.style.height = 40; Radius(b, 20); Pad(b, 0, 0); b.style.paddingRight = 12; b.style.marginLeft = b.style.marginRight = 0; b.style.alignItems = Align.Center; b.style.overflow = Overflow.Visible;
        Raised(b); Outline(b, 1, Line); b.style.borderBottomWidth = 3; b.style.borderBottomColor = Hex(0x0A0C10);
        var ic = Icon(icon, 40); ic.style.marginLeft = -6; ic.style.marginRight = 4; b.Add(ic); var t = Game("", 15, Ink, 0); b.Add(t); Press(b); parent.Add(b); return t;
    }
    // Streak pill: orange, flame + big count, flame flickers.
    Button StreakPill()
    {
        var b = new Button(() => town.flow.OpenProgress("activity")) { text = "" }; Row(b); b.style.height = 46; Radius(b, 23); Pad(b, 0, 14); b.style.marginLeft = b.style.marginRight = 0; b.style.alignItems = Align.Center; b.style.overflow = Overflow.Visible;
        b.style.backgroundImage = Grad(Hex(0xFFA040), Hex(0xF0620E)); Outline(b, 1.5f, Hex(0xFFC27A)); b.style.borderBottomWidth = 3; b.style.borderBottomColor = Hex(0xB8430A);
        var ic = Icon("flame", 30); ic.style.transformOrigin = new TransformOrigin(Length.Percent(50), Length.Percent(100), 0); b.Add(ic);
        streak = Game("", 22, Color.white, 0); streak.style.marginLeft = 4; streak.style.unityFontStyleAndWeight = FontStyle.Bold; streak.style.textShadow = new TextShadow { offset = new Vector2(0, 2f), color = Hex(0x7A2A00) }; b.Add(streak);
        if (!ReduceMotion) b.schedule.Execute(() => { float t = Time.realtimeSinceStartup; ic.style.scale = new Scale(new Vector3(1 + 0.04f * Mathf.Sin(t * 11f), 1 + 0.06f * Mathf.Sin(t * 7.3f + 1f), 1)); ic.style.rotate = new Rotate(2.5f * Mathf.Sin(t * 5.1f)); }).Every(33);
        Press(b); return b;
    }
    // Nav: which tab is lit. Flow calls this when a tab page opens; HOME when everything closes.
    readonly System.Collections.Generic.Dictionary<string, (Button tab, Label lbl)> navTabs = new();
    public void SetTab(string name)
    {
        foreach (var (n, (tab, lbl)) in navTabs)
        {
            bool on = n == name; if (n == "CHECK IN") continue;
            Solid(tab, on ? Hex(0xC8FF00) : Hex(0x252A33), on ? Hex(0x7FA300) : Hex(0x0A0C10)); lbl.style.color = on ? Navy : Ink;
        }
    }
    // Streak button: orange glowing tile, count inside the flame, flickering flame and rising embers (still when motion is reduced).
    static void StreakFx(Button b, Label count)
    {
        b.style.backgroundImage = Grad(Hex(0xFFA040), Hex(0xF0620E)); Outline(b, 1.5f, Hex(0xFFC27A)); b.style.borderBottomWidth = 3; b.style.borderBottomColor = Hex(0xB8430A);
        var glow = Abs(new VisualElement(), -18, -18); glow.style.width = 86; glow.style.height = 88; glow.pickingMode = PickingMode.Ignore;
        glow.style.backgroundImage = RingGlow(); glow.style.unityBackgroundImageTintColor = new Color(1f, 0.55f, 0.1f, 0.14f); b.Insert(0, glow);
        var ic = b.ElementAt(1); ic.style.width = ic.style.height = 40; ic.style.marginTop = 4; ic.style.alignSelf = Align.Center; ic.style.marginLeft = ic.style.marginRight = 0; ic.style.translate = new Translate(7, 0);   // flame art sits left of its box
        ic.style.transformOrigin = new TransformOrigin(Length.Percent(50), Length.Percent(100), 0);
        count.style.position = Position.Absolute; count.style.left = 0; count.style.right = 0; count.style.top = 16; count.style.marginTop = 0; count.style.fontSize = 22; count.style.unityFontStyleAndWeight = FontStyle.Bold;
        count.style.unityTextOutlineWidth = 1.2f; count.style.textShadow = new TextShadow { offset = new Vector2(0, 2f), color = Hex(0x7A2A00) };
        count.style.unityTextAlign = TextAnchor.MiddleCenter; count.style.color = Color.white; count.pickingMode = PickingMode.Ignore;
        var embers = new List<VisualElement>();
        for (int i = 0; i < 5; i++) { var e = Abs(Box(5, 5, i % 2 == 0 ? Hex(0xFFD23F) : Hex(0xFF8A2A), 2.5f), 40, 10 + i * 7); e.pickingMode = PickingMode.Ignore; b.Add(e); embers.Add(e); }
        count.BringToFront();
        if (ReduceMotion) { foreach (var e in embers) e.style.display = DisplayStyle.None; return; }
        b.schedule.Execute(() =>
        {
            float t = Time.realtimeSinceStartup;
            float sx = 1 + 0.04f * Mathf.Sin(t * 11f) + 0.02f * Mathf.Sin(t * 17f), sy = 1 + 0.06f * Mathf.Sin(t * 7.3f + 1f);
            ic.style.scale = new Scale(new Vector3(sx, sy, 1)); ic.style.rotate = new Rotate(2.5f * Mathf.Sin(t * 5.1f));
            glow.style.opacity = 0.85f + 0.15f * Mathf.Sin(t * 3f);
            for (int i = 0; i < embers.Count; i++)
            {
                float k = Mathf.Repeat(t * 0.7f + i * 0.21f, 1f);          // 0 at the base, 1 above the tile
                var e = embers[i]; e.style.top = 40 - k * 50; e.style.left = 10 + i * 7 + 4 * Mathf.Sin(t * 4f + i);
                e.style.opacity = Mathf.Sin(k * Mathf.PI); float sc = 1 - 0.5f * k; e.style.scale = new Scale(new Vector3(sc, sc, 1));
            }
        }).Every(33);
    }
    // Streak flame: a gentle breathing pulse (off when motion is reduced).
    static void Pulse(VisualElement e)
    {
        if (ReduceMotion) return;
        e.schedule.Execute(() => { float s = 1 + 0.06f * (0.5f + 0.5f * Mathf.Sin(Time.realtimeSinceStartup * 2.4f)); e.style.scale = new Scale(new Vector3(s, s, 1)); }).Every(33);
    }
    static VisualElement Chevron()
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = 16;
        e.generateVisualContent += ctx => { var p = ctx.painter2D; p.strokeColor = Muted; p.lineWidth = 2.5f; p.lineCap = LineCap.Round; p.lineJoin = LineJoin.Round; p.BeginPath(); p.MoveTo(new(3, 6)); p.LineTo(new(8, 11)); p.LineTo(new(13, 6)); p.Stroke(); };
        return e;
    }
    Button IconRound(string icon, Action click)
    {
        var b = new Button(click) { text = "" }; b.style.width = b.style.height = 48; Radius(b, 24); b.style.backgroundColor = new Color(0.13f, 0.15f, 0.19f, 0.96f); Depth(b, Hex(0x2C323D), Hex(0x16191F), Hex(0x0A0C10), SurfaceLip);
        Outline(b, 0, Color.clear); Center(b); b.style.marginLeft = 6; b.style.paddingLeft = b.style.paddingRight = 0; b.Add(Slot(icon, 36, 0.9f)); Press(b); return b;
    }
    Label Widget(VisualElement parent, string icon, Action click)
    {
        var b = new Button(click) { text = "" }; Row(b); b.style.backgroundColor = new Color(0.13f, 0.15f, 0.19f, 0.96f); Radius(b, 22); Outline(b, 0, Color.clear); Depth(b, Hex(0x2C323D), Hex(0x16191F), Hex(0x0A0C10), SurfaceLip); Press(b);
        b.style.height = 44; b.style.paddingLeft = 0; b.style.paddingRight = 10; b.style.marginLeft = b.style.marginRight = 0;
        b.Add(Slot(icon, SlotSize, 0.86f)); var t = Game("", 17); t.style.marginLeft = 2; b.Add(t); parent.Add(b); return t;
    }
    Label SideButton(VisualElement parent, string icon, string label, Action click)
    {
        var b = new Button(click); b.text = ""; b.style.backgroundColor = Color.clear; Outline(b, 0, Color.clear); Pad(b, 0, 0);
        b.style.alignItems = Align.Center; b.style.marginBottom = 10;
        b.Add(Icon(icon, 62));
        var count = Game("", 18); count.style.marginTop = -16; b.Add(count);
        b.Add(Game(label, 12)); parent.Add(b); return count;
    }

    // Slow breathing glow (2.6 s loop); held still with Reduce motion.
    static void Breathe(VisualElement e)
    {
        if (ReduceMotion) { e.style.opacity = 0.8f; return; }
        float t0 = Time.realtimeSinceStartup;
        e.schedule.Execute(() =>
        {
            float k = 0.5f - 0.5f * Mathf.Cos((Time.realtimeSinceStartup - t0) * Mathf.PI * 2 / 2.6f);
            e.style.opacity = 0.55f + 0.45f * k; e.style.scale = new Scale(new Vector3(0.94f + 0.08f * k, 0.94f + 0.08f * k, 1));
        }).Every(33);
    }

    // Flat solid tile with a dark lip and a 1 px top highlight.
    static void Solid(VisualElement e, Color fill, Color lip)
    {
        e.style.backgroundImage = StyleKeyword.None; e.style.backgroundColor = fill;
        e.style.borderBottomWidth = SurfaceLip; e.style.borderBottomColor = lip;
        e.style.borderTopWidth = 1; e.style.borderTopColor = new Color(1, 1, 1, 0.14f);
    }

    // Two dark bolts in the top corners so a tile reads as a fixed plate, not a flat box.
    static void Plate(VisualElement tile, Color bolt)
    {
        var sc = Resources.Load<Texture2D>("Icons/nav_screw"); if (!sc) return;
        foreach (var l in new[] { true, false })
        {
            var s = new VisualElement { pickingMode = PickingMode.Ignore }; s.style.position = Position.Absolute; s.style.width = s.style.height = 8; s.style.top = 6;
            if (l) s.style.left = 6; else s.style.right = 6;
            s.style.backgroundImage = new StyleBackground(sc); s.style.unityBackgroundImageTintColor = bolt; tile.Add(s);
        }
    }

    // Tap press: icon and tile shrink fast, then ease back with a tiny settle. No hop.
    static void Bounce(VisualElement art, VisualElement tile)
    {
        if (art == null || ReduceMotion) return;
        art.style.transformOrigin = new TransformOrigin(Length.Percent(50), Length.Percent(60));
        float t0 = Time.realtimeSinceStartup; IVisualElementScheduledItem job = null;
        static float Press(float t, float depth) // 0..0.1 s in (ease-out), 0.1..0.38 s back out (ease-out-back, small overshoot)
        {
            if (t < 0.1f) { float k = t / 0.1f; k = 1 - (1 - k) * (1 - k); return 1 - depth * k; }
            if (t < 0.38f) { float k = (t - 0.1f) / 0.28f, c = 1.4f; float e = 1 + (c + 1) * Mathf.Pow(k - 1, 3) + c * Mathf.Pow(k - 1, 2); return 1 - depth + depth * e; }
            return 1;
        }
        job = art.schedule.Execute(() =>
        {
            float t = Time.realtimeSinceStartup - t0, a = Press(t, 0.14f), b = Press(t, 0.05f);
            art.style.scale = new Scale(new Vector3(a, a, 1));
            if (tile != null) tile.style.scale = new Scale(new Vector3(b, b, 1));
            if (t >= 0.38f) job.Pause();
        }).Every(16);
    }

    // Nav tab art: a baked icon (own outline + soft shadow) centred and lifted above the tile.
    static VisualElement NavArt(string name, float size, float top)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.position = Position.Absolute;
        e.style.width = e.style.height = size; e.style.left = Length.Percent(50); e.style.marginLeft = -size / 2; e.style.top = top;
        var tex = Resources.Load<Texture2D>("Icons/" + name); if (tex) e.style.backgroundImage = new StyleBackground(tex);
        return e;
    }
}
