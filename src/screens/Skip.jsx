// F6: skipping is earned. A 5-min mission keeps the streak; a reason or "skip anyway" uses the token.
import { toast } from '../feedback.js';
import { useEffect, useState } from 'react';
import { Btn, Kara, TopBar, Check } from '../ui.jsx';
import Demo from './Demo.jsx';
import { pickMissions } from '../data/missions.js';

export function SkipScreen({ checkin, profile, tokenLeft, firstTime, onBack, onMission, onSkip }) {
  const { list, defaultId } = pickMissions(checkin || {}, profile);
  const [reason, setReason] = useState(null); // null = closed, '' = open
  const missions = list.filter((m) => !m.isReason);
  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Skip today?" />
      <div className="card white row-c">
        <Kara size={80} mood="sad" label="Kara, a bit sad" />
        <p className="kara-line grow">{firstTime ? 'Skipping is earned here. Do a 5-minute mission instead and your streak stays.' : 'Five minutes. That’s all I ask.'}</p>
      </div>

      <span className="label">Do a mini mission (keeps your streak)</span>
      <div className="stack tight">
        {missions.map((m) => (
          <button key={m.id} type="button" className={'mission' + (m.id === defaultId ? ' best' : '') + (m.dim ? ' dim' : '')} aria-disabled={m.dim} onClick={() => (m.dim ? toast(`${m.name}: ${m.why}. Pick another one.`, 'warn') : onMission(m.id))}>
            <span className="grow"><b>{m.name}</b><small>{m.why || m.dose}</small></span>
            {m.id === defaultId && <span className="chip green">Kara’s pick</span>}
          </button>
        ))}
      </div>

      <div className="card tint">
        <b>Rest counts too</b>
        <small className="muted">Planned rest days and sharp-pain rest always count, with no token. Switch a future day to rest on your Plan.</small>
      </div>

      {reason === null ? (
        <div className="row2-inline">
          <Btn kind="soft" onClick={() => setReason('')}>Tell a buddy why</Btn>
        </div>
      ) : (
        <div className="card white">
          <label className="label" htmlFor="why">Why are you skipping? It goes in your log.</label>
          <textarea id="why" className="text" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Be honest. Kara won’t judge." />
        </div>
      )}

      <div className="bottom">
        <small className="muted center-text">{tokenLeft ? 'Skipping without a mission uses this week’s free rest token.' : 'No rest token left this week, so skipping ends your streak.'}</small>
        <Btn kind="soft" onClick={() => onSkip(reason || null)}>{reason ? 'Save reason and skip' : 'Skip anyway'}</Btn>
      </div>
    </main>
  );
}

export function MissionScreen({ mission, onBack, onDone }) {
  const total = mission.seconds || 300;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState({});
  useEffect(() => {
    if (!running || left <= 0) return undefined;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left]);
  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Mini mission" />
      <h1>{mission.name}</h1>
      <span className="chip big-chip">{mission.dose}</span>
      {mission.exerciseId && <Demo id={mission.exerciseId} />}
      <div className="timer-card">
        <b className="rest-time small-time">{mm}</b>
        <Btn kind="soft" onClick={() => setRunning(!running)}>{running ? 'Pause' : left < total ? 'Resume' : 'Start timer'}</Btn>
      </div>
      <div className="stack tight">
        {mission.steps.map((s, i) => (
          <button key={i} type="button" aria-pressed={!!done[i]} className={'warm-row' + (done[i] ? ' on' : '')} onClick={() => setDone((d) => ({ ...d, [i]: !d[i] }))}>
            <span className="box">{done[i] && <Check />}</span><span className="grow"><b>{s}</b></span>
          </button>
        ))}
      </div>
      <small className="muted">Honor system. Kara trusts you.</small>
      <div className="bottom"><Btn onClick={() => onDone(left === total ? Math.round(total / 60) : Math.max(1, Math.round((total - left) / 60)))}>I did it</Btn></div>
    </main>
  );
}
