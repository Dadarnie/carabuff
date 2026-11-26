// F14 town: one static picture per stage. Built buildings are drawn; locked ones are faded outlines.
import { TopBar } from '../ui.jsx';

// Each building: [x, y] on the 360 × 260 scene, plus its shapes.
const ART = {
  trophy: { at: [250, 40], d: <><rect x="0" y="22" width="44" height="30" fill="#FBF1DF" /><rect x="-4" y="16" width="52" height="8" fill="#B5833A" /><path d="M14 0 H30 L27 12 H17Z" fill="#F2C14E" /><rect x="19" y="11" width="6" height="6" fill="#F2C14E" /></> },
  hut: { at: [30, 150], d: <><path d="M0 40 L30 12 L60 40Z" fill="#B5833A" /><rect x="8" y="40" width="44" height="34" fill="#FBF1DF" /><rect x="24" y="52" width="12" height="22" fill="#4A4E55" /></> },
  garden: { at: [100, 190], d: <><rect x="0" y="16" width="56" height="20" rx="6" fill="#7CC24E" /><circle cx="12" cy="14" r="7" fill="#FF8A3D" /><circle cx="28" cy="10" r="7" fill="#FBF1DF" /><circle cx="44" cy="14" r="7" fill="#FF8A3D" /></> },
  well: { at: [170, 182], d: <><rect x="4" y="18" width="34" height="24" rx="4" fill="#A39E96" /><rect x="6" y="0" width="4" height="20" fill="#7A5A2A" /><rect x="32" y="0" width="4" height="20" fill="#7A5A2A" /><path d="M0 2 L42 2 L21 -10Z" fill="#B5833A" /></> },
  court: { at: [230, 180], d: <><rect x="0" y="20" width="100" height="40" rx="4" fill="#E6A10E" /><rect x="48" y="20" width="4" height="40" fill="#FFFFFF" /><circle cx="50" cy="40" r="10" fill="none" stroke="#FFFFFF" strokeWidth="3" /><rect x="96" y="-4" width="4" height="30" fill="#4A4E55" /></> },
  shop: { at: [100, 110], d: <><rect x="0" y="16" width="60" height="44" fill="#FBF1DF" /><path d="M-4 16 L64 16 L58 2 L2 2Z" fill="#E0663A" /><rect x="8" y="30" width="22" height="18" fill="#9CC9E8" /><rect x="38" y="30" width="14" height="30" fill="#4A4E55" /></> },
  gym: { at: [180, 100], d: <><rect x="0" y="10" width="76" height="56" fill="#0F5C45" /><rect x="0" y="4" width="76" height="10" fill="#A6E07A" /><rect x="14" y="30" width="48" height="6" rx="3" fill="#FBF1DF" /><rect x="10" y="24" width="8" height="18" rx="2" fill="#FBF1DF" /><rect x="58" y="24" width="8" height="18" rx="2" fill="#FBF1DF" /></> },
  park: { at: [270, 110], d: <><rect x="0" y="40" width="70" height="20" rx="8" fill="#7CC24E" /><circle cx="18" cy="26" r="16" fill="#3F8A3A" /><rect x="16" y="36" width="4" height="12" fill="#7A5A2A" /><circle cx="50" cy="30" r="12" fill="#3F8A3A" /><rect x="48" y="38" width="4" height="10" fill="#7A5A2A" /></> },
  school: { at: [20, 60], d: <><rect x="0" y="20" width="70" height="44" fill="#E3B26B" /><path d="M-4 20 L35 0 L74 20Z" fill="#B5833A" /><rect x="10" y="32" width="12" height="12" fill="#9CC9E8" /><rect x="48" y="32" width="12" height="12" fill="#9CC9E8" /><rect x="29" y="44" width="12" height="20" fill="#4A4E55" /></> },
  stage: { at: [110, 40], d: <><rect x="0" y="30" width="70" height="20" fill="#7A5A2A" /><path d="M0 30 L0 0 L70 0 L70 30" fill="none" stroke="#E0663A" strokeWidth="6" /><path d="M6 6 L18 14 L30 6 L42 14 L54 6 L64 14" stroke="#FF8A3D" strokeWidth="4" fill="none" /></> },
  tower: { at: [300, 20], d: <><rect x="6" y="20" width="28" height="70" fill="#A39E96" /><path d="M0 22 L20 0 L40 22Z" fill="#0F5C45" /><circle cx="20" cy="38" r="10" fill="#FFFFFF" /><path d="M20 38 L20 31 M20 38 L25 40" stroke="#111111" strokeWidth="2" /></> },
};

export default function Town({ t, onBack }) {
  return (
    <main className="screen">
      <TopBar onBack={onBack} title="Your town" />
      <h1>{t.built} of {t.list.length} built</h1>
      <p className="sub">Show up and it grows. Levels and streaks unlock new places.</p>
      <svg viewBox="0 0 360 260" className="town" role="img" aria-label={`Town with ${t.built} buildings: ${t.list.filter((b) => b.open).map((b) => b.name).join(', ')}`}>
        <rect width="360" height="260" rx="24" fill="#E3F6CF" />
        <path d="M0 236 Q90 214 180 228 T360 222 V260 H0Z" fill="#BDE594" />
        {t.list.map((b) => (
          <g key={b.id} transform={`translate(${ART[b.id].at[0]} ${ART[b.id].at[1]})`} opacity={b.open ? 1 : 0.18}>{ART[b.id].d}</g>
        ))}
      </svg>
      <div className="stack tight">
        {t.list.map((b) => (
          <div key={b.id} className={'warm-row' + (b.open ? ' on' : '')}>
            <span className="grow"><b>{b.name}</b><small>{b.open ? 'Built' : b.level ? `Unlocks at level ${b.level}` : b.hint ? `Unlocks with ${b.hint}` : `Unlocks at a ${b.streak}-day streak`}</small></span>
            {!b.open && <span className="chip">Locked</span>}
          </div>
        ))}
      </div>
    </main>
  );
}
