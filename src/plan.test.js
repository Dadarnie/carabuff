// F2 "done when": every split gives each muscle about 10–20 sets a week. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan, dayFor, minutes } from './plan.js';
import { weeklySets } from './engine/coach.js';
import { BY_ID } from './data/exercises.js';

const weekSets = (plan) => {
  const sessions = plan.week.filter(Boolean).map((k) => ({ exercises: dayFor(k).items.map((i) => ({ id: i.id, sets: Array(i.sets).fill({}) })) }));
  return Object.fromEntries(weeklySets(sessions, BY_ID).map((r) => [r.muscle, r.sets]));
};

test('gym splits for 3–6 days: each main muscle gets about 10–20 sets a week', () => {
  for (const days of [3, 4, 5, 6]) {
    const sets = weekSets(buildPlan({ days, styles: ['gym'] }));
    for (const m of ['legs', 'back', 'chest', 'shoulders']) {
      assert.ok(sets[m] >= 9 && sets[m] <= 24, `${days} days, ${m}: ${sets[m]}`);
    }
  }
});

test('plan has the right number of training days, named, with a time estimate', () => {
  for (const days of [2, 3, 4, 5, 6]) {
    const p = buildPlan({ days, styles: ['gym'] });
    assert.equal(p.week.filter(Boolean).length, days);
    for (const k of p.week.filter(Boolean)) {
      const d = dayFor(k);
      assert.ok(d.title && d.items.length >= 5, k);
      assert.ok(minutes(d) >= 30 && minutes(d) <= 75, `${k}: ${minutes(d)} min`);
    }
  }
});

test('screener yes → gentle plan; home and calisthenics cap at 3 full-body days', () => {
  assert.equal(buildPlan({ days: 4, styles: ['gym'], gentleMode: true }).style, 'gentle');
  const home = buildPlan({ days: 5, styles: ['home'] });
  assert.equal(home.week.filter(Boolean).length, 3);
  assert.equal(dayFor('home').items[0].id, 'chair_sit_to_stand');
  assert.equal(buildPlan({ days: 4, styles: ['home', 'cali'] }).style, 'cali');
});
