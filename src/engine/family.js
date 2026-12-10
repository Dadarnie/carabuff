// F16 / F19 co-op: pure helpers for the family group. The server calls live in src/family.js.

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
export function newCode(rand = Math.random) {
  return Array.from({ length: 6 }, () => LETTERS[Math.floor(rand() * LETTERS.length)]).join('');
}
export const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

// Only this week's numbers count; stale rows show 0.
const fresh = (m, week) => (m.week === week ? m : { ...m, points: 0, moves: 0 });

export function quest(members, week, goal) {
  const done = members.reduce((n, m) => n + fresh(m, week).moves, 0);
  return { done, goal, pct: Math.min(100, Math.round((done / Math.max(1, goal)) * 100)) };
}

// Co-op board: ranked by streak (then moves). Gentle members are listed apart, never ranked.
export function coopBoard(members, week) {
  const rows = members.map((m) => fresh(m, week));
  return {
    ranked: rows.filter((m) => !m.gentle).sort((a, b) => b.streak - a.streak || b.moves - a.moves),
    gentle: rows.filter((m) => m.gentle),
  };
}

export const FACES = ['😄', '🙂', '😐', '😴', '🤕'];
