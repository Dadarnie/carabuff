// F4 rules coach: progression, deload, weekly sets per muscle, untrained hint, plate math.
// A logged exercise looks like: { id, target: { reps, weight }, sets: [{ reps, weight, rpe? }] }
// sessions: [{ date: 'YYYY-MM-DD', type, exercises: [...] }]

const roundTo = (n, step) => Math.round(n / step) * step;
const hitAll = (log, reps) => log.sets.length > 0 && log.sets.every((s) => s.reps >= reps);

// history = this exercise's logs, newest first.
export function nextTarget(ex, history, { lowerWeight = false, fmt = (w) => `${w} kg` } = {}) {
  const [min, max] = ex.repRange;
  const last = history[0];
  if (!last) return { reps: min, weight: null, why: 'First time: pick a weight you can do for ' + min + ' clean reps.' };

  const w = last.target.weight;
  const tReps = last.target.reps;
  const was = `Last time ${last.sets.length}×${tReps} at ${fmt(w)}`;
  let target;

  const missed = (log) => !hitAll(log, log.target.reps);
  if (history.length >= 2 && missed(history[0]) && missed(history[1]) && history[1].target.weight === w) {
    target = { reps: min, weight: roundTo(w * 0.9, ex.increment), why: `${was}, missed twice: deload 10%.` };
  } else if (ex.progression === 'linear') {
    target = hitAll(last, tReps)
      ? { reps: tReps, weight: w + ex.increment, why: `${was}, all reps done: +${fmt(ex.increment)}.` }
      : { reps: tReps, weight: w, why: `${was}, some reps missed: same weight.` };
  } else if (hitAll(last, max)) {
    target = { reps: min, weight: w + ex.increment, why: `${was}, top of the range: +${fmt(ex.increment)}.` };
  } else {
    const best = Math.min(...last.sets.map((s) => s.reps));
    const reps = Math.min(max, Math.max(tReps, best + (hitAll(last, tReps) ? 1 : 0)));
    target = { reps, weight: w, why: `${was}: same weight, aim for ${reps} reps.` };
  }

  if (lowerWeight && target.weight) {
    target = { ...target, weight: roundTo(target.weight * 0.9, ex.increment), why: target.why + ' Hard last time and low energy today: -10%.' };
  }
  return target;
}

// Working sets per muscle in the given sessions (pass one week). Secondary muscles count half.
export function weeklySets(sessions, byId, aim = 10) {
  const count = {};
  for (const s of sessions) for (const log of s.exercises) {
    const e = byId[log.id];
    if (!e) continue;
    count[e.muscle] = (count[e.muscle] || 0) + log.sets.length;
    for (const m of e.secondary) count[m] = (count[m] || 0) + log.sets.length / 2;
  }
  return Object.entries(count).map(([muscle, sets]) => ({
    muscle, sets, low: sets < aim,
    message: sets < aim ? `${cap(muscle)}: ${sets} sets this week, aim for ${aim}+.` : `${cap(muscle)}: ${sets} sets, on track.`,
  }));
}

// Muscles with no direct work for `days` or more, counted back from `today`.
export function untrained(sessions, byId, today, muscles, days = 7) {
  const last = {};
  for (const s of sessions) for (const log of s.exercises) {
    const m = byId[log.id]?.muscle;
    if (m && (!last[m] || s.date > last[m])) last[m] = s.date;
  }
  return muscles
    .map((m) => ({ muscle: m, days: last[m] ? daysBetween(last[m], today) : null }))
    .filter((r) => r.days === null || r.days >= days)
    .map((r) => ({ ...r, message: r.days === null ? `${cap(r.muscle)} hasn't had work yet.` : `Your ${r.muscle} hasn't had work in ${r.days} days.` }));
}

// Plates per side for a barbell. Returns { perSide, leftover } (leftover > 0 means it can't be made exactly).
export function plateMath(total, bar = 20, plates = [25, 20, 15, 10, 5, 2.5, 1.25]) {
  let side = (total - bar) / 2;
  if (side < 0) return { perSide: [], leftover: total - bar };
  const perSide = [];
  for (const p of plates) while (side + 1e-9 >= p) { perSide.push(p); side -= p; }
  return { perSide, leftover: Math.round(side * 2 * 100) / 100 };
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
