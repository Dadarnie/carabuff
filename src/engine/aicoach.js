// F21: AI coach, bring your own key. Off by default; the app never calls AI unless the user adds a key.
// The model only proposes changes; the user approves each one, and the old plan is kept for Undo.
import { BY_ID } from '../data/exercises.js';
import { liftSeries } from './stats.js';

export const AI_MODEL = 'claude-haiku-5-5';

// What the model sees: the split (day → moves and sets) and a short summary of the last 4 weeks. No screener or health answers.
export function coachPrompt(split, sessions, checkins, today) {
  const from = new Date(Date.parse(today + 'T12:00:00Z') - 28 * 86400000).toISOString().slice(0, 10);
  const recent = sessions.filter((s) => s.date >= from).map((s) => `${s.date} ${s.title}: ${s.exercises.map((e) => `${e.id} ${e.sets.map((x) => `${x.reps}x${x.weight}`).join(',')}`).join('; ')}`);
  const energy = checkins.filter((c) => c.date >= from).map((c) => c.energy).join(',');
  const days = Object.entries(split.days).map(([k, d]) => `${k} (${d.title || d.name}): ${d.items.map((i) => `${i.id}×${i.sets}`).join(', ')}`);
  const ids = Object.keys(BY_ID).join(', ');
  return `You are a careful strength coach. Suggest at most 5 small changes to this weekly plan, based on the log.
Plan days:\n${days.join('\n')}\nLast 4 weeks:\n${recent.join('\n') || 'nothing logged'}\nCheck-in energy: ${energy || 'none'}
Allowed exercise ids: ${ids}
Reply with JSON only: {"note":"one friendly sentence","changes":[{"day":"<day key>","op":"sets|swap|add|remove","id":"<exercise id>","to":"<new id for swap/add>","sets":<number for sets/add>,"why":"short reason"}]}`;
}

// Keep only changes that make sense for this split. Unknown days or ids are dropped.
export function cleanChanges(raw, split) {
  const out = [];
  for (const c of raw?.changes || []) {
    const d = split.days[c.day];
    if (!d || !['sets', 'swap', 'add', 'remove'].includes(c.op)) continue;
    const has = d.items.some((i) => i.id === c.id);
    if (c.op === 'add' ? !BY_ID[c.to || c.id] : !has) continue;
    if (c.op === 'swap' && !BY_ID[c.to]) continue;
    const sets = Math.min(6, Math.max(1, Math.round(+c.sets || 3)));
    out.push({ day: c.day, op: c.op, id: c.op === 'add' ? c.to || c.id : c.id, to: c.to, sets, why: String(c.why || '').slice(0, 160) });
  }
  return out.slice(0, 5);
}

export function applyChanges(split, changes) {
  const days = structuredClone(split.days);
  for (const c of changes) {
    const d = days[c.day];
    if (c.op === 'sets') d.items = d.items.map((i) => (i.id === c.id ? { ...i, sets: c.sets } : i));
    if (c.op === 'swap') d.items = d.items.map((i) => (i.id === c.id ? { ...i, id: c.to } : i));
    if (c.op === 'remove') d.items = d.items.filter((i) => i.id !== c.id);
    if (c.op === 'add' && !d.items.some((i) => i.id === c.id)) d.items.push({ id: c.id, sets: c.sets });
  }
  return { ...split, days };
}

export function describe(c) {
  const n = (id) => BY_ID[id]?.name || id;
  return { sets: `${n(c.id)}: ${c.sets} sets`, swap: `Swap ${n(c.id)} for ${n(c.to)}`, add: `Add ${n(c.id)}, ${c.sets} sets`, remove: `Remove ${n(c.id)}` }[c.op];
}

// One call to the Anthropic API straight from the phone, with the user's own key.
export async function askCoach(key, prompt) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: AI_MODEL, max_tokens: 1200, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!r.ok) throw new Error(r.status === 401 ? 'That key was not accepted.' : `The AI service said ${r.status}. Try again later.`);
  const j = await r.json();
  const text = j.content?.map((b) => b.text || '').join('') || '';
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('The coach replied without a plan. Try again.');
  return JSON.parse(m[0]);
}

// Built-in coach: same suggestion format, made by rules on the phone. No AI service, no internet.
// 1) a muscle the plan gives under 10 sets a week gets +1 set (or a new move); 2) a muscle over 20 loses a set;
// 3) a lift whose best estimate has not risen in its last 4 sessions is swapped for a same-muscle move.
export function localDraft(split, sessions) {
  const planned = {}, where = {};
  for (const [day, d] of Object.entries(split.days)) for (const it of d.items || []) {
    const e = BY_ID[it.id]; if (!e) continue;
    planned[e.muscle] = (planned[e.muscle] || 0) + it.sets;
    (where[e.muscle] ||= []).push({ day, it });
  }
  const changes = [];
  for (const [m, sets] of Object.entries(planned)) {
    if (sets < 10) {
      const low = where[m].filter((w) => w.it.sets < 5).sort((a, b) => a.it.sets - b.it.sets)[0];
      if (low) changes.push({ day: low.day, op: 'sets', id: low.it.id, sets: low.it.sets + 1, why: `${m}: ${sets} sets a week planned; 10+ grows it.` });
    }
    if (sets > 20) {
      const hi = where[m].sort((a, b) => b.it.sets - a.it.sets)[0];
      changes.push({ day: hi.day, op: 'sets', id: hi.it.id, sets: hi.it.sets - 1, why: `${m}: ${sets} sets a week is a lot; recovery first.` });
    }
  }
  for (const { day, it } of Object.values(where).flat()) {
    const s = liftSeries(sessions, it.id).slice(-4);
    if (s.length < 4 || s[3].value > s[0].value) continue;
    const e = BY_ID[it.id], inDay = new Set(split.days[day].items.map((x) => x.id));
    const alt = Object.values(BY_ID).find((x) => x.muscle === e.muscle && x.id !== e.id && !inDay.has(x.id) && x.equipment === e.equipment)
      || Object.values(BY_ID).find((x) => x.muscle === e.muscle && x.id !== e.id && !inDay.has(x.id));
    if (alt) changes.push({ day, op: 'swap', id: it.id, to: alt.id, sets: it.sets, why: `No progress in 4 sessions; a fresh angle restarts it.` });
  }
  const out = changes.slice(0, 5);
  return { note: out.length ? 'Here’s what I’d tweak, based on your plan and log.' : 'Your plan looks balanced. Keep showing up!', changes: out };
}
