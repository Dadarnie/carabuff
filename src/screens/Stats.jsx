// F17: Stats. Estimated 1RM chart per lift, personal bests, weekly sets per muscle, and the training block (deload weeks).
import { useState, lazy, Suspense } from 'react';
const ExerciseDetail = lazy(() => import('./ExerciseDetail.jsx'));
import { TopBar } from '../ui.jsx';
import { BY_ID } from '../data/exercises.js';
import { todayISO } from '../plan.js';
import { liftSeries, trackedLifts, weeklyVolume, block } from '../engine/stats.js';

const GROUPS = ['legs', 'back', 'chest', 'shoulders', 'arms', 'core'];

export function Chart({ points, unit }) {
  if (points.length < 2) return <small className="muted">Log this lift on two different days to see a line.</small>;
  const W = 320, H = 140, P = 24;
  const vs = points.map((p) => p.value), lo = Math.min(...vs) * 0.95, hi = Math.max(...vs) * 1.05;
  const x = (i) => P + (i * (W - 2 * P)) / (points.length - 1);
  const y = (v) => H - P - ((v - lo) / (hi - lo || 1)) * (H - 2 * P);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Estimated 1RM from ${vs[0]} to ${vs.at(-1)} ${unit}`}>
      <polyline fill="none" stroke="#C8FF00" strokeWidth="3" points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} />
      {points.map((p, i) => <circle key={p.date} cx={x(i)} cy={y(p.value)} r="4" fill="#C8FF00" />)}
      <text x={P} y={14} fontSize="11" fill="currentColor">{Math.round(hi)} {unit}</text>
      <text x={P} y={H - 6} fontSize="11" fill="currentColor">{points[0].date.slice(5)}</text>
      <text x={W - P} y={H - 6} fontSize="11" fill="currentColor" textAnchor="end">{points.at(-1).date.slice(5)}</text>
    </svg>
  );
}

export default function Stats({ db, onBack }) {
  const today = todayISO();
  const lifts = trackedLifts(db.sessions);
  const [lift, setLift] = useState(lifts[0] || null);
  const unit = db.profile.units === 'lb' ? 'lb' : 'kg';
  const series = lift ? liftSeries(db.sessions, lift) : [];
  const vol = weeklyVolume(db.sessions, BY_ID, today, 8);
  const max = Math.max(20, ...vol.flatMap((w) => Object.values(w.sets)));
  const b = block(db.sessions, db.checkins, today);
  const [open, setOpen] = useState(false);
  const best = series.length ? Math.max(...series.map((p) => p.value)) : 0;

  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Stats" />
      <div className={'card white tight'}>
        <b>Training block · week {b.week} of 4{b.deload ? ' · deload' : ''}</b>
        <small className="muted">{b.why}</small>
      </div>

      <div className="card white tight">
        <b>Estimated 1RM</b>
        {lifts.length ? <>
          <select className="field" aria-label="Pick a lift" value={lift || ''} onChange={(e) => setLift(e.target.value)}>
            {lifts.map((id) => <option key={id} value={id}>{BY_ID[id]?.name || id}</option>)}
          </select>
          <Chart points={series} unit={unit} />
          <button type="button" className="link" onClick={() => setOpen(true)}>All charts, records and history ›</button>
          {best > 0 && <small>Best estimate: <b>{best} {unit}</b> · {series.length} days logged</small>}
          <small className="muted">Estimate from your best set.</small>
        </> : <small className="muted">Log a lift with weight to see your progress here.</small>}
      </div>

      <div className="card white tight">
        <b>Sets per muscle, last 8 weeks</b>
        <small className="muted">Aim for 10–20 sets a week.</small>
        {GROUPS.map((g) => (
          <div key={g} className="row-c" style={{ gap: 6, alignItems: 'flex-end' }}>
            <span style={{ width: 72, textTransform: 'capitalize' }}>{g}</span>
            {vol.map((w, i) => {
              const n = w.sets[g] || 0;
              return <span key={w.week} title={`${w.week}: ${n} sets`} style={{ width: 14, height: Math.max(2, (n / max) * 48), background: '#C8FF00', opacity: i === vol.length - 1 ? 1 : 0.35, borderRadius: 3 }} />;
            })}
            <small>{vol.at(-1).sets[g] || 0}</small>
          </div>
        ))}
      </div>
      {open && lift && <div className="full-over"><Suspense fallback={null}><ExerciseDetail id={lift} sessions={db.sessions} units={unit} onBack={() => setOpen(false)} /></Suspense></div>}
    </main>
  );
}
