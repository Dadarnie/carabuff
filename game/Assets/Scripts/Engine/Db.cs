using System.Collections.Generic;

// The app's saved data (src/store.js), as C# types. Same field names as the app's JSON backup,
// so a backup from the web app can be imported later. Only the fields the ported rules read so far.
namespace Carabuff.Engine
{
    public class Db
    {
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
        public GameState game = new();
    }
    public class Chest { public int coins; public string decor; }
    public class GameState { public Dictionary<string, int> levels = new(); public List<string> owned = new(); public Dictionary<string, string> outfit = new(); public int coinsSpent; }
    public class Friend { public string id, name, week, avatar; public int points, days, streak, level; }
    public class Profile { public string createdAt, units = "kg", voice = "normal", avatar = "man", name, sbUrl, sbKey, sbToken, sbRefresh, sbUser, cheersSeen; public int days = 3; public List<string> styles = new(); public List<int> slots; public bool gentleMode, quietMode, reminders; public string remindAt = "18:00"; }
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
