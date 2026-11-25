// F24 checks (no WebGL needed): every 2D demo maps to 3D with the same limb lengths. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frame3d, partInfo, pickQuality } from './rig3d.js';
import { EXERCISES, BY_ID } from '../data/exercises.js';
import { demoFor } from '../data/demos.js';

const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

test('every exercise with 2D pose data also plays in 3D, limbs keep their length', () => {
  for (const e of EXERCISES) {
    const d = demoFor(e.id);
    for (const t of [0, 0.5, 1]) {
      const f = frame3d(d, t);
      assert.equal(f.segs.length, 9, e.id);
      for (const s of f.segs) assert.ok(Math.abs(len(s.a, s.b) - s.len) < 0.001, `${e.id} ${s.id} at ${t}`);
      assert.ok(f.segs.every((s) => s.a.concat(s.b).every(Number.isFinite)), e.id);
    }
  }
});

test('tap a body part: says whether this exercise works it', () => {
  assert.match(partInfo('thigh2', BY_ID.back_squat).text, /worked here \(legs\)/);
  assert.match(partInfo('upperArm', BY_ID.back_squat).text, /not the focus/);
  assert.deepEqual(partInfo('torso', BY_ID.bench_press).worked, ['chest']);
});

test('quality level by device', () => {
  assert.equal(pickQuality({ hardwareConcurrency: 8, deviceMemory: 8 }, 3).level, 'high');
  assert.equal(pickQuality({ hardwareConcurrency: 4, deviceMemory: 4 }, 3).pixelRatio, 1.5);
  assert.deepEqual(pickQuality({ hardwareConcurrency: 2, deviceMemory: 2 }, 3), { level: 'low', shadows: false, pixelRatio: 1 });
});
