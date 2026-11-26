// Game mode G1: where things sit on the isometric grid. A small Clash of Clans-style first base:
// a 12 × 12 buildable area in the middle of a bigger locked map with trees and rocks (game-mode-plan.md §6).
export const MAP = 32;   // full map, tiles per side (max base size later)
export const BASE = 12;  // starting buildable area; grows 4 tiles per side per Gym HQ level (build.js baseSize)
export const BASE_START = (MAP - BASE) / 2; // 10: first tile of the starting base
export const baseStart = (size) => (MAP - size) / 2; // the base grows around the middle

// Fixed spots for the F14 buildings, in the starting 12 × 12 (G4 lets players move them). [x, z, w, d] in tiles, inside the base.
const SLOTS = {
  hut: [1, 1, 2, 2], garden: [4, 1, 3, 2], well: [8, 1, 1, 1], court: [1, 8, 4, 3],
  shop: [6, 4, 2, 2], gym: [1, 4, 3, 3], park: [9, 4, 2, 3], school: [6, 8, 3, 2],
  stage: [10, 9, 2, 2], tower: [10, 1, 1, 1], trophy: [8, 2, 2, 2],
};

// Sandy paths: row 7 and column 5 (from row 3) of the starting base, in inner coordinates (0..11).
export const isPath = (ix, iz) => (iz === 7 && ix >= 0 && ix < 12) || (ix === 5 && iz >= 3 && iz < 12);
export const SLOT = SLOTS;

// place = the player's own spots { id: [x, z] } (inner coordinates), from G4 "edit town".
export function layout(town, place = {}) {
  return town.list.map((b) => {
    const [x0, z0, w, d] = SLOTS[b.id];
    const [x, z] = place[b.id] || [x0, z0];
    return { ...b, x: BASE_START + x, z: BASE_START + z, w, d };
  });
}

// Can a w x d footprint go at inner (x, z)? Inside the base, off the paths, not on a building or decoration.
export function canPlace({ town, place = {}, decor = [], size = BASE }, w, d, x, z, ignore = null) {
  const lo = (MAP - size) / 2 - BASE_START, hi = lo + size;
  if (x < lo || z < lo || x + w > hi || z + d > hi) return 'Outside your base. Upgrade the Gym HQ for more room.';
  const taken = new Set();
  for (const b of layout(town, place)) if (b.id !== ignore) for (let i = 0; i < b.w; i++) for (let k = 0; k < b.d; k++) taken.add(`${b.x - BASE_START + i},${b.z - BASE_START + k}`);
  decor.forEach((o, n) => { if (n !== ignore) taken.add(`${o.x},${o.z}`); });
  for (let i = 0; i < w; i++) for (let k = 0; k < d; k++) {
    if (isPath(x + i, z + k)) return 'Keep the paths clear.';
    if (taken.has(`${x + i},${z + k}`)) return 'Something is already there.';
  }
  return null;
}

// Where the player avatar and Kara stand: in front of the town gym (or the hut before it's built).
export function standSpot(placed) {
  const anchor = placed.find((b) => b.id === 'gym' && b.open) || placed.find((b) => b.id === 'hut');
  return { x: anchor.x + anchor.w / 2, z: anchor.z + anchor.d + 0.8 };
}

// Trees and rocks on the locked land around the base. Seeded, so the map looks the same every time.
export function scenery(seed = 7, count = 70, size = BASE) {
  const start = baseStart(size);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out = [];
  while (out.length < count) {
    const x = Math.floor(rnd() * MAP), z = Math.floor(rnd() * MAP);
    const inBase = x >= start - 1 && x < start + size + 1 && z >= start - 1 && z < start + size + 1;
    if (!inBase && !out.some((o) => o.x === x && o.z === z)) out.push({ x, z, kind: rnd() < 0.72 ? 'tree' : 'rock' });
  }
  return out;
}
