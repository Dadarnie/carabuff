import test from 'node:test';
import assert from 'node:assert/strict';
import { angle, newTracker, step } from './formcheck.js';

// Side-ish pose: shoulders above hips; knee bend set by hip height. Feet wider than knees when cave=true.
function pose(hipY, { cave = false, lean = 0 } = {}) {
  const p = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5 }));
  const kx = cave ? 0.03 : 0.1;
  p[11] = { x: 0.45 + lean, y: hipY - 0.3 }; p[12] = { x: 0.55 + lean, y: hipY - 0.3 };
  p[23] = { x: 0.42, y: hipY }; p[24] = { x: 0.58, y: hipY };
  p[25] = { x: 0.5 - kx, y: 0.7 }; p[26] = { x: 0.5 + kx, y: 0.7 };
  p[27] = { x: 0.4, y: 0.95 }; p[28] = { x: 0.6, y: 0.95 };
  // bend: push knees forward as hips drop so the knee angle closes
  const fwd = Math.max(0, hipY - 0.45) * 1.2;
  p[23].x -= fwd; p[24].x -= fwd; p[11].x -= fwd; p[12].x -= fwd;
  return p;
}

test('angle of a straight line is 180', () => {
  assert.equal(Math.round(angle({ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 })), 180);
});

test('counts a deep slow rep with no tips, and a shallow fast caving rep with tips', () => {
  const s = newTracker();
  const path = [0.4, 0.6, 0.66, 0.72, 0.65, 0.5, 0.4];
  path.forEach((y, i) => step(s, pose(y), i * 1000));
  assert.equal(s.reps, 1);
  assert.deepEqual(s.last.tips, []);
  [0.4, 0.6, 0.64, 0.45, 0.4].forEach((y, i) => step(s, pose(y, { cave: true }), 10000 + i * 200));
  assert.equal(s.reps, 2);
  assert.ok(s.last.tips.some((t) => t.includes('knees out')));
  assert.ok(s.last.tips.some((t) => t.includes('Slow')));
  assert.ok(s.last.tips.some((t) => t.includes('deeper')));
});
