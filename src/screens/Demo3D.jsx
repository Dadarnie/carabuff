// F24 3D demo: Kara the carabao, capsule body plus a carabao head, built in code (no model files). Drag to rotate, tap a part.
// three.js loads only when this opens, so the rest of the app stays small. It renders only when
// something changes (t or the camera), so it costs nothing while paused, and it cleans up on close.
import { useEffect, useRef, useState } from 'react';
import { frame3d, partInfo, pickQuality, PARTS, to3 } from '../engine/rig3d.js';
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
      const target = new THREE.Vector3(0, 0.95, 0);
      let theta = 0.35;
      const place = () => { camera.position.set(3.4 * Math.sin(theta), 1.4, 3.4 * Math.cos(theta)); camera.lookAt(target); };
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
      const ground = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), mat(0xd9e8c8));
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
      const RICH = id === 'back_squat';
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

      // Props: the common ones in 3D; the 2D view still shows all of them.
      const propMeshes = [];
      const addProp = (geo, m, at, rot) => {
        const mesh = new THREE.Mesh(geo, m);
        mesh.userData.at = at;
        if (rot) mesh.rotation.set(...rot);
        scene.add(mesh); propMeshes.push(mesh); disposables.push(geo);
        return mesh;
      };
      for (const p of demo.props || []) {
        if (p.type === 'bar') addProp(new THREE.CylinderGeometry(0.02, 0.02, Math.max(1.4, (demo.grip ?? 0.2) * 2 + 0.5), 10), dark, p.at, [Math.PI / 2, 0, 0]);
        else if (p.type === 'dumbbell') for (const side of [1, -1]) { const m = addProp(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 10), dark, p.at, [Math.PI / 2, 0, 0]); m.userData.side = side; }
        else if (p.type === 'bench') { const m = addProp(new THREE.BoxGeometry(p.w * 0.01, 0.06, 0.32), propM); m.position.set(...to3([p.x + p.w / 2, p.y + 4])); }
        else if (p.type === 'chair') { const m = addProp(new THREE.BoxGeometry(0.4, 0.05, 0.4), mat(0xb5833a)); m.position.set(...to3([p.x + 20, p.y + 3])); }
        else if (p.type === 'wall') { const m = addProp(new THREE.BoxGeometry(0.1, 2, 1.6), mat(0xe3efd6)); m.position.set(...to3([p.x + 5, 85])); }
        else if (p.type === 'pullbar') { const m = addProp(new THREE.CylinderGeometry(0.02, 0.02, 1, 10), dark, null, [Math.PI / 2, 0, 0]); m.position.set(...to3([112, p.y])); }
        else if (p.type === 'dipbars') for (const z of [0.2, -0.2]) { const m = addProp(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 10), dark, null, [0, 0, Math.PI / 2]); m.position.set(...to3([118, p.y], z)); }
      }

      const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
      const render = () => renderer.render(scene, camera);
      const update = (tt) => {
        const f = frame3d(demo, tt);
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
        for (const m of propMeshes) if (m.userData.at) m.position.set(...to3(f.joints[m.userData.at], m.userData.side ? m.userData.side * (demo.grip ?? 0.2) : 0));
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
          const hit = ray.intersectObjects([...parts, ...rich, head], true)[0];
          if (hit) setInfo(partInfo(hit.object.userData.part, BY_ID[id]).text);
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
