// Game mode G1 checks: avatar grows from real training, town layout fits the base. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { muscleSizes, weakestGroup, GROUPS, FULL } from './avatar.js';
import { layout, standSpot, scenery, BASE, BASE_START, MAP } from './townLayout.js';
import { town } from './xp.js';

const legDay = (date, sets = 6) => ({ date, exercises: [{ id: 'leg_press', sets: Array(sets).fill({ reps: 10, weight: 60 }) }] });
const days = (n, from = '2026-11-01', every = 2) => Array.from({ length: n }, (_, i) => {
  const d = new Date(Date.parse(from + 'T12:00:00Z') + i * every * 86400000);
  return d.toISOString().slice(0, 10);
});

test('no training: every group starts at size 0', () => {
  const s = muscleSizes([], '2026-11-26');
  for (const g of GROUPS) assert.equal(s[g].size, 0);
});

test('only real logged sets grow a group; untrained groups stay small', () => {
  const s = muscleSizes(days(14).map((d) => legDay(d)), '2026-11-28'); // ~3.5 leg days a week × 6 sets
  assert.ok(s.legs.size > 0.9, `legs ${s.legs.size}`);
  assert.equal(s.chest.size, 0);
  assert.equal(weakestGroup(s), 'back'); // first of the small ones, legs far ahead
});

test('size caps at full, level is 0..10', () => {
  const s = muscleSizes(days(28, '2026-11-01', 1).map((d) => legDay(d, 10)), '2026-11-28');
  assert.equal(s.legs.size, 1);
  assert.equal(s.legs.level, 10);
});

test('after a long break it shrinks, but never below half the best', () => {
  const log = days(14).map((d) => legDay(d));
  const later = muscleSizes(log, '2027-03-01');
  const best = muscleSizes(log, '2026-11-28').legs.size;
  assert.ok(Math.abs(later.legs.size - best / 2) < 1e-9, `${later.legs.size} vs ${best / 2}`);
});

test('helpers count half: rows grow back fully and arms by half', () => {
  const rows = days(28, '2026-11-01', 1).map((date) => ({ date, exercises: [{ id: 'barbell_row', sets: Array(4).fill({ reps: 8 }) }] }));
  const s = muscleSizes(rows, '2026-11-28');
  assert.equal(s.back.weekly, 28);
  assert.equal(s.arms.weekly, 14);
  assert.ok(FULL <= 28);
});

test('town layout: every building sits inside the 12 × 12 base without overlapping', () => {
  const placed = layout(town(10, 90));
  assert.equal(placed.length, 10);
  const taken = new Set();
  for (const b of placed) {
    assert.ok(b.x >= BASE_START && b.z >= BASE_START && b.x + b.w <= BASE_START + BASE && b.z + b.d <= BASE_START + BASE, b.id);
    for (let x = b.x; x < b.x + b.w; x++) for (let z = b.z; z < b.z + b.d; z++) {
      assert.ok(!taken.has(`${x},${z}`), `${b.id} overlaps at ${x},${z}`);
      taken.add(`${x},${z}`);
    }
  }
  const spot = standSpot(placed);
  assert.ok(spot.x > BASE_START && spot.z < BASE_START + BASE, 'avatar stands inside the base');
});

test('scenery stays outside the base and on the map', () => {
  for (const o of scenery()) {
    assert.ok(o.x >= 0 && o.z >= 0 && o.x < MAP && o.z < MAP);
    assert.ok(!(o.x >= BASE_START && o.x < BASE_START + BASE && o.z >= BASE_START && o.z < BASE_START + BASE));
  }
});
