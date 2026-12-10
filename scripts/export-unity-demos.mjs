// M4: precompute the 3D demo poses for Unity (the rig/IK stays in JS, tested there). Run: node scripts/export-unity-demos.mjs
// Per pattern: 21 frames from start (t=0) to end (t=1) of frame3d (3D, Y up, metres, Z toward the camera = Kara's right side).
import { writeFileSync } from 'node:fs';
import { DEMO, PATTERNS } from '../src/data/demos.js';
import { frame3d, to3, highlights } from '../src/engine/rig3d.js';
import { EXERCISES } from '../src/data/exercises.js';
import { FLEX_POSES } from '../src/data/flex.js';

const N = 20, r = (v) => Math.round(v * 1000) / 1000, v3 = (p) => p.map(r);
const JOINTS = ['hand', 'hand2', 'foot', 'foot2', 'shoulder', 'hip', 'head'];
// Flex poses (M8) reuse the same player, as patterns named flex_<id>.
const all = [...Object.entries(PATTERNS), ...FLEX_POSES.map((f) => ['flex_' + f.id, f.pose])];
const patterns = all.map(([key, d]) => ({
  key, grip: d.grip ?? 0.2, stance: d.stance ?? 0.12,
  props: JSON.stringify(d.props || []), // free-form, parsed in C# with Newtonsoft
  frames: Array.from({ length: N + 1 }, (_, i) => {
    const f = frame3d(d, i / N);
    return { segs: f.segs.map((s) => ({ a: v3(s.a), b: v3(s.b) })), head: v3(f.head), joints: JOINTS.map((j) => ({ name: j, p: v3(to3(f.joints[j])) })) };
  }),
}));
const map = EXERCISES.filter((e) => DEMO[e.id] && PATTERNS[DEMO[e.id]]).map((e) => ({ id: e.id, pattern: DEMO[e.id], hl: Object.entries(highlights(e)).map(([part, kind]) => ({ part, kind })) }));
writeFileSync('game/Assets/Resources/Data/demos.json', JSON.stringify({ patterns, exercises: map }));
console.log(patterns.length, 'patterns,', map.length, 'exercises');
