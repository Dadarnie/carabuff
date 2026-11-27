// F15 Activity: 3 rings for any day this week, plus streak cards. Replaces History in v1.
import { Icon, IconTile } from '../icons.jsx';
import { useEffect, useState } from 'react';
import { WEEKDAYS, todayISO, weekStart } from '../plan.js';
import { rings, streak, checkinStreak, MILESTONES } from '../engine/streak.js';
import { weeklyAerobic, WHO, ACTIVITIES, toDist, pace } from '../engine/cardio.js';
import { Btn } from '../ui.jsx';

const addDays = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return todayISO(d); };

function Ring({ r, p, color, track }) {
  const c = 2 * Math.PI * r;
  return <>
    <circle cx="80" cy="80" r={r} fill="none" stroke={track} strokeWidth="15" />
    <circle cx="80" cy="80" r={r} fill="none" stroke={color} strokeWidth="15" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} className="ring" />
  </>;
}

export default function Activity({ db, lvl, xp, tw, badges, onTown, onCardio, onFlex }) {
  const today = todayISO();
  const week = WEEKDAYS.map((l, i) => ({ l, date: addDays(weekStart(), i) }));
  const [sel, setSel] = useState(today);
  const [shown, setShown] = useState(false); // rings start empty, then fill (CSS transition; off with reduced motion)
  useEffect(() => { const t = setTimeout(() => setShown(true), 60); return () => clearTimeout(t); }, []);
  const r = rings(db, sel);
  const st = streak(db, today);
  const statusOf = Object.fromEntries(st.days.map((d) => [d.date, d.status]));
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const counts = new Set(['train', 'mission', 'rest', 'token']);
  const checkSet = new Set(db.checkins.map((c) => c.date));
  const cards = [
    { name: 'Showing up', n: st.current, best: st.best, color: 'var(--green)', bar: last7.map((d) => counts.has(statusOf[d])) },
    { name: 'Daily check-in', n: checkinStreak(db.checkins, today), color: '#B07A00', bar: last7.map((d) => checkSet.has(d)) },
  ];
  const next = MILESTONES.find((m) => st.best < m.day);

  return (
    <main className="screen with-tabs">
      <div><span className="label">Carabuff</span><h1>Activity</h1></div>
      {/* Shortcuts: everything about your progress, one tap away. */}
      <div className="tool-grid four" role="navigation" aria-label="Progress shortcuts">
        <button type="button" className="tool" onClick={onCardio}><IconTile name="run" size={22} /><b>Cardio</b></button>
        <button type="button" className="tool" onClick={onFlex}><IconTile name="camera" size={22} /><b>Photos</b></button>
        <button type="button" className="tool" onClick={onTown}><IconTile name="town" size={22} /><b>Town</b></button>
        <button type="button" className="tool" onClick={() => document.getElementById('badges')?.scrollIntoView({ behavior: 'smooth' })}><IconTile name="badge" size={22} /><b>Badges</b></button>
      </div>
      <div role="tablist" aria-label="Pick a day" className="date-strip">
        {week.map((d) => (
          <button key={d.date} type="button" role="tab" aria-selected={sel === d.date} disabled={d.date > today} className={sel === d.date ? 'on' : ''} onClick={() => setSel(d.date)}>
            <small>{d.l[0]}</small><b>{+d.date.slice(8)}</b><i className={'s-' + (statusOf[d.date] || 'none')} />
          </button>
        ))}
      </div>

      <div className="card white row-c">
        <svg viewBox="0 0 160 160" width="150" height="150" role="img" aria-label={`Move ${r.move} of ${r.moveGoal} minutes, train ${r.trainP * 100}%, check-in ${r.checkP ? 'done' : 'not done'}`}>
          <g transform="rotate(-90 80 80)">
            <Ring r={68} p={shown ? r.moveP : 0} color="#0F5C45" track="#E3F6CF" />
            <Ring r={50} p={shown ? r.trainP : 0} color="#E6A10E" track="#FCEFCF" />
            <Ring r={32} p={shown ? r.checkP : 0} color="#7CC24E" track="#EEF8E2" />
          </g>
        </svg>
        <div className="stack tight">
          <div><small className="ring-l" style={{ color: '#0F5C45' }}>Move</small><b className="ring-v">{r.move}<small> /{r.moveGoal} min</small></b></div>
          <div><small className="ring-l" style={{ color: '#8A5A00' }}>Train</small><b className="ring-v">{r.trainP === 1 ? 'Done' : r.trainP ? 'Mission' : '—'}</b></div>
          <div><small className="ring-l" style={{ color: '#3F7A1F' }}>Check-in</small><b className="ring-v">{r.checkP ? 'Done' : '—'}</b></div>
        </div>
      </div>

      {/* F26: cardio this week against the WHO target, and the day's logged activities. */}
      {(() => {
        const wk = weekStart(), end = addDays(wk, 6);
        const mins = Math.round(weeklyAerobic(db.cardio, wk, end));
        const day = (db.cardio || []).filter((c) => c.date === sel);
        const u = db.profile.dist || ((db.profile.units || 'kg') === 'lb' ? 'mi' : 'km');
        return (
          <div className="card white tight tone-cardio">
            <div className="row-sb"><b>Cardio this week</b><small>{mins} / {WHO[0]}–{WHO[1]} min</small></div>
            <span className="xp-bar"><i style={{ width: `${Math.min(100, Math.round((mins / WHO[0]) * 100))}%` }} /></span>
            {day.map((c, i) => <small key={i}><Icon name={ACTIVITIES.find((a) => a[0] === c.activity)?.[2]} size={16} /> {ACTIVITIES.find((a) => a[0] === c.activity)?.[1]} · {c.minutes} min{c.km ? ` · ${Math.round(toDist(c.km, u) * 100) / 100} ${u} · ${pace(c.minutes, c.km, u)}` : ''}{c.note ? ` · ${c.note}` : ''}</small>)}
            <Btn kind="soft" onClick={onCardio}>+ Log a walk, run or ride</Btn>
          </div>
        );
      })()}

      <button type="button" className="card white row-c flex-entry" onClick={onFlex}>
        <IconTile name="flex" size={26} />
        <span className="grow"><b>Flex poses & progress photos</b><small className="muted">{(db.photoLog || []).length ? `${db.photoLog.length} photos · stay on this phone` : '4 poses, a 5-second timer, same spot each month'} ›</small></span>
      </button>

      <b className="big2">Streaks</b>
      {cards.map((c) => (
        <div key={c.name} className="card white row-c">
          <div className="grow"><b>{c.name}</b>
            <div className="bar7" aria-hidden="true">{c.bar.map((on, i) => <span key={i} style={{ background: on ? c.color : '#E3EFD6' }} />)}</div>
          </div>
          <div className="count"><b>{c.n}</b><small>{c.best != null ? `days · best ${c.best}` : 'days'}</small></div>
        </div>
      ))}
      {next && <small className="muted">{next.day - st.best} more {next.day - st.best === 1 ? 'day' : 'days'} to the “{next.name}” badge.</small>}
      {!st.tokenLeft && <small className="muted">This week’s rest token is used.</small>}

      <button type="button" className="card hero town-card" onClick={onTown}>
        <span className="eyebrow light">Your town</span>
        <b className="big2">{tw.built} of {tw.list.length} built</b>
        <span className="on-green small">Level {lvl.level} · {lvl.title} · {xp} XP total ›</span>
      </button>

      <b className="big2" id="badges">Badges</b>
      <div className="badges">
        {badges.map((b) => <span key={b.id} className={'badge-pill' + (b.earned ? ' on' : '')}>{b.earned && <Icon name="star" size={16} />} {b.name}</span>)}
      </div>
    </main>
  );
}
