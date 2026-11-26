// Game mode G3: 3 daily quests and a weekly chest (game-mode-plan.md §7). No FOMO: nothing expires mid-day,
// nothing is taken away. Quests fit the plan and today's check-in; a sore joint never gets a quest that loads it.
// Finished quests are written to db.questLog[date] (each pays 10 coins once); opened chests to db.chests[weekStart].
import { dayStatuses } from './streak.js';
import { prEvents } from './xp.js';

export const QUEST_COINS = 10;
export const CHEST_DAYS = 4;
// Decorations a chest can drop (placed in the town in G4). Cosmetic only.
export const DECOR = [['flowers', 'Flower bed'], ['bench', 'Park bench'], ['lamp', 'Street lamp'], ['flag', 'Carabuff flag'], ['statue', 'Kara statue'], ['fountain', 'Fountain']];

const seed = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };

// Today's 3 quests. ctx: { date, day (today's workout or null), checkin (today's or null) }.
// Each: { id, title, joints?, honor?, done }. Honor quests are ticked by the user (db.questTicks[date]).
export function dailyQuests(db, { date, day, checkin }) {
  const sore = Object.keys(checkin?.pain || {});
  const sessions = (db.sessions || []).filter((s) => s.date === date);
  const cardio = (db.cardio || []).filter((c) => c.date === date);
  const ticks = db.questTicks?.[date] || {};
  const checked = (db.checkins || []).some((c) => c.date === date);
  const trained = sessions.length > 0 || (db.missions || []).some((m) => m.date === date) || cardio.length > 0;
  const lift = day && !['cardio', 'rest'].includes(day.type);

  const first = { id: 'checkin', title: 'Check in (3 taps)', done: checked };
  const second = !day ? { id: 'rest', title: 'Rest day: check in and take it easy', done: checked }
    : day.type === 'cardio' ? { id: 'train', title: 'Log today’s cardio', done: cardio.length > 0 }
      : { id: 'train', title: 'Finish today’s workout, or a 5-min mission', done: trained };
  const pool = [
    lift && { id: 'warmup', title: 'Do the warm-up before lifting', done: sessions.some((s) => s.warmup) },
    lift && { id: 'pr', title: 'Beat a number from last time', done: prEvents(db.sessions || []).some((p) => p.date === date) },
    lift && { id: 'sets', title: 'Log 12 or more working sets', done: sessions.reduce((t, s) => t + s.exercises.reduce((a, e) => a + e.sets.length, 0), 0) >= 12 },
    { id: 'walk', title: 'Take a 10-minute walk', joints: ['knee'], done: cardio.some((c) => c.activity === 'walk' && c.minutes >= 10) },
    { id: 'water', title: 'Drink 8 glasses of water', honor: true, done: !!ticks.water },
    { id: 'stretch', title: 'Stretch for 5 minutes', honor: true, done: !!ticks.stretch },
    { id: 'sleep', title: 'Be in bed by 11 pm tonight', honor: true, done: !!ticks.sleep },
  ].filter((q) => q && !(q.joints || []).some((j) => sore.includes(j)));
  const third = pool[seed(date) % pool.length];
  return [first, second, third];
}

// Good days this week: trained, did a mission or planned rest (a token-covered skip doesn't count).
export function chestProgress(db, weekStart, today) {
  const days = dayStatuses(db, today).filter((d) => d.date >= weekStart);
  const good = days.filter((d) => ['train', 'mission', 'rest'].includes(d.status)).length;
  const opened = db.chests?.[weekStart] || null;
  return { good, need: CHEST_DAYS, ready: good >= CHEST_DAYS && !opened, opened };
}

// What a chest gives: 40–80 coins, and a decoration about 1 week in 3 (seeded by week, so it's fair and fixed).
export function chestReward(weekStart, owned = []) {
  const h = seed(weekStart);
  const coins = 40 + (h % 5) * 10;
  const left = DECOR.filter(([id]) => !owned.includes(id));
  const decor = h % 3 === 0 && left.length ? left[h % left.length][0] : null;
  return { coins, decor };
}

// Coins from quests and chests (added to check-in and rest coins in build.js).
export function bonusCoins(db) {
  const quests = Object.values(db.questLog || {}).reduce((t, ids) => t + ids.length * QUEST_COINS, 0);
  const chests = Object.values(db.chests || {}).reduce((t, c) => t + (c.coins || 0), 0);
  return quests + chests;
}
