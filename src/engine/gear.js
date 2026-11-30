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

// Gear that helps on an exercise, always available in its "How to" (F20 extended): what it is and when it helps.
// Kinds: grip (straps, chalk), cuff (ankle cuff), wrist (wraps, handles), knee (sleeves), belt, assist, load, home.
// Whole words of the id only ("machine" must not match "chin").
const W = (...words) => new RegExp('(^|_)(' + words.join('|') + ')(_|$)');
const PULL = W('row', 'pulldown', 'deadlift', 'rdl', 'pull_up', 'chin', 'hang', 'shrug', 'carry');
const SQUAT = W('squat', 'leg_press', 'lunge', 'split', 'pistol', 'step');
const PRESSES = W('bench', 'press', 'dip', 'dips', 'push_up');
export function gearFor(id) {
  const ex = BY_ID[id];
  if (!ex) return [];
  const out = [];
  const heavy = ['barbell', 'machine', 'dumbbell'].includes(ex.equipment);
  if (PULL.test(id) && heavy) out.push({ icon: 'dumbbell', name: 'Lifting straps', why: 'Lasso straps (or figure-8 for very heavy pulls) when your grip gives out before your back.' });
  if ((PULL.test(id) || W('pull_up', 'hang', 'muscle_up').test(id)) && ex.equipment !== 'band') out.push({ icon: 'thumb', name: 'Chalk', why: 'A dry grip on the bar, so sweaty hands don’t end the set early.' });
  if (W('pull_up', 'chin', 'muscle_up').test(id) && !/assisted|negative/.test(id) || /band_assisted_pull_up|negative_pull_up/.test(id)) out.push({ icon: 'plus', name: 'Resistance band', why: 'Loop it on the bar under a knee or foot for assisted reps until you can do full ones.' });
  if (W('dips', 'pull_up', 'chin', 'chest_to_bar').test(id) && !/assisted|negative|bench/.test(id)) out.push({ icon: 'chest', name: 'Dip belt', why: 'Hang a plate from it to keep progressing once bodyweight reps get easy.' });
  if (ex.muscle === 'legs' && W('hip_thrust', 'thrust', 'bridge', 'curl', 'kick', 'abduct').test(id)) out.push({ icon: 'lamp', name: 'Ankle cuff strap', why: 'Clips to a cable for kickbacks, leg curls and side leg raises: great glute and hamstring alternatives.' });
  if (SQUAT.test(id)) out.push({ icon: 'bandage', name: 'Knee sleeves', why: 'Keep knees warm and feeling steady on squats. They support, they don’t fix pain.' });
  if (/^(back_squat|deadlift|romanian_deadlift|barbell_row|leg_press)$/.test(id)) out.push({ icon: 'badge', name: 'Lifting belt', why: 'Brace against it on heavy sets (about 80% and up). Not needed for warm-ups.' });
  if (/^(back_squat|front_squat|split_squat|bulgarian_split_squat|lunge)$/.test(id)) out.push({ icon: 'units', name: 'Flat or lifting shoes', why: 'A firm, flat sole keeps you stable; lifting shoes help if your ankles are stiff.' });
  if (PRESSES.test(id) && ex.muscle !== 'legs') out.push({ icon: 'hammer', name: 'Wrist wraps', why: 'Keep wrists stacked on heavy presses and dips.' });
  if (W('push_up').test(id)) out.push({ icon: 'dumbbell', name: 'Push-up handles', why: 'Neutral handles (or dumbbells) spare the wrists and let you go a little deeper.' });
  if (ex.muscle === 'arms' && W('curl', 'triceps', 'pushdown').test(id)) out.push({ icon: 'dumbbell', name: 'EZ bar or rope', why: 'An angled grip is kinder to wrists and elbows than a straight bar.' });
  if (ex.equipment === 'band') out.push({ icon: 'home', name: 'Door anchor', why: 'Turns any door into a cable station for rows, presses and pulldowns at home.' });
  if (ex.muscle === 'core' || W('plank', 'bridge', 'bug').test(id)) out.push({ icon: 'chair', name: 'Exercise mat', why: 'Softer under your back, elbows and knees on floor work.' });
  return out.slice(0, 4);
}
