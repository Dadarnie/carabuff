// F5 session: one exercise at a time, sets pre-filled, ✓ to log, + and − to adjust. No typing needed.
import { fx, toast } from '../feedback.js';
import { useEffect, useState } from 'react';
import { Btn, Sheet, Check, Chevron } from '../ui.jsx';
import { BY_ID } from '../data/exercises.js';
import { variants } from '../data/ladders.js';
import { isPR, swapOptions } from '../engine/session.js';
import { gearTip, withPro } from '../engine/gear.js';
import { loadType, LOAD_TYPES, toUnit, fromUnit, stepFor, platesText } from '../engine/load.js';
import Demo, { MiniDemo } from './Demo.jsx';
import ExerciseExtras from './ExerciseExtras.jsx';
import ExerciseDetail from './ExerciseDetail.jsx';
import { liveTotals, previousSets } from '../engine/lifts.js';

const BW = ['bodyweight', 'band', 'chair', 'towel', 'table', 'bar', 'dip_bars'];

export default function Session({ active, sessions, profile, update, onFinish, onSwap, onUnit }) {
  const [rest, setRest] = useState(null); // { left, total }
  const [sheet, setSheet] = useState(null); // 'how' | 'swap'
  const [elapsed, setElapsed] = useState(0);
  const [detail, setDetail] = useState(false);
  const item = active.items[active.index];
  const ex = BY_ID[item.id];
  // F25: load type decides what the numbers mean; weights are stored in kg and shown in the user's unit.
  const type = loadType(ex);
  const lt = LOAD_TYPES[type];
  const u = profile.exUnits?.[item.id] || profile.units || 'kg';
  const unit = lt.r === 's' ? 's' : lt.r === 'm' ? ' m' : '';
  const showWeight = lt.w ? !(type === 'machine' && BW.includes(ex.equipment) && item.sets.every((s) => !s.weight)) : item.sets.some((s) => s.weight);
  const step = stepFor(ex, u);
  const shown = (kg) => Math.round(toUnit(kg || 0, u) * 100) / 100;
  const bump = (kg, d) => Math.max(0, fromUnit(Math.round((shown(kg) + d * step) / step) * step, u));
  const wLabel = { added: '+', assisted: '−' }[type] || '';

  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - Date.parse(active.startedAt)) / 1000)), 1000);
    return () => clearInterval(t);
  }, [active.startedAt]);
  useEffect(() => {
    if (!rest) return undefined;
    if (rest.left <= 0) { setRest(null); fx('timer'); toast('Rest done. Next set!', 'info'); return undefined; }
    if (rest.paused) return undefined;
    const t = setTimeout(() => setRest((r) => r && { ...r, left: r.left - 1 }), 1000);
    return () => clearTimeout(t);
  }, [rest]);

  const editSet = (kind, i, patch) => update((a) => {
    const items = a.items.map((it, k) => (k !== a.index ? it : { ...it, [kind]: it[kind].map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
    return { ...a, items };
  });
  const tick = (kind, i) => {
    const s = item[kind][i];
    editSet(kind, i, { done: !s.done });
    if (!s.done) fx('done');
    if (!s.done && kind === 'sets') setRest({ left: item.restSec, total: item.restSec });
  };
  const addSet = () => update((a) => ({ ...a, items: a.items.map((it, k) => (k !== a.index ? it : { ...it, sets: [...it.sets, { ...it.sets[it.sets.length - 1], done: false }] })) }));
  const removeSet = () => update((a) => ({ ...a, items: a.items.map((it, k) => (k !== a.index || it.sets.length < 2 ? it : { ...it, sets: it.sets.slice(0, -1) })) }));
  const [anim, setAnim] = useState('slide');
  const go = (d) => { setAnim(d > 0 ? 'slide' : 'slide-back'); go2(d); };
  const go2 = (d) => update((a) => ({ ...a, index: Math.min(a.items.length - 1, Math.max(0, a.index + d)) }));
  const pr = item.sets.some((s) => s.done && isPR(item.id, s, sessions));
  const next = active.items[active.index + 1];
  const mm = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
  const opts = swapOptions(item.id, { sore: Object.keys(active.checkin?.pain || {}), gentleMode: profile.gentleMode, place: active.place, exclude: active.items.map((i) => i.id) }).slice(0, 3);
  const v = variants(item.id);
  const live = liveTotals(active.items);
  const prev = previousSets(sessions, item.id);
  const k = u === 'lb' ? 2.20462 : 1;
  const tip = withPro(gearTip(item.id, { pain: active.checkin?.pain, place: active.place, sessions }));

  const row = (kind, s, i) => (
    <div key={kind + i} className={'set-row' + (s.done ? ' done' : '') + (kind === 'ramp' ? ' ramp' : '')}>
      <span className="set-col"><span className="set-n">{kind === 'ramp' ? 'W' : i + 1}</span>
      {kind === 'sets' && <small className="prev" title="Last time">{prev[i] ? (prev[i].weight ? `${Math.round(prev[i].weight * k * 10) / 10}×${prev[i].reps}` : `${prev[i].reps}${unit}`) : '–'}</small>}</span>
      {showWeight && <span className="stepper">
        <button type="button" aria-label={type === 'assisted' ? 'Less assistance' : 'Less weight'} onClick={() => editSet(kind, i, { weight: bump(s.weight, -1) })}>−</button>
        <b>{wLabel}{Math.round(shown(s.weight) * 10) / 10}<small> {u}{type === 'dumbbell' ? ' ea' : ''}</small></b>
        <button type="button" aria-label={type === 'assisted' ? 'More assistance' : 'More weight'} onClick={() => editSet(kind, i, { weight: bump(s.weight, 1) })}>+</button>
      </span>}
      <span className="stepper">
        <button type="button" aria-label="Fewer reps" onClick={() => editSet(kind, i, { reps: Math.max(0, s.reps - (unit ? 5 : 1)) })}>−</button>
        <b>{showWeight ? '× ' : ''}{s.reps}{unit}</b>
        <button type="button" aria-label="More reps" onClick={() => editSet(kind, i, { reps: s.reps + (unit ? 5 : 1) })}>+</button>
      </span>
      {profile.advanced && kind === 'sets' && <span className="rpe">
        <button type="button" aria-label="Effort (RPE), tap to change" onClick={() => editSet(kind, i, { rpe: s.rpe >= 10 ? undefined : (s.rpe || 6) + 1 })}>{s.rpe ? `RPE ${s.rpe}` : 'RPE'}</button>
      </span>}
      <button type="button" className="tick-btn" aria-pressed={s.done} aria-label={`Set ${i + 1} done`} onClick={() => tick(kind, i)}><Check size={22} /></button>
    </div>
  );

  return (
    <main className="screen">
      <div className="row-sb">
        <div><b>{active.title}</b><br /><small className="muted">Exercise {active.index + 1} of {active.items.length}</small></div>
        <Btn kind="small" onClick={onFinish}>Finish</Btn>
      </div>
      <div className="live-bar" aria-label="Workout so far">
        <span><small>Time</small><b className="volt">{mm}</b></span>
        <span><small>Volume</small><b>{Math.round(live.volume * k).toLocaleString()} {u}</b></span>
        <span><small>Sets</small><b>{live.sets}</b></span>
      </div>

      {/* The exercise block animates in: a slide for next/back, a flip when you swap to another variation. */}
      <div key={item.id + '-' + active.index} className={'ex-swap ' + anim}>
      <div className="row-c ex-head">
        <button type="button" className="ex-demo" aria-label={`Show how to do ${ex.name}`} onClick={() => setSheet('how')}><MiniDemo id={item.id} size={76} /></button>
        <button type="button" className="ex-name grow" onClick={() => setDetail(true)}>{ex.name} <span className="chip">Progress</span></button>
        <button type="button" className="round" aria-label="Swap exercise" onClick={() => setSheet('swap')}>⋯</button>
      </div>
      {item.why && <small className="why">{item.why}</small>}
      {active.index === 0 && active.extraSet && <small className="why">+1 set optional today</small>}
      {active.index === 0 && active.notes?.map((n) => <small key={n} className="muted">{n}</small>)}
      <div className="card white tight">
        <small className="muted">{item.last ? `Last: ${item.last}` : 'First time'}</small>
        <small className="coach">{item.coachWhy}</small>
      </div>
      {tip && <div className="tip"><b>Gear tip</b> {tip}</div>}
      </div>

      {item.ramp.length > 0 && <><span className="label">Warm-up sets (not counted)</span>{item.ramp.map((s, i) => row('ramp', s, i))}</>}
      <div className="row-sb">
        <span className="label">Working sets · {ex.repRange[0]}–{ex.repRange[1]}{unit || ' reps'} · {lt.label}</span>
        {(lt.w || showWeight) && <button type="button" className="chip" aria-label="Switch kg or lb for this exercise" onClick={() => onUnit?.(item.id, u === 'kg' ? 'lb' : 'kg')}>{u}</button>}
      </div>
      {type === 'barbell' && item.sets[0]?.weight > 0 && <small className="muted">Plates: {platesText(item.sets[0].weight, u, profile.plates?.[u])}</small>}
      {item.sets.map((s, i) => row('sets', s, i))}
      <div className="row-c">
        <button type="button" className="link" onClick={addSet}>+ Add set</button>
        {item.sets.length > 1 && <button type="button" className="link" onClick={removeSet}>− Remove last set</button>}
        {!showWeight && !lt.w && <button type="button" className="link" onClick={() => editSet('sets', 0, { weight: fromUnit(step, u) })}>+ Add weight</button>}
      </div>
      {pr && <div className="pr-card" role="status"><b>New PR</b> Beat your best.</div>}

      <div className="bottom row2">
        <Btn kind="soft" disabled={active.index === 0} onClick={() => go(-1)}><Chevron /> Back</Btn>
        {next ? <Btn onClick={() => go(1)}>Next: {BY_ID[next.id].name}</Btn> : <Btn onClick={onFinish}>Finish workout</Btn>}
      </div>

      {rest && (
        <div className="rest-bar" role="timer" aria-live="polite">
          <span className="rest-progress"><i style={{ width: `${100 * (1 - rest.left / rest.total)}%` }} /></span>
          
          <b className="rest-time">{Math.floor(rest.left / 60)}:{String(rest.left % 60).padStart(2, '0')}</b>
          <div className="row2">
            <Btn kind="soft" onClick={() => setRest((x) => ({ ...x, left: Math.max(0, x.left - 15) }))}>−15</Btn>
            <Btn kind="soft" onClick={() => setRest((x) => ({ ...x, left: x.left + 15, total: x.total + 15 }))}>+15</Btn>
            <Btn onClick={() => setRest(null)}>Skip</Btn>
          </div>
        </div>
      )}
      {detail && <div className="full-over"><ExerciseDetail id={item.id} sessions={sessions} units={u} onBack={() => setDetail(false)} /></div>}

      {sheet === 'how' && (
        <Sheet title={ex.name} onClose={() => setSheet(null)}>
          <Demo id={item.id} />
          <p className="muted">Works: {[ex.muscle, ...ex.secondary].join(', ')}</p>
          <ol className="how">{ex.how.map((h) => <li key={h}>{h}</li>)}</ol>
          <p><b>Cues:</b> {ex.cues.join(' ')}</p>
          <p><b>Common mistake:</b> {ex.mistake}</p>
          <ExerciseExtras id={item.id} onPick={(nid) => { if (nid === item.id) return; setAnim('flip'); onSwap(nid); setSheet(null); fx('pop'); }} />
        </Sheet>
      )}
      {sheet === 'swap' && (
        <Sheet title="Swap this exercise" onClose={() => setSheet(null)}>
          <p className="muted">Same muscle, different move.</p>
          {opts.length === 0 && <p>No safe swap here. Do fewer sets, or skip it.</p>}
          <div className="stack tight">{opts.map((o) => <Btn key={o.id} kind="soft" onClick={() => { setAnim('flip'); onSwap(o.id); setSheet(null); fx('pop'); }}>{o.name}</Btn>)}</div>
        </Sheet>
      )}
    </main>
  );
}
