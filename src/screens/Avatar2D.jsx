// Game mode G1: simple 2D front-view avatar for Home (decided: 2D for now). Limbs get thicker with real training.
import { GROUPS } from '../engine/avatar.js';

const SKIN = '#D9A77C', SHIRT = '#A6E07A', SHORTS = '#0F5C45', HAIR = '#2B1E16';
const LABEL = { legs: 'Legs', back: 'Back', chest: 'Chest', shoulders: 'Shoulders', arms: 'Arms', core: 'Core' };

export function Avatar2D({ sizes, avatar = 'man', size = 90 }) {
  const k = (g) => 1 + 0.7 * (sizes[g]?.size || 0);
  const woman = avatar === 'woman';
  const sh = (woman ? 17 : 20) * Math.max(k('shoulders'), k('back') * 0.95);
  const chest = 15 * Math.max(k('chest'), k('back')) * (woman ? 0.92 : 1);
  const arm = 5.5 * k('arms'), leg = 7.5 * k('legs'), core = 13 * k('core');
  return (
    <svg viewBox="0 0 100 120" width={size} height={size * 1.2} role="img" aria-label={`Your ${woman ? 'woman' : 'man'} avatar`}>
      <ellipse cx="50" cy="116" rx="30" ry="3" fill="#D9E8C8" />
      {[-1, 1].map((s) => <rect key={'l' + s} x={50 + s * 8 - leg / 2} y="72" width={leg} height="40" rx={leg / 2} fill={SKIN} />)}
      <rect x={50 - core} y="62" width={core * 2} height="18" rx="7" fill={SHORTS} />
      {[-1, 1].map((s) => <rect key={'a' + s} x={50 + s * (sh + 2) - arm / 2} y="34" width={arm} height="38" rx={arm / 2} fill={SKIN} />)}
      {[-1, 1].map((s) => <circle key={'s' + s} cx={50 + s * sh} cy="36" r={6 * k('shoulders')} fill={SHIRT} />)}
      <path d={`M${50 - sh} 32 Q50 26 ${50 + sh} 32 L${50 + chest * 0.75} 66 L${50 - chest * 0.75} 66 Z`} fill={SHIRT} />
      <circle cx="50" cy="20" r="11" fill={SKIN} />
      <path d="M39 18 Q50 4 61 18 Q55 12 39 18Z" fill={HAIR} />
      {woman && <path d="M60 16 Q68 26 62 36" stroke={HAIR} strokeWidth="5" fill="none" strokeLinecap="round" />}
      <circle cx="46" cy="21" r="1.4" fill="#2B2E33" /><circle cx="54" cy="21" r="1.4" fill="#2B2E33" />
      <path d="M46 25 Q50 28 54 25" stroke="#2B2E33" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function MuscleBars({ sizes }) {
  return (
    <div className="muscle-bars">
      {GROUPS.map((g) => (
        <div key={g} className="mbar" aria-label={`${LABEL[g]}: level ${sizes[g].level} of 10`}>
          <small>{LABEL[g]}</small>
          <span><i style={{ width: `${Math.round(sizes[g].size * 100)}%` }} /></span>
          <b>{sizes[g].level}</b>
        </div>
      ))}
    </div>
  );
}
