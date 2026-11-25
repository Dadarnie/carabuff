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
