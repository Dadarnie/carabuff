// Gentle style (F23, set by the screener): chair, wall and band, full body.
export const GENTLE_DAY = { name: 'Gentle full body', items: [
  { id: 'chair_sit_to_stand', sets: 2 }, { id: 'wall_push_up', sets: 2 }, { id: 'band_row', sets: 2 },
  { id: 'band_overhead_press', sets: 2 }, { id: 'heel_raise', sets: 2 }, { id: 'single_leg_stand', sets: 2 },
] };

// Kara's default 4-day split (upper / lower). F2 and F25 add the others.
export const UPPER_LOWER = {
  id: 'upper_lower_4',
  name: 'Upper / lower, 4 days',
  days: {
    upper_a: { name: 'Upper A', items: [
      { id: 'bench_press', sets: 3 }, { id: 'barbell_row', sets: 3 }, { id: 'overhead_press', sets: 3 },
      { id: 'lat_pulldown', sets: 3 }, { id: 'db_curl', sets: 2 },
    ] },
    lower_a: { name: 'Lower A', items: [
      { id: 'back_squat', sets: 3 }, { id: 'romanian_deadlift', sets: 3 }, { id: 'leg_press', sets: 3 },
      { id: 'leg_curl', sets: 3 }, { id: 'heel_raise', sets: 2 },
    ] },
  },
};
