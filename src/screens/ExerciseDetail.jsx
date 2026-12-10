// One exercise, full screen (Hevy-style idea, Carabuff look): Summary (demo, muscles, progress chart by
// metric and time range, personal records), History (every past day's sets) and How to.
import { useState } from 'react';
import { TopBar } from '../ui.jsx';
import { BY_ID } from '../data/exercises.js';
import { METRICS, metricSeries, records, exerciseLog } from '../engine/lifts.js';
import { Chart } from './Stats.jsx';
import Demo from './Demo.jsx';

const RANGES = [['3m', 'Last 3 months', 91], ['1y', 'Year', 365], ['all', 'All time', 0]];
const back = (days) => (days ? new Date(Date.now() - days * 86400000).toISOString().slice(0, 10) : null);
const nice = (iso) => new Date(iso + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export default function ExerciseDetail({ id, sessions, units = 'kg', onBack }) {
  const ex = BY_ID[id];
  const [tab, setTab] = useState('summary');
  const [metric, setMetric] = useState('heaviest');
  const [range, setRange] = useState('3m');
  const k = units === 'lb' ? 2.20462 : 1;
  const fmt = (m, v) => (m === 'reps' ? `${v} reps` : `${Math.round(v * k * 10) / 10} ${units}`);
  const pts = metricSeries(sessions, id, metric, back(RANGES.find((r) => r[0] === range)[2])).map((p) => ({ ...p, value: metric === 'reps' ? p.value : Math.round(p.value * k * 10) / 10 }));
  const rec = records(sessions, id);
  const log = exerciseLog(sessions, id);

  return (
    <main className="screen ex-detail">
      <TopBar onBack={onBack} title={ex.name} />
      <div className="ach-tabs three" role="tablist">
        {[['summary', 'Summary'], ['history', 'History'], ['how', 'How to']].map(([t, n]) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{n}</button>)}
      </div>

      {tab === 'summary' && <>
        <div className="card white tight ex-hero">
          <Demo id={id} />
          <b className="big2">{ex.name}</b>
          <small className="muted">Primary: <b className="cap">{ex.muscle}</b>{ex.secondary?.length ? <> · Secondary: <span className="cap">{ex.secondary.join(', ')}</span></> : null}</small>
        </div>
        <div className="card white tight">
          <div className="row-sb">
            <b className="big2">{pts.length ? (metric === 'reps' ? `${pts.at(-1).value} reps` : `${pts.at(-1).value} ${units}`) : '–'} <small className="volt">{pts.length ? nice(pts.at(-1).date) : ''}</small></b>
            <select className="field mini-select" aria-label="Time range" value={range} onChange={(e) => setRange(e.target.value)}>{RANGES.map(([r, n]) => <option key={r} value={r}>{n}</option>)}</select>
          </div>
          <Chart points={pts} unit={metric === 'reps' ? 'reps' : units} />
          <div className="pill-scroll" role="group" aria-label="Chart metric">
            {METRICS.map(([m, n]) => <button key={m} type="button" aria-pressed={metric === m} className={'pill' + (metric === m ? ' on' : '')} onClick={() => setMetric(m)}>{n}</button>)}
          </div>
        </div>
        <span className="label">Personal records</span>
        <div className="card white tight">
          {METRICS.map(([m, n]) => <div key={m} className="row-sb rec-row"><span>{n}</span><b>{rec[m] ? fmt(m, rec[m].value) : '–'}{rec[m] && <small className="muted"> · {nice(rec[m].date)}</small>}</b></div>)}
        </div>
      </>}

      {tab === 'history' && (log.length ? log.map((d) => (
        <div key={d.date} className="card white tight">
          <b>{nice(d.date)}</b>
          {d.sets.map((s, i) => <div key={i} className="row-sb hist-set"><span className="set-n">{i + 1}</span><span className="grow">{s.weight ? `${Math.round(s.weight * k * 10) / 10} ${units} × ${s.reps}` : `${s.reps} reps`}</span>{s.rpe && <small className="muted">RPE {s.rpe}</small>}</div>)}
        </div>
      )) : <small className="muted">No sets logged yet. Do it once and it shows up here.</small>)}

      {tab === 'how' && <div className="card white tight">
        <Demo id={id} />
        <ol className="how">{ex.how.map((h) => <li key={h}>{h}</li>)}</ol>
        <p><b>Cues:</b> {ex.cues.join(' ')}</p>
        <p><b>Common mistake:</b> {ex.mistake}</p>
      </div>}
    </main>
  );
}
