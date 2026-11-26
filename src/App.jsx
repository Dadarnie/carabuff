// Build step 3: onboarding → plan → home → check-in → warm-up → session → finish.
import { useState } from 'react';
import { useStore } from './store.js';
import { buildPlan, dayFor, keyForWeekday, todayISO, weekStart, weekdayIndex } from './plan.js';
import { adaptWorkout } from './engine/adapt.js';
import { prefill, rampSets, isPR } from './engine/session.js';
import { BY_ID } from './data/exercises.js';
import { DAYS } from './data/splits.js';
import { Btn, Kara, TabBar } from './ui.jsx';
import Onboarding from './screens/Onboarding.jsx';
import PlanScreen from './screens/PlanScreen.jsx';
import Home from './screens/Home.jsx';
import CheckIn from './screens/CheckIn.jsx';
import Warmup from './screens/Warmup.jsx';
import Session from './screens/Session.jsx';
import Finish from './screens/Finish.jsx';
import Activity from './screens/Activity.jsx';
import { SkipScreen, MissionScreen } from './screens/Skip.jsx';
import { MISSIONS } from './data/missions.js';
import { streak, newMilestones } from './engine/streak.js';
import Settings from './screens/Settings.jsx';
import { daysSinceBackup } from './io.js';
import { historyFor } from './engine/session.js';
import { xpTotal, levelFor, town, badges } from './engine/xp.js';
import TownScreen from './screens/TownScreen.jsx';
import { muscleSizes } from './engine/avatar.js';
import DemoGallery from './screens/DemoGallery.jsx';

function sessionItem(id, sets, why, restSec, sessions, withRamp, opts) {
  const p = prefill(id, sets, sessions, opts);
  return { id, why, restSec, target: p.target, coachWhy: p.why, last: p.last, sets: p.sets, ramp: withRamp ? rampSets(p.target.weight) : [] };
}

export default function App() {
  const [db, update] = useStore();
  const [screen, setScreen] = useState(db.active ? 'session' : 'home');
  const [firstPlan, setFirstPlan] = useState(false);
  const [restNote, setRestNote] = useState(null);
  const [summary, setSummary] = useState(null);
  const [missionId, setMissionId] = useState(null);

  if (typeof location !== 'undefined' && location.hash === '#demos') return <DemoGallery />;

  if (!db.profile) {
    return <Onboarding onDone={(profile) => { update(() => ({ profile, plan: buildPlan(profile) })); setFirstPlan(true); setScreen('plan'); }} />;
  }

  const date = todayISO();
  const wk = weekStart();
  const ov = db.overrides[wk] || {};
  const today = weekdayIndex();
  const plannedDays = new Set([0, 1, 2, 3, 4, 5, 6].filter((i) => keyForWeekday(db.plan, i, ov)));
  const weekSessions = db.sessions.filter((s) => s.date >= wk);
  const doneDays = new Set(weekSessions.map((s) => weekdayIndex(new Date(s.date + 'T12:00'))));
  const todayKey = keyForWeekday(db.plan, today, ov);
  const day = dayFor(todayKey, db.sessions);
  const doneToday = db.sessions.some((s) => s.date === date) || db.missions.some((m) => m.date === date);
  const st = { ...streak(db, date), week: [0, 1, 2, 3, 4, 5, 6].map((i) => { const d = new Date(wk + 'T12:00'); d.setDate(d.getDate() + i); return todayISO(d); }) };
  const todayStatus = st.days.at(-1)?.status;
  const milestone = newMilestones(st.best, db.badges)[0] || null;
  const xp = xpTotal(db, date);
  const lvl = levelFor(xp);
  const tw = town(lvl.level, st.best);
  // XP and level before → after a workout or mission, for the finish screen (F13).
  const gain = (next) => {
    const after = xpTotal(next, date);
    const l = levelFor(after);
    const t2 = town(l.level, streak(next, date).best);
    return { xpGain: after - xp, level: l, levelUp: l.level > lvl.level, nextBuilding: t2.nextByLevel, newBuildings: t2.built - tw.built };
  };

  const startFromCheckin = (checkin) => {
    update((d) => ({ checkins: [...d.checkins.filter((c) => c.date !== date), { date, ...checkin }] }));
    const key = todayKey || db.plan.week.find(Boolean);
    const place = DAYS[key] ? 'gym' : 'home';
    const w = adaptWorkout({ day: dayFor(key, db.sessions), checkin, profile: db.profile, place });
    if (w.rest) { setRestNote(w.notes[0]); setScreen('rest'); return; }
    const heavy = w.exercises.findIndex((e) => BY_ID[e.id].equipment === 'barbell');
    // Advanced mode: hard last time (RPE 9+) and low energy today lowers the weight (F4).
    const lowerWeight = (id) => !!db.profile.advanced && checkin.energy === 'low' && (historyFor(id, db.sessions)[0]?.sets || []).some((s) => s.rpe >= 9);
    const items = w.exercises.map((e, i) => sessionItem(e.id, e.sets, e.why, e.restSec, db.sessions, i === heavy, { lowerWeight: lowerWeight(e.id) }));
    update(() => ({ active: { date, startedAt: new Date().toISOString(), dayKey: key, title: dayFor(key).title, place, checkin, notes: w.notes, extraSet: w.optionalExtraSet, items, index: 0 } }));
    setScreen('warmup');
  };

  const finish = () => {
    const a = db.active;
    const exercises = a.items.map((it) => ({ id: it.id, target: it.target, sets: it.sets.filter((s) => s.done).map(({ reps, weight, rpe }) => (rpe ? { reps, weight, rpe } : { reps, weight })) })).filter((e) => e.sets.length);
    const sets = exercises.reduce((t, e) => t + e.sets.length, 0);
    if (!sets) { update(() => ({ active: null })); setScreen('home'); return; }
    const prs = exercises.filter((e) => e.sets.some((s) => isPR(e.id, s, db.sessions))).length;
    const mins = Math.max(1, Math.round((Date.now() - Date.parse(a.startedAt)) / 60000));
    const session = { date: a.date, type: db.plan.style, dayKey: a.dayKey, title: a.title, startedAt: a.startedAt, minutes: mins, exercises };
    update((d) => ({ sessions: [...d.sessions, session], active: null }));
    const next = { ...db, sessions: [...db.sessions, session] };
    setSummary({ title: a.title, minutes: mins, sets, prs, weekDone: new Set([...doneDays, today]).size, weekPlanned: plannedDays.size, streak: streak(next, date).current, ...gain(next) });
    setScreen('finish');
  };

  const swap = (newId) => update((d) => {
    const a = d.active;
    const old = a.items[a.index];
    const it = sessionItem(newId, old.sets.length, `${BY_ID[old.id].name} swapped for ${BY_ID[newId].name}`, BY_ID[newId].restSec, d.sessions, false);
    return { active: { ...a, items: a.items.map((x, k) => (k === a.index ? it : x)) } };
  });

  const doMission = (mins) => {
    const m = MISSIONS.find((x) => x.id === missionId);
    const entry = { date, id: m.id, minutes: mins };
    update((d) => ({ missions: [...d.missions, entry], seen: { ...d.seen, skip: true } }));
    const next = { ...db, missions: [...db.missions, entry] };
    setSummary({ title: m.name, minutes: mins, mission: true, streak: streak(next, date).current, ...gain(next) });
    setScreen('finish');
  };
  const skipToday = (reason) => {
    update((d) => ({ skips: [...d.skips.filter((s) => s.date !== date), { date, reason }], seen: { ...d.seen, skip: true } }));
    setScreen('home');
  };

  // Gentle mode changes the program, so it rebuilds the plan (F11).
  const setProfile = (patch, rebuild) => update((d) => {
    const profile = { ...d.profile, ...patch };
    return rebuild ? { profile, plan: buildPlan(profile) } : { profile };
  });
  const backupDue = daysSinceBackup(db) >= 14;

  const go = (t) => setScreen(t);
  const tabs = (tab) => <TabBar tab={tab} go={go} />;

  document.documentElement.classList.toggle('gentle', !!db.profile.gentleMode);

  switch (screen) {
    case 'plan':
      return <>
        <PlanScreen db={db} weekKey={wk} doneDays={doneDays} first={firstPlan} onHome={() => { setFirstPlan(false); setScreen('home'); }}
          onToggle={(i, v) => update((d) => ({ overrides: { ...d.overrides, [wk]: { ...(d.overrides[wk] || {}), [i]: v } } }))} />
        {!firstPlan && tabs('plan')}
      </>;
    case 'checkin':
      return <CheckIn onBack={() => setScreen('home')} onDone={startFromCheckin} />;
    case 'rest':
      return (
        <main className="screen center-col">
          <Kara size={160} mood="sad" label="Kara, worried" />
          <h1>Rest counts too.</h1>
          <p className="sub">{restNote}</p>
          <p className="sub">No token used, no guilt. Your streak is safe.</p>
          <div className="bottom"><Btn onClick={() => setScreen('home')}>Back home</Btn></div>
        </main>
      );
    case 'warmup':
      return db.active ? <Warmup active={db.active} gentle={db.profile.gentleMode} onBack={() => { update(() => ({ active: null })); setScreen('home'); }} onStart={() => setScreen('session')} /> : null;
    case 'session':
      return db.active ? <Session active={db.active} sessions={db.sessions} profile={db.profile} onFinish={finish} onSwap={swap}
        update={(fn) => update((d) => ({ active: fn(d.active) }))} /> : <Home db={db} day={day} doneToday={doneToday} todayStatus={todayStatus} st={st} milestone={milestone} onStart={() => setScreen('checkin')} onSkip={() => setScreen('skip')} onMilestoneSeen={() => update((d) => ({ badges: [...d.badges, { id: milestone.id, earnedAt: date }] }))} backupDue={backupDue} onSettings={() => setScreen('settings')} lvl={lvl}
          avatarSizes={st.days.length >= 8 ? muscleSizes(db.sessions, date) : null} onTown={() => setScreen('town')} />;
    case 'skip':
      return <SkipScreen checkin={db.checkins.find((c) => c.date === date)} profile={db.profile} tokenLeft={st.tokenLeft} firstTime={!db.seen.skip}
        onBack={() => setScreen('home')} onMission={(id) => { setMissionId(id); setScreen('mission'); }} onSkip={skipToday} />;
    case 'mission':
      return <MissionScreen mission={MISSIONS.find((m) => m.id === missionId)} onBack={() => setScreen('skip')} onDone={doMission} />;
    case 'settings':
      return <Settings db={db} onBack={() => setScreen('home')} setProfile={setProfile}
        onBackedUp={() => update(() => ({ lastBackup: new Date().toISOString() }))}
        onRestore={(data) => update(() => ({ ...data, active: null }))} />;
    case 'activity':
      return <><Activity db={db} lvl={lvl} xp={xp} tw={tw} badges={badges(db, date)} onTown={() => setScreen('town')} />{tabs('activity')}</>;
    case 'town':
      return <TownScreen t={tw} sizes={muscleSizes(db.sessions, date)} avatar={db.profile.avatar} onPickAvatar={(a) => setProfile({ avatar: a })}
        onBack={() => setScreen('activity')} onTrain={() => setScreen(doneToday ? 'home' : 'checkin')} />;
    case 'finish':
      return <Finish summary={summary} onDone={() => setScreen('home')} />;
    default:
      return <>
        <Home db={db} day={day} doneToday={doneToday} todayStatus={todayStatus} st={st} milestone={milestone} onStart={() => setScreen('checkin')} onSkip={() => setScreen('skip')} onMilestoneSeen={() => update((d) => ({ badges: [...d.badges, { id: milestone.id, earnedAt: date }] }))} backupDue={backupDue} onSettings={() => setScreen('settings')} lvl={lvl}
          avatarSizes={st.days.length >= 8 ? muscleSizes(db.sessions, date) : null} onTown={() => setScreen('town')} />
        {tabs('home')}
      </>;
  }
}
