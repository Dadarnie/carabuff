// F3: 3 taps when nothing hurts (mood, energy, "no pain"). It changes today's workout right away (F4).
import { useState } from 'react';
import { Btn, TopBar, Pill } from '../ui.jsx';

const MOUTHS = ['M15 34 Q24 26 33 34', 'M16 33 Q24 29 32 33', 'M16 32 L32 32', 'M16 30 Q24 36 32 30', 'M14 29 Q24 40 34 29'];
const MOODS = ['Awful', 'Low', 'Okay', 'Good', 'Great'];
const JOINTS = ['knee', 'back', 'shoulder', 'wrist', 'neck'];

export default function CheckIn({ onBack, onDone }) {
  const [mood, setMood] = useState(null);
  const [energy, setEnergy] = useState(null);
  const [pain, setPain] = useState(null); // null = not answered, {} = no pain
  const cycle = (j) => setPain((p) => {
    const n = { ...(p || {}) };
    n[j] = !n[j] ? 'mild' : n[j] === 'mild' ? 'sharp' : undefined;
    if (!n[j]) delete n[j];
    return n;
  });
  const sore = Object.keys(pain || {});
  const sharp = sore.filter((j) => pain[j] === 'sharp');
  const summary = sharp.length ? `Sharp ${sharp.join(', ')} pain: today is a rest day.`
    : sore.length ? `Swapping moves that load your ${sore.join(', ')}.`
      : pain ? 'No pain. Full plan today.' : 'Tap a card, or “No pain”.';
  const ready = mood && energy && pain;

  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Daily check-in" />
      <h1>How do you feel?</h1>

      <div role="radiogroup" aria-label="Mood" className="grid5">
        {MOUTHS.map((d, i) => (
          <button key={i} type="button" role="radio" aria-checked={mood === i + 1} aria-label={MOODS[i]} className={'face' + (mood === i + 1 ? ' on' : '')} onClick={() => setMood(i + 1)}>
            <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="currentColor" opacity="0.18" /><circle cx="17" cy="20" r="2.6" fill="currentColor" /><circle cx="31" cy="20" r="2.6" fill="currentColor" /><path d={d} stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
            <small>{MOODS[i]}</small>
          </button>
        ))}
      </div>

      <div className="row-c wrap"><span className="label">Energy</span>
        {['low', 'okay', 'high'].map((e) => <Pill key={e} on={energy === e} onClick={() => setEnergy(e)}>{e}</Pill>)}
      </div>

      <div className="row-sb"><b>Anything sore?</b><small className="muted">Tap once: mild · twice: sharp</small></div>
      <div className="grid3">
        {JOINTS.map((j) => (
          <button key={j} type="button" aria-pressed={!!pain?.[j]} className={'sore' + (pain?.[j] === 'mild' ? ' mild' : pain?.[j] === 'sharp' ? ' sharp' : '')} onClick={() => cycle(j)}>
            <b>{j}</b><small>{pain?.[j] || 'fine'}</small>
          </button>
        ))}
        <button type="button" aria-pressed={!!pain && sore.length === 0} className={'sore' + (pain && sore.length === 0 ? ' none' : '')} onClick={() => setPain({})}>
          <b>No pain</b><small>one tap</small>
        </button>
      </div>

      <p className="summary" aria-live="polite">{summary}</p>
      <small className="muted">Carabuff adapts for comfort and safety. It is not medical advice.</small>

      <div className="bottom">
        <Btn blocked={ready ? null : `Almost: ${[!mood && 'pick a mood', !energy && 'pick your energy', !pain && 'tap “No pain” or a sore spot'].filter(Boolean).join(', ')}.`} onClick={() => onDone({ mood, energy, pain })}>{sharp.length ? 'Okay, rest today' : 'Build today’s workout'}</Btn>
      </div>
    </main>
  );
}
