// F24 3D demo: Kara the carabao, capsule body plus a carabao head, built in code (no model files). Drag to rotate, tap a part.
// three.js loads only when this opens, so the rest of the app stays small. It renders only when
// something changes (t or the camera), so it costs nothing while paused, and it cleans up on close.
import { useEffect, useRef, useState } from 'react';
import { frame3d, partInfo, pickQuality, PARTS, to3 } from '../engine/rig3d.js';
import { GROUND } from '../engine/rig.js';
import { BY_ID } from '../data/exercises.js';


export default function Demo3D({ id, demo, t, hl = {}, onFail }) {
  const box = useRef(null);
  const api = useRef(null); // { update(t), dispose() }
  const [info, setInfo] = useState('Drag to turn, or pick a view. Tap a body part.');
  const [view, setView] = useState('angle');

  useEffect(() => {
    let cancelled = false;
    import('three').then((THREE) => {
      if (cancelled || !box.current) return;
      const q = pickQuality(navigator, window.devicePixelRatio || 1);
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: q.level !== 'low', alpha: true }); } catch { onFail(); return; }
      const size = Math.min(300, box.current.clientWidth || 280);
      renderer.setPixelRatio(q.pixelRatio);
      renderer.setSize(size, size);
      renderer.shadowMap.enabled = q.shadows;
      box.current.prepend(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20);
      const target = new THREE.Vector3(0, 1.05, 0);
      let theta = 0.35;
      const place = () => { camera.position.set(5.2 * Math.sin(theta), 1.7, 5.2 * Math.cos(theta)); camera.lookAt(target); };
      place();
      scene.add(new THREE.HemisphereLight(0xffffff, 0x9fbf8a, 1.6));
      const sun = new THREE.DirectionalLight(0xffffff, 1.4);
      sun.position.set(1.5, 3, 2);
      sun.castShadow = q.shadows;
      sun.shadow.mapSize.set(512, 512);
      scene.add(sun);

      const disposables = [];
      const mat = (c) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }); disposables.push(m); return m; };
      const near = mat(0x4a4e55), far = mat(0x9a9ea4), lime = mat(0xa6e07a), propM = mat(0x9aa39a), dark = mat(0x2b2e33);
      const main = mat(0x7cc24e), helper = mat(0xc9e8a6);
      const colorFor = (pid, z) => { const h = hl[pid.replace(/2$/, '')]; return h === 'main' ? main : h === 'helper' ? helper : z < 0 ? far : near; };
      const ground = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), mat(0xd9e8c8));
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);

      const UP = new THREE.Vector3(0, 1, 0);
      const parts = PARTS.map(([pid, , , z, r, len]) => { // z = side: +1 near, -1 far
        const geo = new THREE.CapsuleGeometry(r * 0.01, len * 0.01, 4, q.level === 'low' ? 8 : 14);
        const m = new THREE.Mesh(geo, colorFor(pid, z));
        m.castShadow = q.shadows;
        m.userData.part = pid;
        scene.add(m);
        disposables.push(geo);
        return m;
      });
      // Kara's carabao head (built facing +x, up +y): muzzle, nostrils, eyes, ears, crescent horns, lime headband.
      const head = new THREE.Group();
      const part = (geo, m, x, y, z, sc) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (sc) o.scale.set(...sc); o.castShadow = q.shadows; o.userData.part = 'head'; head.add(o); disposables.push(geo); return o; };
      const horn = mat(0xf1e4cc), muzzle = mat(0x8e949c), white = mat(0xffffff), ear = mat(0x3a3e45);
      part(new THREE.SphereGeometry(0.13, 20, 16), near, 0, 0, 0, [1.05, 0.95, 0.95]);
      part(new THREE.SphereGeometry(0.085, 16, 12), muzzle, 0.11, -0.035, 0, [1, 0.85, 1.15]);
      for (const s of [-1, 1]) {
        part(new THREE.SphereGeometry(0.014, 8, 6), dark, 0.19, -0.02, s * 0.035);
        part(new THREE.SphereGeometry(0.03, 10, 8), white, 0.085, 0.04, s * 0.085);
        part(new THREE.SphereGeometry(0.016, 8, 6), dark, 0.11, 0.045, s * 0.09);
        part(new THREE.SphereGeometry(0.05, 10, 8), ear, -0.03, 0.02, s * 0.14, [0.5, 0.35, 1]);
        // carabao horns: wide, nearly flat out to the side, then sweeping back and up in a crescent
        const h1 = part(new THREE.CylinderGeometry(0.03, 0.045, 0.22, 10), horn, -0.02, 0.08, s * 0.2); h1.rotation.x = s * 1.45;
        const h2 = part(new THREE.CylinderGeometry(0.022, 0.03, 0.14, 10), horn, -0.07, 0.12, s * 0.33); h2.rotation.x = s * 0.9; h2.rotation.z = 0.9;
        const h3 = part(new THREE.ConeGeometry(0.022, 0.12, 10), horn, -0.15, 0.18, s * 0.35); h3.rotation.x = s * 0.2; h3.rotation.z = 1.2;
      }
      const bandGeo = new THREE.TorusGeometry(0.125, 0.022, 8, 24);
      const band = new THREE.Mesh(bandGeo, lime); band.rotation.x = Math.PI / 2; band.rotation.z = 0.2; band.position.y = 0.04; head.add(band); disposables.push(bandGeo);
      head.userData.part = 'head';
      scene.add(head);

      // Trial (owner review first): an anatomical, muscular body with Kara's carabao head, on Back squat only.
      // Each segment is a group of muscle shapes (built along +y = the bone, +x = the front), placed on the rig every frame.
      const RICH = false; // capsule stand-in only until the Kara model (kara_hero.glb) loads
      const rich = [];
      let shorts = null, waist = null, tail = null, tuft = null;
      if (RICH) {
        head.scale.setScalar(1.15);
        const fur = mat(0x5a5f68), furLight = mat(0x6e747e), hoof = dark;
        // the plain capsules stay as the solid limb under the muscles (no gaps at the joints), in fur unless highlighted
        parts.forEach((m) => { if (m.material === near) m.material = fur; else if (m.material === far) m.material = furLight; m.scale.x = m.scale.z = 0.9; });
        const E = (g, m, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(sphere, m); o.position.set(x, y, z); o.scale.set(rx, ry, rz); o.castShadow = q.shadows; o.userData.part = g.userData.part; g.add(o); return o; };
        const sphere = new THREE.SphereGeometry(1, 20, 14); disposables.push(sphere);
        const MUSCLES = {
          torso: (g, m, s) => { // V-taper: narrow waist, wide lats, big chest and traps, six-pack
            E(g, fur, 0, 0.32, 0, 0.12, 0.2, 0.15); E(g, fur, -0.01, 0.62, 0, 0.14, 0.24, 0.24); E(g, fur, -0.04, 0.98, 0, 0.09, 0.09, 0.17);
            for (const z of [-1, 1]) { E(g, m, 0.08, 0.8, z * 0.085, 0.075, 0.085, 0.1); E(g, fur, -0.05, 0.62, z * 0.15, 0.08, 0.22, 0.09); }
            for (const y of [0.26, 0.4, 0.54]) for (const z of [-1, 1]) E(g, m === fur ? furLight : m, 0.105, y, z * 0.045, 0.03, 0.055, 0.04);
          },
          upperArm: (g, m) => { E(g, fur, 0, 0.08, 0, 0.1, 0.12, 0.1); E(g, m, 0.04, 0.55, 0, 0.065, 0.24, 0.065); E(g, fur, -0.04, 0.45, 0, 0.07, 0.3, 0.07); },
          forearm: (g, m) => { E(g, m, 0, 0.3, 0, 0.06, 0.3, 0.055); E(g, fur, 0, 0.75, 0, 0.04, 0.2, 0.04); E(g, fur, 0, 1.0, 0, 0.055, 0.06, 0.05); },
          thigh: (g, m) => { E(g, m, 0.04, 0.45, 0, 0.1, 0.4, 0.1); E(g, m, 0.04, 0.82, -0.03, 0.065, 0.1, 0.06); E(g, fur, -0.04, 0.5, 0, 0.08, 0.38, 0.085); E(g, fur, 0, 0.12, 0, 0.11, 0.12, 0.11); },
          shin: (g, m) => { E(g, m, -0.035, 0.32, 0, 0.075, 0.26, 0.07); const h = E(g, hoof, 0.02, 1.02, 0, 0.065, 0.04, 0.06); h.userData.hoof = true; },
        };
        parts.forEach((m) => { const pid = m.userData.part, kind = pid.replace(/2$/, ''); const g = new THREE.Group(); g.userData.part = pid; MUSCLES[kind]?.(g, m.material === near || m.material === far ? (pid.endsWith('2') ? furLight : fur) : m.material); scene.add(g); rich.push(g); });
        shorts = new THREE.Mesh(sphere, mat(0x0f5c45)); shorts.castShadow = q.shadows; scene.add(shorts);
        waist = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.02, 6, 24), lime); scene.add(waist); disposables.push(waist.geometry);
        tail = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.018, 0.3, 8), fur); scene.add(tail); disposables.push(tail.geometry);
        tuft = new THREE.Mesh(sphere, dark); tuft.scale.set(0.035, 0.06, 0.035); scene.add(tuft);
      }

      // Equipment, same as the 2D view.
      const propMeshes = [];
      const addProp = (geo, m, at, rot) => {
        const mesh = new THREE.Mesh(geo, m);
        mesh.userData.at = at;
        if (rot) mesh.rotation.set(...rot);
        scene.add(mesh); propMeshes.push(mesh); disposables.push(geo);
        return mesh;
      };
      const wood = mat(0xb5833a), bandM = mat(0xe0663a), lineGeo = new THREE.CylinderGeometry(1, 1, 1, 8); disposables.push(lineGeo);
      const box3 = (w, h, d, m, x, y, z = 0) => { const o = addProp(new THREE.BoxGeometry(w, h, d), m); o.position.set(...to3([x, y], z)); return o; };
      const legs = (x0, x1, top, m, d = 0.14) => { for (const x of [x0, x1]) for (const z of [-d, d]) box3(0.04, (GROUND - top) * 0.01, 0.04, m, x, (top + GROUND) / 2, z); };
      const strand = (p, m, r) => { for (const side of [1, -1]) { const o = new THREE.Mesh(lineGeo, m); o.scale.set(r, 1, r); o.userData.line = { from: p.from, at: p.at, side }; scene.add(o); propMeshes.push(o); } };
      for (const p of demo.props || []) {
        if (p.type === 'band') strand(p, bandM, 0.012);
        else if (p.type === 'cable') { strand(p, dark, 0.006); box3(0.1, 2, 0.1, propM, p.from[0] + 6, 85, -0.45); box3(0.1, 0.06, 0.9, propM, p.from[0] + 6, p.from[1]); }
        else if (p.type === 'landmine') { const o = new THREE.Mesh(lineGeo, dark); o.scale.set(0.02, 1, 0.02); o.userData.line = { from: p.from, at: p.at, side: 0 }; scene.add(o); propMeshes.push(o); }
        else if (p.type === 'handle') for (const side of [1, -1]) { const m = addProp(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), dark, p.at, [Math.PI / 2, 0, 0]); m.userData.side = side; }
        else if (p.type === 'plate') addProp(new THREE.BoxGeometry(0.06, 0.5, 0.8), propM, p.at);
        else if (p.type === 'backpack') addProp(new THREE.BoxGeometry(0.16, 0.28, 0.3), mat(0xe0663a), p.at);
        else if (p.type === 'incline') { const o = box3(0.8, 0.06, 0.34, propM, p.x + 8, p.y - 20); o.rotation.z = 0.7; legs(p.x - 20, p.x - 20, p.y, propM); }
        else if (p.type === 'seat') { const o = box3(p.w * 0.01, 0.06, 0.4, propM, p.x + p.w / 2, p.y + 4); o.rotation.z = (-p.angle * Math.PI) / 180; legs(p.x + p.w - 8, p.x + p.w - 8, p.y + 6, propM, 0.16); }
        else if (p.type === 'table') { box3(p.w * 0.01, 0.05, 0.7, wood, p.x + p.w / 2, p.y + 3); legs(p.x + 4, p.x + p.w - 4, p.y + 6, wood, 0.3); }
        else if (p.type === 'step') box3(p.w * 0.01, 0.08, 0.5, propM, p.x + p.w / 2, p.y - 4);
        else if (p.type === 'door') box3(0.08, (GROUND - 10) * 0.01, 0.9, mat(0xd9c2a0), p.x + 6, (GROUND + 10) / 2);
        else if (p.type === 'blocks') for (const z of [-0.22, 0.22]) box3(0.2, (GROUND - p.y) * 0.01, 0.16, propM, p.x, (p.y + GROUND) / 2, z);
        else if (p.type === 'bar') { // barbell with plates so it reads against Kara's dark fur
          const len = Math.max(2.2, (demo.grip ?? 0.2) * 2 + 1.2), b = addProp(new THREE.CylinderGeometry(0.025, 0.025, len, 10), mat(0xc0c6cc), p.at, [Math.PI / 2, 0, 0]);
          const disc = new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24); disposables.push(disc);
          for (const y of [-len / 2 + 0.1, len / 2 - 0.1]) { const d = new THREE.Mesh(disc, mat(0xff7a1a)); d.position.y = y; d.castShadow = q.shadows; b.add(d); }
        }
        else if (p.type === 'dumbbell') for (const side of [1, -1]) { const m = addProp(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 10), dark, p.at, [Math.PI / 2, 0, 0]); m.userData.side = side; }
        else if (p.type === 'bench') { box3(p.w * 0.01, 0.06, 0.32, propM, p.x + p.w / 2, p.y + 4); legs(p.x + 10, p.x + p.w - 10, p.y + 7, propM, 0.1); }
        else if (p.type === 'chair') { box3(0.4, 0.05, 0.4, wood, p.x + 20, p.y + 3); box3(0.05, 0.4, 0.4, wood, p.x + 3, p.y - 20); legs(p.x + 4, p.x + 36, p.y + 5, wood, 0.17); }
        else if (p.type === 'wall') { const m = addProp(new THREE.BoxGeometry(0.1, 2, 1.6), mat(0xe3efd6)); m.position.set(...to3([p.x + 5, 85])); }
        else if (p.type === 'pullbar') { const m = addProp(new THREE.CylinderGeometry(0.02, 0.02, 1, 10), dark, null, [Math.PI / 2, 0, 0]); m.position.set(...to3([112, p.y])); for (const z of [-0.5, 0.5]) box3(0.05, (GROUND - p.y) * 0.01 + 0.3, 0.05, propM, 112, (p.y + GROUND) / 2 - 15, z); }
        else if (p.type === 'dipbars') for (const z of [0.2, -0.2]) { const m = addProp(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 10), dark, null, [0, 0, Math.PI / 2]); m.position.set(...to3([118, p.y], z)); for (const x of [98, 138]) box3(0.04, (GROUND - p.y) * 0.01, 0.04, propM, x, (p.y + GROUND) / 2, z); }
      }

      // Kara, rigged in Blender (assets-src/kara_rigged_v2.blend → kara_export_rig.py → models/kara_hero.glb).
      // Most deform bones hang straight off the armature (Rigify exports them flat), so the body is posed here in
      // groups: each group turns about its pivot to point along its rig segment, and carries its children's pivots.
      // Everything is in armature space; rest directions come from the model itself. Kara faces +x: her right is the near side.
      const D = (n) => 'DEF-' + n;
      const GROUPS = [ // [rig segment (-1 = neck to head), parent group, pivot bone, aims at, bones]
        [0, null, 'spine', 'spine.004', ['spine', 'spine.001', 'spine.002', 'spine.003', 'pelvis.L', 'pelvis.R', 'breast.L', 'breast.R', 'shoulder.L', 'shoulder.R']],
        [-1, 0, 'spine.004', 'spine.006', ['spine.004', 'spine.005', 'spine.006']],
        [1, 0, 'upper_arm.R', 'forearm.R', ['upper_arm.R', 'upper_arm.R.001']], [2, 2, 'forearm.R', 'hand.R', ['forearm.R', 'forearm.R.001', 'hand.R']],
        [3, 0, 'upper_arm.L', 'forearm.L', ['upper_arm.L', 'upper_arm.L.001']], [4, 4, 'forearm.L', 'hand.L', ['forearm.L', 'forearm.L.001', 'hand.L']],
        [5, null, 'thigh.R', 'shin.R', ['thigh.R', 'thigh.R.001']], [6, 6, 'shin.R', 'foot.R', ['shin.R', 'shin.R.001', 'foot.R', 'toe.R']],
        [7, null, 'thigh.L', 'shin.L', ['thigh.L', 'thigh.L.001']], [8, 8, 'shin.L', 'foot.L', ['shin.L', 'shin.L.001', 'foot.L', 'toe.L']],
      ];
      let kara = null; // { root, arm, bones, rest: {name: {p, q}}, mesh }
      const wp = (b) => b.getWorldPosition(new THREE.Vector3());
      import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().loadAsync(import.meta.env.BASE_URL + 'models/kara_hero.glb')).then((g) => {
        if (cancelled) return;
        const root = new THREE.Group(); root.add(g.scene); root.rotation.y = Math.PI / 2; scene.add(root);
        const found = {}; g.scene.traverse((o) => { if (o.isBone) found[o.name] = o; if (o.isMesh) { o.castShadow = q.shadows; o.frustumCulled = false; o.userData.part = 'kara'; } });
        // three.js drops '.' from node names (DEF-spine.004 → DEF-spine004), so look the Blender names up that way.
        const bones = {}; for (const n of GROUPS.flatMap((gr) => gr[4])) bones[n] = found[D(n)] || found[THREE.PropertyBinding.sanitizeNodeName(D(n))];
        if (Object.values(bones).some((b) => !b)) { scene.remove(root); return; }
        const arm = bones.spine.parent;
        root.updateMatrixWorld(true);
        const leg = wp(bones['thigh.R']).distanceTo(wp(bones['shin.R'])) + wp(bones['shin.R']).distanceTo(wp(bones['foot.R']));
        root.scale.setScalar(((PARTS[5][5] + PARTS[6][5]) * 0.01) / leg); // leg length matches the rig, so feet land where the 2D feet are
        root.updateMatrixWorld(true);
        const inv = arm.matrixWorld.clone().invert(), rest = {}, m = new THREE.Matrix4();
        for (const [n, b] of Object.entries(bones)) { const p = new THREE.Vector3(), r = new THREE.Quaternion(); m.multiplyMatrices(inv, b.matrixWorld).decompose(p, r, new THREE.Vector3()); rest[n] = { p, q: r }; }
        // Muscle highlight: each vertex is tinted by how much it follows the bones of the worked parts (main lime, helpers pale).
        // The torso is one part in the rig, so pick its area from the muscle: chest = upper front, core = lower front, back = upper back.
        const ex = BY_ID[id], torsoM = [ex?.muscle, ...(ex?.secondary || [])].find((m) => ['chest', 'core', 'back'].includes(m));
        const TORSO = { chest: [/breast|spine\.?00[23]/, 1], core: [/^DEF-spine(\.?001)?$|pelvis/, 1], back: [/spine\.?00[123]/, -1] }[torsoM] || [/$^/, 0];
        const PART_OF = (n) => (/spine\.?00[4-6]/.test(n) ? null : TORSO[0].test(n) ? 'torso' : /upper_arm/.test(n) ? 'upperArm'
          : /forearm|hand/.test(n) ? 'forearm' : /thigh/.test(n) ? 'thigh' : /shin|foot|toe/.test(n) ? 'shin' : null);
        g.scene.traverse((o) => {
          if (!o.isSkinnedMesh || !Object.keys(hl).length || !['PBR_Material', 'leggings'].includes(o.material.name)) return; // skin and leggings only, not shorts, belt or face
          const kind = o.skeleton.bones.map((b) => hl[PART_OF(b.name)] || null);
          const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, a2 = new Float32Array(si.count * 2);
          const pos = o.geometry.attributes.position, nrm = o.geometry.attributes.normal, neckY = rest['spine.004'].p.y;
          const torsoBone = o.skeleton.bones.map((b) => PART_OF(b.name) === 'torso');
          for (let v = 0; v < si.count; v++) for (let k = 0; k < 4 && pos.getY(v) < neckY; k++) { const w = sw.getComponent(v, k), bi = si.getComponent(v, k), h = torsoBone[bi] && nrm.getZ(v) * TORSO[1] < 0.15 ? null : kind[bi]; if (h === 'main') a2[v * 2] += w; else if (h === 'helper') a2[v * 2 + 1] += w; }
          o.geometry.setAttribute('hl', new THREE.BufferAttribute(a2, 2));
          o.material = o.material.clone(); disposables.push(o.material);
          o.material.onBeforeCompile = (sh) => {
            sh.vertexShader = 'attribute vec2 hl;\nvarying vec2 vHl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHl = hl;');
            sh.uniforms.uPulse = pulseU;
            sh.fragmentShader = 'uniform float uPulse;\nvarying vec2 vHl;\n' + sh.fragmentShader.replace('#include <color_fragment>',
              '#include <color_fragment>\nfloat pulse = 0.55 + 0.45 * sin(uPulse);\n'
              + 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.12, 0.10), smoothstep(0.3, 0.8, vHl.x) * 0.9 * pulse);\n'
              + 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.55, 0.50), smoothstep(0.3, 0.8, vHl.y) * 0.55 * pulse);');
          };
          o.material.customProgramCacheKey = () => 'kara-hl';
        });
        kara = { root, arm, bones, rest, mesh: g.scene };
        parts.forEach((o) => { o.visible = false; }); head.visible = false;
        update(lastT);
      }).catch(() => {});
      const pulseU = { value: 0 }; let blinkRaf = 0;
      const blink = (ms) => { pulseU.value = ms * 0.006; if (kara && Object.keys(hl).length) render(); blinkRaf = requestAnimationFrame(blink); };
      blinkRaf = requestAnimationFrame(blink);
      const karaJoints = {};
      const poseKara = (f) => {
        const { root, arm, bones, rest } = kara;
        const armQi = arm.getWorldQuaternion(new THREE.Quaternion()).invert();
        const dirOf = (i) => (i < 0 ? new THREE.Vector3(...f.head).sub(new THREE.Vector3(...f.segs[0].b)) : new THREE.Vector3(...f.segs[i].b).sub(new THREE.Vector3(...f.segs[i].a))).normalize().applyQuaternion(armQi);
        const T = [], Rs = [], want = {};
        GROUPS.forEach(([seg, par, pivot, aim, list], gi) => {
          const p0 = rest[pivot].p, Rp = par === null ? new THREE.Quaternion() : Rs[par];
          const R = new THREE.Quaternion().setFromUnitVectors(rest[aim].p.clone().sub(p0).normalize().applyQuaternion(Rp), dirOf(seg)).multiply(Rp); Rs[gi] = R;
          const p1 = par === null ? p0.clone() : T[par](p0);
          T[gi] = (p) => p.clone().sub(p0).applyQuaternion(R).add(p1);
          for (const n of list) want[n] = { p: T[gi](rest[n].p), q: R.clone().multiply(rest[n].q) };
        });
        const nameOf = new Map(Object.entries(bones).map(([n, b]) => [b, n]));
        const pm = new THREE.Matrix4(), bm = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
        for (const [n, b] of Object.entries(bones)) {
          bm.compose(want[n].p, want[n].q, one);
          const pn = nameOf.get(b.parent);
          if (pn) bm.premultiply(pm.compose(want[pn].p, want[pn].q, one).invert());
          bm.decompose(b.position, b.quaternion, new THREE.Vector3());
        }
        root.updateMatrixWorld(true);
        const hips = () => wp(bones['thigh.R']).add(wp(bones['thigh.L'])).multiplyScalar(0.5);
        root.position.add(new THREE.Vector3(...f.segs[0].a).sub(hips())); // put Kara's hips on the rig's hip
        root.updateMatrixWorld(true);
        const hand = (s, i) => wp(bones['hand.' + s]).add(new THREE.Vector3(...f.segs[i].b).sub(new THREE.Vector3(...f.segs[i].a)).normalize().multiplyScalar(0.06));
        Object.assign(karaJoints, { hand: hand('R', 2), hand2: hand('L', 4), foot: wp(bones['foot.R']), foot2: wp(bones['foot.L']),
          shoulder: wp(bones['upper_arm.R']).add(wp(bones['upper_arm.L'])).multiplyScalar(0.5).add(new THREE.Vector3(...f.head).sub(new THREE.Vector3(...f.segs[0].b)).normalize().multiplyScalar(0.06)).add(new THREE.Vector3(-0.14, 0, 0)), // the bar spot on the upper back
          hip: hips() });
      };
      let lastT = t;
      const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
      const render = () => renderer.render(scene, camera);
      const update = (tt) => {
        lastT = tt;
        const f = frame3d(demo, tt);
        if (kara) poseKara(f);
        f.segs.forEach((s, i) => {
          v1.set(...s.a); v2.set(...s.b);
          parts[i].position.copy(v1).add(v2).multiplyScalar(0.5);
          const d = v2.sub(v1);
          parts[i].scale.y = d.length() / s.len; // ponytail: scales the caps too, only by a few %
          parts[i].quaternion.setFromUnitVectors(UP, d.normalize());
        });
        head.position.set(...f.head);
        // Turn the head so the muzzle points where the face points (perpendicular to the neck).
        const u = [(f.joints.head[0] - f.joints.shoulder[0]) / 16, (f.joints.head[1] - f.joints.shoulder[1]) / 16];
        head.rotation.z = Math.atan2(-u[0], -u[1]);
        if (RICH) {
          const fwd = new THREE.Vector3(-u[1], -u[0], 0).normalize(), basis = new THREE.Matrix4(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3();
          f.segs.forEach((sg, i) => {
            const a = new THREE.Vector3(...sg.a), b = new THREE.Vector3(...sg.b), len = a.distanceTo(b);
            y.copy(b).sub(a).normalize(); x.copy(fwd).addScaledVector(y, -fwd.dot(y)); if (x.lengthSq() < 1e-4) x.set(0, 0, 1); x.normalize(); z.crossVectors(x, y);
            basis.makeBasis(x, y, z); const g = rich[i]; g.position.copy(a); g.quaternion.setFromRotationMatrix(basis); g.scale.set(1, len, 1);
            g.children.forEach((c) => { if (!c.userData.base) c.userData.base = c.scale.clone(); c.scale.set(c.userData.base.x, c.userData.base.y, c.userData.base.z); });
          });
          // undo the length stretch on the muscle shapes' thickness only (y stays proportional to the bone)
          rich.forEach((g) => g.children.forEach((c) => { c.scale.y = c.userData.base.y; }));
          const hip = new THREE.Vector3(...f.segs[0].a), sh = new THREE.Vector3(...f.segs[0].b), up = sh.clone().sub(hip).normalize();
          shorts.position.copy(hip).addScaledVector(up, 0.05); shorts.quaternion.setFromUnitVectors(UP, up); shorts.scale.set(0.16, 0.13, 0.2);
          waist.position.copy(hip).addScaledVector(up, 0.15); waist.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), up);
          const back = fwd.clone().negate(), td = back.clone().multiplyScalar(0.5).addScaledVector(up, -0.85).normalize();
          tail.position.copy(hip).addScaledVector(back, 0.15).addScaledVector(td, 0.13); tail.quaternion.setFromUnitVectors(UP, td);
          tuft.position.copy(hip).addScaledVector(back, 0.15).addScaledVector(td, 0.3);
        }
        for (const m of propMeshes) {
          const L = m.userData.line;
          if (L) { // a band, cable or landmine from a fixed point to the hand
            const z = L.side * (demo.grip ?? 0.2); v1.set(...to3(L.from, z));
            if (kara && L.at === 'hand') { v2.copy(L.side < 0 ? karaJoints.hand2 : karaJoints.hand); v1.z = v2.z; } // anchor in line with the hand so the band stays outside the arm
            else v2.set(...to3(f.joints[L.at], z));
            m.position.copy(v1).add(v2).multiplyScalar(0.5); const d = v2.sub(v1); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(UP, d.normalize());
          } else if (m.userData.at && kara && karaJoints[m.userData.at]) {
            const a = m.userData.at, two = { hand: 'hand2', foot: 'foot2' }[a];
            if (m.userData.side) m.position.copy(m.userData.side < 0 && two ? karaJoints[two] : karaJoints[a]);
            else m.position.copy(two ? karaJoints[a].clone().add(karaJoints[two]).multiplyScalar(0.5) : karaJoints[a]);
          } else if (m.userData.at) m.position.set(...to3(f.joints[m.userData.at], m.userData.side ? m.userData.side * (demo.grip ?? 0.2) : 0));
        }
        render();
      };

      // Drag to rotate; a tap (no drag) picks a body part.
      const el = renderer.domElement;
      el.style.touchAction = 'none';
      let down = null;
      const ray = new THREE.Raycaster();
      const onDown = (e) => { down = { x: e.clientX, moved: 0 }; el.setPointerCapture(e.pointerId); };
      const onMove = (e) => {
        if (!down) return;
        const dx = e.clientX - down.x;
        down.x = e.clientX; down.moved += Math.abs(dx);
        theta -= dx * 0.012; place(); render();
      };
      const onUp = (e) => {
        if (down && down.moved < 6) {
          const r = el.getBoundingClientRect();
          ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
          const hit = ray.intersectObjects(kara ? [kara.mesh] : [...parts, ...rich, head], true)[0];
          if (hit && kara) { // the nearest bone names the part
            const B = { 'spine.002': 'torso', 'spine.006': 'head', 'upper_arm.L': 'upperArm', 'upper_arm.R': 'upperArm', 'forearm.L': 'forearm', 'forearm.R': 'forearm', 'thigh.L': 'thigh', 'thigh.R': 'thigh', 'shin.L': 'shin', 'shin.R': 'shin' };
            let best = 'torso', bd = 1e9; for (const n of Object.keys(B)) { const mid = kara.bones[n].getWorldPosition(new THREE.Vector3()); const d = mid.distanceTo(hit.point); if (d < bd) { bd = d; best = B[n]; } }
            setInfo(partInfo(best, BY_ID[id]).text);
          } else if (hit) setInfo(partInfo(hit.object.userData.part, BY_ID[id]).text);
        }
        down = null;
      };
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);

      api.current = {
        update,
        view: (v) => { theta = { side: 0, front: Math.PI / 2, back: -Math.PI / 2, angle: 0.35 }[v]; place(); render(); },
        dispose: () => {
          el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp);
          cancelAnimationFrame(blinkRaf);
          disposables.forEach((d) => d.dispose());
          renderer.dispose(); renderer.forceContextLoss(); el.remove();
        },
      };
      update(t);
    }).catch(() => onFail());
    return () => { cancelled = true; api.current?.dispose(); api.current = null; };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { api.current?.update(t); }, [t]);

  return (
    <div ref={box} className="demo3d">
      <div className="seg views" role="group" aria-label="Camera view">
        {['side', 'front', 'back'].map((v) => <button key={v} type="button" aria-pressed={view === v} className={view === v ? 'on' : ''} onClick={() => { setView(v); api.current?.view(v); }}>{v[0].toUpperCase() + v.slice(1)}</button>)}
      </div>
      <small className="muted" role="status">{info}</small>
    </div>
  );
}
