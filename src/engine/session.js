// F5 session helpers: pre-fill from last time, ramp-up sets, PRs, mid-session swaps.
import { BY_ID, EXERCISES } from '../data/exercises.js';
import { nextTarget } from './coach.js';

// This exercise's logs, newest first. sessions: any order.
export function historyFor(id, sessions) {
  return [...sessions].sort((a, b) => (a.date < b.date ? 1 : -1))
    .flatMap((s) => s.exercises.filter((e) => e.id === id && e.sets.length));
}

// Pre-filled working sets for today, plus the "why" line and last time's numbers.
export function prefill(id, sets, sessions, opts) {
  const ex = BY_ID[id];
  const hist = historyFor(id, sessions);
  const t = nextTarget(ex, hist, opts);
  const weight = t.weight ?? (ex.equipment === 'barbell' ? 20 : ['bodyweight', 'band', 'chair', 'towel', 'table', 'bar', 'dip_bars'].includes(ex.equipment) ? 0 : 10);
  return {
    target: { reps: t.reps, weight },
    why: t.why,
    last: hist[0] ? hist[0].sets.map((s) => s.reps).join(', ') + (hist[0].sets[0]?.weight ? ` at ${hist[0].sets[0].weight} kg` : '') : null,
    sets: Array.from({ length: sets }, () => ({ reps: t.reps, weight, done: false })),
  };
}

// 50% × 8, 70% × 5, 85% × 3 before the first heavy lift. Excluded from PRs, progression and volume.
export function rampSets(working, step = 2.5) {
  if (!working || working < 40) return [];
  return [[50, 8], [70, 5], [85, 3]].map(([pct, reps]) => ({ pct, reps, weight: Math.max(20, Math.round((working * pct) / 100 / step) * step), warmup: true, done: false }));
}

// PR = weight × reps beats every earlier working set of this exercise.
export function isPR(id, set, sessions) {
  if (!set.weight) return false;
  const best = Math.max(0, ...historyFor(id, sessions).flatMap((e) => e.sets.map((s) => (s.weight || 0) * s.reps)));
  return best > 0 && set.weight * set.reps > best;
}

// Swap options mid-session ("machine taken" or "this hurts"): same muscle, safe for sore joints, not already in the workout.
export function swapOptions(id, { sore = [], gentleMode = false, place = 'gym', exclude = [] } = {}) {
  const orig = BY_ID[id];
  const seen = new Set([id, ...exclude]);
  return [...orig.swaps.map((x) => BY_ID[x]), ...EXERCISES.filter((e) => e.muscle === orig.muscle)]
    .filter((e) => {
      if (!e || seen.has(e.id)) return false;
      seen.add(e.id);
      return !e.stresses.some((j) => sore.includes(j)) && (!gentleMode || e.level === 'gentle') && e.place.includes(place);
    });
}
