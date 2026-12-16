using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;
#if UNITY_ANDROID
using UnityEngine.Android;
#endif

// M6 cardio (port of CardioLog.jsx and CardioTrack.jsx): log by hand, or track a walk, run, ride or hike with GPS.
// Fixes go through Engine.Gps (accuracy and glitch filter); only the summary and a thinned route are saved.
public partial class Flow
{
    // Distance unit (Settings): profile.dist, or mi when weights are in lb (CardioLog.jsx). Stored distances stay in km.
    static string DistUnit => Store.Db.profile?.dist ?? (Store.Db.profile?.units == "lb" ? "mi" : "km");
    string cAct = "walk", cEffort = "moderate"; int cMin = 30, cRpe = 6; double cKm;

    public void OpenCardio() => CardioScreen();

    string cNote = "";
    // Port of CardioLog.jsx: clay activity tiles, GPS hero, time/distance steppers, effort pills, note, WHO "this week" bar.
    void CardioScreen()
    {
        var db = Store.Db; var (body, bottom) = Frame("Log cardio", Close);
        var units = DistUnit;
        body.Add(Para("What did you do?", 22)); body.Add(Gap(8));
        var list = CardioRules.ActivityOrder(db.cardio); VisualElement row = null;
        for (int i = 0; i < list.Count; i++)
        {
            if (i % 3 == 0) { row = Row(); row.style.marginBottom = 8; body.Add(row); }
            var a = list[i]; var t = Tile(Icon(a.icon, 44), a.label, cAct == a.id, () => { cAct = a.id; FreshPick = a.label; CardioScreen(); }); if (i % 3 < 2) t.style.marginRight = 8; row.Add(t);
        }
        var label = list.First(a => a.id == cAct).label;
        if (Gps.Activities.Contains(cAct))
        {
            var hero = Btn("", Kind.Primary, () => GpsScreen(cAct)); hero.Clear(); hero.style.flexDirection = FlexDirection.Row; hero.style.height = StyleKeyword.Auto; Pad(hero, 12, 14);
            hero.Add(Icon("cardio_run", 48)); var col = new VisualElement(); col.style.marginLeft = 10; col.style.flexShrink = 1;
            col.Add(Game($"Track {label.ToLower()} with GPS", 20, OnVolt, 0)); col.Add(Plain("Live map and pace", 13, OnVolt)); hero.Add(col);
            body.Add(Gap(4)); body.Add(hero); body.Add(Gap(10)); body.Add(LabelText("Or log it by hand")); body.Add(Gap(6));
        }
        var c = Card(false, true);
        var r1 = Row(); r1.style.justifyContent = Justify.SpaceBetween; r1.Add(Para("Time", 16));
        r1.Add(Num($"{cMin} min", () => { cMin = Math.Max(5, cMin - 5); CardioScreen(); }, () => { cMin += 5; CardioScreen(); })); c.Add(r1); c.Add(Gap(8));
        var r2 = Row(); r2.style.justifyContent = Justify.SpaceBetween; r2.Add(Para("Distance", 16));
        r2.Add(Num(cKm > 0 ? $"{Js.N(Math.Round(CardioRules.ToDist(cKm, units), 1))} {units}" : $"0 {units}", () => { cKm = Math.Max(0, cKm - CardioRules.FromDist(0.5, units)); CardioScreen(); }, () => { cKm += CardioRules.FromDist(0.5, units); CardioScreen(); }));
        c.Add(r2);
        if (cKm > 0) { var pace = Strong("Pace " + CardioRules.Pace(cMin, cKm, units), 13, Volt); pace.style.marginTop = 6; c.Add(pace); }
        body.Add(c); body.Add(Gap(10));
        bool adv = Store.Db.profile.advanced;
        var er = Row(); er.style.alignItems = Align.Center; var el = LabelText(adv ? "Effort (RPE)" : "Effort"); el.style.marginRight = 8; er.Add(el);
        if (adv) er.Add(Num($"{cRpe} / 10", () => { cRpe = Math.Max(1, cRpe - 1); CardioScreen(); }, () => { cRpe = Math.Min(10, cRpe + 1); CardioScreen(); })); // advanced mode: RPE 1–10 (CardioLog.jsx)
        else foreach (var (id, l) in new[] { ("easy", "Easy"), ("moderate", "Moderate"), ("hard", "Hard") }) er.Add(Spaced(Pill(l, cEffort == id, () => { cEffort = id; CardioScreen(); }), 6, 0));
        body.Add(er); body.Add(Gap(10));
        var note = Field("", cNote, v => cNote = v); note.labelElement.style.display = DisplayStyle.None; note.textEdition.placeholder = "Note (optional)"; body.Add(note); body.Add(Gap(10));
        var ws = Dates.WeekStart(Dates.Today()); int done = (int)Math.Round(CardioRules.WeeklyAerobic(db.cardio, ws, Dates.AddDays(ws, 6))); int who = CardioRules.Who[0];
        var wk = Card(true, true); var wr = Row(); wr.style.justifyContent = Justify.SpaceBetween; wr.Add(Para("This week", 16)); wr.Add(Sub($"{done} / {who} min")); wk.Add(wr);
        wk.Add(Gap(6)); wk.Add(Bar(Mathf.Clamp01(done / (float)who), Hex(0x3CB5FE)));
        wk.Add(Gap(4)); wk.Add(Sub("WHO: 150–300 moderate minutes a week. Hard minutes count double."));
        body.Add(wk);
        bottom.Add(Btn($"Save {cMin} min", Kind.Primary, () => SaveCardio(new Cardio { date = Dates.Today(), activity = cAct, minutes = cMin, km = cKm > 0 ? Math.Round(cKm, 2) : null, effort = adv ? (cRpe >= 8 ? "hard" : cRpe <= 4 ? "easy" : "moderate") : cEffort, rpe = adv ? cRpe : null, note = string.IsNullOrWhiteSpace(cNote) ? null : cNote.Trim() })));
    }

    void SaveCardio(Cardio c)
    {
        int ib = Gym.Iron(Store.Db, Dates.Today());
        Store.Db.cardio.Add(c); Store.Save();
        int got = town.Earned(ib); // Iron for a cardio day (derived from the log)
        cKm = 0; cNote = ""; Close(); town.Say($"{Cap(c.activity)} saved: {c.minutes} min{Town.IronNote(got)}");
    }

    // ---- GPS tracking ----
    Track track; string gpsAct; bool gpsPaused; double gpsLastStamp; float gpsElapsed;
    Label gpsDist, gpsTime, gpsPace, gpsStatus; VisualElement gpsRoute;

    VisualElement gpsEmpty; readonly List<VisualElement> gpsSkel = new();
    void GpsScreen(string activity)
    {
#if UNITY_ANDROID
        if (!Permission.HasUserAuthorizedPermission(Permission.FineLocation)) Permission.RequestUserPermission(Permission.FineLocation);
#endif
        gpsSkel.Clear(); gpsAct = activity; track = new Track(); gpsPaused = false; gpsElapsed = 0; gpsLastStamp = 0;
        Input.location.Start(5, 3);
        var (body, bottom) = Frame($"{Cap(activity)} with GPS", null);
        gpsStatus = Sub("Finding GPS…"); body.Add(gpsStatus); body.Add(Gap(8));
        var big = Row(); 
        foreach (var (lab, set) in new (string, Action<Label>)[] { ($"Distance ({DistUnit})", l => gpsDist = l), ("Time", l => gpsTime = l), ($"Pace (/{DistUnit})", l => gpsPace = l) })
        {
            var col = Card(false, true); col.style.flexGrow = 1; col.style.alignItems = Align.Center; col.Add(LabelText(lab)); var v = Game("0", 26); v.style.display = DisplayStyle.None; col.Add(v); set(v);
            var sk = Skeleton(26, 8); sk.style.width = 56; sk.style.marginTop = 4; col.Add(sk); gpsSkel.Add(sk); big.Add(Spaced(col, 6, 0)); // shimmer until the first fix
        }
        body.Add(big); body.Add(Gap(10));
        gpsRoute = RouteView(() => track); gpsRoute.style.height = 260; body.Add(gpsRoute);
        gpsEmpty = Empty("Map appears once you start moving", null, "map_pin"); gpsEmpty.style.position = Position.Absolute; gpsEmpty.style.left = gpsEmpty.style.right = gpsEmpty.style.top = gpsEmpty.style.bottom = 0; gpsRoute.Add(gpsEmpty); // TODO icon: map art
        var nav = Row();
        Button pause = null;
        pause = Btn("Pause", Kind.Soft, () => { gpsPaused = !gpsPaused; if (gpsPaused) Gps.Pause(track); pause.Q<Label>().text = gpsPaused ? "Resume" : "Pause"; });
        pause.style.flexGrow = 1; nav.Add(Spaced(pause, 8, 0));
        var fin = Btn("Finish", Kind.Primary, () => Confirm(root, "Finish this activity?", "It will be saved to your log.", "Finish", "Keep going", ok => { if (ok) FinishGps(); }));
        fin.style.flexGrow = 2; nav.Add(fin); bottom.Add(nav);
        bottom.Add(Gap(8)); bottom.Add(Btn("Discard", Kind.Ghost, () => Confirm(root, "Discard this activity?", "Nothing will be saved.", "Discard", "Keep it", ok => { if (ok) { StopGps(); Close(); } }), true));
    }

    void TickGps()
    {
        if (track == null) return;
        if (!gpsPaused) gpsElapsed += Time.unscaledDeltaTime;
        var st = Input.location.status;
        if (st == LocationServiceStatus.Running)
        {
            var d = Input.location.lastData;
            if (d.timestamp != gpsLastStamp && !gpsPaused)
            {
                gpsLastStamp = d.timestamp;
                if (Gps.Add(track, new Fix { lat = d.latitude, lng = d.longitude, acc = d.horizontalAccuracy, t = (long)(d.timestamp * 1000), alt = d.altitude }, gpsAct)) gpsRoute?.MarkDirtyRepaint();
            }
            gpsStatus.text = gpsPaused ? "Paused" : $"GPS ok (±{Mathf.RoundToInt(d.horizontalAccuracy)} m)";
            if (gpsSkel.Count > 0) { foreach (var sk in gpsSkel) sk.RemoveFromHierarchy(); gpsSkel.Clear(); foreach (var l in new[] { gpsDist, gpsTime, gpsPace }) { l.style.display = DisplayStyle.Flex; Pop(l, 0.8f, 0.25f); } }
        }
        else gpsStatus.text = st == LocationServiceStatus.Failed ? "No GPS. Allow location for Carabuff in Settings." : st == LocationServiceStatus.Stopped && !Input.location.isEnabledByUser ? "Location is off on this phone." : "Finding GPS…";
        var s = Gps.Stats(track); var u = DistUnit;
        if (gpsEmpty != null) gpsEmpty.style.display = track.segs.Sum(g => g.Count) >= 2 ? DisplayStyle.None : DisplayStyle.Flex;
        gpsDist.text = $"{CardioRules.ToDist(s.km, u):0.00}"; gpsTime.text = Gps.Clock(gpsElapsed); gpsPace.text = Gps.PaceText(s.seconds, CardioRules.ToDist(s.km, u));
    }
    void StopGps() { Input.location.Stop(); track = null; }
    // Foreground-only GPS (13+ audience): leaving the app stops location, coming back restarts it. No background tracking.
    void OnApplicationPause(bool paused) { if (track == null) return; if (paused) Input.location.Stop(); else Input.location.Start(5, 3); }

    void FinishGps()
    {
        var s = Gps.Stats(track); var act = gpsAct; var done = track; int minutes = Mathf.Max(1, Mathf.RoundToInt(gpsElapsed / 60));
        StopGps();
        var c = new Cardio { date = Dates.Today(), activity = act, minutes = minutes, km = s.km > 0.01 ? Math.Round(s.km, 2) : null, effort = "moderate" };
        int ib = Gym.Iron(Store.Db, Dates.Today()); Store.Db.cardio.Add(c); Store.Save(); town.Earned(ib);
        // summary + share card
        var (body, bottom) = Frame("Nice " + act + "!", null);
        var card = new VisualElement(); card.style.backgroundColor = Base; Radius(card, 20); Pad(card, 16, 16); card.style.alignItems = Align.Center;
        var rv = RouteView(() => done); rv.style.height = 220; rv.style.width = new Length(100, LengthUnit.Percent); card.Add(rv);
        var u = DistUnit;
        card.Add(Game($"{CardioRules.ToDist(s.km, u):0.00} {u} · {Gps.Clock(gpsElapsed)} · {Gps.PaceText(s.seconds, CardioRules.ToDist(s.km, u))} /{u}", 22));
        card.Add(Eyebrow("CARABUFF"));
        body.Add(card);
        bottom.Add(Btn("Share", Kind.Soft, () => ShareElement(card, $"carabuff-{act}.png", $"My {act} with Carabuff"))); bottom.Add(Gap(8));
        bottom.Add(Btn("Done", Kind.Primary, Close));
    }

    // The route, scaled to fit, drawn in volt.
    static VisualElement RouteView(Func<Track> get)
    {
        var e = new VisualElement(); e.style.backgroundColor = Steel; Radius(e, 16);
        e.generateVisualContent += ctx =>
        {
            var tr = get(); if (tr == null) return; var pts = tr.segs.SelectMany(x => x).ToList(); if (pts.Count < 2) return;
            double la0 = pts.Min(p => p.lat), la1 = pts.Max(p => p.lat), lo0 = pts.Min(p => p.lng), lo1 = pts.Max(p => p.lng);
            double k = Math.Cos(la0 * Math.PI / 180), span = Math.Max(Math.Max(la1 - la0, (lo1 - lo0) * k), 1e-5);
            var r = e.contentRect; float pad = 16, size = Mathf.Min(r.width, r.height) - 2 * pad;
            Vector2 At(Fix f) => new(r.width / 2 + (float)(((f.lng - (lo0 + lo1) / 2) * k) / span * size), r.height / 2 - (float)((f.lat - (la0 + la1) / 2) / span * size));
            var pa = ctx.painter2D; pa.strokeColor = Volt; pa.lineWidth = 4; pa.lineJoin = LineJoin.Round; pa.lineCap = LineCap.Round;
            foreach (var seg in tr.segs.Where(x => x.Count > 1)) { pa.BeginPath(); pa.MoveTo(At(seg[0])); foreach (var f in seg.Skip(1)) pa.LineTo(At(f)); pa.Stroke(); }
        };
        return e;
    }
}
