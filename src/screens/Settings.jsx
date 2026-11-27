// Settings (layer 2): modes (F11), Kara's voice, backup (F12). Behind the gear on Home.
import { Icon } from '../icons.jsx';
import { useRef, useState } from 'react';
import { Btn, TopBar } from '../ui.jsx';
import { exportBackup, parseBackup, daysSinceBackup } from '../io.js';
import { parsePlanFile } from '../engine/forSomeone.js';
import { todayISO } from '../plan.js';
import { enableReminders } from '../notify.js';
import { toast } from '../feedback.js';

export function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Toggle({ on, label, sub, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="toggle-row" onClick={() => onChange(!on)}>
      <span className="grow"><b>{label}</b><small>{sub}</small></span>
      <span className={'switch' + (on ? ' on' : '')} aria-hidden="true"><i /></span>
    </button>
  );
}

// Take a break (travel, sickness, a hard week): the streak freezes, reminders stop. Shared with Home.
export function BreakCard({ db, onBreak, onEndBreak }) {
  const today = todayISO();
  const now = (db.pauses || []).find((x) => today >= x.from && today <= x.to);
  return (
    <div className="card white tight tone-rest">
      <b className="row-c"><Icon name="break" size={22} /> Take a break</b>
      {now ? <>
        <small className="muted">You’re on a break until {now.to}. Your streak is frozen and reminders are off. Rest well.</small>
        <Btn kind="soft" onClick={onEndBreak}>I’m back, end the break</Btn>
      </> : <>
        <small className="muted">Travel, sick, or just need time off? Your streak waits for you, and Kara stays quiet.</small>
        <div className="row-c wrap">{[3, 7, 14].map((n) => <button key={n} type="button" className="pill" onClick={() => onBreak(n)}>{n} days</button>)}</div>
      </>}
    </div>
  );
}

export default function Settings({ db, onBack, setProfile, onRestore, onBackedUp, onImportPlan, onBreak, onEndBreak }) {
  const p = db.profile;
  const file = useRef(null);
  const [msg, setMsg] = useState(null);
  const days = daysSinceBackup(db);

  const doExport = () => {
    download(`carabuff-backup-${todayISO()}.json`, exportBackup(db), 'application/json');
    onBackedUp();
    setMsg('Backup saved to your downloads. Keep it somewhere safe, like Google Drive.');
  };
  // F28: a plan someone made for you (from "Plan for someone" on their phone).
  const planInput = useRef(null);
  const doPlan = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try { onImportPlan(parsePlanFile(await f.text())); } catch (err) { setMsg(err.message); }
  };
  const doImport = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = parseBackup(await f.text());
      if (!window.confirm('Replace everything on this phone with this backup? This cannot be undone.')) return;
      onRestore(data);
      setMsg('Backup restored.');
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Settings" />

      <span className="label">Units</span>
      <div className="card white tight">
        <div className="row-sb toggle-row"><b>Weight</b>
          <div role="group" aria-label="Weight unit" className="seg">{['kg', 'lb'].map((x) => <button key={x} type="button" className={(p.units || 'kg') === x ? 'on' : ''} onClick={() => setProfile({ units: x })}>{x}</button>)}</div></div>
        <div className="row-sb toggle-row"><b>Distance</b>
          <div role="group" aria-label="Distance unit" className="seg">{['km', 'mi'].map((x) => <button key={x} type="button" className={(p.dist || ((p.units || 'kg') === 'lb' ? 'mi' : 'km')) === x ? 'on' : ''} onClick={() => setProfile({ dist: x })}>{x}</button>)}</div></div>
        <label className="mini-field wide">My plates ({p.units || 'kg'}, for plate math)
          <input className="field" inputMode="decimal" placeholder={(p.units || 'kg') === 'lb' ? '45, 35, 25, 10, 5, 2.5' : '25, 20, 15, 10, 5, 2.5, 1.25'}
            defaultValue={(p.plates?.[p.units || 'kg'] || []).join(', ')}
            onBlur={(e) => { const list = e.target.value.split(/[ ,]+/).map(Number).filter((n) => n > 0); setProfile({ plates: { ...(p.plates || {}), [p.units || 'kg']: list } }); }} /></label>
        <small className="muted">History is stored in kg, so switching never changes your numbers. Tap the unit on any exercise to set it just for that one.</small>
      </div>

      <span className="label">Modes</span>
      <div className="card white tight">
        <Toggle on={!!p.gentleMode} label="Gentle mode" sub="Chair, wall and band moves, longer rests, bigger text. 3 days a week." onChange={(v) => setProfile({ gentleMode: v }, true)} />
        <Toggle on={!!p.quietMode} label="Quiet mode" sub="Prefers machines and floor work over the free-weights area." onChange={(v) => setProfile({ quietMode: v })} />
        <Toggle on={!!p.advanced} label="Advanced mode" sub="Log effort (RPE 1–10) on each set." onChange={(v) => setProfile({ advanced: v })} />
      </div>

      <span className="label">Reminders and feedback</span>
      <div className="card white tight">
        <Toggle on={!!p.reminders} label="Workout reminders" sub="A phone notification on training days, and a streak saver at 8:30 pm if you haven't trained." onChange={async (v) => {
          if (!v) { setProfile({ reminders: false }); toast('Reminders off.'); return; }
          const ok = await enableReminders();
          if (ok) { setProfile({ reminders: true }); toast('Reminders on. Kara will nudge you.', 'success'); }
          else toast('Notifications are blocked or not available here. Allow them in your phone settings, or use the calendar file on the Plan tab.', 'warn', 4500);
        }} />
        {p.reminders && <div className="row-sb toggle-row"><b>Reminder time</b><input type="time" className="time-input" value={p.remindTime || '18:00'} onChange={(e) => setProfile({ remindTime: e.target.value })} aria-label="Reminder time" /></div>}
        <Toggle on={p.sound !== false} label="Sounds" sub="Soft taps, set ticks, level-ups." onChange={(v) => setProfile({ sound: v })} />
        <Toggle on={p.haptics !== false} label="Vibration" sub="A tiny buzz when you tap and log." onChange={(v) => setProfile({ haptics: v })} />
        <Toggle on={p.streakNudge !== false} label="Evening streak saver" sub="At 8:30 pm on a missed training day, once your streak is 3+ days." onChange={(v) => setProfile({ streakNudge: v })} />
        <Toggle on={p.speech !== false} label="Kara speaks warnings" sub="Reads plan warnings aloud (joint load, overlap). Works where the phone's browser supports speech." onChange={(v) => setProfile({ speech: v })} />
      </div>

      <span className="label">Your avatar (game mode)</span>
      <div className="grid3">
        {[['man', 'Man'], ['woman', 'Woman']].map(([v, l]) => (
          <button key={v} type="button" aria-pressed={p.avatar === v} className={'num small' + (p.avatar === v ? ' ink' : '')} onClick={() => setProfile({ avatar: v })}>{l}</button>
        ))}
      </div>

      <span className="label">Kara’s voice</span>
      <div className="grid3">
        {['gentle', 'normal', 'savage'].map((v) => (
          <button key={v} type="button" aria-pressed={(p.gentleMode ? 'gentle' : p.voice) === v} disabled={p.gentleMode && v !== 'gentle'} className={'num small' + ((p.gentleMode ? 'gentle' : p.voice) === v ? ' ink' : '')} onClick={() => setProfile({ voice: v })}>{v[0].toUpperCase() + v.slice(1)}</button>
        ))}
      </div>
      {p.gentleMode && <small className="muted">Gentle mode keeps Kara’s voice gentle.</small>}

      <span className="label">Rest</span>
      <BreakCard db={db} onBreak={onBreak} onEndBreak={onEndBreak} />

      <span className="label">Your data</span>
      <div className="card white">
        <b>Backup</b>
        <small className="muted">{db.lastBackup ? `Last backup: ${days === 0 ? 'today' : `${days} day${days === 1 ? '' : 's'} ago`}.` : 'No backup yet.'} Everything lives only on this phone, so back up every 2 weeks. Progress photos are too big for the backup file and stay on the phone.</small>
        <div className="row2-inline">
          <Btn kind="small" onClick={doExport}>Export backup</Btn>
          <Btn kind="soft" onClick={() => file.current?.click()}>Import</Btn>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={doImport} />
        {msg && <small className="coach" role="status">{msg}</small>}
      </div>
      <div className="card white tight">
        <b>A plan from family or a friend</b>
        <small className="muted">Someone made you a plan in their Carabuff? Open the file here. You’ll answer your own quick safety check first.</small>
        <Btn kind="soft" onClick={() => planInput.current?.click()}>Import a plan</Btn>
        <input ref={planInput} type="file" accept="application/json,.json" hidden onChange={doPlan} />
      </div>
      <small className="muted">Carabuff gives general guidance, not medical advice.</small>
    </main>
  );
}
