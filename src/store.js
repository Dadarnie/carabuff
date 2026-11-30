// Everything stays on the phone (F1: screener answers are never sent anywhere).
// ponytail: one localStorage JSON blob is fine for the prototype (gym-app-plan.md §8); move to IndexedDB when data grows.
import { useEffect, useState } from 'react';

const KEY = 'carabuff:v1';
const EMPTY = { profile: null, plan: null, overrides: {}, checkins: [], sessions: [], missions: [], skips: [], badges: [], seen: {}, inbox: [], splits: [], customExercises: [], kept: {}, cardio: [], questLog: {}, questTicks: {}, chests: {}, decor: [], photoLog: [], friends: [] };

function load() {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return EMPTY; }
}

export function useStore() {
  const [db, setDb] = useState(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage full or blocked: keep working in memory */ }
  }, [db]);
  const update = (fn) => setDb((d) => ({ ...d, ...fn(d) }));
  return [db, update];
}

export function resetStore() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
