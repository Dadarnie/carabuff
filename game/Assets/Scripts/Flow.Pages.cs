using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// GYM and ACTIVITY tab pages (PWA layout): header, a row of four tiles, then cards. The nav bar stays on top.
public partial class Flow
{
    Camera peek; RenderTexture peekRt; // live view of the 3D gym inside the Gym page

    void GymPage()
    {
        var db = Store.Db; var today = Dates.Today();
        var (body, _) = Frame(null, null, PageHead(null, "Gym", Chip($"{Gym.Iron(db, today)} Iron", true), Chip($"{Gym.Coins(db)} Coins")));
        // the gym itself, seen through a second camera
        var view = new VisualElement(); view.style.height = 380; Radius(view, 24); view.style.overflow = Overflow.Hidden; view.style.backgroundColor = Steel;
        if (town?.cam != null)
        {
            if (peek == null) { peekRt = new RenderTexture(900, 760, 24); var go = new GameObject("GymPeek"); peek = go.AddComponent<Camera>(); }
            peek.CopyFrom(town.cam); peek.targetTexture = peekRt; peek.transform.position += peek.transform.up * town.cam.orthographicSize * 0.30f; peek.orthographicSize = 9f; peek.enabled = true; // tighter: the window is wider than the phone
            view.style.backgroundImage = Background.FromRenderTexture(peekRt); view.style.backgroundSize = new BackgroundSize(BackgroundSizeType.Cover);
        }
        body.Add(view);
        var info = Row(); info.style.marginTop = 10; info.style.marginBottom = 14; var l = Sub($"{Gym.Built(db)} of {Gym.Catalog.Length} pieces built"); l.style.flexGrow = 1; info.Add(l);
        if (Gym.NextGoal(db) is { } g) info.Add(Strong($"Next: {g.label}", 14, Volt)); body.Add(info);
        var tiles = Row(); tiles.style.marginBottom = 14;
        foreach (var (ic, lb, a) in new (string, string, Action)[] { ("hammer", "Edit", OpenBuild), ("bag", "Shop", OpenShop), ("clipboard", "Quests", OpenQuests), ("trophy", "Ranks", OpenLeaders) })
            tiles.Add(Spaced(Tile(Slot(ic, SlotSize, 0.9f), lb, false, a), 4, 0));
        body.Add(tiles);
        // today's quests, read-only here; tap to open
        var key = TodayKey(out _); var day = key != null ? PlanBuilder.DayFor(key, db.sessions) : null;
        var qs = Quests.Daily(db, today, day, db.checkins.LastOrDefault(c => c.date == today));
        var qc = Card(false, true); qc.style.marginBottom = 10; var qh = Row(); var qt = Strong("Today’s quests", 18, Ink); qt.style.flexGrow = 1; qh.Add(qt); qh.Add(Sub($"{qs.Count(q => q.done)}/{qs.Count}")); qc.Add(qh);
        foreach (var q in qs) { var r = Row(); r.style.alignItems = Align.Center; r.style.marginTop = 10; r.Add(DoneBox(q.done, 26)); var t = Para(q.title, 16); t.style.marginLeft = 12; t.style.flexShrink = 1; r.Add(t); qc.Add(r); }
        qc.RegisterCallback<ClickEvent>(_ => OpenQuests()); body.Add(qc);
        var wk = Dates.WeekStart(today); var ch = Quests.ChestProgress(db, wk, today);
        var cc = Card(false, true); cc.style.marginBottom = 14; var ch1 = Row(); ch1.style.alignItems = Align.Center; var ct = Strong("Weekly chest", 18, Ink); ct.style.flexGrow = 1; ch1.Add(ct);
        ch1.Add(Sub(ch.opened != null ? "Opened" : $"{Math.Min(ch.good, ch.need)}/{ch.need} good days")); cc.Add(ch1);
        var bar = Bar(Math.Min(1f, ch.good / (float)ch.need), Volt, 10); bar.style.marginTop = 8; cc.Add(bar);
        var cs = Sub("Training, a mission or a planned rest day each count. A new chest every Monday."); cs.style.marginTop = 8; cs.style.whiteSpace = WhiteSpace.Normal; cc.Add(cs);
        cc.RegisterCallback<ClickEvent>(_ => OpenQuests()); body.Add(cc);
        body.Add(Btn("Go train to earn Iron", Kind.Primary, CheckInNow));
    }

    void ActivityPage()
    {
        var db = Store.Db; var today = Dates.Today();
        var (body, _) = Frame(null, null, PageHead("Carabuff", "Activity"));
        var tiles = Row(); tiles.style.marginTop = 6; tiles.style.marginBottom = 14;
        foreach (var (ic, lb, a) in new (string, string, Action)[] { ("cardio_run", "Cardio", OpenCardio), ("camera", "Photos", FlexScreen), ("house", "Gym", OpenGym), ("trophy", "Badges", () => OpenProgress("awards")) })
            tiles.Add(Spaced(Tile(Slot(ic, SlotSize, 0.9f), lb, false, a), 4, 0));
        body.Add(tiles);
        // this week's days, today in lime
        var ws = Dates.WeekStart(today); var strip = Row(); strip.style.marginBottom = 14;
        for (int i = 0; i < 7; i++)
        {
            var d = Dates.AddDays(ws, i); bool now = d == today; bool any = db.sessions.Any(s => s.date == d) || db.cardio.Any(c => c.date == d) || db.missions.Any(m => m.date == d);
            var cell = Box(0, 76, now ? Volt : new Color(1, 1, 1, 0.04f), 16); cell.style.flexGrow = 1; cell.style.marginLeft = i > 0 ? 6 : 0; cell.style.alignItems = Align.Center; cell.style.justifyContent = Justify.Center;
            var ink = now ? Navy : string.CompareOrdinal(d, today) > 0 ? Muted : Ink;
            cell.Add(Strong("MTWTFSS"[i].ToString(), 13, ink)); cell.Add(Strong(Dates.Parse(d).Day.ToString(), 18, ink));
            var dot = Box(6, 6, any ? (now ? Navy : Volt) : new Color(1, 1, 1, 0.1f), 3); dot.style.marginTop = 4; cell.Add(dot); strip.Add(cell);
        }
        body.Add(strip);
        ActivityTab(body);
        var more = Card(false, true); Pad(more, 4, 12); more.style.marginTop = 10;
        more.Add(LinkRow("Flex poses & progress photos", "4 poses, a 5-second timer", FlexScreen)); more.Add(LinkRow("Stats and lifts", "Charts, records, sets per muscle", () => OpenProgress("stats"), true)); body.Add(more);
    }

    // Tiny body map (idea from openGym): front and back figures, worked muscles in lime, helpers paler.
    public static VisualElement BodyMap(IEnumerable<string> main, IEnumerable<string> helpers, float h = 56)
    {
        var m = new HashSet<string>(main ?? new string[0]); var hp = new HashSet<string>(helpers ?? new string[0]);
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = h * 1.05f; e.style.height = h; e.style.flexShrink = 0;
        e.generateVisualContent += ctx =>
        {
            var p = ctx.painter2D; float s = h / 2f; // figure is 1 x 2 units
            Color C(string part) => m.Contains(part) ? Volt : hp.Contains(part) ? new Color(Volt.r, Volt.g, Volt.b, 0.45f) : new Color(1, 1, 1, 0.14f);
            void Box(float ox, float x0, float y0, float x1, float y1, string part) { p.fillColor = C(part); p.BeginPath(); var r = Mathf.Min((x1 - x0), (y1 - y0)) * s * 0.45f;
                float L = ox + x0 * s, T = y0 * s, R = ox + x1 * s, B = y1 * s; p.MoveTo(new Vector2(L + r, T)); p.ArcTo(new Vector2(R, T), new Vector2(R, B), r); p.ArcTo(new Vector2(R, B), new Vector2(L, B), r); p.ArcTo(new Vector2(L, B), new Vector2(L, T), r); p.ArcTo(new Vector2(L, T), new Vector2(R, T), r); p.ClosePath(); p.Fill(); }
            for (int v = 0; v < 2; v++)
            {
                float ox = v * h * 0.55f; bool back = v == 1;
                p.fillColor = new Color(1, 1, 1, 0.22f); p.BeginPath(); p.Arc(new Vector2(ox + 0.5f * s, 0.14f * s), 0.11f * s, 0, 360); p.Fill();
                Box(ox, 0.12f, 0.30f, 0.30f, 0.42f, "shoulders"); Box(ox, 0.70f, 0.30f, 0.88f, 0.42f, "shoulders");
                if (back) Box(ox, 0.31f, 0.30f, 0.69f, 0.80f, "back");
                else { Box(ox, 0.31f, 0.30f, 0.69f, 0.52f, "chest"); Box(ox, 0.34f, 0.55f, 0.66f, 0.82f, "core"); }
                Box(ox, 0.08f, 0.44f, 0.24f, 0.84f, "arms"); Box(ox, 0.76f, 0.44f, 0.92f, 0.84f, "arms");
                Box(ox, 0.32f, 0.86f, 0.48f, 1.95f, "legs"); Box(ox, 0.52f, 0.86f, 0.68f, 1.95f, "legs");
            }
        };
        return e;
    }
    // Muscles a list of exercise ids works: main groups and helper groups.
    public static (List<string> main, List<string> helpers) MusclesOf(IEnumerable<string> ids)
    {
        var ex = ids.Select(Library.Get).Where(x => x != null).ToList(); var main = ex.Select(x => x.muscle).Distinct().ToList();
        return (main, ex.SelectMany(x => x.secondary).Distinct().Where(x => !main.Contains(x)).ToList());
    }
}
