import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metres, newTrack, addFix, pauseTrack, stats, paceText, thin } from './gps.js';

// A straight line north: 0.001° lat ≈ 111 m, one fix every 30 s (≈ 3.7 m/s, a run).
const fix = (i, t = i * 30000, extra = {}) => ({ lat: 14.5 + i * 0.001, lng: 121, t, acc: 5, alt: null, ...extra });

test('metres between two fixes', () => {
  assert.ok(Math.abs(metres(fix(0), fix(1)) - 111.2) < 1);
});

test('track adds up distance, moving time, splits; drops glitches', () => {
  let tr = newTrack();
  for (let i = 0; i <= 10; i++) tr = addFix(tr, fix(i));
  tr = addFix(tr, { ...fix(50), t: 11 * 30000 }); // 4 km jump in 30 s: glitch
  tr = addFix(tr, { ...fix(11), acc: 80 }); // inaccurate
  const s = stats(tr);
  assert.ok(Math.abs(s.km - 1.112) < 0.01);
  assert.equal(s.seconds, 300);
  assert.equal(s.splits.length, 1);
  assert.equal(paceText(s.seconds, s.km), '4:30');
});

test('a pause does not join the gap', () => {
  let tr = addFix(addFix(newTrack(), fix(0)), fix(1));
  tr = pauseTrack(tr);
  tr = addFix(addFix(tr, fix(5, 600000)), fix(6, 630000));
  assert.ok(Math.abs(stats(tr).km - 0.222) < 0.01);
  assert.equal(thin(tr).length, 2);
});
