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
  stage: [10, 9, 2, 2], tower: [10, 1, 1, 1],
};

export function layout(town) {
  return town.list.map((b) => {
    const [x, z, w, d] = SLOTS[b.id];
    return { ...b, x: BASE_START + x, z: BASE_START + z, w, d };
  });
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
