// F7 / F15 / F18 "done when" checks. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayStatuses, streak, checkinStreak, rings, newMilestones } from './streak.js';

// Mon 2026-11-23 start. Plan: train Mon, Wed, Fri; rest the other days.
const plan = { week: ['upper_a', null, 'lower_a', null, 'upper_a', null, null] };
const base = (o = {}) => ({ profile: { createdAt: '2026-11-23T08:00:00Z' }, plan, overrides: {}, sessions: [], missions: [], checkins: [], ...o });
const s = (date) => ({ date, minutes: 45, exercises: [] });

test('training days, missions and planned rest all count', () => {
  const db = base({ sessions: [s('2026-11-23'), s('2026-11-27')], missions: [{ date: '2026-11-25', minutes: 5 }] });
  const r = streak(db, '2026-11-28');
  assert.equal(r.current, 6);
  assert.deepEqual(r.days.map((d) => d.status), ['train', 'rest', 'mission', 'rest', 'train', 'rest']);
});

test('one missed day a week is covered by the free rest token', () => {
  const db = base({ sessions: [s('2026-11-23'), s('2026-11-27')] }); // Wed missed
  const r = streak(db, '2026-11-28');
  assert.equal(r.days[2].status, 'token');
  assert.equal(r.current, 6);
  assert.equal(r.tokenLeft, false);
});

test('a second missed day in the same week breaks the streak (it never goes negative)', () => {
  const db = base({ sessions: [s('2026-11-23')] }); // Wed and Fri missed
  const r = streak(db, '2026-11-29');
  assert.equal(r.days[4].status, 'missed');
  assert.equal(r.current, 2); // Sat + Sun rest after the break
  assert.equal(r.best, 4);
});

test('a new week gets a new token', () => {
  const db = base({ sessions: [s('2026-11-23'), s('2026-11-27')] }); // token used Wed of week 1
  const r = streak(db, '2026-12-02'); // Mon 30 Nov missed → week 2 token
  assert.equal(r.days.find((d) => d.date === '2026-11-30').status, 'token');
  assert.equal(r.tokenLeft, false);
});

test('today does not break the streak before it is over', () => {
  const db = base({ sessions: [s('2026-11-23')] });
  const r = streak(db, '2026-11-25');
  assert.equal(r.days.at(-1).status, 'today');
  assert.equal(r.current, 2);
});

test('skipping today with no mission uses the token now, then breaks the streak', () => {
  const db = base({ sessions: [s('2026-11-23')], skips: [{ date: '2026-11-25' }] });
  assert.equal(streak(db, '2026-11-25').days.at(-1).status, 'token');
  const db2 = base({ sessions: [s('2026-11-23')], skips: [{ date: '2026-11-25' }, { date: '2026-11-27' }] });
  const r = streak(db2, '2026-11-27');
  assert.equal(r.days.at(-1).status, 'missed');
  assert.equal(r.current, 0);
});

test('sharp-pain rest counts, and switching a day to rest counts', () => {
  const db = base({ checkins: [{ date: '2026-11-23', pain: { knee: 'sharp' } }], overrides: { '2026-11-23': { 2: 'rest' } } });
  const r = streak(db, '2026-11-26');
  assert.deepEqual(r.days.map((d) => d.status).slice(0, 4), ['rest', 'rest', 'rest', 'rest']);
});

test('days before sign-up are ignored', () => {
  const db = base({ profile: { createdAt: '2026-11-25T20:00:00Z' } });
  assert.equal(dayStatuses(db, '2026-11-25').length, 1);
});

test('check-in streak counts back from today or yesterday', () => {
  const c = ['2026-11-23', '2026-11-24', '2026-11-25'].map((date) => ({ date }));
  assert.equal(checkinStreak(c, '2026-11-25'), 3);
  assert.equal(checkinStreak(c, '2026-11-26'), 3);
  assert.equal(checkinStreak(c, '2026-11-27'), 0);
});

test('rings come from the log: a mission fills Train halfway', () => {
  const db = base({ sessions: [s('2026-11-23')], missions: [{ date: '2026-11-24', minutes: 5 }], checkins: [{ date: '2026-11-24' }] });
  assert.deepEqual([rings(db, '2026-11-23').moveP, rings(db, '2026-11-23').trainP, rings(db, '2026-11-23').checkP], [1, 1, 0]);
  const r = rings(db, '2026-11-24');
  assert.deepEqual([r.move, r.trainP, r.checkP], [5, 0.5, 1]);
});

test('milestones trigger once', () => {
  assert.deepEqual(newMilestones(6).map((m) => m.day), []);
  assert.deepEqual(newMilestones(31).map((m) => m.day), [7, 30]);
  assert.deepEqual(newMilestones(31, [{ id: 'm7' }]).map((m) => m.day), [30]);
});
