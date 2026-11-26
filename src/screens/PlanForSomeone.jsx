// F28: make a safe, simple plan for someone (mom, dad, a friend) and share it as a file.
// Kara drafts it from a short profile; the split checker runs with the older-adult rules.
// Their own safety screener runs on their phone when they import it. Health answers never come back here.
import { useState } from 'react';
import { Btn, TopBar, Pill } from '../ui.jsx';
import { toast, fx } from '../feedback.js';
import { BY_ID } from '../data/exercises.js';
import { WEEKDAYS } from '../plan.js';
import { AGES, draftFor, planFile } from '../engine/forSomeone.js';
import { checkSplit } from '../engine/splitcheck.js';
import { download } from './Settings.jsx';

const JOINTS = ['knee', 'back', 'shoulder', 'wrist'];

export default function PlanForSomeone({ maker, onBack }) {
  const [p, setP] = useState({ name: '', age: '60plus', goal: 'healthy', days: 3, place: 'home', joints: [] });
  const [split, setSplit] = useState(null);
  const set = (patch) => setP((x) => ({ ...x, ...patch }));
  const gentle = p.age === '60plus';
  const findings = split ? checkSplit(split, BY_ID, { profile: { gentleMode: split.gentle } }) : [];

  if (split) return (
    <main className="screen">
      <TopBar onBack={() => setSplit(null)} title={`Plan for ${p.name || 'them'}`} />
      <div className="card tint tight"><b>Kara’s draft</b><small>{gentle ? 'Gentle home moves, balance work every session, 10–25 minute sessions and an easy walk. ' : ''}Change anything after they import it.</small></div>
      {split.order.map((k) => (
        <div key={k} className="card white tight">
          <div className="row-sb"><b>{split.days[k].name}</b><small className="muted">{WEEKDAYS.filter((_, i) => split.week[i] === k).join(', ')}</small></div>
          {split.days[k].type === 'cardio' ? <small>Walk 10–30 minutes at an easy, chatty pace.</small>
            : split.days[k].items.map((it) => <small key={it.id}>{BY_ID[it.id].name} · {it.sets} {it.sets === 1 ? 'set' : 'sets'}</small>)}
        </div>
      ))}
      {findings.slice(0, 3).map((f) => (
        <div key={f.id} className="card tint tight finding"><small>{f.text}</small>{f.fix && <button type="button" className="pill on" onClick={() => setSplit(f.fix(split))}>Fix it</button>}</div>
      ))}
      <small className="muted">When they open the file in Carabuff, it asks them its own quick safety check first. Their answers stay on their phone.</small>
      <div className="bottom">
        <Btn onClick={() => { download(`carabuff-plan-${(p.name || 'family').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`, planFile(split, { from: maker, to: p.name }), 'application/json'); fx('success'); toast('Plan file saved. Send it to them, then they open it in Carabuff › Settings › Import a plan.', 'success', 4500); }}>Share plan file</Btn>
      </div>
    </main>
  );

  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Plan for someone" />
      <h1>Who’s it for?</h1>
      <input className="field" placeholder="Their name, e.g. Mom" aria-label="Their name" value={p.name} onChange={(e) => set({ name: e.target.value })} />
      <span className="label">Age</span>
      <div className="row-c wrap">{AGES.map(([id, l]) => <Pill key={id} on={p.age === id} onClick={() => set({ age: id })}>{l}</Pill>)}</div>
      {gentle && <small className="muted">60+: gentle mode is on by default, with balance work (WHO advice).</small>}
      <span className="label">Days a week</span>
      <div className="row-c wrap">{[2, 3, 4].map((n) => <Pill key={n} on={p.days === n} onClick={() => set({ days: n })}>{n} days</Pill>)}</div>
      <span className="label">Where</span>
      <div className="row-c wrap">{['home', 'gym'].map((x) => <Pill key={x} on={p.place === x} onClick={() => set({ place: x })}>{x}</Pill>)}</div>
      <span className="label">Joints to be careful with</span>
      <div className="row-c wrap">{JOINTS.map((j) => <Pill key={j} on={p.joints.includes(j)} onClick={() => set({ joints: p.joints.includes(j) ? p.joints.filter((x) => x !== j) : [...p.joints, j] })}>{j}</Pill>)}</div>
      <div className="bottom"><Btn blocked={!p.name.trim() ? 'Add their name first.' : null} onClick={() => { setSplit(draftFor(p)); fx('pop'); }}>Let Kara draft it</Btn></div>
    </main>
  );
}
