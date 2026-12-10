using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/quests.js (G3): 3 daily quests and a weekly chest. No FOMO: nothing expires mid-day.
namespace Carabuff.Engine
{
    public class Quest { public string id, title; public bool honor, done; public string[] joints; }

    public static class Quests
    {
        public const int QuestCoins = 10, ChestDays = 4;
        public static readonly (string id, string name)[] Decor = { ("flowers", "Flower bed"), ("bench", "Park bench"), ("lamp", "Street lamp"), ("flag", "Carabuff flag"), ("statue", "Kara statue"), ("fountain", "Fountain") };

        static int Seed(string s) { int h = 7; foreach (var c in s) h = (h * 31 + c) % 100003; return h; }

        public static List<Quest> Daily(Db db, string date, Day day, Checkin checkin)
        {
            var sore = checkin?.pain?.Keys.ToList() ?? new List<string>();
            var sessions = db.sessions.Where(s => s.date == date).ToList();
            var cardio = db.cardio.Where(c => c.date == date).ToList();
            db.questTicks.TryGetValue(date, out var ticks); ticks ??= new();
            bool checkedIn = db.checkins.Any(c => c.date == date);
            bool trained = sessions.Count > 0 || db.missions.Any(m => m.date == date) || cardio.Count > 0;
            bool lift = day != null && day.type != "cardio" && day.type != "rest";
            bool T(string id) => ticks.TryGetValue(id, out var v) && v;

            var first = new Quest { id = "checkin", title = "Check in (3 taps)", done = checkedIn };
            var second = day == null ? new Quest { id = "rest", title = "Rest day: check in and take it easy", done = checkedIn }
                : day.type == "cardio" ? new Quest { id = "train", title = "Log today’s cardio", done = cardio.Count > 0 }
                : new Quest { id = "train", title = "Finish today’s workout, or a 5-min mission", done = trained };
            var pool = new List<Quest>();
            if (lift)
            {
                pool.Add(new Quest { id = "warmup", title = "Do the warm-up before lifting", done = sessions.Any(s => s.warmup) });
                pool.Add(new Quest { id = "pr", title = "Beat a number from last time", done = Xp.PrEvents(db.sessions).Any(p => p.date == date) });
                pool.Add(new Quest { id = "sets", title = "Log 12 or more working sets", done = sessions.Sum(s => s.exercises.Sum(e => e.sets.Count)) >= 12 });
            }
            pool.Add(new Quest { id = "walk", title = "Take a 10-minute walk", joints = new[] { "knee" }, done = cardio.Any(c => c.activity == "walk" && c.minutes >= 10) });
            pool.Add(new Quest { id = "water", title = "Drink 8 glasses of water", honor = true, done = T("water") });
            pool.Add(new Quest { id = "stretch", title = "Stretch for 5 minutes", honor = true, done = T("stretch") });
            pool.Add(new Quest { id = "sleep", title = "Be in bed by 11 pm tonight", honor = true, done = T("sleep") });
            pool = pool.Where(q => !(q.joints ?? Array.Empty<string>()).Any(sore.Contains)).ToList();
            return new List<Quest> { first, second, pool[Seed(date) % pool.Count] };
        }

        // Good days this week: trained, mission or planned rest (a token-covered skip doesn't count).
        public static (int good, int need, bool ready, Chest opened) ChestProgress(Db db, string weekStart, string today)
        {
            int good = Streak.DayStatuses(db, today).Count(d => string.CompareOrdinal(d.date, weekStart) >= 0 && (d.status is "train" or "mission" or "rest"));
            db.chests.TryGetValue(weekStart, out var opened);
            return (good, ChestDays, good >= ChestDays && opened == null, opened);
        }

        // 40–80 coins, and a decoration about 1 week in 3 (seeded by week, so it's fair and fixed).
        public static Chest ChestReward(string weekStart, IEnumerable<string> owned = null)
        {
            int h = Seed(weekStart); var have = owned?.ToList() ?? new();
            var left = Decor.Where(d => !have.Contains(d.id)).ToList();
            return new Chest { coins = 40 + h % 5 * 10, decor = h % 3 == 0 && left.Count > 0 ? left[h % left.Count].id : null };
        }

        public static int BonusCoins(Db db) => db.questLog.Values.Sum(ids => ids.Count * QuestCoins) + db.chests.Values.Sum(c => c.coins);
    }
}
