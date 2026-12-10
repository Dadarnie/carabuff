// Onboarding step 2: the user picks their own training days. These tips explain overlap and fatigue
// in plain words. They never block; they only help pick a better week.
const WORKS = {
  full_a: ['legs', 'chest', 'back', 'shoulders'], full_b: ['legs', 'chest', 'back', 'shoulders'],
  upper_a: ['chest', 'back', 'shoulders', 'arms'], upper_b: ['chest', 'back', 'shoulders', 'arms'],
  lower_a: ['legs'], lower_b: ['legs'], legs: ['legs'],
  push: ['chest', 'shoulders', 'arms'], pull: ['back', 'arms'],
  home: ['legs', 'chest', 'back'], cali: ['legs', 'chest', 'back'], gentle: ['legs', 'chest', 'back'],
};
export const worksOf = (key) => WORKS[key] || [];

// slots: weekday indexes (0 = Monday), keys: the day keys in the same order.
export function weekTips(slots, keys, works = worksOf) {
  const tips = [];
  const on = new Set(slots);
  const at = (i) => (on.has(i) ? keys[slots.indexOf(i)] : null);
  let run = 0, longest = 0;
  for (let i = 0; i < 14; i++) { run = on.has(i % 7) ? run + 1 : 0; longest = Math.max(longest, Math.min(run, 7)); }
  if (longest >= 4) tips.push({ kind: 'warn', text: `${longest} training days in a row. Fatigue builds up: put a rest day in the middle.` });
  else if (longest === 3) tips.push({ kind: 'info', text: '3 days in a row is fine. Rest well after the third.' });
  for (let i = 0; i < 7; i++) {
    const a = at(i), b = at((i + 1) % 7);
    if (!a || !b) continue;
    const both = works(a).filter((m) => works(b).includes(m));
    if (both.length) tips.push({ kind: 'warn', text: `${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]} and ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][(i + 1) % 7]} both train ${both.join(', ')}. Muscles need about 48 hours to recover.` });
  }
  if (!tips.some((t) => t.kind === 'warn')) tips.push({ kind: 'good', text: 'Nice spacing: every muscle gets time to recover.' });
  return tips.slice(0, 3);
}
