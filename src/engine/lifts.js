// Per-exercise progress (Hevy-style metrics) and live workout totals. Pure, tested.
import { e1rm } from './stats.js';

export const METRICS = [
  ['heaviest', 'Heaviest weight'], ['e1rm', 'Est. 1RM'], ['bestSet', 'Best set volume'], ['session', 'Session volume'], ['reps', 'Most reps'],
];
const val = {
  heaviest: (sets) => Math.max(0, ...sets.map((s) => s.weight || 0)),
  e1rm: (sets) => Math.max(0, ...sets.map((s) => e1rm(s.weight, s.reps))),
  bestSet: (sets) => Math.max(0, ...sets.map((s) => (s.weight || 0) * (s.reps || 0))),
  session: (sets) => sets.reduce((n, s) => n + (s.weight || 0) * (s.reps || 0), 0),
  reps: (sets) => Math.max(0, ...sets.map((s) => s.reps || 0)),
};

// One point per day for this exercise and metric, oldest first; since = ISO date or null for all time.
export function metricSeries(sessions, id, metric = 'heaviest', since = null) {
  const by = {};
  for (const s of sessions) {
    if (since && s.date < since) continue;
    for (const ex of s.exercises || []) if (ex.id === id && ex.sets.length) by[s.date] = Math.max(by[s.date] || 0, val[metric](ex.sets));
  }
  return Object.entries(by).filter(([, v]) => v > 0).sort(([a], [b]) => (a < b ? -1 : 1)).map(([date, value]) => ({ date, value: Math.round(value * 10) / 10 }));
}

// All-time records for one exercise.
export function records(sessions, id) {
  const out = {};
  for (const [k] of METRICS) { const s = metricSeries(sessions, id, k); out[k] = s.length ? s.reduce((a, b) => (b.value > a.value ? b : a)) : null; }
  return out;
}

// Each past day this exercise was done, newest first: { date, sets }.
export function exerciseLog(sessions, id) {
  return [...sessions].sort((a, b) => (a.date < b.date ? 1 : -1))
    .flatMap((s) => (s.exercises || []).filter((e) => e.id === id && e.sets.length).map((e) => ({ date: s.date, sets: e.sets })));
}

// Last time's sets, for the "Previous" column.
export const previousSets = (sessions, id) => exerciseLog(sessions, id)[0]?.sets || [];

// Live totals for a running workout (only ticked working sets count).
export function liveTotals(items) {
  let volume = 0, sets = 0, reps = 0;
  for (const it of items) for (const s of it.sets || []) if (s.done) { sets++; reps += s.reps || 0; volume += (s.weight || 0) * (s.reps || 0); }
  return { volume: Math.round(volume), sets, reps };
}
