// F1: 5 steps, under 2 minutes. Units, sets, rest and equipment use defaults (changeable later).
import { useState } from 'react';
import { Btn, Kara, Pill, Steps, Chevron, Check } from '../ui.jsx';
import { SPLITS } from '../data/splits.js';
import { WEEKDAYS } from '../plan.js';

const GOALS = [['consistent', 'Show up consistently', 'Build the habit first. Kara’s favorite.'], ['muscle', 'Build muscle', 'Get bigger and stronger'], ['lose', 'Lose weight', 'Move more, keep muscle'], ['healthy', 'Stay healthy', 'Feel good, move well']];
const STYLES = [['gym', 'Gym', 'Machines and free weights'], ['home', 'Home basics', 'Nothing, or a band and a chair'], ['cali', 'Calisthenics', 'Bodyweight skills, a bar helps']];
export const SCREENER = [['heart', 'Heart condition?'], ['bp', 'High blood pressure?'], ['joint', 'Joint or back problem?'], ['preg', 'Pregnant?'], ['dizzy', 'Dizziness or chest pain when active?']];
export const VOICE_LINES = { gentle: 'Hi! We’ll go at your pace. Every bit of movement counts.', normal: 'Hey! I’ll keep you showing up. Don’t you dare run.', savage: 'Your couch is not your friend. I am. Let’s go.' };

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(1);
  const [a, setA] = useState({ goal: 'consistent', adult: false, days: 4, styles: ['gym'], experience: 'some', screener: {}, voice: 'normal' });
  const set = (k, v) => setA((x) => ({ ...x, [k]: v }));
  const anyYes = SCREENER.some(([id]) => a.screener[id]);
  const next = () => (step < 5 ? setStep(step + 1) : onDone({ ...a, gentleMode: anyYes, units: /-(US|LR|MM)$/i.test(navigator.language || '') ? 'lb' : 'kg', createdAt: new Date().toISOString() }));
  const canNext = step !== 1 || a.adult;
  const canNextStyles = step !== 3 || a.styles.length > 0;

  return (
    <main className="screen">
      <div className="row-c">
        {step > 1 && <button type="button" className="round" aria-label="Back" onClick={() => setStep(step - 1)}><Chevron /></button>}
        <Steps n={step} />
      </div>

      {step === 1 && <>
        <div className="row-c"><Kara size={84} /><div><span className="eyebrow">Step 1 of 5 · I’m Kara</span><h1>What’s your<br />main goal?</h1></div></div>
        <div role="radiogroup" aria-label="Main goal" className="stack">
          {GOALS.map(([id, label, sub]) => (
            <button key={id} type="button" role="radio" aria-checked={a.goal === id} className={'choice' + (a.goal === id ? ' on' : '')} onClick={() => set('goal', id)}>
              <b>{label}</b><span>{sub}</span>
            </button>
          ))}
        </div>
        <button type="button" role="checkbox" aria-checked={a.adult} className="check-row" onClick={() => set('adult', !a.adult)}>
          <span className={'box' + (a.adult ? ' on' : '')}>{a.adult && <Check />}</span> I’m 18 or older
        </button>
      </>}

      {step === 2 && <>
        <div><span className="eyebrow">Step 2 of 5</span><h1>How many days a<br />week can you train?</h1><p className="sub">Be honest. Fewer days you actually do beats more you skip.</p></div>
        <div role="radiogroup" aria-label="Days per week" className="grid5">
          {[2, 3, 4, 5, 6].map((n) => <button key={n} type="button" role="radio" aria-checked={a.days === n} aria-label={n + ' days'} className={'num' + (a.days === n ? ' on' : '')} onClick={() => set('days', n)}>{n}</button>)}
        </div>
        <div className="card white">
          <span className="eyebrow">Kara picks for you</span>
          <b className="big2">{SPLITS[a.days].name}</b>
          <div className="week-dots">{WEEKDAYS.map((d, i) => <span key={i}><small>{d[0]}</small><i className={SPLITS[a.days].slots.includes(i) ? 'on' : ''} /></span>)}</div>
          <small className="muted">You can move days or build your own split later.</small>
        </div>
      </>}

      {step === 3 && <>
        <div><span className="eyebrow">Step 3 of 5</span><h1>How do you<br />train?</h1><p className="sub">Pick one or more. Gym on your main days, home when you can’t go.</p></div>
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
        <small className="muted">Gentle mode (chair, wall, band) turns on by itself if the safety check needs it.</small>
      </>}

      {step === 4 && <>
        <div><span className="eyebrow">Step 4 of 5</span><h1>Quick safety<br />check</h1><p className="sub">Answers stay on your phone. They only change how hard the plan starts.</p></div>
        <div className="card white tight">
          {SCREENER.map(([id, q]) => (
            <div key={id} className="yn">
              <span>{q}</span>
              <div role="group" aria-label={q} className="seg">
                <button type="button" aria-pressed={!a.screener[id]} className={!a.screener[id] ? 'on' : ''} onClick={() => set('screener', { ...a.screener, [id]: false })}>No</button>
                <button type="button" aria-pressed={!!a.screener[id]} className={a.screener[id] ? 'on yes' : ''} onClick={() => set('screener', { ...a.screener, [id]: true })}>Yes</button>
              </div>
            </div>
          ))}
        </div>
        {anyYes && <div className="warn-card" role="status">Check with a doctor before hard training. We’ll start you in gentle mode. You can change it later.</div>}
        <small className="muted">Carabuff gives general guidance, not medical advice.</small>
      </>}

      {step === 5 && <>
        <span className="eyebrow">Step 5 of 5</span>
        <div className="card tint center">
          <div className="bubble">{VOICE_LINES[anyYes ? 'gentle' : a.voice]}</div>
          <Kara size={170} />
          <b className="big2">Meet Kara</b>
          <span className="eyebrow">Your gym buddy. How should Kara talk to you?</span>
        </div>
        <div role="radiogroup" aria-label="Kara’s voice" className="grid3">
          {['gentle', 'normal', 'savage'].map((v) => <button key={v} type="button" role="radio" aria-checked={a.voice === v} disabled={anyYes && v !== 'gentle'} className={'num small' + (a.voice === v ? ' ink' : '')} onClick={() => set('voice', v)}>{v[0].toUpperCase() + v.slice(1)}</button>)}
        </div>
        {anyYes && <small className="muted">Gentle mode keeps Kara’s voice gentle.</small>}
      </>}

      <div className="bottom">
        <Btn blocked={!canNext ? 'Tick “I’m 18 or older” to continue.' : !canNextStyles ? 'Pick at least one way you train.' : null} onClick={next}>{step === 5 ? 'See my plan' : step === 4 ? 'Continue' : 'Next'}</Btn>
      </div>
    </main>
  );
}
