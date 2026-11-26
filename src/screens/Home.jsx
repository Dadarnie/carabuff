// Home dashboard: the important things at a glance, one main action.
// Top: greeting, streak, bell, settings. Hero: today's workout with the Start button inside.
// Then 3 quick tiles (this week, level, town), Kara's line, and the avatar card.
import { Btn, Kara, Check, Bell } from '../ui.jsx';
import { WEEKDAYS, minutes, weekdayIndex, todayISO } from '../plan.js';
import { karaSay } from '../data/kara.js';
import { Avatar2D } from './Avatar2D.jsx';
import { GROUPS } from '../engine/avatar.js';

export default function Home({ db, day, doneToday, todayStatus, st, milestone, lvl, tw, bellCount, onBell, onStart, onSkip, onMilestoneSeen, onSettings, onTown, onPlan, onActivity, avatarSizes, backupDue, weekPlanned }) {
  const now = new Date();
  const hour = now.getHours();
  const p = db.profile;
  const missionToday = db.missions.some((m) => m.date === todayISO(now));
  const state = doneToday ? 'done' : todayStatus === 'token' || todayStatus === 'missed' ? 'skipped' : day ? 'train' : 'rest';
  const early = st.best < 90;
  const moment = { done: missionToday ? 'streakSaved' : 'done', skipped: 'skip', rest: 'restDay', train: early ? 'early' : 'gymDay' }[state];
  const say = milestone ? { mood: 'cheering', line: milestone.line } : karaSay(moment, { voice: p.voice, gentleMode: p.gentleMode, date: todayISO(now) });
  const byDate = Object.fromEntries(st.days.map((d) => [d.date, d.status]));
  const today = weekdayIndex(now);
  const doneWeek = st.week.filter((d) => ['train', 'mission'].includes(byDate[d])).length;

  return (
    <main className="screen with-tabs dash">
      <header className="dash-head">
        <div>
          <span className="label">{now.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}</h1>
        </div>
        <div className="row-c">
          <div className={'streak' + (st.current ? '' : ' cold')} aria-label={`${st.current} day streak`} title="Day streak">
            <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M9 1 C13 6 17 9 17 14 C17 18.5 13.5 21 9 21 C4.5 21 1 18.5 1 14 C1 11 3 8.5 5 7 C5 10 6.5 11.5 8 12 C7 8 8 4 9 1Z" fill="currentColor" /></svg>
            <b>{st.current}</b>
          </div>
          <Bell count={bellCount} onClick={onBell} />
          <button type="button" className="round" aria-label="Settings" onClick={onSettings}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
          </button>
        </div>
      </header>

      {/* Hero: today. The main action lives inside it. */}
      <section className={'card hero hero-today s-' + state}>
        <div className="row-sb">
          <span className="eyebrow light">{early ? `Day ${Math.max(1, st.current)} of 90` : 'Today'}</span>
          {state === 'train' && <span className="chip lime">{minutes(day)} min</span>}
        </div>
        {state === 'train' && <><b className="big">{p.gentleMode ? 'Today’s movement' : day.title}</b><span className="on-green">{day.items.length} {p.gentleMode ? 'easy moves' : 'exercises'} · Kara adapts it to how you feel</span></>}
        {state === 'rest' && <><b className="big">Rest day</b><span className="on-green">Recovery is training too. It counts for your streak.</span></>}
        {state === 'done' && <><b className="big">Done for today <Check /></b><span className="on-green">{missionToday ? 'Mission done, streak saved.' : 'Workout logged. Your town grew.'}</span></>}
        {state === 'skipped' && <><b className="big">Skipped today</b><span className="on-green">That’s okay. Tomorrow we go again.</span></>}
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
        {state === 'train' && <div className="hero-actions">
          <Btn kind="lime" onClick={onStart}>{p.gentleMode ? 'Start today’s movement' : 'Check in & start'}</Btn>
          <button type="button" className="link light" onClick={onSkip}>Can’t today?</button>
        </div>}
        {state === 'rest' && <div className="hero-actions"><Btn kind="lime-soft" onClick={onStart}>Train anyway</Btn></div>}
        {state === 'skipped' && <div className="hero-actions"><Btn kind="lime-soft" onClick={onStart}>Changed my mind, let’s train</Btn></div>}
        {state === 'done' && <div className="hero-actions"><Btn kind="lime-soft" onClick={onTown}>See your town</Btn></div>}
      </section>

      {/* Quick tiles: tap to jump. */}
      <div className="tiles">
        <button type="button" className="tile" onClick={onPlan}>
          <small>This week</small><b>{doneWeek}<span>/{Math.max(weekPlanned, doneWeek)}</span></b><em>workouts</em>
        </button>
        <button type="button" className="tile" onClick={onActivity}>
          <small>Level {lvl.level}</small><b className="lvl">{lvl.title}</b>
          <span className="xp-bar"><i style={{ width: `${Math.round((lvl.into / lvl.need) * 100)}%` }} /></span>
        </button>
        <button type="button" className="tile" onClick={onTown}>
          <small>Town</small><b>{tw.built}<span>/{tw.list.length}</span></b><em>built</em>
        </button>
      </div>

      <div className={'card row-c kara-strip ' + (milestone ? 'celebrate' : 'white')}>
        <Kara size={64} mood={say.mood} level={lvl.level} label={`Kara, ${say.mood}`} />
        <div className="grow">
          {milestone && <b>Badge: {milestone.name}</b>}
          <p className="kara-line">{say.line}</p>
          {milestone && <button type="button" className="link" onClick={onMilestoneSeen}>Thanks, Kara</button>}
        </div>
      </div>

      {avatarSizes && p.avatar && (
        <button type="button" className="card white row-c avatar-card" onClick={onTown} aria-label="Your avatar and town">
          <Avatar2D sizes={avatarSizes} avatar={p.avatar} size={54} />
          <span className="grow"><b>Your body is growing</b><small className="muted">{GROUPS.filter((g) => avatarSizes[g].level > 0).length} of 6 muscle groups trained · see your town ›</small></span>
        </button>
      )}

      {backupDue && <button type="button" className="card tint row-c backup-nudge" onClick={onSettings}><b className="grow">Back up your data</b><small className="muted">It only lives on this phone ›</small></button>}
    </main>
  );
}
