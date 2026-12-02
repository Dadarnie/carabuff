// F9 demo player: the figure rig moves through the rep. Drag to scrub, Play / Pause, Start / End.
// Autoplay is off when the phone asks for reduced motion.
import { Icon } from '../icons.jsx';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { solve, GROUND } from '../engine/rig.js';
import { demoFor } from '../data/demos.js';
import { BY_ID } from '../data/exercises.js';
import { highlights } from '../engine/rig3d.js';

// three.js and the 3D view load only when the user taps 3D (F24).
const Demo3D = lazy(() => import('./Demo3D.jsx'));
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

const PROP = '#9AA39A', LIME = '#A6E07A';
// Trial: detailed carabao body on Back squat only, for the owner to review before it goes on every demo.
const RICH_DEMO = demoFor('back_squat');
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

// Main muscle in lime, helpers in pale lime (the legend says so). Far-side limbs are lighter, like they're further away.
const COL = { main: '#7CC24E', helper: '#C9E8A6', near: '#4A4E55', far: '#9A9EA4', mainFar: '#B4DC8C', helperFar: '#E1F2CF' };
const JOINTS = ['hand', 'hip', 'foot', 'shoulder'];

// The joint that travels the most shows the motion arrow.
function mover(demo) {
  const a = solve(demo.a, demo.b, 0), b = solve(demo.a, demo.b, 1);
  return JOINTS.map((k) => ({ k, a: a[k], b: b[k], d: Math.hypot(b[k][0] - a[k][0], b[k][1] - a[k][1]) })).sort((x, y) => y.d - x.d)[0];
}

// Kara's carabao head, drawn facing +x with up = -y, then turned to match the neck (u = up, the face points along front).
const HORN = '#F1E4CC', MUZZLE = '#8E949C';
function KaraHead({ at, u, ghost }) {
  const deg = (Math.atan2(u[1], u[0]) * 180) / Math.PI + 90;
  const g = ghost ? '#B7C9A8' : null;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${deg})`}>
      <path d="M0 -10 C -6 -22, -26 -24, -30 -12" stroke={g || '#D9CCB2'} strokeWidth="5" strokeLinecap="round" fill="none" />
      <ellipse cx="-9" cy="-3" rx="6" ry="3" fill={g || '#3A3E45'} transform="rotate(-25 -9 -3)" />
      <ellipse cx="0" cy="0" rx="13.5" ry="12" fill={g || COL.near} />
      <ellipse cx="10" cy="5" rx="8.5" ry="7" fill={g || MUZZLE} />
      <path d="M-5 -8 C -20 -16, -36 -8, -32 6" stroke={g || HORN} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      {!ghost && <>
        <circle cx="14" cy="3.5" r="1.5" fill="#2B2E33" />
        <path d="M8 9 Q 11 11 14 9" stroke="#2B2E33" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <circle cx="3" cy="-3" r="3.4" fill="#FFFFFF" /><circle cx="4.2" cy="-3" r="1.8" fill="#2B2E33" /><circle cx="4.8" cy="-3.6" r=".6" fill="#FFFFFF" />
        <path d="M-1 -7.5 L 6 -8" stroke="#2B2E33" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M-12 -5 Q 0 -14 11 -7" stroke={LIME} strokeWidth="4" fill="none" strokeLinecap="round" />
      </>}
    </g>
  );
}

function Body({ j, hl = {}, ghost = false, rich = false }) {
  const c = (part, near = true) => (ghost ? '#B7C9A8' : hl[part] ? COL[hl[part] + (near ? '' : 'Far')] : near ? COL.near : COL.far);
  const toe = (f) => [f[0] + 10, f[1]];
  const u = [(j.head[0] - j.shoulder[0]) / 16, (j.head[1] - j.shoulder[1]) / 16];
  const front = [-u[1], u[0]]; // the way the face points
  // Far-side arm and leg are drawn a little back and up (a slight 3/4 view), so both hands and both feet show.
  const f = (p) => [p[0] - 11, p[1] - 3];
  // Muscle bulge: ellipse at fraction t along a-b, length len*|ab|, width w, pushed `side` px along the face direction.
  const m = (part) => (hl[part] ? COL[hl[part]] : '#6A707A');
  const mus = (a, b, t, len, w, side, fill) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const cx = a[0] + dx * t + front[0] * side, cy = a[1] + dy * t + front[1] * side;
    return <ellipse cx={cx} cy={cy} rx={L * len / 2} ry={w / 2} fill={fill} stroke="#2B2E33" strokeOpacity=".35" strokeWidth="1" transform={`rotate(${Math.atan2(dy, dx) * 180 / Math.PI} ${cx} ${cy})`} />; };
  return (
    <g opacity={ghost ? 0.55 : 1}>
      {line(f(j.shoulder), f(j.elbow2), 12, c('upperArm', false))}{line(f(j.elbow2), f(j.hand2), 10, c('forearm', false))}
      {!ghost && <circle cx={f(j.hand2)[0]} cy={f(j.hand2)[1]} r="5" fill={hl.forearm ? COL[hl.forearm + 'Far'] : COL.far} />}
      {line(f(j.hip), f(j.knee2), 15, c('thigh', false))}{line(f(j.knee2), f(j.foot2), 13, c('shin', false))}{line(f(j.foot2), toe(f(j.foot2)), rich ? 9 : 7, ghost ? c('shin') : rich ? '#2B2E33' : COL.far)}
      {rich && !ghost && (() => { const bk = [-front[0], -front[1]]; const t0 = [j.hip[0] + bk[0] * 9, j.hip[1] + bk[1] * 9];
        return <><path d={`M${t0[0]} ${t0[1]} Q ${t0[0] + bk[0] * 14 - u[0] * 4} ${t0[1] + bk[1] * 14 - u[1] * 4} ${t0[0] + bk[0] * 10 - u[0] * 18} ${t0[1] + bk[1] * 10 - u[1] * 18}`} stroke={COL.near} strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx={t0[0] + bk[0] * 10 - u[0] * 20} cy={t0[1] + bk[1] * 10 - u[1] * 20} rx="3.5" ry="5" fill="#2B2E33" /></>; })()}
      {line(j.hip, j.shoulder, rich ? 32 : 24, c('torso'))}
      {rich && !ghost && <>
        {line(j.hip, [j.hip[0] + u[0] * 9, j.hip[1] + u[1] * 9], 34, '#0F5C45')}
        {line([j.hip[0] + u[0] * 9 - front[0] * 15, j.hip[1] + u[1] * 9 - front[1] * 15], [j.hip[0] + u[0] * 9 + front[0] * 15, j.hip[1] + u[1] * 9 + front[1] * 15], 3, LIME)}
        {mus(j.hip, j.shoulder, .82, .42, 22, -9, m('torso'))}
        {mus(j.hip, j.shoulder, .78, .34, 16, 10, m('torso'))}
        {[.36, .5, .63].map((t) => <g key={t}>{mus(j.hip, j.shoulder, t, .12, 7, 9, m('torso'))}</g>)}
        {mus(j.hip, j.shoulder, .98, .2, 10, -8, m('torso'))}
      </>}
      <KaraHead at={j.head} u={u} ghost={ghost} />
      {line(j.hip, j.knee, rich ? 19 : 15, c('thigh'))}{line(j.knee, j.foot, rich ? 15 : 13, c('shin'))}{line(j.foot, toe(j.foot), rich ? 9 : 7, ghost ? c('shin') : rich ? '#2B2E33' : COL.near)}
      {line(j.shoulder, j.elbow, rich ? 17 : 12, c('upperArm'))}{line(j.elbow, j.hand, rich ? 13 : 10, c('forearm'))}
      {rich && !ghost && <>
        {mus(j.hip, j.knee, .45, .8, 15, 5, m('thigh'))}{mus(j.hip, j.knee, .5, .6, 10, -6, m('thigh'))}
        {mus(j.knee, j.foot, .3, .5, 10, -5, m('shin'))}
        {mus(j.shoulder, j.elbow, .5, .7, 11, 4, m('upperArm'))}{mus(j.shoulder, j.elbow, .45, .6, 9, -4, m('upperArm'))}
        <circle cx={j.shoulder[0]} cy={j.shoulder[1]} r="11" fill={m('upperArm')} />
        {mus(j.elbow, j.hand, .3, .55, 11, 0, m('forearm'))}
      </>}
      {!ghost && <circle cx={j.hand[0]} cy={j.hand[1]} r="5.5" fill={hl.forearm ? COL[hl.forearm] : '#2B2E33'} />}
    </g>
  );
}

// ghost: show the other end of the rep faintly, plus an arrow for the joint that moves most.
export function Figure({ demo, t, size = 220, hl, guide = false }) {
  const j = solve(demo.a, demo.b, t);
  const props = demo.props || [];
  const behind = props.filter((p) => !p.at || p.type === 'band' || p.type === 'cable' || p.type === 'landmine' || p.type === 'backpack');
  const front = props.filter((p) => !behind.includes(p));
  const m = guide ? mover(demo) : null;
  const ghostJ = guide ? solve(demo.a, demo.b, t < 0.5 ? 1 : 0) : null;
  const to = t < 0.5 ? m?.b : m?.a;
  const from = t < 0.5 ? m?.a : m?.b;
  return (
    <svg viewBox="0 -20 220 220" width={size} height={size} aria-hidden="true">
      <defs><marker id="arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#0F5C45" /></marker></defs>
      <rect x="-20" y={GROUND} width="260" height="40" fill="#D9E8C8" />
      {behind.map((p, i) => <Prop key={'b' + i} p={p} j={j} />)}
      {ghostJ && <Body j={ghostJ} ghost />}
      {m && m.d > 12 && <path d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`} stroke="#0F5C45" strokeWidth="3" strokeDasharray="5 4" fill="none" markerEnd="url(#arrow)" />}
      <Body j={j} hl={hl} rich={demo === RICH_DEMO} />
      {front.map((p, i) => <Prop key={'f' + i} p={p} j={j} />)}
    </svg>
  );
}

// Tempo: hold the start, move, hold the end, come back. Slow enough to follow.
const HOLD = 600, MOVE = 1500, CYCLE = 2 * (HOLD + MOVE);
const ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;
function phaseAt(ms) {
  const p = ms % CYCLE;
  if (p < HOLD) return { t: 0, step: 0 };
  if (p < HOLD + MOVE) return { t: ease((p - HOLD) / MOVE), step: 1 };
  if (p < 2 * HOLD + MOVE) return { t: 1, step: 2 };
  return { t: 1 - ease((p - 2 * HOLD - MOVE) / MOVE), step: 3 };
}
const STEPS = ['Start position', 'Move', 'End position', 'Back to start'];

export default function Demo({ id }) {
  const demo = demoFor(BY_ID[id]?.demoOf || id); // your own exercise can borrow a built-in pose (F25 "Like…")
  const ex = BY_ID[id];
  const hl = highlights(ex);
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [t, setT] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const [mode, setMode] = useState('2d');
  const [can3d] = useState(webgl);
  const start = useRef(null);
  useEffect(() => {
    if (!playing) return undefined;
    let raf;
    const tick = (now) => {
      start.current ??= now - (t > 0 ? HOLD + MOVE * t : 0);
      const ph = phaseAt(now - start.current);
      setT(ph.t); setStep(ph.step);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); start.current = null; };
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!demo) return null;
  const stop = (v) => { setPlaying(false); setT(v); setStep(v <= 0.02 ? 0 : v >= 0.98 ? 2 : 1); };
  const label = playing ? STEPS[step] : t <= 0.02 ? STEPS[0] : t >= 0.98 ? STEPS[2] : 'Moving';
  return (
    <div className="demo">
      <div className="demo-top">
        <span className="chip green">{label}</span>
        <span className="demo-legend"><i style={{ background: COL.main }} />Main muscle {Object.values(hl).includes('helper') && <><i style={{ background: COL.helper }} />Helpers</>}</span>
      </div>
      {mode === '3d'
        ? <Suspense fallback={<Figure demo={demo} t={t} hl={hl} />}><Demo3D id={id} demo={demo} t={t} hl={hl} onFail={() => setMode('2d')} /></Suspense>
        : <Figure demo={demo} t={t} hl={hl} guide />}
      {mode === '2d' && <small className="muted">The faint figure shows where the move goes.</small>}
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

// Small looping demo for lists (the split planner): the same figure, playing the move on its own.
// Static mid-move with reduced motion; nothing for exercises without a demo pose.
export function MiniDemo({ id, size = 72, still = false }) {
  const demo = demoFor(BY_ID[id]?.demoOf || id);
  const reduce = still || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [t, setT] = useState(reduce ? 0.5 : 0);
  useEffect(() => {
    if (reduce || !demo) return undefined;
    const t0 = performance.now(); let raf = 0;
    const tick = (now) => { const p = ((now - t0) % 3000) / 3000; setT(0.5 - Math.cos(p * 2 * Math.PI) / 2); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!demo) return <span className="mini-demo none" aria-hidden="true"><Icon name="dumbbell" size={24} /></span>;
  return <span className="mini-demo" aria-hidden="true"><Figure demo={demo} t={t} size={size} hl={highlights(BY_ID[id])} /></span>;
}
