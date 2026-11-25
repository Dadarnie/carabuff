// F1 → F2: turn onboarding answers into a weekly plan, and find today's workout.
import { DAYS, SPLITS, GENTLE_DAY } from './data/splits.js';
import { HOME_LADDERS, CALI_LADDERS } from './data/ladders.js';
import { ladderDay } from './engine/ladder.js';
import { BY_ID } from './data/exercises.js';

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Style priority: the screener's gentle mode wins, then gym, calisthenics, home.
export function mainStyle(profile) {
  if (profile.gentleMode) return 'gentle';
  return ['gym', 'cali', 'home'].find((s) => profile.styles?.includes(s)) || 'home';
}

export function buildPlan(profile) {
  const n = Math.min(6, Math.max(2, profile.days || 3));
  const style = mainStyle(profile);
  if (style === 'gym') {
    const s = SPLITS[n];
    return { style, name: s.name, week: WEEKDAYS.map((_, i) => (s.slots.includes(i) ? s.days[s.slots.indexOf(i)] : null)) };
  }
  // Home, calisthenics and gentle are full body: at most 3 days with a rest day between (F23).
  const slots = SPLITS[Math.min(n, 3)].slots;
  const key = style;
  const name = { home: 'Home basics, full body', cali: 'Calisthenics, full body', gentle: 'Gentle full body' }[style] + `, ${slots.length} days`;
  return { style, name, week: WEEKDAYS.map((_, i) => (slots.includes(i) ? key : null)) };
}

// The workout for a day key. Ladder days use the current ladder steps from past sessions.
export function dayFor(key, sessions = []) {
  if (!key) return null;
  const oldestFirst = [...sessions].sort((a, b) => (a.date < b.date ? -1 : 1));
  if (key === 'home') return { ...ladderDay('Home basics', HOME_LADDERS, oldestFirst), title: 'Home workout' };
  if (key === 'cali') return { ...ladderDay('Calisthenics', CALI_LADDERS, oldestFirst), title: 'Skills day' };
  if (key === 'gentle') return { ...GENTLE_DAY, title: 'Gentle day' };
  return DAYS[key];
}

// Estimate: 5 min warm-up, 1 min setup per exercise, each set = 45 s work + its rest.
export function minutes(day) {
  const s = 300 + day.items.length * 60 + day.items.reduce((t, i) => t + i.sets * (45 + (BY_ID[i.id]?.restSec || 90)), 0);
  return Math.max(10, Math.round(s / 60 / 5) * 5);
}

export function todayISO(date = new Date()) {
  const z = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}
export const weekdayIndex = (date = new Date()) => (date.getDay() + 6) % 7;

// Monday of this week, as YYYY-MM-DD.
export function weekStart(date = new Date()) {
  const d = new Date(date);
  d.setDate(d.getDate() - weekdayIndex(d));
  return todayISO(d);
}

// Planned key for a weekday, after the user's own rest / train switches (F2).
export function keyForWeekday(plan, i, overrides = {}) {
  if (overrides[i] === 'rest') return null;
  if (overrides[i] === 'train') return plan.week[i] || plan.week.find(Boolean);
  return plan.week[i];
}
