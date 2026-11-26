// F2: this week's plan. Tap a future day to switch it between training and planned rest.
import { toast } from '../feedback.js';
import { useState } from 'react';
import { Btn, Check } from '../ui.jsx';
import { buildICS } from '../io.js';
import { download } from './Settings.jsx';
import { WEEKDAYS, dayFor, minutes, keyForWeekday, weekdayIndex } from '../plan.js';

export default function PlanScreen({ db, weekKey, doneDays, onToggle, onHome, first, onSplits, onCardio, onForSomeone, onFind }) {
  const today = weekdayIndex();
  const [time, setTime] = useState('18:00');
  const [saved, setSaved] = useState(false);
  const ov = db.overrides[weekKey] || {};
  return (
    <main className="screen with-tabs">
      <div className="row-sb">
        <div><span className="label">This week</span><h1>Your plan</h1></div>
        <span className="row-c"><span className="chip ink">{db.plan.name}</span><button type="button" className="round" aria-label="Find anything" title="Find anything" onClick={onFind}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button></span>
      </div>
      {/* Training tools in one place: big, labelled tiles instead of buttons spread over screens. */}
      {!first && <div className="tool-grid" role="navigation" aria-label="Training tools">
        <button type="button" className="tool" onClick={onSplits}><span aria-hidden="true">🗂️</span><b>My splits</b><small>Edit or build your own</small></button>
        <button type="button" className="tool" onClick={onCardio}><span aria-hidden="true">🏃</span><b>Log cardio</b><small>Walk, run, ride</small></button>
        <button type="button" className="tool" onClick={onForSomeone}><span aria-hidden="true">💚</span><b>Plan for family</b><small>Mom, dad, a friend</small></button>
        <button type="button" className="tool" onClick={() => document.getElementById('remind-time')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><span aria-hidden="true">📅</span><b>Calendar</b><small>Add reminders</small></button>
      </div>}
      <div className="stack tight">
        {WEEKDAYS.map((wd, i) => {
          const key = keyForWeekday(db.plan, i, ov);
          const day = dayFor(key, db.sessions);
          const done = doneDays.has(i);
          const future = i > today;
          const rest = !day;
          return (
            <button key={wd} type="button" className={'plan-row' + (rest ? ' rest' : '') + (i === today ? ' today' : '')} aria-disabled={!future} onClick={() => { if (!future) { toast(i === today ? 'Today can’t be switched. Check in, or use “Can’t today?” on Home.' : 'Past days can’t change.', 'info'); return; } onToggle(i, rest ? 'train' : 'rest'); toast(`${wd} is now ${rest ? 'a training day' : 'a rest day'}.`, 'success'); }} aria-label={`${wd}: ${rest ? 'Rest day' : day.title}${future ? ', tap to switch' : ''}`}>
              <span className="badge">{wd}</span>
              <span className="grow"><b>{rest ? 'Rest day' : day.title}</b><small>{rest ? 'Planned rest · counts for streak' : `${day.items.length} exercises · ${minutes(day)} min`}</small></span>
              {done && <span className="done-dot"><Check size={16} /></span>}
              {i === today && !done && <span className="chip green">Today</span>}
            </button>
          );
        })}
      </div>
      <small className="muted">Tap a future day to switch it between training and rest.</small>
      <div className="card white">
        <b>Reminders</b>
        <div className="row-c wrap">
          <label className="label" htmlFor="remind-time">Usual training time</label>
          <input id="remind-time" type="time" className="time-input" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <Btn kind="soft" onClick={() => { download('carabuff-plan.ics', buildICS(db.plan, weekKey, time), 'text/calendar'); setSaved(true); }}>Add reminders to my calendar</Btn>
        {saved && <small className="coach" role="status">Open the downloaded file to add it to your calendar. It reminds you 1 hour before.</small>}
      </div>
      {first && <div className="bottom"><Btn onClick={onHome}>Looks good, go home</Btn></div>}
    </main>
  );
}
