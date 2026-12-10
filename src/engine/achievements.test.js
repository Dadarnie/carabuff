import test from 'node:test';
import assert from 'node:assert/strict';
import { progress, claimable, achievementCoins } from './achievements.js';

const sessions = Array.from({ length: 12 }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, exercises: [{ id: 'x', sets: [{ reps: 5, weight: 100 }] }] }));

test('stars come from the log; claims unlock coins one star at a time', () => {
  const db = { sessions, achieved: {} };
  let r = progress(db).find((a) => a.id === 'sessions');
  assert.deepEqual([r.value, r.stars, r.claimed, r.canClaim, r.target, r.reward], [12, 1, 0, true, 10, 50]);
  db.achieved = { sessions: 1 };
  r = progress(db).find((a) => a.id === 'sessions');
  assert.deepEqual([r.canClaim, r.target, r.reward], [false, 50, 200]);
  assert.equal(achievementCoins(db), 50);
});

test('streak uses the context; claimable counts ready stars', () => {
  const rows = progress({ sessions: [] }, { bestStreak: 31 });
  assert.equal(rows.find((a) => a.id === 'streak').stars, 2);
  assert.equal(claimable(rows), 1);
});
