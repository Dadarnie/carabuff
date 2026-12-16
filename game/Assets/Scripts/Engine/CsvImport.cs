using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;

// Workout history from Strong, Hevy or FitNotes CSV exports (idea from openGym, our own code).
// Exercises are matched to the library by name; anything unmatched is counted and skipped.
namespace Carabuff.Engine
{
    public static class CsvImport
    {
        public class Result { public List<Session> sessions = new(); public int sets, skippedSets; public HashSet<string> unknown = new(); }

        public static List<string[]> Parse(string text)
        {
            var rows = new List<string[]>(); var row = new List<string>(); var cell = new System.Text.StringBuilder(); bool q = false;
            for (int i = 0; i < text.Length; i++)
            {
                char c = text[i];
                if (q) { if (c == '"') { if (i + 1 < text.Length && text[i + 1] == '"') { cell.Append('"'); i++; } else q = false; } else cell.Append(c); continue; }
                if (c == '"') q = true;
                else if (c == ',' || c == ';') { row.Add(cell.ToString()); cell.Clear(); }
                else if (c == '\n' || c == '\r') { if (c == '\r' && i + 1 < text.Length && text[i + 1] == '\n') i++; row.Add(cell.ToString()); cell.Clear(); if (row.Any(x => x.Length > 0)) rows.Add(row.ToArray()); row = new(); }
                else cell.Append(c);
            }
            row.Add(cell.ToString()); if (row.Any(x => x.Length > 0)) rows.Add(row.ToArray());
            return rows;
        }

        static string Norm(string s) { s = s.ToLowerInvariant(); int p = s.IndexOf('('); if (p > 0) s = s.Substring(0, p); return new string(s.Where(char.IsLetterOrDigit).ToArray()); }

        // units: the unit a plain "Weight" column is in (Strong/FitNotes use the app's unit). weight_lbs columns are always lb.
        public static Result Read(string text, IEnumerable<Exercise> library, string units = "kg")
        {
            var res = new Result(); var rows = Parse(text ?? ""); if (rows.Count < 2) throw new Exception("No rows found. Copy the whole CSV file text first.");
            var h = rows[0].Select(x => x.Trim().ToLowerInvariant()).ToList();
            int Col(params string[] names) { foreach (var n in names) { int i = h.IndexOf(n); if (i >= 0) return i; } return -1; }
            int cDate = Col("date", "start_time"), cTitle = Col("workout name", "title"), cEx = Col("exercise name", "exercise_title", "exercise"), cReps = Col("reps"), cType = Col("set_type", "set order");
            int cKg = Col("weight_kg", "weight (kg)"), cLb = Col("weight_lbs", "weight (lbs)"), cW = Col("weight");
            if (cDate < 0 || cEx < 0 || cReps < 0) throw new Exception("This doesn't look like a Strong, Hevy or FitNotes export.");
            var byName = new Dictionary<string, string>(); foreach (var e in library) byName[Norm(e.name)] = e.id;
            var map = new Dictionary<string, Session>();
            foreach (var r in rows.Skip(1))
            {
                string Get(int i) => i >= 0 && i < r.Length ? r[i].Trim() : "";
                if (cType >= 0 && Get(cType).ToLowerInvariant() is "warmup" or "w") continue; // warm-up sets don't count
                if (!int.TryParse(Get(cReps), NumberStyles.Any, CultureInfo.InvariantCulture, out var reps) || reps <= 0) continue;
                var raw = Get(cDate); if (!DateTime.TryParse(raw, CultureInfo.InvariantCulture, DateTimeStyles.AllowWhiteSpaces, out var dt) && !DateTime.TryParse(raw, out dt)) continue;
                var name = Get(cEx); var key = Norm(name);
                var id = byName.TryGetValue(key, out var hit) ? hit : byName.FirstOrDefault(kv => kv.Key.Length > 3 && (key.Contains(kv.Key) || kv.Key.Contains(key))).Value;
                if (id == null) { res.unknown.Add(name); res.skippedSets++; continue; }
                float? kg = null;
                if (cKg >= 0 && double.TryParse(Get(cKg), NumberStyles.Any, CultureInfo.InvariantCulture, out var a) && a > 0) kg = (float)a;
                else if (cLb >= 0 && double.TryParse(Get(cLb), NumberStyles.Any, CultureInfo.InvariantCulture, out var b) && b > 0) kg = (float)(b * Load.KgPerLb);
                else if (cW >= 0 && double.TryParse(Get(cW), NumberStyles.Any, CultureInfo.InvariantCulture, out var w) && w > 0) kg = (float)Load.FromUnit(w, units);
                var date = dt.ToString("yyyy-MM-dd"); var title = cTitle >= 0 && Get(cTitle).Length > 0 ? Get(cTitle) : "Imported workout";
                if (!map.TryGetValue(date + "|" + title, out var s)) map[date + "|" + title] = s = new Session { date = date, type = "strength", title = title };
                var ex = s.exercises.LastOrDefault(x => x.id == id) ?? Add(s, id);
                ex.sets.Add(new SetLog { reps = reps, weight = kg }); res.sets++;
            }
            res.sessions = map.Values.OrderBy(s => s.date, StringComparer.Ordinal).ToList();
            return res;
        }
        static LoggedExercise Add(Session s, string id) { var e = new LoggedExercise { id = id }; s.exercises.Add(e); return e; }
    }
}
