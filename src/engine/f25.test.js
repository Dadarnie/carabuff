// F25 / F27 checks: load types and units, custom exercises, rotation splits, switching, split checker. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toUnit, fromUnit, showWeight, setScore, loadType, platesText, stepFor } from './load.js';
import { BY_ID, EXERCISES, registerCustom } from '../data/exercises.js';
import { swapOptions, prefill } from './session.js';
import { adaptWorkout } from './adapt.js';
import { keyForWeekday, dayFor, setCustomDays, splitFromPlan, buildPlan } from '../plan.js';
import { planVolume, planFromSplit, switchPreview } from './splits.js';
import { checkSplit } from './splitcheck.js';

test('kg <-> lb shows the same history with no drift (stored values never change)', () => {
  const kg = 61.23;
  assert.equal(+fromUnit(toUnit(kg, 'lb'), 'lb').toFixed(10), kg);
  assert.equal(showWeight(100, 'kg'), '100 kg');
  assert.equal(showWeight(fromUnit(135, 'lb'), 'lb'), '135 lb');
  assert.equal(showWeight(10, 'kg', 'added'), '+10 kg');
  assert.equal(showWeight(20, 'kg', 'assisted'), '−20 kg assist');
  assert.equal(stepFor(BY_ID.bench_press, 'lb'), 5);
  assert.equal(platesText(100, 'kg'), '25 + 15 per side');
  assert.equal(platesText(fromUnit(135, 'lb'), 'lb'), '45 per side');
});

test('every load type has a score that grows the right way', () => {
  assert.equal(loadType(BY_ID.bench_press), 'barbell');
  assert.equal(loadType(BY_ID.plank), 'timed');
  assert.ok(setScore('assisted', { reps: 8, weight: 10 }) > setScore('assisted', { reps: 8, weight: 20 }), 'less help is better');
  assert.ok(setScore('timed', { reps: 45 }) > setScore('timed', { reps: 30 }));
  assert.ok(setScore('added', { reps: 8, weight: 10 }) > setScore('added', { reps: 8, weight: 5 }));
  assert.ok(setScore('distance', { reps: 40, weight: 24 }) > setScore('distance', { reps: 40, weight: 20 }));
});

test('assisted pull-ups progress by LESS assistance; lb users step 5 lb', () => {
  registerCustom([{ id: 'my_assist', name: 'Machine pull-up', muscle: 'back', load: 'assisted', stresses: ['shoulder'], repRange: [6, 8] }]);
  const s = [{ date: '2026-11-20', exercises: [{ id: 'my_assist', target: { reps: 6, weight: 30 }, sets: [{ reps: 8, weight: 30 }, { reps: 8, weight: 30 }] }] }];
  assert.ok(prefill('my_assist', 2, s).target.weight < 30);
  const b = [{ date: '2026-11-20', exercises: [{ id: 'bench_press', target: { reps: 5, weight: fromUnit(135, 'lb') }, sets: [{ reps: 5, weight: fromUnit(135, 'lb') }] }] }];
  assert.equal(Math.round(toUnit(prefill('bench_press', 3, b, { units: 'lb' }).target.weight, 'lb')), 140);
  registerCustom([]);
});

test('custom exercises: joint tags drive swaps; "not sure" is never offered for a sore joint', () => {
  registerCustom([
    { id: 'my_safe', name: 'Cable fly', muscle: 'chest', equipment: 'machine', stresses: [], place: ['gym'] },
    { id: 'my_unsure', name: 'Odd press', muscle: 'chest', equipment: 'machine', unsure: true, place: ['gym'] },
  ]);
  assert.ok(BY_ID.my_safe && EXERCISES.some((e) => e.id === 'my_unsure'));
  const opts = swapOptions('bench_press', { sore: ['shoulder'] }).map((e) => e.id);
  assert.ok(opts.includes('my_safe'));
  assert.ok(!opts.includes('my_unsure'));
  const w = adaptWorkout({ day: { items: [{ id: 'my_unsure', sets: 3 }] }, checkin: { pain: { wrist: 'mild' } } });
  assert.notEqual(w.exercises[0]?.id, 'my_unsure', 'swapped out when any joint is sore');
  registerCustom([]);
  assert.equal(BY_ID.my_safe, undefined);
});

test('a split built from blank runs; rotation walks A, B, C over training days', () => {
  const split = { id: 's1', name: 'Mine', mode: 'rotation', order: ['c_a', 'c_b', 'c_c'],
    days: { c_a: { name: 'A', type: 'lift', items: [{ id: 'bench_press', sets: 4 }] }, c_b: { name: 'B', type: 'lift', items: [{ id: 'back_squat', sets: 5 }] }, c_c: { name: 'C', type: 'lift', items: [{ id: 'barbell_row', sets: 3 }] } },
    week: ['x', null, 'x', null, 'x', null, null] };
  const plan = planFromSplit(split, '2026-11-23');
  setCustomDays(plan.days);
  assert.deepEqual([0, 2, 4].map((i) => keyForWeekday(plan, i, {}, 0)), ['c_a', 'c_b', 'c_c']);
  assert.equal(keyForWeekday({ ...plan, cycleDone: 1 }, 0, {}, 0), 'c_b', 'next workout after one done');
  assert.equal(keyForWeekday(plan, 1, {}, 0), null);
  assert.equal(dayFor('c_b').items[0].id, 'back_squat');
  setCustomDays({});
});

test('switching splits keeps history and can switch back exactly', () => {
  const old = buildPlan({ days: 4, styles: ['gym'] });
  const saved = splitFromPlan(old);
  const mine = planFromSplit(saved, '2026-11-23');
  setCustomDays(mine.days);
  assert.deepEqual(mine.week.map((k) => (k ? dayFor(k).items.map((i) => i.id) : null)), old.week.map((k) => (k ? dayFor(k).items.map((i) => i.id) : null)));
  setCustomDays({});
  const p = switchPreview(saved, { ...saved, days: { ...saved.days, extra: { name: 'X', type: 'lift', items: [{ id: 'db_curl', sets: 6 }] } }, week: [...saved.week.slice(0, 6), 'extra'] }, BY_ID);
  assert.ok(p.changes.some((c) => c.startsWith('Arms')));
});

test('split checker: each check flags, Fix it changes the split, Keep it hides it', () => {
  const day = (items, type = 'lift') => ({ name: 'D', type, items: items.map(([id, sets]) => ({ id, sets })) });
  const s = { id: 'x', name: 'x', mode: 'week', order: ['a', 'b'],
    days: { a: day([['bench_press', 10], ['db_bench_neutral', 10], ['chest_press_machine', 8], ['push_up', 3]]), b: day([['bench_press', 6], ['overhead_press', 3]]) },
    week: ['a', 'b', null, null, null, null, null] };
  const f = checkSplit(s, BY_ID);
  const ids = f.map((x) => x.id);
  for (const want of ['long-a', 'overlap-0-chest', 'vol-low-legs', 'vol-high-chest', 'balance-push-pull', 'redundant-a-horizontal press']) assert.ok(ids.includes(want), want + ' in ' + ids);
  for (const x of f.filter((y) => y.fix)) assert.notDeepEqual(x.fix(s), s, x.id + ' fix changes the split');
  const legs = f.find((x) => x.id === 'vol-low-legs').fix(s);
  assert.ok(planVolume(legs, BY_ID).legs > 0);
  assert.ok(!checkSplit(s, BY_ID, { kept: { 'long-a': true } }).some((x) => x.id === 'long-a'));
  const j = checkSplit({ ...s, days: { ...s.days, a: day([['bench_press', 3], ['dips', 3], ['overhead_press', 3]]) } }, BY_ID);
  assert.ok(j.some((x) => x.id === 'joint-a-shoulder' && x.fix), '3 shoulder moves in one day, with a swap');
  const g = checkSplit({ ...s, days: { a: day([['chair_sit_to_stand', 2]]), b: day([['wall_push_up', 2]]) } }, BY_ID, { profile: { gentleMode: true } });
  assert.ok(g.some((x) => x.id === 'gentle-balance'));
});

// F26 cardio
import { pace, weeklyAerobic, toDist, fromDist, activityOrder } from './cardio.js';
import { dayStatuses, rings } from './streak.js';
test('a logged run fills the Move ring, keeps the streak, and km <-> mi never changes stored data', () => {
  const db = { profile: { createdAt: '2026-11-23T08:00:00' }, plan: { week: ['upper_a', 'upper_a', 'upper_a', 'upper_a', 'upper_a', 'upper_a', 'upper_a'] }, overrides: {},
    sessions: [], missions: [], skips: [], checkins: [], cardio: [{ date: '2026-11-24', activity: 'run', minutes: 45, km: 8, effort: 'moderate' }] };
  assert.equal(dayStatuses(db, '2026-11-24').at(-1).status, 'train');
  assert.equal(rings(db, '2026-11-24').moveP, 1);
  assert.equal(pace(45, 8, 'km'), '5:38 /km');
  assert.equal(+fromDist(toDist(8, 'mi'), 'mi').toFixed(10), 8);
  assert.equal(weeklyAerobic([...db.cardio, { date: '2026-11-25', activity: 'bike', minutes: 30, effort: 'hard' }], '2026-11-23', '2026-11-29'), 105);
  assert.equal(activityOrder([{ activity: 'swim' }, { activity: 'swim' }])[0][0], 'swim', 'favourites first');
});

// F28 plan for someone
import { draftFor, planFile, parsePlanFile } from './forSomeone.js';
test('a plan for a 60+ parent passes the older-adult checks, avoids their joints, and round-trips as a file', () => {
  const split = draftFor({ name: 'Mom', age: '60plus', days: 3, place: 'home', joints: ['knee'] });
  const ids = Object.values(split.days).flatMap((d) => d.items.map((i) => i.id));
  assert.ok(ids.length > 0);
  assert.ok(ids.every((id) => !BY_ID[id].stresses.includes('knee')), 'no knee-loading moves');
  assert.ok(ids.every((id) => BY_ID[id].level === 'gentle'), 'gentle moves only');
  const f = checkSplit(split, BY_ID, { profile: { gentleMode: true, screener: { joint: true } } }).map((x) => x.id);
  assert.ok(!f.some((id) => id.startsWith('gentle') || id.startsWith('joint') || id.startsWith('long')), f.join());
  assert.equal(split.week.filter(Boolean).length, 4, '3 strength days and a walk');
  const back = parsePlanFile(planFile(split, { from: 'Juan', to: 'Mom' }));
  assert.deepEqual(back.split, split);
  assert.equal(back.from, 'Juan');
  assert.throws(() => parsePlanFile('{"app":"carabuff","kind":"backup"}'), /not a Carabuff plan/);
});

// F29 flex poses
import { FLEX_POSES } from '../data/flex.js';
import { solve } from './rig.js';
test('7 flex poses (4 core), each draws on the rig with 3 tips and a camera view', () => {
  assert.equal(FLEX_POSES.length, 7);
  assert.equal(FLEX_POSES.filter((p) => p.core).length, 4);
  for (const p of FLEX_POSES) {
    assert.equal(p.tips.length, 3, p.id);
    assert.ok(['Front', 'Back', 'Side'].includes(p.view), p.id);
    const j = solve(p.pose.a, p.pose.b, 0);
    assert.ok(Object.values(j).flat().every((v) => typeof v !== 'number' || Number.isFinite(v)), p.id);
  }
});

// Less burnout: take a break, tiredness check
import { streak as streakOf, pausedOn, tiredSignal } from './streak.js';
test('a break freezes the streak (no add, no break) and a tired run is noticed', () => {
  const db = { profile: { createdAt: '2026-11-01T08:00:00' }, plan: { week: ['upper_a', 'upper_a', 'upper_a', 'upper_a', 'upper_a', 'upper_a', 'upper_a'] }, overrides: {},
    sessions: ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-10'].map((date) => ({ date, exercises: [] })), missions: [], skips: [], checkins: [], cardio: [],
    pauses: [{ from: '2026-11-04', to: '2026-11-09' }] };
  assert.equal(streakOf(db, '2026-11-10').current, 4, '3 days, a paused week, then 1 more');
  assert.ok(pausedOn(db, '2026-11-05') && !pausedOn(db, '2026-11-10'));
  const low = ['2026-11-08', '2026-11-09', '2026-11-10'].map((date) => ({ date, energy: 'low', mood: 3 }));
  assert.equal(tiredSignal(low, '2026-11-10'), true);
  assert.equal(tiredSignal([...low.slice(0, 2), { date: '2026-11-10', energy: 'high', mood: 4 }], '2026-11-10'), false);
});

// Gear that helps
import { gearFor } from './gear.js';
test('gear tips fit the exercise: straps for heavy pulls, knee sleeves for squats, wraps for presses', () => {
  assert.ok(gearFor('deadlift').some((g) => g.name === 'Lifting straps'));
  assert.ok(gearFor('back_squat').some((g) => g.name === 'Knee sleeves'));
  assert.ok(gearFor('bench_press').some((g) => g.name === 'Wrist wraps'));
  assert.ok(gearFor('hip_thrust').some((g) => g.name === 'Ankle cuff strap'));
  assert.ok(gearFor('pull_up').some((g) => g.name === 'Resistance band'));
  for (const g of gearFor('back_squat')) assert.ok(g.icon && g.why.length > 10);
});

// Ranks
import { weekPoints, myCode, parseCode, board } from './leaders.js';
test('friends leaderboard: weekly points from showing up, codes round-trip, best first', () => {
  const db = { sessions: [{ date: '2026-11-24', exercises: [] }, { date: '2026-11-20', exercises: [] }], missions: [], cardio: [{ date: '2026-11-25', minutes: 20 }], checkins: [{ date: '2026-11-24' }] };
  const wp = weekPoints(db, '2026-11-23', '2026-11-29');
  assert.deepEqual(wp, { points: 50 + 25 + 5, days: 2 });
  const code = myCode({ id: 'u1', name: 'Juan', week: '2026-11-23', points: 80, days: 2, streak: 5, level: 3 });
  const f = parseCode(code);
  assert.equal(f.name, 'Juan'); assert.equal(f.points, 80);
  assert.throws(() => parseCode('hello'), /CB1/);
  const b = board({ id: 'me', name: 'Me', week: '2026-11-23', points: 50, days: 1 }, [f, { ...f, id: 'u2', name: 'Old', week: '2026-11-16' }], '2026-11-23');
  assert.deepEqual(b.ranked.map((r) => r.name), ['Juan', 'Me']);
  assert.equal(b.stale[0].name, 'Old');
});
test('gear tips never match inside a word (machine is not chin)', () => {
  const names = gearFor('chest_press_machine').map((g) => g.name);
  assert.ok(!names.includes('Lifting straps') && !names.includes('Chalk') && !names.includes('Dip belt'), names.join());
  assert.ok(names.includes('Wrist wraps'));
  assert.ok(gearFor('lat_pulldown').some((g) => g.name === 'Lifting straps'));
  assert.ok(!gearFor('leg_curl').some((g) => g.name === 'EZ bar or rope'));
});
