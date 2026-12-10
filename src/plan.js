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
    const slots = profile.slots?.length === n ? profile.slots : s.slots; // days the user picked in onboarding
    return { style, name: s.name, week: WEEKDAYS.map((_, i) => (slots.includes(i) ? s.days[slots.indexOf(i)] : null)) };
  }
  // Home, calisthenics and gentle are full body: at most 3 days with a rest day between (F23).
  const slots = profile.slots?.length && profile.slots.length <= 3 ? profile.slots : SPLITS[Math.min(n, 3)].slots;
  const key = style;
  const name = { home: 'Home basics, full body', cali: 'Calisthenics, full body', gentle: 'Gentle full body' }[style] + `, ${slots.length} days`;
  return { style, name, week: WEEKDAYS.map((_, i) => (slots.includes(i) ? key : null)) };
}

// F25: days of the user's own split (plan.days), looked up before the built-in ones.
// ponytail: a module-level registry set from the active plan (App calls setCustomDays each render).
let CUSTOM = {};
export const setCustomDays = (days) => { CUSTOM = days || {}; };

// The workout for a day key. Ladder days use the current ladder steps from past sessions.
export function dayFor(key, sessions = []) {
  if (!key) return null;
  if (CUSTOM[key]) return { ...CUSTOM[key], title: CUSTOM[key].title || CUSTOM[key].name };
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
// Rotation splits (F25: plan.cycle) give training days the next workouts in order, from today on;
// plan.cycleDone counts finished workouts of this split.
export function keyForWeekday(plan, i, overrides = {}, today = weekdayIndex()) {
  if (overrides[i] === 'rest') return null;
  const base = overrides[i] === 'train' ? plan.week[i] || plan.week.find(Boolean) : plan.week[i];
  if (!base || !plan.cycle?.length) return base;
  const trains = (j) => overrides[j] !== 'rest' && (overrides[j] === 'train' || !!plan.week[j]);
  const ahead = [0, 1, 2, 3, 4, 5, 6].filter((j) => j >= today && j < i && trains(j)).length;
  return plan.cycle[((plan.cycleDone || 0) + (i >= today ? ahead : 0)) % plan.cycle.length];
}

// Turn a built-in plan into an editable split (F25 "start from a template").
export function splitFromPlan(plan, sessions = []) {
  const days = {};
  const week = plan.week.map((k) => {
    if (!k) return null;
    if (plan.days?.[k]) { days[k] = plan.days[k]; return k; }
    const d = dayFor(k, sessions);
    days[k] = { name: d.name || d.title, title: d.title, type: k === 'home' ? 'home' : k === 'cali' ? 'cali' : 'lift', items: d.items.map(({ id, sets }) => ({ id, sets })) };
    return k;
  });
  return { id: 's' + Date.now(), name: plan.name, mode: plan.cycle ? 'rotation' : 'week', days, week, cycle: plan.cycle || null };
}
