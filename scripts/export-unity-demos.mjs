// Precompute the 2D Kara demo poses for Unity (the rig/IK stays in JS, tested there). Run: node scripts/export-unity-demos.mjs
// 2026-12-11: Unity is 2D like the PWA (owner), so this writes the flat side-view rig of src/engine/rig.js (Demo.jsx Figure),
// not the old 3D frames. Per pattern: 21 frames from start (t=0) to end (t=1), stage 220 x 200, floor at y = 185, y down.
import { writeFileSync } from 'node:fs';
import { DEMO, PATTERNS } from '../src/data/demos.js';
import { solve } from '../src/engine/rig.js';
import { highlights } from '../src/engine/rig3d.js';
import { EXERCISES } from '../src/data/exercises.js';
import { FLEX_POSES } from '../src/data/flex.js';

const N = 20, r = (v) => Math.round(v * 10) / 10;
const J = ['hip', 'shoulder', 'head', 'elbow', 'hand', 'elbow2', 'hand2', 'knee', 'foot', 'knee2', 'foot2'];
// Flex poses (M8) reuse the same player, as patterns named flex_<id>.
const all = [...Object.entries(PATTERNS), ...FLEX_POSES.map((f) => ['flex_' + f.id, f.pose])];
const patterns = all.map(([key, d]) => ({
  key,
  props: JSON.stringify(d.props || []), // free-form, parsed in C# with Newtonsoft
  frames: Array.from({ length: N + 1 }, (_, i) => { const j = solve(d.a, d.b, i / N); return J.flatMap((k) => j[k].map(r)); }),
}));
const map = EXERCISES.filter((e) => DEMO[e.id] && PATTERNS[DEMO[e.id]]).map((e) => ({ id: e.id, pattern: DEMO[e.id], hl: Object.entries(highlights(e)).map(([part, kind]) => ({ part, kind })) }));
writeFileSync('game/Assets/Resources/Data/demos2d.json', JSON.stringify({ joints: J, patterns, exercises: map }));
console.log(patterns.length, 'patterns,', map.length, 'exercises');
