import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metricSeries, records, previousSets, liveTotals } from './lifts.js';

const S = [
  { date: '2026-11-01', exercises: [{ id: 'bench', sets: [{ weight: 50, reps: 10 }, { weight: 55, reps: 8 }] }] },
  { date: '2026-11-08', exercises: [{ id: 'bench', sets: [{ weight: 57.5, reps: 6 }, { weight: 50, reps: 12 }] }] },
];

test('metric series per day', () => {
  assert.deepEqual(metricSeries(S, 'bench', 'heaviest').map((p) => p.value), [55, 57.5]);
  assert.deepEqual(metricSeries(S, 'bench', 'session').map((p) => p.value), [940, 945]);
  assert.deepEqual(metricSeries(S, 'bench', 'reps').map((p) => p.value), [10, 12]);
  assert.equal(metricSeries(S, 'bench', 'heaviest', '2026-11-05').length, 1);
});

test('records, previous sets and live totals', () => {
  assert.equal(records(S, 'bench').heaviest.value, 57.5);
  assert.equal(previousSets(S, 'bench')[0].weight, 57.5);
  assert.deepEqual(liveTotals([{ sets: [{ weight: 60, reps: 5, done: true }, { weight: 60, reps: 5, done: false }] }]), { volume: 300, sets: 1, reps: 5 });
});
