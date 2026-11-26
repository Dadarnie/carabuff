// F26 cardio and walking log. Entries: { date, activity, minutes, km?, effort: 'easy'|'moderate'|'hard', rpe?, note? }.
// Distance is stored in km and shown in km or mi; switching never changes stored data.
// [id, label, icon name in src/icons.jsx]
export const ACTIVITIES = [['walk', 'Walk', 'walk'], ['run', 'Run', 'run'], ['bike', 'Bike', 'bike'], ['swim', 'Swim', 'swim'], ['row', 'Row', 'row'],
  ['rope', 'Jump rope', 'rope'], ['hike', 'Hike', 'hike'], ['sports', 'Sports', 'ball'], ['other', 'Other', 'star']];
export const KM_PER_MI = 1.609344;
export const WHO = [150, 300]; // minutes of moderate activity a week (WHO); hard minutes count double

// Favorites first: most-logged activities, then the rest in the usual order.
export function activityOrder(cardio = []) {
  const n = {};
  for (const c of cardio) n[c.activity] = (n[c.activity] || 0) + 1;
  return [...ACTIVITIES].sort((a, b) => (n[b[0]] || 0) - (n[a[0]] || 0));
}

export const toDist = (km, u) => (u === 'mi' ? km / KM_PER_MI : km);
export const fromDist = (v, u) => (u === 'mi' ? v * KM_PER_MI : v);

// Pace as "6:05 /km" (or /mi), from minutes and distance.
export function pace(minutes, km, u = 'km') {
  const d = toDist(km || 0, u);
  if (!minutes || !d) return null;
  const per = minutes / d;
  const m = Math.floor(per), s = Math.round((per - m) * 60);
  return `${s === 60 ? m + 1 : m}:${String(s === 60 ? 0 : s).padStart(2, '0')} /${u}`;
}

// Moderate-equivalent minutes this week (Monday..Sunday from `weekStart`).
export function weeklyAerobic(cardio = [], weekStart, weekEnd) {
  return cardio.filter((c) => c.date >= weekStart && c.date <= weekEnd)
    .reduce((t, c) => t + c.minutes * (c.effort === 'hard' || (c.rpe || 0) >= 8 ? 2 : c.effort === 'easy' && c.activity !== 'walk' ? 0.5 : 1), 0);
}
