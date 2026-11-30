// F19 (early, no server): a friends leaderboard with share codes. Each week you get points for showing up;
// you share a short code (your name, week and points) and add friends' codes. Honor system, like solo play.
// Online leagues need a server and anti-cheat (F19 later).
import { XP, prEvents } from './xp.js';

// Points this week (Monday..today), the same weights as XP so effort counts, not kilos.
export function weekPoints(db, weekStart, today) {
  const inWeek = (d) => d >= weekStart && d <= today;
  const days = new Set([...(db.sessions || []), ...(db.missions || []), ...(db.cardio || [])].map((x) => x.date).filter(inWeek));
  const pts = (db.sessions || []).filter((s) => inWeek(s.date)).length * XP.session
    + (db.missions || []).filter((m) => inWeek(m.date)).length * XP.mission
    + new Set((db.cardio || []).map((c) => c.date).filter(inWeek)).size * XP.cardio
    + new Set((db.checkins || []).map((c) => c.date).filter(inWeek)).size * XP.checkin
    + prEvents(db.sessions || []).filter((p) => inWeek(p.date)).length * XP.pr;
  return { points: pts, days: days.size };
}

const enc = (o) => 'CB1.' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, '');
const dec = (s) => JSON.parse(decodeURIComponent(escape(atob(s))));

// Your card for this week, as a share code.
export function myCode({ id, name, week, points, days, streak, level, avatar }) {
  return enc({ v: 1, id, n: (name || 'Me').slice(0, 20), w: week, p: points, d: days, s: streak, l: level, a: avatar || 'man' });
}

// A friend's code -> card, or a readable error.
export function parseCode(code) {
  const raw = String(code || '').trim().replace(/\s+/g, '');
  if (!raw.startsWith('CB1.')) throw new Error('That isn’t a Carabuff code. It starts with CB1.');
  let o;
  try { o = dec(raw.slice(4)); } catch { throw new Error('That code looks damaged. Ask your friend to copy it again.'); }
  if (o?.v !== 1 || !o.id || typeof o.p !== 'number' || !/^\d{4}-\d{2}-\d{2}$/.test(o.w)) throw new Error('That code looks damaged. Ask your friend to copy it again.');
  return { id: String(o.id), name: String(o.n || 'Friend').slice(0, 20), week: o.w, points: Math.max(0, Math.min(5000, o.p)), days: Math.min(7, o.d || 0), streak: o.s || 0, level: o.l || 1, avatar: o.a === 'woman' ? 'woman' : 'man' };
}

// The board for a week: you plus friends whose newest card is for that week, best first. Older cards are listed apart.
export function board(me, friends = [], week) {
  const latest = {};
  for (const f of friends) if (!latest[f.id] || f.week > latest[f.id].week) latest[f.id] = f;
  const all = Object.values(latest);
  const ranked = [{ ...me, you: true }, ...all.filter((f) => f.week === week)].sort((a, b) => b.points - a.points || b.days - a.days);
  return { ranked: ranked.map((r, i) => ({ ...r, rank: i + 1 })), stale: all.filter((f) => f.week !== week) };
}
