// F5 warm-up, about 5 min, skippable. Easy movement, mobility for today's muscles, drills for sore joints.
import { useState } from 'react';
import { Btn, TopBar, Check } from '../ui.jsx';
import { BY_ID } from '../data/exercises.js';

const MOBILITY = {
  legs: ['Leg swings', 'Hip circles'], back: ['Cat-cow', 'Arm swings'], chest: ['Arm circles', 'Wall chest opener'],
  shoulders: ['Shoulder rolls', 'Arm circles'], arms: ['Wrist and elbow circles'], core: ['Hip circles'],
};
const DRILLS = {
  knee: ['Knee circles', 'Bodyweight half squats'], back: ['Pelvic tilts', 'Cat-cow'], shoulder: ['Wall slides', 'Shoulder rolls'],
  wrist: ['Wrist circles', 'Fist-to-palm flips'], neck: ['Slow neck nods', 'Chin tucks'],
};

export function warmupItems(items, checkin, gentle) {
  if (gentle) return [{ name: 'Walk or march in place', meta: '5 min', tag: null }];
  const muscles = [...new Set(items.map((i) => BY_ID[i.id].muscle))];
  const list = [{ name: 'Easy movement', meta: '2–3 min, walk or bike', tag: null }];
  const seen = new Set();
  for (const m of muscles) for (const n of MOBILITY[m] || []) if (!seen.has(n)) { seen.add(n); list.push({ name: n, meta: '30 s', tag: null }); }
  for (const [j, level] of Object.entries(checkin?.pain || {})) if (level === 'mild') for (const n of DRILLS[j] || []) list.push({ name: n, meta: '30 s, gentle', tag: j });
  return list;
}

export default function Warmup({ active, gentle, onBack, onStart }) {
  const list = warmupItems(active.items, active.checkin, gentle);
  const [done, setDone] = useState({});
  const sore = Object.keys(active.checkin?.pain || {});
  return (
    <main className="screen">
      <TopBar onBack={onBack} title={`${active.title} · warm-up`} right={<span className="chip">{Object.keys(done).length}/{list.length}</span>} />
      <h1>5 minutes.<br />Then we lift.</h1>
      {sore.length > 0 && <p className="sub">{sore.join(', ')} sore today, so extra drills are added.</p>}
      <div className="stack tight">
        {list.map((s, i) => (
          <button key={i} type="button" aria-pressed={!!done[i]} className={'warm-row' + (done[i] ? ' on' : '')} onClick={() => setDone((d) => { const n = { ...d }; if (n[i]) delete n[i]; else n[i] = true; return n; })}>
            <span className="box">{done[i] && <Check />}</span>
            <span className="grow"><b>{s.name}</b><small>{s.meta}</small></span>
            {s.tag && <span className="chip">{s.tag}</span>}
          </button>
        ))}
      </div>
      <small className="muted">No long static holds before heavy sets. Ramp-up sets come before your first heavy lift.</small>
      <div className="bottom row2">
        <Btn kind="soft" onClick={() => onStart(false)}>Skip warm-up</Btn>
        <Btn onClick={() => onStart(true)}>Start workout</Btn>
      </div>
    </main>
  );
}
