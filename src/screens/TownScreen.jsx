// Game mode town tab: the 3D isometric town (2D picture if WebGL is missing), your avatar and Kara,
// and muscle levels from real training. G2: Sweat and coins, tap a building to build or upgrade it, one builder
// with a real-time timer. Layer 1 keeps one main action: build next, or go train.
// G4 (layer 2): "Edit town" to move buildings and place decorations, and the Protein shop for outfits and decor (coins).
import { Icon, IconTile, GameButton } from '../icons.jsx';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Btn, Kara, Hud, Sheet } from '../ui.jsx';
import { OUTFITS, DECOR_SHOP, owns, unplaced } from '../engine/shop.js';
import { DECOR } from '../engine/quests.js';
import { Avatar2D, MuscleBars } from './Avatar2D.jsx';
import { weakestGroup } from '../engine/avatar.js';
import { cost, buildHours } from '../engine/build.js';
import { fx, toast } from '../feedback.js';
import Town from './Town.jsx';

const Town3D = lazy(() => import('./Town3D.jsx'));
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

const left = (ms) => { const m = Math.max(1, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

const DECOR_NAME = Object.fromEntries(DECOR);
const DECOR_ICON = { flowers: 'flower', bench: 'bench', lamp: 'lamp', flag: 'flag', fountain: 'fountain', statue: 'statue' };
const hex = (n) => (n == null ? 'transparent' : '#' + n.toString(16).padStart(6, '0'));

export default function TownScreen({ t, game, purse, quests = [], onTick, chest, onChest, canBuild, onBuild, decorOwned = [], outfit = {}, outfitColors, canEdit = true, onLeaders, onMove, onPlace, onRemoveDecor, onBuy, onWear, sizes, avatar, lvl, onPickAvatar, onTrain, doneToday }) {
  const [use3d, setUse3d] = useState(webgl);
  const [pickedId, setPickedId] = useState(null);
  const [edit, setEdit] = useState(false); // G4 layer 2
  const [sel, setSel] = useState(null); // edit: { building: id } | { decor: index } | { kind }
  const [shop, setShop] = useState(false);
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

  const placed = game.decor || [];
  const inventory = unplaced(decorOwned, placed);
  const pick = (b, tile, dec) => {
    if (edit) {
      if (dec) { setSel({ decor: placed.indexOf(placed.find((p) => p.x === dec.x && p.z === dec.z)) }); fx('tap'); return; }
      if (b) { setSel({ building: b.id }); fx('tap'); return; }
      if (!tile || !sel) return;
      if (sel.building) { if (onMove(sel.building, tile.x, tile.z)) setSel(null); }
      else if (sel.kind) { if (onPlace(sel.kind, tile.x, tile.z)) setSel(null); }
      else if (sel.decor != null) { const d = placed[sel.decor]; if (d && onPlace(d.kind, tile.x, tile.z, sel.decor)) setSel(null); }
      return;
    }
    if (b?.id === 'shop' && b.open) { setShop(true); fx('pop'); return; }
    setPickedId(b?.id || null); if (b) fx(b.open ? 'pop' : 'tap');
  };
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
        <Town3D town={t} sizes={sizes} avatar={avatar} onPick={pick} onFail={() => setUse3d(false)} full={full} onFull={full ? exitFull : enterFull} onRotate={rotate}
          place={game.place || {}} decor={placed} outfit={outfitColors} edit={edit} />
      </Suspense>
      {job && <div className="card tint builder" role="status">
        <div className="row-sb"><b className="row-c"><Icon name="hammer" size={20} /> {jobName}{job.to > 1 ? ` → level ${job.to}` : ''}</b><small>{left(job.endsAt - Date.now())} left</small></div>
        <span className="xp-bar"><i style={{ width: `${Math.round(Math.min(1, (Date.now() - job.startedAt) / (job.endsAt - job.startedAt)) * 100)}%` }} /></span>
        <small className="muted">{doneToday ? 'It finishes on its own. Your next workout can finish it too.' : 'Finish a workout to complete it now.'}</small>
      </div>}
      {edit && <div className="card white tight edit-bar" role="status">
        <div className="row-sb"><b className="row-c"><Icon name="edit" size={20} /> Edit town</b><button type="button" className="pill on" onClick={() => { setEdit(false); setSel(null); fx('success'); }}>Done</button></div>
        <small className="muted">{sel?.building ? `Tap a free tile to move the ${t.list.find((x) => x.id === sel.building)?.name}.` : sel?.kind ? `Tap a free tile to place the ${DECOR_NAME[sel.kind].toLowerCase()}.` : sel?.decor != null ? 'Tap a free tile to move it, or put it away.' : 'Tap a building to move it, or pick a decoration below.'}</small>
        {sel?.decor != null && <button type="button" className="link" onClick={() => { onRemoveDecor(sel.decor); setSel(null); }}>Put it away</button>}
        <div className="row-c wrap">
          {inventory.length === 0 && <small className="muted">No decorations yet. Weekly chests and the Protein shop have them.</small>}
          {[...new Set(inventory)].map((k) => <button key={k} type="button" className={'pill' + (sel?.kind === k ? ' on' : '')} onClick={() => setSel({ kind: k })}><Icon name={DECOR_ICON[k]} size={16} /> {DECOR_NAME[k]} ×{inventory.filter((x) => x === k).length}</button>)}
        </div>
      </div>}
      {!edit && (picked
        ? <div key={picked.id} className={'card white stack tight pop-in ' + (picked.open || picked.unlocked ? '' : 'locked-card')} role="status">
            <div className="row-sb">
              <span><b>{picked.open ? <Icon name="check" size={18} /> : picked.unlocked ? null : <Icon name="lock" size={18} />} {picked.name}{picked.lvl ? ` · level ${picked.lvl}` : ''}</b><br /><small className="muted">{picked.building ? 'Being built now.' : picked.open ? (picked.id === 'gym' ? 'Its level caps every other building and grows your base.' : 'Built. Upgrade it to make it bigger.') : picked.unlocked ? 'Unlocked. Build it with Sweat.' : picked.level ? `Unlocks at level ${picked.level}. You’re level ${lvl.level}.` : picked.hint ? `Unlocks with ${picked.hint}.` : `Unlocks at a ${picked.streak}-day streak.`}</small></span>
              <button type="button" className="round" aria-label="Close" onClick={() => setPickedId(null)}>✕</button>
            </div>
            {(picked.open || picked.unlocked) && !picked.building && <Btn kind="soft" blocked={canBuild(picked.id)} onClick={() => onBuild(picked.id)}>
              {picked.open ? `Upgrade to level ${picked.lvl + 1}` : 'Build'} · <Icon name="sweat" size={18} /> {cost(picked.id, picked.lvl + 1)} · {buildHours(picked.lvl + 1)} h
            </Btn>}
          </div>
        : <div className="hint-row"><span>Drag to look around · tap a building</span>{next && <small>Next: {next.name}</small>}</div>)}
      </div>
      {/* Layer 2 tools appear only once they're useful (rule zero): Edit town from week 2, Shop once it's built. */}
      <div className="game-row town-tools">
        {canEdit && <GameButton icon="edit" label={edit ? 'Done' : 'Edit'} onClick={() => { setEdit(!edit); setSel(null); setPickedId(null); fx('tap'); }} />}
        <GameButton icon="shop" label="Shop" onClick={() => (t.list.find((b) => b.id === 'shop')?.open ? setShop(true) : toast('Build the Protein shop first (it unlocks at level 4).', 'warn'))} />
        <GameButton icon="quests" label="Quests" badge={quests.filter((q) => !q.done).length || null} onClick={() => document.querySelector('.quests')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} />
        {onLeaders && <GameButton icon="badge" label="Ranks" onClick={onLeaders} />}
      </div>
      {/* G3: today's 3 quests (10 coins each) and the weekly chest (4 good days). Honor quests: tap to tick. */}
      <div className="card white tight quests tone-reward">
        <div className="row-sb"><b>Today’s quests</b><small className="muted">{quests.filter((q) => q.done).length}/3 · <Icon name="coin" size={16} /> 10 each</small></div>
        {quests.map((q) => (
          <button key={q.id} type="button" className={'quest' + (q.done ? ' done' : '')} disabled={!q.honor} aria-pressed={q.done} onClick={() => q.honor && onTick(q.id)}>
            <span className="q-box" aria-hidden="true">{q.done ? '✓' : ''}</span><span className="grow">{q.title}</span>{q.honor && !q.done && <small className="muted">tap when done</small>}
          </button>
        ))}
      </div>
      {chest && <div className={'card tight chest' + (chest.ready ? ' ready' : '')}>
        <div className="row-sb"><b className="row-c"><Icon name="chest" size={22} /> Weekly chest</b><small>{chest.opened ? 'Opened this week' : `${Math.min(chest.good, chest.need)}/${chest.need} good days`}</small></div>
        {!chest.opened && <span className="xp-bar"><i style={{ width: `${Math.min(100, (chest.good / chest.need) * 100)}%` }} /></span>}
        {chest.ready ? <Btn kind="lime" onClick={onChest}>Open your chest</Btn> : !chest.opened && <small className="muted">Training, a mission or a planned rest day each count. A new chest every Monday.</small>}
      </div>}
      <div className="card white">
        <div className="row-c"><Avatar2D sizes={sizes} avatar={avatar} size={64} /><div className="grow"><b>Your muscles</b><small className="muted">{weak ? `Kara: your ${weak} could use some love.` : 'Kara: nicely balanced. Keep showing up.'}</small></div></div>
        <MuscleBars sizes={sizes} />
        <small className="muted">From your real sets in the last 4 weeks. A break never drops you below half your best.</small>
      </div>
      {ready
        ? <Btn onClick={() => { onBuild(ready.id); setPickedId(null); }}>Build next: {ready.name}{ready.lvl ? ` (level ${ready.lvl + 1})` : ''} · <Icon name="sweat" size={18} /> {cost(ready.id, ready.lvl + 1)}</Btn>
        : <Btn onClick={onTrain}>{doneToday ? 'Done today. See you tomorrow' : 'Go train to earn Sweat'}</Btn>}
      {shop && <Sheet title="Protein shop" onClose={() => setShop(false)}>
        <div className="row-sb"><small className="muted">Coins only. Cosmetic, never pay-to-win.</small><span className="pill-res"><Icon name="coin" size={18} line="#FFFFFF" /> {purse.coins}</span></div>
        {Object.entries(OUTFITS).map(([slot, list]) => (
          <div key={slot} className="stack tight">
            <span className="label">{{ shirt: 'Shirt', shorts: 'Shorts', band: 'Headband' }[slot]}</span>
            <div className="row-c wrap">{list.map(([name, price, color]) => {
              const have = owns(game, slot, name), on = (outfit[slot] || list[0][0]) === name;
              return <button key={name} type="button" className={'swatch' + (on ? ' on' : '')} onClick={() => (have ? onWear(slot, name) : onBuy({ slot, name, price }))} aria-label={`${name}${have ? (on ? ', wearing' : ', wear') : `, ${price} coins`}`}>
                <i style={{ background: hex(color) }}>{color == null ? '∅' : ''}</i><small>{have ? (on ? 'On' : 'Wear') : <><Icon name="coin" size={14} />{price}</>}</small></button>;
            })}</div>
          </div>
        ))}
        <span className="label">Decorations (place them with Edit town)</span>
        <div className="grid3">{Object.entries(DECOR_SHOP).map(([k, price]) => (
          <button key={k} type="button" className="choice-tile" onClick={() => onBuy({ decor: k, price })}><Icon name={DECOR_ICON[k]} size={28} /><b>{DECOR_NAME[k]}</b><small><Icon name="coin" size={14} /> {price}</small></button>
        ))}</div>
      </Sheet>}
    </main>
  );
}
