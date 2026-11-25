// Starter exercise library (F9 grows this to ~40). Tags drive the F4 swaps:
// muscle = main group, secondary = counts as half a set, stresses = joints it loads,
// level 'gentle' = allowed in gentle mode, place = where it can be done,
// swaps = preferred replacements, tried before any other same-muscle exercise.
const ex = (id, name, muscle, o = {}) => ({
  id, name, muscle,
  secondary: [], stresses: [], level: 'normal', place: ['gym'], equipment: 'machine',
  swaps: [], progression: 'double', repRange: [8, 12], increment: 2.5, restSec: 90,
  ...o,
});

export const EXERCISES = [
  // Legs
  ex('back_squat', 'Back squat', 'legs', { stresses: ['knee', 'back'], equipment: 'barbell', progression: 'linear', repRange: [5, 8], restSec: 150, swaps: ['leg_press', 'glute_bridge'] }),
  ex('leg_press', 'Leg press', 'legs', { stresses: ['knee'], swaps: ['glute_bridge'] }),
  ex('lunge', 'Lunge', 'legs', { stresses: ['knee'], equipment: 'bodyweight', place: ['gym', 'home'], swaps: ['glute_bridge'] }),
  ex('romanian_deadlift', 'Romanian deadlift', 'legs', { secondary: ['back'], stresses: ['back'], equipment: 'barbell', swaps: ['hip_thrust', 'leg_curl'] }),
  ex('hip_thrust', 'Hip thrust', 'legs', { equipment: 'barbell', swaps: ['glute_bridge'] }),
  ex('glute_bridge', 'Glute bridge', 'legs', { equipment: 'bodyweight', place: ['gym', 'home'], repRange: [10, 15], restSec: 60 }),
  ex('leg_curl', 'Leg curl', 'legs', { repRange: [10, 15], restSec: 60 }),
  ex('heel_raise', 'Heel raise', 'legs', { level: 'gentle', equipment: 'bodyweight', place: ['gym', 'home', 'chair'], repRange: [10, 15], restSec: 60 }),
  ex('chair_sit_to_stand', 'Chair sit-to-stand', 'legs', { level: 'gentle', equipment: 'chair', place: ['gym', 'home', 'chair'], repRange: [8, 12] }),

  // Back
  ex('deadlift', 'Deadlift', 'back', { secondary: ['legs'], stresses: ['back'], equipment: 'barbell', progression: 'linear', repRange: [3, 5], restSec: 180, swaps: ['hip_thrust'] }),
  ex('barbell_row', 'Bent-over row', 'back', { secondary: ['arms'], stresses: ['back'], equipment: 'barbell', swaps: ['chest_supported_row', 'seated_cable_row'] }),
  ex('chest_supported_row', 'Chest-supported row', 'back', { secondary: ['arms'], equipment: 'dumbbell' }),
  ex('lat_pulldown', 'Lat pulldown', 'back', { secondary: ['arms'] }),
  ex('seated_cable_row', 'Seated cable row', 'back', { secondary: ['arms'] }),
  ex('band_row', 'Band row', 'back', { level: 'gentle', equipment: 'band', place: ['gym', 'home', 'chair'], repRange: [10, 15] }),

  // Chest
  ex('bench_press', 'Bench press', 'chest', { secondary: ['shoulders', 'arms'], stresses: ['shoulder', 'wrist'], equipment: 'barbell', progression: 'linear', repRange: [5, 8], restSec: 150, swaps: ['chest_press_machine', 'db_bench_neutral'] }),
  ex('db_bench_neutral', 'Neutral-grip dumbbell press', 'chest', { secondary: ['arms'], equipment: 'dumbbell' }),
  ex('chest_press_machine', 'Chest press machine', 'chest', { secondary: ['arms'] }),
  ex('push_up', 'Push-up', 'chest', { secondary: ['arms'], stresses: ['wrist'], equipment: 'bodyweight', place: ['gym', 'home'], swaps: ['db_bench_neutral'] }),
  ex('dips', 'Dips', 'chest', { secondary: ['arms'], stresses: ['shoulder', 'wrist'], equipment: 'bodyweight', swaps: ['chest_press_machine'] }),
  ex('wall_push_up', 'Wall push-up', 'chest', { level: 'gentle', equipment: 'bodyweight', place: ['gym', 'home', 'chair'], repRange: [10, 15] }),

  // Shoulders
  ex('overhead_press', 'Overhead press', 'shoulders', { secondary: ['arms'], stresses: ['shoulder', 'back'], equipment: 'barbell', progression: 'linear', repRange: [5, 8], restSec: 120, swaps: ['landmine_press', 'lateral_raise'] }),
  ex('landmine_press', 'Landmine press', 'shoulders', { equipment: 'barbell' }),
  ex('lateral_raise', 'Lateral raise (light)', 'shoulders', { equipment: 'dumbbell', place: ['gym', 'home'], repRange: [12, 15], restSec: 60, increment: 1 }),
  ex('band_overhead_press', 'Seated band press', 'shoulders', { level: 'gentle', equipment: 'band', place: ['gym', 'home', 'chair'], repRange: [10, 15] }),

  // Arms
  ex('db_curl', 'Dumbbell curl', 'arms', { equipment: 'dumbbell', place: ['gym', 'home'], repRange: [10, 15], restSec: 60, increment: 1 }),
  ex('triceps_pushdown', 'Triceps pushdown', 'arms', { repRange: [10, 15], restSec: 60 }),
];

export const BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
