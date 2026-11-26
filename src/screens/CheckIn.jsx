// F3: 3 taps when nothing hurts (mood, energy, "nothing hurts"). It changes today's workout right away (F4).
// Three numbered steps; each shows ✓ when answered, the next one is highlighted, and the screen scrolls to it.
import { Icon } from '../icons.jsx';
import { useRef, useState } from 'react';
import { Btn, TopBar } from '../ui.jsx';
import { fx } from '../feedback.js';

const MOUTHS = ['M15 34 Q24 26 33 34', 'M16 33 Q24 29 32 33', 'M16 32 L32 32', 'M16 30 Q24 36 32 30', 'M14 29 Q24 40 34 29'];
const MOODS = ['Awful', 'Low', 'Okay', 'Good', 'Great'];
const MOOD_COLORS = ['#B42318', '#A8470A', '#8A6D00', '#3F7F22', '#0F5C45']; // dark enough for white text (4.5:1+)
const ENERGY = [['low', 'Low', 'batteryLow'], ['okay', 'Okay', 'battery'], ['high', 'High', 'bolt']];
const JOINTS = ['knee', 'back', 'shoulder', 'wrist', 'neck'];

function Step({ n, title, done, active, refEl, children }) {
  return (
    <section ref={refEl} className={'card white step' + (done ? ' done' : '') + (active ? ' active' : '')}>
      <div className="step-head"><span className="step-num">{done ? '✓' : n}</span><b>{title}</b></div>
      {children}
    </section>
  );
}

export default function CheckIn({ onBack, onDone }) {
  const [mood, setMood] = useState(null);
  const [energy, setEnergy] = useState(null);
  const [pain, setPain] = useState(null); // null = not answered, {} = nothing hurts, { knee: 'mild' } = sore
  const [soreMode, setSoreMode] = useState(false);
  const refs = [useRef(null), useRef(null), useRef(null), useRef(null)];
  const goTo = (i) => setTimeout(() => refs[i].current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);

  const cycle = (j) => setPain((p) => {
    const n = { ...(p || {}) };
    n[j] = !n[j] ? 'mild' : n[j] === 'mild' ? 'sharp' : undefined;
    if (!n[j]) delete n[j];
    return n;
  });
  const sore = Object.keys(pain || {});
  const sharp = sore.filter((j) => pain[j] === 'sharp');
  const painDone = !!pain && (!soreMode || sore.length > 0);
  const answered = [!!mood, !!energy, painDone].filter(Boolean).length;
  const active = !mood ? 0 : !energy ? 1 : !painDone ? 2 : 3;
  const summary = sharp.length ? `Sharp ${sharp.join(', ')} pain: today is a rest day.`
    : sore.length ? `Kara swaps moves that load your ${sore.join(', ')}.`
      : painDone ? 'Nothing hurts. Full plan today.' : null;

  return (
    <main className="screen checkin">
      <TopBar onBack={onBack} title="Daily check-in" />
      <div className="row-sb">
        <h1>How do you feel?</h1>
        <span className="chip" aria-label={`${answered} of 3 answered`}>{answered}/3</span>
      </div>

      <Step n={1} title="Your mood" done={!!mood} active={active === 0} refEl={refs[0]}>
        <div role="radiogroup" aria-label="Mood" className="grid5">
          {MOUTHS.map((d, i) => (
            <button key={i} type="button" role="radio" aria-checked={mood === i + 1} aria-label={MOODS[i]} className={'face' + (mood === i + 1 ? ' on' : '')}
              style={mood === i + 1 ? { background: MOOD_COLORS[i] } : { color: MOOD_COLORS[i] }} onClick={() => { setMood(i + 1); fx('tap'); if (!energy) goTo(1); }}>
              <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="currentColor" opacity="0.18" /><circle cx="17" cy="20" r="2.6" fill="currentColor" /><circle cx="31" cy="20" r="2.6" fill="currentColor" /><path d={d} stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
              <small>{MOODS[i]}</small>
            </button>
          ))}
        </div>
      </Step>

      <Step n={2} title="Your energy" done={!!energy} active={active === 1} refEl={refs[1]}>
        <div role="radiogroup" aria-label="Energy" className="grid3">
          {ENERGY.map(([id, label, icon]) => (
            <button key={id} type="button" role="radio" aria-checked={energy === id} className={'choice-tile' + (energy === id ? ' on' : '')} onClick={() => { setEnergy(id); fx('tap'); if (!painDone) goTo(2); }}>
              <Icon name={icon} size={28} /><b>{label}</b>
            </button>
          ))}
        </div>
      </Step>

      <Step n={3} title="Any pain today?" done={painDone} active={active === 2} refEl={refs[2]}>
        <div role="radiogroup" aria-label="Any pain today?" className="grid2">
          <button type="button" role="radio" aria-checked={!!pain && !soreMode} className={'choice-tile' + (pain && !soreMode ? ' on' : '')} onClick={() => { setSoreMode(false); setPain({}); fx('tap'); goTo(3); }}>
            <Icon name="thumb" size={28} /><b>Nothing hurts</b>
          </button>
          <button type="button" role="radio" aria-checked={soreMode} className={'choice-tile' + (soreMode ? ' on warn' : '')} onClick={() => { setSoreMode(true); setPain((p) => (p && Object.keys(p).length ? p : {})); fx('tap'); }}>
            <Icon name="bandage" size={28} /><b>Something’s sore</b>
          </button>
        </div>
        {soreMode && <div className="stack tight pop-in">
          <div className="legend"><span>Tap a spot:</span><i className="lg mild">1× mild</i><i className="lg sharp">2× sharp</i><i className="lg">3× fine</i></div>
          <div className="grid3">
            {JOINTS.map((j) => (
              <button key={j} type="button" aria-pressed={!!pain?.[j]} className={'sore' + (pain?.[j] === 'mild' ? ' mild' : pain?.[j] === 'sharp' ? ' sharp' : '')} onClick={() => { cycle(j); fx('tap'); }}>
                <b>{j}</b><small>{pain?.[j] || 'fine'}</small>
              </button>
            ))}
          </div>
        </div>}
      </Step>

      {summary && <p ref={refs[3]} className="summary" aria-live="polite">{summary}</p>}
      <small className="muted">Carabuff adapts for comfort and safety. It is not medical advice.</small>

      <div className="bottom">
        <Btn blocked={answered === 3 ? null : `Step ${active + 1}: ${['pick your mood', 'pick your energy', soreMode ? 'tap the spot that’s sore' : 'tap “Nothing hurts” or “Something’s sore”'][active]}.`}
          onClick={() => onDone({ mood, energy, pain })}>
          {answered < 3 ? `${3 - answered} more to go` : sharp.length ? 'Okay, rest today' : 'Build today’s workout'}
        </Btn>
      </div>
    </main>
  );
}
