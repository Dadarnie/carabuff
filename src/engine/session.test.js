// F5 checks: ramp-up sets, PRs, pre-fill, swaps. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prefill, rampSets, isPR, swapOptions } from './session.js';

const past = [
  { date: '2026-11-20', exercises: [{ id: 'bench_press', target: { reps: 5, weight: 60 }, sets: [{ reps: 5, weight: 60 }, { reps: 5, weight: 60 }, { reps: 5, weight: 60 }] }] },
  { date: '2026-11-17', exercises: [{ id: 'bench_press', target: { reps: 5, weight: 57.5 }, sets: [{ reps: 5, weight: 57.5 }] }] },
];

test('pre-fill uses the newest session and the coach target', () => {
  const p = prefill('bench_press', 3, past);
  assert.deepEqual(p.target, { reps: 5, weight: 62.5 });
  assert.equal(p.sets.length, 3);
  assert.equal(p.last, '5, 5, 5 at 60 kg');
});

test('first time: a starter weight, no history line', () => {
  const p = prefill('back_squat', 3, []);
  assert.equal(p.target.weight, 20);
  assert.equal(p.last, null);
  assert.equal(prefill('push_up', 3, []).target.weight, 0);
});

test('ramp-up sets: 50/70/85% of working weight, only for heavy lifts', () => {
  assert.deepEqual(rampSets(100).map((s) => [s.weight, s.reps]), [[50, 8], [70, 5], [85, 3]]);
  assert.deepEqual(rampSets(62.5).map((s) => s.weight), [32.5, 45, 52.5]);
  assert.equal(rampSets(30).length, 0);
  assert.ok(rampSets(100).every((s) => s.warmup));
});

test('PR only when weight × reps beats the best', () => {
  assert.equal(isPR('bench_press', { weight: 60, reps: 5 }, past), false);
  assert.equal(isPR('bench_press', { weight: 62.5, reps: 5 }, past), true);
  assert.equal(isPR('bench_press', { weight: 60, reps: 6 }, past), true);
  assert.equal(isPR('back_squat', { weight: 60, reps: 5 }, past), false, 'no history, no PR');
});

test('mid-session swap: safe, same muscle, not already in the workout', () => {
  const opts = swapOptions('bench_press', { sore: ['wrist'], exclude: ['db_bench_neutral'] });
  assert.equal(opts[0].id, 'chest_press_machine');
  assert.ok(opts.every((e) => e.muscle === 'chest' && !e.stresses.includes('wrist') && e.id !== 'db_bench_neutral'));
});
