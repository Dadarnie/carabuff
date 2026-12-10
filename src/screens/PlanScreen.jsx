// F2: this week's plan. Each future day has its own Train / Rest switch; each row says which muscles it works,
// and tips under the week point out overlap and too many days in a row.
import { Icon, IconTile } from '../icons.jsx';
import { useState } from 'react';
import { Btn, Check } from '../ui.jsx';
import { buildICS } from '../io.js';
import { download } from './Settings.jsx';
import { BY_ID } from '../data/exercises.js';
import { weekTips } from '../engine/weektips.js';
import { WEEKDAYS, dayFor, minutes, keyForWeekday, weekdayIndex } from '../plan.js';

const musclesOf = (day) => [...new Set((day?.items || []).map((i) => BY_ID[i.id]?.muscle).filter(Boolean))];
// Muscles a day really trains (2+ exercises), so one deadlift on leg day doesn't count as a back day.
const mainMuscles = (day) => { const n = {}; for (const i of day?.items || []) { const m = BY_ID[i.id]?.muscle; if (m) n[m] = (n[m] || 0) + 1; } return Object.keys(n).filter((m) => n[m] >= 2); };

export default function PlanScreen({ db, weekKey, doneDays, onToggle, onHome, first, onSplits, onCoach, onCardio, onForSomeone, onFind }) {
  const today = weekdayIndex();
  const [time, setTime] = useState('18:00');
  const [saved, setSaved] = useState(false);
  const ov = db.overrides[weekKey] || {};
  const days = WEEKDAYS.map((wd, i) => { const key = keyForWeekday(db.plan, i, ov); return { wd, i, key, day: dayFor(key, db.sessions) }; });
  const train = days.filter((d) => d.day);
  const byKey = Object.fromEntries(train.map((d) => [d.key, mainMuscles(d.day)]));
  const tips = weekTips(train.map((d) => d.i), train.map((d) => d.key), (k) => byKey[k] || []);

  return (
    <main className="screen with-tabs">
      <div className="row-sb">
        <div><span className="label">This week</span><h1>Your plan</h1></div>
        <button type="button" className="round" aria-label="Find anything" title="Find anything" onClick={onFind}><Icon name="search" size={24} /></button>
      </div>
      <div className="card white tight">
        <div className="row-sb"><b>{db.plan.name}</b><small className="muted">{train.length} training · {7 - train.length} rest</small></div>
        <div className="week-strip" aria-hidden="true">{days.map((d) => <span key={d.i} className={(d.day ? 'on' : '') + (d.i === today ? ' today' : '')}>{d.wd[0]}</span>)}</div>
        {tips.map((t) => <div key={t.text} className={'tip ' + t.kind}>{t.kind === 'good' ? '✅' : t.kind === 'warn' ? '⚠️' : '💡'} {t.text}</div>)}
      </div>

      <div className="stack tight">
        {days.map(({ wd, i, day }) => {
          const done = doneDays.has(i), future = i > today, rest = !day;
          return (
            <div key={wd} className={'plan-row' + (rest ? ' rest' : '') + (i === today ? ' today' : '')}>
              <span className="badge">{wd}</span>
              <span className="grow">
                <b>{rest ? 'Rest day' : day.title}</b>
                {!rest && <small>{day.items.length} exercises · {minutes(day)} min</small>}
                {!rest && <span className="muscle-chips">{musclesOf(day).map((m) => <i key={m}>{m}</i>)}</span>}
              </span>
              {done && <span className="done-dot" aria-label="Done"><Check size={16} /></span>}
              {i === today && !done && <span className="chip green">Today</span>}
              {future && <div role="group" aria-label={`${wd}: train or rest`} className="seg mini">
                <button type="button" aria-pressed={!rest} className={!rest ? 'on' : ''} onClick={() => rest && onToggle(i, 'train')}>Train</button>
                <button type="button" aria-pressed={rest} className={rest ? 'on' : ''} onClick={() => !rest && onToggle(i, 'rest')}>Rest</button>
              </div>}
            </div>
          );
        })}
      </div>

      {/* Training tools in one place: big, labelled tiles. */}
      {!first && <div className="tool-grid" role="navigation" aria-label="Training tools">
        <button type="button" className="tool" onClick={onSplits}><IconTile name="splits" size={24} /><b>My splits</b></button>
        <button type="button" className="tool" onClick={onCoach}><IconTile name="star" size={24} /><b>Coach</b></button>
        <button type="button" className="tool" onClick={onCardio}><IconTile name="run" size={24} /><b>Log cardio</b></button>
        <button type="button" className="tool" onClick={onForSomeone}><IconTile name="family" size={24} /><b>For family</b></button>
      </div>}

      <div className="card white">
        <b>Reminders</b>
        <div className="row-c wrap">
          <label className="label" htmlFor="remind-time">Usual training time</label>
          <input id="remind-time" type="time" className="time-input" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <Btn kind="soft" onClick={() => { download('carabuff-plan.ics', buildICS(db.plan, weekKey, time), 'text/calendar'); setSaved(true); }}>Add reminders to my calendar</Btn>
        {saved && <small className="coach" role="status">Open the file to add it. Reminds you 1 hour before.</small>}
      </div>
      {first && <div className="bottom"><Btn onClick={onHome}>Looks good, go home</Btn></div>}
    </main>
  );
}
