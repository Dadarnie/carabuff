// Achievements page: tabs per group, 3-star rows with progress bars, tap Claim for the coin reward.
// Carabuff look: dark cards, lime progress, 3D icons, level pips.
import { useState } from 'react';
import { TopBar } from '../ui.jsx';
import { Icon } from '../icons.jsx';
import { GROUPS, progress, claimable } from '../engine/achievements.js';

// Each achievement's 3D icon, and its tiers as 3 level pips (Carabuff style, no stars).
const ICON = { sessions: 'dumbbell', sets: 'progress', volume: 'flex', prs: 'statue', cardio: 'run', streak: 'flame', checkins: 'check', missions: 'bolt', photos: 'camera', buildings: 'town', hq: 'home', quests: 'quests' };
function Tiers({ n }) {
  return <span className="ach-tiers" aria-label={`Level ${n} of 3`}>{[0, 1, 2].map((i) => <i key={i} className={i < n ? 'on' : ''} />)}</span>;
}

export default function Achievements({ db, ctx, badges = [], onClaim, onBack }) {
  const rows = progress(db, ctx);
  const [tab, setTab] = useState(GROUPS[0][0]);
  const ready = (g) => claimable(rows.filter((r) => r.group === g));
  const shown = rows.filter((r) => r.group === tab).sort((a, b) => b.canClaim - a.canClaim || a.done - b.done);

  return (
    <main className="screen ach">
      <TopBar onBack={onBack} title="Achievements" />
      <div className="ach-tabs" role="tablist">
        {[...GROUPS, ['badges', 'Badges']].map(([id, name]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {name}{id !== 'badges' && ready(id) > 0 && <i className="ach-dot">{ready(id)}</i>}
          </button>
        ))}
      </div>

      {tab === 'badges' ? (
        <div className="ach-list">
          {badges.map((b) => (
            <div key={b.id} className={'ach-row' + (b.earned ? '' : ' locked')}>
              <Icon name={b.earned ? 'badge' : 'lock'} size={40} />
              <span className="grow"><b className="ach-name">{b.name}</b><small>{b.earned ? `Earned ${b.earned}` : 'Not yet'}</small></span>
              {b.earned && <Icon name="check" size={30} />}
            </div>
          ))}
        </div>
      ) : (
        <div className="ach-list">
          {shown.map((r) => (
            <div key={r.id} className={'ach-row' + (r.canClaim ? ' ready' : '')}>
              <span className="ach-ic"><Icon name={ICON[r.id] || 'badge'} size={40} /><Tiers n={r.claimed} /></span>
              <span className="grow">
                <b className="ach-name">{r.name}{r.claimed > 0 && <em className="ach-lv">Lv {r.claimed}</em>}</b>
                <small>{r.desc(r.target)}</small>
                {!r.done && !r.canClaim && <span className="ach-bar" role="progressbar" aria-valuenow={Math.min(r.value, r.target)} aria-valuemax={r.target}>
                  <i style={{ width: Math.min(100, (r.value / r.target) * 100) + '%' }} /><em>{Math.min(r.value, r.target).toLocaleString()}/{r.target.toLocaleString()}</em>
                </span>}
              </span>
              {r.done ? <Icon name="check" size={34} />
                : r.canClaim ? <button type="button" className="ach-claim" onClick={() => onClaim(r)}><Icon name="coin" size={22} /> {r.reward}<b>Claim</b></button>
                : <span className="ach-reward"><small>Reward</small><b><Icon name="coin" size={20} /> {r.reward}</b></span>}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
