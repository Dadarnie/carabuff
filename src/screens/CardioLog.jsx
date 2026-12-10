// F26: log a walk, run, ride and more. Duration is the only required field; distance gives a pace.
// Counts as showing up (streak), fills the Move ring and adds to the weekly WHO target (150–300 min).
import { Icon } from '../icons.jsx';
import { useState } from 'react';
import { Btn, TopBar, Pill } from '../ui.jsx';
import { activityOrder, pace, fromDist, weeklyAerobic, WHO } from '../engine/cardio.js';
import { todayISO, weekStart } from '../plan.js';
import { GPS_ACTIVITIES } from '../engine/gps.js';
import { lazy, Suspense } from 'react';
const CardioTrack = lazy(() => import('./CardioTrack.jsx'));

export default function CardioLog({ db, onBack, onSave }) {
  const p = db.profile;
  const u = p.dist || ((p.units || 'kg') === 'lb' ? 'mi' : 'km');
  const list = activityOrder(db.cardio);
  const [activity, setActivity] = useState(list[0][0]);
  const [minutes, setMinutes] = useState(30);
  const [dist, setDist] = useState('');
  const [effort, setEffort] = useState('moderate');
  const [rpe, setRpe] = useState(6);
  const [note, setNote] = useState('');
  const km = dist ? fromDist(+dist, u) : null;
  const wk = weekStart();
  const end = todayISO(new Date(Date.parse(wk + 'T12:00') + 6 * 86400000));
  const done = Math.round(weeklyAerobic(db.cardio, wk, end));
  const [gps, setGps] = useState(false);
  const label = list.find((a) => a[0] === activity)?.[1] || 'Workout';
  if (gps) return <Suspense fallback={<main className="screen" />}><CardioTrack activity={activity} label={label} unit={u} onBack={() => setGps(false)} onSave={onSave} /></Suspense>;

  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Log cardio" />
      <h1>What did you do?</h1>
      <div role="radiogroup" aria-label="Activity" className="grid3">
        {list.map(([id, label, icon]) => (
          <button key={id} type="button" role="radio" aria-checked={activity === id} className={'choice-tile' + (activity === id ? ' on' : '')} onClick={() => setActivity(id)}>
            <Icon name={icon} size={28} /><b>{label}</b>
          </button>
        ))}
      </div>

      {GPS_ACTIVITIES.includes(activity) && <button type="button" className="card hero gps-start" onClick={() => setGps(true)}>
        <Icon name="run" size={40} /><span className="grow"><b className="big2">Track {label.toLowerCase()} with GPS</b><small className="on-green">Live map and pace</small></span>
      </button>}
      {GPS_ACTIVITIES.includes(activity) && <span className="label">Or log it by hand</span>}
      <div className="card white tight">
        <div className="row-sb"><b>Time</b>
          <span className="stepper"><button type="button" aria-label="5 minutes less" onClick={() => setMinutes((m) => Math.max(5, m - 5))}>−</button><b>{minutes} min</b><button type="button" aria-label="5 minutes more" onClick={() => setMinutes((m) => m + 5)}>+</button></span>
        </div>
        <label className="row-sb"><b>Distance</b>
          <span className="row-c"><input className="field dist-input" inputMode="decimal" placeholder="0.0" aria-label={`Distance in ${u}`} value={dist} onChange={(e) => setDist(e.target.value.replace(/[^0-9.]/g, ''))} /><b>{u}</b></span>
        </label>
        {km > 0 && <small className="coach">Pace {pace(minutes, km, u)}</small>}
      </div>

      {p.advanced
        ? <label className="card white tight"><div className="row-sb"><b>Effort (RPE)</b><b>{rpe}</b></div><input type="range" min="1" max="10" value={rpe} onChange={(e) => setRpe(+e.target.value)} aria-label="Effort, RPE 1 to 10" /></label>
        : <div className="row-c wrap"><span className="label">Effort</span>{['easy', 'moderate', 'hard'].map((e) => <Pill key={e} on={effort === e} onClick={() => setEffort(e)}>{e}</Pill>)}</div>}

      <input className="field" placeholder="Note (optional)" aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} />

      <div className="card tint tight tone-cardio">
        <div className="row-sb"><b>This week</b><small>{done} / {WHO[0]} min</small></div>
        <span className="xp-bar"><i style={{ width: `${Math.min(100, Math.round((done / WHO[0]) * 100))}%` }} /></span>
      </div>

      <div className="bottom">
        <Btn onClick={() => onSave({ date: todayISO(), activity, minutes, ...(km > 0 ? { km: Math.round(km * 1000) / 1000 } : {}), effort: p.advanced ? (rpe >= 8 ? 'hard' : rpe <= 4 ? 'easy' : 'moderate') : effort, ...(p.advanced ? { rpe } : {}), ...(note.trim() ? { note: note.trim() } : {}) })}>
          Save {minutes} min
        </Btn>
      </div>
    </main>
  );
}
