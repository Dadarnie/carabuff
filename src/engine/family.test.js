import test from 'node:test';
import assert from 'node:assert/strict';
import { newCode, cleanCode, quest, coopBoard } from './family.js';

test('codes are 6 safe letters; cleanCode tidies typing', () => {
  assert.match(newCode(), /^[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(cleanCode(' ab-c d12x9 '), 'ABCD12');
});

test('quest sums this week only; board never ranks gentle members', () => {
  const ms = [
    { id: 'a', week: 'W', moves: 3, streak: 5 },
    { id: 'b', week: 'old', moves: 9, streak: 9 },
    { id: 'g', week: 'W', moves: 2, streak: 20, gentle: true },
  ];
  assert.deepEqual(quest(ms, 'W', 10), { done: 5, goal: 10, pct: 50 });
  const b = coopBoard(ms, 'W');
  assert.deepEqual(b.ranked.map((m) => m.id), ['b', 'a']);
  assert.equal(b.ranked[0].moves, 0);
  assert.deepEqual(b.gentle.map((m) => m.id), ['g']);
});
