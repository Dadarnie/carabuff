// Screen router: onboarding → plan → home → check-in → warm-up → session → finish, plus town, activity, inbox.
import { useEffect, useRef, useState } from 'react';
import { useStore } from './store.js';
import { buildPlan, dayFor, keyForWeekday, todayISO, weekStart, weekdayIndex, setCustomDays, splitFromPlan } from './plan.js';
import { planFromSplit } from './engine/splits.js';
import SplitBuilder from './screens/SplitBuilder.jsx';
import CardioLog from './screens/CardioLog.jsx';
import PlanForSomeone from './screens/PlanForSomeone.jsx';
import ImportPlan from './screens/ImportPlan.jsx';
import FlexPoses from './screens/FlexPoses.jsx';
import FindAnything from './screens/FindAnything.jsx';
import Leaderboard from './screens/Leaderboard.jsx';
import { weekPoints } from './engine/leaders.js';
import { dailyQuests, chestProgress, chestReward, QUEST_COINS, DECOR } from './engine/quests.js';
import { canPlace, SLOT } from './engine/townLayout.js';
import { whyNotBuy, spendCoins, outfitColor } from './engine/shop.js';
import { adaptWorkout } from './engine/adapt.js';
import { prefill, rampSets, isPR } from './engine/session.js';
import { BY_ID, registerCustom } from './data/exercises.js';
import { DAYS } from './data/splits.js';
import { Btn, Kara, KaraHead, TabBar, TopBar, Toaster, askConfirm, Revealer, installPressFeedback } from './ui.jsx';
import { FAMILY } from './v1.js';
import { fx, toast, reveal, setFeedbackPrefs } from './feedback.js';
import { alerts, unreadCount, scheduleReminders, notifyNow, onNotificationTap } from './notify.js';
import Inbox from './screens/Inbox.jsx';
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
import { streak, newMilestones, pausedOn, tiredSignal } from './engine/streak.js';
import Settings from './screens/Settings.jsx';
import { daysSinceBackup } from './io.js';
import { historyFor } from './engine/session.js';
import { xpTotal, levelFor, town, townFacts, badges, TOWN } from './engine/xp.js';
import { initGame, settle, wallet, whyNot, startBuild, rush, earned, buildHours, baseSize, HQ } from './engine/build.js';
import TownScreen from './screens/TownScreen.jsx';
import { muscleSizes } from './engine/avatar.js';
import DemoGallery from './screens/DemoGallery.jsx';
import Stats from './screens/Stats.jsx';
import Coach from './screens/Coach.jsx';
import FormCheck from './screens/FormCheck.jsx';
import Family from './screens/Family.jsx';
import Achievements from './screens/Achievements.jsx';
import { progress as achProgress, claimable } from './engine/achievements.js';
import { block, deloadSets } from './engine/stats.js';

// F25: the user's own exercises join the library; re-registered only when the list changes.
let registered = null;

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
  const [from, setFrom] = useState('home'); // where Back goes from the inbox / settings
  const [planIn, setPlanIn] = useState(null); // F28: a plan file someone made for you
  const [finding, setFinding] = useState(false); // "Find anything" search

  useEffect(() => installPressFeedback(), []);
  if (db.customExercises !== registered) { registerCustom(db.customExercises || []); registered = db.customExercises; }
  setCustomDays(db.plan?.days);
  // G3: write newly finished quests to the log once (each pays coins once). questRef is filled further down each render.
  const questRef = useRef(null);
  useEffect(() => {
    const q = questRef.current;
    if (!q) return;
    const have = db.questLog?.[q.date] || [];
    const fresh = q.done.filter((id) => !have.includes(id));
    if (!fresh.length) return;
    update((d) => ({ questLog: { ...(d.questLog || {}), [q.date]: [...new Set([...(d.questLog?.[q.date] || []), ...fresh])] } }));
    fx('pop'); toast(`Quest done! +${fresh.length * QUEST_COINS} coins`, 'success');
  });
  // F25: a split chosen to start "next week" switches over on its start date.
  useEffect(() => {
    if (db.pendingPlan && todayISO() >= db.pendingPlan.from) update(() => ({ plan: db.pendingPlan.plan, pendingPlan: null }));
  }, [db.pendingPlan]); // eslint-disable-line react-hooks/exhaustive-deps
  // Game mode G2: re-render every 30 s so build timers count down; start the town on first run;
  // save a build once its time is up and say so.
  const [, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick((n) => n + 1), 30000); return () => clearInterval(t); }, []);
  const doneJob = db.game?.job && db.game.job.endsAt <= Date.now() ? db.game.job : null;
  useEffect(() => {
    if (!db.profile) return;
    if (!db.game) {
      const d = todayISO();
      const unl = town(levelFor(xpTotal(db, d)).level, streak(db, d).best, townFacts(db, d)).list.filter((b) => b.open).map((b) => b.id);
      update(() => ({ game: initGame(unl, Date.now()) }));
    } else if (doneJob) {
      const name = TOWN.find((b) => b.id === doneJob.id).name;
      update((d) => ({ game: settle(d.game, Date.now()), inbox: [...(d.inbox || []).filter((e) => e.id !== 'b' + doneJob.endsAt).slice(-40), { id: 'b' + doneJob.endsAt, title: `${name} built`, body: doneJob.to > 1 ? `Now level ${doneJob.to}.` : 'Come see your town.', at: new Date().toISOString(), tone: 'reward' }] }));
      const msg = `${name} ${doneJob.to > 1 ? `is now level ${doneJob.to}` : 'is built'}!`;
      if (['session', 'warmup'].includes(screen)) toast(msg, 'success', 3500); // don't interrupt a workout
      else { fx('success'); reveal({ title: 'Build finished!', icon: 'hammer', sub: msg }); }
    }
  }, [!!db.profile, !!db.game, doneJob?.endsAt]); // eslint-disable-line react-hooks/exhaustive-deps
  setFeedbackPrefs({ sound: db.profile?.sound !== false, haptics: db.profile?.haptics !== false, speech: db.profile?.speech !== false });
  // Re-plan phone reminders when the log or the plan changes (no-op in the browser).
  useEffect(() => { // F16: hearts and nudges from family since last open
    const p = db.profile; if (!FAMILY || !p?.sbUrl || !p.sbKey) return; // family mode is out of v1 (no server)
    import('./family.js').then(({ newCheers }) => newCheers(p.sbUrl, p.sbKey, p.cheerSeen)).then(async ({ rows, last }) => {
      if (!rows.length) return;
      const hearts = rows.filter((c) => c.kind === 'heart').length, nudges = rows.length - hearts;
      const body = [hearts && `${hearts} heart${hearts > 1 ? 's' : ''}`, nudges && `${nudges} nudge${nudges > 1 ? 's' : ''}`].filter(Boolean).join(' and ') + ` from ${[...new Set(rows.map((c) => c.from))].join(', ')}`;
      if (!(await notifyNow(4000, nudges ? 'Your family is cheering you on 👋' : 'Family love ❤️', body, 'family'))) toast(body, 'info', 4000);
      setProfile({ cheerSeen: last });
    }).catch(() => {});
  }, [db.profile?.sbUrl]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => onNotificationTap((go) => setScreen(go)), []); // tap a phone notification → its screen
  useEffect(() => { scheduleReminders(db); }, [db.sessions.length, db.missions.length, db.profile?.reminders, db.profile?.remindTime, db.plan, db.overrides, db.game?.job?.endsAt]); // eslint-disable-line react-hooks/exhaustive-deps

  if (typeof location !== 'undefined' && location.hash === '#demos') return <DemoGallery />;

  if (!db.profile) {
    return <><Onboarding onDone={(profile) => { update(() => ({ profile, plan: buildPlan(profile) })); setFirstPlan(true); setScreen('plan'); fx('success'); }} /><Toaster /></>;
  }

  const date = todayISO();
  const wk = weekStart();
  const ov = db.overrides[wk] || {};
  const today = weekdayIndex();
  const plannedDays = new Set([0, 1, 2, 3, 4, 5, 6].filter((i) => keyForWeekday(db.plan, i, ov)));
  const weekSessions = db.sessions.filter((s) => s.date >= wk);
  const doneDays = new Set(weekSessions.map((s) => weekdayIndex(new Date(s.date + 'T12:00'))));
  const todayKey = keyForWeekday(db.plan, today, ov);
  const day0 = dayFor(todayKey, db.sessions);
  const day = day0?.type === 'rest' ? null : day0; // a rest day inside a rotation
  const quests = dailyQuests(db, { date, day, checkin: db.checkins.find((c) => c.date === date) });
  questRef.current = { date, done: quests.filter((q) => q.done).map((q) => q.id) };
  const chest = chestProgress(db, wk, date);
  const tickQuest = (id) => update((d) => ({ questTicks: { ...(d.questTicks || {}), [date]: { ...(d.questTicks?.[date] || {}), [id]: !d.questTicks?.[date]?.[id] } } }));
  const openChest = () => {
    if (!chest.ready) return;
    const r = chestReward(wk, db.decor || []);
    update((d) => ({ chests: { ...(d.chests || {}), [wk]: { ...r, at: new Date().toISOString() } }, ...(r.decor ? { decor: [...(d.decor || []), r.decor] } : {}) }));
    fx('level');
    reveal({ title: 'Weekly chest!', icon: 'chest', sub: `+${r.coins} coins${r.decor ? ` and a ${DECOR.find(([id]) => id === r.decor)[1].toLowerCase()} for your town` : ''}. ${chest.good} good days this week.` });
  };
  const doneToday = db.sessions.some((s) => s.date === date) || db.missions.some((m) => m.date === date) || (db.cardio || []).some((c) => c.date === date);
  const st = { ...streak(db, date), week: [0, 1, 2, 3, 4, 5, 6].map((i) => { const d = new Date(wk + 'T12:00'); d.setDate(d.getDate() + i); return todayISO(d); }) };
  const todayStatus = st.days.at(-1)?.status;
  // Less burnout: a break freezes the streak and quiets Kara; three tough check-ins in a row get a one-tap rest day.
  const pause = (db.pauses || []).find((p) => date >= p.from && date <= p.to) || null;
  const addDaysISO = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return todayISO(d); };
  const restBreak = {
    pause, tired: tiredSignal(db.checkins, date) && !db.seen?.['tired-' + date],
    onBreak: (n) => { update((d) => ({ pauses: [...(d.pauses || []), { from: date, to: addDaysISO(date, n - 1) }] })); fx('success'); toast(`Break started: ${n} days. Your streak waits for you.`, 'success', 3500); },
    onEndBreak: () => { update((d) => ({ pauses: (d.pauses || []).map((p) => (date >= p.from && date <= p.to ? { ...p, to: addDaysISO(date, -1) } : p)).filter((p) => p.to >= p.from) })); fx('success'); toast('Welcome back! Let’s ease in.', 'success'); },
    onRestToday: () => { update((d) => ({ overrides: { ...d.overrides, [wk]: { ...(d.overrides[wk] || {}), [today]: 'rest' } }, seen: { ...d.seen, ['tired-' + date]: true } })); fx('success'); toast('Rest day set. It counts for your streak. See you tomorrow.', 'success', 3500); },
    onNotTired: () => update((d) => ({ seen: { ...d.seen, ['tired-' + date]: true } })),
  };
  const milestone = newMilestones(st.best, db.badges)[0] || null;
  const xp = xpTotal(db, date);
  const lvl = levelFor(xp);
  const unl = town(lvl.level, st.best, townFacts(db, date)); // what's unlocked (F14)
  // G2: what's actually built comes from the game state; unlocking only lets you build it.
  const now = Date.now();
  const game = settle(db.game || initGame([], now), now);
  const purse = wallet(game, db, date);
  const unlocked = unl.list.filter((b) => b.open).map((b) => b.id);
  const buildCtx = { now, unlocked, playerLevel: lvl.level, sweat: purse.sweat };
  const tw = { ...unl, built: Object.keys(game.levels).length, base: baseSize(game.levels[HQ]),
    list: unl.list.map((b) => ({ ...b, unlocked: b.open, open: !!game.levels[b.id], lvl: game.levels[b.id] || 0, building: game.job?.id === b.id })) };
  // XP and level before → after a workout or mission, for the finish screen (F13).
  const gain = (next) => {
    const after = xpTotal(next, date);
    const l = levelFor(after);
    const t2 = town(l.level, streak(next, date).best, townFacts(next, date));
    return { xpGain: after - xp, sweatGain: earned(next, date).sweat - earned(db, date).sweat, level: l, levelUp: l.level > lvl.level, nextBuilding: t2.nextByLevel, newBuildings: t2.built - unl.built };
  };
  // G4: edit town (move buildings, place decorations) and the Protein shop (coins only).
  const townCtx = { town: tw, place: game.place || {}, decor: game.decor || [], size: tw.base };
  const setGame = (fn) => update((d) => ({ game: fn(settle(d.game || game, Date.now())) }));
  const townEdit = {
    decorOwned: db.decor || [],
    outfit: db.profile.outfit || {},
    outfitColors: { shirt: outfitColor('shirt', db.profile.outfit?.shirt), shorts: outfitColor('shorts', db.profile.outfit?.shorts), band: outfitColor('band', db.profile.outfit?.band) },
    onMove: (id, x, z) => {
      const [, , w, d] = SLOT[id];
      const why = canPlace(townCtx, w, d, x, z, id);
      if (why) { toast(why, 'warn'); return false; }
      setGame((g) => ({ ...g, place: { ...(g.place || {}), [id]: [x, z] } })); fx('pop'); return true;
    },
    onPlace: (kind, x, z, moving = null) => {
      const why = canPlace(townCtx, 1, 1, x, z, moving);
      if (why) { toast(why, 'warn'); return false; }
      setGame((g) => ({ ...g, decor: [...(g.decor || []).filter((_, i) => i !== moving), { kind, x, z }] })); fx('pop'); return true;
    },
    onRemoveDecor: (i) => { setGame((g) => ({ ...g, decor: (g.decor || []).filter((_, k) => k !== i) })); fx('tap'); },
    onBuy: (item) => {
      const why = whyNotBuy(game, purse.coins, item.price, { shopBuilt: !!game.levels.shop });
      if (why) { toast(why, 'warn'); return; }
      if (item.decor) update((d) => ({ game: spendCoins(settle(d.game || game, Date.now()), item.price), decor: [...(d.decor || []), item.decor] }));
      else update((d) => ({ game: { ...spendCoins(settle(d.game || game, Date.now()), item.price), owned: [...(d.game?.owned || []), `${item.slot}:${item.name}`] }, profile: { ...d.profile, outfit: { ...(d.profile.outfit || {}), [item.slot]: item.name } } }));
      fx('success'); toast(item.decor ? 'Bought! Place it with Edit town.' : 'Bought and wearing it!', 'success');
    },
    onWear: (slot, name) => { setProfile({ outfit: { ...(db.profile.outfit || {}), [slot]: name } }); fx('tap'); },
  };
  const build = (id) => {
    const why = whyNot(game, id, buildCtx);
    if (why) { toast(why, 'warn'); return; }
    const name = TOWN.find((b) => b.id === id).name;
    update((d) => ({ game: startBuild(settle(d.game || game, now), id, buildCtx) }));
    toast(`Building ${name}: ${buildHours((game.levels[id] || 0) + 1)} h. Finish a workout to complete it now.`, 'success', 3500);
  };

  const startFromCheckin = (checkin) => {
    update((d) => ({ checkins: [...d.checkins.filter((c) => c.date !== date), { date, ...checkin }] }));
    const key = todayKey || db.plan.week.find(Boolean);
    const d0 = dayFor(key, db.sessions);
    const place = DAYS[key] || d0?.type === 'lift' ? 'gym' : 'home';
    const w = adaptWorkout({ day: d0, checkin, profile: db.profile, place });
    if (w.rest) { setRestNote(w.notes[0]); setScreen('rest'); return; }
    const heavy = w.exercises.findIndex((e) => BY_ID[e.id].equipment === 'barbell');
    // Advanced mode: hard last time (RPE 9+) and low energy today lowers the weight (F4).
    const lowerWeight = (id) => !!db.profile.advanced && checkin.energy === 'low' && (historyFor(id, db.sessions)[0]?.sets || []).some((s) => s.rpe >= 9);
    // A split's own rep range and rest per exercise (F25) win over the library defaults.
    const own = (id) => d0?.items?.find((x) => x.id === id) || {};
    const dl = block(db.sessions, db.checkins, date).deload; // F17: deload weeks trim sets
    const items = w.exercises.map((e, i) => sessionItem(e.id, dl ? deloadSets(e.sets) : e.sets, e.why, own(e.id).restSec || e.restSec, db.sessions, i === heavy, { lowerWeight: lowerWeight(e.id), units: db.profile.units, repRange: own(e.id).reps }));
    update(() => ({ active: { date, startedAt: new Date().toISOString(), dayKey: key, title: dayFor(key).title, place, checkin, notes: w.notes, extraSet: w.optionalExtraSet, items, index: 0 } }));
    setScreen('warmup');
  };

  const finish = async () => {
    const a = db.active;
    const exercises = a.items.map((it) => ({ id: it.id, target: it.target, sets: it.sets.filter((s) => s.done).map(({ reps, weight, rpe }) => (rpe ? { reps, weight, rpe } : { reps, weight })) })).filter((e) => e.sets.length);
    const sets = exercises.reduce((t, e) => t + e.sets.length, 0);
    if (!sets) {
      if (!(await askConfirm('End this workout?', 'No sets are ticked yet, so nothing will be saved.', 'End workout', 'Keep going'))) return;
      update(() => ({ active: null })); setScreen('home'); toast('Workout ended. Nothing was saved.', 'info'); return;
    }
    const prs = exercises.filter((e) => e.sets.some((s) => isPR(e.id, s, db.sessions))).length;
    const mins = Math.max(1, Math.round((Date.now() - Date.parse(a.startedAt)) / 60000));
    const session = { date: a.date, type: db.plan.style, dayKey: a.dayKey, title: a.title, startedAt: a.startedAt, minutes: mins, exercises, ...(a.warmupDone ? { warmup: true } : {}) };
    const r = rush(game, Date.now()); // the workout finishes the running build (G2)
    update((d) => ({ sessions: [...d.sessions, session], active: null, game: r.game, ...(d.plan.cycle ? { plan: { ...d.plan, cycleDone: (d.plan.cycleDone || 0) + 1 } } : {}) }));
    const next = { ...db, sessions: [...db.sessions, session] };
    const g = gain(next);
    const rushed = r.rushed && { name: TOWN.find((b) => b.id === r.rushed.id).name, to: r.rushed.to };
    const u = db.profile.units === 'lb' ? 'lb' : 'kg', k = u === 'lb' ? 2.20462 : 1;
    const volume = Math.round(exercises.reduce((t, e) => t + e.sets.reduce((n, x) => n + (x.weight || 0) * x.reps, 0), 0) * k);
    const lifts = exercises.map((e) => { const b = e.sets.reduce((m, x) => ((x.weight || 0) * x.reps > (m.weight || 0) * m.reps ? x : m), e.sets[0]); return { id: e.id, name: BY_ID[e.id].name, best: b.weight ? `${Math.round(b.weight * k * 10) / 10} ${u} × ${b.reps}` : `${b.reps} reps`, pr: e.sets.some((x) => isPR(e.id, x, db.sessions)) }; });
    setSummary({ title: a.title, date: a.date, volume, unit: u, lifts, minutes: mins, sets, prs, weekDone: new Set([...doneDays, today]).size, weekPlanned: plannedDays.size, streak: streak(next, date).current, rushed, ...g });
    celebrate(g, `${a.title} done`);
    if (rushed) { logEvent(`${rushed.name} built`, 'Your workout finished the build.'); reveal({ title: 'Build finished!', icon: 'hammer', sub: `Your workout finished it: ${rushed.name}${rushed.to > 1 ? ` is now level ${rushed.to}` : ' is ready'}.` }); }
    setScreen('finish');
  };

  const swap = (newId) => update((d) => {
    const a = d.active;
    const old = a.items[a.index];
    const it = sessionItem(newId, old.sets.length, `${BY_ID[old.id].name} swapped for ${BY_ID[newId].name}`, BY_ID[newId].restSec, d.sessions, false, { units: d.profile.units });
    return { active: { ...a, items: a.items.map((x, k) => (k === a.index ? it : x)) } };
  });

  const doMission = (mins) => {
    const m = MISSIONS.find((x) => x.id === missionId);
    const entry = { date, id: m.id, minutes: mins };
    update((d) => ({ missions: [...d.missions, entry], seen: { ...d.seen, skip: true } }));
    const next = { ...db, missions: [...db.missions, entry] };
    const g = gain(next);
    setSummary({ title: m.name, minutes: mins, mission: true, streak: streak(next, date).current, ...g });
    celebrate(g, 'Mission done, streak saved');
    setScreen('finish');
  };
  const skipToday = (reason) => {
    update((d) => ({ skips: [...d.skips.filter((s) => s.date !== date), { date, reason }], seen: { ...d.seen, skip: true } }));
    setScreen('home');
    toast(st.tokenLeft ? 'Skipped. This week’s rest token covers it.' : 'Skipped. Your streak starts again tomorrow.', 'info');
  };
  // Wins get a sound, a toast and a line in the inbox history.
  const logEvent = (title, body) => update((d) => ({ inbox: [...(d.inbox || []).slice(-40), { id: 'e' + Date.now() + Math.random().toString(36).slice(2, 6), title, body, at: new Date().toISOString(), tone: 'reward' }] }));
  const celebrate = (g, title) => {
    if (g.levelUp) { fx('level'); reveal({ title: 'Level up!', icon: 'kara', level: g.level.level, sub: `Level ${g.level.level} · ${g.level.title}. Kara got buffer.` }); logEvent(`Level ${g.level.level}: ${g.level.title}`, 'Kara got buffer.'); }
    else fx('success');
    if (g.newBuildings > 0) logEvent('New building unlocked', 'Spend Sweat to build it in your town.');
    logEvent(title, `+${g.xpGain} XP · +${g.sweatGain} Sweat`);
  };

  // Gentle mode changes the program, so it rebuilds the plan (F11).
  const setProfile = (patch, rebuild) => update((d) => {
    const profile = { ...d.profile, ...patch };
    return rebuild ? { profile, plan: buildPlan(profile) } : { profile };
  });
  const backupDue = daysSinceBackup(db) >= 14;

  // The town is open from day one, but starts basic like a first Clash base (owner's call, 2026-11-26).
  // Extra tools appear over time: Edit town from week 2 (or Advanced mode), the Shop once the Protein shop is built.
  const goTown = () => setScreen('town');
  const go = (t) => setScreen(t);
  const townTools = { canEdit: st.days.length >= 8 || !!db.profile.advanced };
  const tabs = (tab) => <TabBar tab={tab} go={go} />;
  const open = (s) => { setFrom(screen); setScreen(s); };

  document.documentElement.classList.toggle('gentle', !!db.profile.gentleMode);
  const alertList = alerts(db, { st, milestone, backupDue, day, doneToday });
  const bellCount = unreadCount(alertList, db.seen);
  const homeProps = {
    db, day, doneToday, todayStatus, st, milestone, lvl, tw, purse, bellCount, quests, ...restBreak, onFind: () => setFinding(true), backupDue, weekPlanned: plannedDays.size,
    onBell: () => { update((d) => ({ seen: { ...d.seen, ...Object.fromEntries(alertList.map((a) => ['n-' + a.id, true])) } })); open('inbox'); },
    onStart: () => setScreen('checkin'), onSkip: () => setScreen('skip'), onSettings: () => open('settings'),
    onTown: goTown, onPlan: () => setScreen('plan'), onActivity: () => setScreen('activity'), onCardio: () => open('cardio'),
    onMilestoneSeen: () => { update((d) => ({ badges: [...d.badges, { id: milestone.id, earnedAt: date }] })); logEvent(`Badge: ${milestone.name}`, milestone.line); fx('success'); },
    avatarSizes: st.days.length >= 8 ? muscleSizes(db.sessions, date) : null,
  };

  const findGo = (s) => { setFinding(false); fx('tap'); if (s === 'town') goTown(); else if (['settings', 'inbox', 'cardio', 'leaders'].includes(s)) open(s); else setScreen(s); };
  return <>{route()}{finding && <FindAnything onClose={() => setFinding(false)} onGo={findGo} />}<Toaster /><Revealer /></>;

  function route() {
  switch (screen) {
    case 'cardio':
      return <CardioLog db={db} onBack={() => setScreen(from === 'cardio' ? 'home' : from)} onSave={(entry) => {
        const next = { ...db, cardio: [...(db.cardio || []), entry] };
        const g = gain(next);
        update((d) => ({ cardio: [...(d.cardio || []), entry] }));
        celebrate(g, `${entry.minutes} min ${entry.activity} logged`);
        toast(`${entry.minutes} min logged. It counts for your streak.`, 'success');
        setScreen(from === 'cardio' ? 'home' : from);
      }} />;
    case 'family':
    case 'leaders': {
      const wp = weekPoints(db, wk, date);
      const me = { id: db.profile.friendId || 'me', name: db.profile.name, week: wk, points: wp.points, days: wp.days, streak: st.current, level: lvl.level, avatar: db.profile.avatar };
      // F16/F19: the family screen; gentle users only ever see the family co-op view, never the points board.
      if (!FAMILY && (screen === 'family' || db.profile.gentleMode)) return <main className="screen"><TopBar onBack={() => setScreen(from === screen ? 'activity' : from)} title="Family" /><p className="muted">Family mode comes in a later version. For now, everything stays on this phone.</p></main>;
      if (screen === 'family' || db.profile.gentleMode) return <Family db={db} me={{ ...me, date, town: { // G5: small snapshot so family can visit this town in 3D
        buildings: tw.list.filter((b) => b.open).map((b) => b.name), base: tw.base,
        list: tw.list.map((b) => ({ id: b.id, lvl: b.lvl, open: b.open })), place: game.place || {}, decor: game.decor || [],
        outfit: townEdit.outfitColors, avatar: db.profile.avatar || 'man',
        sizes: Object.fromEntries(Object.entries(muscleSizes(db.sessions, date)).map(([g, v]) => [g, { size: v.size }])) } }} setProfile={setProfile} onMove={() => open('cardio')} onBack={() => setScreen(from === screen ? 'activity' : from)} />;
      return <Leaderboard db={db} me={me} week={wk} sizes={muscleSizes(db.sessions, date)} onBack={() => setScreen(from === 'leaders' ? 'town' : from)}
        onName={(name) => setProfile({ name, friendId: db.profile.friendId || 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) })}
        onAdd={(f) => update((d) => ({ friends: [...(d.friends || []).filter((x) => !(x.id === f.id && x.week <= f.week)), f] }))}
        onRemove={(id) => update((d) => ({ friends: (d.friends || []).filter((x) => x.id !== id) }))} />;
    }
    case 'coach':
      return <Coach db={db} setProfile={setProfile} update={update} onBack={() => setScreen('plan')} />;
    case 'badges':
      return <Achievements db={db} ctx={{ bestStreak: st.best }} badges={badges(db, date)} onBack={() => setScreen('activity')}
        onClaim={(r) => { update((d) => ({ achieved: { ...(d.achieved || {}), [r.id]: (d.achieved?.[r.id] || 0) + 1 } })); fx('success'); toast(`${r.name}: +${r.reward} coins`, 'success'); }} />;
    case 'form':
      return <FormCheck onBack={() => setScreen('activity')} />;
    case 'stats':
      return <Stats db={db} onBack={() => setScreen('activity')} />;
    case 'flex':
      return <FlexPoses db={db} onBack={() => setScreen('activity')} onShot={(entry) => update((d) => ({ photoLog: [...(d.photoLog || []), entry] }))} />;
    case 'forSomeone':
      return <PlanForSomeone maker={db.profile.name || 'A friend'} onBack={() => setScreen('splits')} />;
    case 'importPlan':
      return planIn ? <ImportPlan file={planIn} onBack={() => setScreen('settings')} onApply={({ screener, gentle }) => {
        const s = { ...planIn.split, id: 'imp' + Date.now(), name: `${planIn.split.name} (from ${planIn.from})` };
        update((d) => {
          const splits = [...(d.splits || []), s];
          if (!d.plan.splitId) splits.unshift({ ...splitFromPlan(d.plan, d.sessions), id: 'prev' + Date.now(), name: d.plan.name + ' (original)' });
          return { splits, plan: planFromSplit(s, date), profile: { ...d.profile, screener: { ...(d.profile.screener || {}), ...screener }, gentleMode: gentle || d.profile.gentleMode } };
        });
        setPlanIn(null); fx('success'); toast(`You’re on ${planIn.from}’s plan. Your old plan is saved in My splits.`, 'success', 4000); setScreen('plan');
      }} /> : null;
    case 'splits':
      return <SplitBuilder db={db} onBack={() => setScreen('plan')} onForSomeone={() => setScreen('forSomeone')}
        onSaveSplit={(s) => update((d) => ({ splits: [...(d.splits || []).filter((x) => x.id !== s.id), s], ...(d.plan.splitId === s.id ? { plan: { ...planFromSplit(s, d.plan.startedAt || date), cycleDone: d.plan.cycleDone || 0 } } : {}) }))}
        onSaveExercise={(e) => update((d) => ({ customExercises: [...(d.customExercises || []), e] }))}
        onKeep={(id) => update((d) => ({ kept: { ...(d.kept || {}), [id]: true } }))}
        onUse={(s, when) => {
          update((d) => {
            const splits = [...(d.splits || []).filter((x) => x.id !== s.id), s];
            // Keep the plan being left, so switching back is one tap.
            if (!d.plan.splitId) splits.unshift({ ...splitFromPlan(d.plan, d.sessions), id: 'prev' + Date.now(), name: d.plan.name + ' (original)' });
            const plan = planFromSplit(s, date);
            if (when === 'next') { const n = new Date(); n.setDate(n.getDate() + 7); return { splits, pendingPlan: { from: weekStart(n), plan } }; }
            return { splits, plan, pendingPlan: null };
          });
          toast(when === 'next' ? `“${s.name}” starts on Monday.` : `Switched to “${s.name}”. Re-download calendar reminders if you use them.`, 'success', 3500);
          setScreen('plan');
        }} />;
    case 'plan':
      return <>
        <PlanScreen db={db} weekKey={wk} doneDays={doneDays} first={firstPlan} onCoach={() => setScreen('coach')} onSplits={() => setScreen('splits')} onCardio={() => open('cardio')} onForSomeone={() => setScreen('forSomeone')} onFind={() => setFinding(true)} onHome={() => { setFirstPlan(false); setScreen('home'); }}
          onToggle={(i, v) => update((d) => ({ overrides: { ...d.overrides, [wk]: { ...(d.overrides[wk] || {}), [i]: v } } }))} />
        {!firstPlan && tabs('plan')}
      </>;
    case 'checkin':
      return <CheckIn onBack={() => setScreen('home')} onDone={startFromCheckin} />;
    case 'rest':
      return (
        <main className="screen center-col">
          <KaraHead size={160} mood="sad" label="Kara, worried" />
          <h1>Rest counts too.</h1>
          <p className="sub">{restNote}</p>
          <p className="sub">No token used, no guilt. Your streak is safe.</p>
          <div className="bottom"><Btn onClick={() => setScreen('home')}>Back home</Btn></div>
        </main>
      );
    case 'warmup':
      return db.active ? <Warmup active={db.active} gentle={db.profile.gentleMode} onBack={() => { update(() => ({ active: null })); setScreen('home'); }} onStart={(warmed) => { if (warmed) update((d) => ({ active: { ...d.active, warmupDone: true } })); setScreen('session'); }} /> : null;
    case 'session':
      return db.active ? <Session active={db.active} sessions={db.sessions} profile={db.profile} onFinish={finish} onSwap={swap} onUnit={(id, u) => setProfile({ exUnits: { ...(db.profile.exUnits || {}), [id]: u } })}
        update={(fn) => update((d) => ({ active: fn(d.active) }))} /> : <><Home {...homeProps} />{tabs('home')}</>;
    case 'skip':
      return <SkipScreen checkin={db.checkins.find((c) => c.date === date)} profile={db.profile} tokenLeft={st.tokenLeft} firstTime={!db.seen.skip}
        onBack={() => setScreen('home')} onMission={(id) => { setMissionId(id); setScreen('mission'); }} onSkip={skipToday} />;
    case 'mission':
      return <MissionScreen mission={MISSIONS.find((m) => m.id === missionId)} onBack={() => setScreen('skip')} onDone={doMission} />;
    case 'settings':
      return <Settings db={db} onBack={() => setScreen(from === 'settings' ? 'home' : from)} setProfile={setProfile}
        onBackedUp={() => update(() => ({ lastBackup: new Date().toISOString() }))}
        onRestore={(data) => update(() => ({ ...data, active: null }))} onImportPlan={(f) => { setPlanIn(f); setScreen('importPlan'); }} onBreak={restBreak.onBreak} onEndBreak={restBreak.onEndBreak} />;
    case 'activity':
      return <><Activity db={db} lvl={lvl} xp={xp} tw={tw} badges={badges(db, date)} onCardio={() => open('cardio')} onFlex={() => setScreen('flex')} onStats={() => setScreen('stats')} onForm={() => setScreen('form')} onFamily={() => open('family')} onBadges={() => setScreen('badges')} achReady={claimable(achProgress(db, { bestStreak: st.best }))} onTown={goTown} />{tabs('activity')}</>;
    case 'town':
      return <><TownScreen t={tw} game={game} purse={purse} onLeaders={() => open('leaders')} {...townEdit} {...townTools} quests={quests} onTick={tickQuest} chest={chest} onChest={openChest} canBuild={(id) => whyNot(game, id, buildCtx)} onBuild={build} sizes={muscleSizes(db.sessions, date)} avatar={db.profile.avatar} lvl={lvl} onPickAvatar={(a) => { setProfile({ avatar: a }); fx('success'); }}
        onTrain={() => setScreen(doneToday ? 'home' : 'checkin')} doneToday={doneToday} />{db.profile.avatar && tabs('town')}</>;
    case 'inbox':
      return <Inbox list={alertList} onBack={() => setScreen(from === 'inbox' ? 'home' : from)} onGo={(s) => setScreen(s)} />;
    case 'finish':
      return <Finish summary={summary} onDone={() => setScreen('home')} />;
    default:
      return <><Home {...homeProps} />{tabs('home')}</>;
  }
  }
}
