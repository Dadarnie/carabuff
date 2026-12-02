// Home backdrop: a soft 3D gym (three.js, lazy-loaded) with people training on machines and Kara coaching.
// It fills the screen behind the dashboard; the UI floats on top. Rounded shapes, our own art, no model files.
// A runner on a treadmill, a bench press and a lat pulldown loop. Static with reduced motion; pauses when hidden.
import { useEffect, useRef } from 'react';
import { pickQuality } from '../engine/rig3d.js';
import { attachKara, flexKara } from './karaModel.js';
import { toonKit } from './toon.js';

// Bright, warm cartoon palette (wood floor, mint walls, saturated equipment), cel-shaded with toon.js.
const C = {
  // Iron & Volt: a moody industrial gym (charcoal walls, rubber floor, a glowing volt stripe), people in bright kit.
  bg: 0x14171c, floor: 0x2c3038, mat: 0x1b1e23, wall: 0x262a32, stripe: 0xc8ff00, win: 0x8fb4d9, metal: 0x7d8790,
  steel: 0xd3dae2, dark: 0x1b1e23, orange: 0xff7a1a, green: 0x3b82ff, lime: 0xc8ff00, kara: 0x4a4e55, horn: 0xfbf1df,
  stone: 0xa39e96, leaf: 0x47a83a, pot: 0xe58e4f,
};
const SKIN = [0xc98b63, 0x8d5a3b, 0xe3b48c];

export default function GymBackdrop3D({ onFail }) {
  const box = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let dispose = null;
    Promise.all([import('three'), import('three/addons/geometries/RoundedBoxGeometry.js')]).then(([THREE, { RoundedBoxGeometry }]) => {
      if (cancelled || !box.current) return;
      const q = pickQuality(navigator, window.devicePixelRatio || 1);
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: q.level !== 'low' }); } catch { onFail?.(); return; }
      const el = renderer.domElement;
      box.current.appendChild(el);
      renderer.setPixelRatio(q.pixelRatio);
      renderer.shadowMap.enabled = q.shadows;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const keep = [];
      const K = (x) => { keep.push(x); return x; };
      const mats = {};
      const toon = toonKit(THREE, K);
      const mat = toon.mat;
      const RB = (w, h, d, r = 0.22) => new RoundedBoxGeometry(w, h, d, q.level === 'low' ? 1 : 3, Math.min(w, h, d) * r);
      const cap = (r, len) => new THREE.CapsuleGeometry(r, len, 4, 12);
      const add = (geo, c, x, y, z, parent) => {
        const m = new THREE.Mesh(K(geo), typeof c === 'number' ? mat(c) : c);
        m.position.set(x, y, z);
        m.castShadow = q.shadows; m.receiveShadow = q.shadows;
        parent.add(m);
        return m;
      };

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(C.bg);
      scene.fog = new THREE.Fog(C.bg, 16, 28);
      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);

      scene.add(new THREE.HemisphereLight(0xdfe7f2, 0x1a1d22, 1.5));
      const sun = new THREE.DirectionalLight(0xffffff, 2.6);
      sun.position.set(4, 9, 6);
      sun.castShadow = q.shadows;
      if (q.shadows) {
        sun.shadow.mapSize.set(q.level === 'high' ? 2048 : 1024, q.level === 'high' ? 2048 : 1024);
        Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
        sun.shadow.radius = 4;
      }
      scene.add(sun);

      // Room: floor, back wall with windows and a lime stripe, rubber mats.
      add(RB(16, 0.3, 12, 0.05), C.floor, 0, -0.15, 0, scene);
      add(RB(16, 14, 0.3, 0.05), C.wall, 0, 7, -4.4, scene); // tall wall: fills the screen top under the HUD (no empty band)
      const glow = K(new THREE.MeshStandardMaterial({ color: C.stripe, emissive: C.stripe, emissiveIntensity: 0.9 }));
      add(RB(16, 0.3, 0.34, 0.3), glow, 0, 1.3, -4.2, scene);
      const voltLight = new THREE.PointLight(0xc8ff00, 6, 9, 2); voltLight.position.set(0, 1.6, -3.4); scene.add(voltLight);
      const glass = K(new THREE.MeshStandardMaterial({ color: C.win, emissive: 0x6f95bd, emissiveIntensity: 0.55, roughness: 0.3 }));
      for (const x of [-4.4, 0, 4.4]) { add(RB(3, 1.9, 0.12, 0.3), glass, x, 3.7, -4.22, scene); add(RB(3, 1.6, 0.12, 0.3), glass, x, 6.4, -4.22, scene); }
      add(RB(16, 0.35, 0.4, 0.05), C.dark, 0, 5.05, -4.2, scene); // steel beam between window rows

      // A human with jointed limbs. Returns the joints so poses can be animated.
      const human = ({ skin, shirt, shorts = C.dark, hair = 0x2b1e16, woman = false }) => {
        const g = new THREE.Group();
        const hips = new THREE.Group(); hips.position.y = 0.95; g.add(hips);
        add(cap(0.16, 0.12), shorts, 0, 0.02, 0, hips);
        const chest = new THREE.Group(); chest.position.y = 0.1; hips.add(chest);
        add(cap(woman ? 0.18 : 0.2, 0.3), shirt, 0, 0.3, 0, chest).scale.z = 0.72;
        const head = new THREE.Group(); head.position.y = 0.74; chest.add(head);
        add(new THREE.SphereGeometry(0.15, 16, 12), skin, 0, 0, 0, head);
        add(new THREE.SphereGeometry(0.157, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), hair, 0, 0.03, -0.01, head);
        if (woman) add(cap(0.05, 0.2), hair, 0, -0.08, -0.15, head);
        const limb = (parent, x, y, upper, lower, r, c1, c2) => {
          const a = new THREE.Group(); a.position.set(x, y, 0); parent.add(a);
          add(cap(r, upper), c1, 0, -upper / 2 - r * 0.4, 0, a);
          const b = new THREE.Group(); b.position.y = -upper - r * 0.5; a.add(b);
          add(cap(r * 0.88, lower), c2, 0, -lower / 2 - r * 0.4, 0, b);
          const end = new THREE.Object3D(); end.position.y = -lower - r; b.add(end);
          return [a, b, end];
        };
        const arms = [-1, 1].map((s) => limb(chest, s * 0.27, 0.52, 0.24, 0.22, 0.06, skin, skin));
        const legs = [-1, 1].map((s) => limb(hips, s * 0.1, 0, 0.34, 0.34, 0.08, shorts, skin));
        for (const [, knee] of legs) add(RB(0.13, 0.08, 0.26), C.dark, 0, -0.44, 0.05, knee);
        return { g, hips, chest, arms, legs };
      };
      const barbell = (len, plate) => {
        const b = new THREE.Group();
        add(new THREE.CylinderGeometry(0.025, 0.025, len, 10), C.steel, 0, 0, 0, b).rotation.z = Math.PI / 2;
        if (plate) for (const s of [-1, 1]) add(new THREE.CylinderGeometry(plate, plate, 0.07, 20), C.dark, s * (len / 2 - 0.12), 0, 0, b).rotation.z = Math.PI / 2;
        scene.add(b);
        return b;
      };
      // Put a bar between two hands (world space).
      const A = new THREE.Vector3(), B = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
      const holdBar = (bar, h1, h2) => {
        h1.getWorldPosition(A); h2.getWorldPosition(B);
        bar.position.copy(A).add(B).multiplyScalar(0.5);
        bar.quaternion.setFromUnitVectors(X, B.sub(A).normalize());
      };

      // 1) Treadmill runner (back left).
      const tread = new THREE.Group(); tread.position.set(-1.6, 0, -2.3); tread.rotation.y = 0.45; scene.add(tread);
      add(RB(2.1, 0.2, 0.85), C.metal, 0, 0.1, 0, tread);
      add(RB(1.85, 0.04, 0.7, 0.5), C.mat, 0, 0.21, 0, tread);
      for (const z of [-0.36, 0.36]) add(RB(0.07, 1.15, 0.07, 0.4), C.metal, 1.0, 0.75, z, tread);
      add(RB(0.2, 0.24, 0.85), C.dark, 1.02, 1.3, 0, tread);
      const runner = human({ skin: SKIN[0], shirt: C.green });
      runner.g.position.set(-0.1, 0.22, 0); runner.g.rotation.y = Math.PI / 2; tread.add(runner.g);

      // 2) Bench press (middle). The lifter lies along the bench, face up.
      const bench = new THREE.Group(); bench.position.set(0.25, 0, -0.5); bench.rotation.y = -1.05; scene.add(bench);
      add(RB(0.48, 0.12, 1.5), C.dark, 0, 0.45, 0, bench);
      for (const z of [-0.55, 0.55]) add(RB(0.1, 0.4, 0.1, 0.4), C.metal, 0, 0.2, z, bench);
      for (const x of [-0.6, 0.6]) { add(RB(0.08, 1.35, 0.08, 0.4), C.metal, x, 0.68, -0.6, bench); add(RB(0.16, 0.06, 0.12), C.metal, x, 1.2, -0.52, bench); }
      add(RB(1.4, 0.08, 0.5, 0.3), C.metal, 0, 0.04, -0.6, bench);
      const lifter = human({ skin: SKIN[1], shirt: C.orange });
      lifter.g.rotation.x = -Math.PI / 2; lifter.g.position.set(0, 0.62, 1.2); bench.add(lifter.g);
      for (const [hip, knee] of lifter.legs) { hip.rotation.x = 0.35; knee.rotation.x = 1.25; }
      const benchBar = barbell(1.6, 0.21);

      // 3) Lat pulldown (back right). Seated, facing the room.
      const pull = new THREE.Group(); pull.position.set(1.45, 0, -2.6); pull.rotation.y = -0.45; scene.add(pull);
      add(RB(0.16, 2.7, 0.16, 0.4), C.metal, 0, 1.35, -0.5, pull);
      add(RB(0.14, 0.14, 0.9, 0.4), C.metal, 0, 2.62, -0.1, pull);
      add(new THREE.SphereGeometry(0.08, 12, 10), C.dark, 0, 2.52, 0.3, pull);
      add(RB(0.55, 0.1, 0.5), C.dark, 0, 0.5, 0.05, pull);
      add(RB(0.1, 0.45, 0.1, 0.4), C.metal, 0, 0.25, 0.05, pull);
      add(RB(0.55, 0.13, 0.15), C.dark, 0, 0.82, 0.42, pull);
      const puller = human({ skin: SKIN[2], shirt: C.lime, woman: true, hair: 0x5a3a22 });
      puller.g.position.set(0, -0.38, 0.05); pull.add(puller.g);
      for (const [hip, knee] of puller.legs) { hip.rotation.x = -Math.PI / 2; knee.rotation.x = Math.PI / 2; }
      const pullBar = barbell(1.1, 0);
      const pulley = new THREE.Object3D(); pulley.position.set(0, 2.5, 0.3); pull.add(pulley);
      const cable = add(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), C.steel, 0, 0, 0, scene);

      // Dumbbell rack on the back wall, kettlebells, plants.
      const rack = new THREE.Group(); rack.position.set(0, 0, -3.7); scene.add(rack);
      add(RB(2.6, 0.08, 0.5, 0.4), C.metal, 0, 0.4, 0, rack); add(RB(2.6, 0.08, 0.5, 0.4), C.metal, 0, 0.8, 0, rack);
      for (const x of [-1.2, 1.2]) add(RB(0.08, 0.85, 0.5, 0.4), C.metal, x, 0.42, 0, rack);
      for (let i = 0; i < 6; i++) for (const y of [0.52, 0.92]) {
        const db = new THREE.Group(); db.position.set(-1 + i * 0.4, y, 0); rack.add(db);
        add(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), C.steel, 0, 0, 0, db).rotation.z = Math.PI / 2;
        for (const s of [-1, 1]) add(RB(0.08, 0.15, 0.15, 0.35), i % 2 ? C.dark : C.green, s * 0.13, 0, 0, db);
      }
      for (const [x, z, c] of [[-0.9, 0.9, C.orange], [-0.55, 1.05, C.dark]]) {
        add(new THREE.SphereGeometry(0.16, 16, 12), c, x, 0.16, z, scene);
        add(new THREE.TorusGeometry(0.09, 0.025, 8, 16, Math.PI), c, x, 0.3, z, scene);
      }
      for (const x of [-3.4, 3.4]) {
        add(RB(0.5, 0.5, 0.5, 0.3), C.pot, x, 0.25, -3.6, scene);
        for (const [dx, dy, r] of [[0, 0.95, 0.42], [0.2, 1.3, 0.3], [-0.18, 1.25, 0.28]]) add(new THREE.IcosahedronGeometry(r, 1), C.leaf, x + dx, dy, -3.6, scene);
      }

      // More gym (2026-11-30): ceiling light bars, a mirror wall, plate stacks and a swinging punching bag.
      const lightM = K(new THREE.MeshBasicMaterial({ color: 0xeaf6ff }));
      // ceiling light bars removed: they showed as white stripes behind the HUD (owner). Wall lamps instead.
      for (const x of [-6, 6]) { const lamp = new THREE.Mesh(K(new THREE.BoxGeometry(0.25, 1.2, 0.1)), lightM); lamp.position.set(x, 3.2, -4.2); scene.add(lamp); }
      const mirror = K(new THREE.MeshStandardMaterial({ color: 0x9fb4c8, metalness: 0.6, roughness: 0.15, emissive: 0x1a2430 }));
      add(RB(4.6, 1.9, 0.06, 0.2), mirror, 0, 2.35, -4.22, scene);
      for (const [x, n] of [[-3.3, 5], [3.2, 4]]) for (let i = 0; i < n; i++) add(new THREE.CylinderGeometry(0.32 - i * 0.03, 0.32 - i * 0.03, 0.07, 20), i % 2 ? C.dark : 0x3a3f48, x, 0.04 + i * 0.075, -1.2, scene);
      const bag = new THREE.Group(); bag.position.set(3.3, 3.6, 0.2); scene.add(bag);
      add(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6), C.steel, 0, -0.35, 0, bag);
      add(new THREE.CapsuleGeometry(0.28, 0.9, 6, 14), 0xc0262d, 0, -1.25, 0, bag);
      add(new THREE.CylinderGeometry(0.29, 0.29, 0.06, 16), C.dark, 0, -0.95, 0, bag);

      // Kara the coach, front left, cheering the room on.
      const kara = new THREE.Group(); kara.position.set(-1.0, 0, 0.55); kara.rotation.y = 0.55; kara.scale.setScalar(1.35); scene.add(kara);
      add(RB(0.55, 0.42, 0.8), C.kara, 0, 0.47, 0, kara);
      const boxHead = kara; // simple stand-in until the 3D model loads (or if it can't)
      add(RB(0.46, 0.42, 0.42), C.kara, 0, 0.74, 0.45, boxHead);
      add(RB(0.48, 0.09, 0.44, 0.3), C.stripe, 0, 0.9, 0.45, boxHead);
      add(RB(0.3, 0.18, 0.1), C.stone, 0, 0.64, 0.68, boxHead);
      for (const s of [-1, 1]) {
        add(new THREE.ConeGeometry(0.07, 0.36, 8), C.horn, s * 0.31, 0.99, 0.45, boxHead).rotation.z = -s * 1.1;
        for (const z of [-0.26, 0.26]) add(RB(0.11, 0.32, 0.11, 0.4), C.kara, s * 0.18, 0.16, z, kara);
        add(new THREE.SphereGeometry(0.045, 10, 8), 0x111111, s * 0.12, 0.82, 0.66, boxHead);
      }
      let karaArms = null;
      const cancelHead = attachKara(kara, { scale: 0.6 }, { shadows: q.shadows, onReady: ({ model, arms }) => { toon.toonify(model); karaArms = arms; } });

      // Camera: wide enough to show the three stations on a tall phone screen.
      const frame = () => {
        const W = box.current?.clientWidth || 375, H = box.current?.clientHeight || 812;
        renderer.setSize(W, H, false);
        el.style.width = '100%'; el.style.height = '100%';
        const aspect = W / H, hfov = 52 * Math.PI / 180;
        camera.aspect = aspect;
        camera.fov = Math.min(80, 2 * Math.atan(Math.tan(hfov / 2) / aspect) * 180 / Math.PI);
        camera.position.set(0, 3.7, 7.4);
        camera.lookAt(0, 1.2, -1.2);
        // Shift the picture up so the people sit in the open middle band, between the top bar and today's card.
        camera.setViewOffset(W, H, 0, Math.round(H * 0.17), W, H);
        camera.updateProjectionMatrix();
      };
      frame();

      // Poses for time t (seconds).
      const pose = (t) => {
        const r = t * 8.5;
        runner.hips.position.y = 0.95 + Math.abs(Math.sin(r)) * 0.05;
        runner.legs.forEach(([hip, knee], i) => { const p = r + i * Math.PI; hip.rotation.x = Math.sin(p) * 0.7; knee.rotation.x = 0.35 + Math.max(0, Math.sin(p + 1.2)) * 1.0; });
        runner.arms.forEach(([sh, el2], i) => { sh.rotation.x = -Math.sin(r + i * Math.PI) * 0.65; el2.rotation.x = -1.3; });
        const k = (1 - Math.cos(t * 2.6)) / 2; // bench: 0 = arms locked out, 1 = bar at chest
        lifter.arms.forEach(([sh, el2]) => { sh.rotation.x = -Math.PI / 2 + 1.05 * k; el2.rotation.x = -1.05 * k; });
        const p2 = (1 - Math.cos(t * 2.2 + 1)) / 2; // pulldown: 0 = arms up, 1 = bar at chest
        puller.arms.forEach(([sh, el2], i) => { const s = i ? 1 : -1; sh.rotation.z = s * (Math.PI - 1.35 * p2); el2.rotation.z = -s * 1.9 * p2; });
        kara.position.y = Math.abs(Math.sin(t * 2.4)) * 0.04;
        bag.rotation.z = Math.sin(t * 1.6) * 0.12; bag.rotation.x = Math.cos(t * 1.3) * 0.06; // someone just hit it
        flexKara(karaArms, Math.max(0, Math.sin(t * 0.8)) ** 3); // a proud double-biceps every few seconds
        scene.updateMatrixWorld();
        holdBar(benchBar, lifter.arms[0][2], lifter.arms[1][2]);
        holdBar(pullBar, puller.arms[0][2], puller.arms[1][2]);
        pulley.getWorldPosition(A); B.copy(pullBar.position);
        cable.position.copy(A).add(B).multiplyScalar(0.5);
        cable.scale.y = A.distanceTo(B);
        cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
      };

      const render = () => renderer.render(scene, camera);
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const t0 = performance.now();
      let raf = 0, last = 0;
      const step = q.level === 'low' ? 1000 / 30 : 0; // low-end phones: 30 fps
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        if (now - last < step) return;
        last = now;
        pose((now - t0) / 1000);
        render();
      };
      const start = () => { if (!reduce && !raf && !document.hidden) raf = requestAnimationFrame(loop); };
      const stop = () => { cancelAnimationFrame(raf); raf = 0; };
      const onVis = () => (document.hidden ? stop() : start());
      document.addEventListener('visibilitychange', onVis);
      const ro = new ResizeObserver(() => { frame(); render(); });
      ro.observe(box.current);

      pose(0.6); render();
      requestAnimationFrame(() => el.classList.add('ready'));
      start();

      dispose = () => {
        stop(); ro.disconnect(); cancelHead();
        document.removeEventListener('visibilitychange', onVis);
        keep.forEach((x) => x.dispose());
        renderer.dispose(); renderer.forceContextLoss(); el.remove();
      };
    }).catch(() => onFail?.());
    return () => { cancelled = true; dispose?.(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={box} className="gym3d" />;
}
