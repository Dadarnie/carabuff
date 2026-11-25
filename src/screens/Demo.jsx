// F9 demo player: the figure rig moves through the rep. Drag to scrub, Play / Pause, Start / End.
// Autoplay is off when the phone asks for reduced motion.
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { solve, GROUND } from '../engine/rig.js';
import { demoFor } from '../data/demos.js';

// three.js and the 3D view load only when the user taps 3D (F24).
const Demo3D = lazy(() => import('./Demo3D.jsx'));
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

const BODY = '#4A4E55', FAR = '#2F3237', PROP = '#9AA39A', LIME = '#A6E07A';
const line = (a, b, w, c) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />;

function Prop({ p, j }) {
  const at = p.at ? j[p.at] : null;
  switch (p.type) {
    case 'bar': return <><rect x={at[0] - 3} y={at[1] - 3} width="6" height="6" rx="2" fill="#2B2E33" /><circle cx={at[0]} cy={at[1]} r="11" fill="none" stroke="#2B2E33" strokeWidth="5" /></>;
    case 'dumbbell': return <rect x={at[0] - 9} y={at[1] - 5} width="18" height="10" rx="4" fill="#2B2E33" />;
    case 'handle': return <circle cx={at[0]} cy={at[1]} r="5" fill="#2B2E33" />;
    case 'plate': return <rect x={at[0] + 2} y={at[1] - 22} width="8" height="44" rx="3" fill={PROP} transform={`rotate(-30 ${at[0]} ${at[1]})`} />;
    case 'backpack': return <rect x={at[0] - 22} y={at[1] + 2} width="16" height="26" rx="5" fill="#E0663A" />;
    case 'bench': return <><rect x={p.x} y={p.y} width={p.w} height="8" rx="4" fill={PROP} /><rect x={p.x + 8} y={p.y + 8} width="6" height={GROUND - p.y - 8} fill={PROP} /><rect x={p.x + p.w - 14} y={p.y + 8} width="6" height={GROUND - p.y - 8} fill={PROP} /></>;
    case 'incline': return <><rect x={p.x - 20} y={p.y - 4} width="74" height="8" rx="4" fill={PROP} transform={`rotate(-40 ${p.x - 20} ${p.y})`} /><rect x={p.x - 23} y={p.y} width="6" height={GROUND - p.y} fill={PROP} /></>;
    case 'seat': return <><rect x={p.x} y={p.y} width={p.w} height="8" rx="4" fill={PROP} transform={`rotate(${p.angle} ${p.x + p.w} ${p.y})`} /><rect x={p.x + p.w - 10} y={p.y} width="6" height={GROUND - p.y} fill={PROP} /></>;
    case 'chair': return <><rect x={p.x} y={p.y} width="40" height="7" rx="3" fill="#B5833A" /><rect x={p.x} y={p.y - 40} width="6" height="40" fill="#B5833A" /><rect x={p.x + 2} y={p.y + 7} width="5" height={GROUND - p.y - 7} fill="#B5833A" /><rect x={p.x + 33} y={p.y + 7} width="5" height={GROUND - p.y - 7} fill="#B5833A" /></>;
    case 'table': return <><rect x={p.x} y={p.y} width={p.w} height="7" rx="3" fill="#B5833A" /><rect x={p.x + p.w - 10} y={p.y + 7} width="6" height={GROUND - p.y - 7} fill="#B5833A" /></>;
    case 'step': return <rect x={p.x} y={p.y - 8} width={p.w} height="8" rx="2" fill={PROP} />;
    case 'wall': return <rect x={p.x} y="0" width="10" height={GROUND} fill="#D9E8C8" />;
    case 'door': return <><rect x={p.x} y="10" width="12" height={GROUND - 10} fill="#D9C2A0" /><circle cx={p.x + 4} cy="100" r="3" fill="#7A5A2A" /></>;
    case 'pullbar': return <>{line([60, p.y], [170, p.y], 5, '#2B2E33')}{line([60, p.y], [60, 0], 4, PROP)}{line([170, p.y], [170, 0], 4, PROP)}</>;
    case 'dipbars': return <>{line([96, p.y], [140, p.y], 6, '#2B2E33')}{line([136, p.y], [136, GROUND], 4, PROP)}</>;
    case 'blocks': return <rect x={p.x - 10} y={p.y} width="20" height={GROUND - p.y} rx="2" fill={PROP} />;
    case 'band': return <path d={`M${p.from[0]} ${p.from[1]} L${at[0]} ${at[1]}`} stroke={LIME} strokeWidth="3" strokeDasharray="5 3" />;
    case 'cable': return <path d={`M${p.from[0]} ${p.from[1]} L${at[0]} ${at[1]}`} stroke="#2B2E33" strokeWidth="2" />;
    case 'landmine': return line(p.from, at, 5, '#2B2E33');
    default: return null;
  }
}

export function Figure({ demo, t, size = 220 }) {
  const j = solve(demo.a, demo.b, t);
  const props = demo.props || [];
  const behind = props.filter((p) => !p.at || p.type === 'band' || p.type === 'cable' || p.type === 'landmine' || p.type === 'backpack');
  const front = props.filter((p) => !behind.includes(p));
  const toe = (f) => [f[0] + 10, f[1]];
  return (
    <svg viewBox="0 -20 220 220" width={size} height={size} aria-hidden="true">
      <rect x="-20" y={GROUND} width="260" height="40" fill="#D9E8C8" />
      {behind.map((p, i) => <Prop key={'b' + i} p={p} j={j} />)}
      {line(j.shoulder, j.elbow2, 12, FAR)}{line(j.elbow2, j.hand2, 10, FAR)}
      {line(j.hip, j.knee2, 15, FAR)}{line(j.knee2, j.foot2, 13, FAR)}{line(j.foot2, toe(j.foot2), 7, FAR)}
      {line(j.hip, j.shoulder, 24, BODY)}
      <circle cx={j.head[0]} cy={j.head[1]} r="13" fill={BODY} />
      <circle cx={j.head[0]} cy={j.head[1]} r="13" fill="none" stroke={LIME} strokeWidth="4" strokeDasharray="20 62" transform={`rotate(-110 ${j.head[0]} ${j.head[1]})`} />
      {line(j.hip, j.knee, 15, BODY)}{line(j.knee, j.foot, 13, BODY)}{line(j.foot, toe(j.foot), 7, BODY)}
      {line(j.shoulder, j.elbow, 12, BODY)}{line(j.elbow, j.hand, 10, BODY)}
      {front.map((p, i) => <Prop key={'f' + i} p={p} j={j} />)}
    </svg>
  );
}

export default function Demo({ id }) {
  const demo = demoFor(id);
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const [mode, setMode] = useState('2d');
  const [can3d] = useState(webgl);
  const start = useRef(null);
  useEffect(() => {
    if (!playing) return undefined;
    let raf;
    const tick = (now) => {
      start.current ??= now - t * 1200;
      const phase = ((now - start.current) / 1200) % 2; // 1.2 s down, 1.2 s up
      setT(phase < 1 ? phase : 2 - phase);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); start.current = null; };
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!demo) return null;
  const stop = (v) => { setPlaying(false); setT(v); };
  return (
    <div className="demo">
      {mode === '3d'
        ? <Suspense fallback={<Figure demo={demo} t={t} />}><Demo3D id={id} demo={demo} t={t} onFail={() => setMode('2d')} /></Suspense>
        : <Figure demo={demo} t={t} />}
      <input type="range" min="0" max="1000" value={Math.round(t * 1000)} aria-label="Scrub through the rep" onChange={(e) => stop(e.target.value / 1000)} />
      <div className="demo-btns">
        <button type="button" onClick={() => stop(0)}>Start</button>
        <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
        <button type="button" onClick={() => stop(1)}>End</button>
        {can3d && <button type="button" aria-pressed={mode === '3d'} onClick={() => setMode(mode === '3d' ? '2d' : '3d')}>{mode === '3d' ? '2D' : '3D'}</button>}
      </div>
    </div>
  );
}
