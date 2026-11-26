// Game mode town tab: the 3D isometric town (2D picture if WebGL is missing), your avatar and Kara,
// and muscle levels from real training. G2: Sweat and coins, tap a building to build or upgrade it, one builder
// with a real-time timer. Layer 1 keeps one main action: build next, or go train.
import { lazy, Suspense, useEffect, useState } from 'react';
import { Btn, Kara, Hud } from '../ui.jsx';
import { Avatar2D, MuscleBars } from './Avatar2D.jsx';
import { weakestGroup } from '../engine/avatar.js';
import { cost, buildHours } from '../engine/build.js';
import { fx, toast } from '../feedback.js';
import Town from './Town.jsx';

const Town3D = lazy(() => import('./Town3D.jsx'));
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

const left = (ms) => { const m = Math.max(1, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

export default function TownScreen({ t, game, purse, canBuild, onBuild, sizes, avatar, lvl, onPickAvatar, onTrain, doneToday }) {
  const [use3d, setUse3d] = useState(webgl);
  const [pickedId, setPickedId] = useState(null);
  const picked = t.list.find((b) => b.id === pickedId) || null; // fresh after a build
  const weak = weakestGroup(sizes);
  // Full screen: the town fills the screen (and the real browser/phone full screen when allowed).
  // Landscape: locks the rotation where the phone allows it, otherwise asks you to turn the phone.
  const [full, setFull] = useState(false);
  const [land, setLand] = useState(false);
  useEffect(() => {
    const onChange = () => { if (!document.fullscreenElement) { setFull(false); setLand(false); } };
    document.addEventListener('fullscreenchange', onChange);
    return () => { document.removeEventListener('fullscreenchange', onChange); try { screen.orientation?.unlock?.(); } catch { /* not supported */ } };
  }, []);
  const enterFull = () => { setFull(true); fx('tap'); document.documentElement.requestFullscreen?.().catch(() => {}); };
  const exitFull = () => {
    setFull(false); setLand(false);
    try { screen.orientation?.unlock?.(); } catch { /* not supported */ }
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };
  const rotate = async () => {
    const next = !land;
    try { await screen.orientation.lock(next ? 'landscape' : 'portrait'); setLand(next); fx('tap'); }
    catch { toast(next ? 'Turn your phone sideways (auto-rotate on).' : 'Turn your phone upright.', 'info'); }
  };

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

  const pick = (b) => { setPickedId(b?.id || null); if (b) fx(b.open ? 'pop' : 'tap'); };
  const next = t.list.find((b) => !b.open && !b.unlocked);
  // Build next: the first thing you can afford, new buildings before upgrades.
  const ready = t.list.filter((b) => !canBuild(b.id)).sort((a, b) => a.lvl - b.lvl)[0];
  const job = game.job;
  const jobName = job && t.list.find((b) => b.id === job.id).name;

  return (
    <main className="screen with-tabs town-screen">
      <header className="town-head">
        <Hud lvl={lvl} sweat={purse.sweat} coins={purse.coins} />
        <h1 className="game-title">Buff Town</h1>
      </header>
      <div className={full ? 'town-full' : 'town-wrap'}>
      {full && <div className="town-full-bar"><Hud lvl={lvl} sweat={purse.sweat} coins={purse.coins} /></div>}
      <Suspense fallback={<div className="town3d loading">Building your town…</div>}>
        <Town3D town={t} sizes={sizes} avatar={avatar} onPick={pick} onFail={() => setUse3d(false)} full={full} onFull={full ? exitFull : enterFull} onRotate={rotate} />
      </Suspense>
      {job && <div className="card tint builder" role="status">
        <div className="row-sb"><b>🔨 {jobName}{job.to > 1 ? ` → level ${job.to}` : ''}</b><small>{left(job.endsAt - Date.now())} left</small></div>
        <span className="xp-bar"><i style={{ width: `${Math.round(Math.min(1, (Date.now() - job.startedAt) / (job.endsAt - job.startedAt)) * 100)}%` }} /></span>
        <small className="muted">{doneToday ? 'It finishes on its own. Your next workout can finish it too.' : 'Finish a workout to complete it now.'}</small>
      </div>}
      {picked
        ? <div key={picked.id} className={'card white stack tight pop-in ' + (picked.open || picked.unlocked ? '' : 'locked-card')} role="status">
            <div className="row-sb">
              <span><b>{picked.open ? '✓ ' : picked.unlocked ? '' : '🔒 '}{picked.name}{picked.lvl ? ` · level ${picked.lvl}` : ''}</b><br /><small className="muted">{picked.building ? 'Being built now.' : picked.open ? (picked.id === 'gym' ? 'Its level caps every other building and grows your base.' : 'Built. Upgrade it to make it bigger.') : picked.unlocked ? 'Unlocked. Build it with Sweat.' : picked.level ? `Unlocks at level ${picked.level}. You’re level ${lvl.level}.` : `Unlocks at a ${picked.streak}-day streak.`}</small></span>
              <button type="button" className="round" aria-label="Close" onClick={() => setPickedId(null)}>✕</button>
            </div>
            {(picked.open || picked.unlocked) && !picked.building && <Btn kind="soft" blocked={canBuild(picked.id)} onClick={() => onBuild(picked.id)}>
              {picked.open ? `Upgrade to level ${picked.lvl + 1}` : 'Build'} · 💧 {cost(picked.id, picked.lvl + 1)} · {buildHours(picked.lvl + 1)} h
            </Btn>}
          </div>
        : <div className="hint-row"><span>👆 Drag to look around · tap a building</span>{next && <small>Next: {next.name}</small>}</div>}
      </div>
      <div className="card white">
        <div className="row-c"><Avatar2D sizes={sizes} avatar={avatar} size={64} /><div className="grow"><b>Your muscles</b><small className="muted">{weak ? `Kara: your ${weak} could use some love.` : 'Kara: nicely balanced. Keep showing up.'}</small></div></div>
        <MuscleBars sizes={sizes} />
        <small className="muted">From your real sets in the last 4 weeks. A break never drops you below half your best.</small>
      </div>
      {ready
        ? <Btn onClick={() => { onBuild(ready.id); setPickedId(null); }}>Build next: {ready.name}{ready.lvl ? ` (level ${ready.lvl + 1})` : ''} · 💧 {cost(ready.id, ready.lvl + 1)}</Btn>
        : <Btn onClick={onTrain}>{doneToday ? 'Done today. See you tomorrow' : 'Go train to earn Sweat'}</Btn>}
    </main>
  );
}
