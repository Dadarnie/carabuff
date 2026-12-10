// F24: turns the 2D rig (src/engine/rig.js) into 3D body parts. No three.js here, so it stays testable.
// 2D stage: x forward, y down, floor y = 185. 3D: X forward, Y up (floor 0), Z toward the camera.
// The near-side limbs sit at +Z, far-side limbs at −Z, spaced by shoulder, hip, grip and stance width. 1 stage px = 0.01 m.
import { solve, GROUND, L } from './rig.js';

const S = 0.01;
const SHOULDER = 0.17; // half shoulder width (m)
const HIP = 0.1;       // half hip width
export const to3 = (p, z = 0) => [(p[0] - 110) * S, (GROUND - p[1]) * S, z];

// Body parts: [id, from joint, to joint, side (+1 near, -1 far), radius, length (stage px)].
export const PARTS = [
  ['torso', 'hip', 'shoulder', 0, 13, L.torso],
  ['upperArm', 'shoulder', 'elbow', 1, 6, L.upper], ['forearm', 'elbow', 'hand', 1, 5, L.fore],
  ['upperArm2', 'shoulder', 'elbow2', -1, 6, L.upper], ['forearm2', 'elbow2', 'hand2', -1, 5, L.fore],
  ['thigh', 'hip', 'knee', 1, 8, L.thigh], ['shin', 'knee', 'foot', 1, 6.5, L.shin],
  ['thigh2', 'hip', 'knee2', -1, 8, L.thigh], ['shin2', 'knee2', 'foot2', -1, 6.5, L.shin],
];

// How far each joint sits from the middle (Z). grip = half the hand spacing, stance = half the foot spacing,
// set per exercise in demos.js. Elbows and knees sit between their ends, flared out a little.
function zOf(joint, side, demo) {
  const grip = demo.grip ?? 0.2, stance = demo.stance ?? 0.12;
  const z = { shoulder: SHOULDER, hip: HIP, hand: grip, foot: stance, elbow: (SHOULDER + grip) / 2 + 0.03, knee: (HIP + stance) / 2 + 0.02 };
  return side * z[joint.replace(/2$/, '')];
}

// Segments for one frame: { id, a: [x,y,z], b: [x,y,z], r, len }. The side view (x, y) matches the 2D rig exactly.
export function frame3d(demo, t) {
  const j = solve(demo.a, demo.b, t);
  const z = (joint, side) => zOf(joint, side, demo);
  const out = {};
  if (j.foreshortened) {
    // Arm out to the side: the missing length in the side view becomes sideways (Z) distance.
    for (const [sfx, side] of [['', 1], ['2', -1]]) {
      const up = Math.hypot(j['elbow' + sfx][0] - j.shoulder[0], j['elbow' + sfx][1] - j.shoulder[1]);
      const fo = Math.hypot(j['hand' + sfx][0] - j['elbow' + sfx][0], j['hand' + sfx][1] - j['elbow' + sfx][1]);
      out['elbow' + sfx] = side * (SHOULDER + Math.sqrt(Math.max(0, L.upper ** 2 - up ** 2)) * S);
      out['hand' + sfx] = out['elbow' + sfx] + side * Math.sqrt(Math.max(0, L.fore ** 2 - fo ** 2)) * S;
    }
  }
  const zz = (joint, side) => (out[joint] ?? z(joint, side));
  const segs = PARTS.map(([id, from, to, side, r, len]) => ({
    id,
    a: to3(j[from], side ? zz(from, side) : 0),
    b: to3(j[to], side ? zz(to, side) : 0),
    r: r * S, len: len * S,
  }));
  return { segs, head: to3(j.head, 0), joints: j };
}

// Tap a body part: what it is, and whether this exercise works it.
const PART_MUSCLES = {
  torso: ['chest', 'back', 'core'], upperArm: ['shoulders', 'arms'], forearm: ['arms'],
  thigh: ['legs'], shin: ['legs'], head: [],
};
const PART_NAMES = { torso: 'Chest, back and core', upperArm: 'Shoulders and upper arms', forearm: 'Forearms and grip', thigh: 'Thighs and glutes', shin: 'Calves', head: 'Head' };

export function partInfo(partId, exercise) {
  const base = partId.replace(/2$/, '');
  const worked = [exercise.muscle, ...exercise.secondary].filter((m) => PART_MUSCLES[base]?.includes(m));
  return { name: PART_NAMES[base], worked, text: worked.length ? `${PART_NAMES[base]}: worked here (${worked.join(', ')}).` : `${PART_NAMES[base]}: not the focus of this exercise.` };
}

// Quality by device (F24): low skips shadows and renders at a lower resolution.
export function pickQuality(nav = typeof navigator !== 'undefined' ? navigator : {}, dpr = 1) {
  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || 4;
  if (cores >= 8 && mem >= 6) return { level: 'high', shadows: true, pixelRatio: Math.min(dpr, 2) };
  if (cores >= 4 && mem >= 3) return { level: 'mid', shadows: true, pixelRatio: Math.min(dpr, 1.5) };
  return { level: 'low', shadows: false, pixelRatio: Math.min(dpr, 1.5) }; // 1 looked pixelated on 400+ dpi phones
}

// Highlight what the exercise works, in 2D and 3D: 'main' for the target muscle, 'helper' for secondary ones.
const MUSCLE_PARTS = { legs: ['thigh', 'shin'], chest: ['torso'], back: ['torso'], core: ['torso'], shoulders: ['upperArm'], arms: ['upperArm', 'forearm'] };
export function highlights(exercise) {
  const out = {};
  for (const m of exercise?.secondary || []) for (const p of MUSCLE_PARTS[m] || []) out[p] = 'helper';
  for (const p of MUSCLE_PARTS[exercise?.muscle] || []) out[p] = 'main';
  return out; // keys are base part ids (thigh, not thigh2)
}
