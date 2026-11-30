// "Gear that helps" and "Alternatives" for an exercise, shown in every How-to sheet.
// Alternatives use the same safe-swap rules as the workout (same muscle, never into a move it already lists).
import { BY_ID } from '../data/exercises.js';
import { variants } from '../data/ladders.js';
import { gearFor } from '../engine/gear.js';
import { swapOptions } from '../engine/session.js';
import { Icon } from '../icons.jsx';

export default function ExerciseExtras({ id, onPick }) {
  const gear = gearFor(id);
  const v = variants(id);
  const alts = swapOptions(id, { place: 'gym' }).slice(0, 4);
  const homeAlts = swapOptions(id, { place: 'home' }).filter((e) => !alts.includes(e)).slice(0, 2);
  const list = [
    v.easier && { e: BY_ID[v.easier], tag: 'Easier' },
    v.harder && { e: BY_ID[v.harder], tag: 'Harder' },
    ...alts.map((e) => ({ e, tag: e.equipment })),
    ...homeAlts.map((e) => ({ e, tag: 'home' })),
  ].filter((x) => x && x.e).filter((x, i, a) => a.findIndex((y) => y.e.id === x.e.id) === i).slice(0, 6);
  return (
    <div className="extras">
      {gear.length > 0 && <>
        <span className="label">Gear that helps</span>
        <div className="stack tight">{gear.map((g) => (
          <div key={g.name} className="gear-row"><Icon name={g.icon} size={26} /><span className="grow"><b>{g.name}</b><small>{g.why}</small></span></div>
        ))}</div>
      </>}
      {list.length > 0 && <>
        <span className="label">Alternatives</span>
        <div className="alt-grid">{list.map(({ e, tag }) => (
          <button key={e.id} type="button" className="alt" onClick={() => onPick?.(e.id)} disabled={!onPick}><b>{e.name}</b><small>{tag}</small></button>
        ))}</div>
      </>}
    </div>
  );
}
