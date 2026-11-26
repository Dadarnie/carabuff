// Game mode G1: the avatar's body grows from REAL logged training (game-mode-plan.md §5).
// Each muscle group's size comes from its sets over the last 4 weeks. It shrinks slowly after a break,
// but never below half of the best size ever reached. Calculated from the log, never stored.
import { weeklySets } from './coach.js';
import { BY_ID } from '../data/exercises.js';

export const GROUPS = ['legs', 'back', 'chest', 'shoulders', 'arms', 'core'];
export const FULL = 16; // sets per week (4-week average) for a full-size group
const DAY = 86400000;

const addDays = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * DAY).toISOString().slice(0, 10);

// Average weekly sets per group in the 28 days ending on `end` (inclusive).
function window4w(sessions, end) {
  const start = addDays(end, -27);
  const inWin = sessions.filter((s) => s.date >= start && s.date <= end);
  const sets = Object.fromEntries(weeklySets(inWin, BY_ID).map((r) => [r.muscle, r.sets]));
  return Object.fromEntries(GROUPS.map((g) => [g, (sets[g] || 0) / 4]));
}

const sizeOf = (avg) => Math.min(1, avg / FULL);

// Returns { [group]: { size 0..1, level 0..10, weekly (avg sets/week), best 0..1 } }.
export function muscleSizes(sessions = [], today) {
  const now = window4w(sessions, today);
  // Best ever: check the 4-week window ending on each training day (cheap enough for years of logs).
  const best = Object.fromEntries(GROUPS.map((g) => [g, 0]));
  for (const s of sessions) {
    if (s.date > today) continue;
    const w = window4w(sessions, s.date);
    for (const g of GROUPS) best[g] = Math.max(best[g], sizeOf(w[g]));
  }
  return Object.fromEntries(GROUPS.map((g) => {
    const size = Math.max(sizeOf(now[g]), best[g] / 2);
    return [g, { size, level: Math.round(size * 10), weekly: Math.round(now[g] * 10) / 10, best: best[g] }];
  }));
}

// The group that most needs love (lowest size), for Kara's gentle hint. null if all are close.
export function weakestGroup(sizes) {
  const list = GROUPS.map((g) => [g, sizes[g].size]).sort((a, b) => a[1] - b[1]);
  const [g, low] = list[0];
  const high = list[list.length - 1][1];
  return high - low >= 0.3 ? g : null;
}
