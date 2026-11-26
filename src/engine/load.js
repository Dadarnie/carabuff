// F25 load types and units. Weights are always stored in kg; the chosen unit is only for showing and typing,
// so switching kg <-> lb never changes history.
export const KG_PER_LB = 0.45359237;

// How each type is logged. `w` = what the weight field means (null = no weight), `r` = what the count means.
export const LOAD_TYPES = {
  barbell: { label: 'Barbell', w: 'total', r: 'reps' },
  dumbbell: { label: 'Dumbbell / kettlebell', w: 'each', r: 'reps' },
  machine: { label: 'Machine / cable', w: 'stack', r: 'reps' },
  bodyweight: { label: 'Bodyweight', w: null, r: 'reps' },
  added: { label: 'Bodyweight + added weight', w: 'added', r: 'reps' },
  assisted: { label: 'Assisted', w: 'assist', r: 'reps' },
  timed: { label: 'Timed hold', w: null, r: 's' },
  distance: { label: 'Distance / carry', w: 'carried', r: 'm' },
};

const BW = ['bodyweight', 'band', 'chair', 'towel', 'table', 'bar', 'dip_bars'];
export function loadType(ex) {
  if (!ex) return 'bodyweight';
  if (ex.load) return ex.load;
  if (ex.unit === 's') return 'timed';
  if (ex.equipment === 'barbell') return 'barbell';
  if (['dumbbell', 'kettlebell'].includes(ex.equipment)) return 'dumbbell';
  if (BW.includes(ex.equipment)) return 'bodyweight';
  return 'machine';
}

export const toUnit = (kg, u) => (u === 'lb' ? kg / KG_PER_LB : kg);
export const fromUnit = (v, u) => (u === 'lb' ? v * KG_PER_LB : v);
const r2 = (n) => Math.round(n * 100) / 100;
// "62.5 kg", "135 lb", "+10 kg", "−20 kg assist", "20 kg each".
export function showWeight(kg, u = 'kg', type = 'barbell') {
  const n = `${r2(toUnit(kg || 0, u))} ${u}`;
  return { added: `+${n}`, assisted: `−${n} assist`, dumbbell: `${n} each` }[type] || n;
}
// Step for the +/- buttons, in the display unit: 2.5 kg or 5 lb by default (1 kg / 2.5 lb for small jumps).
export function stepFor(ex, u = 'kg') {
  const small = (ex?.increment ?? 2.5) < 2.5;
  return u === 'lb' ? (small ? 2.5 : 5) : (small ? 1 : 2.5);
}
// Increment for progression, in kg, following the unit (5 lb = 2.27 kg).
export const incrementKg = (ex, u = 'kg') => fromUnit(stepFor(ex, u), u);

// One number per set for PRs, so every type compares the right way round.
export function setScore(type, s) {
  const w = s.weight || 0;
  if (type === 'assisted') return s.reps * 1000 - w; // more reps, or the same reps with less help
  if (type === 'added') return s.reps * (70 + w);
  if (type === 'distance') return s.reps * (1 + w);
  if (type === 'timed' || type === 'bodyweight') return s.reps;
  return w * s.reps;
}

// Barbell plates per side from the user's own plates (in their unit). Returns e.g. "20 + 5 per side".
export function platesText(totalKg, u = 'kg', available) {
  const bar = u === 'lb' ? 45 : 20;
  const plates = (available?.length ? available : u === 'lb' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25]).slice().sort((a, b) => b - a);
  let side = (toUnit(totalKg, u) - bar) / 2;
  if (side <= 0) return 'Just the bar';
  const out = [];
  for (const p of plates) while (side + 1e-6 >= p) { out.push(p); side -= p; }
  return out.length ? `${out.join(' + ')} per side${side > 0.01 ? ` (+${r2(side)} ${u} short)` : ''}` : 'Just the bar';
}
