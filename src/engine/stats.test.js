import test from 'node:test';
import assert from 'node:assert/strict';
import { e1rm, liftSeries, trackedLifts, weeklyVolume, block, deloadSets } from './stats.js';

const byId = { squat: { muscle: 'legs', secondary: ['core'] }, bench: { muscle: 'chest', secondary: ['arms'] } };
const S = [
  { date: '2026-11-02', exercises: [{ id: 'squat', sets: [{ reps: 5, weight: 100 }, { reps: 5, weight: 90 }] }] },
  { date: '2026-11-09', exercises: [{ id: 'squat', sets: [{ reps: 3, weight: 110 }] }, { id: 'bench', sets: [{ reps: 10, weight: 0 }] }] },
];

test('e1rm: Epley, singles, limits', () => {
  assert.equal(e1rm(100, 5), 116.7);
  assert.equal(e1rm(100, 1), 100);
  assert.equal(e1rm(100, 15), 0);
  assert.equal(e1rm(0, 10), 0);
});

test('liftSeries takes the best set per day, oldest first', () => {
  assert.deepEqual(liftSeries(S, 'squat'), [{ date: '2026-11-02', value: 116.7 }, { date: '2026-11-09', value: 121 }]);
  assert.deepEqual(liftSeries(S, 'bench'), []);
});

test('trackedLifts skips bodyweight-only moves', () => assert.deepEqual(trackedLifts(S), ['squat']));

test('weeklyVolume counts sets per muscle per week, secondary as half', () => {
  const v = weeklyVolume(S, byId, '2026-11-10', 2);
  assert.equal(v[0].week, '2026-11-02');
  assert.equal(v[0].sets.legs, 2);
  assert.equal(v[0].sets.core, 1);
  assert.equal(v[1].sets.chest, 1);
});

test('block: week 4 is a deload; three low check-ins deload early', () => {
  assert.equal(block(S, [], '2026-11-23').week, 4);
  assert.equal(block(S, [], '2026-11-23').deload, true);
  assert.equal(block(S, [], '2026-11-10').deload, false);
  const low = ['2026-11-08', '2026-11-09', '2026-11-10'].map((date) => ({ date, energy: 'low' }));
  assert.equal(block(S, low, '2026-11-10').deload, true);
  assert.equal(deloadSets(4), 2);
  assert.equal(deloadSets(1), 1);
});
