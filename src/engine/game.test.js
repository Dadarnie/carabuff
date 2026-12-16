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
  const placed = layout(town(10, 90, { rested: true, badge: true, skills: true }));
  assert.equal(placed.length, 11);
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

// G2: Iron, coins, Gym HQ, build timers.
import { earned, wallet, initGame, settle, whyNot, startBuild, rush, cost, buildHours, baseSize, HQ_MAX } from './build.js';
import { exportBackup, parseBackup } from '../io.js';

const H = 3600000;
const T0 = Date.parse('2026-11-26T10:00:00Z');
const ctx = (over = {}) => ({ now: T0 + 2 * H, unlocked: ['hut', 'gym', 'garden', 'well', 'court', 'shop'], playerLevel: 4, iron: 500, ...over });

test('new base: Gym HQ and hut built, garden already being built for free', () => {
  const g = initGame(['hut', 'gym'], T0);
  assert.deepEqual(g.levels, { gym: 1, hut: 1 });
  assert.equal(g.job.id, 'garden');
  assert.equal(g.job.endsAt - T0, H);
  assert.equal(g.spent.iron, 0);
  assert.equal(settle(g, T0 + H).levels.garden, 1, 'done when the hour is up');
  assert.equal(settle(g, T0 + H - 1).job.id, 'garden', 'not before');
});

test('existing players keep every building they already had', () => {
  const g = initGame(['hut', 'gym', 'garden', 'well'], T0);
  assert.deepEqual(Object.keys(g.levels).sort(), ['garden', 'gym', 'hut', 'well']);
  assert.equal(g.job, null);
});

test('iron and coins come from the log', () => {
  const db = { profile: { createdAt: '2026-11-20T08:00:00' }, plan: { week: ['upper_a', 'upper_a', 'upper_a', 'upper_a', 'upper_a', 'upper_a', null] }, overrides: {}, skips: [], sessions: [legDay('2026-11-20'), { date: '2026-11-22', exercises: [{ id: 'leg_press', sets: [{ reps: 10, weight: 80 }] }] }], missions: [{ date: '2026-11-23' }], checkins: [{ date: '2026-11-20' }, { date: '2026-11-22' }, { date: '2026-11-22' }] };
  const e = earned(db, '2026-11-23');
  assert.equal(e.iron, 2 * 50 + 25 + 20); // 2 sessions, 1 mission, 1 PR
  assert.equal(e.coins, 2 * 5); // 2 check-in days (a repeat on the same day counts once)
  assert.equal(wallet({ spent: { iron: 60, coins: 0 } }, db, '2026-11-23').iron, e.iron - 60);
  assert.equal(wallet({ spent: { sweat: 60, coins: 0 } }, db, '2026-11-23').iron, e.iron - 60); // save from before the Sweat → Iron rename
});


test('building spends iron and starts a real-time timer', () => {
  const g = settle(initGame(['hut', 'gym'], T0), T0 + H);
  const b = startBuild(g, 'well', ctx());
  assert.equal(b.job.id, 'well');
  assert.equal(b.job.endsAt - ctx().now, buildHours(1) * H);
  assert.equal(b.spent.iron, cost('well', 1));
});

test('says why a build cannot start', () => {
  const g = settle(initGame(['hut', 'gym'], T0), T0 + H);
  assert.match(whyNot(initGame(['hut', 'gym'], T0), 'well', ctx({ now: T0 })), /busy/);
  assert.match(whyNot(g, 'tower', ctx()), /Not unlocked/);
  assert.match(whyNot(g, 'well', ctx({ iron: 10 })), /Needs 60 Iron/);
  assert.match(whyNot(g, 'hut', ctx()), /Gym HQ to level 2/, 'buildings are capped by the Gym HQ level');
  assert.match(whyNot(g, 'gym', ctx({ playerLevel: 2 })), /player level 3/);
  assert.equal(whyNot(g, 'gym', ctx()), null);
  assert.match(whyNot({ ...g, levels: { ...g.levels, gym: HQ_MAX } }, 'gym', ctx({ playerLevel: 99 })), /max level/);
  assert.equal(startBuild(g, 'tower', ctx()), g, 'a blocked build changes nothing');
});

test('finishing a workout completes the running build right away', () => {
  const g = startBuild(settle(initGame(['hut', 'gym'], T0), T0 + H), 'gym', ctx());
  const r = rush(g, ctx().now + 60000);
  assert.equal(r.rushed.id, 'gym');
  assert.equal(r.game.levels.gym, 2);
  assert.equal(r.game.job, null);
  assert.equal(rush(r.game, ctx().now).rushed, null, 'nothing to rush');
  assert.equal(baseSize(2), 16);
  assert.equal(baseSize(HQ_MAX), 32);
});

test('the town survives export and import', () => {
  const game = startBuild(settle(initGame(['hut', 'gym'], T0), T0 + H), 'well', ctx());
  const db = { profile: { createdAt: '2026-11-01' }, plan: { week: [] }, checkins: [], sessions: [], game };
  assert.deepEqual(parseBackup(exportBackup(db)).game, game);
});

// G3: daily quests and weekly chest
import { dailyQuests, chestProgress, chestReward, bonusCoins, DECOR } from './quests.js';
test('3 daily quests that fit the day; a sore knee never gets the walk quest', () => {
  const db = { checkins: [{ date: '2026-11-26' }], sessions: [], missions: [], cardio: [] };
  const q = dailyQuests(db, { date: '2026-11-26', day: { type: 'lift', items: [] } });
  assert.equal(q.length, 3);
  assert.deepEqual(q.slice(0, 2).map((x) => x.id), ['checkin', 'train']);
  assert.equal(q[0].done, true);
  for (let i = 1; i <= 28; i++) {
    const date = `2026-12-${String(i).padStart(2, '0')}`;
    assert.ok(!dailyQuests(db, { date, day: null, checkin: { pain: { knee: 'mild' } } }).some((x) => x.id === 'walk'), date);
  }
  assert.equal(dailyQuests(db, { date: '2026-11-26', day: { type: 'cardio', items: [] } })[1].title, 'Log today’s cardio');
});
test('weekly chest: opens after 4 good days, gives coins and sometimes decor, once', () => {
  const db = { profile: { createdAt: '2026-11-23T08:00:00' }, plan: { week: ['upper_a', null, 'upper_a', null, 'upper_a', null, null] }, overrides: {},
    sessions: ['2026-11-23', '2026-11-25'].map((date) => ({ date, exercises: [] })), missions: [], skips: [], checkins: [], cardio: [] };
  const p = chestProgress(db, '2026-11-23', '2026-11-26'); // Mon train, Tue rest, Wed train, Thu rest
  assert.equal(p.good, 4);
  assert.equal(p.ready, true);
  assert.equal(chestProgress({ ...db, chests: { '2026-11-23': { coins: 50 } } }, '2026-11-23', '2026-11-26').ready, false);
  const r = chestReward('2026-11-23');
  assert.ok(r.coins >= 40 && r.coins <= 80);
  assert.deepEqual(chestReward('2026-11-23'), r, 'fixed per week');
  assert.ok(Array.from({ length: 30 }, (_, i) => chestReward(`2027-01-${String(i + 1).padStart(2, '0')}`).decor).some(Boolean));
  assert.equal(chestReward('2026-11-23', DECOR.map(([id]) => id)).decor, null, 'no duplicates once all owned');
  assert.equal(bonusCoins({ questLog: { a: ['x', 'y'] }, chests: { w: { coins: 50 } } }), 70);
});

// G4: shop, outfits, decorations, moving buildings
import { canPlace, isPath } from './townLayout.js';
import { whyNotBuy, spendCoins, owns, unplaced } from './shop.js';
test('shop: coins only, needs the Protein shop, free starter outfits', () => {
  const g = { spent: { iron: 0, coins: 0 }, owned: [] };
  assert.match(whyNotBuy(g, 500, 60, { shopBuilt: false }), /Protein shop/);
  assert.match(whyNotBuy(g, 30, 60, { shopBuilt: true }), /Needs 60 coins/);
  assert.equal(whyNotBuy(g, 60, 60, { shopBuilt: true }), null);
  assert.equal(spendCoins(g, 60).spent.coins, 60);
  assert.equal(owns(g, 'shirt', 'lime'), true);
  assert.equal(owns(g, 'shirt', 'orange'), false);
  assert.deepEqual(unplaced(['bench', 'bench', 'lamp'], [{ kind: 'bench' }]), ['bench', 'lamp']);
});
test('edit town: moves and decorations stay inside the base, off paths and off other things', () => {
  const t = town(10, 90, { rested: true, badge: true, skills: true });
  assert.equal(canPlace({ town: t }, 1, 1, 0, 0), null, 'free corner');
  assert.match(canPlace({ town: t }, 1, 1, 5, 7), /paths/);
  assert.ok(isPath(5, 7));
  assert.match(canPlace({ town: t }, 2, 2, 1, 1), /already there/, 'Kara’s hut is there');
  assert.equal(canPlace({ town: t }, 2, 2, 1, 1, 'hut'), null, 'moving the hut onto its own spot is fine');
  assert.match(canPlace({ town: t }, 1, 1, 12, 0), /Outside/);
  assert.equal(canPlace({ town: t, size: 16 }, 1, 1, -2, -2), null, 'a bigger base has room outside the starting 12 x 12');
  assert.match(canPlace({ town: t, decor: [{ kind: 'bench', x: 0, z: 0 }] }, 1, 1, 0, 0), /already there/);
  const placed = layout(t, { hut: [0, 9] });
  assert.equal(placed.find((b) => b.id === 'hut').z, BASE_START + 9);
});
