// F20 gear tips: shown on an exercise only when the check-in, the place or repeated grip failure calls for it.
import { BY_ID } from '../data/exercises.js';
import { historyFor } from './session.js';

export const SEE_PRO = 'If pain continues, see a professional.';
const PRESS = new Set(['chest', 'shoulders']);

// pain: check-in pain map. place: 'gym' | 'home'. sessions: the log (for grip failure).
export function gearTip(id, { pain = {}, place = 'gym', sessions = [] } = {}) {
  const ex = BY_ID[id];
  if (!ex) return null;
  if (pain.wrist && PRESS.has(ex.muscle)) return 'Wrist discomfort on presses: try wrist wraps, neutral-grip dumbbells or a machine.';
  if (pain.shoulder && ex.muscle === 'shoulders') return 'Shoulder pain overhead: try a landmine press, or band or cable raises.';
  if (pain.knee && ex.muscle === 'legs') return 'Cold or stiff knees: knee sleeves keep them warm. They don’t fix pain.';
  if ((pain.wrist || pain.hand) && ex.muscle === 'back' && ex.equipment !== 'band') return 'Hand or finger pain when gripping: try straps, or thick or neutral handles.';
  // Grip gives out before the back does: missed reps on a pull 2 sessions in a row.
  if (ex.muscle === 'back' && ['barbell', 'dumbbell', 'bar', 'machine'].includes(ex.equipment)) {
    const h = historyFor(id, sessions).slice(0, 2);
    if (h.length === 2 && h.every((log) => log.sets.some((s) => s.reps < (log.target?.reps ?? 0)))) {
      return 'Grip giving out before your back? Lasso straps help; figure-8 straps for heavy pulls.';
    }
  }
  if (place === 'home' && ex.equipment === 'band') return 'No gym? A set of resistance bands, a chair and a wall cover a full workout.';
  return null;
}

// Tips about pain always end with the "see a professional" line.
export const withPro = (tip) => (tip && /pain|discomfort|stiff/i.test(tip) ? `${tip} ${SEE_PRO}` : tip);
