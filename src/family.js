// F16 / G5: talk to the family's own free Supabase project (URL + anon key in Settings > Family).
// Anonymous accounts: no email or password. Only weekly stats, a face check-in and a small town snapshot are shared.
import { createClient } from '@supabase/supabase-js';
import { newCode } from './engine/family.js';

let cache = null;
export async function client(url, key) {
  if (cache?.url !== url || cache?.key !== key) cache = { url, key, sb: createClient(url, key, { auth: { storageKey: 'carabuff-family' } }) };
  const { sb } = cache;
  const { data } = await sb.auth.getSession();
  if (!data.session) {
    const { error } = await sb.auth.signInAnonymously();
    if (error) throw new Error('Sign-in failed. Turn on anonymous sign-ins in Supabase (see supabase/schema.sql).');
  }
  return sb;
}

const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

export async function createFamily(sb, name, me) {
  const code = newCode();
  must(await sb.from('families').insert({ code, name }));
  await joinFamily(sb, code, me);
  return code;
}

export async function joinFamily(sb, code, me) {
  const name = must(await sb.rpc('join_family', { p_code: code, p_name: me.name, p_gentle: me.gentle }));
  if (!name) throw new Error('No family has that code.');
  return name;
}

export async function leaveFamily(sb) {
  const { data } = await sb.auth.getUser();
  must(await sb.from('members').delete().eq('id', data.user.id));
}

export async function pushMe(sb, me) {
  const { data } = await sb.auth.getUser();
  must(await sb.from('members').update({ ...me, updated_at: new Date().toISOString() }).eq('id', data.user.id));
  return data.user.id;
}

export async function load(sb) {
  const fam = must(await sb.from('families').select('*').maybeSingle());
  if (!fam) return null;
  const members = must(await sb.from('members').select('*'));
  const since = new Date(Date.now() - 7 * 86400000).toISOString();
  const cheers = must(await sb.from('cheers').select('*').gte('created_at', since).order('created_at', { ascending: false }).limit(50));
  return { fam, members, cheers };
}

export async function cheer(sb, familyCode, toId, kind) {
  must(await sb.from('cheers').insert({ family_code: familyCode, to_id: toId, kind }));
}

// F16: hearts and nudges sent to me since I last looked. Checked when the app opens (no push server).
export async function newCheers(url, key, seenAt) {
  const sb = await client(url, key);
  const { data: u } = await sb.auth.getUser();
  const rows = must(await sb.from('cheers').select('*').eq('to_id', u.user.id).gt('created_at', seenAt || '1970-01-01').order('created_at'));
  if (!rows.length) return { rows, last: seenAt };
  const names = Object.fromEntries(must(await sb.from('members').select('id,name')).map((m) => [m.id, m.name]));
  return { rows: rows.map((c) => ({ ...c, from: names[c.from_id] || 'Family' })), last: rows.at(-1).created_at };
}
