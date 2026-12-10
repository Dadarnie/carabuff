using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/xp.js: F13 XP, levels and badges, F14 town unlocks. Calculated from the log, never stored.
namespace Carabuff.Engine
{
    public record LevelInfo(int level, string title, int into, int need, int toNext);
    public record Badge(string id, string name, string earned);
    public record TownBuilding(string id, string name, int? level = null, int? streak = null, string fact = null, string hint = null) { public bool open; }
    public record TownInfo(List<TownBuilding> list, int built, TownBuilding nextByLevel);

    public static class Xp
    {
        public const int Checkin = 5, SessionXp = 50, MissionXp = 25, CardioXp = 25, HonestRest = 10, Pr = 20;

        // PRs in date order: the best set beats every earlier set of that exercise (not on the first time).
        public static List<(string date, string id)> PrEvents(IEnumerable<Session> sessions)
        {
            var best = new Dictionary<string, double>(); var output = new List<(string, string)>();
            foreach (var s in sessions.OrderBy(s => s.date, StringComparer.Ordinal))
                foreach (var e in s.exercises)
                {
                    var type = Load.TypeOf(Library.Get(e.id));
                    bool weighted = type == "barbell" || type == "dumbbell" || type == "machine";
                    double top = Math.Max(0, e.sets.Count == 0 ? 0 : e.sets.Max(x => weighted ? (x.weight ?? 0) * x.reps : Load.SetScore(type, x)));
                    if (best.TryGetValue(e.id, out var b) && top > b) output.Add((s.date, e.id));
                    best[e.id] = Math.Max(best.TryGetValue(e.id, out var b2) ? b2 : 0, top);
                }
            return output;
        }

        public static int HonestRests(Db db, string today)
        {
            var dates = new HashSet<string>(db.checkins.Select(c => c.date));
            return Streak.DayStatuses(db, today).Count(d => d.status == "rest" && dates.Contains(d.date));
        }

        public static int Total(Db db, string today) =>
            db.checkins.Select(c => c.date).Distinct().Count() * Checkin + db.sessions.Count * SessionXp + db.missions.Count * MissionXp
            + db.cardio.Select(c => c.date).Distinct().Count() * CardioXp + HonestRests(db, today) * HonestRest + PrEvents(db.sessions).Count * Pr;

        static readonly (int lvl, string title)[] Titles = { (20, "Legend"), (15, "Beast"), (10, "Grinder"), (5, "Regular"), (1, "Rookie") };
        // Level L needs 100 + 25 × (L − 1) more XP than level L − 1.
        public static LevelInfo LevelFor(int xp)
        {
            int level = 1, floor = 0, need = 100;
            while (xp >= floor + need) { floor += need; level++; need = 100 + 25 * (level - 1); }
            return new LevelInfo(level, Titles.First(t => level >= t.lvl).title, xp - floor, need, floor + need - xp);
        }

        public static List<Badge> Badges(Db db, string today)
        {
            var sessions = db.sessions.OrderBy(s => s.date, StringComparer.Ordinal).ToList();
            var st = Streak.Of(db, today);
            string deload = null; var last = new Dictionary<string, float>();
            foreach (var s in sessions) { foreach (var e in s.exercises) { var w = e.target?.weight; if (w is > 0 && last.TryGetValue(e.id, out var l) && w < l) { deload = s.date; break; } if (w is > 0) last[e.id] = w.Value; } if (deload != null) break; }
            var list = new List<Badge>
            {
                new("first_session", "First session", sessions.FirstOrDefault()?.date),
                new("first_pr", "First PR", PrEvents(sessions).Select(p => p.date).FirstOrDefault()),
                new("streak_28", "4-week streak", st.best >= 28 ? today : null),
                new("first_save", "Skip turned into a mission", db.missions.OrderBy(m => m.date, StringComparer.Ordinal).FirstOrDefault()?.date),
                new("first_deload", "First deload done", deload),
            };
            list.AddRange(Streak.Milestones.Select(m => new Badge(m.id, m.name, st.best >= m.day ? today : null)));
            return list;
        }

        public static readonly TownBuilding[] Town =
        {
            new("hut", "Kara’s hut", level: 1), new("gym", "Gym HQ", level: 1), new("court", "Squat rack yard", level: 2),
            new("school", "Running track", level: 3), new("shop", "Protein shop", level: 4),
            new("garden", "Rest garden", fact: "rested", hint: "your first honest rest day"),
            new("trophy", "Trophy hall", fact: "badge", hint: "your first badge"),
            new("park", "Calisthenics park", fact: "skills", hint: "your first home or skills session"),
            new("well", "Water well", streak: 7), new("stage", "Festival stage", streak: 60), new("tower", "Clock tower", streak: 90),
        };

        public static Dictionary<string, bool> TownFacts(Db db, string today) => new()
        {
            ["rested"] = HonestRests(db, today) > 0,
            ["badge"] = Badges(db, today).Any(b => b.earned != null),
            ["skills"] = db.sessions.Any(s => s.dayKey is "home" or "cali" || s.type is "home" or "cali"),
        };

        public static TownInfo TownFor(int level, int best, Dictionary<string, bool> facts = null)
        {
            facts ??= new();
            var list = Town.Select(b => b with { open = b.level != null ? level >= b.level : b.fact != null ? facts.TryGetValue(b.fact, out var f) && f : best >= b.streak }).ToList();
            return new TownInfo(list, list.Count(b => b.open), list.FirstOrDefault(b => !b.open && b.level != null));
        }
    }
}
