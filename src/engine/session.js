// F5 session helpers: pre-fill from last time, ramp-up sets, PRs, mid-session swaps.
import { BY_ID, EXERCISES } from '../data/exercises.js';
import { nextTarget } from './coach.js';
import { loadType, setScore, incrementKg, showWeight } from './load.js';

// This exercise's logs, newest first. sessions: any order.
export function historyFor(id, sessions) {
  return [...sessions].sort((a, b) => (a.date < b.date ? 1 : -1))
    .flatMap((s) => s.exercises.filter((e) => e.id === id && e.sets.length));
}

// Pre-filled working sets for today, plus the "why" line and last time's numbers.
// opts.units ('kg' | 'lb') sets the progression step (2.5 kg or 5 lb) and how weights are written.
export function prefill(id, sets, sessions, opts = {}) {
  const base = BY_ID[id];
  const u = opts.units || 'kg';
  const type = loadType(base);
  const ex = { ...base, increment: incrementKg(base, u), repRange: opts.repRange || base.repRange };
  const hist = historyFor(id, sessions);
  const t = nextTarget(ex, hist, { ...opts, fmt: (w) => showWeight(w, u, type) });
  // Assisted: progress means LESS help, so a step up in the coach becomes a step down in assistance.
  if (type === 'assisted' && hist[0] && t.weight != null) t.weight = Math.max(0, 2 * hist[0].target.weight - t.weight);
  const weight = t.weight ?? (type === 'barbell' ? (u === 'lb' ? 45 * 0.45359237 : 20) : ['bodyweight', 'timed', 'added', 'assisted'].includes(type) ? 0 : 10);
  return {
    target: { reps: t.reps, weight },
    why: t.why,
    last: hist[0] ? hist[0].sets.map((s) => s.reps).join(', ') + (hist[0].sets[0]?.weight ? ` at ${showWeight(hist[0].sets[0].weight, u, type)}` : '') : null,
    sets: Array.from({ length: sets }, () => ({ reps: t.reps, weight, done: false })),
  };
}

// 50% × 8, 70% × 5, 85% × 3 before the first heavy lift. Excluded from PRs, progression and volume.
export function rampSets(working, step = 2.5) {
  if (!working || working < 40) return [];
  return [[50, 8], [70, 5], [85, 3]].map(([pct, reps]) => ({ pct, reps, weight: Math.max(20, Math.round((working * pct) / 100 / step) * step), warmup: true, done: false }));
}

// PR = this set's score beats every earlier working set of this exercise (score depends on the load type, F25).
export function isPR(id, set, sessions) {
  const type = loadType(BY_ID[id]);
  if (['barbell', 'dumbbell', 'machine'].includes(type) && !set.weight) return false;
  const best = Math.max(0, ...historyFor(id, sessions).flatMap((e) => e.sets.map((s) => setScore(type, s))));
  return best > 0 && setScore(type, set) > best;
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
