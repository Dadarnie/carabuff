using System.Collections.Generic;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

// The app's saved data (src/store.js), as C# types. Same field names as the app's JSON backup,
// so a backup from the web app can be imported later. Only the fields the ported rules read so far.
namespace Carabuff.Engine
{
    // F1 screener answers (id → yes/no) plus the optional free-text note, saved as the PWA does: profile.screener.note.
    [JsonConverter(typeof(ScreenerConverter))]
    public class Screener : Dictionary<string, bool>
    {
        public string note;
        public Screener() { }
        public Screener(Screener s) : base(s ?? new Screener()) { note = s?.note; }
    }
    public class ScreenerConverter : JsonConverter<Screener>
    {
        public override Screener ReadJson(JsonReader r, System.Type t, Screener existing, bool has, JsonSerializer ser)
        {
            var s = new Screener(); if (r.TokenType == JsonToken.Null) return s;
            foreach (var p in JObject.Load(r).Properties())
                if (p.Name == "note") s.note = p.Value.Type == JTokenType.String ? (string)p.Value : null;
                else if (p.Value.Type == JTokenType.Boolean) s[p.Name] = (bool)p.Value;
            return s;
        }
        public override void WriteJson(JsonWriter w, Screener s, JsonSerializer ser)
        {
            w.WriteStartObject(); foreach (var kv in s) { w.WritePropertyName(kv.Key); w.WriteValue(kv.Value); }
            if (!string.IsNullOrEmpty(s.note)) { w.WritePropertyName("note"); w.WriteValue(s.note); }
            w.WriteEndObject();
        }
    }

    public class Db
    {
        public int schemaVersion;                 // save format; Gym.Migrate brings older saves up to Gym.SchemaVersion
        public Profile profile = new();
        public Plan plan = new();
        /// week start (Monday, yyyy-MM-dd) → weekday index (0 = Mon) → "rest" | "train"
        public Dictionary<string, Dictionary<int, string>> overrides = new();
        public List<Session> sessions = new();
        public List<Cardio> cardio = new();
        public List<Mission> missions = new();
        public List<Checkin> checkins = new();
        public List<DateEntry> skips = new();
        public Dictionary<string, bool> seen = new();
        public List<Split> splits = new(); public Plan coachUndo; public PendingPlan pendingPlan;
        public List<Friend> friends = new(); public string lastBackup, myId;
        public List<Pause> pauses = new();
        public Dictionary<string, Dictionary<string, bool>> questTicks = new(); // date → honor quest → ticked
        public Dictionary<string, List<string>> questLog = new();               // date → finished quest ids
        public Dictionary<string, Chest> chests = new();                        // week start → opened chest
        public Dictionary<string, int> achieved = new();                        // achievement → stars claimed
        public List<DateEntry> photoLog = new();
        public Dictionary<string, bool> kept = new();                           // split-checker findings the user chose to keep (F27)
        public List<CustomExercise> customExercises = new();
        public List<BadgeEntry> badges = new();                                 // F18 milestones seen (each triggers once)
        public GameState game = new();
        [JsonExtensionData] public IDictionary<string, JToken> extra;       // web-only data (badges, inbox…) kept so backups round-trip
    }
    public class Chest { public int coins; public string decor, at; }
    public class BadgeEntry { public string id, earnedAt; }
    // levels: the web app's old town (kept so its backups round-trip). gym + ironSpent + coinsSpent: the v2 economy (Gym.cs).
    public class GameState { public Dictionary<string, int> levels = new(); public List<string> owned = new(); public Dictionary<string, string> outfit = new(); public int coinsSpent, ironSpent; public List<GymPiece> gym = new(); }
    public class GymPiece { public string id; public int x, y, level = 1; public long readyAt; }
    public class Friend { public string id, name, week, avatar; public int points, days, streak, level; }
    public class Profile
    {
        public Dictionary<string, string> exUnits = new(); public string createdAt, units = "kg", voice = "normal", avatar = "man", name, sbUrl, sbKey, sbToken, sbRefresh, sbUser, cheerSeen, friendId;
        public int days = 3; public List<string> styles = new(); public List<int> slots; public bool gentleMode, quietMode, reminders, advanced;
        [JsonProperty("remindTime")] public string remindAt = "18:00";
        [JsonProperty("remindAt")] string LegacyRemindAt { set => remindAt = value; }   // older Unity saves
        [JsonProperty("cheersSeen")] string LegacyCheers { set => cheerSeen = value; }
        public Screener screener = new();                                    // F1 answers + extras (Safety.cs); never sent anywhere
        public string dist;                                                              // "km" | "mi"; null follows units
        public Dictionary<string, List<double>> plates;                                  // unit → own plate set
        public bool? sound, haptics, speech, streakNudge;                                // null = on, like the web app's !== false
        [JsonExtensionData] public IDictionary<string, JToken> extra;                    // anything else a web backup has
    }
    // F9: your own exercise (src/screens/ExerciseExtras.jsx MakeExercise); Library.RegisterCustom turns it into an Exercise.
    public class CustomExercise { public string id, name, muscle, like, equipment, load; public List<string> secondary, stresses, place, steps; public int[] repRange; public int? restSec; public bool unsure, gentle; }
    public class Plan { public string style, name, splitId, startedAt; public string[] week = new string[7]; public List<string> cycle; public int cycleDone; public Dictionary<string, Day> days; }
    public class PendingPlan { public string from; public Plan plan; }
    public class Session { public string date, type, dayKey, title; public int minutes; public bool warmup; public List<LoggedExercise> exercises = new(); }
    public class LoggedExercise { public string id; public Target target; public List<SetLog> sets = new(); }
    public class Target { public int reps; public float? weight; }
    public class SetLog { public int reps; public float? weight; public float? rpe; public int? secs; }
    public class Cardio { public string date, activity, effort = "moderate", note; public int minutes; public double? km; public int? rpe; }
    public class Mission { public string date; public int? minutes; }
    public class Checkin { public string date, energy; public int? mood; public Dictionary<string, string> pain = new(); }
    public class DateEntry { public string date, reason; }
    public class Pause { public string from, to; }
}
