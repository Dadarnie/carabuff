using System;
using System.Collections.Generic;
using System.Linq;

// The v1 economy (docs 03) and the growing gym (docs 04). Two currencies with separate jobs:
//   Iron  — earned by training, spent only on gym equipment.
//   Coins — earned by showing up, spent only on Kara's outfits.
// What you EARNED is derived from the log (never stored); only what you SPENT and what you placed live in db.game,
// so export → import restores the same gym. Iron never comes from ads or money; timers are never skippable.
namespace Carabuff.Engine
{
    public record Equip(string id, string name, int size, int cost, int buildSeconds);

    public static class Gym
    {
        public const int IronWorkout = 50, IronCardio = 25, IronPr = 20, IronHonestRest = 10;
        public const int CoinCheckin = 5;
        public const int MaxLevel = 3;
        public const int SchemaVersion = 2;

        // The front desk comes free on day 1; the 11 pieces after it are what you build (Builder badge: 5 / 11).
        public static readonly Equip Desk = new("desk", "Front desk", 3, 0, 0);
        public static readonly Equip[] Catalog =
        {
            new("rack", "Squat rack", 2, 50, 30),
            new("bench", "Bench", 2, 100, 60),
            new("dumbbells", "Dumbbell rack", 2, 150, 90),
            new("mats", "Stretch mats", 2, 150, 90),
            new("cable", "Cable machine", 2, 200, 120),
            new("pullup", "Pull-up station", 1, 200, 120),
            new("bike", "Spin bike", 1, 250, 180),
            new("treadmill", "Treadmill", 2, 250, 180),
            new("kettlebells", "Kettlebell shelf", 1, 300, 180),
            new("mirror", "Mirror wall", 2, 300, 180),
            new("platform", "Lifting platform", 3, 300, 240),
        };
        public static Equip Get(string id) => id == Desk.id ? Desk : Catalog.FirstOrDefault(e => e.id == id);

        // ---- earning (from the log) ----
        // Training pays most: a workout 50, a cardio day 25, a PR 20, an honest rest (rest day with a check-in, or a 5-min mission) 10.
        public static int IronEarned(Db db, string today) =>
            db.sessions.Count * IronWorkout + db.cardio.Select(c => c.date).Distinct().Count() * IronCardio
            + Xp.PrEvents(db.sessions).Count * IronPr + (db.missions.Count + Xp.HonestRests(db, today)) * IronHonestRest;

        // Showing up pays coins: check-ins, daily quests and weekly chests, claimed achievements.
        public static int CoinsEarned(Db db) =>
            db.checkins.Select(c => c.date).Distinct().Count() * CoinCheckin + Quests.BonusCoins(db) + Achievements.Coins(db);

        public static int Iron(Db db, string today) => IronEarned(db, today) - db.game.ironSpent;
        public static int Coins(Db db) => CoinsEarned(db) - db.game.coinsSpent;

        // ---- building ----
        // Upgrading costs +50% of the last level's price, rounded up to 5.
        public static int CostFor(Equip e, int level)
        {
            double c = e.cost; for (int l = 1; l < level; l++) c *= 1.5;
            return (int)(Math.Ceiling(c / 5) * 5);
        }

        public static GymPiece Piece(Db db, string id) => db.game.gym.FirstOrDefault(p => p.id == id);

        public static string WhyNotBuild(Db db, string today, string id)
        {
            var e = Get(id); if (e == null) return "Unknown equipment.";
            if (Piece(db, id) != null) return $"{e.name} is already in your gym.";
            int have = Iron(db, today);
            return have < e.cost ? $"Needs {e.cost} Iron, you have {have}. Train to earn more." : null;
        }

        public static string WhyNotUpgrade(Db db, string today, string id, long now)
        {
            var p = Piece(db, id); var e = Get(id);
            if (p == null || e == null || e == Desk) return "Nothing to upgrade.";
            if (p.readyAt > now) return "Still being built.";
            if (p.level >= MaxLevel) return $"{e.name} is at the top level.";
            int cost = CostFor(e, p.level + 1), have = Iron(db, today);
            return have < cost ? $"Needs {cost} Iron, you have {have}. Train to earn more." : null;
        }

        public static GymPiece Build(Db db, string today, string id, int x, int y, long now)
        {
            if (WhyNotBuild(db, today, id) != null) return null;
            var e = Get(id); var p = new GymPiece { id = id, x = x, y = y, level = 1, readyAt = now + e.buildSeconds };
            db.game.ironSpent += e.cost; db.game.gym.Add(p); return p;
        }

        public static bool Upgrade(Db db, string today, string id, long now)
        {
            if (WhyNotUpgrade(db, today, id, now) != null) return false;
            var p = Piece(db, id); var e = Get(id);
            db.game.ironSpent += CostFor(e, p.level + 1); p.level++; p.readyAt = now + e.buildSeconds; return true;
        }

        // Pieces placed, not counting the free desk.
        public static int Built(Db db) => db.game.gym.Count(p => p.id != Desk.id);
        public static int Maxed(Db db) => db.game.gym.Count(p => p.id != Desk.id && p.level >= MaxLevel);

        // Growth stages (docs 04): 0 empty, 1 starting (1–3 pieces), 2 filling (4–7), 3 full (8+).
        public static int Stage(Db db) { int n = Built(db); return n == 0 ? 0 : n <= 3 ? 1 : n <= 7 ? 2 : 3; }
        public static readonly string[] StageNames = { "Empty", "Starting", "Filling", "Full" };

        // Always a next goal: the cheapest piece not placed yet, else the cheapest upgrade.
        public static (string id, string label, int cost)? NextGoal(Db db)
        {
            var e = Catalog.Where(c => Piece(db, c.id) == null).OrderBy(c => c.cost).FirstOrDefault();
            if (e != null) return (e.id, e.name, e.cost);
            var up = db.game.gym.Where(p => p.id != Desk.id && p.level < MaxLevel).Select(p => (p, cost: CostFor(Get(p.id), p.level + 1))).OrderBy(x => x.cost).FirstOrDefault();
            return up.p == null ? null : (up.p.id, $"{Get(up.p.id).name} level {up.p.level + 1}", up.cost);
        }

        // ---- save migration (db.schemaVersion) ----
        // v1 (web app and early Unity): no schemaVersion, town buildings in game.levels, no gym. v2: Iron + Coins, game.gym.
        public static Db Migrate(Db db)
        {
            db.game ??= new GameState(); db.game.gym ??= new();
            if (db.schemaVersion < 2)
            {
                if (!db.game.gym.Any(p => p.id == Desk.id)) db.game.gym.Insert(0, new GymPiece { id = Desk.id, x = 1, y = 1 });
                db.schemaVersion = 2;
            }
            return db;
        }
    }
}
