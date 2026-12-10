import test from 'node:test';
import assert from 'node:assert/strict';
import { weekTips } from './weektips.js';

test('spread-out full body weeks get a thumbs up', () => {
  assert.equal(weekTips([0, 2, 4], ['full_a', 'full_b', 'full_a'])[0].kind, 'good');
});

test('back-to-back overlap and long streaks are flagged', () => {
  const t = weekTips([0, 1, 2, 3], ['full_a', 'full_b', 'full_a', 'full_b']).map((x) => x.text).join(' ');
  assert.match(t, /4 training days in a row/);
  assert.match(t, /Mon and Tue both train legs/);
  assert.equal(weekTips([0, 1], ['push', 'legs']).some((x) => x.kind === 'warn'), false);
});
