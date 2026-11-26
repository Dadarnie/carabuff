// Game mode town tab: the 3D isometric town (2D picture if WebGL is missing), your avatar and Kara,
// and muscle levels from real training. Layer 1 keeps one main action: go train.
import { lazy, Suspense, useState } from 'react';
import { Btn, Kara } from '../ui.jsx';
import { Avatar2D, MuscleBars } from './Avatar2D.jsx';
import { weakestGroup } from '../engine/avatar.js';
import { fx } from '../feedback.js';
import Town from './Town.jsx';

const Town3D = lazy(() => import('./Town3D.jsx'));
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

export default function TownScreen({ t, sizes, avatar, lvl, onPickAvatar, onTrain, doneToday }) {
  const [use3d, setUse3d] = useState(webgl);
  const [picked, setPicked] = useState(null);
  const weak = weakestGroup(sizes);

  if (!avatar) {
    return (
      <main className="screen center-col">
        <Kara size={140} mood="cheering" label="Kara, your coach" />
        <h1>Who’s training?</h1>
        <p className="sub">Pick your avatar. Kara is your coach. Your body grows from your real workouts.</p>
        <div className="grid2 avatar-pick">
          {['man', 'woman'].map((a) => (
            <button key={a} type="button" className="choice center-choice" onClick={() => onPickAvatar(a)}>
              <Avatar2D sizes={sizes} avatar={a} size={80} /><b>{a === 'man' ? 'Man' : 'Woman'}</b>
            </button>
          ))}
        </div>
        <small className="muted">You can change this later in Settings.</small>
      </main>
    );
  }

  if (!use3d) return <Town t={t} />;

  const pick = (b) => { setPicked(b); if (b) fx(b.open ? 'pop' : 'tap'); };
  const next = t.list.find((b) => !b.open);

  return (
    <main className="screen with-tabs town-screen">
      <header className="town-head">
        <div><span className="label">Level {lvl.level} · {lvl.title}</span><h1>Buff Town</h1></div>
        <span className="chip lime">{t.built}/{t.list.length} built</span>
      </header>
      <Suspense fallback={<div className="town3d loading">Building your town…</div>}>
        <Town3D town={t} sizes={sizes} avatar={avatar} onPick={pick} onFail={() => setUse3d(false)} />
      </Suspense>
      {picked
        ? <div key={picked.id} className={'card white row-sb pop-in ' + (picked.open ? '' : 'locked-card')} role="status">
            <span><b>{picked.open ? '✓ ' : '🔒 '}{picked.name}</b><br /><small className="muted">{picked.open ? 'Built. Keep training to unlock more.' : picked.level ? `Unlocks at level ${picked.level}. You’re level ${lvl.level}.` : `Unlocks at a ${picked.streak}-day streak.`}</small></span>
            <button type="button" className="round" aria-label="Close" onClick={() => setPicked(null)}>✕</button>
          </div>
        : <div className="hint-row"><span>👆 Drag to look around · tap a building</span>{next && <small>Next: {next.name}</small>}</div>}
      <div className="card white">
        <div className="row-c"><Avatar2D sizes={sizes} avatar={avatar} size={64} /><div className="grow"><b>Your muscles</b><small className="muted">{weak ? `Kara: your ${weak} could use some love.` : 'Kara: nicely balanced. Keep showing up.'}</small></div></div>
        <MuscleBars sizes={sizes} />
        <small className="muted">From your real sets in the last 4 weeks. A break never drops you below half your best.</small>
      </div>
      <Btn onClick={onTrain}>{doneToday ? 'Done today. See you tomorrow' : 'Go train to grow'}</Btn>
    </main>
  );
}
