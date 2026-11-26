// Settings (layer 2): modes (F11), Kara's voice, backup (F12). Behind the gear on Home.
import { useRef, useState } from 'react';
import { Btn, TopBar } from '../ui.jsx';
import { exportBackup, parseBackup, daysSinceBackup } from '../io.js';
import { todayISO } from '../plan.js';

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

export default function Settings({ db, onBack, setProfile, onRestore, onBackedUp }) {
  const p = db.profile;
  const file = useRef(null);
  const [msg, setMsg] = useState(null);
  const days = daysSinceBackup(db);

  const doExport = () => {
    download(`carabuff-backup-${todayISO()}.json`, exportBackup(db), 'application/json');
    onBackedUp();
    setMsg('Backup saved to your downloads. Keep it somewhere safe, like Google Drive.');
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

      <span className="label">Modes</span>
      <div className="card white tight">
        <Toggle on={!!p.gentleMode} label="Gentle mode" sub="Chair, wall and band moves, longer rests, bigger text. 3 days a week." onChange={(v) => setProfile({ gentleMode: v }, true)} />
        <Toggle on={!!p.quietMode} label="Quiet mode" sub="Prefers machines and floor work over the free-weights area." onChange={(v) => setProfile({ quietMode: v })} />
        <Toggle on={!!p.advanced} label="Advanced mode" sub="Log effort (RPE 1–10) on each set." onChange={(v) => setProfile({ advanced: v })} />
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

      <span className="label">Your data</span>
      <div className="card white">
        <b>Backup</b>
        <small className="muted">{db.lastBackup ? `Last backup: ${days === 0 ? 'today' : `${days} day${days === 1 ? '' : 's'} ago`}.` : 'No backup yet.'} Everything lives only on this phone, so back up every 2 weeks.</small>
        <div className="row2-inline">
          <Btn kind="small" onClick={doExport}>Export backup</Btn>
          <Btn kind="soft" onClick={() => file.current?.click()}>Import</Btn>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={doImport} />
        {msg && <small className="coach" role="status">{msg}</small>}
      </div>
      <small className="muted">Carabuff gives general guidance, not medical advice.</small>
    </main>
  );
}
