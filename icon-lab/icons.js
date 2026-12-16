// Every Carabuff icon, one build(k) each. k = the builder kit from lab.js (mat, add, box, cyl, ...).
// Models sit on y = 0 and face +z (the camera looks from +x +z); lab.js centres and frames them.
const PI = Math.PI, FACE = 0.66; // FACE turns a flat token toward the camera

// ---------- shared parts ----------
function star(k, r = 1, inner = 0.5) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, rr = i % 2 ? r * inner : r; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  return k.extrude(pts, 0.32, 0.14);
}
function bolt(k, s = 1, depth = 0.3) {
  return k.extrude([[0.15, 1.1], [-0.55, -0.05], [-0.05, -0.05], [-0.25, -1.1], [0.6, 0.2], [0.08, 0.2], [0.35, 1.1]].map(([x, y]) => [x * s, y * s]), depth, 0.1 * s);
}
function plateBar(k, len, plateR, y, parent, plates = [[0.5, 0.2, 'lime'], [0.36, 0.1, 'navyD']]) {
  const { C } = k; const g = k.sub(0, y, 0, 0, 0, 0, parent);
  k.add(k.cyl(0.06, len), k.metal(C.steel), 0, 0, 0, PI / 2, 0, 0, g);
  for (const s of [-1, 1]) {
    let z = len / 2 - 0.42;
    k.add(k.cyl(0.08, 0.06), k.mat(C.orange), 0, 0, s * (z - 0.08), PI / 2, 0, 0, g);
    for (const [r, t, col] of plates) { k.add(k.cyl(r * plateR, t), k.mat(C[col]), 0, 0, s * (z + t / 2), PI / 2, 0, 0, g); z += t + 0.01; }
  }
  return g;
}
function dumbbell(k, x, y, z, head, parent, len = 0.9, rr = 0.2) {
  const { C } = k; const g = k.sub(x, y, z, 0, 0, 0, parent);
  k.add(k.cyl(0.06, len), k.metal(C.steel), 0, 0, 0, 0, 0, PI / 2, g);
  for (const s of [-1, 1]) { k.add(k.cyl(rr, 0.24, 6), k.mat(head, 0.32), s * (len / 2 - 0.08), 0, 0, 0, 0, PI / 2, g); }
  return g;
}
function glossFace(k, color, mouth) {
  const { C, THREE } = k; const R = 1;
  const ball = k.add(k.sphere(R, 64), k.mat(color, 0.3), 0, R, 0); ball.scale.set(1, 0.96, 0.92);
  const on = (u, v, lift = 0.02) => { const zz = Math.sqrt(Math.max(0, R * R - u * u - v * v)) * 0.92 + lift; return [u, R + v * 0.96, zz]; };
  const P = (x, y) => [(x - 24) / 24 * 0.95, (24 - y) / 24 * 0.95];
  for (const ex of [17, 31]) {
    const [u, v] = P(ex, 21);
    const e = k.add(k.sphere(0.15), k.mat(C.ink, 0.3), ...on(u, v, 0.0)); e.scale.set(0.9, 1.2, 0.7);
    const [gu, gv] = P(ex + 1.2, 19.4); k.add(k.sphere(0.05), k.mat(0xffffff, 0.2), ...on(gu, gv, 0.11));
  }
  const [x0, y0, cx, cy, x1, y1] = mouth, pts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1; pts.push(on(...P(x, y), 0.0)); }
  k.add(k.tube(pts, 0.085), k.mat(C.ink, 0.3));
}
// Chunky toy dumbbell (replica of the owner's reference): two stacked round plates a side, a collar hub, steel bar.
function bigDumbbell(k, plate, hub, groove, o = {}) {
  const { C } = k;
  const disc = (r, t, e) => { const p = [[0.14, -t / 2]]; for (let i = 0; i <= 8; i++) { const a = -PI / 2 + i * PI / 16; p.push([r - e + Math.cos(a) * e, -t / 2 + e + Math.sin(a) * e]); }
    for (let i = 0; i <= 8; i++) { const a = i * PI / 16; p.push([r - e + Math.cos(a) * e, t / 2 - e + Math.sin(a) * e]); } p.push([0.14, t / 2]); return k.lathe(p, 72); };
  const g = k.sub(0, 1, 0, 0, 0, o.tilt || 0), d = o.shorten || 0; // shorten: pulls both sides in
  k.add(k.cyl(0.12, 3.2 - 2 * d), k.metal(C.steel, 0.22), 0, 0, 0, 0, 0, PI / 2, g);                    // bar
  for (const s of [-1, 1]) {
    k.add(k.cyl(0.3, 0.2), o.collar ? k.metal(o.collar, 0.22) : k.mat(hub, 0.28), s * (0.72 - d), 0, 0, 0, 0, PI / 2, g);                    // collar hub
    k.add(disc(1.0, 0.38, 0.12), k.mat(plate, 0.3), s * (1.0 - d), 0, 0, 0, 0, PI / 2, g);              // big plate
    k.add(disc(0.86, 0.32, 0.11), k.mat(plate, 0.3), s * (1.37 - d), 0, 0, 0, 0, PI / 2, g);            // outer plate
    if (o.ring) k.add(k.torus(0.92, 0.035), k.mat(o.ring, 0.28), s * (1.2 - d), 0, 0, 0, PI / 2, 0, g);   // accent ring on the big plate face
    k.add(k.torus(0.62, 0.025), k.mat(groove, 0.4), s * (1.535 - d), 0, 0, 0, PI / 2, 0, g);            // face groove
    k.add(k.cyl(0.26, 0.08), k.mat(hub, 0.28), s * (1.56 - d), 0, 0, 0, 0, PI / 2, g);                  // outer hub
    k.add(k.cyl(0.15, 0.16), k.metal(C.steel, 0.22), s * (1.64 - d), 0, 0, 0, 0, PI / 2, g);            // bar end
  }
}
function battery(k, bars) {
  const { C } = k;
  k.add(k.box(1.3, 2.3, 0.9, 0.28), k.mat(0x2A2F38, 0.32), 0, 1.15, 0);            // body shell
  k.add(k.box(0.56, 0.28, 0.5, 0.1), k.metal(C.steel), 0, 2.38, 0);              // cap
  k.add(k.box(1.02, 1.98, 0.08, 0.06), k.mat(0x15181E, 0.5), 0, 1.15, 0.44);    // dark window
  const col = bars === 1 ? C.red : C.lime;
  for (let i = 0; i < 4; i++) {
    const lit = i < bars; k.add(k.box(0.82, 0.36, 0.12, 0.06), k.mat(lit ? col : 0x262B33, lit ? 0.3 : 0.5, lit ? { emissive: col, emissiveIntensity: 0.12 } : {}), 0, 0.42 + i * 0.47, 0.5);
  }
  if (bars >= 4) { const b = k.add(bolt(k, 0.62, 0.08), k.mat(C.white, 0.25), 0, 1.15, 0.62); }
}

// ---------- the set ----------
export const GROUPS = [
  ['Currencies and stats', ['iron', 'coins', 'xp', 'streak']],
  ['Bottom nav', ['home-dumbbell-blue', 'plan-calendar', 'checkin-cross', 'nav-gym-bench', 'nav-activity-target', 'home-dumbbell', 'home-dumbbell-lime', 'nav-home', 'nav-plan', 'nav-checkin', 'nav-gym', 'nav-activity']],
  ['Rewards', ['chest', 'trophy', 'target']],
  ['Gym build pieces', ['gym-squat-rack', 'gym-bench', 'gym-dumbbell-rack', 'gym-cable-machine', 'gym-pullup-station']],
  ['Misc', ['bandaid', 'lightning', 'calendar']],
  ['Check-in: energy', ['battery-low', 'battery-okay', 'battery-high']],
  ['Check-in: mood', ['mood-awful', 'mood-low', 'mood-okay', 'mood-good', 'mood-great']],
];

// Polygon with every corner filleted (convex and concave alike), as a THREE.Shape.
function roundPoly(k, pts, r, rIn = r) {
  const V = (p) => new k.THREE.Vector2(...p), s = new k.THREE.Shape(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = V(pts[i]), a = V(pts[(i + n - 1) % n]), b = V(pts[(i + 1) % n]);
    const turn = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x), rr = turn < 0 ? r : rIn; // points go clockwise: a right turn is an outer corner
    const p0 = p.clone().add(a.clone().sub(p).setLength(rr)), p1 = p.clone().add(b.clone().sub(p).setLength(rr));
    if (i === 0) s.moveTo(p0.x, p0.y); else s.lineTo(p0.x, p0.y);
    s.quadraticCurveTo(p.x, p.y, p1.x, p1.y);
  }
  s.closePath(); return s;
}

const MOODS = { awful: [0xFF6B5E, [15, 34, 24, 26, 33, 34]], low: [0xFF9A4D, [16, 33, 24, 29, 32, 33]], okay: [0xFFD23F, [16, 32, 24, 32, 32, 32]], good: [0x9BE15D, [16, 30, 24, 36, 32, 30]], great: [0xC8FF00, [14, 29, 24, 40, 34, 29]] };

export const ICONS = {
  // ---- currencies / stats ----
  iron: { title: 'Iron (ingots)', turn: -0.2, build(k) {
    const { C } = k; const ingot = () => k.extrude([[-0.8, 0], [0.8, 0], [0.56, 0.62], [-0.56, 0.62]], 2.0, 0.09);
    k.add(ingot(), k.metal(C.iron, 0.3), -0.92, 0.4, 0);
    k.add(ingot(), k.metal(C.iron, 0.3), 0.92, 0.4, 0);
    k.add(ingot(), k.metal(C.iron, 0.3), 0, 1.22, 0, 0, PI / 2, 0);
    k.add(k.box(0.5, 0.06, 0.5, 0.03), k.mat(C.lime, 0.3), 0, 1.6, 0);   // lime stamp
  } },
  coins: { title: 'Coins', turn: 0.2, build(k) {
    const { C } = k; const gold = k.mat(C.gold, 0.28, { metalness: 0.45 }), goldD = k.mat(C.goldD, 0.3, { metalness: 0.45 });
    const coin = (x, y, z, rx = 0, ry = 0, rz = 0) => {
      const g = k.sub(x, y, z, rx, ry, rz);
      k.add(k.cyl(0.9, 0.24, 64), gold, 0, 0, 0, 0, 0, 0, g); k.add(k.torus(0.84, 0.07), goldD, 0, 0.12, 0, PI / 2, 0, 0, g);
      const s = k.add(star(k, 0.42, 0.48), goldD, 0, 0.13, 0, -PI / 2, 0, 0, g); s.scale.set(1, 1, 0.25); return g;
    };
    coin(0, 0.12, 0); coin(0.06, 0.38, -0.04, 0, 0.4); coin(-0.04, 0.64, 0.03, 0, 0.9);
    coin(1.25, 0.95, 0.5, PI / 2 - 0.25, 0.55, 0);                        // one standing, leaning on the stack
  } },
  xp: { title: 'XP star', turn: FACE - 0.3, build(k) {
    const { C } = k; k.add(star(k, 1.25, 0.5), k.mat(C.lime, 0.28), 0, 1.2, 0, 0, 0, 0);
    k.add(star(k, 0.5, 0.5), k.mat(0xE9FF80, 0.25), 0, 1.22, 0.3).scale.set(1, 1, 0.3);
  } },
  streak: { title: 'Streak flame', turn: FACE - 0.3, build(k) {
    const { C, THREE } = k; const flame = (s) => {
      const p = new THREE.Shape(); const m = (x, y) => [x * s, y * s];
      p.moveTo(...m(0, -1)); p.bezierCurveTo(...m(0.85, -1), ...m(1.0, -0.2), ...m(0.6, 0.35));
      p.bezierCurveTo(...m(0.42, 0.62), ...m(0.38, 0.9), ...m(0.15, 1.3)); p.bezierCurveTo(...m(0.02, 0.92), ...m(-0.15, 0.78), ...m(-0.32, 0.55));
      p.bezierCurveTo(...m(-0.38, 0.72), ...m(-0.42, 0.8), ...m(-0.55, 0.92)); p.bezierCurveTo(...m(-0.95, 0.45), ...m(-0.9, -1), ...m(0, -1));
      return k.shape(p, 0.4 * s, 0.14 * s);
    };
    k.add(flame(1.1), k.mat(C.flame, 0.3), 0, 1.25, 0);
    k.add(flame(0.6), k.mat(C.gold, 0.28, { emissive: C.gold, emissiveIntensity: 0.15 }), 0.02, 0.92, 0.3);
  } },

  // ---- bottom nav ----
  'home-dumbbell': { title: 'Home dumbbell (navy + lime)', turn: PI / 2 + 0.1, build(k) { bigDumbbell(k, k.C.navy, k.C.lime, k.C.navyD); } },
  'plan-calendar': { title: 'Plan calendar (orange, reference)', turn: FACE + 0.12, build(k) {
    const { C } = k;
    k.add(k.box(2.0, 2.0, 0.5, 0.2), k.mat(C.navy, 0.32), 0, 1.0, 0);                       // body
    k.add(k.box(2.12, 0.6, 0.6, 0.2), k.mat(C.orange, 0.3), 0, 1.92, 0);                    // orange header
    for (const x of [-0.5, 0.5]) k.add(k.box(0.2, 0.5, 0.22, 0.09), k.mat(C.white, 0.3), x, 2.3, 0);  // ring tabs
    k.add(k.box(1.62, 1.22, 0.12, 0.08), k.mat(C.white, 0.35), 0, 0.92, 0.24);             // page
    k.add(k.extrude([[-0.52, 0.06], [-0.2, -0.3], [0.56, 0.42], [0.45, 0.53], [-0.2, -0.12], [-0.41, 0.17]], 0.1, 0.05), k.mat(0x2FB45A, 0.26), 0.04, 1.02, 0.34);  // check
    const g = k.sub(-0.35, 0.3, 0.78, 0, 0, 0.35);                                           // small dumbbell, rising right
    k.add(k.cyl(0.06, 1.1), k.metal(C.steel, 0.22), 0, 0, 0, 0, 0, PI / 2, g);
    for (const s of [-1, 1]) {
      k.add(k.cyl(0.3, 0.14), k.mat(C.orange, 0.3), s * 0.3, 0, 0, 0, 0, PI / 2, g);
      k.add(k.cyl(0.24, 0.12), k.mat(C.orange, 0.3), s * 0.43, 0, 0, 0, 0, PI / 2, g);
      k.add(k.cyl(0.09, 0.08), k.metal(C.steel, 0.22), s * 0.53, 0, 0, 0, 0, PI / 2, g);
    }
  } },
  'checkin-cross': { title: 'Check-in cross (reference)', turn: FACE, crease: 181, /* smooth bevels: hull outline only */ build(k) {
    const { C } = k; const g = k.sub(0, 1.4, 0, -15 * PI / 180, 0, 0);                   // coin faces the camera square on
    k.add(k.torus(1.26, 0.16), k.mat(0x14171D, 0.35), 0, 0, 0, 0, 0, 0, g);                // dark outer rim
    k.add(k.cyl(1.24, 0.44, 72), k.mat(0x9BD000, 0.3), 0, 0, 0, PI / 2, 0, 0, g);          // body
    k.add(k.torus(1.05, 0.12), k.mat(C.lime, 0.26), 0, 0, 0.2, 0, 0, 0, g);                // raised lime ring
    k.add(k.cyl(0.98, 0.46, 72), k.mat(0x86B800, 0.34), 0, 0, 0, PI / 2, 0, 0, g);         // darker recessed face
    // The PWA plus (assets-src/icons3d.py plus()): two crossed rounded boxes 2.1 x 0.75 x 0.55, corners 0.16,
    // a darker #5E9A00 copy behind and below as the thick edge, glossy plastic that glows a little, navy hull outline.
    const s = 0.72, plusArms = (col, y, z) => { const m = k.mat(col, 0.38, { clearcoat: 0.3, emissiveIntensity: 0.3 });
      k.add(k.box(0.75 * s, 2.1 * s, 0.55 * s, 0.16 * s), m, 0, y, z, 0, 0, 0, g); k.add(k.box(2.1 * s, 0.75 * s, 0.55 * s, 0.16 * s), m, 0, y, z, 0, 0, 0, g); };
    plusArms(0x5E9A00, -0.12 * s, 0.42 - 0.18 * s);                                          // dark edge peeking out below
    plusArms(C.lime, 0, 0.42);                                                                  // lime face
  } },
  // Gym nav: the bench-press.html rack + bench, purple swapped for the Home dumbbell's royal blue.
  'nav-gym-bench': { title: 'Gym (bench press, blue + lime)', turn: 1.87, build(k) {
    const { C } = k; const B = k.mat(k.C.blue, 0.3), BD = k.mat(k.C.blueD, 0.3), L = k.mat(C.lime, 0.3), LD = k.mat(C.limeD, 0.3),
      N = k.mat(C.navy, 0.45), S = k.metal(C.steel, 0.22), O = k.mat(C.orange, 0.3);
    for (const z of [-0.95, 0.95]) {
      k.add(k.box(0.22, 2.3, 0.22, 0.09), B, -0.35, 1.25, z, 0, 0, -0.16);
      k.add(k.box(0.22, 2.3, 0.22, 0.09), B, 0.35, 1.25, z, 0, 0, 0.16);
      k.add(k.box(0.5, 0.16, 0.16), B, 0, 1.0, z);
      k.add(k.box(0.34, 0.14, 0.3, 0.06), L, -0.55, 0.07, z);
      k.add(k.box(0.34, 0.14, 0.3, 0.06), L, 0.55, 0.07, z);
      k.add(k.box(0.12, 0.1, 0.18, 0.03), O, -0.08, 1.92, z * 0.93);
    }
    k.add(k.box(0.22, 0.22, 2.06, 0.09), BD, 0, 2.36, 0);
    const bx = -0.08, by = 2.02;
    k.add(k.cyl(0.06, 3.0), S, bx, by, 0, PI / 2);
    for (const s of [-1, 1]) {
      k.add(k.cyl(0.07, 0.06), O, bx, by, s * 1.12, PI / 2);
      k.add(k.cyl(0.36, 0.1), BD, bx, by, s * 1.2, PI / 2);
      k.add(k.cyl(0.5, 0.2), L, bx, by, s * 1.33, PI / 2);
      k.add(k.cyl(0.18, 0.21), LD, bx, by, s * 1.33, PI / 2);
    }
    k.add(k.box(1.7, 0.26, 0.7, 0.11), N, 0.25, 0.86, 0);
    for (const x of [-0.35, 0.85]) { k.add(k.box(0.16, 0.62, 0.16, 0.06), B, x, 0.45, 0); k.add(k.box(0.16, 0.1, 0.6, 0.04), L, x, 0.07, 0); }
  } },
  'nav-activity-target': { title: 'Activity (target + dart, reference)', turn: FACE - 0.12, crease: 181, /* ring steps carry their own hull lines */ build(k) {
    const { C, THREE } = k; const g = k.sub(0, 1.3, 0, -0.25, 0, 0);                        // standing target facing +z
    k.add(k.cyl(1.22, 0.24, 72), k.mat(C.gold, 0.3), 0, 0, -0.1, PI / 2, 0, 0, g);          // gold back rim
    const rings = [[1.16, C.red], [0.93, C.white], [0.7, C.red], [0.47, C.white], [0.24, C.red]];
    rings.forEach(([r, col], i) => k.add(k.cyl(r, 0.24 + i * 0.07, 72), k.mat(col, 0.3), 0, 0, 0.02 + i * 0.035, PI / 2, 0, 0, g)); // each ring steps 0.07 forward so its stroke reads cleanly
    // dart stuck in the bullseye, flying in from the upper right
    const dir = new THREE.Vector3(-0.78, 0.5, 0.36).normalize(), tip = new THREE.Vector3(0, 0, 0.2), up = new THREE.Vector3(0, 1, 0);
    const along = (geo, m, a, b) => { const mesh = k.add(geo, m, 0, 0, 0, 0, 0, 0, g); mesh.quaternion.setFromUnitVectors(up, dir); mesh.position.copy(tip).addScaledVector(dir, (a + b) / 2); return mesh; };
    along(k.cyl(0.035, 0.3, 24, 0.01), k.metal(C.steel, 0.2), 0, 0.3);                        // needle
    along(k.cyl(0.1, 0.5, 32, 0.07), k.mat(k.C.blue, 0.28), 0.28, 0.78);                       // barrel
    along(k.cyl(0.04, 0.45), k.mat(k.C.blue, 0.28), 0.78, 1.23);                               // shaft
    for (const r of [0, PI / 2]) { const f = along(k.box(0.36, 0.42, 0.04, 0.02), k.mat(k.C.blueD, 0.3), 1.0, 1.4); f.rotateY(r + PI / 4); }  // fletching
  } },
  'home-dumbbell-blue': { title: 'Home dumbbell (blue, reference)', turn: FACE + 0.45, build(k) { bigDumbbell(k, k.C.blue, k.C.orange, k.C.blueD, { collar: k.C.steel, ring: k.C.lime, tilt: 0.2, shorten: 0.28 }); } },
  'home-dumbbell-lime': { title: 'Home dumbbell (lime + navy)', turn: PI / 2 + 0.1, build(k) { bigDumbbell(k, k.C.lime, k.C.navy, k.C.limeD); } },
  'nav-home': { title: 'Home', turn: 0.15, build(k) {
    const { C } = k;
    k.add(k.box(1.8, 1.2, 1.5, 0.12), k.mat(C.white, 0.35), 0, 0.6, 0);
    for (const s of [-1, 1]) k.add(k.box(1.32, 0.18, 1.8, 0.08), k.mat(C.lime, 0.3), s * 0.5, 1.53, 0, 0, 0, -s * 0.66);
    k.add(k.box(0.36, 0.55, 0.36, 0.06), k.mat(C.steel), 0.55, 1.75, -0.35);
    k.add(k.box(0.42, 0.7, 0.08, 0.06), k.mat(C.navy, 0.4), -0.35, 0.36, 0.76);
    k.add(k.sphere(0.04), k.metal(C.gold), -0.22, 0.36, 0.82);
    k.add(k.box(0.42, 0.38, 0.06, 0.05), k.mat(C.blue, 0.2), 0.45, 0.72, 0.76);
  } },
  'nav-plan': { title: 'Plan (clipboard)', turn: FACE - 0.4, build(k) {
    const { C } = k;
    k.add(k.box(1.7, 2.2, 0.16, 0.14), k.mat(C.navy, 0.4), 0, 1.1, 0);
    k.add(k.box(1.4, 1.8, 0.05, 0.03), k.mat(C.white, 0.4), 0, 1.0, 0.1);
    k.add(k.box(0.7, 0.26, 0.2, 0.08), k.metal(C.steel), 0, 2.13, 0.08);
    for (let i = 0; i < 3; i++) {
      const y = 1.5 - i * 0.48;
      k.add(k.tube([[-0.5, y, 0.15], [-0.4, y - 0.1, 0.15], [-0.22, y + 0.12, 0.15]], 0.045), k.mat(i < 2 ? C.lime : C.steelD, 0.3));
      k.add(k.box(0.62, 0.09, 0.04, 0.03), k.mat(C.steelD, 0.4), 0.22, y, 0.14);
    }
  } },
  'nav-checkin': { title: 'Check-in (kettlebell)', zoom: 1.1, build(k) {
    const { C } = k;
    k.add(k.lathe([[0, 0], [0.5, 0], [0.78, 0.15], [0.95, 0.55], [0.95, 0.9], [0.78, 1.3], [0.45, 1.52], [0, 1.58]]), k.mat(C.lime, 0.3), 0, 0, 0);
    const h = k.add(k.torus(0.5, 0.13, PI), k.mat(C.navy, 0.35), 0, 1.55, 0); h.scale.set(1, 1.15, 1);
    for (const s of [-1, 1]) k.add(k.cyl(0.13, 0.25), k.mat(C.navy, 0.35), s * 0.5, 1.48, 0);
  } },
  'nav-gym': { title: 'Gym (power rack)', turn: -0.35, build(k) {
    const { C } = k; const navy = k.mat(C.navy, 0.38);
    for (const x of [-0.8, 0.8]) for (const z of [-0.6, 0.6]) { k.add(k.box(0.18, 2.4, 0.18, 0.07), navy, x, 1.2, z); k.add(k.box(0.34, 0.12, 0.34, 0.05), k.mat(C.lime), x, 0.06, z); }
    for (const z of [-0.6, 0.6]) k.add(k.box(1.78, 0.16, 0.16, 0.06), navy, 0, 2.36, z);
    for (const x of [-0.8, 0.8]) k.add(k.box(0.16, 0.16, 1.38, 0.06), navy, x, 2.36, 0);
    const bar = plateBar(k, 2.7, 1, 1.5); bar.rotation.y = PI / 2; bar.position.z = 0.6;
  } },
  'nav-activity': { title: 'Activity (pulse)', turn: FACE - 0.4, build(k) {
    const { C } = k;
    k.add(k.box(2.2, 1.7, 0.3, 0.32), k.mat(C.navy, 0.38), 0, 0.85, 0);
    const z = 0.2; const pts = [[-0.85, 0.85, z], [-0.4, 0.85, z], [-0.25, 1.15, z], [-0.08, 0.4, z], [0.12, 1.4, z], [0.3, 0.7, z], [0.42, 0.85, z], [0.85, 0.85, z]];
    k.add(k.tube(pts, 0.085), k.mat(C.lime, 0.28, { emissive: C.lime, emissiveIntensity: 0.1 }));
  } },

  // ---- rewards ----
  chest: { title: 'Chest', turn: 0.1, build(k) {
    const { C, THREE } = k; const wood = k.mat(C.wood, 0.45), gold = k.mat(C.gold, 0.28, { metalness: 0.5 });
    k.add(k.box(2.0, 1.05, 1.3, 0.1), wood, 0, 0.53, 0);
    k.add(new THREE.CylinderGeometry(0.65, 0.65, 2.0, 48, 1, false, 0, PI), k.mat(C.woodD, 0.45), 0, 1.05, 0, 0, 0, PI / 2);
    for (const x of [-0.7, 0.7]) {
      k.add(k.box(0.16, 1.08, 1.36, 0.04), gold, x, 0.53, 0);
      k.add(new THREE.CylinderGeometry(0.68, 0.68, 0.16, 48, 1, false, 0, PI), gold, x, 1.05, 0, 0, 0, PI / 2);
    }
    k.add(k.box(0.42, 0.5, 0.12, 0.06), gold, 0, 0.92, 0.66);
    k.add(new THREE.OctahedronGeometry(0.13), k.mat(C.lime, 0.2), 0, 0.92, 0.75);
  } },
  trophy: { title: 'Trophy', turn: FACE - 0.2, build(k) {
    const { C } = k; const gold = k.mat(C.gold, 0.25, { metalness: 0.55 });
    k.add(k.box(1.3, 0.36, 1.0, 0.1), k.mat(C.navy, 0.4), 0, 0.18, 0);
    k.add(k.box(0.6, 0.16, 0.04, 0.03), k.mat(C.lime, 0.3), 0, 0.2, 0.51);
    k.add(k.lathe([[0, 0.36], [0.45, 0.36], [0.45, 0.48], [0.14, 0.56], [0.12, 0.95], [0.3, 1.05]]), gold);
    k.add(k.lathe([[0, 1.0], [0.3, 1.02], [0.62, 1.3], [0.8, 1.8], [0.82, 2.2], [0.72, 2.2], [0.7, 1.82], [0, 1.8]]), gold);
    for (const s of [-1, 1]) { const h = k.add(k.torus(0.3, 0.07, PI), gold, s * 0.82, 1.82, 0, 0, 0, -s * PI / 2); }
  } },
  target: { title: 'Target / goal', zoom: 1.1, turn: FACE - 0.45, build(k) {
    const { C } = k; const rings = [[1.2, C.navy], [0.95, C.white], [0.7, C.lime], [0.45, C.white], [0.22, C.red]];
    rings.forEach(([r, c], i) => k.add(k.cyl(r, 0.24, 64), k.mat(c, 0.3), 0, 1.25, i * 0.06, PI / 2, 0, 0));
    k.add(k.box(0.2, 1.3, 0.2, 0.07), k.mat(C.navyD, 0.4), 0, 0.6, -0.55, -0.45, 0, 0);
    const a = k.sub(0.1, 1.35, 0.6, -0.5, 0.5, 0);
    k.add(k.cyl(0.045, 1.5), k.metal(C.steel), 0, 0, 0.6, PI / 2, 0, 0, a);
    for (const r of [0, PI / 2]) k.add(k.box(0.28, 0.02, 0.32, 0.01), k.mat(C.lime, 0.3), 0, 0, 1.25, 0, 0, r, a);
  } },

  // ---- gym build pieces (match the Build list) ----
  'gym-squat-rack': { title: 'Squat rack', turn: -0.3, build(k) {
    const { C } = k; const navy = k.mat(C.navy, 0.38);
    for (const z of [-0.95, 0.95]) {
      k.add(k.box(0.2, 2.3, 0.2, 0.08), navy, 0, 1.15, z);
      k.add(k.box(1.1, 0.14, 0.3, 0.06), k.mat(C.lime), 0, 0.07, z);
      k.add(k.box(0.28, 0.1, 0.16, 0.03), k.mat(C.orange), 0.16, 1.62, z);
    }
    const bar = plateBar(k, 3.0, 1, 1.72); bar.position.x = 0.16;
  } },
  'gym-bench': { title: 'Bench', turn: -0.55, build(k) {
    const { C } = k;
    k.add(k.box(2.2, 0.3, 0.78, 0.13), k.mat(C.navy, 0.45), 0, 0.9, 0);
    k.add(k.box(2.0, 0.08, 0.5, 0.04), k.mat(C.navyD, 0.5), 0, 0.72, 0);
    for (const x of [-0.75, 0.75]) { k.add(k.box(0.14, 0.66, 0.14, 0.05), k.metal(C.steel), x, 0.4, 0); k.add(k.box(0.18, 0.1, 0.72, 0.04), k.mat(C.lime), x, 0.05, 0); }
  } },
  'gym-dumbbell-rack': { title: 'Dumbbell rack', turn: -0.2, build(k) {
    const { C } = k; const navy = k.mat(C.navy, 0.38);
    for (const x of [-1.1, 1.1]) { k.add(k.box(0.16, 1.5, 0.9, 0.07), navy, x, 0.75, 0); }
    k.add(k.box(2.36, 0.12, 0.5, 0.05), navy, 0, 0.62, 0.12, -0.25, 0, 0);
    k.add(k.box(2.36, 0.12, 0.5, 0.05), navy, 0, 1.18, -0.15, -0.25, 0, 0);
    const heads = [C.lime, C.navyD, C.lime];
    [-0.65, 0, 0.65].forEach((x, i) => { dumbbell(k, x, 0.86, 0.1, heads[i], undefined, 0.5, 0.17).rotation.set(0, PI / 2, 0); dumbbell(k, x, 1.42, -0.17, heads[(i + 1) % 3], undefined, 0.5, 0.15).rotation.set(0, PI / 2, 0); });
  } },
  'gym-cable-machine': { title: 'Cable machine', turn: -0.4, build(k) {
    const { C } = k; const navy = k.mat(C.navy, 0.38);
    for (const x of [-0.75, 0.75]) { k.add(k.box(0.2, 2.8, 0.2, 0.08), navy, x, 1.4, 0); k.add(k.box(0.3, 0.12, 1.0, 0.05), k.mat(C.lime), x, 0.06, 0); }
    k.add(k.box(1.7, 0.2, 0.24, 0.08), navy, 0, 2.8, 0);
    for (let i = 0; i < 8; i++) k.add(k.box(0.9, 0.13, 0.4, 0.04), k.metal(i === 7 ? C.lime : C.steel, 0.3), 0, 0.25 + i * 0.15, 0);
    k.add(k.cyl(0.04, 1.2), k.metal(C.steelD), 0, 1.9, 0);
    for (const x of [-0.4, 0.4]) k.add(k.cyl(0.17, 0.1), k.metal(C.steel), x, 2.62, 0.14, PI / 2, 0, 0);
    k.add(k.tube([[-0.4, 2.62, 0.3], [-0.5, 2.2, 0.5], [-0.55, 1.6, 0.75]], 0.025), k.mat(0x15181E, 0.5));
    k.add(k.box(0.5, 0.1, 0.1, 0.05), k.mat(C.lime, 0.3), -0.55, 1.55, 0.78);
  } },
  'gym-pullup-station': { title: 'Pull-up station', turn: -0.4, build(k) {
    const { C } = k; const navy = k.mat(C.navy, 0.38);
    for (const x of [-0.85, 0.85]) { k.add(k.box(0.2, 3.0, 0.2, 0.08), navy, x, 1.5, 0); k.add(k.box(0.3, 0.12, 1.3, 0.05), k.mat(C.lime), x, 0.06, 0); }
    k.add(k.cyl(0.07, 2.2), k.metal(C.steel), 0, 2.85, 0.15, 0, 0, PI / 2);
    for (const x of [-0.95, 0.95]) k.add(k.box(0.12, 0.12, 0.5, 0.05), k.mat(C.lime), x, 1.5, 0.3);
    k.add(k.box(1.5, 0.5, 0.2, 0.12), k.mat(C.navyD, 0.45), 0, 1.9, -0.05); // back pad between the posts
  } },

  // ---- misc ----
  bandaid: { title: 'Bandaid', turn: FACE - 0.35, build(k) {
    const { C, THREE } = k; const s = new THREE.Shape(), w = 1.25, r = 0.42;
    s.moveTo(-w, -r); s.lineTo(w, -r); s.absarc(w, 0, r, -PI / 2, PI / 2, false); s.lineTo(-w, r); s.absarc(-w, 0, r, PI / 2, PI * 1.5, false);
    const g = k.sub(0, 1.25, 0, 0, 0, 0.6);
    k.add(k.shape(s, 0.14, 0.08), k.mat(0xF2B98C, 0.4), 0, 0, 0, 0, 0, 0, g);
    k.add(k.box(0.9, 0.62, 0.1, 0.12), k.mat(0xFFE3CC, 0.45), 0, 0, 0.13, 0, 0, 0, g);
    for (const x of [-1.35, -1.0, 1.0, 1.35]) for (const y of [-0.14, 0.14]) k.add(k.sphere(0.04), k.mat(0xC98A5E, 0.5), x, y, 0.13, 0, 0, 0, g);
  } },
  lightning: { title: 'Lightning', turn: FACE - 0.35, build(k) { k.add(bolt(k, 1.2, 0.36), k.mat(k.C.lime, 0.28), 0, 1.3, 0); } },
  calendar: { title: 'Calendar', turn: FACE - 0.4, build(k) {
    const { C } = k;
    k.add(k.box(2.0, 2.0, 0.3, 0.22), k.mat(C.white, 0.4), 0, 1.0, 0);
    k.add(k.box(2.0, 0.55, 0.32, 0.2), k.mat(C.lime, 0.3), 0, 1.8, 0.01);
    for (const x of [-0.5, 0.5]) k.add(k.torus(0.13, 0.05), k.metal(C.steel), x, 2.1, 0.0, 0, PI / 2, 0);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const on = r === 1 && c === 2; k.add(k.box(0.28, 0.24, 0.06, 0.05), k.mat(on ? C.lime : C.navy, 0.35), -0.6 + c * 0.4, 1.3 - r * 0.36, 0.16);
    }
  } },

  // ---- check-in: energy battery and mood faces (same look as the in-app set) ----
  'battery-low': { title: 'Energy: low', turn: FACE - 0.4, build: k => battery(k, 1) },
  'battery-okay': { title: 'Energy: okay', turn: FACE - 0.4, build: k => battery(k, 2) },
  'battery-high': { title: 'Energy: high', turn: FACE - 0.4, build: k => battery(k, 4) },
  ...Object.fromEntries(Object.entries(MOODS).map(([id, [col, mouth]]) => ['mood-' + id, { title: 'Mood: ' + id, turn: FACE, zoom: 1.3, build: k => glossFace(k, col, mouth) }])),
};
