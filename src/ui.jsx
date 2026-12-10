// Shared bits: Kara, buttons, top bar, tab bar, bottom sheet, toasts.
import { Icon } from './icons.jsx';
import { useEffect, useState } from 'react';
import { fx, toast, onToast, onReveal } from './feedback.js';

// F8 moods: determined, cheering, resting, sad. ('happy' is an alias for cheering.)
// Kara's 3D head (same model as Home), one face per voice: assets-src/kara_faces.py -> public/kara/.
const MOOD_FACE = { cheering: 'gentle', happy: 'gentle', sad: 'sad', resting: 'resting', determined: 'normal' };
export function KaraHead({ voice, mood, size = 120, label = 'Kara the carabao' }) {
  const face = voice || MOOD_FACE[mood] || 'normal';
  return <img className="kara-head" src={import.meta.env.BASE_URL + 'kara/kara-' + face + '.png'} width={size} height={size} alt={label} draggable="false" />;
}

export function Kara({ size = 120, mood = 'determined', label = 'Kara the carabao', level = 1 }) {
  const buff = level >= 8 ? 1.25 : level >= 3 ? 1 : 0;
  const m = mood === 'happy' ? 'cheering' : mood;
  const eyes = m === 'resting'
    ? <><path d="M71 94 Q81 101 91 94" stroke="#111111" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M109 94 Q119 101 129 94" stroke="#111111" strokeWidth="5" fill="none" strokeLinecap="round" /></>
    : <><circle cx="81" cy="92" r="11" fill="#FFFFFF" /><circle cx="119" cy="92" r="11" fill="#FFFFFF" /><circle cx="83" cy="94" r="6" fill="#111111" /><circle cx="117" cy="94" r="6" fill="#111111" /></>;
  const brows = m === 'determined'
    ? <><path d="M68 78 L92 84" stroke="#2B2E33" strokeWidth="5" strokeLinecap="round" /><path d="M132 78 L108 84" stroke="#2B2E33" strokeWidth="5" strokeLinecap="round" /></>
    : m === 'sad' ? <><path d="M70 84 L92 78" stroke="#2B2E33" strokeWidth="5" strokeLinecap="round" /><path d="M130 84 L108 78" stroke="#2B2E33" strokeWidth="5" strokeLinecap="round" /></> : null;
  const mouth = m === 'sad' ? <path d="M86 136 Q100 124 114 136" stroke="#2B2E33" strokeWidth="5" fill="none" strokeLinecap="round" />
    : m === 'resting' ? <path d="M90 130 Q100 134 110 130" stroke="#2B2E33" strokeWidth="4" fill="none" strokeLinecap="round" />
      : m === 'determined' ? <path d="M88 130 L112 130" stroke="#2B2E33" strokeWidth="5" strokeLinecap="round" />
        : <path d="M86 128 Q100 146 114 128Z" fill="#2B2E33" />;
  return (
    <svg viewBox="0 0 200 180" width={size} height={size * 0.9} role="img" aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      <path d="M64 62 C30 60 12 40 20 12 C30 34 46 42 74 44Z" fill="#FBF1DF" />
      <path d="M136 62 C170 60 188 40 180 12 C170 34 154 42 126 44Z" fill="#FBF1DF" />
      <ellipse cx="48" cy="80" rx="15" ry="8" fill="#3B3F45" transform="rotate(-18 48 80)" />
      <ellipse cx="152" cy="80" rx="15" ry="8" fill="#3B3F45" transform="rotate(18 152 80)" />
      {buff > 0 && [[-1, 34], [1, 166]].map(([s, x]) => (
        <g key={x} transform={`translate(${x} 128) scale(${s * buff} ${buff})`}>
          <path d="M14 22 C4 18 -6 4 -2 -10" stroke="#4A4E55" strokeWidth="14" fill="none" strokeLinecap="round" />
          <ellipse cx="4" cy="6" rx="10" ry="8" fill="#5C6169" />
          <circle cx="-3" cy="-14" r="9" fill="#3B3F45" />
        </g>
      ))}
      <ellipse cx="100" cy="94" rx="52" ry="48" fill="#4A4E55" />
      <rect x="50" y="58" width="100" height="15" rx="7.5" fill="#A6E07A" />
      <path d="M146 62 L172 50 L166 70Z" fill="#A6E07A" />
      {eyes}{brows}
      <ellipse cx="100" cy="124" rx="29" ry="19" fill="#A39E96" />
      {mouth}
      {m === 'cheering' && <><path d="M22 120 L26 130 L36 132 L26 136 L22 146 L18 136 L8 132 L18 130Z" fill="#FF8A3D" /><path d="M178 110 L181 118 L189 120 L181 122 L178 130 L175 122 L167 120 L175 118Z" fill="#FF8A3D" /></>}
      {m === 'resting' && <text x="150" y="40" fontSize="26" fontWeight="900" fill="#0F5C45">z z</text>}
    </svg>
  );
}

// A button that can't be used yet says WHY when tapped (blocked), instead of silently doing nothing.
export function Btn({ children, kind = 'primary', blocked, onClick, disabled, ...p }) {
  if (blocked) {
    return <button type="button" aria-disabled="true" className={'btn ' + kind + ' blocked'} onClick={() => toast(blocked, 'warn')} {...p}>{children}</button>;
  }
  return <button type="button" className={'btn ' + kind} disabled={disabled} onClick={onClick} {...p}>{children}</button>;
}

export function Pill({ on, children, ...p }) {
  return <button type="button" aria-pressed={!!on} className={'pill' + (on ? ' on' : '')} {...p}>{children}</button>;
}

export function TopBar({ onBack, title, right }) {
  return (
    <div className="topbar">
      {onBack ? <button type="button" className="round" aria-label="Back" onClick={onBack}><Chevron /></button> : <span className="round ghost" />}
      <span className="topbar-title">{title}</span>
      {right || <span className="round ghost" />}
    </div>
  );
}

export function Steps({ n, of = 5 }) {
  return <div className="steps" aria-label={`Step ${n} of ${of}`}>{Array.from({ length: of }, (_, i) => <span key={i} className={i < n ? 'on' : ''} />)}</div>;
}

const TAB3D = { home: 'dumbbell', plan: 'calendar', checkin: 'plus', town: 'city', activity: 'target' };
// 5 tabs, balanced around the big check-in button in the middle.
// 3D game icons rendered in Blender (assets-src/icons3d.py), served from public/icons3d/.
export function Icon3D({ name, size = 28, className = '' }) {
  return <img className={'i3d ' + className} src={import.meta.env.BASE_URL + 'icons3d/' + name + '.png'} width={size} height={size} alt="" aria-hidden="true" draggable="false" />;
}

export function TabBar({ tab, go }) {
  const tabs = [
    ['home', 'Home', 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
    ['plan', 'Plan', 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4'],
    ['checkin', 'Check in', 'M12 5v14M5 12h14'],
    ['town', 'Town', 'M3 21h18M5 21V10l4-3 4 3v11M13 21V6l4-3 4 3v15M8 14h2M16 10h2M16 14h2'],
    ['activity', 'Activity', 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8z'],
  ];
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map(([id, label, d]) => (
        <button key={id} type="button" className={(tab === id ? 'on ' : '') + (id === 'checkin' ? 'plus' : '')} aria-current={tab === id ? 'page' : undefined} onClick={() => {
          // slide direction for the next screen: toward the tab you tapped
          const ids = tabs.map((t) => t[0]); document.documentElement.dataset.dir = ids.indexOf(id) >= ids.indexOf(tab) ? 'right' : 'left';
          go(id);
        }}>
          {TAB3D[id] ? <Icon3D name={TAB3D[id]} size={id === 'checkin' ? 70 : 62} /> : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>}
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

export function Sheet({ title, onClose, children }) {
  return (
    <div className="sheet-wrap" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head"><b>{title}</b><button type="button" className="round" aria-label="Close" onClick={onClose}>✕</button></div>
        {children}
      </div>
    </div>
  );
}

export const Chevron = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>;
export const Check = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>;

// Toasts: short messages that slide in above the tab bar (what happened, or why you can't go on).
// Styled yes/no question in the app's own sheet (instead of the phone's plain confirm box). Resolves true/false.
let askListener = null;
export const askConfirm = (title, text, ok = 'OK', cancel = 'Cancel') => new Promise((done) => (askListener ? askListener({ title, text, ok, cancel, done }) : done(window.confirm(text))));
function Asker() {
  const [q, setQ] = useState(null);
  useEffect(() => { askListener = setQ; return () => { askListener = null; }; }, []);
  if (!q) return null;
  const close = (v) => { setQ(null); q.done(v); };
  return (
    <Sheet title={q.title} onClose={() => close(false)}>
      <p className="muted">{q.text}</p>
      <div className="row2"><Btn kind="soft" onClick={() => close(false)}>{q.cancel}</Btn><Btn onClick={() => close(true)}>{q.ok}</Btn></div>
    </Sheet>
  );
}

export function Toaster() {
  const [list, setList] = useState([]);
  useEffect(() => onToast((e) => setList((l) => (e.add ? [...l.slice(-2), e.add] : l.filter((x) => x.id !== e.remove)))), []);
  return (<>
    <div className="toaster" role="status" aria-live="polite">
      {list.map((t) => <div key={t.id} className={'toast ' + t.kind}>{t.kind === 'warn' ? '⚠️ ' : t.kind === 'success' ? '✓ ' : ''}{t.text}</div>)}
    </div>
    <Asker />
  </>);
}

// Game-style top bar: level badge with XP bar, and resource pills (Sweat, coins).
export function Hud({ lvl, sweat, coins, onLevel }) {
  return (
    <div className="hud">
      <button type="button" className="hud-level" onClick={onLevel} aria-label={`Level ${lvl.level}, ${lvl.into} of ${lvl.need} XP`}>
        <span className="hud-badge">{lvl.level}</span>
        <span className="hud-bar"><i style={{ width: `${Math.round((lvl.into / lvl.need) * 100)}%` }} /><b>{lvl.into}/{lvl.need}</b></span>
      </button>
      <div className="hud-pills">
        <span className="pill-res" title="Sweat: from workouts, builds your town"><Icon3D name="drop" size={22} /> {sweat}</span>
        <span className="pill-res" title="Coins: from check-ins and honest rest"><Icon3D name="coin" size={22} /> {coins}</span>
      </div>
    </div>
  );
}

// Full-screen reward reveal: glow, spinning rays, sparkles, the prize popping in, "Tap to continue".
export function Revealer() {
  const [q, setQ] = useState([]);
  useEffect(() => onReveal((r) => setQ((x) => (x.some((y) => y.title === r.title && y.sub === r.sub) ? x : [...x, { ...r, id: Math.random() }]))), []);
  const r = q[0];
  if (!r) return null;
  return (
    <button type="button" key={r.id} className="reveal" aria-label={`${r.title}. ${r.sub || ''} Tap to continue.`} onClick={() => { fx('tap'); setQ((x) => x.slice(1)); }}>
      {[1, 2, 3, 4].map((n) => <i key={n} className={'spark s' + n} aria-hidden="true">✦</i>)}
      <span className="game-title reveal-title">{r.title}</span>
      <span className="reveal-item">{r.icon === 'kara' ? <KaraHead size={190} mood="cheering" label="" /> : <Icon name={r.icon} size={150} className="reveal-icon" />}</span>
      {r.sub && <span className="reveal-sub">{r.sub}</span>}
      <b className="tap-go">Tap to continue</b>
    </button>
  );
}

// Every button press: a soft tap sound + tiny vibration, and a ripple where the finger landed.
export function installPressFeedback() {
  const onDown = (e) => {
    const b = e.target.closest?.('button, a, [role="button"]');
    if (!b || b.disabled) return;
    fx('tap');
    const r = b.getBoundingClientRect();
    const s = document.createElement('span');
    const size = Math.max(r.width, r.height);
    s.className = 'ripple';
    Object.assign(s.style, { width: size + 'px', height: size + 'px', left: e.clientX - r.left - size / 2 + 'px', top: e.clientY - r.top - size / 2 + 'px' });
    b.appendChild(s);
    setTimeout(() => s.remove(), 500);
  };
  document.addEventListener('pointerdown', onDown, { passive: true });
  return () => document.removeEventListener('pointerdown', onDown);
}

export function Bell({ count, onClick }) {
  return (
    <button type="button" className="round bell" aria-label={count ? `Notifications, ${count} new` : 'Notifications'} onClick={onClick}>
      <Icon3D name="bell" size={26} />
      {count > 0 && <i>{count}</i>}
    </button>
  );
}
