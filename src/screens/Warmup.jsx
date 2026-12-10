// F5 warm-up, about 5 min, skippable. Easy movement, mobility for today's muscles, drills for sore joints.
import { useEffect, useState } from 'react';
import { fx } from '../feedback.js';
import { Btn, TopBar, Check, Sheet } from '../ui.jsx';
import Demo, { MiniDemo } from './Demo.jsx';
import { BY_ID } from '../data/exercises.js';

const MOBILITY = {
  legs: ['Leg swings', 'Hip circles'], back: ['Cat-cow', 'Arm swings'], chest: ['Arm circles', 'Wall chest opener'],
  shoulders: ['Shoulder rolls', 'Arm circles'], arms: ['Wrist and elbow circles'], core: ['Hip circles'],
};
const DRILLS = {
  knee: ['Knee circles', 'Bodyweight half squats'], back: ['Pelvic tilts', 'Cat-cow'], shoulder: ['Wall slides', 'Shoulder rolls'],
  wrist: ['Wrist circles', 'Fist-to-palm flips'], neck: ['Slow neck nods', 'Chin tucks'],
};

// Warm-up move name → demo pose in src/data/demos.js.
export const WARM_DEMO = {
  'Easy movement': 'wu_march', 'Walk or march in place': 'wu_march', 'Arm circles': 'wu_arm_circles', 'Arm swings': 'wu_arm_swings',
  'Shoulder rolls': 'wu_shoulder_rolls', 'Wall chest opener': 'wu_chest_opener', 'Cat-cow': 'wu_cat_cow', 'Leg swings': 'wu_leg_swings',
  'Hip circles': 'wu_hip_circles', 'Wrist and elbow circles': 'wu_wrists', 'Wrist circles': 'wu_wrists', 'Fist-to-palm flips': 'wu_wrists',
  'Knee circles': 'wu_knee_circles', 'Bodyweight half squats': 'wu_half_squat', 'Pelvic tilts': 'wu_pelvic_tilt', 'Wall slides': 'wu_wall_slides',
  'Slow neck nods': 'wu_neck', 'Chin tucks': 'wu_neck',
};

// Seconds for a move, from its meta text ("30 s", "2–3 min", "5 min").
export const secsOf = (meta) => { const m = /(\d+)\s*min/.exec(meta); if (m) return +m[1] * 60; const s = /(\d+)\s*s/.exec(meta); return s ? +s[1] : 30; };
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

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
  const [show, setShow] = useState(null);
  const [run, setRun] = useState(null); // { i, left, paused }
  const [confirmSkip, setConfirmSkip] = useState(false);
  const mark = (i, on) => setDone((d) => { const n = { ...d }; if (on) n[i] = true; else delete n[i]; return n; });
  useEffect(() => {
    if (!run || run.paused) return undefined;
    const id = setTimeout(() => {
      if (run.left <= 1) {
        fx('done'); mark(run.i, true);
        const next = list.findIndex((_, k) => k > run.i && !done[k]);
        setRun(next >= 0 ? { i: next, left: secsOf(list[next].meta), paused: true } : null);
      } else setRun({ ...run, left: run.left - 1 });
    }, 1000);
    return () => clearTimeout(id);
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggleTimer = (i) => setRun((r) => (r?.i === i ? { ...r, paused: !r.paused } : { i, left: secsOf(list[i].meta), paused: false }));
  const sore = Object.keys(active.checkin?.pain || {});
  return (
    <main className="screen">
      <TopBar onBack={onBack} title={`${active.title} · warm-up`} right={<span className="chip">{Object.keys(done).length}/{list.length}</span>} />
      <h1>5 minutes.<br />Then we lift.</h1>
      {sore.length > 0 && <p className="sub">{sore.join(', ')} sore today, so extra drills are added.</p>}
      <div className="stack tight">
        {list.map((s, i) => (
          <div key={i} className={'warm-row' + (done[i] ? ' on' : '')}>
            <button type="button" className="warm-demo" aria-label={`Show ${s.name}`} onClick={() => setShow(s.name)}><MiniDemo id={WARM_DEMO[s.name]} size={52} /></button>
            <button type="button" className={'warm-timer' + (run?.i === i && !run.paused ? ' on' : '')} aria-label={run?.i === i && !run.paused ? 'Pause timer' : `Start ${clock(run?.i === i ? run.left : secsOf(s.meta))} timer`} onClick={() => { fx('tap'); toggleTimer(i); }}>
              {run?.i === i ? clock(run.left) : clock(secsOf(s.meta))}<small>{run?.i === i && !run.paused ? 'Pause' : 'Start'}</small>
            </button>
            <button type="button" aria-pressed={!!done[i]} className="warm-tick" onClick={() => mark(i, !done[i])}>
              <span className="grow"><b>{s.name}</b><small>{s.meta}</small></span>
              {s.tag && <span className="chip">{s.tag}</span>}
              <span className="box">{done[i] && <Check />}</span>
            </button>
          </div>
        ))}
      </div>
      {show && <Sheet title={show} onClose={() => setShow(null)}><Demo id={WARM_DEMO[show]} /></Sheet>}
      {confirmSkip && <Sheet title="Skip the warm-up?" onClose={() => setConfirmSkip(false)}>
        <p className="muted">Cold muscles and joints get hurt more easily. Even 2 minutes helps.</p>
        <div className="row2">
          <Btn kind="soft" onClick={() => onStart(false)}>Skip anyway</Btn>
          <Btn onClick={() => setConfirmSkip(false)}>Keep going</Btn>
        </div>
      </Sheet>}
      <div className="bottom row2">
        <Btn kind="soft" onClick={() => (Object.keys(done).length === list.length ? onStart(true) : setConfirmSkip(true))}>Skip warm-up</Btn>
        <Btn onClick={() => onStart(true)}>Start workout</Btn>
      </div>
    </main>
  );
}
