// Build step 1 demo: check-in → today's adapted workout (F3 → F4).
// The real screens (onboarding, home, session) come in build step 3.
import { useState } from 'react';
import { adaptWorkout } from './engine/adapt.js';
import { UPPER_LOWER } from './data/splits.js';

const JOINTS = ['knee', 'back', 'shoulder', 'wrist'];
const ENERGY = ['low', 'okay', 'high'];

export default function App() {
  const [dayId, setDayId] = useState('lower_a');
  const [energy, setEnergy] = useState('okay');
  const [pain, setPain] = useState({});
  const [mode, setMode] = useState({ gentleMode: false, quietMode: false });
  const [place, setPlace] = useState('gym');

  const day = UPPER_LOWER.days[dayId];
  const w = adaptWorkout({ day, checkin: { energy, pain }, profile: mode, place });
  const cycle = (j) => setPain((p) => {
    const next = { ...p };
    next[j] = !p[j] ? 'mild' : p[j] === 'mild' ? 'sharp' : undefined;
    if (!next[j]) delete next[j];
    return next;
  });

  return (
    <main className="screen">
      <header>
        <span className="eyebrow">Carabuff · build step 1</span>
        <h1>How do you feel?</h1>
      </header>

      <Row label="Workout">
        {Object.entries(UPPER_LOWER.days).map(([id, d]) => <Pill key={id} on={dayId === id} onClick={() => setDayId(id)}>{d.name}</Pill>)}
        {['gym', 'home'].map((p) => <Pill key={p} on={place === p} onClick={() => setPlace(p)}>{p}</Pill>)}
      </Row>
      <Row label="Energy">
        {ENERGY.map((e) => <Pill key={e} on={energy === e} onClick={() => setEnergy(e)}>{e}</Pill>)}
      </Row>
      <Row label="Sore spots (tap: mild, again: sharp)">
        {JOINTS.map((j) => <Pill key={j} on={!!pain[j]} warn={pain[j] === 'sharp'} onClick={() => cycle(j)}>{j}{pain[j] ? ` · ${pain[j]}` : ''}</Pill>)}
      </Row>
      <Row label="Modes">
        {['gentleMode', 'quietMode'].map((k) => <Pill key={k} on={mode[k]} onClick={() => setMode((m) => ({ ...m, [k]: !m[k] }))}>{k === 'gentleMode' ? 'gentle' : 'quiet'}</Pill>)}
      </Row>

      <section className="card hero" aria-live="polite">
        <span className="eyebrow light">Today · {day.name}</span>
        {w.rest ? <p className="big">Rest day</p> : (
          <ol>
            {w.exercises.map((e) => (
              <li key={e.id}>
                <b>{e.name}</b> <span>{e.sets} × {e.repRange[0]}–{e.repRange[1]} · rest {e.restSec}s</span>
                {e.why && <small>{e.why}</small>}
              </li>
            ))}
          </ol>
        )}
        {w.notes.map((n) => <p key={n} className="note">{n}</p>)}
        {w.optionalExtraSet && <p className="note">Feeling strong: one optional extra set on your first lift.</p>}
      </section>
    </main>
  );
}

function Row({ label, children }) {
  return <div className="row"><span className="label">{label}</span><div className="pills">{children}</div></div>;
}

function Pill({ on, warn, onClick, children }) {
  return <button type="button" aria-pressed={on} className={'pill' + (on ? ' on' : '') + (warn ? ' warn' : '')} onClick={onClick}>{children}</button>;
}
