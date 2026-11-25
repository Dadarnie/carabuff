// F23 ladder progress and the bodyweight day it builds.
// sessions: oldest first, [{ date, exercises: [{ id, sets: [{ reps }] }] }] (holds log seconds as reps).
import { BY_ID } from '../data/exercises.js';

export function ladderStep(ladder, sessions) {
  let index = 0;
  let streak = 0;
  const unlockedAt = [];
  for (const s of sessions) {
    if (index >= ladder.steps.length - 1) break;
    const id = ladder.steps[index];
    const log = s.exercises.find((e) => e.id === id);
    if (!log) continue;
    const top = BY_ID[id].repRange[1];
    streak = log.sets.length > 0 && log.sets.every((x) => x.reps >= top) ? streak + 1 : 0;
    if (streak >= 2) {
      index += 1;
      streak = 0;
      unlockedAt.push({ id: ladder.steps[index], date: s.date });
    }
  }
  const current = ladder.steps[index];
  return { index, exerciseId: current, streak, unlockedAt, toGo: index < ladder.steps.length - 1 ? 2 - streak : 0 };
}

// One full-body day from each ladder's current step (home basics and calisthenics: 3x a week).
export function ladderDay(name, ladders, sessions = [], sets = 3) {
  return { name, items: ladders.map((l) => ({ id: ladderStep(l, sessions).exerciseId, sets, ladderId: l.id })) };
}
