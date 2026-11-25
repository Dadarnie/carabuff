// F9 figure rig: one flat side-view body, solved from a few targets (hip, trunk angle, hands, feet).
// Elbows and knees come from 2-bone IK, so every limb keeps its length in every frame.
// Angles: 0 = straight down, 90 = forward (+x), 180 = up, -90 = back. Screen y points down.

export const L = { torso: 52, neck: 16, upper: 30, fore: 28, thigh: 40, shin: 40 };
export const GROUND = 185;

const rad = (d) => (d * Math.PI) / 180;
export const dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// 2-bone IK. bend: which side the middle joint goes ('front' | 'back' | 'up' | 'down').
export function ik(root, target, l1, l2, bend = 'front') {
  let d = dist(root, target);
  const ux = (target[0] - root[0]) / (d || 1), uy = (target[1] - root[1]) / (d || 1);
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const cands = [a, -a].map((th) => [root[0] + l1 * (ux * Math.cos(th) - uy * Math.sin(th)), root[1] + l1 * (ux * Math.sin(th) + uy * Math.cos(th))]);
  const score = { front: (p) => p[0], back: (p) => -p[0], up: (p) => -p[1], down: (p) => p[1] }[bend];
  const mid = score(cands[0]) >= score(cands[1]) ? cands[0] : cands[1];
  const end = add(root, [ux, uy], d);
  const v = [end[0] - mid[0], end[1] - mid[1]];
  const n = Math.hypot(v[0], v[1]) || 1;
  return [mid, add(mid, [v[0] / n, v[1] / n], l2)];
}

// A point can be absolute [x, y], or relative to the shoulder ['s', dx, dy] or hip ['h', dx, dy].
function resolve(p, hip, shoulder) {
  if (typeof p[0] !== 'string') return p;
  const base = p[0] === 's' ? shoulder : hip;
  return [base[0] + p[1], base[1] + p[2]];
}

// Blend two poses (t = 0 → a, 1 → b). Relative targets are blended after resolving, so props stay attached.
export function solve(a, b = a, t = 0) {
  const hip = [lerp(a.hip[0], b.hip[0], t), lerp(a.hip[1], b.hip[1], t)];
  const trunk = lerp(a.trunk, b.trunk, t);
  const shoulder = add(hip, dir(trunk), L.torso);
  const head = add(shoulder, dir(lerp(a.head ?? a.trunk, b.head ?? b.trunk, t)), L.neck);
  const at = (k, fallback) => {
    const pa = resolve(a[k] ?? a[fallback], hip, shoulder);
    const pb = resolve(b[k] ?? b[fallback] ?? a[k] ?? a[fallback], hip, shoulder);
    return [lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t)];
  };
  const pick = (k, d) => (t < 0.5 ? a[k] : b[k] ?? a[k]) ?? d;
  const hand = at('hand'), hand2 = at('hand2', 'hand');
  const foot = at('foot'), foot2 = at('foot2', 'foot');
  // straightArms: the arm points partly toward the camera (lateral raise), so it stays straight and looks shorter.
  const straight = (h) => { const k = Math.min(1, (L.upper + L.fore) / (dist(shoulder, h) || 1)); const hp = [shoulder[0] + (h[0] - shoulder[0]) * k, shoulder[1] + (h[1] - shoulder[1]) * k]; return [[(shoulder[0] * L.fore + hp[0] * L.upper) / (L.upper + L.fore), (shoulder[1] * L.fore + hp[1] * L.upper) / (L.upper + L.fore)], hp]; };
  const fore = a.straightArms || b.straightArms;
  const [elbow, handP] = fore ? straight(hand) : ik(shoulder, hand, L.upper, L.fore, pick('elbow', 'back'));
  const [elbow2, hand2P] = fore ? straight(hand2) : ik(shoulder, hand2, L.upper, L.fore, pick('elbow2', pick('elbow', 'back')));
  const [knee, footP] = ik(hip, foot, L.thigh, L.shin, pick('knee', 'front'));
  const [knee2, foot2P] = ik(hip, foot2, L.thigh, L.shin, pick('knee2', pick('knee', 'front')));
  return { hip, shoulder, head, elbow, hand: handP, elbow2, hand2: hand2P, knee, foot: footP, knee2, foot2: foot2P, foreshortened: !!fore };
}
