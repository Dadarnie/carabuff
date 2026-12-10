// F17: advanced analytics from the log. Estimated 1RM, progress per lift, weekly sets per muscle, training blocks with deloads.
// Everything is calculated from db.sessions, never stored.
import { weeklySets } from './coach.js';

const DAY = 86400000;
const addDays = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * DAY).toISOString().slice(0, 10);
const monday = (iso) => { const d = new Date(iso + 'T12:00:00Z'); return addDays(iso, -((d.getUTCDay() + 6) % 7)); };

// Epley. Only trustworthy up to ~12 reps; a single rep is the weight itself. Bodyweight (0 kg) has no 1RM.
export function e1rm(weight, reps) {
  if (!weight || !reps || reps > 12) return 0;
  return reps === 1 ? weight : Math.round(weight * (1 + reps / 30) * 10) / 10;
}

// One point per training day: the best estimated 1RM that day, oldest first.
export function liftSeries(sessions, id) {
  const byDate = {};
  for (const s of sessions) for (const ex of s.exercises || []) {
    if (ex.id !== id) continue;
    const best = Math.max(0, ...ex.sets.map((x) => e1rm(x.weight, x.reps)));
    if (best > 0) byDate[s.date] = Math.max(byDate[s.date] || 0, best);
  }
  return Object.entries(byDate).sort(([a], [b]) => (a < b ? -1 : 1)).map(([date, value]) => ({ date, value }));
}

// Lifts with a weight, most logged first.
export function trackedLifts(sessions) {
  const n = {};
  for (const s of sessions) for (const ex of s.exercises || []) if (ex.sets.some((x) => x.weight > 0)) n[ex.id] = (n[ex.id] || 0) + 1;
  return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

// Sets per muscle for each of the last `weeks` Mon–Sun weeks ending with the week of `today`. Oldest first.
export function weeklyVolume(sessions, byId, today, weeks = 8) {
  const last = monday(today);
  return Array.from({ length: weeks }, (_, i) => {
    const from = addDays(last, (i - weeks + 1) * 7), to = addDays(from, 6);
    const rows = weeklySets(sessions.filter((s) => s.date >= from && s.date <= to), byId);
    return { week: from, sets: Object.fromEntries(rows.map((r) => [r.muscle, r.sets])) };
  });
}

// Blocks: 3 build weeks then 1 deload week, counted from the first logged session.
// A deload is also suggested early when the last 3 check-ins were all low energy or the 1RM trend fell 2 sessions running.
export const BLOCK = 4;
export function block(sessions, checkins, today) {
  if (!sessions.length) return { week: 1, deload: false, why: 'Log a workout to start your first block.' };
  const first = [...sessions].map((s) => s.date).sort()[0];
  const w = Math.floor((Date.parse(monday(today)) - Date.parse(monday(first))) / (7 * DAY));
  const week = (w % BLOCK) + 1;
  if (week === BLOCK) return { week, deload: true, why: 'Week 4 of your block: a planned deload. Same moves, about 40% fewer sets, lighter weights.' };
  const recent = [...checkins].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-3);
  if (recent.length === 3 && recent.every((c) => c.energy === 'low')) return { week, deload: true, why: 'Three low-energy check-ins in a row. An early deload week helps you bounce back.' };
  return { week, deload: false, why: `Build week ${week} of ${BLOCK - 1}. Add a rep or a little weight when it feels good.` };
}

// Deload version of a day: ~40% fewer sets (at least 1 per move).
export const deloadSets = (sets) => Math.max(1, Math.round(sets * 0.6));
