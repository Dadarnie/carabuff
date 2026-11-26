// Game mode G1 town screen: the 3D isometric town (2D picture if WebGL is missing), your avatar and Kara,
// and muscle levels from real training. Layer 1 keeps one main action: go train.
import { lazy, Suspense, useState } from 'react';
import { Btn, TopBar, Kara } from '../ui.jsx';
import { Avatar2D, MuscleBars } from './Avatar2D.jsx';
import { weakestGroup } from '../engine/avatar.js';
import Town from './Town.jsx';

const Town3D = lazy(() => import('./Town3D.jsx'));
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };
const NICE = { legs: 'legs', back: 'back', chest: 'chest', shoulders: 'shoulders', arms: 'arms', core: 'core' };

export default function TownScreen({ t, sizes, avatar, onPickAvatar, onBack, onTrain }) {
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

  if (!use3d) return <Town t={t} onBack={onBack} />;

  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Buff Town" right={<span className="chip">{t.built}/{t.list.length}</span>} />
      <Suspense fallback={<div className="town3d loading">Building your town…</div>}>
        <Town3D town={t} sizes={sizes} avatar={avatar} onPick={setPicked} onFail={() => setUse3d(false)} />
      </Suspense>
      {picked
        ? <div className="card white row-sb" role="status"><span><b>{picked.name}</b><br /><small className="muted">{picked.open ? 'Built' : picked.level ? `Unlocks at level ${picked.level}` : `Unlocks at a ${picked.streak}-day streak`}</small></span><button type="button" className="round" aria-label="Close" onClick={() => setPicked(null)}>✕</button></div>
        : <small className="muted center-text">Drag to look around. Tap a building.</small>}
      <div className="card white">
        <div className="row-c"><Avatar2D sizes={sizes} avatar={avatar} size={64} /><div className="grow"><b>Your muscles</b><small className="muted">{weak ? `Kara: your ${NICE[weak]} could use some love.` : 'Kara: nicely balanced. Keep showing up.'}</small></div></div>
        <MuscleBars sizes={sizes} />
        <small className="muted">From your real sets in the last 4 weeks. A break never drops you below half your best.</small>
      </div>
      <div className="bottom"><Btn onClick={onTrain}>Go train to grow</Btn></div>
    </main>
  );
}
