// F7 streak, F15 rings and F18 milestones, all calculated from the log (never stored).
// A day counts when it has a session, a mini mission or a valid rest (planned rest, or sharp-pain rest).
// 1 free rest token per week (Mon–Sun) covers the first missed day of that week.
import { keyForWeekday, todayISO, weekStart, weekdayIndex } from '../plan.js';

const addDays = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return todayISO(d); };
const COUNTS = new Set(['train', 'mission', 'rest', 'token']);

// Status of every day from the start date to today: train | mission | rest | token | missed | today.
export function dayStatuses(db, today = todayISO()) {
  // Local day of sign-up (createdAt is UTC, so slicing it would be off by a day in UTC+8 mornings).
  const start = db.profile?.createdAt ? todayISO(new Date(db.profile.createdAt)) : today;
  const byDate = (list) => new Set(list.map((x) => x.date));
  const trained = byDate([...(db.sessions || []), ...(db.cardio || [])]); // F26: any logged cardio counts as showing up
  const missions = byDate(db.missions || []);
  const skipped = byDate(db.skips || []); // "skip anyway" or "tell a buddy why" settles today right away
  const painRest = byDate((db.checkins || []).filter((c) => Object.values(c.pain || {}).includes('sharp')));
  const tokenUsed = {};
  const out = [];
  for (let d = start; d <= today; d = addDays(d, 1)) {
    const wk = weekStart(new Date(d + 'T12:00'));
    const planned = keyForWeekday(db.plan, weekdayIndex(new Date(d + 'T12:00')), db.overrides?.[wk] || {});
    let s;
    // Take a break (db.pauses: [{ from, to }]): paused days freeze the streak. They neither add nor break it.
    if ((db.pauses || []).some((p) => d >= p.from && d <= p.to) && !trained.has(d)) s = 'pause';
    else if (trained.has(d)) s = 'train';
    else if (missions.has(d)) s = 'mission';
    else if (!planned || painRest.has(d)) s = 'rest';
    else if (d === today && !skipped.has(d)) s = 'today'; // still time to go: never breaks the streak yet
    else if (!tokenUsed[wk]) { tokenUsed[wk] = true; s = 'token'; }
    else s = 'missed';
    out.push({ date: d, status: s });
  }
  return out;
}

// Current streak (counting days back from today; today only counts once it's done) and the best ever.
export function streak(db, today = todayISO()) {
  const days = dayStatuses(db, today);
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const s = days[i].status;
    if (s === 'today' || s === 'pause') continue;
    if (!COUNTS.has(s)) break;
    current++;
  }
  let best = 0, run = 0;
  for (const { status } of days) {
    if (COUNTS.has(status)) best = Math.max(best, ++run);
    else if (status !== 'today' && status !== 'pause') run = 0;
  }
  const tokenThisWeek = days.some((d) => d.status === 'token' && d.date >= weekStart(new Date(today + 'T12:00')));
  return { current, best: Math.max(best, current), tokenLeft: !tokenThisWeek, days };
}

// Consecutive days with a check-in, ending today (or yesterday if today isn't checked in yet).
export function checkinStreak(checkins, today = todayISO()) {
  const set = new Set(checkins.map((c) => c.date));
  let d = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

// F15 rings for one date. Move = active minutes (sessions + missions) out of the goal.
export function rings(db, date, moveGoal = 45) {
  const sessions = (db.sessions || []).filter((s) => s.date === date);
  const missions = (db.missions || []).filter((m) => m.date === date);
  const cardio = (db.cardio || []).filter((c) => c.date === date);
  const move = sessions.reduce((t, s) => t + (s.minutes || 0), 0) + missions.reduce((t, m) => t + (m.minutes || 5), 0) + cardio.reduce((t, c) => t + c.minutes, 0);
  return {
    move, moveGoal, moveP: Math.min(1, move / moveGoal),
    trainP: sessions.length || cardio.length ? 1 : missions.length ? 0.5 : 0,
    checkP: (db.checkins || []).some((c) => c.date === date) ? 1 : 0,
  };
}

// F18 milestones: day 7, 30, 60, 90 of showing up. A milestone triggers once (stored as a badge).
export const MILESTONES = [
  { day: 7, id: 'm7', name: 'First week', line: 'A whole week of showing up. This is how it starts.' },
  { day: 30, id: 'm30', name: '30 days', line: '30 days! Most people quit before this. Not you.' },
  { day: 60, id: 'm60', name: '60 days', line: '60 days. This is turning into who you are.' },
  { day: 90, id: 'm90', name: 'Habit formed', line: '90 days. Habit formed. I’m so proud of you.' },
];

export function newMilestones(best, badges = []) {
  const have = new Set(badges.map((b) => b.id));
  return MILESTONES.filter((m) => best >= m.day && !have.has(m.id));
}

// Take a break: is this date inside a pause?
export const pausedOn = (db, date) => (db.pauses || []).some((p) => date >= p.from && date <= p.to);

// Burnout check: the last 3 check-ins (within 5 days) all low energy or low mood -> Kara offers an easy way out.
export function tiredSignal(checkins = [], today = todayISO()) {
  const recent = [...checkins].filter((c) => c.date <= today && c.date >= addDays(today, -5)).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3);
  return recent.length === 3 && recent.every((c) => c.energy === 'low' || (c.mood != null && c.mood <= 2));
}
