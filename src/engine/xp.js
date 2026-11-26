// F13 XP, levels and badges, and F14 town unlocks. All calculated from the log, never stored,
// so export → import gives the same XP. Rewards showing up and honesty, never kilos (gym-app-plan.md §5b).
// Kept small and standalone so the paused work app can copy it.
import { dayStatuses, streak, MILESTONES } from './streak.js';
import { loadType, setScore } from './load.js';
import { BY_ID } from '../data/exercises.js';

export const XP = { checkin: 5, session: 50, mission: 25, cardio: 25, honestRest: 10, pr: 20 };

// PRs in date order: weight × reps beats every earlier set of that exercise (not on the first time).
export function prEvents(sessions) {
  const best = {};
  const out = [];
  for (const s of [...sessions].sort((a, b) => (a.date < b.date ? -1 : 1))) {
    for (const e of s.exercises) {
      const type = loadType(BY_ID[e.id]);
      const top = ['barbell', 'dumbbell', 'machine'].includes(type) ? Math.max(0, ...e.sets.map((x) => (x.weight || 0) * x.reps)) : Math.max(0, ...e.sets.map((x) => setScore(type, x)));
      if (best[e.id] != null && top > best[e.id]) out.push({ date: s.date, id: e.id });
      best[e.id] = Math.max(best[e.id] ?? 0, top);
    }
  }
  return out;
}

// Rest days with a check-in (honest rest). Also earns coins in game mode.
export function honestRests(db, today) {
  const checkinDates = new Set((db.checkins || []).map((c) => c.date));
  return dayStatuses(db, today).filter((d) => d.status === 'rest' && checkinDates.has(d.date)).length;
}

export function xpTotal(db, today) {
  const checkinDates = new Set((db.checkins || []).map((c) => c.date));
  const rests = honestRests(db, today);
  return checkinDates.size * XP.checkin
    + (db.sessions || []).length * XP.session
    + (db.missions || []).length * XP.mission
    + new Set((db.cardio || []).map((c) => c.date)).size * XP.cardio // F26: once per day
    + rests * XP.honestRest
    + prEvents(db.sessions || []).length * XP.pr;
}

// Level L needs 100 + 25 × (L − 1) more XP than level L − 1.
const TITLES = [[20, 'Legend'], [15, 'Beast'], [10, 'Grinder'], [5, 'Regular'], [1, 'Rookie']];
export function levelFor(xp) {
  let level = 1, floor = 0, need = 100;
  while (xp >= floor + need) { floor += need; level++; need = 100 + 25 * (level - 1); }
  return { level, title: TITLES.find(([l]) => level >= l)[1], into: xp - floor, need, toNext: floor + need - xp };
}

// Phase 1 badges (5 here + the 4 F18 milestones). "Brought a parent" waits for Phase 3.
export function badges(db, today) {
  const sessions = [...(db.sessions || [])].sort((a, b) => (a.date < b.date ? -1 : 1));
  const st = streak(db, today);
  const deload = (() => {
    const last = {};
    for (const s of sessions) for (const e of s.exercises) {
      const w = e.target?.weight;
      if (w && last[e.id] && w < last[e.id]) return s.date;
      if (w) last[e.id] = w;
    }
    return null;
  })();
  const list = [
    { id: 'first_session', name: 'First session', earned: sessions[0]?.date },
    { id: 'first_pr', name: 'First PR', earned: prEvents(sessions)[0]?.date },
    { id: 'streak_28', name: '4-week streak', earned: st.best >= 28 ? today : null },
    { id: 'first_save', name: 'Skip turned into a mission', earned: [...(db.missions || [])].sort((a, b) => (a.date < b.date ? -1 : 1))[0]?.date },
    { id: 'first_deload', name: 'First deload done', earned: deload },
    ...MILESTONES.map((m) => ({ id: m.id, name: m.name, earned: st.best >= m.day ? today : null })),
  ];
  return list.map((b) => ({ ...b, earned: b.earned || null }));
}

// F14: 10 buildings, unlocked by level or by the best streak. Game mode G2: unlocking lets you build it
// (with Sweat and a timer, see build.js). The town gym is the Gym HQ and is there from the start.
// G4: the game plan's building list (ids kept from F14 so saved towns stay the same; names, models and unlocks updated).
// Unlocks: player level, best streak, or a first-time fact from the log (fact + hint).
export const TOWN = [
  { id: 'hut', name: 'Kara’s hut', level: 1 },
  { id: 'gym', name: 'Gym HQ', level: 1 },
  { id: 'court', name: 'Squat rack yard', level: 2 },
  { id: 'school', name: 'Running track', level: 3 },
  { id: 'shop', name: 'Protein shop', level: 4 },
  { id: 'garden', name: 'Rest garden', fact: 'rested', hint: 'your first honest rest day' },
  { id: 'trophy', name: 'Trophy hall', fact: 'badge', hint: 'your first badge' },
  { id: 'park', name: 'Calisthenics park', fact: 'skills', hint: 'your first home or skills session' },
  { id: 'well', name: 'Water well', streak: 7 },
  { id: 'stage', name: 'Festival stage', streak: 60 },
  { id: 'tower', name: 'Clock tower', streak: 90 },
];

// First-time facts for unlocks, from the log.
export function townFacts(db, today) {
  return {
    rested: honestRests(db, today) > 0,
    badge: badges(db, today).some((b) => b.earned),
    skills: (db.sessions || []).some((s) => ['home', 'cali'].includes(s.dayKey) || ['home', 'cali'].includes(s.type)),
  };
}

export function town(level, best, facts = {}) {
  const list = TOWN.map((b) => ({ ...b, open: b.level ? level >= b.level : b.fact ? !!facts[b.fact] : best >= b.streak }));
  const next = list.find((b) => !b.open && b.level) || null;
  return { list, built: list.filter((b) => b.open).length, nextByLevel: next };
}
