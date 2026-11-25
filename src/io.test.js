// F8, F10, F12 checks. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildICS, exportBackup, parseBackup, daysSinceBackup } from './io.js';
import { LINES, MOOD_FOR, karaSay, karaStats } from './data/kara.js';
import { buildPlan } from './plan.js';

test('Kara: every moment has a mood and lines for all 3 voices, about 30 lines', () => {
  let n = 0;
  for (const [moment, voices] of Object.entries(LINES)) {
    assert.ok(MOOD_FOR[moment], moment);
    for (const v of ['gentle', 'normal', 'savage']) { assert.ok(voices[v]?.length, `${moment} ${v}`); n += voices[v].length; }
  }
  assert.ok(n >= 30, `${n} lines`);
});

test('Kara: gentle mode never uses savage lines', () => {
  const savage = new Set(Object.values(LINES).flatMap((v) => v.savage));
  for (const m of Object.keys(LINES)) for (const date of ['2026-11-25', '2026-11-26', '2026-11-27']) {
    assert.ok(!savage.has(karaSay(m, { voice: 'savage', gentleMode: true, date }).line), m);
  }
});

test('Kara stats come from the log', () => {
  const days = [...Array(10).fill({ status: 'train' }), ...Array(4).fill({ status: 'missed' }), { status: 'today' }];
  assert.deepEqual(karaStats(7, days), { strength: 3, mood: 71 });
});

test('ics: one weekly event with a 1-hour alarm per training day', () => {
  const plan = buildPlan({ days: 3, styles: ['gym'] });
  const ics = buildICS(plan, '2026-11-23', '07:30', new Date('2026-11-25T00:00:00Z'));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 3);
  assert.match(ics, /DTSTART:20261123T073000\r\nDTEND:20261123T08\d\d00\r\nRRULE:FREQ=WEEKLY;BYDAY=MO/);
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=WE/);
  assert.equal((ics.match(/TRIGGER:-PT1H/g) || []).length, 3);
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'));
});

const db = {
  profile: { createdAt: '2026-11-01T00:00:00Z', voice: 'normal' }, plan: { week: ['full_a', null, null, null, null, null, null] },
  overrides: { '2026-11-23': { 2: 'rest' } }, checkins: [{ date: '2026-11-25', mood: 4 }], sessions: [{ date: '2026-11-24', exercises: [] }],
  missions: [], skips: [], badges: [{ id: 'm7' }], seen: { skip: true }, active: { items: [] },
};

test('backup: export, wipe and import restores everything (except an unfinished session)', () => {
  const restored = parseBackup(exportBackup(db));
  const { active, ...rest } = db;
  assert.deepEqual(restored, rest);
});

test('backup: bad files are rejected with a clear message', () => {
  assert.throws(() => parseBackup('not json'), /not a Carabuff backup/);
  assert.throws(() => parseBackup('{"app":"other","data":{}}'), /not a Carabuff backup/);
  assert.throws(() => parseBackup(JSON.stringify({ app: 'carabuff', version: 99, data: db })), /newer Carabuff/);
  assert.throws(() => parseBackup(JSON.stringify({ app: 'carabuff', version: 1, data: { plan: {} } })), /damaged/);
});

test('backup reminder counts days since the last backup or sign-up', () => {
  assert.equal(daysSinceBackup(db, new Date('2026-11-15T00:00:00Z')), 14);
  assert.equal(daysSinceBackup({ ...db, lastBackup: '2026-11-14T00:00:00Z' }, new Date('2026-11-15T00:00:00Z')), 1);
});
