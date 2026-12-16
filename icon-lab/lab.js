// Carabuff icon lab: one house style for every icon (the bench-press.html look).
// Glossy clearcoat plastic, RoomEnvironment reflections, soft contact shadow, the same
// orthographic 3/4 camera and lights, transparent background, no outline.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { ICONS } from './icons.js';

export { THREE };

// Carabuff palette (lime, navy, steel) plus a few icon colors.
export const C = {
  lime: 0xC8FF00, limeD: 0x8FC400, navy: 0x232A4D, navyD: 0x171C36, steel: 0xC9CDD8, steelD: 0x8E95A6,
  white: 0xF4F6FA, ink: 0x2A1A12, gold: 0xFFC83D, goldD: 0xE09A1A, orange: 0xFF7A1A, red: 0xFF4A4A, slate: 0x34406A, cream: 0xFFE9C4, blueD: 0x2A5CE0,
  flame: 0xFF6B2C, blue: 0x3D7BFF, skin: 0xF2C9A0, wood: 0xB0703A, woodD: 0x7E4A22, iron: 0x9AA6BC, ironD: 0x6B768C,
};

// Builder kit handed to each icon's build(k).
function kit(group) {
  const cache = new Map();
  const mat = (c, rough = 0.35, extra = {}) => {
    const key = c + ':' + rough + JSON.stringify(extra);
    if (!cache.has(key)) cache.set(key, new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, clearcoat: 0.6, clearcoatRoughness: 0.25, specularIntensity: 0.4, emissive: c, emissiveIntensity: 0.2, ...extra })); // self-glow keeps dark sides colourful
    return cache.get(key);
  };
  const metal = (c, rough = 0.28) => mat(c, rough, { metalness: 0.75 });
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, parent = group) => {
    const mesh = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m);
    mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
  const cyl = (r, h, seg = 48, r2 = r) => new THREE.CylinderGeometry(r, r2, h, seg);
  const sphere = (r, seg = 48) => new THREE.SphereGeometry(r, seg, seg / 2);
  const torus = (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 20, 64, arc);
  // A 2D outline extruded with a soft round bevel: tokens such as the star, flame and bolt.
  const extrude = (pts, depth = 0.35, bevel = 0.12, curved = false) => {
    const s = new THREE.Shape();
    if (curved) { s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(...pts[i], ...pts[(i + 1) % pts.length]); }
    else { s.moveTo(...pts[0]); pts.slice(1).forEach(p => s.lineTo(...p)); s.closePath(); }
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 32 });
    g.center(); return g;
  };
  const shape = (s, depth = 0.35, bevel = 0.12) => { const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 40 }); g.center(); return g; };
  const lathe = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  // Rounded tube along points (pulse lines, handles, ropes).
  const tube = (pts, r = 0.08, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed, 'catmullrom', 0.05), 200, r, 16, closed);
  const sub = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, parent = group) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); parent.add(g); return g; };
  return { THREE, C, mat, metal, add, box, cyl, sphere, torus, extrude, shape, lathe, tube, sub, group };
}

const CAM_UP = 15 * Math.PI / 180;

// One renderer + scene per icon. Returns { canvas, render(size) -> dataURL, bounce() }.
export function makeIcon(id, canvas, opts = {}) {
  const def = ICONS[id]; if (!def) throw new Error('No icon ' + id);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(512, 512, false); renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.NoToneMapping; // plain sRGB output: lime stays lime
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap; // blurred, soft drop shadow

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35; // no tone mapping: keep reflections from blowing out
  const cam = new THREE.OrthographicCamera(-2, 2, 2, -2, 0.1, 80);
  cam.position.set(7, 6.2, 9); cam.lookAt(0, 0, 0);
  // Key light almost overhead: the shadow pools softly under the icon. Weaker fill + a back rim light give depth.
  const key = new THREE.DirectionalLight(0xffffff, 1.0); key.position.set(-1, 14, 1.5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 14; key.shadow.blurSamples = 24; key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  const rim = new THREE.DirectionalLight(0xffffff, 0.5); rim.position.set(6, 5, -7);
  scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0xc4cbe0, 0.5)); // strong fill: shadow sides stay coloured

  const bounceG = new THREE.Group(); scene.add(bounceG);
  const model = new THREE.Group(); bounceG.add(model);
  def.build(kit(model), opts);
  // One fixed camera for every icon: front-on, 15 degrees up. Turns were authored for the old 3/4 camera (azimuth 0.661), so offset them.
  model.rotation.y = (def.turn ?? 0) - 0.661;
  // Dark outline strokes: an inverted hull per mesh, pushed out along smoothed normals.
  if (def.outline !== false) {
    model.updateMatrixWorld(true); const sz = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    const w = Math.max(sz.x, sz.y, sz.z) * 0.016;
    const om = new THREE.MeshBasicMaterial({ color: 0x141B3A, side: THREE.BackSide });
    om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(4)};`); };
    const meshes = []; model.traverse(o => { if (o.isMesh && !o.userData.noHull) meshes.push(o); }); // noHull: the icon draws its own outline
    for (const m of meshes) {
      const g = m.geometry.clone(); for (const n of Object.keys(g.attributes)) if (n !== 'position') g.deleteAttribute(n);
      const sm = mergeVertices(g, 1e-4); sm.computeVertexNormals();
      const o = new THREE.Mesh(sm, om); o.castShadow = o.receiveShadow = false; m.add(o);
    }
    // Inner strokes: navy lines on creases and part edges (cap rims, box corners, shape separations), not just the silhouette.
    const lm = new LineMaterial({ color: 0x1E2650, linewidth: w * 0.3, worldUnits: true, transparent: true, opacity: 0.5, alphaToCoverage: true }); // soft, thin, anti-aliased lm.resolution.set(1024, 1024);
    for (const m of meshes) {
      const mt = m.material; mt.polygonOffset = true; mt.polygonOffsetFactor = 2; mt.polygonOffsetUnits = 8; // lines win the depth test on the surface
      const e = new THREE.EdgesGeometry(m.geometry, def.crease ?? 38); if (!e.attributes.position.count) continue;
      const l = new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(e), lm); l.castShadow = false; m.add(l);
    }
  }
  // Sit the model on the ground, centred, then frame it the same way for every icon.
  model.updateMatrixWorld(true);
  let bb = new THREE.Box3().setFromObject(model);
  const ctr = bb.getCenter(new THREE.Vector3());
  model.position.x -= ctr.x; model.position.z -= ctr.z; model.position.y -= bb.min.y;
  model.updateMatrixWorld(true); bb = new THREE.Box3().setFromObject(model);
  const mid = bb.getCenter(new THREE.Vector3());
  cam.position.copy(mid).add(new THREE.Vector3(0, Math.sin(CAM_UP), Math.cos(CAM_UP)).multiplyScalar(12)); cam.lookAt(mid); cam.updateMatrixWorld(true);
  const inv = cam.matrixWorldInverse; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  // Frame the model plus where its contact shadow falls (the key light pushes it toward +x, -z).
  const pts = [];
  for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) pts.push([x, bb.min.y, z], [x, bb.max.y, z]);
  for (const [x, y, z] of pts) {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
  }
  const half = Math.max(x1 - x0, y1 - y0) / 2 / 0.8 / (def.zoom || 1), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - 0.04 * half; // biggest side fills 80%, centred
  Object.assign(cam, { left: cx - half, right: cx + half, top: cy + half, bottom: cy - half }); cam.updateProjectionMatrix();

  // Soft contact shadow on an invisible floor.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.35 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  let t0 = -10;
  const bounce = () => { t0 = performance.now() / 1000; };
  function pose() {
    const t = performance.now() / 1000 - t0; let sx = 1, sy = 1, y = 0, r = 0, s = Math.max(bb.max.y, 1);
    if (t < 0.08) { const k = t / 0.08; sx = 1 + 0.12 * k; sy = 1 - 0.15 * k; }
    else if (t < 0.48) { const k = (t - 0.08) / 0.4; y = Math.sin(k * Math.PI) * 0.22 * s; sx = 0.94; sy = 1.08; r = Math.sin(k * Math.PI) * 0.12; }
    else if (t < 2) { const k = t - 0.48, w = Math.exp(-7 * k) * Math.cos(22 * k); sx = 1 + 0.12 * w; sy = 1 - 0.12 * w; }
    bounceG.scale.set(sx, sy, sx); bounceG.position.y = y; bounceG.rotation.z = r;
  }
  // Still render at any size (export): rest pose, transparent.
  function render(size = 512) {
    const keep = t0; t0 = -10; pose();
    renderer.setSize(size, size, false); renderer.render(scene, cam);
    const url = canvas.toDataURL('image/png');
    renderer.setSize(512, 512, false); t0 = keep; return url;
  }
  let live = false;
  function loop() { if (!live) return; pose(); renderer.render(scene, cam); requestAnimationFrame(loop); }
  const start = () => { live = true; loop(); };
  const stop = () => { live = false; };
  const dispose = () => { stop(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); };
  return { def, render, bounce, start, stop, dispose, renderer };
}

const save = (url, name) => { const a = document.createElement('a'); a.download = name; a.href = url; a.click(); };

// A lab page for one icon: card, canvas (tap = bounce), Save 512 and Save @2x buttons.
export function page(id, opts = {}) {
  const def = ICONS[id]; document.title = 'Icon lab: ' + def.title;
  document.head.insertAdjacentHTML('beforeend', `<style>
    body{margin:0;background:#F4F4F6;display:grid;place-items:center;min-height:100vh;font-family:Nunito,system-ui,sans-serif}
    .card{background:#fff;border-radius:28px;padding:16px 16px 18px;box-shadow:0 6px 20px rgba(0,0,0,.06);display:flex;flex-direction:column;align-items:center}
    h1{font-size:20px;margin:4px 0 8px;color:#232A4D} canvas{width:384px;height:384px;cursor:pointer}
    .row{display:flex;gap:8px;margin-top:8px} button{padding:10px 16px;border:0;border-radius:14px;background:#C8FF00;color:#121418;font-weight:900;cursor:pointer;box-shadow:0 3px 0 #8FC400}
    button.alt{background:#232A4D;color:#C8FF00;box-shadow:0 3px 0 #171C36} a{margin-top:10px;color:#232A4D;font-weight:800;font-size:14px}</style>`);
  document.body.innerHTML = `<div class="card"><h1>${def.title}</h1><canvas id="c"></canvas>
    <div class="row"><button id="s1">Save PNG (512)</button><button id="s2" class="alt">Save @2x (1024)</button></div><a href="./">All icons</a></div>`;
  const ic = makeIcon(id, document.getElementById('c'), opts); ic.start();
  document.getElementById('c').addEventListener('pointerdown', ic.bounce);
  document.getElementById('s1').onclick = () => save(ic.render(512), `${id}.png`);
  document.getElementById('s2').onclick = () => save(ic.render(1024), `${id}@2x.png`);
}
