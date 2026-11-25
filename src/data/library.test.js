// F9, F6 and F23 "done when" checks. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, BY_ID } from './exercises.js';
import { MISSIONS, pickMissions } from './missions.js';
import { LADDERS, HOME_LADDERS, CALI_LADDERS, variants } from './ladders.js';
import { GENTLE_DAY, UPPER_LOWER } from './splits.js';
import { ladderStep, ladderDay } from '../engine/ladder.js';
import { adaptWorkout } from '../engine/adapt.js';

test('library: about 40+ exercises, unique ids, every reference exists', () => {
  assert.ok(EXERCISES.length >= 40);
  assert.equal(Object.keys(BY_ID).length, EXERCISES.length);
  for (const e of EXERCISES) for (const id of [...e.swaps, e.easier, e.harder].filter(Boolean)) assert.ok(BY_ID[id], `${e.id} → ${id}`);
  for (const l of LADDERS) for (const id of l.steps) assert.ok(BY_ID[id], `${l.id} → ${id}`);
  for (const m of MISSIONS) if (m.exerciseId) assert.ok(BY_ID[m.exerciseId], m.id);
});

test('every exercise has a how-to: 3 steps, 2 cues, a common mistake', () => {
  for (const e of EXERCISES) {
    assert.equal(e.how.length, 3, e.id);
    assert.equal(e.cues.length, 2, e.id);
    assert.ok(e.mistake, e.id);
  }
});

test('every exercise has at least one swap for each joint it stresses', () => {
  for (const e of EXERCISES) for (const joint of e.stresses) {
    const ok = [...e.swaps.map((id) => BY_ID[id]), ...EXERCISES.filter((x) => x.muscle === e.muscle)]
      .some((x) => x.id !== e.id && !x.stresses.includes(joint) && x.place.some((p) => e.place.includes(p)));
    assert.ok(ok, `${e.id} has no ${joint}-safe swap`);
  }
});

test('every gym-only exercise has a home alternative for the same muscle', () => {
  for (const e of EXERCISES.filter((x) => !x.place.includes('home'))) {
    assert.ok(EXERCISES.some((x) => x.muscle === e.muscle && x.place.includes('home')), e.id);
  }
});

test('every exercise has an easier or harder variant; ladder steps have both neighbours', () => {
  for (const e of EXERCISES) {
    const v = variants(e.id);
    assert.ok(v.easier || v.harder, e.id);
  }
  for (const l of LADDERS) l.steps.forEach((id, i) => {
    const v = variants(id, [l]);
    if (i > 0) assert.equal(v.easier, l.steps[i - 1], id);
    if (i < l.steps.length - 1) assert.equal(v.harder, l.steps[i + 1], id);
  });
});

test('missions: the 10 approved ones, sore joints dimmed, default never loads a sore joint', () => {
  assert.equal(MISSIONS.length, 10);
  const { list, defaultId } = pickMissions({ pain: { knee: 'mild' } });
  assert.ok(list.find((m) => m.id === 'chair_squats').dim);
  assert.ok(list.find((m) => m.id === 'wall_sit').dim);
  assert.equal(BY_ID.glute_bridge && MISSIONS.find((m) => m.id === defaultId).stresses.includes('knee'), false);
  for (const pain of [{ wrist: 'mild' }, { shoulder: 'mild' }, { back: 'mild' }, { knee: 'mild', shoulder: 'mild', wrist: 'mild', back: 'mild' }]) {
    const r = pickMissions({ pain });
    const d = MISSIONS.find((m) => m.id === r.defaultId);
    assert.ok(d && !d.stresses.some((j) => pain[j]), JSON.stringify(pain));
    assert.ok(!r.list.slice(0, 3).some((m) => m.dim), 'best fits on top');
  }
});

test('missions: gentle mode dims non-gentle ones, low energy puts easy ones first, buddy is never default', () => {
  const g = pickMissions({}, { gentleMode: true });
  for (const m of g.list) assert.equal(m.dim, !MISSIONS.find((x) => x.id === m.id).gentle, m.id);
  const low = pickMissions({ energy: 'low' });
  assert.deepEqual(low.list.slice(0, 2).map((m) => m.id).sort(), ['stretch', 'walk']);
  assert.notEqual(pickMissions({}).defaultId, 'buddy');
});

const top = (id, n = 3) => ({ id, sets: Array(n).fill({ reps: BY_ID[id].repRange[1] }) });
const short = (id) => ({ id, sets: [{ reps: BY_ID[id].repRange[0] }] });
const pushLadder = HOME_LADDERS.find((l) => l.id === 'home_push');

test('ladder: next step unlocks after the top of the range 2 sessions in a row', () => {
  assert.equal(ladderStep(pushLadder, []).exerciseId, 'wall_push_up');
  assert.equal(ladderStep(pushLadder, [{ date: 'd1', exercises: [top('wall_push_up')] }]).index, 0);
  const two = ladderStep(pushLadder, [{ date: 'd1', exercises: [top('wall_push_up')] }, { date: 'd2', exercises: [top('wall_push_up')] }]);
  assert.equal(two.exerciseId, 'incline_push_up');
  assert.deepEqual(two.unlockedAt, [{ id: 'incline_push_up', date: 'd2' }]);
});

test('ladder: a short session in between resets the count', () => {
  const r = ladderStep(pushLadder, [
    { date: 'd1', exercises: [top('wall_push_up')] },
    { date: 'd2', exercises: [short('wall_push_up')] },
    { date: 'd3', exercises: [top('wall_push_up')] },
  ]);
  assert.equal(r.index, 0);
  assert.equal(r.toGo, 1);
});

test('ladder: the last step stays put', () => {
  const l = HOME_LADDERS.find((x) => x.id === 'home_balance');
  const s = [1, 2, 3, 4, 5, 6].map((d) => ({ date: 'd' + d, exercises: [top('single_leg_stand'), top('backpack_carry')] }));
  assert.equal(ladderStep(l, s).exerciseId, 'backpack_carry');
});

test('every style makes a full-body workout that still works with any sore joint', () => {
  const styles = {
    gym: [UPPER_LOWER.days.upper_a, UPPER_LOWER.days.lower_a],
    home: [ladderDay('Home basics', HOME_LADDERS)],
    cali: [ladderDay('Calisthenics', CALI_LADDERS)],
    gentle: [GENTLE_DAY],
  };
  for (const [style, days] of Object.entries(styles)) {
    const place = style === 'gym' ? 'gym' : 'home';
    const profile = { gentleMode: style === 'gentle' };
    const muscles = new Set(days.flatMap((d) => adaptWorkout({ day: d, place, profile }).exercises.map((e) => BY_ID[e.id].muscle)));
    // Home basics has no shoulder ladder on purpose (F23); push-ups train them as secondary.
    const need = style === 'home' ? ['legs', 'back', 'chest', 'core'] : ['legs', 'back', 'chest', 'shoulders'];
    for (const m of need) assert.ok(muscles.has(m), `${style} misses ${m}`);
    for (const joint of ['knee', 'back', 'shoulder', 'wrist']) for (const d of days) {
      const w = adaptWorkout({ day: d, place, profile, checkin: { pain: { [joint]: 'mild' } } });
      assert.ok(w.exercises.length >= d.items.length - 1, `${style} ${joint}: ${w.notes.join(' ')}`);
    }
  }
});
