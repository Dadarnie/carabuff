// F27 split checker: plain rules, never blocks. Each finding: { id, rank, text, fix?(split) -> split }.
// "Keep it, I like it" stores the id in db.kept, and it's never shown again. At most 3 are shown (ranked).
import { DEMO } from '../data/demos.js';
import { MUSCLES, planVolume } from './splits.js';

const PATTERNS = {
  squat: ['back_squat', 'leg_press', 'split', 'squat', 'bulgarian', 'shrimp', 'pistol', 'sit_to_stand'],
  hinge: ['rdl', 'deadlift', 'hip_thrust', 'bridge', 'single_bridge', 'leg_curl'],
  'horizontal press': ['bench', 'db_bench', 'seated_press', 'band_press', 'wall_pushup', 'incline_pushup', 'knee_pushup', 'pushup', 'dips', 'bench_dip'],
  'overhead press': ['ohp', 'landmine', 'seated_band_press', 'wall_handstand', 'handstand', 'wall_walk'],
  row: ['bent_row', 'db_row', 'seated_row', 'band_row', 'towel_row', 'inverted_row'],
  'vertical pull': ['pulldown', 'pullup', 'muscle_up', 'hang'],
};
export function pattern(e) {
  const pose = DEMO[e?.demoOf || e?.id];
  return Object.keys(PATTERNS).find((p) => PATTERNS[p].includes(pose)) || e?.muscle || 'other';
}
// A sensible exercise to add for a muscle or pattern, preferring the day's place.
const ADD = { legs: 'leg_press', back: 'seated_cable_row', chest: 'db_bench_neutral', shoulders: 'lateral_raise', arms: 'db_curl', core: 'dead_bug', row: 'seated_cable_row', 'vertical pull': 'lat_pulldown', hinge: 'romanian_deadlift', squat: 'leg_press' };
const ADD_HOME = { legs: 'bodyweight_squat', back: 'band_row', chest: 'push_up', shoulders: 'band_overhead_press', arms: 'bench_dip', core: 'dead_bug', row: 'band_row', 'vertical pull': 'band_row', hinge: 'glute_bridge', squat: 'split_squat' };
const pickFor = (key, day, byId) => { const id = (day?.type === 'home' || day?.type === 'cali' ? ADD_HOME : ADD)[key]; return byId[id] ? id : null; };

const order = (s) => (s.order || Object.keys(s.days)).filter((k) => s.days[k]);
const liftDays = (s) => order(s).filter((k) => !['rest', 'cardio'].includes(s.days[k].type));
const clone = (s) => JSON.parse(JSON.stringify(s));
const daySets = (d) => d.items.reduce((t, i) => t + i.sets, 0);
const cap = (m) => m[0].toUpperCase() + m.slice(1);

export function checkSplit(split, byId, { profile = {}, kept = {}, joints = [] } = {}) {
  const out = [];
  const vol = planVolume(split, byId);
  const days = liftDays(split);
  const lightest = (pred = () => true) => days.filter(pred).sort((a, b) => daySets(split.days[a]) - daySets(split.days[b]))[0];

  // Joint load: 3+ exercises loading the same joint in one session (stricter, 2+, for flagged joints).
  // Flagged joints: a "yes" on the safety check, plus joints sore in recent check-ins (ctx.joints). Stricter: 2+ moves.
  const flagged = [...(profile.screener?.joint ? ['knee', 'back', 'shoulder'] : []), ...(joints || [])];
  for (const k of days) for (const j of ['knee', 'back', 'shoulder', 'wrist']) {
    const hits = split.days[k].items.filter((i) => byId[i.id]?.stresses.includes(j));
    if (hits.length >= (flagged.includes(j) ? 2 : 3)) {
      const last = hits[hits.length - 1];
      const e = byId[last.id];
      const alt = Object.values(byId).find((x) => x.muscle === e.muscle && !x.stresses.includes(j) && x.place.some((p) => e.place.includes(p)) && !split.days[k].items.some((i) => i.id === x.id));
      out.push({ id: `joint-${k}-${j}`, rank: 1, day: k, joint: j, items: hits.map((h) => h.id), text: `${split.days[k].name}: ${hits.length} moves load your ${j}${flagged.includes(j) ? ', and it’s been sore' : ''}. Just a heads-up, your call.`,
        fix: alt && ((s) => { const n = clone(s); n.days[k].items = n.days[k].items.map((i) => (i.id === last.id ? { ...i, id: alt.id } : i)); return n; }) });
    }
  }
  // Session too long: over 25 working sets.
  for (const k of days) {
    const n = daySets(split.days[k]);
    if (n > 25) out.push({ id: `long-${k}`, rank: 2, day: k, text: `${split.days[k].name} has ${n} working sets, about ${Math.round(n * 2.7)} min. Trim some isolation work?`,
      fix: (s) => { const c = clone(s); const d = c.days[k]; while (daySets(d) > 22) { const i = [...d.items].map((it, idx) => [it, idx]).reverse().find(([it]) => !byId[it.id]?.secondary.length)?.[1] ?? d.items.length - 1; if (d.items[i].sets > 2) d.items[i].sets--; else d.items.splice(i, 1); } return c; } });
  }
  // Overlap and recovery: the same muscle trained hard (6+ direct sets) on back-to-back days.
  if (split.mode !== 'rotation') for (let i = 0; i < 7; i++) {
    const a = split.week[i], b = split.week[(i + 1) % 7];
    if (!a || !b || !split.days[a] || !split.days[b] || i === 6) continue;
    for (const m of MUSCLES) {
      const hard = (k) => split.days[k].items.filter((x) => byId[x.id]?.muscle === m).reduce((t, x) => t + x.sets, 0) >= 6;
      if (m !== 'core' && hard(a) && hard(b)) {
        const free = [0, 1, 2, 3, 4, 5, 6].find((j) => j > i + 1 && !split.week[j] && split.week[j - 1] !== a);
        out.push({ id: `overlap-${i}-${m}`, rank: 3, days: [a, b], muscle: m, text: `${cap(m)} goes hard two days in a row (${split.days[a].name}, then ${split.days[b].name}). Recovery helps growth.`,
          fix: free != null && ((s) => { const c = clone(s); c.week[free] = c.week[i + 1]; c.week[i + 1] = null; return c; }) });
        break;
      }
    }
  }
  // Volume per muscle: under 10 or over ~22 weekly sets. A muscle never trained shows as 0.
  // Gentle and older profiles: the main muscles only, aiming for 4+ (WHO: strength work 2+ days a week, not volume).
  const aim = profile.gentleMode ? 4 : 10;
  for (const m of profile.gentleMode ? ['legs', 'back', 'chest'] : MUSCLES) {
    const v = Math.round(vol[m]);
    if (v < aim && days.length) out.push({ id: `vol-low-${m}`, rank: v === 0 ? 3 : 4, text: v === 0 ? `${cap(m)} isn’t trained at all this week.` : `${cap(m)}: ${v} sets a week, aim for ${aim}+.`,
      fix: (s) => { const c = clone(s); const has = days.filter((k) => c.days[k].items.some((i) => byId[i.id]?.muscle === m));
        if (has.length) { let need = aim - v; while (need > 0) { let added = false; for (const k of has) for (const it of c.days[k].items) if (need > 0 && byId[it.id]?.muscle === m && it.sets < 6) { it.sets++; need--; added = true; } if (!added) break; } }
        else { const k = lightest(); const id = pickFor(m, c.days[k], byId); if (id) c.days[k].items.push({ id, sets: 3 }); }
        return c; } });
    if (v > 22) out.push({ id: `vol-high-${m}`, rank: 6, text: `${cap(m)}: ${v} sets a week is a lot. Over ~20 rarely adds more growth.`,
      fix: (s) => { const c = clone(s); let extra = v - 20; for (const k of days) for (const it of c.days[k].items) if (extra > 0 && byId[it.id]?.muscle === m && it.sets > 2) { it.sets--; extra--; } return c; } });
  }
  // Balance: pushing vs pulling.
  const push = vol.chest + vol.shoulders, pull = vol.back;
  if (days.length && (push > pull * 1.6 + 2 || pull > push * 1.6 + 2)) {
    const more = push > pull ? 'row' : 'horizontal press';
    out.push({ id: 'balance-push-pull', rank: 5, text: `Push ${Math.round(push)} vs pull ${Math.round(pull)} sets. Balanced shoulders like it closer to even.`,
      fix: (s) => { const c = clone(s); const k = lightest(); const id = more === 'row' ? pickFor('row', c.days[k], byId) : pickFor('chest', c.days[k], byId); if (id) c.days[k].items.push({ id, sets: 3 }); return c; } });
  }
  // Redundant: 3+ exercises of the same movement pattern in one session.
  for (const k of days) {
    const by = {};
    for (const it of split.days[k].items) (by[pattern(byId[it.id])] ||= []).push(it);
    for (const [p, list] of Object.entries(by)) if (list.length >= 3 && Object.keys(PATTERNS).includes(p)) {
      const missing = ['row', 'vertical pull', 'hinge', 'squat', 'horizontal press', 'overhead press'].find((x) => !split.days[k].items.some((i) => pattern(byId[i.id]) === x));
      const id = missing && pickFor(missing, split.days[k], byId);
      out.push({ id: `redundant-${k}-${p}`, rank: 6, day: k, items: list.map((x) => x.id), text: `${split.days[k].name} has ${list.length} ${p} moves.${id ? ` Swap one for a ${missing}?` : ''}`,
        fix: id && ((s) => { const c = clone(s); const last = list[list.length - 1]; c.days[k].items = c.days[k].items.map((i) => (i.id === last.id ? { ...i, id } : i)); return c; }) });
    }
  }
  // Gentle or older profile: balance work and at least 2 strength days.
  if (profile.gentleMode && days.length) {
    if (!days.some((k) => split.days[k].items.some((i) => i.id === 'single_leg_stand' || byId[i.id]?.name.toLowerCase().includes('balance'))) && byId.single_leg_stand)
      out.push({ id: 'gentle-balance', rank: 2, text: 'Add a little balance work. It helps prevent falls.', fix: (s) => { const c = clone(s); for (const k of days) c.days[k].items.push({ id: 'single_leg_stand', sets: 1 }); return c; } });
    if (split.week.filter(Boolean).length < 2) out.push({ id: 'gentle-days', rank: 2, text: 'Two or three gentle strength days a week work best.' });
  }
  return out.filter((f) => !kept[f.id]).sort((a, b) => a.rank - b.rank);
}
