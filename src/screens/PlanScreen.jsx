// F2: this week's plan. Tap a future day to switch it between training and planned rest.
import { Btn, Check } from '../ui.jsx';
import { WEEKDAYS, dayFor, minutes, keyForWeekday, weekdayIndex } from '../plan.js';

export default function PlanScreen({ db, weekKey, doneDays, onToggle, onHome, first }) {
  const today = weekdayIndex();
  const ov = db.overrides[weekKey] || {};
  return (
    <main className="screen with-tabs">
      <div className="row-sb">
        <div><span className="label">This week</span><h1>Your plan</h1></div>
        <span className="chip ink">{db.plan.name}</span>
      </div>
      <div className="stack tight">
        {WEEKDAYS.map((wd, i) => {
          const key = keyForWeekday(db.plan, i, ov);
          const day = dayFor(key, db.sessions);
          const done = doneDays.has(i);
          const future = i > today;
          const rest = !day;
          return (
            <button key={wd} type="button" className={'plan-row' + (rest ? ' rest' : '') + (i === today ? ' today' : '')} disabled={!future} onClick={() => onToggle(i, rest ? 'train' : 'rest')} aria-label={`${wd}: ${rest ? 'Rest day' : day.title}${future ? ', tap to switch' : ''}`}>
              <span className="badge">{wd}</span>
              <span className="grow"><b>{rest ? 'Rest day' : day.title}</b><small>{rest ? 'Planned rest · counts for streak' : `${day.items.length} exercises · ${minutes(day)} min`}</small></span>
              {done && <span className="done-dot"><Check size={16} /></span>}
              {i === today && !done && <span className="chip green">Today</span>}
            </button>
          );
        })}
      </div>
      <small className="muted">Tap a future day to switch it between training and rest.</small>
      {first && <div className="bottom"><Btn onClick={onHome}>Looks good, go home</Btn></div>}
    </main>
  );
}
