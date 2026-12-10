// F28: open a plan someone made for you. Your own quick safety check runs first (answers stay on this phone),
// then the plan becomes your split. Any "yes" turns on gentle mode, like in onboarding.
import { useState } from 'react';
import { Btn, TopBar, KaraHead } from '../ui.jsx';
import { BY_ID } from '../data/exercises.js';
import { SCREENER } from './Onboarding.jsx';

export default function ImportPlan({ file, onBack, onApply }) {
  const [ans, setAns] = useState({});
  const answered = SCREENER.every(([id]) => ans[id] != null);
  const anyYes = SCREENER.some(([id]) => ans[id]);
  const s = file.split;
  return (
    <main className="screen">
      <TopBar onBack={onBack} title="A plan for you" />
      <div className="card tint row-c"><KaraHead size={64} mood="cheering" label="" /><div className="grow"><b>{file.from} made you a plan</b><small>{s.name} · {Object.values(s.days).filter((d) => d.type !== 'cardio').length} strength days{Object.values(s.days).some((d) => d.type === 'cardio') ? ' + walking' : ''}</small></div></div>
      <small className="muted">{Object.values(s.days).flatMap((d) => d.items.map((i) => BY_ID[i.id]?.name)).filter(Boolean).slice(0, 6).join(', ')}…</small>
      <h1>Quick safety check</h1>
      <p className="sub">Just for you. Your answers stay on this phone and are never sent to {file.from}.</p>
      <div className="card white tight">
        {SCREENER.map(([id, q]) => (
          <div key={id} className="yn">
            <span>{q}</span>
            <div role="group" aria-label={q} className="seg">
              <button type="button" aria-pressed={ans[id] === false} className={ans[id] === false ? 'on' : ''} onClick={() => setAns((a) => ({ ...a, [id]: false }))}>No</button>
              <button type="button" aria-pressed={ans[id] === true} className={ans[id] ? 'on yes' : ''} onClick={() => setAns((a) => ({ ...a, [id]: true }))}>Yes</button>
            </div>
          </div>
        ))}
      </div>
      {anyYes && <div className="warn-card" role="status">Check with a doctor before hard training. Gentle mode will be on. You can change it later.</div>}
      <div className="bottom">
        <Btn blocked={answered ? null : 'Answer each question with Yes or No.'} onClick={() => onApply({ screener: ans, gentle: anyYes || !!s.gentle })}>Use this plan</Btn>
      </div>
    </main>
  );
}
