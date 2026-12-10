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
    string cAct = "walk", cEffort = "moderate"; int cMin = 30; double cKm;

    public void OpenCardio() => CardioScreen();

    void CardioScreen()
    {
        var db = Store.Db; var (body, bottom) = Frame("Log cardio", Close);
        var units = db.profile.units == "lb" ? "mi" : "km";
        body.Add(LabelText("Activity")); var grid = Wrap(); grid.style.marginTop = 6;
        foreach (var a in CardioRules.ActivityOrder(db.cardio)) grid.Add(Spaced(Pill(a.label, cAct == a.id, () => { cAct = a.id; CardioScreen(); })));
        body.Add(grid); body.Add(Gap(8));
        var c = Card(false, true);
        var r1 = Row(); var l1 = LabelText("Minutes"); l1.style.width = 80; r1.Add(l1);
        r1.Add(Num($"{cMin} min", () => { cMin = Math.Max(5, cMin - 5); CardioScreen(); }, () => { cMin += 5; CardioScreen(); })); c.Add(r1); c.Add(Gap(8));
        var r2 = Row(); var l2 = LabelText("Distance"); l2.style.width = 80; r2.Add(l2);
        r2.Add(Num(cKm > 0 ? $"{Js.N(Math.Round(CardioRules.ToDist(cKm, units), 1))} {units}" : "—", () => { cKm = Math.Max(0, cKm - CardioRules.FromDist(0.5, units)); CardioScreen(); }, () => { cKm += CardioRules.FromDist(0.5, units); CardioScreen(); }));
        c.Add(r2);
        if (cKm > 0) c.Add(Sub("Pace " + CardioRules.Pace(cMin, cKm, units)));
        body.Add(c); body.Add(Gap(8));
        body.Add(LabelText("Effort")); var er = Row(); er.style.marginTop = 6;
        foreach (var (id, l) in new[] { ("easy", "Easy"), ("moderate", "Moderate"), ("hard", "Hard") }) { var p = Pill(l, cEffort == id, () => { cEffort = id; CardioScreen(); }); p.style.flexGrow = 1; er.Add(Spaced(p, 6, 0)); }
        body.Add(er); body.Add(Gap(8));
        var ws = Dates.WeekStart(Dates.Today());
        body.Add(Sub($"This week: {Js.N(CardioRules.WeeklyAerobic(db.cardio, ws, Dates.AddDays(ws, 6)))} of {CardioRules.Who[0]} moderate minutes."));

        if (Gps.Activities.Contains(cAct)) { bottom.Add(Btn("Track with GPS", Kind.Soft, () => GpsScreen(cAct))); bottom.Add(Gap(8)); }
        bottom.Add(Btn("Save", Kind.Primary, () => SaveCardio(new Cardio { date = Dates.Today(), activity = cAct, minutes = cMin, km = cKm > 0 ? Math.Round(cKm, 2) : null, effort = cEffort })));
    }

    void SaveCardio(Cardio c)
    {
        Store.Db.cardio.Add(c); Store.Save();
        town.FinishWorkout(new List<LoggedSet>(), c.minutes); // game rewards: Energy for cardio
        cKm = 0; Close(); town.Say($"{Cap(c.activity)} saved: {c.minutes} min");
    }

    // ---- GPS tracking ----
    Track track; string gpsAct; bool gpsPaused; double gpsLastStamp; float gpsElapsed;
    Label gpsDist, gpsTime, gpsPace, gpsStatus; VisualElement gpsRoute;

    void GpsScreen(string activity)
    {
#if UNITY_ANDROID
        if (!Permission.HasUserAuthorizedPermission(Permission.FineLocation)) Permission.RequestUserPermission(Permission.FineLocation);
#endif
        gpsAct = activity; track = new Track(); gpsPaused = false; gpsElapsed = 0; gpsLastStamp = 0;
        Input.location.Start(5, 3);
        var (body, bottom) = Frame($"{Cap(activity)} with GPS", null);
        gpsStatus = Sub("Finding GPS…"); body.Add(gpsStatus); body.Add(Gap(8));
        var big = Row(); 
        foreach (var (lab, set) in new (string, Action<Label>)[] { ("Distance", l => gpsDist = l), ("Time", l => gpsTime = l), ("Pace", l => gpsPace = l) })
        {
            var col = Card(false, true); col.style.flexGrow = 1; col.style.alignItems = Align.Center; col.Add(LabelText(lab)); var v = Game("0", 26); col.Add(v); set(v); big.Add(Spaced(col, 6, 0));
        }
        body.Add(big); body.Add(Gap(10));
        gpsRoute = RouteView(() => track); gpsRoute.style.height = 260; body.Add(gpsRoute);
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
        }
        else gpsStatus.text = st == LocationServiceStatus.Failed ? "No GPS. Allow location for Carabuff in Settings." : st == LocationServiceStatus.Stopped && !Input.location.isEnabledByUser ? "Location is off on this phone." : "Finding GPS…";
        var s = Gps.Stats(track); var u = Store.Db.profile.units == "lb" ? "mi" : "km";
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
        Store.Db.cardio.Add(c); Store.Save(); town.FinishWorkout(new List<LoggedSet>(), minutes);
        // summary + share card
        var (body, bottom) = Frame("Nice " + act + "!", null);
        var card = new VisualElement(); card.style.backgroundColor = Base; Radius(card, 20); Pad(card, 16, 16); card.style.alignItems = Align.Center;
        var rv = RouteView(() => done); rv.style.height = 220; rv.style.width = new Length(100, LengthUnit.Percent); card.Add(rv);
        var u = Store.Db.profile.units == "lb" ? "mi" : "km";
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
