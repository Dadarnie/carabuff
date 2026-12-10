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
        var l = Plain(t, size, color ?? Ink); Font(l, Display);
        l.style.unityTextOutlineWidth = outline * 0.9f; l.style.unityTextOutlineColor = Navy;
        if (outline > 0) l.style.textShadow = new TextShadow { offset = new Vector2(0, 3f), blurRadius = 0, color = Navy };
        return l;
    }
    public static Label H1(string t) { var l = Plain(t, 30, Ink); Font(l, BodyBlack); return l; }
    public static Label Eyebrow(string t) { var l = Plain(t, 13, Volt); Font(l, BodyBlack); return l; }
    public static Label LabelText(string t) { var l = Plain(t, 12, Muted); Font(l, BodyBlack); return l; }
    public static Label Sub(string t) { var l = Plain(t, 15, Muted); Font(l, Body); l.style.whiteSpace = WhiteSpace.Normal; return l; }
    public static Label Para(string t, int size = 15) { var l = Plain(t, size, Ink); Font(l, Body); l.style.whiteSpace = WhiteSpace.Normal; return l; }
    static Label Plain(string t, int size, Color c)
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
    public static Label Chip(string text, bool ink = false)
    {
        var l = Plain(text, 12, ink ? OnVolt : Volt); Font(l, BodyBlack); Pad(l, 4, 10); Radius(l, 12);
        l.style.backgroundColor = ink ? Volt : Steel; l.style.alignSelf = Align.FlexStart; return l;
    }
    // Press feedback: shrink a little while held (motion in the app).
    static void Press(VisualElement b)
    {
        b.RegisterCallback<PointerDownEvent>(_ => b.style.scale = new Scale(new Vector3(0.96f, 0.96f, 1)), TrickleDown.TrickleDown);
        b.RegisterCallback<PointerUpEvent>(_ => b.style.scale = new Scale(Vector3.one));
        b.RegisterCallback<PointerLeaveEvent>(_ => b.style.scale = new Scale(Vector3.one));
    }
    static Button Bare(Action click)
    {
        var b = click != null ? new Button(click) : new Button(); b.text = "";
        b.style.backgroundColor = Color.clear; Outline(b, 0, Color.clear); Pad(b, 0, 0);
        b.style.marginLeft = b.style.marginRight = b.style.marginTop = b.style.marginBottom = 0; return b;
    }

    // ---- surfaces ----
    public static VisualElement Card(bool tint = false, bool tight = false)
    {
        var c = new VisualElement(); c.style.backgroundColor = tint ? Steel : CardBg; Radius(c, 24); Pad(c, tight ? 10 : 14, tight ? 14 : 16);
        if (tint) Depth(c, Hex(0x2C323D), Hex(0x22272F), Hex(0x0C0E12), 3); else Depth(c, Hex(0x262B35), Hex(0x16191F), Hex(0x0C0E12), 3); return c;
    }
    // Big game button (Subway-Surfers style): bright vertical gradient, thick dark lip, navy rim,
    // a glossy shine on the top half, and chunky Lilita text with a navy outline + drop shadow.
    static void GameButton(Button b, Kind kind, string text)
    {
        var (top, bottom, lip, fg) = kind switch
        {
            Kind.Primary => (Hex(0xE6FF6A), Hex(0x9ED400), Hex(0x5F7F00), OnVolt),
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
    public static VisualElement Gap(float h) { var e = new VisualElement(); e.style.height = h; e.style.flexShrink = 0; return e; }

    // ---- sheet (.sheet): slides up from the bottom over a scrim; tap the scrim or X to close ----
    public class Sheet
    {
        public VisualElement wrap, body; public Label title; public Action onClose;
        public void Open() { wrap.style.display = DisplayStyle.Flex; }
        public void Close() { wrap.style.display = DisplayStyle.None; onClose?.Invoke(); }
        public bool IsOpen => wrap.style.display == DisplayStyle.Flex;
    }
    public static Sheet MakeSheet(VisualElement root, string title)
    {
        var s = new Sheet();
        s.wrap = Fill(new VisualElement()); s.wrap.style.backgroundColor = Scrim; s.wrap.style.justifyContent = Justify.FlexEnd; s.wrap.style.display = DisplayStyle.None;
        s.wrap.RegisterCallback<PointerDownEvent>(e => { if (e.target == s.wrap) s.Close(); });
        var card = new VisualElement(); card.style.backgroundColor = CardBg;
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
