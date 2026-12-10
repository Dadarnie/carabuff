using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// The dashboard HUD over the gym, built from the M2 UI kit (Ui.cs). Game-style like the app's home:
// level + XP and streak top-left, resource counters top-right, stand-alone icon buttons on the right,
// a big TRAIN button, and bottom tabs.
public class Hud : MonoBehaviour
{
    Town town; UIDocument doc;
    VisualElement root; Label level, xpText, streak, iron, energy, gems, coins, week, quests, logInfo;
    VisualElement xpFill; Button buildBtn, prBtn; Sheet log; Toaster toaster;
    // the open workout log
    readonly List<LoggedSet> sets = new(); int cardio, reps = 8; float kg = 20; bool pr;

    public static Hud Create(Town t)
    {
        var doc = MakeDocument("HUD");
        var h = doc.gameObject.AddComponent<Hud>(); h.town = t; h.doc = doc;
        doc.gameObject.SetActive(true);
        return h;
    }

    void Start()
    {
        root = doc.rootVisualElement; root.pickingMode = PickingMode.Ignore; Theme(root);

        // Same layout as the app's Home (Home.jsx): HUD bar, greeting + streak + search/bell/gear, a row of widgets,
        // Kara's bubble and today's card near the thumb, then HOME / PLAN / CHECK IN / TOWN / ACTIVITY tabs.
        var top = Abs(new VisualElement(), top: 10, left: 10, right: 10);
        // row 1: level + XP, then Iron and coins
        var r1 = Row();
        var badge = Box(46, 46, Volt, 23); Outline(badge, 3, Navy); Center(badge); level = Game("1", 24, Navy, 0); badge.Add(level);
        var bar = Box(0, 30, new Color(0.06f, 0.07f, 0.1f, 0.85f), 15); bar.style.flexGrow = 1; bar.style.marginLeft = -8; bar.style.maxWidth = 130; bar.style.justifyContent = Justify.Center; bar.style.overflow = Overflow.Hidden;
        xpFill = Abs(Box(0, 30, new Color(Volt.r, Volt.g, Volt.b, 0.35f), 0), top: 0, left: 0); bar.Add(xpFill);
        xpText = Game("0/200", 15); xpText.style.unityTextAlign = TextAnchor.MiddleCenter; bar.Add(xpText);
        r1.Add(badge); r1.Add(bar); var sp1 = new VisualElement(); sp1.style.flexGrow = 1; r1.Add(sp1);
        iron = Counter(r1, "dumbbell"); coins = Counter(r1, "coin"); energy = new Label(); gems = new Label();
        top.Add(r1);
        // row 2: date + greeting card; streak pill, search, bell, settings
        var r2 = Row(); r2.style.marginTop = 8; r2.style.alignItems = Align.FlexStart;
        var greet = new VisualElement(); greet.style.backgroundColor = new Color(0.13f, 0.15f, 0.19f, 0.96f); Radius(greet, 16); Pad(greet, 6, 12); Depth(greet, Hex(0x2C323D), Hex(0x16191F), Hex(0x0A0C10), 4);
        dateText = Sub(""); greetText = Game("Hello!", 22); greetText.style.unityFontDefinition = new StyleFontDefinition(FontDefinition.FromFont(BodyBlack)); greet.Add(dateText); greet.Add(greetText); r2.Add(greet);
        var sp2 = new VisualElement(); sp2.style.flexGrow = 1; r2.Add(sp2);
        var pill = Row(); pill.style.backgroundColor = Hex(0xF2622E); Radius(pill, 22); Outline(pill, 3, Navy); Depth(pill, Hex(0xFF9440), Hex(0xF2622E), Hex(0xA8380F), 5); Pad(pill, 2, 10); pill.style.height = 44;
        pill.Add(Icon("flame", 28)); streak = Game("0", 22); pill.Add(streak); r2.Add(pill);
        r2.Add(IconRound("search", () => town.flow.OpenFind()));
        var bellBtn = IconRound("bell", () => town.flow.OpenInbox()); bellBadge = Game("", 11); var bb = Abs(Box(18, 18, Reward, 9), top: -2, right: -2); Center(bb); bb.Add(bellBadge); bellBtn.Add(bb); bellDot = bb; r2.Add(bellBtn);
        r2.Add(IconRound("gear", () => town.flow.OpenSettings()));
        top.Add(r2);
        // row 3: widgets (week, build, quests, cardio)
        var r3 = Row(); r3.style.marginTop = 10; r3.style.justifyContent = Justify.SpaceBetween;
        week = Widget(r3, "calendar", () => town.flow.Open());
        var bw = Widget(r3, "hammer", () => { town.placing = town.placing == null ? "rack" : null; Refresh(); }); buildLabel = bw;
        quests = Widget(r3, "clipboard", () => town.flow.OpenQuests());
        Widget(r3, "stopwatch", () => town.flow.OpenCardio()).text = "Log";
        top.Add(r3); root.Add(top);

        // bottom: Kara + today's card, then tabs with the big CHECK IN in the middle
        var bottom = Abs(new VisualElement(), bottom: 0, left: 0, right: 0);
        todayBox = new VisualElement(); todayBox.style.paddingLeft = todayBox.style.paddingRight = 12; todayBox.style.marginBottom = 8;
        bottom.Add(todayBox);
        var tabs = Row(); tabs.style.backgroundColor = Color.clear; tabs.style.paddingTop = 34; tabs.style.alignItems = Align.FlexEnd; tabs.style.paddingBottom = 10; tabs.style.overflow = Overflow.Visible;
        tabs.style.marginLeft = tabs.style.marginRight = 6; tabs.style.marginBottom = 6; tabs.style.overflow = Overflow.Visible;
        foreach (var (ic, name, on) in new[] { ("dumbbell", "HOME", true), ("calendar", "PLAN", false), ("plus", "CHECK IN", false), ("city", "TOWN", false), ("target", "ACTIVITY", false) })
        {
            var tab = new Button(() => { if (name == "PLAN") town.flow.Open(); else if (name == "CHECK IN") town.flow.CheckInNow(); else if (name == "TOWN") { town.placing = town.placing == null ? "rack" : null; Refresh(); } else if (name == "ACTIVITY") town.flow.OpenProgress("activity"); }); tab.text = "";
            tab.style.flexGrow = 1; tab.style.flexBasis = 0; tab.style.alignItems = Align.Center; tab.style.justifyContent = Justify.FlexEnd; Outline(tab, 0, Color.clear); Pad(tab, 0, 0);
            tab.style.overflow = Overflow.Visible; tab.style.height = 64; tab.style.paddingBottom = 6; Radius(tab, 18); tab.style.marginLeft = tab.style.marginRight = 3;
            if (name == "CHECK IN") { tab.style.backgroundColor = Color.clear; var c = Box(76, 76, Volt, 38); Outline(c, 4, Navy); c.style.backgroundImage = Grad(Hex(0xD8FF3D), Hex(0x9ED400)); Center(c); c.style.flexShrink = 0; c.style.position = Position.Absolute; c.style.left = Length.Percent(50); c.style.marginLeft = -38; c.style.top = -36; c.Add(Icon(ic, 58)); tab.Add(c); tab.Add(Game(name, 12, Volt)); }
            else
            {
                if (on) Depth(tab, Hex(0xD8FF3D), Hex(0xB5EC00), Hex(0x7FA300), 4); else Depth(tab, Hex(0x2C323D), Hex(0x1A1E25), Hex(0x0A0C10), 4);
                var icon = Icon(ic, 66); icon.style.position = Position.Absolute; icon.style.top = -30; tab.Add(icon); // big icon pops out of its tile
                tab.Add(Game(name, 13, on ? Navy : Ink, on ? 0 : 2));
            }
            tabs.Add(tab);
        }
        bottom.Add(tabs); root.Add(bottom);

        BuildLog();
        toaster = new Toaster(root);
        Refresh();
    }

    void Update() => toaster?.Tick();

    public void Toast(string t) => toaster?.Show(t);
    public void Toast(string t, ToastKind kind) => toaster?.Show(t, kind);

    public bool OverUi(Vector3 screen)
    {
        var panel = root?.panel; if (panel == null) return false;
        var e = panel.Pick(RuntimePanelUtils.ScreenToPanel(panel, new Vector2(screen.x, Screen.height - screen.y)));
        return e != null && e != root;
    }

    public void Refresh()
    {
        if (root == null) return;
        var d = town.data;
        level.text = d.Level.ToString(); xpText.text = $"{d.XpInLevel} / 200"; xpFill.style.width = new Length(d.XpInLevel / 2f, LengthUnit.Percent);
        streak.text = d.Streak.ToString();
        iron.text = d.bank.iron.ToString(); energy.text = d.bank.energy.ToString(); gems.text = d.bank.gems.ToString(); coins.text = d.bank.coins.ToString();
        int thisWeek = 0; var start = DateTime.Now.Date.AddDays(-(int)DateTime.Now.DayOfWeek);
        foreach (var w in d.workoutDays) if (DateTime.TryParse(w, out var dt) && dt >= start) thisWeek++;
        week.text = $"{thisWeek}/4"; quests.text = $"{town.flow?.QuestsDone() ?? 0}/3";
        if (town.flow != null) { todayBox.Clear(); todayBox.Add(town.flow.TodayCard()); int n = town.flow.AlertCount(); bellBadge.text = n.ToString(); bellDot.style.display = n > 0 ? DisplayStyle.Flex : DisplayStyle.None; }
        var now = DateTime.Now; dateText.text = now.ToString("ddd, MMM d"); greetText.text = now.Hour < 12 ? "Morning!" : now.Hour < 18 ? "Afternoon!" : "Evening!";
        var rack = BuildingDefs.Get("rack");
        buildLabel.text = town.placing == null ? $"{rack.cost[Res.Iron]}" : "TAP";
    }

    // ---- workout log sheet (kit sheet; finishing asks with the kit confirm) ----
    VisualElement todayBox, bellDot; Label bellBadge, dateText, greetText, buildLabel;
    void BuildLog()
    {
        log = MakeSheet(root, "Log workout");
        logInfo = Para(""); logInfo.style.marginBottom = 10; log.body.Add(logInfo);
        var r1 = Row(); r1.Add(Stepper("REPS", () => reps = Mathf.Max(1, reps - 1), () => reps++)); r1.Add(Stepper("KG", () => kg = Mathf.Max(0, kg - 2.5f), () => kg += 2.5f)); log.body.Add(r1);
        var r2 = Row(); r2.style.marginTop = 10;
        prBtn = Pill("PR?", false, () => { pr = !pr; PaintPr(); UpdateLog(); }); prBtn.style.flexGrow = 1;
        var cardioBtn = Pill("+10 min cardio", false, () => { cardio += 10; UpdateLog(); }); cardioBtn.style.flexGrow = 2; cardioBtn.style.marginLeft = 8;
        r2.Add(prBtn); r2.Add(cardioBtn); log.body.Add(r2);
        log.body.Add(Gap(12));
        log.body.Add(Btn("Log set", Kind.Primary, () => { sets.Add(new LoggedSet { exercise = "lift", reps = reps, weightKg = kg, isPR = pr }); pr = false; PaintPr(); UpdateLog(); }));
        log.body.Add(Gap(8));
        log.body.Add(Btn("Finish workout", Kind.Reward, AskFinish));
    }
    void AskFinish()
    {
        if (sets.Count == 0 && cardio == 0) { Toast("Log a set or some cardio first.", ToastKind.Warn); return; }
        Confirm(root, "Finish workout?", $"{sets.Count} sets and {cardio} min cardio will be saved.", "Finish", "Keep going", ok =>
        {
            if (!ok) return;
            town.FinishWorkout(new List<LoggedSet>(sets), cardio); sets.Clear(); cardio = 0; log.Close();
        });
    }
    void PaintPr()
    {
        prBtn.style.backgroundColor = pr ? Reward : Steel;
        prBtn.Q<Label>().style.color = pr ? OnVolt : Ink;
    }
    VisualElement Stepper(string name, Action minus, Action plus)
    {
        var c = new VisualElement(); c.style.flexGrow = 1; c.style.alignItems = Align.Center; c.style.marginRight = 6;
        c.Add(LabelText(name));
        var r = Row(); r.style.marginTop = 4;
        r.Add(Round("−", () => { minus(); UpdateLog(); })); var p = Round("+", () => { plus(); UpdateLog(); }); p.style.marginLeft = 8; r.Add(p);
        c.Add(r); return c;
    }
    void UpdateLog() => logInfo.text = $"{reps} reps × {kg} kg{(pr ? "  PR!" : "")}\nSets logged: {sets.Count}   Cardio: {cardio} min";
    void OpenLog() { UpdateLog(); log.Open(); }

    // ---- HUD-only builders ----
    Label Counter(VisualElement parent, string icon)
    {
        var row = Row(); row.style.marginLeft = 24;
        var bar = Box(86, 30, new Color(0.06f, 0.07f, 0.1f, 0.8f), 15); Outline(bar, 2, Navy); bar.style.justifyContent = Justify.Center; bar.style.paddingLeft = 22;
        var t = Game("0", 18); bar.Add(t);
        var ic = Abs(Icon(icon, 40), top: -5, left: -16); // icon overlaps the bar's left end
        row.Add(bar); row.Add(ic); parent.Add(row); return t;
    }
    Button IconRound(string icon, Action click)
    {
        var b = new Button(click) { text = "" }; b.style.width = b.style.height = 48; Radius(b, 24); b.style.backgroundColor = new Color(0.13f, 0.15f, 0.19f, 0.96f); Depth(b, Hex(0x2C323D), Hex(0x16191F), Hex(0x0A0C10), 4);
        Outline(b, 0, Color.clear); Center(b); b.style.marginLeft = 6; b.style.paddingLeft = b.style.paddingRight = 0; b.Add(Icon(icon, 32)); return b;
    }
    Label Widget(VisualElement parent, string icon, Action click)
    {
        var b = new Button(click) { text = "" }; Row(b); b.style.backgroundColor = new Color(0.13f, 0.15f, 0.19f, 0.96f); Radius(b, 22); Outline(b, 0, Color.clear); Depth(b, Hex(0x2C323D), Hex(0x16191F), Hex(0x0A0C10), 4);
        b.style.height = 44; b.style.paddingLeft = 0; b.style.paddingRight = 10; b.style.marginLeft = b.style.marginRight = 0;
        var ic = Icon(icon, 46); ic.style.marginTop = -6; b.Add(ic); var t = Game("", 17); t.style.marginLeft = 2; b.Add(t); parent.Add(b); return t;
    }
    Label SideButton(VisualElement parent, string icon, string label, Action click)
    {
        var b = new Button(click); b.text = ""; b.style.backgroundColor = Color.clear; Outline(b, 0, Color.clear); Pad(b, 0, 0);
        b.style.alignItems = Align.Center; b.style.marginBottom = 10;
        b.Add(Icon(icon, 62));
        var count = Game("", 18); count.style.marginTop = -16; b.Add(count);
        b.Add(Game(label, 12)); parent.Add(b); return count;
    }
}
