# Asset sources

## Kara in 3D (`public/models/kara.glb`)
A jacked carabao standing on two legs, modeled in code in Blender, so it can be changed and rebuilt any time:

`blender -b --factory-startup --python assets-src/build_kara_body.py -- public/models/kara.glb [preview_folder]`

- **Body:** metaballs (soft shapes that blend into each other): V-shaped torso, pecs, abs, big legs, green gym shorts.
- **Face:** after real carabao art. A broad dark muzzle with nostrils, friendly eyes with a shine, flat ears with pink insides, and tan horns sweeping up. The lime headband doubles as the brow line. The face parts are placed on the head's real surface by ray casts.
- **Arms:** separate pieces that the app moves to flex: `KaraArmL`/`KaraArmR` pivot at the shoulder, and their children `KaraForeL`/`KaraForeR` pivot at the elbow. Used by `flexKara()` in `src/screens/karaModel.js`.
- **Size:** about 10k faces and 380 KB. Pass a preview folder to get front, three-quarter and side renders.

The first try, an AI head made with Hunyuan3D-2.1 from the 2D art, was replaced by this model. AI-made faces came out lumpy, and a model built in code is easier to keep on-style.

## 3D game icons (`public/icons3d/`)
Mobile-game style icons are small 3D renders: modelled in code in Blender, with glossy toy materials, a thick black outline (an inverted hull) and a 3/4 tilt, rendered as a transparent PNG.

`blender -b --factory-startup --python assets-src/icon_dumbbell.py -- public/icons3d/dumbbell.png 512 iron`

The last argument picks the colourway (`iron`, `fire`, `electric`, `volt`). The owner picked **iron**: charcoal plates, a volt accent ring and an orange collar.
