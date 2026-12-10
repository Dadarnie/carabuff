import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanChanges, applyChanges } from './aicoach.js';
import { BY_ID } from '../data/exercises.js';

const [a, b, c] = Object.keys(BY_ID);
const split = { days: { d1: { title: 'Day 1', items: [{ id: a, sets: 3 }, { id: b, sets: 3 }] } } };

test('cleanChanges drops unknown days, ids and ops; caps sets', () => {
  const ch = cleanChanges({ changes: [
    { day: 'd1', op: 'sets', id: a, sets: 9 }, { day: 'nope', op: 'sets', id: a }, { day: 'd1', op: 'swap', id: b, to: 'fake' },
    { day: 'd1', op: 'add', to: c, sets: 2 }, { day: 'd1', op: 'explode', id: a },
  ] }, split);
  assert.deepEqual(ch.map((x) => [x.op, x.id, x.sets]), [['sets', a, 6], ['add', c, 2]]);
});

test('applyChanges edits a copy, never the original', () => {
  const out = applyChanges(split, [{ day: 'd1', op: 'remove', id: b }, { day: 'd1', op: 'swap', id: a, to: c }]);
  assert.deepEqual(out.days.d1.items, [{ id: c, sets: 3 }]);
  assert.equal(split.days.d1.items.length, 2);
});

test('localDraft: low-volume muscle gets a set; stalled lift gets swapped', async () => {
  const { localDraft } = await import('./aicoach.js');
  const ex = Object.values(BY_ID).find((e) => e.equipment !== 'bodyweight' && Object.values(BY_ID).some((x) => x.muscle === e.muscle && x.id !== e.id));
  const sp = { days: { d1: { name: 'A', items: [{ id: ex.id, sets: 3 }] } } };
  const flat = ['2026-11-01', '2026-11-04', '2026-11-08', '2026-11-11'].map((date) => ({ date, exercises: [{ id: ex.id, sets: [{ reps: 5, weight: 60 }] }] }));
  const ops = localDraft(sp, flat).changes.map((c) => c.op);
  assert.ok(ops.includes('sets') && ops.includes('swap'));
  assert.equal(localDraft(sp, []).changes.some((c) => c.op === 'swap'), false);
});
