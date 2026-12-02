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

      // Trial (owner review first): a jacked carabao body on Back squat only. Other exercises keep the plain body.
      const RICH = id === 'back_squat';
      const extra = {};
      if (RICH) {
        const bulk = { torso: 1.45, upperArm: 1.35, upperArm2: 1.35, forearm: 1.15, forearm2: 1.15, thigh: 1.25, thigh2: 1.25 };
        parts.forEach((m) => { const k = bulk[m.userData.part]; if (k) { m.scale.x = k; m.scale.z = m.userData.part === 'torso' ? k * 0.85 : k; } });
        const mk = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = q.shadows; scene.add(o); disposables.push(geo); return o; };
        extra.belly = mk(new THREE.SphereGeometry(0.15, 16, 12), mat(0x6a707a)); extra.belly.scale.set(0.75, 1.1, 1.05);
        extra.chest = mk(new THREE.SphereGeometry(0.13, 16, 12), near); extra.chest.scale.set(0.8, 0.75, 1.35);
        extra.shorts = mk(new THREE.CylinderGeometry(0.2, 0.22, 0.2, 18), mat(0x0f5c45));
        extra.waist = mk(new THREE.TorusGeometry(0.2, 0.025, 6, 20), lime); extra.waist.rotation.x = Math.PI / 2;
        extra.tail = mk(new THREE.CylinderGeometry(0.012, 0.02, 0.32, 8), near);
        extra.tuft = mk(new THREE.SphereGeometry(0.04, 10, 8), dark); extra.tuft.scale.set(1, 1.6, 1);
        extra.hooves = [0, 1].map(() => mk(new THREE.CylinderGeometry(0.06, 0.07, 0.07, 12), dark));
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
          const hip = new THREE.Vector3(...f.segs[0].a), sh = new THREE.Vector3(...f.segs[0].b);
          const up = sh.clone().sub(hip).normalize(), fwd = new THREE.Vector3(-u[1], -u[0], 0).normalize();
          const at = (k, fw) => hip.clone().lerp(sh, k).addScaledVector(fwd, fw);
          extra.belly.position.copy(at(0.4, 0.09)); extra.belly.quaternion.setFromUnitVectors(UP, up);
          extra.chest.position.copy(at(0.78, 0.07)); extra.chest.quaternion.setFromUnitVectors(UP, up);
          extra.shorts.position.copy(at(0.05, 0)); extra.shorts.quaternion.setFromUnitVectors(UP, up);
          extra.waist.position.copy(at(0.17, 0)); extra.waist.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), up);
          const back = fwd.clone().negate(), tailDir = back.clone().multiplyScalar(0.6).addScaledVector(up, -0.8).normalize();
          extra.tail.position.copy(hip).addScaledVector(back, 0.17).addScaledVector(tailDir, 0.14); extra.tail.quaternion.setFromUnitVectors(UP, tailDir);
          extra.tuft.position.copy(hip).addScaledVector(back, 0.17).addScaledVector(tailDir, 0.32);
          [5, 7].forEach((si, i) => extra.hooves[i].position.set(f.segs[si].b[0] + 0.02, f.segs[si].b[1] - 0.02, f.segs[si].b[2]));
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
          const hit = ray.intersectObjects([...parts, head], true)[0];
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
