// Notifications inbox (the bell): what needs you now, then recent wins. Tap one to go there.
import { Icon } from '../icons.jsx';
import { TopBar, Kara } from '../ui.jsx';

const ICON = { warn: 'flame', info: 'voice', reward: 'star' };

export default function Inbox({ list, onBack, onGo }) {
  const now = list.filter((a) => !a.past), past = list.filter((a) => a.past);
  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Notifications" />
      {list.length === 0 && (
        <div className="center-col empty">
          <Kara size={110} mood="resting" label="Kara resting" />
          <b>All caught up</b>
          <small className="muted">Reminders, badges and level-ups show up here.</small>
        </div>
      )}
      {now.length > 0 && <span className="label">Now</span>}
      {now.map((a) => (
        <button key={a.id} type="button" className={'note ' + a.tone} onClick={() => onGo(a.go)}>
          <span className="note-icon" aria-hidden="true"><Icon name={ICON[a.tone] || 'voice'} size={24} /></span>
          <span className="grow"><b>{a.title}</b><small>{a.body}</small></span>
          <span className="note-go" aria-hidden="true">›</span>
        </button>
      ))}
      {past.length > 0 && <span className="label">Recent</span>}
      {past.map((a, i) => (
        <div key={a.id + "-" + i} className="note past">
          <span className="note-icon" aria-hidden="true"><Icon name={ICON[a.tone] || 'star'} size={24} /></span>
          <span className="grow"><b>{a.title}</b><small>{a.body}{a.at ? ` · ${new Date(a.at).toLocaleDateString('en', { month: 'short', day: 'numeric' })}` : ''}</small></span>
        </div>
      ))}
    </main>
  );
}
