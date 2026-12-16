using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UIElements;

// M2 shared UI kit: the app's "Iron & Volt" theme (src/styles.css) for UI Toolkit, built in code.
// Lilita One for game titles and buttons, Nunito for body text. Every screen builds from these.
public static class Ui
{
    // ---- tokens (styles.css :root) ----
    public static readonly Color Volt = Hex(0xC8FF00), OnVolt = Hex(0x121418), CardBg = Hex(0x1C2027), Steel = Hex(0x252A33),
        Line = Hex(0x2E343F), Base = Hex(0x121418), Ink = Hex(0xF2F4F7), Muted = Hex(0xB9C1CC), Reward = Hex(0xFF7A1A),
        Warn = Hex(0xFF8A6B), Navy = new(0.08f, 0.11f, 0.23f), Scrim = new(0, 0, 0, 0.6f), Panel = new(0.09f, 0.1f, 0.13f, 0.92f);
    // Surface tokens: every card-like surface uses one radius, one padding and one lip, so depth matches on every screen.
    public const float CardRadius = 20, CardPadV = 14, CardPadH = 16, SurfaceLip = 3, SlotSize = 44;
    public static Color Hex(int rgb) => new(((rgb >> 16) & 255) / 255f, ((rgb >> 8) & 255) / 255f, (rgb & 255) / 255f);

    static Font lilita, nunito, nunitoBlack;
    public static Font Display => lilita ??= Resources.Load<Font>("Fonts/LilitaOne");
    public static Font Body => nunito ??= Resources.Load<Font>("Fonts/Nunito-900");
    public static Font BodyBlack => nunitoBlack ??= Resources.Load<Font>("Fonts/Nunito-900");
    static void Font(VisualElement e, Font f) => e.style.unityFontDefinition = new StyleFontDefinition(FontDefinition.FromFont(f));

    public enum Kind { Primary, Soft, Reward, Ghost }

    // ---- text ----
    // Game text: Lilita with a navy outline (HUD, buttons, titles).
    public static Label Game(string t, int size, Color? color = null, float outline = 3)
    {
        var l = Plain(t, size, color ?? Ink); Font(l, Display); outline = Mathf.Min(outline, 1f); // strokes: hairline at most
        l.style.unityTextOutlineWidth = outline * 0.9f; l.style.unityTextOutlineColor = Navy;
        if (outline > 0) l.style.textShadow = new TextShadow { offset = new Vector2(0, 3f), blurRadius = 0, color = Navy };
        return l;
    }
    public static Label Strong(string t, int size, Color c) { var l = Plain(t, size, c); Font(l, BodyBlack); return l; }
    public static Label H1(string t) { var l = Plain(t, 30, Ink); Font(l, BodyBlack); return l; }
    public static Label Eyebrow(string t) { var l = Plain(t, 13, Volt); Font(l, BodyBlack); return l; }
    public static Label LabelText(string t) { var l = Plain(t, 14, Muted); Font(l, BodyBlack); return l; }
    public static Label Sub(string t) { var l = Plain(t, 15, Muted); Font(l, Body); l.style.whiteSpace = WhiteSpace.Normal; return l; }
    public static Label Para(string t, int size = 15) { var l = Plain(t, size, Ink); Font(l, Body); l.style.whiteSpace = WhiteSpace.Normal; return l; }
    public static Label Plain(string t, int size, Color c)
    {
        var l = new Label(t); l.style.fontSize = size; l.style.color = c; l.pickingMode = PickingMode.Ignore;
        Pad(l, 0, 2); l.style.marginTop = l.style.marginBottom = l.style.marginLeft = l.style.marginRight = 0; return l;
    }

    // ---- buttons ----
    // App button (.btn): 56 tall pill. Primary = volt, Soft = steel with volt text, Reward = orange.
    public static Button Btn(string text, Kind kind, Action click, bool small = false)
    {
        var b = Bare(click); Row(b); b.style.justifyContent = Justify.Center; b.style.minHeight = small ? 44 : 56; Pad(b, 0, 18); Radius(b, small ? 22 : 28);
        var (bg, fg) = kind switch { Kind.Primary => (Volt, OnVolt), Kind.Reward => (Reward, OnVolt), Kind.Ghost => (Color.clear, Volt), _ => (Steel, Volt) };
        b.style.backgroundColor = bg;
        if (kind == Kind.Primary) Depth(b, Hex(0xD8FF3D), Hex(0xB5EC00), Hex(0x7FA300));
        else if (kind == Kind.Soft) Depth(b, Hex(0x2C323D), Hex(0x20252D), Hex(0x0C0E12));
        else if (kind == Kind.Reward) Depth(b, Hex(0xFF9440), Hex(0xF2622E), Hex(0xA8380F));
        if (!small && kind != Kind.Ghost) { GameButton(b, kind, text); Press(b); return b; }
        var l = Plain(text, small ? 15 : 17, fg); Font(l, BodyBlack); b.Add(l);
        Press(b); return b;
    }
    // Game button: chunky, outlined, with a 3D lip (HUD actions).
    public static Button Chunky(string text, Color bg, float width, Action click, int size = 22)
    {
        var b = Bare(click); Row(b); b.style.justifyContent = Justify.Center;
        b.style.backgroundColor = bg; Radius(b, 18); Outline(b, 3, Navy); b.style.borderBottomWidth = 7; b.style.minHeight = 56;
        if (width > 0) b.style.width = width;
        bool light = bg == Volt; b.Add(Game(text, size, light ? Navy : Ink, light ? 0 : 3));
        Press(b); return b;
    }
    public static Button Pill(string text, bool on, Action click)
    {
        var b = Bare(click); b.style.minHeight = 44; Pad(b, 0, 16); Radius(b, 22); b.style.justifyContent = Justify.Center;
        b.style.backgroundColor = on ? Volt : Steel; if (on) Depth(b, Hex(0xD8FF3D), Hex(0xB5EC00), Hex(0x7FA300), 3); else Depth(b, Hex(0x2C323D), Hex(0x20252D), Hex(0x0C0E12), 3);
        var l = Plain(text, 14, on ? OnVolt : Ink); Font(l, BodyBlack); b.Add(l); Press(b); return b;
    }
    public static Button Round(string glyph, Action click)
    {
        var b = Bare(click); b.style.width = b.style.height = 44; Radius(b, 22); b.style.backgroundColor = Steel; Depth(b, Hex(0x2C323D), Hex(0x20252D), Hex(0x0C0E12), 3); Center(b);
        var l = Plain(glyph, 18, Volt); Font(l, BodyBlack); b.Add(l); Press(b); return b;
    }
    // Back button (PWA .icon-btn): rounded square with a drawn chevron.
    public static Button Back(Action click)
    {
        var b = Bare(click); b.style.width = b.style.height = 44; Radius(b, 14); b.style.backgroundColor = Steel; Depth(b, Hex(0x2C323D), Hex(0x20252D), Hex(0x0C0E12), 3); Center(b);
        var ch = new VisualElement { pickingMode = PickingMode.Ignore }; ch.style.width = ch.style.height = 20;
        ch.generateVisualContent += ctx => { var p = ctx.painter2D; p.strokeColor = Ink; p.lineWidth = 3; p.lineCap = LineCap.Round; p.lineJoin = LineJoin.Round; p.BeginPath(); p.MoveTo(new(13, 4)); p.LineTo(new(7, 10)); p.LineTo(new(13, 16)); p.Stroke(); };
        b.Add(ch); Press(b); return b;
    }
    public static Label Chip(string text, bool ink = false)
    {
        var l = Plain(text, 12, ink ? OnVolt : Volt); Font(l, BodyBlack); Pad(l, 4, 10); Radius(l, 12);
        l.style.backgroundColor = ink ? Volt : Steel; l.style.alignSelf = Align.FlexStart; return l;
    }
    // Press feedback: shrink a little while held (motion in the app).
    public static void Press(VisualElement b)
    {
        if (b.style.transitionProperty.keyword == StyleKeyword.Null) Ease(b, 90, "scale"); // keep a tile's own fade
        float Rest() => b.userData is float r ? r : 1f; // a picked tile rests slightly bigger
        b.RegisterCallback<PointerDownEvent>(_ => b.style.scale = new Scale(new Vector3(0.96f * Rest(), 0.96f * Rest(), 1)), TrickleDown.TrickleDown);
        b.RegisterCallback<PointerUpEvent>(_ => b.style.scale = new Scale(new Vector3(Rest(), Rest(), 1)));
        b.RegisterCallback<PointerLeaveEvent>(_ => b.style.scale = new Scale(new Vector3(Rest(), Rest(), 1)));
    }
    static Button Bare(Action click)
    {
        var b = click != null ? new Button(() => { Fx.Play("tap"); click(); }) : new Button(); b.text = "";
        b.style.backgroundColor = Color.clear; Outline(b, 0, Color.clear); Pad(b, 0, 0);
        b.style.marginLeft = b.style.marginRight = b.style.marginTop = b.style.marginBottom = 0; return b;
    }

    // ---- surfaces ----
    public static VisualElement Card(bool tint = false, bool tight = false)
    {
        var c = new VisualElement(); c.style.backgroundColor = tint ? Steel : CardBg; Radius(c, CardRadius); Pad(c, CardPadV, CardPadH); // tight kept for callers; one padding everywhere
        if (tint) Depth(c, Hex(0x2C323D), Hex(0x22272F), Hex(0x0C0E12), SurfaceLip); else Depth(c, Hex(0x262B35), Hex(0x16191F), Hex(0x0C0E12), SurfaceLip);
        c.style.borderLeftWidth = c.style.borderRightWidth = 1; c.style.borderLeftColor = c.style.borderRightColor = new Color(1, 1, 1, 0.06f); return c; // PWA card rim
    }
    // Big game button (Subway-Surfers style): bright vertical gradient, thick dark lip, navy rim,
    // a glossy shine on the top half, and chunky Lilita text with a navy outline + drop shadow.
    static void GameButton(Button b, Kind kind, string text)
    {
        var (top, bottom, lip, fg) = kind switch
        {
            Kind.Primary => (Hex(0xEEFF85), Hex(0x8FC400), Hex(0x5F7F00), OnVolt), // light lime top to deep lime bottom
            Kind.Reward => (Hex(0xFFB347), Hex(0xF2622E), Hex(0x9C330C), OnVolt),
            _ => (Hex(0x3C4452), Hex(0x232831), Hex(0x0A0C10), Volt),
        };
        b.style.minHeight = 64; Radius(b, 20); b.style.overflow = Overflow.Hidden;
        b.style.backgroundImage = Grad(top, bottom);
        b.style.borderLeftWidth = b.style.borderRightWidth = b.style.borderTopWidth = 3; b.style.borderBottomWidth = 8;
        b.style.borderLeftColor = b.style.borderRightColor = b.style.borderTopColor = Navy; b.style.borderBottomColor = lip;
        var shine = new VisualElement { pickingMode = PickingMode.Ignore }; shine.style.position = Position.Absolute;
        shine.style.left = 6; shine.style.right = 6; shine.style.top = 3; shine.style.height = Length.Percent(42); Radius(shine, 14);
        shine.style.backgroundColor = new Color(1, 1, 1, kind == Kind.Soft ? 0.06f : 0.28f); b.Add(shine);
        var l = Game(text, 26, fg, 0); b.Add(l);
    }

    // ---- depth (the app's gradients + 3D lip + top highlight) ----
    static readonly System.Collections.Generic.Dictionary<(Color, Color), Texture2D> grads = new();
    public static Texture2D Grad(Color top, Color bottom)
    {
        if (grads.TryGetValue((top, bottom), out var t)) return t;
        t = new Texture2D(1, 32, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear };
        for (int y = 0; y < 32; y++) t.SetPixel(0, y, Color.Lerp(bottom, top, y / 31f)); // texture rows go bottom-up
        t.Apply(); return grads[(top, bottom)] = t;
    }
    public static void Depth(VisualElement e, Color top, Color bottom, Color lip, float lipPx = 5)
    {
        e.style.backgroundImage = Grad(top, bottom);
        e.style.borderBottomWidth = lipPx; e.style.borderBottomColor = lip;
        e.style.borderTopWidth = 1; e.style.borderTopColor = new Color(1, 1, 1, 0.14f);
    }

    public static VisualElement Icon(string name, float size)
    {
        var e = new VisualElement(); e.style.width = e.style.height = size; e.pickingMode = PickingMode.Ignore;
        var tex = Resources.Load<Texture2D>("Icons/" + name); if (!tex) return e;
        // soft drop shadow: the same image, dark and offset down-right, under the icon (like the app's drop-shadow)
        var sh = new VisualElement { pickingMode = PickingMode.Ignore }; sh.style.position = Position.Absolute;
        sh.style.left = size * 0.03f; sh.style.top = size * 0.07f; sh.style.width = sh.style.height = size;
        sh.style.backgroundImage = new StyleBackground(tex); sh.style.unityBackgroundImageTintColor = new Color(0.02f, 0.03f, 0.08f, 0.45f);
        var img = new VisualElement { pickingMode = PickingMode.Ignore }; img.style.position = Position.Absolute; img.style.left = img.style.top = 0;
        img.style.width = img.style.height = size; img.style.backgroundImage = new StyleBackground(tex);
        e.Add(sh); e.Add(img); return e;
    }
    // Card header: clay icon + bold title (+ optional item on the right).
    public static VisualElement CardHead(string icon, string title, VisualElement right = null)
    {
        var r = Row(); r.style.marginBottom = 6; r.Add(Slot(icon, SlotSize, 0.75f)); var t = Plain(title, 16, Ink); Font(t, BodyBlack); t.style.marginLeft = 8; t.style.flexGrow = 1; r.Add(t);
        if (right != null) r.Add(right); return r;
    }
    // ---- icon slots ----
    // IconSlot: placeholder for icon art that isn't ready. A fixed rounded square on the surface colour with a faint rim,
    // the same size everywhere. Never an emoji or a stretched image in its place.
    public static VisualElement IconSlot(float size = SlotSize)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size; e.style.flexShrink = 0;
        Radius(e, size * 0.28f); e.style.backgroundColor = Steel; Outline(e, 1, new Color(1, 1, 1, 0.10f)); return e;
    }
    // Slot: real icon art centred in a fixed box, so icons never crop or jump between screens.
    public static VisualElement Slot(string icon, float size = SlotSize, float art = 0.86f)
    {
        var s = new VisualElement { pickingMode = PickingMode.Ignore }; s.style.width = s.style.height = size; s.style.flexShrink = 0; Center(s);
        s.Add(Icon(icon, Mathf.Round(size * art))); return s;
    }

    // ---- info dots ----
    // InfoDot: a small (i) with a 40 px hit area that opens a one-line sheet in Kara's voice.
    public static Button InfoDot(string title, string text)
    {
        var b = Bare(null); b.clicked += () => ShowInfo(b, title, text); b.style.width = b.style.height = 40; Center(b);
        b.style.marginTop = b.style.marginBottom = -9; b.style.marginLeft = -6; b.style.marginRight = -10; b.style.flexShrink = 0;
        b.Add(Dot(20)); return b;
    }
    // InfoOn: the same explanation on an existing element: a small (i) badge on its corner and the whole element tappable.
    public static void InfoOn(VisualElement e, string title, string text)
    {
        var d = Dot(15); d.style.position = Position.Absolute; d.style.top = -5; d.style.right = -5; e.Add(d);
        e.RegisterCallback<ClickEvent>(ev => { ev.StopPropagation(); ShowInfo(e, title, text); });
    }
    static VisualElement Dot(float size)
    {
        var dot = new VisualElement { pickingMode = PickingMode.Ignore }; dot.style.width = dot.style.height = size; Radius(dot, size / 2); Center(dot);
        dot.style.backgroundColor = Steel; Outline(dot, 1.5f, Muted);
        var i = Plain("i", Mathf.RoundToInt(size * 0.62f), Ink); Font(i, BodyBlack); Pad(i, 0, 0); i.style.unityTextAlign = TextAnchor.MiddleCenter; dot.Add(i); return dot;
    }
    public static void ShowInfo(VisualElement from, string title, string text)
    {
        var root = from.panel?.visualTree; if (root == null) return;
        var s = MakeSheet(root, title); s.onClose = () => root.Remove(s.wrap);
        s.body.Add(Para(text, 16)); s.body.Add(Gap(14)); s.body.Add(Btn("Got it", Kind.Soft, s.Close, true)); s.Open();
    }

    // ---- motion ----
    // Short, quiet motion; Android's "Remove animations" (animator scale 0) turns it all off.
    static bool? reduceMotion;
    public static bool ReduceMotion
    {
        get
        {
            if (reduceMotion != null) return reduceMotion.Value; reduceMotion = false;
#if UNITY_ANDROID && !UNITY_EDITOR
            try
            {
                using var up = new AndroidJavaClass("com.unity3d.player.UnityPlayer"); using var act = up.GetStatic<AndroidJavaObject>("currentActivity");
                using var cr = act.Call<AndroidJavaObject>("getContentResolver"); using var g = new AndroidJavaClass("android.provider.Settings$Global");
                reduceMotion = g.CallStatic<float>("getFloat", cr, "animator_duration_scale", 1f) == 0f;
            }
            catch (Exception) { }
#endif
            return reduceMotion.Value;
        }
    }
    // CSS-style transition on the named style properties ("scale", "translate", "background-color", "width", "opacity").
    public static void Ease(VisualElement e, int ms, params string[] props)
    {
        if (ReduceMotion) return;
        var names = new List<StylePropertyName>(); foreach (var p in props) names.Add(new StylePropertyName(p));
        e.style.transitionProperty = names; e.style.transitionDuration = new List<TimeValue> { new(ms, TimeUnit.Millisecond) };
        e.style.transitionTimingFunction = new List<EasingFunction> { new(EasingMode.EaseOutCubic) };
    }
    // Tween: calls step(k) with k from 0 to 1 over the given time (k = 1 at once when motion is reduced).
    public static void Tween(VisualElement owner, float seconds, Action<float> step, float delay = 0)
    {
        if (ReduceMotion) { step(1); return; }
        step(0); float start = -1; bool done = false;
        owner.schedule.Execute(() =>
        {
            if (start < 0) start = Time.realtimeSinceStartup + delay;
            float k = (Time.realtimeSinceStartup - start) / seconds; if (k < 0) return;
            k = Mathf.Clamp01(k); step(k); done = k >= 1;
        }).Every(16).Until(() => done);
    }
    public static float Out(float k) => 1 - Mathf.Pow(1 - k, 3);
    public static float Back(float k) { const float c = 1.7f; k -= 1; return 1 + (c + 1) * k * k * k + c * k * k; }
    // Pop: grow from small with a little overshoot (a ticked set, a new reward).
    public static void Pop(VisualElement e, float from = 0.5f, float seconds = 0.32f, float delay = 0) =>
        Tween(e, seconds, k => { float s = Mathf.LerpUnclamped(from, 1, Back(k)); e.style.scale = new Scale(new Vector3(s, s, 1)); }, delay);
    // TintIn: the picked fill fades in from the plain surface.
    public static void TintIn(VisualElement e, Color to)
    {
        e.style.backgroundImage = StyleKeyword.None; e.style.backgroundColor = to; if (ReduceMotion) return;
        e.style.backgroundColor = Hex(0x262B35); Ease(e, 220, "background-color", "scale");
        e.schedule.Execute(() => e.style.backgroundColor = to).StartingIn(16);
    }
    // Count-up for numbers on reward screens: "+50 Iron" counts from 0.
    public static void CountUp(Label l, int to, Func<int, string> fmt, float seconds = 0.7f, float delay = 0) =>
        Tween(l, seconds, k => l.text = fmt(Mathf.RoundToInt(to * Out(k))), delay);
    // Skeleton: a shimmering placeholder block while something loads.
    public static VisualElement Skeleton(float h, float r = 14)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.height = h; Radius(e, r); e.style.backgroundColor = Steel;
        if (!ReduceMotion) e.schedule.Execute(() => e.style.opacity = 0.55f + 0.35f * Mathf.Sin(Time.realtimeSinceStartup * 4f)).Every(33);
        return e;
    }
    // Segmented tabs with a lime indicator that slides from the last tab to the new one (screens redraw on switch,
    // so the last index is remembered per key).
    static readonly Dictionary<string, int> tabLast = new();
    public static VisualElement Tabs(string key, IList<string> labels, int on, Action<int> pick)
    {
        int n = labels.Count; var row = Row(); row.style.height = 46; Radius(row, 23); row.style.flexShrink = 0;
        Depth(row, Hex(0x2C323D), Hex(0x20252D), Hex(0x0C0E12), SurfaceLip);
        var slot = new VisualElement { pickingMode = PickingMode.Ignore }; slot.style.position = Position.Absolute; slot.style.top = 0; slot.style.bottom = 0; slot.style.width = Length.Percent(100f / n);
        var ind = new VisualElement { pickingMode = PickingMode.Ignore }; ind.style.flexGrow = 1; ind.style.marginLeft = ind.style.marginRight = ind.style.marginTop = ind.style.marginBottom = 3; Radius(ind, 20);
        ind.style.backgroundImage = Grad(Hex(0xD8FF3D), Hex(0xB5EC00)); slot.Add(ind); row.Add(slot);
        int from = tabLast.TryGetValue(key, out var f) ? f : on; tabLast[key] = on;
        slot.style.left = Length.Percent(100f * from / n);
        if (from != on) { Ease(slot, 240, "left"); slot.schedule.Execute(() => slot.style.left = Length.Percent(100f * on / n)).StartingIn(16); }
        for (int i = 0; i < n; i++)
        {
            int ix = i; var b = Bare(() => pick(ix)); b.style.flexGrow = 1; b.style.flexBasis = 0; b.style.height = Length.Percent(100); Center(b);
            var l = Plain(labels[i], 14, i == on ? OnVolt : Ink); Font(l, BodyBlack); b.Add(l); Press(b); row.Add(b);
        }
        return row;
    }
    // Confetti: a short burst of lime / orange / sky bits over a card (a reward moment). Skipped when motion is reduced.
    public static void Confetti(VisualElement host, int delayMs = 0)
    {
        if (ReduceMotion) return;
        var layer = new VisualElement { pickingMode = PickingMode.Ignore }; layer.style.position = Position.Absolute; layer.style.left = layer.style.right = layer.style.top = layer.style.bottom = 0; host.Add(layer);
        var rnd = new System.Random(7); var bits = new List<(float x, float vx, float vy, float spin, Color c)>(); Color[] cs = { Volt, Reward, Hex(0x3CB5FE), Ink };
        for (int i = 0; i < 22; i++) bits.Add(((float)rnd.NextDouble(), (float)(rnd.NextDouble() - 0.5) * 160, -120 - (float)rnd.NextDouble() * 160, (float)rnd.NextDouble() * 6, cs[i % cs.Length]));
        float t = -1;
        layer.generateVisualContent += ctx =>
        {
            if (t < 0) return; var p = ctx.painter2D; var r = layer.contentRect;
            foreach (var (x, vx, vy, spin, c) in bits)
            {
                float px = x * r.width + vx * t, py = r.height * 0.5f + vy * t + 260 * t * t, a = Mathf.Clamp01(1.4f - t * 1.4f); if (a <= 0) continue;
                p.fillColor = new Color(c.r, c.g, c.b, a); float w = 5, h = 9, ang = spin * t * 4;
                var cx = Mathf.Cos(ang); var sx = Mathf.Sin(ang); Vector2 P(float u, float v) => new(px + u * cx - v * sx, py + u * sx + v * cx);
                p.BeginPath(); p.MoveTo(P(-w / 2, -h / 2)); p.LineTo(P(w / 2, -h / 2)); p.LineTo(P(w / 2, h / 2)); p.LineTo(P(-w / 2, h / 2)); p.ClosePath(); p.Fill();
            }
        };
        float start = 0;
        layer.schedule.Execute(() => { if (t < 0) start = Time.realtimeSinceStartup; t = Time.realtimeSinceStartup - start; layer.MarkDirtyRepaint(); if (t > 1.1f) layer.RemoveFromHierarchy(); })
            .StartingIn(delayMs).Every(16).Until(() => t > 1.1f);
    }
    // PopNext: key of the item just ticked, so only its check mark pops when the screen redraws.
    public static string PopNext;

    // Empty state: an icon slot, one bold line and one helper line, centred in the space it is given.
    public static VisualElement Empty(string title, string helper, string icon = null)
    {
        var e = new VisualElement(); e.style.flexGrow = 1; e.style.alignItems = Align.Center; e.style.justifyContent = Justify.Center; e.style.paddingTop = e.style.paddingBottom = 24;
        e.Add(icon != null ? Icon(icon, 64) : IconSlot(64)); e.Add(Gap(12));
        var t = Plain(title, 18, Ink); Font(t, BodyBlack); t.style.unityTextAlign = TextAnchor.MiddleCenter; t.style.whiteSpace = WhiteSpace.Normal; e.Add(t);
        if (helper != null) { var h = Sub(helper); h.style.unityTextAlign = TextAnchor.MiddleCenter; h.style.marginTop = 4; e.Add(h); }
        return e;
    }

    public static VisualElement Gap(float h) { var e = new VisualElement(); e.style.height = h; e.style.flexShrink = 0; return e; }

    // ---- coloured components (PWA .choice-tile, .face, .step-head, rings) ----
    // FreshPick: label of the tile just tapped, set by the screen before it redraws, so only that tile animates.
    public static string FreshPick;
    // Choice tile: dark chunky tile with art on top and a bold label; lime rim when picked.
    public static Button Tile(VisualElement art, string label, bool on, Action click, Color? ink = null)
    {
        var b = Bare(click); b.style.flexDirection = FlexDirection.Column; b.style.alignItems = Align.Center; b.style.justifyContent = Justify.Center;
        b.style.minHeight = 86; Pad(b, 8, 4); Radius(b, CardRadius); b.style.flexGrow = 1; b.style.flexBasis = 0;
        Depth(b, Hex(0x2C323D), Hex(0x20252D), Hex(0x0C0E12), SurfaceLip);
        if (on) { if (label == FreshPick) FreshPick = null; b.style.backgroundImage = Grad(Hex(0x2C4519), Hex(0x16230E)); } // picked: gentle green gradient
        b.style.borderLeftWidth = b.style.borderRightWidth = b.style.borderTopWidth = 2;
        b.style.borderLeftColor = b.style.borderRightColor = b.style.borderTopColor = on ? Volt : new Color(1, 1, 1, 0.06f);
        if (on) b.style.borderBottomColor = Hex(0x7FA300);
        b.Add(art); var l = Plain(label, 13, ink ?? Ink); Font(l, BodyBlack); l.style.marginTop = 4; l.style.unityTextAlign = TextAnchor.MiddleCenter; b.Add(l);
        Press(b); return b;
    }
    // Progress bar (PWA .xp-bar): steel track, rounded fill.
    public static VisualElement Bar(float pct, Color fill, float h = 10)
    {
        var tr = new VisualElement(); tr.style.height = h; tr.style.backgroundColor = Steel; Radius(tr, h / 2); tr.style.overflow = Overflow.Hidden;
        var f = new VisualElement(); f.style.height = h; f.style.width = new Length(Mathf.Clamp01(pct) * 100, LengthUnit.Percent); f.style.backgroundColor = fill; Radius(f, h / 2); tr.Add(f); return tr;
    }
    // Step header: lime number badge (a tick once answered) + title.
    public static VisualElement StepHead(int n, string title, bool done)
    {
        var r = Row(); r.style.marginBottom = 8;
        var badge = Plain(done ? "" : n.ToString(), 13, Volt); Font(badge, BodyBlack); badge.style.width = badge.style.height = 26; Radius(badge, 13);
        badge.style.backgroundColor = done ? Volt : Hex(0x2C323D); // PWA: dark badge with a lime number, lime once answered
        badge.style.unityTextAlign = TextAnchor.MiddleCenter; badge.style.marginRight = 8; r.Add(badge);
        if (done) badge.Add(Tick(26, OnVolt));
        var t = Plain(title, 16, Ink); Font(t, BodyBlack); r.Add(t); return r;
    }
    // Glossy icon disc (check-in face style: shadow, dark rim, lit top, gloss oval) with an icon on it. Placeholder art until the real badges land.
    public static VisualElement GlossIcon(string icon, Color c, float size = 52)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size; e.style.flexShrink = 0; Center(e);
        var dark = Color.Lerp(c, Color.black, 0.38f);
        e.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; float k = size / 48f; void Disc(float x, float y, float r, Color col) { p.fillColor = col; p.BeginPath(); p.Arc(new(x * k, y * k), r * k, 0, 360); p.Fill(); }
            Disc(24.6f, 26.8f, 21.4f, new Color(0.02f, 0.03f, 0.08f, 0.42f)); Disc(24, 24, 21.5f, dark); Disc(24, 23.2f, 20.6f, Color.Lerp(dark, c, 0.55f));
            Disc(24, 22.4f, 19.6f, c); Disc(24, 20.5f, 15.5f, Color.Lerp(c, Color.white, 0.12f));
        };
        var ic = Icon(icon, size * 0.56f); ic.pickingMode = PickingMode.Ignore; e.Add(ic);
        var gloss = new VisualElement { pickingMode = PickingMode.Ignore }; gloss.style.position = Position.Absolute; gloss.style.left = gloss.style.top = 0; gloss.style.width = gloss.style.height = size;
        gloss.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; float k = size / 48f; const float q = 0.5523f; float x = 17.5f * k, y = 12.5f * k, rx = 8.5f * k, ry = 4.6f * k;
            p.fillColor = new Color(1, 1, 1, 0.42f); p.BeginPath(); p.MoveTo(new(x + rx, y));
            p.BezierCurveTo(new(x + rx, y + ry * q), new(x + rx * q, y + ry), new(x, y + ry)); p.BezierCurveTo(new(x - rx * q, y + ry), new(x - rx, y + ry * q), new(x - rx, y));
            p.BezierCurveTo(new(x - rx, y - ry * q), new(x - rx * q, y - ry), new(x, y - ry)); p.BezierCurveTo(new(x + rx * q, y - ry), new(x + rx, y - ry * q), new(x + rx, y)); p.ClosePath(); p.Fill();
        };
        e.Add(gloss); return e;
    }
    // Done control for sets and moves: empty rounded box with a faint "Done" hint, or a lime box with a bold tick.
    public static VisualElement DoneBox(bool on, float size = 44)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size; e.style.flexShrink = 0; Radius(e, size * 0.28f); Center(e);
        if (on) { e.style.backgroundImage = Grad(Hex(0xE4FF5C), Hex(0x9BD000)); e.style.borderBottomWidth = 3; e.style.borderBottomColor = Hex(0x5F7F00); e.Add(Tick(size, OnVolt)); }
        else { e.style.backgroundColor = Hex(0x121418); Outline(e, 2, new Color(1, 1, 1, 0.22f)); var h = Plain("Done", 10, new Color(1, 1, 1, 0.38f)); Font(h, BodyBlack); h.pickingMode = PickingMode.Ignore; e.Add(h); }
        return e;
    }
    // Segmented switch ([ kg | lbs ]): a lime highlight slides to the picked side, then pick(i) runs.
    public static VisualElement Segmented(string[] labels, int sel, Action<int> pick, float segW = 58)
    {
        var box = new VisualElement(); box.style.flexDirection = FlexDirection.Row; box.style.height = 40; box.style.flexShrink = 0; Radius(box, 20);
        box.style.backgroundColor = Hex(0x121418); box.style.paddingLeft = box.style.paddingRight = 3; Outline(box, 1, new Color(1, 1, 1, 0.08f));
        var hi = new VisualElement { pickingMode = PickingMode.Ignore }; hi.style.position = Position.Absolute; hi.style.top = hi.style.bottom = 3; hi.style.width = segW; Radius(hi, 17);
        hi.style.left = 3 + sel * segW; hi.style.backgroundImage = Grad(Hex(0xEEFF85), Hex(0x8FC400)); Ease(hi, 200, "left"); box.Add(hi);
        var ls = new List<Label>(); int cur = sel;
        for (int i = 0; i < labels.Length; i++)
        {
            int k = i; var b = Bare(() =>
            {
                if (k == cur) return; cur = k; hi.style.left = 3 + k * segW;
                for (int j = 0; j < ls.Count; j++) ls[j].style.color = j == k ? OnVolt : Muted;
                box.schedule.Execute(() => pick(k)).StartingIn(ReduceMotion ? 0 : 220);
            });
            b.style.width = segW; Center(b); var l = Plain(labels[i], 14, i == sel ? OnVolt : Muted); Font(l, BodyBlack); l.pickingMode = PickingMode.Ignore; ls.Add(l); b.Add(l); box.Add(b);
        }
        return box;
    }
    // Expand / shrink corners for the demo sheet.
    public static VisualElement ExpandIcon(Func<bool> full, float size = 20)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size;
        e.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; p.strokeColor = Volt; p.lineWidth = 2.6f; p.lineCap = LineCap.Round; p.lineJoin = LineJoin.Round; float a = 3, b = size - 3, m = size * 0.2f; bool f = full(); p.lineWidth = size < 20 ? 2.2f : 2.6f;
            foreach (var (cx, cy, sx, sy) in new[] { (a, a, 1f, 1f), (b, a, -1f, 1f), (a, b, 1f, -1f), (b, b, -1f, -1f) })
            {   // expand: brackets at the corners; shrink: brackets pointing in
                p.BeginPath();
                if (!f) { p.MoveTo(new(cx, cy + sy * m)); p.LineTo(new(cx, cy)); p.LineTo(new(cx + sx * m, cy)); }
                else { p.MoveTo(new(cx + sx * m, cy)); p.LineTo(new(cx + sx * m, cy + sy * m)); p.LineTo(new(cx, cy + sy * m)); }
                p.Stroke();
            }
        };
        return e;
    }
    // Bold rounded tick, centred in a square box (same shape as the big "Nothing hurts" check, drawn in code).
    public static VisualElement Tick(float size, Color c)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.position = Position.Absolute; e.style.left = e.style.top = 0; e.style.width = e.style.height = size;
        e.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; float k = size / 26f; p.strokeColor = c; p.lineWidth = 3.4f * k; p.lineCap = LineCap.Round; p.lineJoin = LineJoin.Round;
            p.BeginPath(); p.MoveTo(new(7.6f * k, 13.4f * k)); p.LineTo(new(11.4f * k, 17.2f * k)); p.LineTo(new(18.6f * k, 9.2f * k)); p.Stroke();
        };
        return e;
    }
    // Energy battery drawn in code: one shared glossy battery (shadow, dark rim, steel body, gloss strip), only the charge changes.
    // bars = 1 (low, red), 2 (okay, lime) or 4 (high, lime + a small lightning mark).
    public static VisualElement Battery(int bars, float size)
    {
        var art = Resources.Load<Texture2D>("Icons/battery_" + (bars <= 1 ? "low" : bars <= 2 ? "okay" : "high")); // 3D art from icon-lab/checkin-row.html
        if (art) return Icon("battery_" + (bars <= 1 ? "low" : bars <= 2 ? "okay" : "high"), size);
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size;
        var fill = bars == 1 ? Hex(0xFF5A4E) : Hex(0xB8F000);
        e.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; float k = size / 48f; Vector2 P(float x, float y) => new(x * k, y * k);
            void RR(float x, float y, float w, float h, float r, Color col)
            {
                p.fillColor = col; p.BeginPath(); p.MoveTo(P(x + r, y)); p.LineTo(P(x + w - r, y)); p.ArcTo(P(x + w, y), P(x + w, y + r), r * k);
                p.LineTo(P(x + w, y + h - r)); p.ArcTo(P(x + w, y + h), P(x + w - r, y + h), r * k); p.LineTo(P(x + r, y + h)); p.ArcTo(P(x, y + h), P(x, y + h - r), r * k);
                p.LineTo(P(x, y + r)); p.ArcTo(P(x, y), P(x + r, y), r * k); p.ClosePath(); p.Fill();
            }
            RR(15.2f, 8.6f, 22, 37.5f, 5.5f, new Color(0.02f, 0.03f, 0.08f, 0.42f));  // drop shadow
            RR(19, 4, 10, 6, 2, Hex(0x9AA3B2)); RR(19, 4, 10, 2.2f, 1.1f, Hex(0xC9D0DB)); // cap
            RR(13, 7, 22, 38, 6, Hex(0x0E1014));                                        // dark rim
            RR(14.6f, 8.6f, 18.8f, 34.8f, 4.6f, Hex(0x2A2F38));                         // body
            RR(14.6f, 8.6f, 18.8f, 17, 4.6f, Hex(0x323844));                            // lighter top half
            for (int b = 0; b < 4; b++)
            {
                float y = 36.4f - b * 8f; bool lit = b < bars;
                RR(17, y, 14, 6.4f, 1.6f, lit ? fill : Hex(0x1E2229));
                if (lit) RR(17.6f, y + 0.6f, 12.8f, 2.1f, 1f, Color.Lerp(fill, Color.white, 0.45f)); // bar shine
            }
            RR(15.6f, 9.6f, 3.2f, 31, 1.6f, new Color(1, 1, 1, 0.16f));                 // gloss strip
            if (bars >= 4)
            {   // small lightning mark over the charge
                p.fillColor = Hex(0x1A1F08); p.strokeColor = Hex(0xF6FFD0); p.lineWidth = 1.2f * k; p.lineJoin = LineJoin.Round;
                p.BeginPath(); p.MoveTo(P(26.2f, 14)); p.LineTo(P(19.6f, 27)); p.LineTo(P(23.6f, 27)); p.LineTo(P(21.8f, 36.5f)); p.LineTo(P(28.6f, 23)); p.LineTo(P(24.6f, 23)); p.ClosePath(); p.Fill(); p.Stroke();
            }
        };
        return e;
    }
    // Mood face drawn in code (src/screens/CheckIn.jsx MOUTHS): tinted disc, two eyes, a mouth from frown to grin.
    public static readonly Color[] MoodColors = { Hex(0xFF6B5E), Hex(0xFF9A4D), Hex(0xFFD23F), Hex(0x9BE15D), Hex(0xC8FF00) };
    static readonly float[][] Mouths = { // x0 y0 cx cy x1 y1 in a 48 box
        new[] { 15f, 34, 24, 26, 33, 34 }, new[] { 16f, 33, 24, 29, 32, 33 }, new[] { 16f, 32, 24, 32, 32, 32 }, new[] { 16f, 30, 24, 36, 32, 30 }, new[] { 14f, 29, 24, 40, 34, 29 } };
    // Glossy filled face (same rendered look as the battery / bandage icons): drop shadow, darker rim fading to the full
    // mood colour at the top, a white gloss highlight, dark features with eye glints.
    public static VisualElement Face(int i, float size)
    {
        var id = "mood_" + new[] { "awful", "low", "okay", "good", "great" }[Mathf.Clamp(i, 0, 4)]; // 3D art from icon-lab/checkin-row.html
        if (Resources.Load<Texture2D>("Icons/" + id)) return Icon(id, size);
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size; var c = MoodColors[i]; var m = Mouths[i];
        var dark = Color.Lerp(c, Color.black, 0.32f); var ink = Hex(0x2A1A12);
        e.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; float k = size / 48f; Vector2 P(float x, float y) => new(x * k, y * k);
            void Disc(float x, float y, float r, Color col) { p.fillColor = col; p.BeginPath(); p.Arc(P(x, y), r * k, 0, 360); p.Fill(); }
            void Oval(float x, float y, float rx, float ry, Color col)
            {
                const float q = 0.5523f; p.fillColor = col; p.BeginPath(); p.MoveTo(P(x + rx, y));
                p.BezierCurveTo(P(x + rx, y + ry * q), P(x + rx * q, y + ry), P(x, y + ry)); p.BezierCurveTo(P(x - rx * q, y + ry), P(x - rx, y + ry * q), P(x - rx, y));
                p.BezierCurveTo(P(x - rx, y - ry * q), P(x - rx * q, y - ry), P(x, y - ry)); p.BezierCurveTo(P(x + rx * q, y - ry), P(x + rx, y - ry * q), P(x + rx, y)); p.ClosePath(); p.Fill();
            }
            Disc(24.6f, 26.8f, 21.4f, new Color(0.02f, 0.03f, 0.08f, 0.42f));        // drop shadow
            Disc(24, 24, 21.5f, dark);                                               // rim, darkest at the bottom
            Disc(24, 23.2f, 20.6f, Color.Lerp(dark, c, 0.55f));
            Disc(24, 22.4f, 19.6f, c);                                               // full colour, lighter toward the top
            Disc(24, 20.5f, 15.5f, Color.Lerp(c, Color.white, 0.12f));
            Oval(17.5f, 12.5f, 8.5f, 4.6f, new Color(1, 1, 1, 0.5f));               // gloss
            Disc(30.5f, 10.8f, 1.7f, new Color(1, 1, 1, 0.55f));
            foreach (var x in new[] { 17f, 31f }) { Disc(x, 21, 3.3f, ink); Disc(x + 1f, 19.9f, 1.1f, new Color(1, 1, 1, 0.85f)); }
            p.strokeColor = ink; p.lineWidth = 3.4f * k; p.lineCap = LineCap.Round; p.BeginPath(); p.MoveTo(P(m[0], m[1])); p.QuadraticCurveTo(P(m[2], m[3]), P(m[4], m[5])); p.Stroke();
        };
        return e;
    }
    // Picked state for check-in tiles: rests a little bigger, scaled from its centre (transform only, no reflow).
    // fresh = the tile just tapped: it bounces in and a gloss sweep crosses it once.
    public static void Picked(VisualElement t, bool fresh)
    {
        const float rest = 1.04f; t.userData = rest; t.style.overflow = Overflow.Hidden;
        if (!fresh || ReduceMotion) { t.style.scale = new Scale(new Vector3(rest, rest, 1)); return; }
        Tween(t, 0.34f, k => { float s2 = Mathf.LerpUnclamped(0.92f, rest, Back(k)); t.style.scale = new Scale(new Vector3(s2, s2, 1)); });
        var sweep = new VisualElement { pickingMode = PickingMode.Ignore }; sweep.style.position = Position.Absolute; sweep.style.top = -20; sweep.style.bottom = -20;
        sweep.style.width = Length.Percent(28); sweep.style.backgroundColor = new Color(1, 1, 1, 0.16f); sweep.style.rotate = new Rotate(18); t.Add(sweep);
        Tween(sweep, 0.5f, k => { sweep.style.left = Length.Percent(Mathf.Lerp(-40, 120, Out(k))); if (k >= 1) sweep.RemoveFromHierarchy(); }, 0.06f);
    }
    // Shine: a soft light band that crosses a button every few seconds (an enabled call to action).
    public static void ShineLoop(VisualElement b)
    {
        if (ReduceMotion) return;
        var band = new VisualElement { pickingMode = PickingMode.Ignore }; band.style.position = Position.Absolute; band.style.top = -30; band.style.bottom = -30;
        band.style.width = 36; band.style.backgroundColor = new Color(1, 1, 1, 0.22f); band.style.rotate = new Rotate(20); band.style.left = Length.Percent(-30); b.Add(band);
        float t0 = Time.realtimeSinceStartup;
        band.schedule.Execute(() => { float ph = (Time.realtimeSinceStartup - t0) % 3.2f; band.style.left = Length.Percent(ph < 0.9f ? Mathf.Lerp(-30, 130, Out(ph / 0.9f)) : -30); }).Every(16);
    }
    // Glow pulse: a lime halo swells out behind an element once (the button just became available).
    public static void GlowPulse(VisualElement host, VisualElement target)
    {
        if (ReduceMotion) return;
        var halo = new VisualElement { pickingMode = PickingMode.Ignore }; halo.style.position = Position.Absolute; Radius(halo, 26);
        halo.style.left = halo.style.right = 0; halo.style.top = 8; halo.style.bottom = 0; halo.style.backgroundColor = new Color(Volt.r, Volt.g, Volt.b, 0.5f); host.Insert(0, halo);
        Tween(halo, 0.7f, k => { float g = 10 * Out(k); halo.style.left = halo.style.right = -g; halo.style.top = 8 - g; halo.style.bottom = -g; halo.style.opacity = 1 - k; if (k >= 1) halo.RemoveFromHierarchy(); });
        Tween(target, 0.45f, k => { float s2 = 1 + 0.05f * Mathf.Sin(k * Mathf.PI); target.style.scale = new Scale(new Vector3(s2, s2, 1)); });
    }
    // Backdrop: a barely-there radial lift in the middle and a faint dot + Kara-horn pattern, so a screen isn't flat black.
    public static void Backdrop(VisualElement screen)
    {
        var bg = new VisualElement { pickingMode = PickingMode.Ignore }; bg.style.position = Position.Absolute; bg.style.left = bg.style.right = bg.style.top = bg.style.bottom = 0;
        bg.style.backgroundImage = Grad(Hex(0x15171B), Hex(0x0E0F12)); // soft top-to-bottom depth under the pattern
        bg.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; var r = bg.contentRect; var mid = new Vector2(r.width / 2, r.height * 0.42f); float max = Mathf.Max(r.width, r.height) * 0.7f;
            for (int n = 0; n < 14; n++) { p.fillColor = new Color(1, 1, 1, 0.0055f); p.BeginPath(); p.Arc(mid, max * (1 - n / 14f), 0, 360); p.Fill(); } // stacked discs: lighter toward the centre
            const float gap = 34; int row = 0;
            for (float y = gap / 2; y < r.height; y += gap, row++)
                for (float x = (row % 2 == 0 ? gap / 2 : gap); x < r.width; x += gap)
                {
                    if ((row + (int)(x / gap)) % 5 == 0)
                    {   // tiny pair of horns
                        p.strokeColor = new Color(1, 1, 1, 0.03f); p.lineWidth = 1.6f; p.lineCap = LineCap.Round;
                        p.BeginPath(); p.MoveTo(new(x - 2, y + 2)); p.QuadraticCurveTo(new(x - 8, y), new(x - 6, y - 5)); p.Stroke();
                        p.BeginPath(); p.MoveTo(new(x + 2, y + 2)); p.QuadraticCurveTo(new(x + 8, y), new(x + 6, y - 5)); p.Stroke();
                    }
                    else { p.fillColor = new Color(1, 1, 1, 0.03f); p.BeginPath(); p.Arc(new(x, y), 1.3f, 0, 360); p.Fill(); }
                }
        };
        screen.Insert(0, bg);
    }
    // Progress ring (Activity "Move / Train / Check-in"): dark track, coloured arc from 12 o'clock.
    public static VisualElement Ring(float pct, Color c, float size, float width = 9)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size;
        e.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; var mid = new Vector2(size / 2, size / 2); float r = size / 2 - width / 2;
            p.lineWidth = width; p.lineCap = LineCap.Round;
            p.strokeColor = new Color(c.r, c.g, c.b, 0.18f); p.BeginPath(); p.Arc(mid, r, 0, 360); p.Stroke();
            float a = Mathf.Clamp01(pct) * 360; if (a <= 0.5f) return;
            p.strokeColor = c; p.BeginPath(); p.Arc(mid, r, -90, -90 + a); p.Stroke();
        };
        return e;
    }

    // ---- sheet (.sheet): slides up from the bottom over a scrim; tap the scrim or X to close ----
    public class Sheet
    {
        public VisualElement wrap, body, card; public Label title; public Action onClose;
        public void Open()
        {
            wrap.style.display = DisplayStyle.Flex; if (ReduceMotion || card == null) return;
            card.style.translate = new Translate(0, Length.Percent(100)); Ease(card, 220, "translate");
            card.schedule.Execute(() => card.style.translate = new Translate(0, 0)).StartingIn(16);
        }
        public void Close() { wrap.style.display = DisplayStyle.None; onClose?.Invoke(); }
        public bool IsOpen => wrap.style.display == DisplayStyle.Flex;
    }
    public static Sheet MakeSheet(VisualElement root, string title)
    {
        var s = new Sheet();
        s.wrap = Fill(new VisualElement()); s.wrap.style.backgroundColor = Scrim; s.wrap.style.justifyContent = Justify.FlexEnd; s.wrap.style.display = DisplayStyle.None;
        s.wrap.RegisterCallback<PointerDownEvent>(e => { if (e.target == s.wrap) s.Close(); });
        var card = new VisualElement(); card.style.backgroundColor = CardBg; s.card = card;
        card.style.borderTopLeftRadius = card.style.borderTopRightRadius = 26; Pad(card, 16, 18); card.style.paddingBottom = 24; card.style.maxHeight = new Length(80, LengthUnit.Percent);
        var head = Row(new VisualElement()); head.style.justifyContent = Justify.SpaceBetween;
        s.title = Plain(title, 20, Ink); Font(s.title, BodyBlack); head.Add(s.title); head.Add(Round("×", s.Close));
        s.body = new ScrollView(); s.body.style.marginTop = 10;
        card.Add(head); card.Add(s.body); s.wrap.Add(card); root.Add(s.wrap);
        return s;
    }

    // ---- confirm (askConfirm in ui.jsx): a styled sheet instead of a system dialog ----
    public static void Confirm(VisualElement root, string title, string text, string ok, string cancel, Action<bool> done)
    {
        var s = MakeSheet(root, title); bool answered = false;
        void Answer(bool v) { if (answered) return; answered = true; s.onClose = null; s.Close(); root.Remove(s.wrap); done?.Invoke(v); }
        s.onClose = () => Answer(false);
        s.body.Add(Sub(text)); s.body.Add(Gap(14));
        var okB = Btn(ok, Kind.Primary, () => Answer(true)); s.body.Add(okB); s.body.Add(Gap(8));
        s.body.Add(Btn(cancel, Kind.Soft, () => Answer(false)));
        s.Open();
    }

    // ---- toasts (.toaster): stack above the tabs, fade out on their own ----
    public enum ToastKind { Info, Success, Warn }
    public class Toaster
    {
        readonly VisualElement box; readonly List<(VisualElement e, float until)> live = new();
        public Toaster(VisualElement root, float bottom = 150)
        {
            box = new VisualElement(); box.style.position = Position.Absolute; box.style.left = 12; box.style.right = 12; box.style.bottom = bottom;
            box.pickingMode = PickingMode.Ignore; root.Add(box);
        }
        public void Show(string text, ToastKind kind = ToastKind.Info, float seconds = 2.5f)
        {
            if (kind != ToastKind.Info) Fx.Play(kind == ToastKind.Success ? "success" : "error");
            var t = new VisualElement(); Radius(t, 16); Pad(t, 12, 14); t.style.marginTop = 6; t.pickingMode = PickingMode.Ignore;
            t.style.backgroundColor = kind switch { ToastKind.Success => Volt, ToastKind.Warn => Hex(0x5A2A12), _ => Steel };
            var l = Plain(text, 14, kind == ToastKind.Success ? OnVolt : Ink); Font(l, BodyBlack); l.style.whiteSpace = WhiteSpace.Normal; t.Add(l);
            box.Add(t); live.Add((t, Time.time + seconds));
            if (live.Count > 3) { box.Remove(live[0].e); live.RemoveAt(0); }
        }
        public void Tick()
        {
            for (int i = live.Count - 1; i >= 0; i--)
            {
                float left = live[i].until - Time.time;
                if (left <= 0) { box.Remove(live[i].e); live.RemoveAt(i); }
                else live[i].e.style.opacity = Mathf.Clamp01(left / 0.3f);
            }
        }
    }

    // ---- panel + layout helpers ----
    public static UIDocument MakeDocument(string name)
    {
        var go = new GameObject(name); go.SetActive(false);
        var ps = ScriptableObject.CreateInstance<PanelSettings>();
        ps.scaleMode = PanelScaleMode.ScaleWithScreenSize; ps.referenceResolution = new Vector2Int(420, 900);
        ps.screenMatchMode = PanelScreenMatchMode.MatchWidthOrHeight; ps.match = 0.5f;
        ps.themeStyleSheet = Resources.Load<ThemeStyleSheet>("UI/CarabuffTheme"); // players get no default theme otherwise
        var doc = go.AddComponent<UIDocument>(); doc.panelSettings = ps;
        return doc;
    }
    public static void Theme(VisualElement root) { Font(root, Body); root.style.color = Ink; }
    public static T Row<T>(T e) where T : VisualElement { e.style.flexDirection = FlexDirection.Row; e.style.alignItems = Align.Center; return e; }
    public static VisualElement Row() => Row(new VisualElement());
    public static void Center(VisualElement e) { e.style.alignItems = Align.Center; e.style.justifyContent = Justify.Center; }
    public static void Radius(VisualElement e, float r) { e.style.borderTopLeftRadius = e.style.borderTopRightRadius = e.style.borderBottomLeftRadius = e.style.borderBottomRightRadius = r; }
    public static void Pad(VisualElement e, float v, float h) { e.style.paddingTop = e.style.paddingBottom = v; e.style.paddingLeft = e.style.paddingRight = h; }
    public static void Outline(VisualElement e, float w, Color c)
    {
        e.style.borderTopWidth = e.style.borderBottomWidth = e.style.borderLeftWidth = e.style.borderRightWidth = w;
        e.style.borderTopColor = e.style.borderBottomColor = e.style.borderLeftColor = e.style.borderRightColor = c;
    }
    public static VisualElement Box(float w, float h, Color c, float r) { var e = new VisualElement(); e.style.width = w; e.style.height = h; e.style.backgroundColor = c; Radius(e, r); return e; }
    public static T Fill<T>(T e) where T : VisualElement => Abs(e, 0, 0, 0, 0);
    public static T Abs<T>(T e, float? top = null, float? left = null, float? right = null, float? bottom = null) where T : VisualElement
    {
        e.style.position = Position.Absolute;
        if (top != null) e.style.top = top.Value; if (left != null) e.style.left = left.Value; if (right != null) e.style.right = right.Value; if (bottom != null) e.style.bottom = bottom.Value;
        return e;
    }
}
