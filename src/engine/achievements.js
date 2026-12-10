// Achievements: 3-star goals in 3 groups (Training, Habit, Town). Each star is a milestone with a coin reward
// you claim by tapping. Progress is worked out from the log every time, so nothing can drift; db.achieved only
// remembers how many stars of each one were claimed ({ id: stars }).
import { prEvents } from './xp.js';

export const GROUPS = [['training', 'Training'], ['habit', 'Habit'], ['town', 'Town']];

const sets = (db) => (db.sessions || []).reduce((n, s) => n + s.exercises.reduce((m, e) => m + e.sets.length, 0), 0);
const kg = (db) => Math.round((db.sessions || []).reduce((n, s) => n + s.exercises.reduce((m, e) => m + e.sets.reduce((k, x) => k + (x.reps || 0) * (x.weight || 0), 0), 0), 0));

// tiers: the 1-, 2- and 3-star targets. coins: the reward for each star.
export const ACHIEVEMENTS = [
  { id: 'sessions', group: 'training', name: 'Iron Regular', desc: (n) => `Finish ${n} workouts`, tiers: [10, 50, 200], coins: [50, 200, 600], get: (db) => (db.sessions || []).length },
  { id: 'sets', group: 'training', name: 'Set Stacker', desc: (n) => `Log ${n} working sets`, tiers: [100, 1000, 5000], coins: [50, 200, 600], get: sets },
  { id: 'volume', group: 'training', name: 'Heavy Lifter', desc: (n) => `Lift ${n.toLocaleString()} kg in total`, tiers: [10000, 100000, 1000000], coins: [50, 250, 800], get: kg },
  { id: 'prs', group: 'training', name: 'Record Breaker', desc: (n) => `Set ${n} personal records`, tiers: [5, 25, 100], coins: [60, 250, 700], get: (db) => prEvents(db.sessions || []).length },
  { id: 'cardio', group: 'training', name: 'Steady Engine', desc: (n) => `Log ${n} minutes of cardio`, tiers: [150, 1500, 6000], coins: [50, 200, 600], get: (db) => (db.cardio || []).reduce((n, c) => n + (c.minutes || 0), 0) },
  { id: 'streak', group: 'habit', name: 'Unbroken', desc: (n) => `Reach a ${n}-day streak`, tiers: [7, 30, 100], coins: [60, 300, 1000], get: (db, ctx) => ctx.bestStreak || 0 },
  { id: 'checkins', group: 'habit', name: 'Honest Check-in', desc: (n) => `Check in on ${n} days`, tiers: [10, 60, 250], coins: [40, 200, 600], get: (db) => new Set((db.checkins || []).map((c) => c.date)).size },
  { id: 'missions', group: 'habit', name: 'Skip Saver', desc: (n) => `Turn ${n} skips into 5-minute missions`, tiers: [3, 15, 50], coins: [40, 150, 500], get: (db) => (db.missions || []).length },
  { id: 'photos', group: 'habit', name: 'Mirror, Mirror', desc: (n) => `Take ${n} progress photos`, tiers: [1, 6, 24], coins: [30, 120, 400], get: (db) => (db.photoLog || []).length },
  { id: 'buildings', group: 'town', name: 'Town Planner', desc: (n) => `Build ${n} buildings`, tiers: [4, 8, 11], coins: [60, 200, 500], get: (db) => Object.keys(db.game?.levels || {}).length },
  { id: 'hq', group: 'town', name: 'Headquarters', desc: (n) => `Upgrade Gym HQ to level ${n}`, tiers: [2, 4, 6], coins: [80, 250, 700], get: (db) => db.game?.levels?.gym || 1 },
  { id: 'quests', group: 'town', name: 'Quest Hunter', desc: (n) => `Finish ${n} daily quests`, tiers: [10, 75, 300], coins: [50, 200, 600], get: (db) => Object.values(db.questLog || {}).reduce((n, ids) => n + ids.length, 0) },
];

// One row per achievement: current value, stars earned, stars claimed, what to show next.
export function progress(db, ctx = {}) {
  return ACHIEVEMENTS.map((a) => {
    const value = a.get(db, ctx);
    const stars = a.tiers.filter((t) => value >= t).length;
    const claimed = Math.min(stars, db.achieved?.[a.id] || 0);
    const next = Math.min(claimed, 2); // the tier being shown: the first unclaimed one
    return { ...a, value, stars, claimed, target: a.tiers[next], reward: a.coins[next], canClaim: claimed < stars, done: claimed === 3 };
  });
}

export const claimable = (rows) => rows.filter((r) => r.canClaim).length;
// Coins already paid out by claimed stars (added to the wallet in build.js).
export const achievementCoins = (db) => ACHIEVEMENTS.reduce((n, a) => n + a.coins.slice(0, db.achieved?.[a.id] || 0).reduce((x, y) => x + y, 0), 0);
