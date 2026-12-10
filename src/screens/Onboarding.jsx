// F1: 5 steps, under 2 minutes. Units, sets, rest and equipment use defaults (changeable later).
import { useState } from 'react';
import { Btn, KaraHead, Pill, Steps, Chevron, Check } from '../ui.jsx';
import { weekTips } from '../engine/weektips.js';
import { toast } from '../feedback.js';
import { SPLITS } from '../data/splits.js';
import { WEEKDAYS } from '../plan.js';

const GOALS = [['consistent', 'Show up consistently', 'Build the habit first. Kara’s favorite.'], ['muscle', 'Build muscle', 'Get bigger and stronger'], ['lose', 'Get fitter', 'Move more, feel stronger'], ['healthy', 'Stay healthy', 'Feel good, move well']];
const STYLES = [['gym', 'Gym', 'Machines and free weights'], ['home', 'Home basics', 'Nothing, or a band and a chair'], ['cali', 'Calisthenics', 'Bodyweight skills, a bar helps']];
export const SCREENER = [['heart', 'Heart condition?'], ['bp', 'High blood pressure?'], ['joint', 'Joint or back problem?'], ['preg', 'Pregnant?'], ['dizzy', 'Dizziness or chest pain when active?']];
// Extra things Kara understands (tap any). gentle: true also starts gentle mode. Editable later in Settings.
export const EXTRAS = [
  ['teen', 'Under 18', 'Lighter weights, focus on form', false], ['senior', '65 or older', 'More balance work, longer rests', false],
  ['asthma', 'Asthma', 'Longer warm-ups, inhaler nearby', false], ['diabetes', 'Diabetes', 'Snack nearby, check sugar', false],
  ['injury', 'Recent injury or surgery', 'Starts gentle until you’re cleared', true], ['overweight', 'Joints feel heavy', 'Low-impact cardio, no jumping', false],
];
export const needsGentle = (s = {}) => SCREENER.some(([id]) => s[id]) || EXTRAS.some(([id, , , g]) => g && s[id]);

// The safety questions, shared with Settings so answers can change later.
export function HealthFields({ screener, onChange }) {
  return <>
    <div className="card white tight">
      {SCREENER.map(([id, q]) => (
        <div key={id} className="yn">
          <span>{q}</span>
          <div role="group" aria-label={q} className="seg">
            <button type="button" aria-pressed={!screener[id]} className={!screener[id] ? 'on' : ''} onClick={() => onChange({ ...screener, [id]: false })}>No</button>
            <button type="button" aria-pressed={!!screener[id]} className={screener[id] ? 'on yes' : ''} onClick={() => onChange({ ...screener, [id]: true })}>Yes</button>
          </div>
        </div>
      ))}
    </div>
    <span className="label">Anything else? Tap all that fit</span>
    <div className="extra-grid">
      {EXTRAS.map(([id, label, sub]) => (
        <button key={id} type="button" aria-pressed={!!screener[id]} className={'choice small' + (screener[id] ? ' on' : '')} onClick={() => onChange({ ...screener, [id]: !screener[id] })}>
          <b>{label}</b><span>{sub}</span>{screener[id] && <span className="tick"><Check /></span>}
        </button>
      ))}
    </div>
    <label className="label" htmlFor="health-note">Something else Kara should know?</label>
    <input id="health-note" className="field" maxLength={120} placeholder="e.g. bad left knee, night shifts" value={screener.note || ''} onChange={(e) => onChange({ ...screener, note: e.target.value })} />
  </>;
}
export const VOICE_LINES = { gentle: 'Hi! We’ll go at your pace. Every bit of movement counts.', normal: 'Hey! I’ll keep you showing up. Don’t you dare run.', savage: 'Your couch is not your friend. I am. Let’s go.' };

const SHORT = { full_a: 'Full', full_b: 'Full', upper_a: 'Upper', upper_b: 'Upper', lower_a: 'Legs', lower_b: 'Legs', legs: 'Legs', push: 'Push', pull: 'Pull' };

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(1);
  const [a, setA] = useState({ goal: 'consistent', days: 4, slots: SPLITS[4].slots, styles: ['gym'], experience: 'some', screener: {}, voice: 'normal' });
  const set = (k, v) => setA((x) => ({ ...x, [k]: v }));
  const anyYes = needsGentle(a.screener);
  const keys = SPLITS[a.slots.length].days;
  const tapDay = (i) => {
    const on = a.slots.includes(i);
    const next = on ? a.slots.filter((x) => x !== i) : [...a.slots, i].sort();
    if (next.length < 2 || next.length > 6) { toast(next.length < 2 ? 'At least 2 days a week.' : 'At most 6: keep one rest day.', 'info'); return; }
    setA((x) => ({ ...x, slots: next, days: next.length }));
  };
  const next = () => (step < 5 ? setStep(step + 1) : onDone({ ...a, gentleMode: anyYes, units: /-(US|LR|MM)$/i.test(navigator.language || '') ? 'lb' : 'kg', createdAt: new Date().toISOString() }));
  const canNextStyles = step !== 3 || a.styles.length > 0;

  return (
    <main className="screen">
      <div className="row-c">
        {step > 1 && <button type="button" className="round" aria-label="Back" onClick={() => setStep(step - 1)}><Chevron /></button>}
        <Steps n={step} />
      </div>

      {step === 1 && <>
        <div className="row-c"><KaraHead size={112} /><div><span className="eyebrow">Step 1 of 5 · I’m Kara</span><h1>What’s your<br />main goal?</h1></div></div>
        <div role="radiogroup" aria-label="Main goal" className="stack">
          {GOALS.map(([id, label, sub]) => (
            <button key={id} type="button" role="radio" aria-checked={a.goal === id} className={'choice' + (a.goal === id ? ' on' : '')} onClick={() => set('goal', id)}>
              <b>{label}</b><span>{sub}</span>
            </button>
          ))}
        </div>
      </>}

      {step === 2 && <>
        <div><span className="eyebrow">Step 2 of 5</span><h1>How many days a<br />week can you train?</h1><p className="sub">Fewer days you keep beats more you skip.</p></div>
        <div role="radiogroup" aria-label="Days per week" className="grid5">
          {[2, 3, 4, 5, 6].map((n) => <button key={n} type="button" role="radio" aria-checked={a.days === n} aria-label={n + ' days'} className={'num' + (a.days === n ? ' on' : '')} onClick={() => setA((x) => ({ ...x, days: n, slots: SPLITS[n].slots }))}>{n}</button>)}
        </div>
        <div className="card white">
          <span className="eyebrow">Kara picks for you</span>
          <b className="big2">{SPLITS[a.slots.length].name}</b>
          <small className="muted">Tap a day to train or rest on it.</small>
          <div className="week-pick" role="group" aria-label="Training days">{WEEKDAYS.map((d, i) => {
            const k = a.slots.includes(i) ? keys[a.slots.indexOf(i)] : null;
            return <button key={i} type="button" aria-pressed={!!k} className={k ? 'on' : ''} onClick={() => tapDay(i)}><small>{d}</small><i>{k ? '💪' : '😴'}</i><em>{k ? SHORT[k] : 'Rest'}</em></button>;
          })}</div>
          {weekTips(a.slots, keys).map((t) => <div key={t.text} className={'tip ' + t.kind}>{t.kind === 'good' ? '✅' : t.kind === 'warn' ? '⚠️' : '💡'} {t.text}</div>)}
        </div>
      </>}

      {step === 3 && <>
        <div><span className="eyebrow">Step 3 of 5</span><h1>How do you<br />train?</h1><p className="sub">Pick one or more.</p></div>
        <div className="stack">
          {STYLES.map(([id, label, sub]) => {
            const on = a.styles.includes(id);
            return (
              <button key={id} type="button" aria-pressed={on} className={'choice dark' + (on ? ' on' : '')} onClick={() => set('styles', on ? a.styles.filter((s) => s !== id) : [...a.styles, id])}>
                <b>{label}</b><span>{sub}</span>{on && <span className="tick"><Check /></span>}
              </button>
            );
          })}
        </div>
        <div className="row-c wrap"><span className="label">Experience</span>
          {[['new', 'New'], ['some', 'Some'], ['experienced', 'Experienced']].map(([id, l]) => <Pill key={id} on={a.experience === id} onClick={() => set('experience', id)}>{l}</Pill>)}
        </div>
      </>}

      {step === 4 && <>
        <div><span className="eyebrow">Step 4 of 5</span><h1>Quick safety<br />check</h1><p className="sub">Stays on your phone.</p></div>
        <HealthFields screener={a.screener} onChange={(s) => set('screener', s)} />
        <small className="muted">Change these in Settings any time.</small>
        {anyYes && <div className="warn-card" role="status">Check with a doctor before hard training. We’ll start you in gentle mode. You can change it later.</div>}
        <small className="muted">Carabuff gives general guidance, not medical advice.</small>
      </>}

      {step === 5 && <>
        <span className="eyebrow">Step 5 of 5</span>
        <div className="card tint center">
          <div className="bubble">{VOICE_LINES[anyYes ? 'gentle' : a.voice]}</div>
          <KaraHead voice={anyYes ? 'gentle' : a.voice} size={190} />
          <b className="big2">Meet Kara</b>
          <span className="eyebrow">Your gym buddy. How should Kara talk to you?</span>
        </div>
        <div role="radiogroup" aria-label="Kara’s voice" className="grid3">
          {['gentle', 'normal', 'savage'].map((v) => <button key={v} type="button" role="radio" aria-checked={a.voice === v} disabled={anyYes && v !== 'gentle'} className={'num small' + (a.voice === v ? ' ink' : '')} onClick={() => set('voice', v)}>{v[0].toUpperCase() + v.slice(1)}</button>)}
        </div>
      </>}

      <div className="bottom">
        <Btn blocked={!canNextStyles ? 'Pick at least one way you train.' : null} onClick={next}>{step === 5 ? 'See my plan' : step === 4 ? 'Continue' : 'Next'}</Btn>
      </div>
    </main>
  );
}
