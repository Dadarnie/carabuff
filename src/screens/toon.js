// Cel shading for the chunky cartoon look (like mobile games such as Rodeo Stampede): light falls in 3 soft bands
// instead of a smooth gradient. One small gradient texture per scene; materials are cached per colour.
export function toonKit(THREE, keep = (x) => x) {
  const grad = keep(new THREE.DataTexture(new Uint8Array([110, 185, 255]), 3, 1, THREE.RedFormat));
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.needsUpdate = true;
  const cache = {};
  const mat = (color) => (cache[color] ??= keep(new THREE.MeshToonMaterial({ color, gradientMap: grad })));
  // Give a loaded model (e.g. Kara's .glb) the same shading, keeping each part's colour.
  const toonify = (root) => root.traverse((o) => { if (o.isMesh && o.material?.color) o.material = mat(o.material.color.getHex()); });
  return { mat, toonify };
}
