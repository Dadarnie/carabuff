// F25 "My splits": every split you've used (one tap to switch back), and a builder for your own.
// Build from your current plan, a template or blank: days (name, type, order), exercises (sets 1–10, rep range, rest),
// fixed week or rotation. Your own exercises can be added (joints they load are required, for safe swaps).
// Switching starts today or next week; history, PRs and weights belong to the exercise, so they carry over.
import { Icon } from '../icons.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Btn, TopBar, Sheet, Pill } from '../ui.jsx';
import { toast, fx, speak } from '../feedback.js';
import Demo, { MiniDemo } from './Demo.jsx';
import ExerciseExtras from './ExerciseExtras.jsx';
import { BY_ID, EXERCISES } from '../data/exercises.js';
import { DAYS, SPLITS } from '../data/splits.js';
import { WEEKDAYS, splitFromPlan, dayFor } from '../plan.js';
import { MUSCLES, planVolume, switchPreview } from '../engine/splits.js';
import { LOAD_TYPES } from '../engine/load.js';
import { checkSplit } from '../engine/splitcheck.js';

const TYPES = [['lift', 'Lifting'], ['cali', 'Calisthenics'], ['home', 'Home'], ['cardio', 'Cardio'], ['rest', 'Rest']];
const JOINTS = ['knee', 'back', 'shoulder', 'wrist', 'neck'];
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

function fromTemplate(n) {
  const s = SPLITS[n];
  const days = {}, order = [];
  for (const k of s.days) if (!days['c_' + k]) { days['c_' + k] = { name: DAYS[k].name, title: DAYS[k].title, type: 'lift', items: DAYS[k].items.map((i) => ({ ...i })) }; order.push('c_' + k); }
  return { id: uid('s'), name: s.name, mode: 'week', days, order, week: WEEKDAYS.map((_, i) => (s.slots.includes(i) ? 'c_' + s.days[s.slots.indexOf(i)] : null)) };
}

// Home basics, calisthenics and gentle templates: today's ladder steps (or the gentle set), 3 full-body days a week.
// Once copied into your own split the moves stay as picked; the built-in home plans keep levelling up the ladders.
const STYLE_T = { home: ['Home basics, 3 days', 'home'], cali: ['Calisthenics, 3 days', 'cali'], gentle: ['Gentle full body, 3 days', 'home'] };
function styleTemplate(kind, sessions) {
  const d = dayFor(kind, sessions);
  const k = 'c_' + kind;
  return { id: uid('s'), name: STYLE_T[kind][0], mode: 'week', order: [k],
    days: { [k]: { name: d.title, title: d.title, type: STYLE_T[kind][1], items: d.items.map(({ id, sets }) => ({ id, sets })) } },
    week: [k, null, k, null, k, null, null] };
}

export default function SplitBuilder({ db, onBack, onSaveSplit, onSaveExercise, onUse, onKeep, onForSomeone }) {
  const [edit, setEdit] = useState(null); // split being edited
  const [pick, setPick] = useState(null); // day key getting a new exercise
  const [make, setMake] = useState(null); // custom exercise form
  const [use, setUse] = useState(null); // split about to be switched to
  const current = useMemo(() => (db.plan.days ? { ...db.plan, days: db.plan.days, mode: db.plan.cycle ? 'rotation' : 'week', order: db.plan.cycle || Object.keys(db.plan.days), week: db.plan.cycle ? db.plan.week.map((k) => (k ? 'x' : null)) : db.plan.week } : splitFromPlan(db.plan, db.sessions)), [db.plan, db.sessions]);
  const splits = db.splits || [];

  if (edit) return <Editor split={edit} setSplit={setEdit} db={db} pick={pick} setPick={setPick} make={make} setMake={setMake}
    onCancel={() => setEdit(null)} onSaveExercise={onSaveExercise} onKeep={onKeep}
    onSave={(s, andUse) => { onSaveSplit(s); setEdit(null); toast(`Saved “${s.name}”.`, 'success'); if (andUse) setUse(s); }} />;

  return (
    <main className="screen">
      <TopBar onBack={onBack} title="My splits" />
      <div className="card white tight">
        <span className="label">Using now</span>
        <b>{db.plan.name}</b>
        <small className="muted">{db.pendingPlan ? `Switching to “${db.pendingPlan.plan.name}” on Monday.` : 'Edit it, or build a new one below.'}</small>
        <Btn kind="soft" onClick={() => setEdit({ ...current, id: db.plan.splitId || uid('s'), order: current.order || Object.keys(current.days) })}>Edit this split</Btn>
      </div>

      {splits.length > 0 && <span className="label">Saved splits · nothing is ever deleted unless you do it</span>}
      <div className="stack tight">
        {splits.map((s) => (
          <div key={s.id} className="card white tight">
            <div className="row-sb"><b>{s.name}</b><span className="chip">{s.mode === 'rotation' ? 'Rotation' : 'Fixed week'}</span></div>
            <small className="muted">{Object.values(s.days).map((d) => d.name).join(' · ')}</small>
            <div className="row2">
              <Btn kind="soft" onClick={() => setEdit(JSON.parse(JSON.stringify(s)))}>Edit</Btn>
              <Btn onClick={() => setUse(s)} blocked={s.id === db.plan.splitId ? 'You’re using this split now.' : null}>Use this</Btn>
            </div>
          </div>
        ))}
      </div>

      <span className="label">New split</span>
      <div className="stack tight">
        <Btn kind="soft" onClick={() => setEdit({ ...JSON.parse(JSON.stringify(current)), id: uid('s'), name: current.name + ' (copy)' })}>Start from my current plan</Btn>
        <span className="label">Gym templates</span>
        <div className="row-c wrap">{Object.keys(SPLITS).map((n) => <Pill key={n} onClick={() => setEdit(fromTemplate(n))}>{SPLITS[n].name}</Pill>)}</div>
        <span className="label">Home and basic movement templates</span>
        <div className="row-c wrap">{Object.keys(STYLE_T).map((k) => <Pill key={k} onClick={() => setEdit(styleTemplate(k, db.sessions))}><Icon name={{ home: 'home', cali: 'flex', gentle: 'chair' }[k]} size={18} /> {STYLE_T[k][0]}</Pill>)}</div>
        <small className="muted">Built-in home and calisthenics plans level up your moves automatically (ladders). A copy keeps the moves you pick.</small>
        <Btn kind="soft" onClick={onForSomeone}><Icon name="family" size={20} /> Make a plan for someone (mom, dad, a friend)</Btn>
        <Btn kind="soft" onClick={() => { const k = uid('c_'); setEdit({ id: uid('s'), name: 'My split', mode: 'week', days: { [k]: { name: 'Day 1', type: 'lift', items: [] } }, order: [k], week: [k, null, null, null, null, null, null] }); }}>Start blank</Btn>
      </div>

      {use && <UseSheet from={current} to={use} onClose={() => setUse(null)} onUse={(when) => { onUse(use, when); setUse(null); }} />}
    </main>
  );
}

function UseSheet({ from, to, onClose, onUse }) {
  const p = switchPreview(from, to, BY_ID);
  return (
    <Sheet title={`Switch to “${to.name}”`} onClose={onClose}>
      <div className="card tint tight">
        <b>Kara: here’s what changes</b>
        <small>{p.changes.length ? `Weekly sets: ${p.changes.join(', ')}.` : 'Weekly sets per muscle stay about the same.'}</small>
        {p.fresh.length > 0 && <small>New for you: {p.fresh.slice(0, 6).join(', ')}{p.fresh.length > 6 ? '…' : ''}. They start from an easy estimate.</small>}
        <small className="muted">Your history, PRs, streak, XP and weights all carry over.</small>
      </div>
      <div className="row2">
        <Btn kind="soft" onClick={() => onUse('next')}>Next week</Btn>
        <Btn onClick={() => onUse('today')}>Start today</Btn>
      </div>
    </Sheet>
  );
}

function Editor({ split, setSplit, db, pick, setPick, make, setMake, onCancel, onSave, onSaveExercise, onKeep }) {
  const order = split.order || Object.keys(split.days);
  const set = (patch) => setSplit((s) => ({ ...s, ...patch }));
  const setDay = (k, patch) => setSplit((s) => ({ ...s, days: { ...s.days, [k]: { ...s.days[k], ...patch } } }));
  const setItem = (k, i, patch) => setDay(k, { items: split.days[k].items.map((it, j) => (j === i ? { ...it, ...patch } : it)) });
  const move = (arr, i, d) => { const a = [...arr]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; };
  const addDay = () => { const k = 'c_' + Date.now().toString(36); setSplit((s) => ({ ...s, days: { ...s.days, [k]: { name: `Day ${order.length + 1}`, type: 'lift', items: [] } }, order: [...order, k] })); };
  const delDay = (k) => setSplit((s) => { const days = { ...s.days }; delete days[k]; return { ...s, days, order: order.filter((x) => x !== k), week: s.week.map((w) => (w === k ? null : w)) }; });
  const vol = planVolume(split, BY_ID);
  // Joints sore in the last 2 weeks of check-ins count as flagged, like a "yes" on the safety check.
  const since = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
  const sore = [...new Set((db.checkins || []).filter((c) => c.date >= since).flatMap((c) => Object.keys(c.pain || {})))];
  const findings = checkSplit(split, BY_ID, { profile: db.profile, kept: db.kept || {}, joints: sore });
  // What to highlight: exercises and days a finding is about.
  const hotItems = new Set(findings.flatMap((f) => (f.items || []).map((id) => `${f.day}|${id}`)));
  const hotDays = new Set(findings.flatMap((f) => [f.day, ...(f.days || [])].filter(Boolean)));
  // Live alerts: when an edit creates a NEW finding, Kara says so right away (toast + buzz, and out loud for the big ones).
  const seen = useRef(null);
  useEffect(() => {
    const ids = findings.map((f) => f.id);
    if (seen.current) {
      const fresh = findings.filter((f) => !seen.current.includes(f.id));
      if (fresh.length) {
        toast(`Kara: ${fresh[0].text}`, 'warn', 4500);
        if (fresh[0].rank <= 3) speak(fresh[0].text.replace('Just a heads-up, your call.', 'Just a heads up. Your call.'));
      }
    }
    seen.current = ids;
  }, [findings.map((f) => f.id).join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const [demo, setDemo] = useState(null);
  const rotation = split.mode === 'rotation';

  return (
    <main className="screen split-editor">
      <TopBar onBack={() => { if (window.confirm('Leave without saving?')) onCancel(); }} title="Edit split" />
      <input className="field big-field" aria-label="Split name" value={split.name} onChange={(e) => set({ name: e.target.value })} />
      <div role="group" aria-label="Schedule type" className="seg wide">
        <button type="button" className={!rotation ? 'on' : ''} onClick={() => set({ mode: 'week', week: split.week.map((w, i) => (w ? order[i % order.length] || null : null)) })}>Fixed week</button>
        <button type="button" className={rotation ? 'on' : ''} onClick={() => set({ mode: 'rotation', week: split.week.map((w) => (w ? 'x' : null)) })}>Rotation</button>
      </div>
      <small className="muted">{rotation ? 'Rotation: your training days take the next workout in order (A, B, C, A…).' : 'Fixed week: each weekday has its own workout.'}</small>

      {order.map((k, di) => {
        const d = split.days[k];
        return (
          <section key={k} className={'card white tight sb-day' + (hotDays.has(k) ? ' hot' : '')}>
            <div className="row-c">
              <input className="field grow" aria-label="Day name" value={d.name} onChange={(e) => setDay(k, { name: e.target.value, title: e.target.value })} />
              <button type="button" className="round" aria-label="Move day up" onClick={() => set({ order: move(order, di, -1) })}>↑</button>
              <button type="button" className="round" aria-label="Move day down" onClick={() => set({ order: move(order, di, 1) })}>↓</button>
              <button type="button" className="round" aria-label="Delete day" onClick={() => delDay(k)}>✕</button>
            </div>
            <select className="field" aria-label="Day type" value={d.type || 'lift'} onChange={(e) => setDay(k, { type: e.target.value })}>
              {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            {!['rest', 'cardio'].includes(d.type) && <>
              {d.items.map((it, i) => (
                <div key={it.id + i} className={'sb-item' + (hotItems.has(`${k}|${it.id}`) ? ' hot' : '')}>
                  <div className="row-c sb-head">
                    <button type="button" className="demo-btn" aria-label={`Show how to do ${BY_ID[it.id]?.name}`} onClick={() => setDemo(it.id)}><MiniDemo id={it.id} size={64} /></button>
                    <span className="grow"><b>{BY_ID[it.id]?.name || it.id}{BY_ID[it.id]?.custom && <span className="chip">Yours</span>}</b>
                      <span className="joints">{(BY_ID[it.id]?.unsure ? ['not sure'] : BY_ID[it.id]?.stresses || []).map((j) => <i key={j} className={sore.includes(j) || (db.profile.screener?.joint && ['knee', 'back', 'shoulder'].includes(j)) ? 'sore' : ''}>{j}</i>)}{!BY_ID[it.id]?.stresses.length && !BY_ID[it.id]?.unsure && <i className="ok">easy on joints</i>}</span>
                    </span>
                    <button type="button" className="mini" aria-label="Remove exercise" onClick={() => setDay(k, { items: d.items.filter((_, j) => j !== i) })}>✕</button>
                  </div>
                  {/* Controls in one roomy row under the name: sets, reps, rest, then move up / down. */}
                  <div className="sb-controls">
                    <span className="stepper small"><button type="button" aria-label="Fewer sets" onClick={() => setItem(k, i, { sets: Math.max(1, it.sets - 1) })}>−</button><b>{it.sets} {it.sets === 1 ? "set" : "sets"}</b><button type="button" aria-label="More sets" onClick={() => setItem(k, i, { sets: Math.min(10, it.sets + 1) })}>+</button></span>
                    <label className="mini-field">reps <input type="number" min="1" max="100" value={(it.reps || BY_ID[it.id]?.repRange || [8, 12])[0]} onChange={(e) => setItem(k, i, { reps: [+e.target.value, (it.reps || BY_ID[it.id]?.repRange || [8, 12])[1]] })} />–<input type="number" min="1" max="100" value={(it.reps || BY_ID[it.id]?.repRange || [8, 12])[1]} onChange={(e) => setItem(k, i, { reps: [(it.reps || BY_ID[it.id]?.repRange || [8, 12])[0], +e.target.value] })} /></label>
                    <label className="mini-field">rest <select value={it.restSec || BY_ID[it.id]?.restSec || 90} onChange={(e) => setItem(k, i, { restSec: +e.target.value })}>{[45, 60, 90, 120, 150, 180, 240].map((s) => <option key={s} value={s}>{s}s</option>)}</select></label>
                    <span className="row-c sb-move">
                      <button type="button" className="mini" aria-label="Move up" onClick={() => setDay(k, { items: move(d.items, i, -1) })}>↑</button>
                      <button type="button" className="mini" aria-label="Move down" onClick={() => setDay(k, { items: move(d.items, i, 1) })}>↓</button>
                    </span>
                  </div>
                </div>
              ))}
              <button type="button" className="link" onClick={() => setPick(k)}>+ Add exercise</button>
            </>}
            {d.type === 'cardio' && <small className="muted">Cardio day: log a walk, run or ride from Home.</small>}
          </section>
        );
      })}
      <button type="button" className="link" onClick={addDay}>+ Add day</button>

      <div className="card white tight">
        <b>When you train</b>
        {rotation
          ? <div className="row-c wrap">{WEEKDAYS.map((w, i) => <Pill key={w} on={!!split.week[i]} onClick={() => set({ week: split.week.map((x, j) => (j === i ? (x ? null : 'x') : x)) })}>{w}</Pill>)}</div>
          : WEEKDAYS.map((w, i) => (
            <label key={w} className="row-sb sched-row"><span>{w}</span>
              <select className="field" value={split.week[i] || ''} onChange={(e) => set({ week: split.week.map((x, j) => (j === i ? e.target.value || null : x)) })}>
                <option value="">Rest</option>{order.map((k) => <option key={k} value={k}>{split.days[k].name}</option>)}
              </select>
            </label>
          ))}
      </div>

      <div className="card white tight">
        <b>Weekly sets per muscle</b>
        <div className="vol-grid">{MUSCLES.map((m) => <span key={m} className={vol[m] < 10 ? 'low' : vol[m] > 22 ? 'high' : ''}><small>{m}</small><b>{Math.round(vol[m])}</b></span>)}</div>
        <small className="muted">Aim for about 10–20 sets a week per muscle. Kara suggests, you decide.</small>
      </div>

      {findings.length > 0 && <div className="stack tight">
        <span className="label">Kara’s heads-up · your call</span>
        {findings.slice(0, 3).map((f) => (
          <div key={f.id} className="card tint tight finding">
            <small>{f.text}</small>
            <div className="row-c wrap">
              {f.fix && <button type="button" className="pill on" onClick={() => { setSplit(f.fix(split)); fx('success'); toast('Fixed.', 'success'); }}>Fix it</button>}
              <button type="button" className="pill" onClick={() => onKeep(f.id)}>Keep it, I like it</button>
            </div>
          </div>
        ))}
      </div>}

      <div className="bottom row2">
        <Btn kind="soft" blocked={!split.name.trim() ? 'Give your split a name.' : null} onClick={() => onSave(split, false)}>Save</Btn>
        <Btn blocked={!split.name.trim() ? 'Give your split a name.' : !split.week.some(Boolean) ? 'Pick at least one training day.' : null} onClick={() => onSave(split, true)}>Save & use</Btn>
      </div>

      {demo && <Sheet title={BY_ID[demo]?.name} onClose={() => setDemo(null)}>
        <Demo id={demo} />
        <p className="muted">Works: {[BY_ID[demo].muscle, ...BY_ID[demo].secondary].join(', ')} · Loads: {BY_ID[demo].stresses.join(', ') || 'no joint in particular'}</p>
        <ol className="how">{BY_ID[demo].how.map((h) => <li key={h}>{h}</li>)}</ol>
        <ExerciseExtras id={demo} onPick={(nid) => setDemo(nid)} />
      </Sheet>}
      {pick && <Picker onClose={() => setPick(null)} onPick={(id) => { setDay(pick, { items: [...split.days[pick].items, { id, sets: 3 }] }); setPick(null); fx('pop'); }} onMake={() => setMake({ name: '', muscle: 'chest', secondary: [], equipment: 'dumbbell', load: 'dumbbell', place: ['gym'], stresses: [], unsure: false, repRange: [8, 12], restSec: 90, steps: '' })} />}
      {make && <MakeExercise draft={make} setDraft={setMake} onClose={() => setMake(null)} onSave={(e) => { onSaveExercise(e); if (pick) setDay(pick, { items: [...split.days[pick].items, { id: e.id, sets: 3 }] }); setMake(null); setPick(null); toast(`Added “${e.name}”.`, 'success'); }} />}
    </main>
  );
}

function Picker({ onClose, onPick, onMake }) {
  const [q, setQ] = useState('');
  const [m, setM] = useState('all');
  const [place, setPlace] = useState('all');
  const [easy, setEasy] = useState(false);
  const list = EXERCISES.filter((e) => (m === 'all' || e.muscle === m) && (place === 'all' || e.place.includes(place) || (place === 'home' && e.place.includes('chair'))) && (!easy || e.level === 'gentle') && e.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Sheet title="Add exercise" onClose={onClose}>
      <input className="field" placeholder="Search exercises" aria-label="Search exercises" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      <div className="row-c wrap">{['all', ...MUSCLES].map((x) => <Pill key={x} on={m === x} onClick={() => setM(x)}>{x}</Pill>)}</div>
      <div className="row-c wrap">{['all', 'gym', 'home'].map((x) => <Pill key={x} on={place === x} onClick={() => setPlace(x)}>{x === 'all' ? 'any place' : x}</Pill>)}<Pill on={easy} onClick={() => setEasy(!easy)}><Icon name="chair" size={16} /> easy moves</Pill></div>
      <div className="stack tight pick-list">
        {list.map((e) => <button key={e.id} type="button" className="pick-row" onClick={() => onPick(e.id)}><MiniDemo id={e.id} size={44} still /><b>{e.name}</b>{e.custom && <span className="chip">Yours</span>}<small className="muted">{e.muscle} · {e.equipment}</small></button>)}
        {list.length === 0 && <small className="muted">Nothing found. Make your own?</small>}
      </div>
      <Btn kind="soft" onClick={onMake}>+ Create your own exercise</Btn>
    </Sheet>
  );
}

function MakeExercise({ draft, setDraft, onClose, onSave }) {
  const d = draft;
  const set = (patch) => setDraft((x) => ({ ...x, ...patch }));
  const toggle = (k, v) => set({ [k]: d[k].includes(v) ? d[k].filter((x) => x !== v) : [...d[k], v] });
  const like = (id) => { const e = BY_ID[id]; if (!e) return set({ like: null }); set({ like: id, muscle: e.muscle, secondary: e.secondary, stresses: e.stresses, equipment: e.equipment, place: e.place.filter((p) => p !== 'chair'), unsure: false, repRange: e.repRange, restSec: e.restSec }); };
  const jointsSet = d.unsure || d.stresses.length > 0 || d.noJoints;
  return (
    <Sheet title="Your own exercise" onClose={onClose}>
      <input className="field" placeholder="Name, e.g. Cable fly" aria-label="Exercise name" value={d.name} onChange={(e) => set({ name: e.target.value })} />
      <label className="mini-field">Like… (copies muscles, joints and the demo) <select value={d.like || ''} onChange={(e) => like(e.target.value)}><option value="">— start from scratch —</option>{EXERCISES.filter((e) => !e.custom).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
      <span className="label">Main muscle</span>
      <div className="row-c wrap">{MUSCLES.map((x) => <Pill key={x} on={d.muscle === x} onClick={() => set({ muscle: x })}>{x}</Pill>)}</div>
      <span className="label">Also works (counts half)</span>
      <div className="row-c wrap">{MUSCLES.filter((x) => x !== d.muscle).map((x) => <Pill key={x} on={d.secondary.includes(x)} onClick={() => toggle('secondary', x)}>{x}</Pill>)}</div>
      <span className="label">How you load it</span>
      <select className="field" value={d.load} onChange={(e) => set({ load: e.target.value })}>{Object.entries(LOAD_TYPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</select>
      <span className="label">Where</span>
      <div className="row-c wrap">{['gym', 'home'].map((x) => <Pill key={x} on={d.place.includes(x)} onClick={() => toggle('place', x)}>{x}</Pill>)}</div>
      <span className="label">Joints it loads (needed for safe swaps)</span>
      <div className="row-c wrap">
        {JOINTS.map((j) => <Pill key={j} on={d.stresses.includes(j)} onClick={() => set({ stresses: d.stresses.includes(j) ? d.stresses.filter((x) => x !== j) : [...d.stresses, j], unsure: false, noJoints: false })}>{j}</Pill>)}
        <Pill on={!!d.noJoints} onClick={() => set({ noJoints: !d.noJoints, stresses: [], unsure: false })}>none</Pill>
        <Pill on={d.unsure} onClick={() => set({ unsure: !d.unsure, stresses: [], noJoints: false })}>not sure</Pill>
      </div>
      {d.unsure && <small className="muted">“Not sure” is safe: it’s never suggested as a swap for a sore joint.</small>}
      <div className="row-c wrap">
        <label className="mini-field">reps <input type="number" min="1" value={d.repRange[0]} onChange={(e) => set({ repRange: [+e.target.value, d.repRange[1]] })} />–<input type="number" min="1" value={d.repRange[1]} onChange={(e) => set({ repRange: [d.repRange[0], +e.target.value] })} /></label>
        <label className="mini-field">rest <select value={d.restSec} onChange={(e) => set({ restSec: +e.target.value })}>{[45, 60, 90, 120, 150, 180].map((s) => <option key={s} value={s}>{s}s</option>)}</select></label>
      </div>
      {!d.like && <textarea className="field" rows="3" placeholder={'Your steps, one per line'} aria-label="Steps" value={d.steps} onChange={(e) => set({ steps: e.target.value })} />}
      <Btn blocked={!d.name.trim() ? 'Give it a name.' : !jointsSet ? 'Pick the joints it loads, “none” or “not sure”.' : !d.place.length ? 'Pick gym, home or both.' : null}
        onClick={() => onSave({ ...d, id: 'my_' + Date.now().toString(36), name: d.name.trim(), steps: (d.steps || '').split('\n').map((s) => s.trim()).filter(Boolean) })}>Save exercise</Btn>
    </Sheet>
  );
}
