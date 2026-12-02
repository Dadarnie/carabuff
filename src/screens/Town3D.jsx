// Game mode G1: the 3D isometric town (three.js, approved for the town). Everything is built in code from
// simple shapes in a chunky, bright, Clucky-inspired style (our own art, no model files).
// Drag to pan, pinch or buttons to zoom, tap a building. Renders on demand; the small idle animation
// stops with reduced motion or when the screen is hidden. Cleans up on close.
import { useEffect, useRef } from 'react';
import { pickQuality } from '../engine/rig3d.js';
import { attachKara, flexKara } from './karaModel.js';
import { toonKit } from './toon.js';
import { layout, standSpot, scenery, MAP, baseStart } from '../engine/townLayout.js';

// Bright cartoon village palette (cel-shaded with toon.js): lush grass, sandy dirt paths, warm wood.
const C = {
  grass: 0x7cc44f, grassDark: 0x6bb544, tileA: 0x9fd86a, tileB: 0x95d160, edge: 0xe0bf86, path: 0xe8cd98,
  trunk: 0x8a5a2b, pine: 0x2f8a4a, pine2: 0x3f9d4f, gold: 0xf2c14e,
  cream: 0xfbf1df, red: 0xe0563a, wood: 0xb5833a, woodDark: 0x8a6230, green: 0x0f5c45, lime: 0xa6e07a,
  orange: 0xff8a3d, white: 0xffffff, stone: 0xa39e96, dark: 0x2b2e33, leaf: 0x4f9f3a, leaf2: 0x6cbf4a,
  glass: 0x9cc9e8, kara: 0x4a4e55, horn: 0xfbf1df,
};

// G4: place = moved buildings, decor = placed decorations [{ kind, x, z }], outfit = avatar colours, edit = show the grid for placing.
export default function Town3D({ town, sizes, avatar = 'man', onPick, onFail, full = false, onFull, onRotate, place = {}, decor = [], outfit = {}, edit = false }) {
  const pickRef = useRef(onPick);
  pickRef.current = onPick; // taps always reach the latest handler without rebuilding the scene
  const box = useRef(null);
  const fullRef = useRef(full);
  fullRef.current = full;
  const api = useRef(null);
  // Rebuild the scene only when what it shows changes (the parent makes new objects every render).
  const townKey = town.list.map((b) => `${b.lvl}${b.building ? 'b' : ''}`).join('') + town.base + JSON.stringify([place, decor, outfit, edit]);
  const sizeKey = Object.values(sizes).map((s) => s.size.toFixed(2)).join(',');

  useEffect(() => {
    let cancelled = false;
    Promise.all([import('three'), import('three/addons/geometries/RoundedBoxGeometry.js')]).then(([THREE, { RoundedBoxGeometry }]) => {
      if (cancelled || !box.current) return;
      const q = pickQuality(navigator, window.devicePixelRatio || 1);
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: q.level !== 'low', alpha: true }); } catch { onFail(); return; }
      // Full screen fills the box; otherwise a near-square picture. Resizes (rotate, full screen) are handled below.
      const measure = () => { const w = box.current?.clientWidth || 340; return [w, fullRef.current ? (box.current?.clientHeight || w) : Math.round(w * 1.05)]; };
      let [W, H] = measure();
      renderer.setPixelRatio(q.pixelRatio);
      renderer.setSize(W, H);
      renderer.shadowMap.enabled = q.shadows;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap; // soft shadow edges, like Clash
      renderer.domElement.style.touchAction = 'none';
      box.current.prepend(renderer.domElement);

      const disposables = [];
      const keep = (x) => { disposables.push(x); return x; };
      const toon = toonKit(THREE, keep);
      const mat = toon.mat;
      const scene = new THREE.Scene();

      // Isometric camera: orthographic, looking down at 35° from the corner.
      const center = new THREE.Vector3(MAP / 2, 0, MAP / 2);
      let zoom = 1.5, view = 9; // start close on the base, like a first Clash base
      const camera = new THREE.OrthographicCamera(-view, view, view, -view, 0.1, 200);
      // The shorter side always shows `view` tiles each way, so landscape isn't zoomed in.
      const frame = () => { const k = Math.max(W, H) / Math.min(W, H); const [hx, hy] = W >= H ? [view * k, view] : [view, view * k]; Object.assign(camera, { left: -hx, right: hx, top: hy, bottom: -hy }); };
      frame();
      const target = center.clone();
      const place = () => {
        camera.position.set(target.x + 30, 26, target.z + 30);
        camera.lookAt(target);
        camera.zoom = zoom; camera.updateProjectionMatrix();
      };
      place();

      // Warm late-morning sun with a cool sky fill: more depth than flat light.
      scene.add(new THREE.HemisphereLight(0xdff3ff, 0x5f8f34, 1.25));
      const sun = new THREE.DirectionalLight(0xfff0d0, 3.1);
      sun.position.set(MAP / 2 + 12, 24, MAP / 2 + 6);
      sun.target.position.copy(center);
      sun.castShadow = q.shadows;
      if (q.shadows) {
        sun.shadow.mapSize.set(q.level === 'high' ? 2048 : 1024, q.level === 'high' ? 2048 : 1024);
        Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18 });
      }
      scene.add(sun, sun.target);

      const add = (geo, c, x, y, z, parent = scene, shadow = true) => {
        const m = new THREE.Mesh(keep(geo), mat(c));
        m.position.set(x, y, z);
        m.castShadow = shadow && q.shadows; m.receiveShadow = q.shadows;
        parent.add(m);
        return m;
      };
      // Soft theme: buildings and characters use rounded boxes; the ground and tiles stay flat (cheaper, many of them).
      const Flat = (w, h, d) => new THREE.BoxGeometry(w, h, d);
      const Box = (w, h, d) => new RoundedBoxGeometry(w, h, d, q.level === 'low' ? 1 : 2, Math.min(w, h, d) * 0.22);

      // Painted ground textures made in code (no image files): grass with blades and colour patches, dirt with pebbles.
      const paint = (base, spots, n, size) => {
        const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
        g.fillStyle = base; g.fillRect(0, 0, 256, 256);
        let r = 11; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < n; i++) { g.fillStyle = spots[i % spots.length]; const x = rnd() * 256, y = rnd() * 256, w = size * (0.4 + rnd());
          if (size < 4) { g.fillRect(x, y, 1.5, w * 2); } else { g.globalAlpha = 0.35; g.beginPath(); g.ellipse(x, y, w, w * 0.6, rnd() * 3, 0, 7); g.fill(); g.globalAlpha = 1; } }
        const t = keep(new THREE.CanvasTexture(cv)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
      const grassTex = paint('#6cbc45', ['#5aa83a', '#7fd052', '#4f9a33', '#8edc5c'], 2600, 3);
      const dirtTex = paint('#d9b67a', ['#c49c5e', '#e8cc96', '#b88d52', '#f0d9a8'], 160, 9);
      const groundMat = (tex, rep, tint = 0xffffff) => { const t = tex.clone(); t.needsUpdate = true; keep(t); t.repeat.set(rep, rep); return keep(new THREE.MeshLambertMaterial({ map: t, color: tint })); };
      const grassFar = groundMat(grassTex, MAP / 4, 0xe8f2d8), grassBase = groundMat(grassTex, 0.25), dirt = groundMat(dirtTex, 0.35);
      // Ground: textured grass map, a lighter mown base, dirt paths (no checkerboard).
      { const m = new THREE.Mesh(keep(Flat(MAP + 40, 0.4, MAP + 40)), grassFar); m.position.set(MAP / 2, -0.2, MAP / 2); m.receiveShadow = q.shadows; scene.add(m); }
      const BASE = town.base, BASE_START = baseStart(BASE); // grows with the Gym HQ level (G2)
      add(Flat(BASE + 0.6, 0.12, BASE + 0.6), C.edge, BASE_START + BASE / 2, 0.02, BASE_START + BASE / 2, scene, false);
      const tile = keep(Flat(1.0, 0.1, 1.0));
      { grassBase.map.repeat.set(BASE / 4, BASE / 4); const m = new THREE.Mesh(keep(Flat(BASE, 0.1, BASE)), grassBase); m.position.set(BASE_START + BASE / 2, 0.08, BASE_START + BASE / 2); m.receiveShadow = q.shadows; scene.add(m); }
      // Dirt paths between the building spots (row 7 and column 5 of the starting 12 x 12 are always free).
      const isPath = (X, Z) => { const ix = X - 10, iz = Z - 10; return (iz === 7 && ix >= 0 && ix < 12) || (ix === 5 && iz >= 3 && iz < 12); };
      for (let x = 0; x < BASE; x++) for (let z = 0; z < BASE; z++) {
        if (!isPath(BASE_START + x, BASE_START + z)) continue; // grass is one seamless sheet (below); only paths are tiles
        const m = new THREE.Mesh(tile, dirt);
        m.position.set(BASE_START + x + 0.5, 0.1, BASE_START + z + 0.5);
        m.receiveShadow = q.shadows;
        scene.add(m);
      }
      // Thick pine forest around the map edge (instanced: hundreds of trees, few draw calls).
      {
        let r = 5; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
        const spots = [];
        for (let i = 0; i < 420; i++) { const x = -14 + rnd() * (MAP + 28), z = -14 + rnd() * (MAP + 28); const inner = x > 1 && x < MAP - 1 && z > 1 && z < MAP - 1; if (!inner) spots.push([x, z, 0.8 + rnd() * 0.7]); }
        const tiers = [[0.75, 0.55, 0.8], [1.25, 0.42, 0.7], [1.65, 0.28, 0.6]];
        const dummy = new THREE.Object3D();
        tiers.forEach(([y, rad, h], ti) => {
          const im = new THREE.InstancedMesh(keep(new THREE.ConeGeometry(rad, h, 7)), mat(ti % 2 ? C.pine2 : C.pine), spots.length);
          spots.forEach(([x, z, k], i) => { dummy.position.set(x, y * k, z); dummy.scale.setScalar(k); dummy.rotation.y = x * 3; dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
          im.castShadow = q.shadows; scene.add(im);
        });
        const trunks = new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(0.1, 0.14, 0.5, 6)), mat(C.trunk), spots.length);
        spots.forEach(([x, z, k], i) => { dummy.position.set(x, 0.25 * k, z); dummy.scale.setScalar(k); dummy.updateMatrix(); trunks.setMatrixAt(i, dummy.matrix); });
        scene.add(trunks);
      }
      for (const o of scenery(7, 70, BASE)) {
        if (o.kind === 'tree') {
          // Chunky cartoon trees: stacked pines or round puffs.
          add(new THREE.CylinderGeometry(0.1, 0.14, 0.5, 6), C.trunk, o.x + 0.5, 0.25, o.z + 0.5);
          if ((o.x * 7 + o.z) % 3) { for (const [y, r, h] of [[0.75, 0.5, 0.7], [1.15, 0.38, 0.6], [1.5, 0.24, 0.5]]) add(new THREE.ConeGeometry(r, h, 7), (o.x + o.z) % 2 ? C.pine : C.pine2, o.x + 0.5, y, o.z + 0.5); }
          else { add(new THREE.IcosahedronGeometry(0.45, 1), C.leaf2, o.x + 0.5, 0.85, o.z + 0.5); add(new THREE.IcosahedronGeometry(0.3, 1), C.leaf, o.x + 0.75, 0.75, o.z + 0.35); }
        } else add(new THREE.DodecahedronGeometry(0.32, 0), C.stone, o.x + 0.5, 0.2, o.z + 0.5);
      }

      // Buildings: chunky toy shapes. Each returns a group sitting on its footprint.
      const roof = (w, d, h, c, g, y) => { const m = add(new THREE.ConeGeometry(Math.max(w, d) * 0.75, h, 4), c, 0, y + h / 2, 0, g); m.rotation.y = Math.PI / 4; m.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); };
      // Detail kit (2026-12-02): stone plinths, framed windows, doors, eaves, corner beams, battlements.
      const plinth = (g, w, d) => { add(Flat(w, 0.16, d), 0x8f949c, 0, 0.08, 0, g, false); add(Flat(w + 0.04, 0.04, d + 0.04), 0xb7bcc3, 0, 0.17, 0, g, false); };
      const win = (g, x, y, z, ry = 0, w = 0.28, h = 0.3) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o);
        add(Box(w + 0.09, h + 0.09, 0.05), C.white, 0, 0, 0, o, false); add(Flat(w, h, 0.06), C.glass, 0, 0, 0.01, o, false);
        add(Flat(w, 0.025, 0.07), C.white, 0, 0, 0.012, o, false); add(Flat(0.025, h, 0.07), C.white, 0, 0, 0.012, o, false); add(Box(w + 0.14, 0.05, 0.1), C.woodDark, 0, -h / 2 - 0.06, 0.03, o, false); };
      const door = (g, x, z, c = C.woodDark, ry = 0) => { const o = new THREE.Group(); o.position.set(x, 0.17, z); o.rotation.y = ry; g.add(o);
        add(Box(0.42, 0.6, 0.06), C.white, 0, 0.3, 0, o, false); add(Box(0.34, 0.54, 0.07), c, 0, 0.27, 0.01, o, false); add(new THREE.SphereGeometry(0.025, 8, 6), C.gold, 0.11, 0.27, 0.05, o, false); };
      const beams = (g, w, h, d) => { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(Box(0.09, h, 0.09), C.woodDark, x * w / 2, 0.17 + h / 2, z * d / 2, g); add(Flat(w + 0.06, 0.08, d + 0.06), C.woodDark, 0, 0.17 + h, 0, g); };
      const eave = (g, w, d, y, c) => add(Box(w, 0.07, d), c, 0, y, 0, g);
      const battlements = (g, w, y, c) => { const n = 3; for (let i = 0; i < n; i++) for (const [x, z] of [[-w / 2 + i * w / (n - 1), -w / 2], [-w / 2 + i * w / (n - 1), w / 2], [-w / 2, -w / 2 + i * w / (n - 1)], [w / 2, -w / 2 + i * w / (n - 1)]]) add(Box(0.16, 0.18, 0.16), c, x, y, z, g); };
      const BUILD = {
        hut: (g, w, d) => { const W = w * 0.7, D = d * 0.7; plinth(g, W + 0.2, D + 0.2); add(Box(W, 0.85, D), C.cream, 0, 0.6, 0, g); beams(g, W, 0.85, D);
          eave(g, W + 0.3, D + 0.3, 1.05, C.woodDark); roof(W + 0.25, D + 0.25, 0.75, C.red, g, 1.07);
          add(Box(0.22, 0.5, 0.22), C.stone, W * 0.28, 1.45, -D * 0.2, g); add(Box(0.27, 0.07, 0.27), 0x6e7178, W * 0.28, 1.72, -D * 0.2, g);
          door(g, -W * 0.18, D / 2 + 0.02); win(g, W * 0.24, 0.65, D / 2 + 0.03); win(g, W / 2 + 0.03, 0.65, 0, Math.PI / 2); },
        garden: (g, w, d) => { for (let i = 0; i < 3; i++) { add(Box(0.8, 0.25, d * 0.8), C.wood, -w / 2 + 0.5 + i, 0.13, 0, g); for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(0.12, 6, 5), k % 2 ? C.orange : C.leaf2, -w / 2 + 0.5 + i, 0.32, -0.5 + k * 0.5, g); } },
        well: (g) => { add(new THREE.CylinderGeometry(0.35, 0.38, 0.4, 10), C.stone, 0, 0.2, 0, g); add(Box(0.06, 0.6, 0.06), C.woodDark, -0.3, 0.6, 0, g); add(Box(0.06, 0.6, 0.06), C.woodDark, 0.3, 0.6, 0, g); roof(0.8, 0.6, 0.3, C.red, g, 0.85); },
        // Squat rack yard: a rubber platform, a power rack and a loaded barbell.
        court: (g, w, d) => { add(Box(w * 0.95, 0.08, d * 0.9), C.orange, 0, 0.05, 0, g, false); add(Box(w * 0.5, 0.05, d * 0.5), C.wood, 0, 0.1, 0, g, false);
          for (const [x, z] of [[-0.55, -0.4], [0.55, -0.4], [-0.55, 0.4], [0.55, 0.4]]) add(Box(0.09, 1.5, 0.09), C.dark, x, 0.8, z, g);
          add(Box(1.2, 0.08, 0.09), C.dark, 0, 1.52, -0.4, g); add(Box(1.2, 0.08, 0.09), C.dark, 0, 1.52, 0.4, g);
          add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), C.white, 0, 1.05, 0, g).rotation.z = Math.PI / 2;
          for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16), C.red, s * 0.68, 1.05, 0, g).rotation.z = Math.PI / 2; },
        // Protein shop: striped awning and a giant shaker on the roof.
        shop: (g, w, d) => { plinth(g, w * 0.95, d * 0.95); win(g, w * 0.43 + 0.03, 0.6, 0, Math.PI / 2); door(g, w * 0.22, d * 0.43 + 0.03); add(new THREE.CylinderGeometry(0.2, 0.17, 0.5, 12), C.lime, 0.2, 1.4, 0, g); add(new THREE.CylinderGeometry(0.21, 0.21, 0.12, 12), C.dark, 0.2, 1.7, 0, g); add(Box(w * 0.85, 1.0, d * 0.85), C.cream, 0, 0.5, 0, g); for (let i = 0; i < 4; i++) add(Box(w * 0.22, 0.1, 0.5), i % 2 ? C.white : C.red, -w * 0.32 + i * w * 0.21, 1.0, d * 0.45, g); add(Box(w * 0.9, 0.12, d * 0.9), C.red, 0, 1.06, 0, g); add(Box(0.5, 0.35, 0.05), C.glass, -0.25, 0.55, d * 0.43, g); },
        gym: (g, w, d) => { plinth(g, w * 0.98, d * 0.98); for (const x of [-0.6, 0, 0.6]) win(g, x * w / 2, 0.85, d * 0.45 + 0.03, 0, 0.32, 0.36); for (const z of [-0.5, 0.5]) win(g, w * 0.45 + 0.03, 0.85, z * d / 2, Math.PI / 2, 0.32, 0.36);
          door(g, 0, d * 0.45 + 0.04, C.dark); add(Box(w * 0.9, 1.3, d * 0.9), C.green, 0, 0.65, 0, g); add(Box(w * 0.92, 0.18, d * 0.92), C.lime, 0, 1.3, 0, g); add(Box(1.1, 0.12, 0.12), C.cream, 0, 1.7, 0, g); add(Box(0.18, 0.45, 0.45), C.cream, -0.55, 1.7, 0, g); add(Box(0.18, 0.45, 0.45), C.cream, 0.55, 1.7, 0, g); add(Box(0.6, 0.8, 0.05), C.glass, 0, 0.4, d * 0.45 + 0.01, g); },
        park: (g, w, d) => { add(Box(w * 0.95, 0.08, d * 0.95), C.leaf2, 0, 0.06, 0, g, false); for (const [x, z] of [[-0.4, -0.7], [0.4, 0.6]]) { add(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 6), C.woodDark, x, 0.3, z, g); add(new THREE.IcosahedronGeometry(0.42, 0), C.leaf, x, 0.8, z, g); } add(Box(0.8, 0.1, 0.25), C.wood, 0.3, 0.3, -0.3, g);
          // calisthenics: pull-up bars and parallel bars
          for (const x of [-0.35, 0.35]) add(Box(0.07, 1.3, 0.07), C.dark, x, 0.7, 0, g); add(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), C.white, 0, 1.33, 0, g).rotation.z = Math.PI / 2;
          for (const z of [0.95, 1.2]) add(Box(0.6, 0.05, 0.05), C.white, 0, 0.6, z, g); },
        // Running track: a red oval with white lanes around a green infield.
        school: (g, w, d) => { const t = add(new THREE.CylinderGeometry(1, 1, 0.08, 40), C.red, 0, 0.05, 0, g, false); t.scale.set(w * 0.48, 1, d * 0.46);
          const f = add(new THREE.CylinderGeometry(1, 1, 0.1, 40), C.leaf2, 0, 0.06, 0, g, false); f.scale.set(w * 0.3, 1, d * 0.26);
          const l = add(new THREE.TorusGeometry(1, 0.02, 4, 40), C.white, 0, 0.1, 0, g, false); l.rotation.x = Math.PI / 2; l.scale.set(w * 0.39, d * 0.36, 1); },
        // Trophy hall: a small hall with columns and a gold trophy on top.
        trophy: (g, w, d) => { plinth(g, w * 0.98, d * 0.95); add(Flat(w * 0.7, 0.08, 0.3), 0xb7bcc3, 0, 0.04, d * 0.5, g, false); add(Box(w * 0.85, 0.9, d * 0.8), C.cream, 0, 0.45, 0, g); add(Box(w * 0.95, 0.14, d * 0.9), C.wood, 0, 0.95, 0, g);
          for (const x of [-0.6, -0.2, 0.2, 0.6]) add(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 10), C.white, x, 0.45, d * 0.42, g);
          add(new THREE.CylinderGeometry(0.22, 0.08, 0.3, 14), C.gold, 0, 1.25, 0, g); add(new THREE.CylinderGeometry(0.12, 0.16, 0.12, 12), C.gold, 0, 1.06, 0, g);
          for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.09, 0.025, 6, 12, Math.PI), C.gold, s * 0.22, 1.28, 0, g).rotation.z = s * Math.PI / 2; },
        stage: (g, w, d) => { add(Box(w * 0.9, 0.35, d * 0.8), C.wood, 0, 0.18, 0, g); add(Box(0.12, 1.3, 0.12), C.red, -w * 0.4, 0.95, -d * 0.35, g); add(Box(0.12, 1.3, 0.12), C.red, w * 0.4, 0.95, -d * 0.35, g); add(Box(w * 0.9, 0.18, 0.15), C.orange, 0, 1.6, -d * 0.35, g); },
        tower: (g) => { plinth(g, 0.95, 0.95); add(Box(0.7, 2.2, 0.7), C.stone, 0, 1.1, 0, g); add(Flat(0.9, 0.1, 0.9), 0x8f949c, 0, 2.2, 0, g); battlements(g, 0.82, 2.33, C.stone);
          for (const y of [0.8, 1.45]) win(g, 0, y, 0.37, 0, 0.14, 0.26); roof(0.6, 0.6, 0.9, C.green, g, 2.25); add(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), C.white, 0, 1.75, 0.36, g).rotation.x = Math.PI / 2; },
      };
      const pickables = [];
      for (const b of layout(town, place)) {
        const g = new THREE.Group();
        g.position.set(b.x + b.w / 2, 0.15, b.z + b.d / 2);
        if (b.open) { BUILD[b.id](g, b.w, b.d); g.scale.y = 1 + 0.06 * (b.lvl - 1); } // upgrades stand a bit taller
        else { // not built: a faint plate shows where it will go (orange with a crate while it's being built)
          const plate = new THREE.Mesh(keep(Flat(b.w * 0.9, 0.04, b.d * 0.9)), keep(new THREE.MeshBasicMaterial({ color: b.building ? C.orange : C.lime, transparent: true, opacity: b.building ? 0.55 : 0.35 })));
          plate.position.y = 0.04; g.add(plate);
        }
        if (b.building) { add(Box(0.4, 0.4, 0.4), C.wood, -b.w / 2 + 0.35, 0.2, b.d / 2 - 0.35, g); add(Box(0.08, 1.6, 0.08), C.orange, b.w / 2 - 0.25, 0.8, -b.d / 2 + 0.25, g); add(Box(0.9, 0.08, 0.08), C.orange, b.w / 2 - 0.6, 1.6, -b.d / 2 + 0.25, g); }
        g.traverse((o) => { o.userData.building = b; });
        scene.add(g);
        pickables.push(g);
      }

      // Kara the carabao (coach) and the player's avatar. Muscle sizes come from real training.
      // G4 decorations, each on one tile.
      const DECOR3D = {
        flowers: (g) => { add(Box(0.7, 0.12, 0.7), C.wood, 0, 0.06, 0, g); for (const [x, z, c] of [[-0.18, -0.15, C.red], [0.15, -0.1, C.gold], [0, 0.18, C.orange], [-0.15, 0.15, 0xf28cb1]]) add(new THREE.SphereGeometry(0.1, 8, 6), c, x, 0.2, z, g); },
        bench: (g) => { add(Box(0.8, 0.08, 0.3), C.wood, 0, 0.3, 0, g); add(Box(0.8, 0.25, 0.06), C.wood, 0, 0.48, -0.13, g); for (const x of [-0.32, 0.32]) add(Box(0.06, 0.28, 0.25), C.dark, x, 0.14, 0, g); },
        lamp: (g) => { add(new THREE.CylinderGeometry(0.04, 0.06, 1.3, 8), C.dark, 0, 0.65, 0, g); add(new THREE.SphereGeometry(0.14, 12, 8), 0xfff3b0, 0, 1.38, 0, g); },
        flag: (g) => { add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), C.white, 0, 0.8, 0, g); add(Box(0.55, 0.32, 0.03), C.lime, 0.3, 1.4, 0, g); add(Box(0.2, 0.08, 0.035), C.green, 0.3, 1.4, 0, g); },
        fountain: (g) => { add(new THREE.CylinderGeometry(0.42, 0.46, 0.25, 20), C.stone, 0, 0.13, 0, g); add(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 20), 0x7cc6f0, 0, 0.26, 0, g); add(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 10), C.stone, 0, 0.45, 0, g); add(new THREE.SphereGeometry(0.1, 10, 8), 0x7cc6f0, 0, 0.7, 0, g); },
        statue: (g) => { add(Box(0.55, 0.35, 0.55), C.stone, 0, 0.18, 0, g); add(Box(0.32, 0.4, 0.28), 0xc9c4bb, 0, 0.55, 0, g); add(Box(0.26, 0.24, 0.24), 0xc9c4bb, 0, 0.87, 0.04, g); for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.04, 0.2, 6), C.gold, s * 0.17, 1.02, 0.04, g).rotation.z = -s * 1.1; },
      };
      decor.forEach((o) => { const g = new THREE.Group(); g.position.set(10 + o.x + 0.5, 0.15, 10 + o.z + 0.5); DECOR3D[o.kind]?.(g); g.traverse((m) => { m.userData.decor = o; }); scene.add(g); pickables.push(g); });
      // Edit mode: a faint grid over the base so free tiles are easy to see.
      if (edit) { const grid = new THREE.GridHelper(BASE, BASE, 0x0f5c45, 0x0f5c45); grid.position.set(BASE_START + BASE / 2, 0.17, BASE_START + BASE / 2); grid.material.transparent = true; grid.material.opacity = 0.35; keep(grid.geometry); keep(grid.material); scene.add(grid); }
      // ---- Life and detail (2026-11-30): fence, path lamps, drifting clouds, joggers, a waving flag, chimney smoke. ----
      const life = { clouds: [], joggers: [], smoke: [], flag: null };
      // Low wooden fence around the base, with a gap where the path leaves it.
      const fenceM = keep(new THREE.BoxGeometry(1, 0.08, 0.06)), postM = keep(new THREE.BoxGeometry(0.1, 0.5, 0.1));
      for (let i = 0; i <= BASE; i++) for (const [x, z, rot] of [[BASE_START + i, BASE_START - 0.25, 0], [BASE_START + i, BASE_START + BASE + 0.25, 0], [BASE_START - 0.25, BASE_START + i, 1], [BASE_START + BASE + 0.25, BASE_START + i, 1]]) {
        if (Math.abs((rot ? z : x) - (BASE_START + BASE / 2)) < 0.8 && !rot) continue; // gate
        const post = new THREE.Mesh(postM, mat(C.trunk)); post.position.set(x, 0.25, z); post.castShadow = q.shadows; scene.add(post);
        if (i < BASE) for (const y of [0.18, 0.38]) { const r = new THREE.Mesh(fenceM, mat(C.wood)); r.position.set(rot ? x : x + 0.5, y, rot ? z + 0.5 : z); r.rotation.y = rot ? Math.PI / 2 : 0; scene.add(r); }
      }
      // Lamps at the path ends and the crossing.
      for (const [ix, iz] of [[0, 7], [11, 7], [5, 3], [5, 11], [6, 6]]) {
        const X = 10 + ix + 0.5, Z = 10 + iz + 0.5;
        if (X < BASE_START || X > BASE_START + BASE) continue;
        add(new THREE.CylinderGeometry(0.04, 0.06, 1.2, 8), C.dark, X + 0.42, 0.6, Z + 0.42);
        const bulb = new THREE.Mesh(keep(new THREE.SphereGeometry(0.12, 12, 8)), keep(new THREE.MeshBasicMaterial({ color: 0xfff1b0 }))); bulb.position.set(X + 0.42, 1.25, Z + 0.42); scene.add(bulb);
      }
      // Clouds drifting high over the map.
      const puff = keep(new THREE.SphereGeometry(1, 10, 8)), white = keep(new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
      for (let i = 0; i < 5; i++) {
        const c = new THREE.Group();
        for (const [dx, dy, r] of [[0, 0, 0.9], [0.9, 0.1, 0.7], [-0.9, 0.05, 0.65], [0.3, 0.45, 0.6]]) { const m = new THREE.Mesh(puff, white); m.position.set(dx, dy, 0); m.scale.setScalar(r); c.add(m); }
        c.position.set(4 + i * 6, 13 + (i % 2) * 1.5, -2 + ((i * 7) % 12)); scene.add(c); life.clouds.push(c);
      }
      // Chibi townsfolk (big heads, faces, hair styles, kit, shoes), like cartoon RTS villagers.
      const person = (p, o) => {
        const skin = o.skin ?? 0xe0ac82;
        add(new THREE.CapsuleGeometry(0.1, 0.12, 4, 10), o.shirt, 0, 0.5, 0, p).scale.z = 0.8;
        add(new THREE.CylinderGeometry(0.105, 0.11, 0.1, 12), o.shorts, 0, 0.36, 0, p);
        add(new THREE.SphereGeometry(0.155, 16, 12), skin, 0, 0.8, 0, p);
        for (const s of [-1, 1]) { add(new THREE.SphereGeometry(0.024, 8, 6), C.dark, s * 0.055, 0.82, 0.135, p, false); add(new THREE.SphereGeometry(0.008, 6, 4), C.white, s * 0.055 + 0.008, 0.83, 0.157, p, false);
          add(new THREE.SphereGeometry(0.022, 8, 6), 0xf08a7a, s * 0.09, 0.76, 0.12, p, false).scale.z = 0.4; add(new THREE.SphereGeometry(0.035, 8, 6), skin, s * 0.155, 0.8, 0, p, false); }
        const hairTop = add(new THREE.SphereGeometry(0.162, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2.1), o.hair, 0, 0.82, -0.01, p); hairTop.rotation.x = -0.25;
        if (o.style === 'cap') { add(new THREE.SphereGeometry(0.168, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.4), o.cap, 0, 0.83, 0, p); add(Box(0.2, 0.025, 0.14), o.cap, 0, 0.88, 0.15, p); }
        if (o.style === 'bun') add(new THREE.SphereGeometry(0.07, 10, 8), o.hair, 0, 0.98, -0.08, p);
        if (o.style === 'band') add(new THREE.TorusGeometry(0.155, 0.022, 6, 20), C.lime, 0, 0.88, 0, p).rotation.x = Math.PI / 2 - 0.25;
        const limb = (x, y, len, r, c, shoe) => { const gg = new THREE.Group(); gg.position.set(x, y, 0); p.add(gg); add(new THREE.CapsuleGeometry(r, len, 3, 8), c, 0, -len / 2 - r, 0, gg); if (shoe) add(Box(0.08, 0.05, 0.13), shoe, 0, -len - r * 2, 0.03, gg); return gg; };
        const legs = [-1, 1].map((s) => limb(s * 0.05, 0.33, 0.12, 0.04, skin, o.shoes ?? C.white));
        const arms = [-1, 1].map((s) => { const a = limb(s * 0.135, 0.58, 0.13, 0.034, skin); a.rotation.z = s * 0.15; return a; });
        return { legs, arms };
      };
      const folk = [
        { shirt: 0xff7a1a, shorts: C.dark, hair: 0x2b1e16, style: 'cap', cap: 0x3b82ff, shoes: C.white },
        { shirt: 0x3b82ff, shorts: 0x1f2c58, hair: 0x5a3a22, style: 'bun', skin: 0xc68e62, shoes: 0xff7a1a },
        { shirt: C.lime, shorts: C.green, hair: 0x1a1a1a, style: 'band', skin: 0x9c6b48, shoes: C.white },
        { shirt: 0xe0563a, shorts: 0x2b2e33, hair: 0xe8b04a, style: 'short', shoes: 0x3b82ff },
      ];
      // Joggers on the main path
      folk.forEach((o, i) => { const j = new THREE.Group(); j.scale.setScalar(0.95); const { legs, arms } = person(j, o); scene.add(j); life.joggers.push({ g: j, legs, arms, off: i / folk.length }); });
      // Kara's hut chimney smoke and a flag on the Gym HQ.
      const placedNow = layout(town, place);
      const hutB = placedNow.find((b) => b.id === 'hut' && b.open), hqB = placedNow.find((b) => b.id === 'gym' && b.open);
      if (hutB) for (let i = 0; i < 4; i++) { const sm = new THREE.Mesh(puff, keep(new THREE.MeshLambertMaterial({ color: 0xe8e8e8, transparent: true, opacity: 0.6 }))); sm.scale.setScalar(0.12); sm.position.set(hutB.x + hutB.w * 0.7, 1.7, hutB.z + hutB.d * 0.3); scene.add(sm); life.smoke.push({ m: sm, i, x: sm.position.x, z: sm.position.z }); }
      if (hqB) {
        add(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8), C.white, hqB.x + 0.3, 2.0, hqB.z + 0.3);
        const flag = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.6, 0.36, 8, 1)), keep(new THREE.MeshLambertMaterial({ color: C.lime, side: THREE.DoubleSide })));
        flag.position.set(hqB.x + 0.6, 2.5, hqB.z + 0.3); scene.add(flag); life.flag = flag;
      }
      const animateLife = (t) => {
        for (const [i, c] of life.clouds.entries()) { c.position.x = ((4 + i * 6 + t * 0.25) % 40) - 4; }
        const p0 = BASE_START + 0.5, p1 = BASE_START + BASE - 0.5, L = p1 - p0;
        for (const j of life.joggers) {
          const u = ((t * 0.07 + j.off) % 1) * 2; const fwd = u < 1; const x = fwd ? p0 + u * L : p1 - (u - 1) * L;
          j.g.position.set(x, 0.12, 10 + 7 + 0.5 + (j.off < 0.5 ? -0.22 : 0.22)); j.g.rotation.y = fwd ? Math.PI / 2 : -Math.PI / 2;
          j.legs.forEach((l, k) => { l.rotation.x = Math.sin(t * 10 + k * Math.PI) * 0.7; });
          j.arms?.forEach((a, k) => { a.rotation.x = -Math.sin(t * 10 + k * Math.PI) * 0.8; });
          j.g.position.y = 0.12 + Math.abs(Math.sin(t * 10)) * 0.03;
        }
        for (const s2 of life.smoke) { const k = ((t * 0.35 + s2.i / 4) % 1); s2.m.position.set(s2.x + k * 0.3, 1.7 + k * 1.4, s2.z); s2.m.scale.setScalar(0.1 + k * 0.25); s2.m.material.opacity = 0.6 * (1 - k); }
        if (life.flag) { const pos = life.flag.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, Math.sin(t * 5 + x * 6) * 0.06 * (x + 0.3)); } pos.needsUpdate = true; }
      };
      animateLife(0);

      const spot = standSpot(layout(town, place));
      const kara = new THREE.Group();
      add(Box(0.55, 0.4, 0.8), C.kara, 0, 0.45, 0, kara);
      const boxHead = kara; // simple stand-in until the 3D model loads (or if it can't)
      add(Box(0.45, 0.4, 0.4), C.kara, 0, 0.7, 0.45, boxHead);
      add(Box(0.47, 0.08, 0.42), C.lime, 0, 0.85, 0.45, boxHead);
      for (const s of [-1, 1]) { const h = add(new THREE.ConeGeometry(0.07, 0.35, 5), C.horn, s * 0.3, 0.95, 0.45, boxHead); h.rotation.z = -s * 1.1; add(Box(0.1, 0.3, 0.1), C.kara, s * 0.18, 0.15, 0.25, kara); add(Box(0.1, 0.3, 0.1), C.kara, s * 0.18, 0.15, -0.25, kara); }
      add(Box(0.3, 0.18, 0.08), C.stone, 0, 0.62, 0.66, boxHead);
      let karaArms = null;
      const cancelHead = attachKara(kara, { scale: 0.6 }, { shadows: q.shadows, onReady: ({ model, arms }) => { toon.toonify(model); karaArms = arms; render(); } });
      kara.position.set(spot.x + 0.9, 0.15, spot.z);
      kara.rotation.y = -0.6;
      scene.add(kara);

      const me = new THREE.Group();
      const k = (g) => 1 + 0.7 * (sizes[g]?.size || 0); // 1× untrained, up to 1.7× fully trained
      const woman = avatar === 'woman';
      const skin = 0xd9a77c, shirt = outfit.shirt ?? C.lime, shorts = outfit.shorts ?? C.green, hair = 0x2b1e16;
      const sh = (woman ? 0.17 : 0.2) * Math.max(k('shoulders'), k('back') * 0.95);
      const torso = add(new THREE.CapsuleGeometry(0.17 * Math.max(k('chest'), k('back')) * (woman ? 0.92 : 1), 0.32, 4, 10), shirt, 0, 1.0, 0, me);
      torso.scale.z = 0.7;
      add(new THREE.CapsuleGeometry(0.13 * k('core'), 0.12, 4, 10), shorts, 0, 0.72, 0, me).scale.z = 0.75;
      add(new THREE.SphereGeometry(0.15, 16, 12), skin, 0, 1.43, 0, me);
      for (const s of [-1, 1]) { // face: eyes with a glint, brows, cheeks, ears
        add(new THREE.SphereGeometry(0.022, 8, 6), C.dark, s * 0.05, 1.45, 0.13, me, false); add(new THREE.SphereGeometry(0.008, 6, 4), C.white, s * 0.05 + 0.008, 1.46, 0.15, me, false);
        add(Flat(0.05, 0.012, 0.02), hair, s * 0.055, 1.5, 0.135, me, false).rotation.z = s * -0.15;
        add(new THREE.SphereGeometry(0.02, 8, 6), 0xf08a7a, s * 0.085, 1.39, 0.115, me, false).scale.z = 0.4;
        add(new THREE.SphereGeometry(0.035, 8, 6), skin, s * 0.15, 1.43, 0, me, false); }
      add(new THREE.TorusGeometry(0.03, 0.008, 4, 10, Math.PI), 0x8a3a2a, 0, 1.38, 0.135, me, false).rotation.z = Math.PI; // smile
      if (outfit.band) add(new THREE.TorusGeometry(0.15, 0.025, 6, 20), outfit.band, 0, 1.5, 0, me).rotation.x = Math.PI / 2; // G4 headband
      add(new THREE.SphereGeometry(0.155, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), hair, 0, 1.46, -0.01, me);
      if (woman) add(new THREE.CapsuleGeometry(0.05, 0.2, 3, 6), hair, 0, 1.34, -0.15, me);
      const arms = [];
      for (const s of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(s * (sh + 0.05), 1.18, 0);
        add(new THREE.SphereGeometry(0.075 * k('shoulders'), 8, 6), shirt, 0, 0, 0, arm);
        add(new THREE.CapsuleGeometry(0.055 * k('arms'), 0.22, 3, 8), skin, 0, -0.2, 0, arm);
        add(new THREE.CapsuleGeometry(0.048 * k('arms'), 0.2, 3, 8), skin, 0, -0.45, 0, arm);
        me.add(arm); arms.push([arm, s]);
        add(new THREE.CapsuleGeometry(0.075 * k('legs'), 0.32, 3, 8), skin, s * 0.09 * k('legs'), 0.42, 0, me);
        add(Box(0.12, 0.08, 0.22), outfit.shoes ?? C.white, s * 0.09 * k('legs'), 0.06, 0.04, me); add(Flat(0.125, 0.025, 0.225), C.dark, s * 0.09 * k('legs'), 0.02, 0.04, me, false);
      }
      me.position.set(spot.x - 0.3, 0.15, spot.z);
      me.rotation.y = 0.6;
      scene.add(me);

      // Render on demand; a gentle idle loop only when motion is allowed and the page is visible.
      const render = () => renderer.render(scene, camera);
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      let raf = 0;
      const t0 = performance.now();
      const loop = (now) => {
        const t = (now - t0) / 1000;
        kara.position.y = 0.15 + Math.abs(Math.sin(t * 2)) * 0.04;
        animateLife(t);
        const flex = Math.max(0, Math.sin(t * 0.9)) ** 3; // every few seconds: a proud double-biceps
        for (const [arm, s] of arms) arm.rotation.z = s * flex * 2.4;
        flexKara(karaArms, Math.max(0, Math.sin(t * 0.9 + 1.6)) ** 3); // Kara flexes too, a beat later
        render();
        raf = requestAnimationFrame(loop);
      };
      const startLoop = () => { if (!reduce && !raf && !document.hidden) raf = requestAnimationFrame(loop); };
      const stopLoop = () => { cancelAnimationFrame(raf); raf = 0; };
      const onVis = () => (document.hidden ? stopLoop() : startLoop());
      document.addEventListener('visibilitychange', onVis);

      // A tapped building does a little squash-and-stretch so you can see it was pressed.
      const bounce = (g) => {
        if (reduce) return;
        const s0 = performance.now();
        const step = (n) => {
          const k = Math.min(1, (n - s0) / 380), w = Math.sin(k * Math.PI);
          g.scale.set(1 + 0.12 * w, (g.userData.sy ??= g.scale.y) * (1 + 0.22 * w), 1 + 0.12 * w);
          render();
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };

      // Drag to pan, pinch or wheel to zoom, tap to pick.
      const el = renderer.domElement;
      const pointers = new Map();
      let moved = 0, pinch = 0;
      const ray = new THREE.Raycaster();
      const right = new THREE.Vector3(1, 0, -1).normalize(), fwd = new THREE.Vector3(-1, 0, -1).normalize();
      const clampTarget = () => { target.x = Math.min(MAP - 4, Math.max(4, target.x)); target.z = Math.min(MAP - 4, Math.max(4, target.z)); };
      const setZoom = (z) => { zoom = Math.min(2.6, Math.max(0.55, z)); place(); render(); };
      const onDown = (e) => { el.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; };
      const onMove = (e) => {
        if (!pointers.has(e.pointerId)) return;
        const [px, py] = pointers.get(e.pointerId);
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        if (pointers.size === 2) {
          const [a, b] = [...pointers.values()];
          const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (pinch) setZoom(zoom * (d / pinch));
          pinch = d; moved += 10; return;
        }
        const dx = e.clientX - px, dy = e.clientY - py;
        moved += Math.abs(dx) + Math.abs(dy);
        const s = (camera.right - camera.left) / (W * zoom);
        target.addScaledVector(right, -dx * s).addScaledVector(fwd, dy * s * 1.4);
        clampTarget(); place(); render();
      };
      const onUp = (e) => {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) pinch = 0;
        if (moved < 6) {
          const r = el.getBoundingClientRect();
          ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
          const hit = ray.intersectObjects(pickables, true)[0];
          if (hit) { let g = hit.object; while (g.parent && !pickables.includes(g)) g = g.parent; bounce(g); }
          // A tapped building or decoration, or the tile that was tapped (for placing and moving, G4).
          const tile = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.15), new THREE.Vector3());
          pickRef.current(hit ? hit.object.userData.building || null : null, tile ? { x: Math.floor(tile.x) - 10, z: Math.floor(tile.z) - 10 } : null, hit?.object.userData.decor || null);
        }
      };
      const onWheel = (e) => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.1 : 0.9)); };
      el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);
      el.addEventListener('wheel', onWheel, { passive: false });

      const ro = new ResizeObserver(() => {
        const [w, h] = measure();
        if (w === W && h === H) return;
        [W, H] = [w, h];
        renderer.setSize(W, H);
        frame();
        place(); render();
      });
      ro.observe(box.current);

      api.current = {
        zoomBy: (f) => setZoom(zoom * f),
        home: () => { target.copy(center); zoom = 1.5; place(); render(); },
        dispose: () => {
          stopLoop(); ro.disconnect(); cancelHead();
          document.removeEventListener('visibilitychange', onVis);
          el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp);
          el.removeEventListener('wheel', onWheel);
          disposables.forEach((d) => d.dispose());
          renderer.dispose(); renderer.forceContextLoss(); el.remove();
        },
      };
      render();
      requestAnimationFrame(() => el.classList.add('ready')); // fade the town in
      startLoop();
    }).catch(() => onFail());
    return () => { cancelled = true; api.current?.dispose(); api.current = null; };
  }, [townKey, sizeKey, avatar]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={box} className="town3d">
      <div className="town-zoom">
        <button type="button" aria-label="Zoom in" onClick={() => api.current?.zoomBy(1.25)}>+</button>
        <button type="button" aria-label="Zoom out" onClick={() => api.current?.zoomBy(0.8)}>−</button>
        <button type="button" aria-label="Back to the middle" onClick={() => api.current?.home()}>⌂</button>
        {onFull && <button type="button" aria-label={full ? 'Exit full screen' : 'Full screen'} onClick={onFull}>{full ? '✕' : '⛶'}</button>}
        {full && onRotate && <button type="button" aria-label="Switch landscape or portrait" onClick={onRotate}>⟳</button>}
      </div>
    </div>
  );
}
