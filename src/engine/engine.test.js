// F4 "done when": every rule produces the expected workout. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adaptWorkout } from './adapt.js';
import { nextTarget, weeklySets, untrained, plateMath } from './coach.js';
import { BY_ID } from '../data/exercises.js';
import { UPPER_LOWER } from '../data/splits.js';

const upper = UPPER_LOWER.days.upper_a;
const lower = UPPER_LOWER.days.lower_a;
const ids = (w) => w.exercises.map((e) => e.id);

test('no pain, okay energy: plan unchanged', () => {
  const w = adaptWorkout({ day: lower, checkin: { mood: 4, energy: 'okay' } });
  assert.deepEqual(ids(w), lower.items.map((i) => i.id));
  assert.deepEqual(w.exercises.map((e) => e.sets), lower.items.map((i) => i.sets));
  assert.equal(w.optionalExtraSet, false);
});

test('sharp pain: no workout, see a doctor', () => {
  const w = adaptWorkout({ day: lower, checkin: { pain: { knee: 'sharp' } } });
  assert.equal(w.rest, true);
  assert.match(w.notes[0], /doctor/);
});

test('mild knee: squat and leg press swapped, each explains why', () => {
  const w = adaptWorkout({ day: lower, checkin: { pain: { knee: 'mild' } } });
  assert.ok(!ids(w).includes('back_squat') && !ids(w).includes('leg_press'));
  assert.ok(ids(w).includes('glute_bridge'));
  assert.equal(w.exercises[0].why, 'Back squat swapped for Glute bridge (knee)');
  assert.equal(new Set(ids(w)).size, ids(w).length, 'no exercise twice');
});

test('swaps never repeat a move the day already has', () => {
  for (const joint of ['knee', 'back', 'shoulder', 'wrist']) for (const day of [upper, lower]) {
    const w = adaptWorkout({ day, checkin: { pain: { [joint]: 'mild' } } });
    assert.equal(new Set(ids(w)).size, ids(w).length, `${joint} on ${day.name}`);
  }
});

test('mild lower back: deadlift-style and rows swapped', () => {
  const w = adaptWorkout({ day: upper, checkin: { pain: { back: 'mild' } } });
  assert.ok(ids(w).includes('chest_supported_row'));
  assert.ok(!ids(w).includes('barbell_row') && !ids(w).includes('overhead_press'));
});

test('mild shoulder: overhead press becomes landmine press', () => {
  const w = adaptWorkout({ day: upper, checkin: { pain: { shoulder: 'mild' } } });
  assert.ok(ids(w).includes('landmine_press'));
  assert.ok(!ids(w).includes('bench_press'));
});

test('mild wrist: bench becomes a machine press', () => {
  const w = adaptWorkout({ day: upper, checkin: { pain: { wrist: 'mild' } } });
  assert.equal(w.exercises[0].id, 'chest_press_machine');
});

test('low energy or low mood: about 30% fewer sets', () => {
  for (const checkin of [{ energy: 'low' }, { mood: 2, energy: 'okay' }]) {
    const w = adaptWorkout({ day: lower, checkin });
    assert.deepEqual(w.exercises.map((e) => e.sets), lower.items.map((i) => Math.max(1, Math.round(i.sets * 0.7))));
    assert.ok(w.exercises.reduce((t, e) => t + e.sets, 0) < lower.items.reduce((t, i) => t + i.sets, 0));
  }
});

test('high energy: offers one optional extra set', () => {
  assert.equal(adaptWorkout({ day: lower, checkin: { energy: 'high' } }).optionalExtraSet, true);
});

test('gentle mode: only gentle moves, longer rest', () => {
  const w = adaptWorkout({ day: upper, profile: { gentleMode: true } });
  assert.ok(w.exercises.every((e) => BY_ID[e.id].level === 'gentle'));
  assert.ok(ids(w).includes('band_chest_press') && ids(w).includes('band_row'));
  assert.equal(w.exercises.find((e) => e.id === 'band_row').restSec, 135);
});

test('quiet mode: free weights swapped for machines where possible', () => {
  const w = adaptWorkout({ day: upper, profile: { quietMode: true } });
  assert.equal(w.exercises[0].id, 'chest_press_machine');
  assert.match(w.exercises[0].why, /quiet mode/);
});

test('home: gym-only moves swapped for home ones', () => {
  const w = adaptWorkout({ day: lower, place: 'home' });
  assert.ok(w.exercises.every((e) => BY_ID[e.id].place.includes('home')));
});

const bench = BY_ID.bench_press; // linear, 5-8
const curl = BY_ID.db_curl; // double, 10-15, +1 kg
const log = (weight, reps, done) => ({ id: 'x', target: { reps, weight }, sets: done.map((r) => ({ reps: r, weight })) });

test('first time: no weight yet', () => {
  assert.equal(nextTarget(bench, []).weight, null);
});

test('linear: all reps done adds weight and says why', () => {
  const t = nextTarget(bench, [log(40, 5, [5, 5, 5])]);
  assert.equal(t.weight, 42.5);
  assert.match(t.why, /Last time 3×5 at 40 kg/);
});

test('missed reps never add load', () => {
  assert.equal(nextTarget(bench, [log(40, 5, [5, 5, 4])]).weight, 40);
});

test('two stalls in a row: deload 10%', () => {
  const t = nextTarget(bench, [log(60, 5, [5, 4, 4]), log(60, 5, [5, 5, 3])]);
  assert.equal(t.weight, 55);
  assert.match(t.why, /deload/);
});

test('double progression: add reps, then weight at the top', () => {
  assert.deepEqual([nextTarget(curl, [log(10, 10, [10, 10])]).reps, nextTarget(curl, [log(10, 10, [10, 10])]).weight], [11, 10]);
  const top = nextTarget(curl, [log(10, 15, [15, 15])]);
  assert.deepEqual([top.reps, top.weight], [10, 11]);
});

test('advanced: hard last time + low energy lowers the weight', () => {
  assert.equal(nextTarget(bench, [log(40, 5, [5, 5, 5])], { lowerWeight: true }).weight, 37.5);
});

test('weekly sets: secondary muscles count half', () => {
  const week = [{ date: '2026-11-23', exercises: [{ id: 'barbell_row', sets: [{}, {}, {}] }, { id: 'lat_pulldown', sets: [{}, {}, {}] }] }];
  const r = Object.fromEntries(weeklySets(week, BY_ID).map((x) => [x.muscle, x]));
  assert.equal(r.back.sets, 6);
  assert.equal(r.arms.sets, 3);
  assert.equal(r.back.message, 'Back: 6 sets this week, aim for 10+.');
});

test('untrained hint after 7 days', () => {
  const s = [{ date: '2026-11-17', exercises: [{ id: 'barbell_row', sets: [{}] }] }, { date: '2026-11-24', exercises: [{ id: 'back_squat', sets: [{}] }] }];
  const r = untrained(s, BY_ID, '2026-11-25', ['back', 'legs', 'chest']);
  assert.deepEqual(r.map((x) => x.muscle), ['back', 'chest']);
  assert.equal(r[0].message, "Your back hasn't had work in 8 days.");
});

test('plate math', () => {
  assert.deepEqual(plateMath(60), { perSide: [20], leftover: 0 });
  assert.deepEqual(plateMath(102.5), { perSide: [25, 15, 1.25], leftover: 0 });
  assert.equal(plateMath(21).leftover, 1);
});
