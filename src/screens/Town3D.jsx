// Game mode G1: the 3D isometric town (three.js, approved for the town). Everything is built in code from
// simple shapes in a chunky, bright, Clucky-inspired style (our own art, no model files).
// Drag to pan, pinch or buttons to zoom, tap a building. Renders on demand; the small idle animation
// stops with reduced motion or when the screen is hidden. Cleans up on close.
import { useEffect, useRef } from 'react';
import { pickQuality } from '../engine/rig3d.js';
import { layout, standSpot, scenery, MAP, BASE, BASE_START } from '../engine/townLayout.js';

const C = {
  grass: 0xb9e08f, grassDark: 0xa6d47a, tileA: 0xfafcf7, tileB: 0xeef3e8, edge: 0xd9e8c8,
  cream: 0xfbf1df, red: 0xe0563a, wood: 0xb5833a, woodDark: 0x8a6230, green: 0x0f5c45, lime: 0xa6e07a,
  orange: 0xff8a3d, white: 0xffffff, stone: 0xa39e96, dark: 0x2b2e33, leaf: 0x4f9f3a, leaf2: 0x6cbf4a,
  glass: 0x9cc9e8, kara: 0x4a4e55, horn: 0xfbf1df,
};

export default function Town3D({ town, sizes, avatar = 'man', onPick, onFail }) {
  const box = useRef(null);
  const api = useRef(null);
  // Rebuild the scene only when what it shows changes (the parent makes new objects every render).
  const townKey = town.list.map((b) => (b.open ? 1 : 0)).join('');
  const sizeKey = Object.values(sizes).map((s) => s.size.toFixed(2)).join(',');

  useEffect(() => {
    let cancelled = false;
    import('three').then((THREE) => {
      if (cancelled || !box.current) return;
      const q = pickQuality(navigator, window.devicePixelRatio || 1);
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: q.level !== 'low', alpha: true }); } catch { onFail(); return; }
      const W = box.current.clientWidth || 340, H = Math.round(W * 1.05);
      renderer.setPixelRatio(q.pixelRatio);
      renderer.setSize(W, H);
      renderer.shadowMap.enabled = q.shadows;
      renderer.domElement.style.touchAction = 'none';
      box.current.prepend(renderer.domElement);

      const disposables = [];
      const keep = (x) => { disposables.push(x); return x; };
      const mats = {};
      const mat = (c) => (mats[c] ??= keep(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true })));
      const scene = new THREE.Scene();

      // Isometric camera: orthographic, looking down at 35° from the corner.
      const center = new THREE.Vector3(MAP / 2, 0, MAP / 2);
      let zoom = 1.5, view = 9; // start close on the base, like a first Clash base
      const camera = new THREE.OrthographicCamera(-view, view, view * H / W, -view * H / W, 0.1, 200);
      const target = center.clone();
      const place = () => {
        camera.position.set(target.x + 30, 26, target.z + 30);
        camera.lookAt(target);
        camera.zoom = zoom; camera.updateProjectionMatrix();
      };
      place();

      scene.add(new THREE.HemisphereLight(0xffffff, 0xb9e08f, 1.5));
      const sun = new THREE.DirectionalLight(0xffffff, 1.6);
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
      const Box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

      // Ground: locked grass around a checkered base, like a first Clash base on a bigger map.
      add(Box(MAP, 0.4, MAP), C.grass, MAP / 2, -0.2, MAP / 2, scene, false);
      add(Box(BASE + 0.6, 0.12, BASE + 0.6), C.edge, BASE_START + BASE / 2, 0.02, BASE_START + BASE / 2, scene, false);
      const tile = keep(Box(0.98, 0.1, 0.98));
      for (let x = 0; x < BASE; x++) for (let z = 0; z < BASE; z++) {
        const m = new THREE.Mesh(tile, mat((x + z) % 2 ? C.tileB : C.tileA));
        m.position.set(BASE_START + x + 0.5, 0.1, BASE_START + z + 0.5);
        m.receiveShadow = q.shadows;
        scene.add(m);
      }
      for (const o of scenery()) {
        if (o.kind === 'tree') {
          add(new THREE.CylinderGeometry(0.1, 0.14, 0.6, 6), C.woodDark, o.x + 0.5, 0.3, o.z + 0.5);
          add(new THREE.IcosahedronGeometry(0.45, 0), (o.x + o.z) % 3 ? C.leaf : C.leaf2, o.x + 0.5, 0.85, o.z + 0.5);
        } else add(new THREE.DodecahedronGeometry(0.32, 0), C.stone, o.x + 0.5, 0.2, o.z + 0.5);
      }

      // Buildings: chunky toy shapes. Each returns a group sitting on its footprint.
      const roof = (w, d, h, c, g, y) => { const m = add(new THREE.ConeGeometry(Math.max(w, d) * 0.75, h, 4), c, 0, y + h / 2, 0, g); m.rotation.y = Math.PI / 4; m.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); };
      const BUILD = {
        hut: (g, w, d) => { add(Box(w * 0.7, 0.9, d * 0.7), C.cream, 0, 0.45, 0, g); roof(w * 0.8, d * 0.8, 0.7, C.red, g, 0.9); add(Box(0.3, 0.5, 0.05), C.woodDark, 0, 0.25, d * 0.35 + 0.01, g); },
        garden: (g, w, d) => { for (let i = 0; i < 3; i++) { add(Box(0.8, 0.25, d * 0.8), C.wood, -w / 2 + 0.5 + i, 0.13, 0, g); for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(0.12, 6, 5), k % 2 ? C.orange : C.leaf2, -w / 2 + 0.5 + i, 0.32, -0.5 + k * 0.5, g); } },
        well: (g) => { add(new THREE.CylinderGeometry(0.35, 0.38, 0.4, 10), C.stone, 0, 0.2, 0, g); add(Box(0.06, 0.6, 0.06), C.woodDark, -0.3, 0.6, 0, g); add(Box(0.06, 0.6, 0.06), C.woodDark, 0.3, 0.6, 0, g); roof(0.8, 0.6, 0.3, C.red, g, 0.85); },
        court: (g, w, d) => { add(Box(w * 0.95, 0.06, d * 0.9), C.orange, 0, 0.05, 0, g, false); add(Box(0.06, 0.07, d * 0.9), C.white, 0, 0.06, 0, g, false); add(Box(0.08, 1.3, 0.08), C.dark, w / 2 - 0.2, 0.65, 0, g); add(Box(0.05, 0.4, 0.6), C.white, w / 2 - 0.3, 1.2, 0, g); },
        shop: (g, w, d) => { add(Box(w * 0.85, 1.0, d * 0.85), C.cream, 0, 0.5, 0, g); for (let i = 0; i < 4; i++) add(Box(w * 0.22, 0.1, 0.5), i % 2 ? C.white : C.red, -w * 0.32 + i * w * 0.21, 1.0, d * 0.45, g); add(Box(w * 0.9, 0.12, d * 0.9), C.red, 0, 1.06, 0, g); add(Box(0.5, 0.35, 0.05), C.glass, -0.25, 0.55, d * 0.43, g); },
        gym: (g, w, d) => { add(Box(w * 0.9, 1.3, d * 0.9), C.green, 0, 0.65, 0, g); add(Box(w * 0.92, 0.18, d * 0.92), C.lime, 0, 1.3, 0, g); add(Box(1.1, 0.12, 0.12), C.cream, 0, 1.7, 0, g); add(Box(0.18, 0.45, 0.45), C.cream, -0.55, 1.7, 0, g); add(Box(0.18, 0.45, 0.45), C.cream, 0.55, 1.7, 0, g); add(Box(0.6, 0.8, 0.05), C.glass, 0, 0.4, d * 0.45 + 0.01, g); },
        park: (g, w, d) => { add(Box(w * 0.95, 0.08, d * 0.95), C.leaf2, 0, 0.06, 0, g, false); for (const [x, z] of [[-0.4, -0.7], [0.4, 0.6]]) { add(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 6), C.woodDark, x, 0.3, z, g); add(new THREE.IcosahedronGeometry(0.42, 0), C.leaf, x, 0.8, z, g); } add(Box(0.8, 0.1, 0.25), C.wood, 0.3, 0.3, -0.3, g); },
        school: (g, w, d) => { add(Box(w * 0.85, 1.0, d * 0.75), 0xe3b26b, 0, 0.5, 0, g); roof(w * 0.9, d * 0.8, 0.6, C.woodDark, g, 1.0); for (const x of [-0.8, 0.8]) add(Box(0.35, 0.3, 0.05), C.glass, x, 0.6, d * 0.38 + 0.01, g); },
        stage: (g, w, d) => { add(Box(w * 0.9, 0.35, d * 0.8), C.wood, 0, 0.18, 0, g); add(Box(0.12, 1.3, 0.12), C.red, -w * 0.4, 0.95, -d * 0.35, g); add(Box(0.12, 1.3, 0.12), C.red, w * 0.4, 0.95, -d * 0.35, g); add(Box(w * 0.9, 0.18, 0.15), C.orange, 0, 1.6, -d * 0.35, g); },
        tower: (g) => { add(Box(0.7, 2.2, 0.7), C.stone, 0, 1.1, 0, g); roof(0.9, 0.9, 0.7, C.green, g, 2.2); add(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), C.white, 0, 1.75, 0.36, g).rotation.x = Math.PI / 2; },
      };
      const pickables = [];
      for (const b of layout(town)) {
        const g = new THREE.Group();
        g.position.set(b.x + b.w / 2, 0.15, b.z + b.d / 2);
        if (b.open) BUILD[b.id](g, b.w, b.d);
        else { // locked: a faint lime plate shows where it will go
          const plate = new THREE.Mesh(keep(Box(b.w * 0.9, 0.04, b.d * 0.9)), keep(new THREE.MeshBasicMaterial({ color: C.lime, transparent: true, opacity: 0.35 })));
          plate.position.y = 0.04; g.add(plate);
        }
        g.traverse((o) => { o.userData.building = b; });
        scene.add(g);
        pickables.push(g);
      }

      // Kara the carabao (coach) and the player's avatar. Muscle sizes come from real training.
      const spot = standSpot(layout(town));
      const kara = new THREE.Group();
      add(Box(0.55, 0.4, 0.8), C.kara, 0, 0.45, 0, kara);
      add(Box(0.45, 0.4, 0.4), C.kara, 0, 0.7, 0.45, kara);
      add(Box(0.47, 0.08, 0.42), C.lime, 0, 0.85, 0.45, kara);
      for (const s of [-1, 1]) { const h = add(new THREE.ConeGeometry(0.07, 0.35, 5), C.horn, s * 0.3, 0.95, 0.45, kara); h.rotation.z = -s * 1.1; add(Box(0.1, 0.3, 0.1), C.kara, s * 0.18, 0.15, 0.25, kara); add(Box(0.1, 0.3, 0.1), C.kara, s * 0.18, 0.15, -0.25, kara); }
      add(Box(0.3, 0.18, 0.08), C.stone, 0, 0.62, 0.66, kara);
      kara.position.set(spot.x + 0.9, 0.15, spot.z);
      kara.rotation.y = -0.6;
      scene.add(kara);

      const me = new THREE.Group();
      const k = (g) => 1 + 0.7 * (sizes[g]?.size || 0); // 1× untrained, up to 1.7× fully trained
      const woman = avatar === 'woman';
      const skin = 0xd9a77c, shirt = C.lime, shorts = C.green, hair = 0x2b1e16;
      const sh = (woman ? 0.17 : 0.2) * Math.max(k('shoulders'), k('back') * 0.95);
      const torso = add(new THREE.CapsuleGeometry(0.17 * Math.max(k('chest'), k('back')) * (woman ? 0.92 : 1), 0.32, 4, 10), shirt, 0, 1.0, 0, me);
      torso.scale.z = 0.7;
      add(new THREE.CapsuleGeometry(0.13 * k('core'), 0.12, 4, 10), shorts, 0, 0.72, 0, me).scale.z = 0.75;
      add(new THREE.SphereGeometry(0.15, 12, 10), skin, 0, 1.43, 0, me);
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
        add(Box(0.11, 0.07, 0.2), C.dark, s * 0.09 * k('legs'), 0.06, 0.04, me);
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
        const flex = Math.max(0, Math.sin(t * 0.9)) ** 3; // every few seconds: a proud double-biceps
        for (const [arm, s] of arms) arm.rotation.z = s * flex * 2.4;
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
          g.scale.set(1 + 0.12 * w, 1 + 0.22 * w, 1 + 0.12 * w);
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
        const s = (2 * view) / (W * zoom);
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
          onPick(hit ? hit.object.userData.building : null);
        }
      };
      const onWheel = (e) => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.1 : 0.9)); };
      el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);
      el.addEventListener('wheel', onWheel, { passive: false });

      api.current = {
        zoomBy: (f) => setZoom(zoom * f),
        home: () => { target.copy(center); zoom = 1.5; place(); render(); },
        dispose: () => {
          stopLoop();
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
      </div>
    </div>
  );
}
