// Home dashboard, laid out like a game lobby over a full-screen 3D gym (2D picture without WebGL):
// top: HUD, greeting, streak, bell, settings. Right: small widgets (week, town, avatar). Middle: open, so the gym shows.
// Bottom: Kara's line, then today's card with the one main action. Backup reminders live in the bell.
import { lazy, Suspense, useState } from 'react';
import { Btn, Kara, Check, Bell, Hud, Sheet } from '../ui.jsx';
import { BreakCard } from './Settings.jsx';
import { fx } from '../feedback.js';
import { WEEKDAYS, minutes, weekdayIndex, todayISO } from '../plan.js';
import { karaSay } from '../data/kara.js';
import { Avatar2D } from './Avatar2D.jsx';
import GymScene from './GymScene.jsx';

const GymBackdrop3D = lazy(() => import('./GymBackdrop3D.jsx'));
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

export default function Home({ db, day, doneToday, todayStatus, st, milestone, lvl, tw, purse, bellCount, onBell, onStart, onSkip, onMilestoneSeen, onSettings, onTown, onPlan, onActivity, avatarSizes, weekPlanned, onCardio, quests, pause, tired, onBreak, onEndBreak, onRestToday, onNotTired, onFind }) {
  const [use3d, setUse3d] = useState(webgl);
  const [pets, setPets] = useState(0); // taps on Kara: she hops and says another line
  const now = new Date();
  const hour = now.getHours();
  const p = db.profile;
  const missionToday = db.missions.some((m) => m.date === todayISO(now));
  const [breakOpen, setBreakOpen] = useState(false);
  const state = pause && !doneToday ? 'pause' : doneToday ? 'done' : todayStatus === 'token' || todayStatus === 'missed' ? 'skipped' : day ? 'train' : 'rest';
  const early = st.best < 90;
  const moment = { pause: 'restDay', done: missionToday ? 'streakSaved' : 'done', skipped: 'skip', rest: 'restDay', train: early ? 'early' : 'gymDay' }[state];
  const say = milestone ? { mood: 'cheering', line: milestone.line } : karaSay(moment, { voice: p.voice, gentleMode: p.gentleMode, date: todayISO(now) + (pets ? '#' + pets : '') });
  const mood = pets && !milestone ? 'cheering' : say.mood;
  const byDate = Object.fromEntries(st.days.map((d) => [d.date, d.status]));
  const today = weekdayIndex(now);
  const doneWeek = st.week.filter((d) => ['train', 'mission'].includes(byDate[d])).length;

  return (
    <>
    <div className="dash-bg" aria-hidden="true">
      {use3d ? <Suspense fallback={<GymScene />}><GymBackdrop3D onFail={() => setUse3d(false)} /></Suspense> : <GymScene />}
    </div>
    <main className="screen with-tabs dash">
      <Hud lvl={lvl} sweat={purse.sweat} coins={purse.coins} onLevel={onActivity} />
      <header className="dash-head">
        <div>
          <span className="label">{now.toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
          <h1>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}</h1>
        </div>
        <div className="row-c">
          <div className={'streak' + (st.current ? '' : ' cold')} aria-label={`${st.current} day streak`} title="Day streak">
            <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M9 1 C13 6 17 9 17 14 C17 18.5 13.5 21 9 21 C4.5 21 1 18.5 1 14 C1 11 3 8.5 5 7 C5 10 6.5 11.5 8 12 C7 8 8 4 9 1Z" fill="currentColor" /></svg>
            <b>{st.current}</b>
          </div>
          <button type="button" className="round" aria-label="Find anything" title="Find anything" onClick={onFind}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
          <Bell count={bellCount} onClick={onBell} />
          <button type="button" className="round" aria-label="Settings" onClick={onSettings}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
          </button>
        </div>
      </header>

      {/* Small widgets on the right, like a game's side buttons. The middle stays open for the gym. */}
      <nav className="dash-side" aria-label="Quick links">
        <button type="button" className="widget" onClick={onPlan} aria-label={`This week: ${doneWeek} of ${Math.max(weekPlanned, doneWeek)} workouts`}>
          <span className="w-ic" aria-hidden="true">📅</span><b>{doneWeek}/{Math.max(weekPlanned, doneWeek)}</b><small>week</small>
        </button>
        <button type="button" className="widget" onClick={onTown} aria-label={`Town: ${tw.built} of ${tw.list.length} built`}>
          <span className="w-ic" aria-hidden="true">🏘️</span><b>{tw.built}/{tw.list.length}</b><small>town</small>
        </button>
        <button type="button" className="widget" onClick={onTown} aria-label={`Quests: ${quests.filter((q) => q.done).length} of 3 done`}>
          <span className="w-ic" aria-hidden="true">📜</span><b>{quests.filter((q) => q.done).length}/3</b><small>quests</small>
        </button>
        <button type="button" className="widget" onClick={onCardio} aria-label="Log cardio">
          <span className="w-ic" aria-hidden="true">🏃</span><small>cardio</small>
        </button>
        {avatarSizes && p.avatar && <button type="button" className="widget" onClick={onTown} aria-label="Your avatar">
          <Avatar2D sizes={avatarSizes} avatar={p.avatar} size={30} /><small>you</small>
        </button>}
      </nav>
      <div className="dash-spacer" />


      {/* Burnout check: three tough check-ins in a row. One tap makes today a planned rest day (streak-safe). */}
      {tired && state === 'train' && <div className="card white tight tired-card pop-in" role="status">
        <b>Kara: you’ve felt low 3 days in a row.</b>
        <small className="muted">Rest is training too. Make today a rest day? It still counts for your streak.</small>
        <div className="row2"><Btn kind="soft" onClick={onNotTired}>I’m okay</Btn><Btn kind="lime" onClick={onRestToday}>Rest today</Btn></div>
      </div>}
      {/* Kara talks from the gym: a speech bubble over the 3D Kara (with a small 2D Kara when there's no 3D). Tap for another line. */}
      <div className={'kara-bubble' + (milestone ? ' celebrate' : '')}>
        {!use3d && <button type="button" className="kara-pet" aria-label="Tap Kara" title="Tap Kara" onClick={() => { setPets((n) => n + 1); fx('pop'); }}>
          <span key={pets} className={'kara-body' + (pets ? ' hop' : '')}><Kara size={48} mood={mood} level={lvl.level} label="" /></span>
        </button>}
        <div className="grow" role={use3d ? 'button' : undefined} tabIndex={use3d ? 0 : undefined} aria-label={use3d ? 'Kara says. Tap for another line.' : undefined}
          onClick={use3d && !milestone ? () => { setPets((n) => n + 1); fx('pop'); } : undefined}>
          {milestone && <b>Badge: {milestone.name}</b>}
          <p key={pets} className={'kara-line' + (pets ? ' swap' : '')}>{say.line}</p>
          {milestone && <button type="button" className="link" onClick={onMilestoneSeen}>Thanks, Kara</button>}
        </div>
      </div>

      {/* Today, at the bottom near your thumb, with the main action inside. */}
      <section className={'card hero hero-today s-' + state}>
        <div className="row-sb">
          <span className="eyebrow light">{early ? `Day ${Math.max(1, st.current)} of 90` : 'Today'}</span>
          {state === 'train' && day.type !== 'cardio' && <span className="chip lime">{minutes(day)} min</span>}
        </div>
        {state === 'train' && <><b className="big">{p.gentleMode ? 'Today’s movement' : day.title}</b><span className="on-green">{day.type === 'cardio' ? 'Cardio day: walk, run, ride or swim. Any of it counts.' : `${day.items.length} ${p.gentleMode ? 'easy moves' : 'exercises'} · Kara adapts it to how you feel`}</span></>}
        {state === 'pause' && <><b className="big">On a break 🌴</b><span className="on-green">Rest up. Your streak is frozen until {pause.to}, and Kara stays quiet.</span></>}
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
        {state === 'train' && day.type === 'cardio' && <div className="hero-actions">
          <Btn kind="lime" onClick={onCardio}>Log today’s cardio</Btn>
          <button type="button" className="link light" onClick={onSkip}>Can’t today?</button>
        </div>}
        {state === 'train' && day.type !== 'cardio' && <div className="hero-actions">
          <Btn kind="lime" onClick={onStart}>{p.gentleMode ? 'Start today’s movement' : 'Check in & start'}</Btn>
          <div className="row-c center-row"><button type="button" className="link light" onClick={onSkip}>Can’t today?</button><span className="on-green">·</span><button type="button" className="link light" onClick={() => setBreakOpen(true)}>Need a break?</button></div>
        </div>}
        {state === 'pause' && <div className="hero-actions"><Btn kind="lime-soft" onClick={onEndBreak}>I’m back, end the break</Btn></div>}
        {state === 'rest' && <div className="hero-actions"><Btn kind="lime-soft" onClick={onStart}>Train anyway</Btn></div>}
        {state === 'skipped' && <div className="hero-actions"><Btn kind="lime-soft" onClick={onStart}>Changed my mind, let’s train</Btn></div>}
        {state === 'done' && <div className="hero-actions"><Btn kind="lime-soft" onClick={onTown}>See your town</Btn></div>}
      </section>
      {breakOpen && <Sheet title="Take a break" onClose={() => setBreakOpen(false)}><BreakCard db={db} onBreak={(n) => { onBreak(n); setBreakOpen(false); }} onEndBreak={() => { onEndBreak(); setBreakOpen(false); }} /></Sheet>}
    </main>
    </>
  );
}
