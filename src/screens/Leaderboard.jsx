// Ranks: a weekly friends leaderboard by share code (no server). Points come from showing up, so effort wins,
// not kilos. Share your code in any chat; paste a friend's code to add them. A new week, a new code.
import { useState } from 'react';
import { Btn, TopBar, Kara } from '../ui.jsx';
import { Icon } from '../icons.jsx';
import { toast, fx } from '../feedback.js';
import { Avatar2D } from './Avatar2D.jsx';
import { myCode, parseCode, board } from '../engine/leaders.js';

export default function Leaderboard({ db, me, week, sizes, onBack, onName, onAdd, onRemove }) {
  const [paste, setPaste] = useState('');
  const [err, setErr] = useState('');
  const [name, setName] = useState(db.profile.name || '');
  const code = myCode(me);
  const { ranked, stale } = board(me, db.friends || [], week);

  const share = async () => {
    const text = `Train with me on Carabuff! My code for this week: ${code}`;
    try {
      if (navigator.share) await navigator.share({ title: 'My Carabuff code', text });
      else { await navigator.clipboard.writeText(code); toast('Code copied. Paste it in your chat.', 'success'); }
      fx('success');
    } catch { /* cancelled */ }
  };
  const add = () => {
    try { const f = parseCode(paste); if (f.id === me.id) throw new Error('That’s your own code.'); onAdd(f); setPaste(''); setErr(''); fx('success'); toast(`${f.name} added.`, 'success'); }
    catch (e) { setErr(e.message); fx('error'); }
  };

  if (!db.profile.name) return (
    <main className="screen">
      <TopBar onBack={onBack} title="Ranks" />
      <div className="center-col stack"><Kara size={120} mood="cheering" label="" /><h1>Pick a name</h1><p className="sub">Friends see this on the board. Nothing else about you is shared.</p></div>
      <input className="field big-field" placeholder="e.g. Juan" aria-label="Your name for the board" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} />
      <div className="bottom"><Btn blocked={name.trim() ? null : 'Type a name first.'} onClick={() => onName(name.trim())}>Save name</Btn></div>
    </main>
  );

  return (
    <main className="screen ranks">
      <TopBar onBack={onBack} title="Ranks" />
      <div className="row-sb"><h1 className="game-title">This week</h1><span className="chip">Points = showing up</span></div>
      <ol className="board">
        {ranked.map((r) => (
          <li key={r.id} className={'board-row' + (r.you ? ' you' : '') + (r.rank <= 3 ? ' top' + r.rank : '')}>
            <span className="rank">{r.rank <= 3 ? <Icon name={r.rank === 1 ? 'badge' : 'star'} size={26} tone={r.rank === 1 ? 'reward' : r.rank === 2 ? 'neutral' : 'alert'} /> : r.rank}</span>
            <Avatar2D sizes={r.you ? sizes : {}} avatar={r.avatar} size={34} />
            <span className="grow"><b>{r.you ? `${r.name} (you)` : r.name}</b><small>{r.days}/7 days · level {r.level} · {r.streak}-day streak</small></span>
            <b className="pts">{r.points}</b>
            {!r.you && <button type="button" className="mini" aria-label={`Remove ${r.name}`} onClick={() => onRemove(r.id)}>✕</button>}
          </li>
        ))}
      </ol>
      {ranked.length === 1 && <small className="muted">Just you so far. Share your code with friends or family to race this week.</small>}
      {stale.length > 0 && <small className="muted">Waiting for this week’s code from: {stale.map((f) => f.name).join(', ')}.</small>}

      <div className="card white tight">
        <b className="row-c"><Icon name="family" size={22} /> Race your friends</b>
        <small className="muted">Send your code in any chat. Codes change every week, so share a fresh one on Monday.</small>
        <code className="share-code">{code}</code>
        <Btn onClick={share}>Share my code</Btn>
      </div>
      <div className="card white tight">
        <b>Add a friend’s code</b>
        <textarea className="field" rows="2" placeholder="Paste a code that starts with CB1." aria-label="Friend's code" value={paste} onChange={(e) => { setPaste(e.target.value); setErr(''); }} />
        {err && <small className="err" role="alert">{err}</small>}
        <Btn kind="soft" blocked={paste.trim() ? null : 'Paste a code first.'} onClick={add}>Add friend</Btn>
      </div>
      <small className="muted">Honor system, like the rest of Carabuff. Online leagues come later.</small>
    </main>
  );
}
