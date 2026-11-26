// F13 / F14 / F20 checks. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xpTotal, levelFor, badges, town, XP } from './xp.js';
import { gearTip, withPro, SEE_PRO } from './gear.js';
import { exportBackup, parseBackup } from '../io.js';

const plan = { week: ['upper_a', null, 'lower_a', null, 'upper_a', null, null] };
const set = (weight, reps) => ({ weight, reps });
const db = {
  profile: { createdAt: '2026-11-23T08:00:00' }, plan, overrides: {},
  checkins: [{ date: '2026-11-23' }, { date: '2026-11-24' }, { date: '2026-11-25' }],
  sessions: [
    { date: '2026-11-23', exercises: [{ id: 'bench_press', target: { reps: 5, weight: 60 }, sets: [set(60, 5)] }] },
    { date: '2026-11-27', exercises: [{ id: 'bench_press', target: { reps: 5, weight: 55 }, sets: [set(62.5, 5)] }] },
  ],
  missions: [{ date: '2026-11-25', minutes: 5 }], skips: [], badges: [],
};

test('XP from the log: check-ins, sessions, missions, honest rest, PRs', () => {
  // 3 check-ins, 2 sessions, 1 mission, 1 rest day with a check-in (Tue 24), 1 PR (62.5×5 > 60×5)
  assert.equal(xpTotal(db, '2026-11-28'), 3 * XP.checkin + 2 * XP.session + XP.mission + XP.honestRest + XP.pr);
});

test('XP is the same after export and import', () => {
  assert.equal(xpTotal(parseBackup(exportBackup(db)), '2026-11-28'), xpTotal(db, '2026-11-28'));
});

test('levels: 100 XP for level 2, then 25 more each level; titles by level', () => {
  assert.deepEqual([levelFor(0).level, levelFor(99).level, levelFor(100).level, levelFor(225).level], [1, 1, 2, 3]);
  assert.equal(levelFor(390).level, 4); // 100, 225, 375 ...
  assert.equal(levelFor(375).level, 4);
  assert.equal(levelFor(390).toNext, 160);
  assert.equal(levelFor(0).title, 'Rookie');
  assert.equal(levelFor(1000).title, 'Regular');
});

test('badges come from the log', () => {
  const b = Object.fromEntries(badges(db, '2026-11-28').map((x) => [x.id, x.earned]));
  assert.equal(b.first_session, '2026-11-23');
  assert.equal(b.first_pr, '2026-11-27');
  assert.equal(b.first_save, '2026-11-25');
  assert.equal(b.first_deload, '2026-11-27'); // target dropped 60 → 55
  assert.equal(b.streak_28, null);
});

test('town: 10 buildings, by level or best streak', () => {
  assert.equal(town(1, 0).list.length, 11);
  assert.deepEqual(town(1, 0).list.filter((b) => b.open).map((b) => b.id), ['hut', 'gym']);
  assert.equal(town(4, 7).built, 6); // hut, gym HQ, rack yard, track, protein shop, well
  assert.equal(town(3, 7).nextByLevel.id, 'shop');
  assert.equal(town(1, 0, { rested: true, badge: true }).built, 4, 'first rest day and first badge unlock the garden and trophy hall');
});

test('gear tips only when something calls for it, pain tips add "see a professional"', () => {
  assert.equal(gearTip('bench_press'), null);
  assert.match(gearTip('bench_press', { pain: { wrist: 'mild' } }), /wrist wraps/);
  assert.match(gearTip('leg_press', { pain: { knee: 'mild' } }), /sleeves/);
  assert.ok(withPro(gearTip('leg_press', { pain: { knee: 'mild' } })).endsWith(SEE_PRO));
  assert.match(gearTip('band_row', { place: 'home' }), /bands/);
  const miss = (date) => ({ date, exercises: [{ id: 'barbell_row', target: { reps: 8 }, sets: [{ reps: 8 }, { reps: 6 }] }] });
  assert.match(gearTip('barbell_row', { sessions: [miss('2026-11-20'), miss('2026-11-23')] }), /straps/);
  assert.equal(gearTip('barbell_row', { sessions: [miss('2026-11-23')] }), null);
});
