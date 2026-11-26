// F25 split helpers: weekly sets per muscle for a split, and what changes when switching splits.
// split: { name, mode: 'week' | 'rotation', days: { key: { name, type, items: [{ id, sets }] } }, week: [key|null] x7, order?: [keys] }
export const MUSCLES = ['legs', 'back', 'chest', 'shoulders', 'arms', 'core'];

// Which day keys run in one week: fixed weeks use the schedule; rotations walk the cycle over the training days.
export function weekDays(split) {
  const slots = split.week.filter(Boolean);
  if (split.mode !== 'rotation') return slots;
  const cycle = (split.order || Object.keys(split.days)).filter((k) => split.days[k] && split.days[k].type !== 'rest');
  return cycle.length ? slots.map((_, i) => cycle[i % cycle.length]) : [];
}

// Working sets per muscle in a typical week. Secondary muscles count half (same rule as the coach).
export function planVolume(split, byId) {
  const v = Object.fromEntries(MUSCLES.map((m) => [m, 0]));
  for (const k of weekDays(split)) for (const it of split.days[k]?.items || []) {
    const e = byId[it.id];
    if (!e) continue;
    v[e.muscle] = (v[e.muscle] || 0) + it.sets;
    for (const m of e.secondary) v[m] = (v[m] || 0) + it.sets / 2;
  }
  return v;
}

// Kara's preview before switching: "Chest 10 → 12" for muscles that change, and exercises that are new.
export function switchPreview(from, to, byId) {
  const a = from ? planVolume(from, byId) : {}, b = planVolume(to, byId);
  const changes = MUSCLES.filter((m) => Math.round(a[m] || 0) !== Math.round(b[m] || 0))
    .map((m) => `${m[0].toUpperCase() + m.slice(1)} ${Math.round(a[m] || 0)} → ${Math.round(b[m] || 0)}`);
  const had = new Set(from ? Object.values(from.days).flatMap((d) => d.items.map((i) => i.id)) : []);
  const fresh = [...new Set(Object.values(to.days).flatMap((d) => d.items.map((i) => i.id)))].filter((id) => !had.has(id)).map((id) => byId[id]?.name).filter(Boolean);
  return { changes, fresh };
}

// The active plan made from a split. Rotations keep a cycle of day keys; the week marks training days.
export function planFromSplit(split, date) {
  const order = (split.order || Object.keys(split.days)).filter((k) => split.days[k]);
  const days = Object.fromEntries(order.map((k) => [k, split.days[k]]));
  const base = { style: 'custom', name: split.name, splitId: split.id, days, startedAt: date };
  if (split.mode === 'rotation') {
    const cycle = order.filter((k) => days[k].type !== 'rest');
    return { ...base, week: split.week.map((k) => (k ? cycle[0] : null)), cycle, cycleDone: 0 };
  }
  return { ...base, week: split.week.map((k) => (k && days[k] && days[k].type !== 'rest' ? k : null)) };
}
