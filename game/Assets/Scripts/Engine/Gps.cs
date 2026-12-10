using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/gps.js (F26 GPS cardio): distance, moving time, climb and km splits from location fixes.
namespace Carabuff.Engine
{
    public class Fix { public double lat, lng, acc; public long t; public double? alt; }
    public class Track { public List<List<Fix>> segs = new() { new() }; }
    public record TrackStats(double km, int seconds, int climb, List<int> splits);

    public static class Gps
    {
        public static readonly string[] Activities = { "walk", "run", "bike", "hike" };
        static readonly Dictionary<string, double> MaxSpeed = new() { ["walk"] = 4, ["run"] = 8, ["hike"] = 4, ["bike"] = 25 }; // m/s

        public static double Metres(Fix a, Fix b)
        {
            const double R = 6371000, rad = Math.PI / 180;
            double dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
            double h = Math.Pow(Math.Sin(dLat / 2), 2) + Math.Cos(a.lat * rad) * Math.Cos(b.lat * rad) * Math.Pow(Math.Sin(dLng / 2), 2);
            return 2 * R * Math.Asin(Math.Sqrt(h));
        }
        public static void Pause(Track tr) { if (tr.segs.Last().Count > 0) tr.segs.Add(new()); }

        // Adds the fix unless it is inaccurate, a duplicate or an impossible jump. Returns true if kept.
        public static bool Add(Track tr, Fix fix, string activity = "run")
        {
            if (fix == null || fix.acc > 35) return false;
            var seg = tr.segs.Last(); var last = seg.LastOrDefault();
            if (last != null)
            {
                double d = Metres(last, fix), dt = (fix.t - last.t) / 1000.0;
                if (dt <= 0 || d < 3) return false;
                if (d / dt > (MaxSpeed.TryGetValue(activity, out var m) ? m : 25)) return false;
            }
            seg.Add(fix); return true;
        }

        public static TrackStats Stats(Track tr)
        {
            double m = 0, moving = 0, climb = 0, nextKm = 1000, splitStart = 0; var splits = new List<int>();
            foreach (var seg in tr.segs)
                for (int i = 1; i < seg.Count; i++)
                {
                    var a = seg[i - 1]; var b = seg[i]; double d = Metres(a, b), dt = (b.t - a.t) / 1000.0;
                    m += d;
                    if (dt <= 60 && d / dt > 0.4) moving += dt;
                    if (a.alt != null && b.alt != null && b.alt - a.alt > 1) climb += b.alt.Value - a.alt.Value;
                    if (m >= nextKm) { splits.Add((int)Js.Round(moving - splitStart)); splitStart = moving; nextKm += 1000; }
                }
            return new TrackStats(m / 1000, (int)Js.Round(moving), (int)Js.Round(climb), splits);
        }

        public static string PaceText(double seconds, double km)
        {
            if (!(km > 0.05)) return "–:––";
            int s = (int)Js.Round(seconds / km); return $"{s / 60}:{s % 60:00}";
        }
        public static string Clock(double secs)
        {
            int s = (int)Js.Round(secs), h = s / 3600, m = s % 3600 / 60, x = s % 60;
            return (h > 0 ? $"{h}:{m:00}" : $"{m}") + $":{x:00}";
        }
    }
}
