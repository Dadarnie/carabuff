// 3D Kara (public/models/kara.glb, ~380 KB, ~10k faces): a jacked carabao standing on two legs, modeled in code in
// Blender (assets-src/build_kara_body.py). Loaded once with three.js's own GLTFLoader and shared between scenes.
// Scenes build a simple stand-in Kara first and swap it for the model when it arrives (or keep it when offline).
let cache = null;
function loadKara() {
  cache ??= import('three/addons/loaders/GLTFLoader.js')
    .then(({ GLTFLoader }) => new GLTFLoader().loadAsync(import.meta.env.BASE_URL + 'models/kara.glb'))
    .then((g) => g.scene)
    .catch(() => null);
  return cache;
}

// Replace everything inside `holder` with the model. onReady gets the flex joints:
// { arms: [[upperL, foreL], [upperR, foreR]] } (rotate .z: left arm negative, right positive, to raise them sideways).
export function attachKara(holder, { scale = 1, y = 0 } = {}, { shadows = false, onReady } = {}) {
  let alive = true;
  loadKara().then((scene) => {
    if (!alive || !scene) return;
    const k = scene.clone(true);
    k.scale.setScalar(scale);
    k.position.y = y;
    k.traverse((o) => { if (o.isMesh) { o.castShadow = shadows; o.receiveShadow = shadows; } });
    for (const c of holder.children) c.visible = false;
    holder.add(k);
    const arms = ['L', 'R'].map((t) => [k.getObjectByName('KaraArm' + t), k.getObjectByName('KaraFore' + t)]);
    onReady?.({ model: k, arms: arms.every(([a, b]) => a && b) ? arms : null });
  });
  return () => { alive = false; };
}

// Double-biceps flex: f = 0 (arms down) .. 1 (full flex).
export function flexKara(arms, f) {
  if (!arms) return;
  arms.forEach(([up, fore], i) => {
    const s = i ? 1 : -1;
    up.rotation.z = s * 1.35 * f;
    fore.rotation.z = s * 1.6 * f;
  });
}
