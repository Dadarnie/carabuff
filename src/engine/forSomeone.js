// F28: make a plan for someone (a parent, a friend). Kara drafts a safe, simple split from a short profile;
// it's shared as a file (no server). Their own safety screener runs on their phone when they import it,
// and their health answers never go back to the person who made the plan.
import { BY_ID, EXERCISES } from '../data/exercises.js';
import { WEEKDAYS } from '../plan.js';

export const AGES = [['under40', 'Under 40'], ['40to59', '40–59'], ['60plus', '60+']];
const SLOTS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4] };

// person: { name, age, goal, days (2–4), place: 'home'|'gym', joints: [...] }. Returns a split (F25 format).
export function draftFor(person) {
  const gentle = person.age === '60plus' || person.gentle;
  const place = person.place || 'home';
  const joints = person.joints || [];
  const days = Math.min(4, Math.max(2, person.days || (gentle ? 3 : 3)));
  const ok = (e) => e && e.place.includes(place) && !e.stresses.some((j) => joints.includes(j)) && (!gentle || e.level === 'gentle') && !e.custom;
  // One move per main muscle, picked in order of preference, then any safe move for that muscle.
  const PREF = {
    legs: ['chair_sit_to_stand', 'glute_bridge', 'bodyweight_squat', 'leg_press', 'heel_raise'],
    back: ['band_row', 'seated_cable_row', 'lat_pulldown', 'towel_door_row'],
    chest: ['wall_push_up', 'band_chest_press', 'incline_push_up', 'chest_press_machine'],
    shoulders: ['band_overhead_press', 'lateral_raise'],
    core: ['dead_bug', 'wall_plank', 'side_plank'],
  };
  const pick = (m, skip) => [...PREF[m].map((id) => BY_ID[id]), ...EXERCISES.filter((e) => e.muscle === m)].find((e) => ok(e) && !skip.includes(e.id));
  const sets = gentle ? 2 : 3;
  const mk = (name, muscles) => {
    const used = [];
    const items = muscles.map((m) => pick(m, used)).filter(Boolean).map((e) => { used.push(e.id); return { id: e.id, sets }; });
    if (gentle && BY_ID.single_leg_stand && !items.some((i) => i.id === 'single_leg_stand')) items.push({ id: 'single_leg_stand', sets: 1 }); // balance work every session (WHO)
    return { name, title: name, type: place === 'home' ? 'home' : 'lift', items: items.slice(0, gentle ? 5 : 6) };
  };
  const A = mk('Strength A', ['legs', 'back', 'chest', 'core']);
  const B = mk('Strength B', ['legs', 'shoulders', 'back', 'core']);
  const order = ['p_a', 'p_b', 'p_walk'];
  const daysObj = { p_a: A, p_b: B, p_walk: { name: 'Easy walk', title: 'Easy walk', type: 'cardio', items: [] } };
  const slots = SLOTS[days];
  const week = WEEKDAYS.map((_, i) => (slots.includes(i) ? (slots.indexOf(i) % 2 ? 'p_b' : 'p_a') : i === 5 ? 'p_walk' : null));
  return { id: 'for' + Date.now().toString(36), name: `${person.name || 'Their'} plan`, mode: 'week', days: daysObj, order, week, gentle };
}

export const PLAN_FILE = 'carabuff-plan';
export function planFile(split, { from, to }) {
  return JSON.stringify({ app: 'carabuff', kind: PLAN_FILE, version: 1, from: from || 'A friend', to: to || '', made: new Date().toISOString(), split }, null, 1);
}
export function parsePlanFile(text) {
  let j;
  try { j = JSON.parse(text); } catch { throw new Error('This file is not a Carabuff plan.'); }
  if (j?.app !== 'carabuff' || j.kind !== PLAN_FILE || !j.split?.days || !Array.isArray(j.split.week)) throw new Error('This file is not a Carabuff plan.');
  for (const d of Object.values(j.split.days)) for (const it of d.items || []) if (!BY_ID[it.id]) throw new Error('This plan uses an exercise this app doesn’t have. Update Carabuff first.');
  return j;
}
