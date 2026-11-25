// F9 demo checks: every exercise has a demo, limbs keep their length, the figure stays on stage. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solve, ik, L } from './rig.js';
import { EXERCISES } from '../data/exercises.js';
import { demoFor } from '../data/demos.js';
import { LADDERS } from '../data/ladders.js';

const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 0.05, `${msg}: ${a.toFixed(2)} vs ${b}`);

test('ik keeps both bone lengths, even when the target is out of reach', () => {
  for (const target of [[30, 40], [200, 0], [0, 1]]) {
    const [mid, end] = ik([0, 0], target, 30, 28, 'front');
    near(len([0, 0], mid), 30, 'upper');
    near(len(mid, end), 28, 'lower');
  }
  assert.ok(ik([0, 0], [0, 50], 40, 40, 'front')[0][0] > 0, 'front bend goes +x');
  assert.ok(ik([0, 0], [0, 50], 40, 40, 'back')[0][0] < 0, 'back bend goes -x');
});

test('every exercise and ladder step has a demo with a start and end pose', () => {
  for (const e of EXERCISES) assert.ok(demoFor(e.id)?.a && demoFor(e.id)?.b, e.id);
  for (const l of LADDERS) for (const id of l.steps) assert.ok(demoFor(id), id);
});

test('limbs keep their length through the whole rep, and the figure stays on stage', () => {
  for (const e of EXERCISES) {
    const d = demoFor(e.id);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const j = solve(d.a, d.b, t);
      near(len(j.hip, j.shoulder), L.torso, `${e.id} torso`);
      for (const [a, b, l] of [['shoulder', 'elbow', L.upper], ['elbow', 'hand', L.fore], ['shoulder', 'elbow2', L.upper], ['elbow2', 'hand2', L.fore],
        ['hip', 'knee', L.thigh], ['knee', 'foot', L.shin], ['hip', 'knee2', L.thigh], ['knee2', 'foot2', L.shin]]) {
        if (j.foreshortened && /elbow|hand/.test(a + b)) assert.ok(len(j[a], j[b]) <= l + 0.05, `${e.id} ${a}-${b} too long`);
        else near(len(j[a], j[b]), l, `${e.id} ${a}-${b} at ${t}`);
      }
      for (const [k, p] of Object.entries(j).filter(([, v]) => Array.isArray(v))) {
        assert.ok(p[0] > -25 && p[0] < 245 && p[1] > -30 && p[1] < 210, `${e.id} ${k} off stage at ${t}: ${p.map(Math.round)}`);
      }
    }
  }
});
