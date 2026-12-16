// Game mode G2: Iron and coins, Gym HQ, and building with real-time timers (game-mode-plan.md §4, §6).
// What you earned comes from the log; only spending, building levels and the running build are stored
// (db.game), so export → import restores the same town. One builder, like a first Clash base.
import { XP, prEvents, honestRests } from './xp.js';
import { bonusCoins } from './quests.js';
import { achievementCoins } from './achievements.js';

export const HQ = 'gym';
export const HQ_MAX = 6;    // base grows 12 → 32 tiles per side
export const MAX_LEVEL = 5; // other buildings, also capped by the Gym HQ level
export const COIN = { checkin: 5, honestRest: 10 };
const HOUR = 3600000;

export const buildHours = (to) => [1, 2, 4, 8, 12, 24][Math.min(to, 6) - 1];
export const cost = (id, to) => (id === HQ ? 150 : 60) * to; // Iron
export const hqNeeds = (to) => 3 * (to - 1); // player level for Gym HQ level `to`
export const baseSize = (hq) => Math.min(32, 12 + 4 * (Math.max(1, hq) - 1));

export function earned(db, today) {
  const iron = (db.sessions || []).length * XP.session + (db.missions || []).length * XP.mission + new Set((db.cardio || []).map((c) => c.date)).size * XP.cardio + prEvents(db.sessions || []).length * XP.pr;
  const coins = new Set((db.checkins || []).map((c) => c.date)).size * COIN.checkin + honestRests(db, today) * COIN.honestRest + bonusCoins(db) + achievementCoins(db); // G3: quests and weekly chests
  return { iron, coins };
}

// Saves from before the rename (2026-12-16) stored spent.sweat; read it as Iron.
const spentIron = (spent) => spent.iron ?? spent.sweat ?? 0;

export function wallet(g, db, today) {
  const e = earned(db, today);
  return { iron: e.iron - spentIron(g.spent), coins: e.coins - g.spent.coins };
}

// First game state. Everything the F14 town already unlocked counts as built, so nobody loses a building.
// New players start like a first Clash base: Gym HQ, Kara's hut, and the garden already being built (free, 1 hour).
export function initGame(unlocked, now) {
  const levels = Object.fromEntries([...new Set(['gym', 'hut', ...unlocked])].map((id) => [id, 1]));
  const job = levels.garden ? null : { id: 'garden', to: 1, startedAt: now, endsAt: now + HOUR };
  return { levels, job, spent: { iron: 0, coins: 0 } };
}

// A build counts as done once its time is up.
export function settle(g, now) {
  if (!g.job || g.job.endsAt > now) return g;
  return { ...g, levels: { ...g.levels, [g.job.id]: g.job.to }, job: null };
}

// Why a build can't start right now, or null. ctx: { now, unlocked: [ids], playerLevel, iron }.
export function whyNot(g, id, ctx) {
  const s = settle(g, ctx.now);
  if (s.job) return 'The builder is busy. Finish a workout to complete the build now.';
  const to = (s.levels[id] || 0) + 1;
  if (to === 1 && !ctx.unlocked.includes(id)) return 'Not unlocked yet.';
  if (id === HQ) {
    if (to > HQ_MAX) return 'Gym HQ is at max level.';
    if (ctx.playerLevel < hqNeeds(to)) return `Gym HQ level ${to} needs player level ${hqNeeds(to)}. You're level ${ctx.playerLevel}.`;
  } else {
    if (to > MAX_LEVEL) return 'Already at max level.';
    if (to > (s.levels[HQ] || 1)) return `Upgrade Gym HQ to level ${to} first.`;
  }
  if (ctx.iron < cost(id, to)) return `Needs ${cost(id, to)} Iron, you have ${ctx.iron}. Train to earn more.`;
  return null;
}

export function startBuild(g, id, ctx) {
  if (whyNot(g, id, ctx)) return g;
  const s = settle(g, ctx.now);
  const to = (s.levels[id] || 0) + 1;
  return { ...s, job: { id, to, startedAt: ctx.now, endsAt: ctx.now + buildHours(to) * HOUR }, spent: { ...s.spent, iron: spentIron(s.spent) + cost(id, to) } };
}

// The only speed-up: finishing a workout completes the running build right away.
export function rush(g, now) {
  if (!g.job || g.job.endsAt <= now) return { game: settle(g, now), rushed: null };
  return { game: settle({ ...g, job: { ...g.job, endsAt: now } }, now), rushed: g.job };
}
