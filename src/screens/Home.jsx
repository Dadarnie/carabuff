// Home, layer 1 (rule zero): today's workout, the streak, Kara, one main button. "Skip?" is a small link.
import { Btn, Kara, Check } from '../ui.jsx';
import { WEEKDAYS, minutes, weekdayIndex, todayISO } from '../plan.js';
import { karaSay, karaStats } from '../data/kara.js';
import { Avatar2D } from './Avatar2D.jsx';
import { GROUPS } from '../engine/avatar.js';

export default function Home({ db, day, doneToday, todayStatus, st, milestone, backupDue, onStart, onSkip, onMilestoneSeen, onSettings, lvl, avatarSizes, onTown }) {
  const now = new Date();
  const hour = now.getHours();
  const p = db.profile;
  const missionToday = db.missions.some((m) => m.date === todayISO(now));
  const state = doneToday ? 'done' : todayStatus === 'token' || todayStatus === 'missed' ? 'skipped' : day ? 'train' : 'rest';
  const early = st.best < 90;
  const moment = { done: missionToday ? 'streakSaved' : 'done', skipped: 'skip', rest: 'restDay', train: early ? 'early' : 'gymDay' }[state];
  const say = milestone ? { mood: 'cheering', line: milestone.line } : karaSay(moment, { voice: p.voice, gentleMode: p.gentleMode, date: todayISO(now) });
  const stats = karaStats(db.sessions.length, st.days);
  const byDate = Object.fromEntries(st.days.map((d) => [d.date, d.status]));
  const today = weekdayIndex(now);

  return (
    <main className="screen with-tabs">
      <div className="row-sb">
        <div>
          <span className="label">{now.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}</h1>
        </div>
        <div className="row-c">
          <div className={'streak' + (st.current ? '' : ' cold')} aria-label={`${st.current} day streak`}>
            <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M9 1 C13 6 17 9 17 14 C17 18.5 13.5 21 9 21 C4.5 21 1 18.5 1 14 C1 11 3 8.5 5 7 C5 10 6.5 11.5 8 12 C7 8 8 4 9 1Z" fill="currentColor" /></svg>
            <b>{st.current}</b>
          </div>
          <button type="button" className="round" aria-label="Settings" onClick={onSettings}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
          </button>
        </div>
      </div>

      <div className={'card row-c ' + (milestone ? 'celebrate' : 'white')}>
        <Kara size={86} mood={say.mood} level={lvl.level} label={`Kara, ${say.mood}`} />
        <div className="grow">
          <b>{milestone ? `Badge: ${milestone.name}` : early ? `Day ${Math.max(1, st.current)} of 90` : 'Kara'}</b>
          <p className="kara-line">{say.line}</p>
          {milestone ? <button type="button" className="link" onClick={onMilestoneSeen}>Thanks, Kara</button>
            : !p.gentleMode && <small className="muted">Strength {stats.strength} · Mood {stats.mood}%</small>}
          {db.sessions.length > 0 && !milestone && <div className="xp" aria-label={`Level ${lvl.level}, ${lvl.into} of ${lvl.need} XP`}>
            <small><b>Level {lvl.level} · {lvl.title}</b> {lvl.into} / {lvl.need} XP</small>
            <span className="xp-bar"><i style={{ width: `${Math.round((lvl.into / lvl.need) * 100)}%` }} /></span>
          </div>}
        </div>
      </div>

      {avatarSizes && db.profile.avatar && (
        <button type="button" className="card white row-c avatar-card" onClick={onTown} aria-label="Your avatar and town">
          <Avatar2D sizes={avatarSizes} avatar={db.profile.avatar} size={54} />
          <span className="grow"><b>Your body is growing</b><small className="muted">{GROUPS.filter((g) => avatarSizes[g].level > 0).length} of 6 muscle groups trained · see your town ›</small></span>
        </button>
      )}

      {backupDue && <button type="button" className="card tint row-c backup-nudge" onClick={onSettings}><b className="grow">Back up your data</b><small className="muted">It only lives on this phone ›</small></button>}

      <section className="card hero">
        <span className="eyebrow light">Today</span>
        {state === 'train' && <>
          <b className="big">{p.gentleMode ? 'Today’s movement' : day.title}</b>
          <span className="on-green">{day.items.length} {p.gentleMode ? 'easy moves' : 'exercises'} · about {minutes(day)} min</span>
        </>}
        {state === 'rest' && <b className="big">Rest day</b>}
        {state === 'done' && <b className="big">Done <Check /></b>}
        {state === 'skipped' && <b className="big">Skipped</b>}
        <div className="week-strip" aria-label="This week">
          {WEEKDAYS.map((d, i) => {
            const s = byDate[st.week[i]] || 'future';
            return (
              <span key={d} className={(i === today ? 'today ' : '') + 's-' + s}>
                <small>{d[0]}</small>
                <i>{['train', 'mission'].includes(s) ? <Kara size={22} mood="cheering" label="" /> : s === 'token' ? <small>T</small> : null}</i>
              </span>
            );
          })}
        </div>
        {!st.tokenLeft && <span className="on-green small">This week’s rest token is used.</span>}
      </section>

      <div className="bottom">
        {state === 'train' && <>
          <Btn onClick={onStart}>{p.gentleMode ? 'Start today’s movement' : `Check in and start ${day.title.toLowerCase()}`}</Btn>
          <button type="button" className="link center-text" onClick={onSkip}>Skip?</button>
        </>}
        {state === 'rest' && <Btn kind="soft" onClick={onStart}>Check in anyway</Btn>}
        {state === 'skipped' && <Btn kind="soft" onClick={onStart}>Changed my mind, let’s train</Btn>}
      </div>
    </main>
  );
}
