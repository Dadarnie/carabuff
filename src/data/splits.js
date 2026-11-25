// F2 splits. Kara picks one from days per week; the user can change it later (F25).
// Each day: { name, title, items: [{ id, sets }] }. Home, calisthenics and gentle days come from ladders.js / GENTLE_DAY.

// Gentle style (F23, set by the screener): chair, wall and band, full body. One set each keeps "Today's movement" short (F11).
export const GENTLE_DAY = { name: 'Gentle full body', items: [
  { id: 'chair_sit_to_stand', sets: 1 }, { id: 'wall_push_up', sets: 1 }, { id: 'band_row', sets: 1 },
  { id: 'band_overhead_press', sets: 1 }, { id: 'heel_raise', sets: 1 }, { id: 'single_leg_stand', sets: 1 },
] };

const d = (name, title, items) => ({ name, title, items: items.map(([id, sets]) => ({ id, sets })) });

export const DAYS = {
  full_a: d('Full body A', 'Full body', [['back_squat', 3], ['bench_press', 3], ['barbell_row', 3], ['overhead_press', 3], ['romanian_deadlift', 2], ['db_curl', 2]]),
  full_b: d('Full body B', 'Full body', [['leg_press', 3], ['db_bench_neutral', 3], ['lat_pulldown', 3], ['lateral_raise', 3], ['hip_thrust', 3], ['triceps_pushdown', 2]]),
  upper_a: d('Upper A', 'Upper day', [['bench_press', 4], ['barbell_row', 3], ['overhead_press', 3], ['lat_pulldown', 3], ['db_curl', 2]]),
  upper_b: d('Upper B', 'Upper day', [['db_bench_neutral', 3], ['seated_cable_row', 3], ['landmine_press', 3], ['chest_press_machine', 3], ['lateral_raise', 3], ['triceps_pushdown', 2]]),
  lower_a: d('Lower A', 'Leg day', [['back_squat', 3], ['romanian_deadlift', 3], ['leg_press', 2], ['leg_curl', 2], ['heel_raise', 2]]),
  lower_b: d('Lower B', 'Leg day', [['deadlift', 3], ['leg_press', 2], ['hip_thrust', 3], ['lunge', 2], ['single_leg_heel_raise', 2]]),
  push: d('Push', 'Push day', [['bench_press', 4], ['overhead_press', 3], ['db_bench_neutral', 3], ['lateral_raise', 3], ['triceps_pushdown', 3]]),
  pull: d('Pull', 'Pull day', [['barbell_row', 3], ['lat_pulldown', 3], ['seated_cable_row', 3], ['chest_supported_row', 2], ['db_curl', 2]]),
  legs: d('Legs', 'Leg day', [['back_squat', 3], ['romanian_deadlift', 2], ['leg_press', 2], ['leg_curl', 2], ['heel_raise', 2]]),
};

// Days per week → weekday slots (0 = Monday) and the day keys in order.
export const SPLITS = {
  2: { name: 'Full body, 2 days', slots: [0, 3], days: ['full_a', 'full_b'] },
  3: { name: 'Full body, 3 days', slots: [0, 2, 4], days: ['full_a', 'full_b', 'full_a'] },
  4: { name: 'Upper / lower, 4 days', slots: [0, 1, 3, 4], days: ['upper_a', 'lower_a', 'upper_b', 'lower_b'] },
  5: { name: 'Push / pull / legs + upper / lower', slots: [0, 1, 2, 4, 5], days: ['push', 'pull', 'legs', 'upper_a', 'lower_b'] },
  6: { name: 'Push / pull / legs, 6 days', slots: [0, 1, 2, 3, 4, 5], days: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] },
};

// Kept for the step 1 demo and tests.
export const UPPER_LOWER = { id: 'upper_lower_4', name: SPLITS[4].name, days: { upper_a: DAYS.upper_a, lower_a: DAYS.lower_a } };
