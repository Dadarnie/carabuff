// F4 adaptive workout engine: plain rules, no AI (gym-app-plan.md §5).
// checkin: { mood: 1-5, energy: 'low'|'okay'|'high', pain: { knee: 'mild'|'sharp', ... } }
// profile: { gentleMode, quietMode }
import { BY_ID, EXERCISES } from '../data/exercises.js';

const FREE_WEIGHTS = ['barbell', 'dumbbell'];

export function adaptWorkout({ day, checkin = {}, profile = {}, place = 'gym', library = EXERCISES }) {
  const byId = library === EXERCISES ? BY_ID : Object.fromEntries(library.map((e) => [e.id, e]));
  const pain = checkin.pain || {};
  const sharp = Object.keys(pain).filter((j) => pain[j] === 'sharp');
  if (sharp.length) {
    return { rest: true, exercises: [], notes: [`Sharp ${sharp.join(', ')} pain: rest today. See a doctor if it persists.`] };
  }

  const sore = Object.keys(pain).filter((j) => pain[j] === 'mild');
  const lowEnergy = checkin.energy === 'low' || (checkin.mood != null && checkin.mood <= 2);
  const notes = [];
  if (lowEnergy) notes.push('Low energy: fewer sets today. Showing up still counts.');

  const fits = (e) => !e.stresses.some((j) => sore.includes(j))
    && (!profile.gentleMode || e.level === 'gentle')
    && e.place.includes(place);

  const used = new Set(day.items.map((i) => i.id)); // never swap into a move the day already has
  const out = [];
  for (const item of day.items) {
    const orig = byId[item.id];
    let pick = orig;
    let reason = null;
    const candidates = () => [...orig.swaps.map((id) => byId[id]), ...library.filter((e) => e.muscle === orig.muscle)]
      .filter((e) => e && e.id !== orig.id && !used.has(e.id) && fits(e));

    if (!fits(orig)) {
      const causes = [
        ...orig.stresses.filter((j) => sore.includes(j)),
        ...(profile.gentleMode && orig.level !== 'gentle' ? ['gentle mode'] : []),
        ...(!orig.place.includes(place) ? [place] : []),
      ];
      pick = candidates()[0] || null;
      reason = causes.join(', ');
      if (!pick) {
        // No safe swap: a mildly sore joint is still trained, just lighter. Anything else is dropped.
        const onlySore = !profile.gentleMode && orig.place.includes(place);
        if (onlySore) {
          out.push(row(orig, Math.max(1, item.sets - 1), null, `Lighter today (${reason})`));
        } else {
          notes.push(`${orig.name} skipped today (${reason}).`);
        }
        continue;
      }
    } else if (profile.quietMode && FREE_WEIGHTS.includes(orig.equipment)) {
      const machine = candidates().find((e) => e.equipment === 'machine');
      if (machine) { pick = machine; reason = 'quiet mode'; }
    }

    used.add(pick.id);
    const sets = lowEnergy ? Math.max(1, Math.round(item.sets * 0.7)) : item.sets;
    const restSec = profile.gentleMode ? Math.round(pick.restSec * 1.5) : pick.restSec;
    out.push(row(pick, sets, pick === orig ? null : orig, reason && pick !== orig ? `${orig.name} swapped for ${pick.name} (${reason})` : null, restSec));
  }

  return { rest: false, exercises: out, notes, optionalExtraSet: checkin.energy === 'high' && !lowEnergy };
}

function row(e, sets, from, why, restSec = e.restSec) {
  return { id: e.id, name: e.name, sets, repRange: e.repRange, restSec, swappedFrom: from ? from.id : null, why };
}
