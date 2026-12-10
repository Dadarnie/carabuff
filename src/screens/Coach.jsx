// F21: AI coach (bring your own key). Drafts plan changes from the log; you tick the ones you want; Undo restores the old plan.
import { useState } from 'react';
import { Btn, TopBar } from '../ui.jsx';
import { toast, fx } from '../feedback.js';
import { todayISO, splitFromPlan } from '../plan.js';
import { planFromSplit } from '../engine/splits.js';
import { coachPrompt, cleanChanges, applyChanges, describe, askCoach, localDraft, AI_MODEL } from '../engine/aicoach.js';
import { AI_COACH } from '../v1.js';

export default function Coach({ db, setProfile, update, onBack }) {
  const key = AI_COACH ? db.profile.aiKey || '' : ''; // AI coach is out of v1: built-in plan check only
  const [draftKey, setDraftKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null); // { note, changes, split }
  const [pick, setPick] = useState({});
  const [err, setErr] = useState('');

  const run = async (local) => {
    setBusy(true); setErr(''); setRes(null);
    try {
      const split = splitFromPlan(db.plan, db.sessions);
      const raw = local ? localDraft(split, db.sessions) : await askCoach(key, coachPrompt(split, db.sessions, db.checkins, todayISO()));
      const changes = cleanChanges(raw, split);
      setRes({ note: String(raw.note || ''), changes, split }); setPick({});
    } catch (e) { setErr(e.message || 'Could not reach the coach.'); }
    setBusy(false);
  };
  const apply = () => {
    const chosen = res.changes.filter((_, i) => pick[i]);
    const split = { ...applyChanges(res.split, chosen), id: 'ai' + Date.now(), name: (db.plan.name || "My plan").replace(/ \(coach\)$/, '') + ' (coach)' };
    update((d) => ({ coachUndo: d.plan, splits: [...(d.splits || []), split], plan: planFromSplit(split, todayISO()) }));
    fx('success'); toast(`${chosen.length} change${chosen.length === 1 ? '' : 's'} applied. Undo any time here.`, 'success'); setRes(null);
  };
  const undo = () => { update((d) => ({ plan: d.coachUndo, coachUndo: null })); fx('tap'); toast('Back to your plan before the coach.', 'info'); };

  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Coach" />
      <div className="card white tight">
        <b>Kara’s plan check (built in)</b>
        <small className="muted">Works offline.</small>
        <Btn blocked={busy ? 'Thinking…' : null} onClick={() => run(true)}>Check my plan</Btn>
      </div>
      {AI_COACH && (!key ? <div className="card white tight">
        <b>Optional: smarter AI coach (your own key)</b>
        <small className="muted">Optional. Uses your own API key. Health answers are never sent.</small>
        <input className="field" type="password" autoComplete="off" placeholder="sk-ant-…" aria-label="Your Anthropic API key" value={draftKey} onChange={(e) => setDraftKey(e.target.value)} />
        <Btn blocked={draftKey.trim().startsWith('sk-') ? null : 'Paste a key that starts with sk-'} onClick={() => { setProfile({ aiKey: draftKey.trim() }); setDraftKey(''); }}>Turn on the coach</Btn>
      </div> : <>
        <div className="card white tight">
          <b>Suggest changes to my plan</b>
          <small className="muted">Uses {AI_MODEL}. You approve every change.</small>
          <Btn blocked={busy ? 'Thinking…' : null} onClick={() => run(false)}>{busy ? 'Thinking…' : 'Ask the coach'}</Btn>
          {err && <small className="err" role="alert">{err}</small>}
        </div>
      </>)}
      <>
        {res && <div className="card white tight">
          {res.note && <p>{res.note}</p>}
          {!res.changes.length && <small className="muted">No changes suggested. Your plan looks fine.</small>}
          {res.changes.map((c, i) => (
            <label key={i} className="row-c" style={{ gap: 8 }}>
              <input type="checkbox" checked={!!pick[i]} onChange={(e) => setPick({ ...pick, [i]: e.target.checked })} />
              <span className="grow"><b>{res.split.days[c.day].name || c.day}: {describe(c)}</b><small className="muted">{c.why}</small></span>
            </label>
          ))}
          {res.changes.length > 0 && <Btn blocked={Object.values(pick).some(Boolean) ? null : 'Tick the changes you want.'} onClick={apply}>Apply ticked changes</Btn>}
        </div>}
        {db.coachUndo && <Btn kind="soft" onClick={undo}>Undo the coach’s changes</Btn>}
        {key && <Btn kind="soft" onClick={() => { setProfile({ aiKey: '' }); toast('Key removed. The AI coach is off.', 'info'); }}>Forget my AI key</Btn>}
      </>
    </main>
  );
}
