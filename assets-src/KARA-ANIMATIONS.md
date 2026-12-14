# Kara 3D exercise animations

The 3D Kara is shown only in the exercise demo panel, never in the 2D gym room. Every move without a 3D clip keeps the 2D demo.

## Files

| File | What it is |
|---|---|
| `assets-src/kara_mixamo.blend` | Kara with a Mixamo-named skeleton (`mixamorig:Hips`, `Spine`, `LeftArm` …). Source for every clip. |
| `assets-src/kara_mixamo_rig.py` | Rebuilds `kara_mixamo.blend` and `kara3d.fbx` from `kara_rigged_v2.blend` (only needed if the body changes). |
| `assets-src/kara_lat_fix.py` | Lat V-taper, thinner armpit web, deltoid / pec / lat grooves and armpit weights. Runs on `kara_mixamo.backup-20261211-1955.blend` and saves `kara_mixamo.blend`. |
| `assets-src/kara_elbow_fix.py` | Elbow weights (short upper-arm / forearm blend) and the 4-bones-per-vertex limit Unity uses. Run once right after `kara_lat_fix.py`. |
| `assets-src/kara_hand_fix.py` | Grip: each sculpted fist moves rigidly on its Hand bone (no finger bones), with a short wrist blend. Run once after `kara_elbow_fix.py`. |
| `assets-src/kara_grip_socket.py` | Adds the grip sockets: bones `LeftGrip` / `RightGrip` under each Hand, at the centre of the closed fist, local Y along the bar. Run once after `kara_hand_fix.py`. |
| `assets-src/kara_head_fix.py` | One-off: undid the 70° head turn left on the eyes, lids, brows and headband (the rig script now does this itself). |
| `assets-src/kara_face_paint.py` | Face as a painted texture (PS2 / anime style): deletes the 3D eyes, lids and brows, smooths the face, gives the body one front-projected UV map (`FaceUV`) and a `face` material, and paints `Resources/Models/Kara3D/Face/face_{rest,smile,frown,open}.png` (alpha = the features; the skin under them comes from the body texture). In Unity `Demo3D.SetFace(mood)` swaps the texture. Run once after `kara_grip_socket.py` (on `kara_mixamo.backup-face.blend`). Replaces the old modeled-face script `kara_face_fix.py`. |
| `assets-src/kara_snout.py` | Bull snout: pushes the muzzle forward, narrows and rounds it, drops the tip (smooth deformation, no new features). Constants at the top. Run once after `kara_face_paint.py`. |
| `assets-src/kara_head_form.py` | Subtle head forms so the painted face catches light: rounded nose pad, soft brow ridges, a little cheek fullness (small pushes along the normal; painted features don't move). Structure only, from a toon cow bust reference. Run once after `kara_snout.py`. |
| `assets-src/kara_head_parts.py` | Ears and bandana: shrinks the old ears, attaches cupped ears shaped from a toon cow bust (charcoal outside, pink inside), and rebuilds the bandana thick and even: across the forehead above the brows, under the horn roots, knot at the back. `-- <path to the cow .glb>`. Run once after `kara_head_form.py`. |
| `assets-src/kara_face_sculpt.py` | Sculpted depth registered to the painted face: subdivides the muzzle and eyes, carves nostrils, nose bridge, lips and mouth corners, eye sockets and lid folds, and cups the ears. Run once after `kara_head_parts.py`. |
| `assets-src/kara_remesh_head.py` | Welds the ears into the head: joins them in, voxel-remeshes everything above a tilted neck cut into one closed surface, then retopologizes it with Quadriflow (blender-retopology-uv's auto_retopo: ~15.5k clean quads, mirrored), stitches it to the body at the neck, and copies weights, FaceUV and materials from the original. Result: one watertight mesh, no seams at the ears. Removes BodyUV (the bake re-unwraps). `-- <out .blend>`; run after `kara_face_sculpt.py`. |
| `assets-src/kara_head_layout.py` | Head spacing like the bust reference: lifts the horns (welded, skin follows) so their bases sit above the bandana, and deepens the eye socket / upper-lid overhang for the profile view. Run after `kara_remesh_head.py`, before `kara_bandana.py`. |
| `assets-src/kara_head_cleanup.py` | Fixes from the blender-asset-qa pass after the horn lift: relaxes the horn-root folds, skull top and temples; triangulates the neck-stitch n-gons. Run after `kara_head_layout.py`. |
| `assets-src/kara_bandana.py` | Routes the bandana through the measured gap between the horn bases and the ears (forehead above the brows, narrowing under the horns, knot at the back). Run after `kara_remesh_head.py`. |
| `assets-src/kara_bake_albedo.py` | Unwraps the body to `BodyUV` (UV0, padded islands; `FaceUV` moves to UV1) and bakes `Resources/Models/Kara3D/kara_albedo.png` (2048 px, 16 px bleed margin). `STYLE = 'soft'` (current, Pixar look): palette colours, tan-to-ivory horns, soft ambient occlusion so muscles read as rounded masses. `STYLE = 'cel'`: flat colours with painted cut lines. Run once after `kara_snout.py`. |
| `assets-src/kara_lookdev.py` | Pixar-style look-dev stills: Principled BSDF materials and a soft 3-point light (EEVEE), bust front/3-4/back, full body front/side/3-4 and a face close-up: `-- <out_prefix> [mood]`. Doesn't save the .blend. |
| `assets-src/kara_pose_render.py` | Review renders: `-- T|pose|rest|elbow|squat|bench|benchtop|deadlift|wrist <out_prefix> [bars]` (front, back, armpit, elbow and hand close-ups; `bars` puts a handle through each fist). |
| `assets-src/kara_export_unity.py` | Re-exports `kara3d.fbx` from `kara_mixamo.blend` after mesh or weight edits. |
| `assets-src/kara_retarget.py` | Puts a clip (Mixamo FBX, Rokoko / DeepMotion FBX or BVH, glTF) onto Kara and exports it for Unity. |
| `assets-src/anim_test_clip.py` | Makes a test squat on a T-pose mocap skeleton with other bone names (pipeline check). |
| `assets-src/kara_anims/<name>.blend` | Each retargeted clip, to fix keys by hand. `<name>.png` is a 4-frame preview. |
| `game/Assets/Resources/Models/Kara3D/kara3d.fbx` | Kara for Unity (rest pose). |
| `game/Assets/Resources/Models/Kara3D/Anims/<name>.fbx` | One clip per move. `Demo3D.cs` finds it by name. |

Blender is `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe` (below: `blender`).

## Add a new exercise animation

1. **Get the clip.**
   - **Mixamo:** pick an animation, then download it as FBX Binary, 30 fps, **Without Skin**. Leave **In Place** on if it has the option.
   - **Rokoko Studio / DeepMotion:** export FBX (or BVH) of the actor at 30 fps. Any skeleton naming works.

   Save it in `assets-src/kara_anims/src/`.
2. **Pick the name.**
   - Use the exercise id to give one exercise its own clip, for example `back_squat`. Ids are in `src/data/exercises.js`.
   - Use the 2D demo pattern to cover every exercise that shares it, for example `squat`, `bench` or `bent_row`. Patterns are listed in `game/Assets/Resources/Data/demos2d.json`.
   - The exercise id wins over the pattern.
3. **Retarget and export** from the repo folder:
   ```powershell
   & "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b assets-src/kara_mixamo.blend -P assets-src/kara_retarget.py -- assets-src/kara_anims/src/<clip>.fbx <name> --inplace --preview
   ```
   Options:
   - `--start N --end N` keeps only part of the clip; use it to cut one clean rep.
   - Leave out `--inplace` only for moves that travel, such as walking lunges.
4. **Check it.** The bone map prints first, so make sure every line is right. Then open `assets-src/kara_anims/<name>.png`. Look for:
   - Feet on the floor.
   - Knees and elbows bending the right way.
   - The loop ending where it starts.

   If a bone isn't matched, the script stops and names it. Pass a map file with `--map assets-src/kara_anims/src/<clip>.map.json` holding `{"clip bone name": "LeftArm"}`, using Mixamo names without `mixamorig:`.
5. **Fix by hand if needed.** Open `assets-src/kara_anims/<name>.blend`, edit the `<name>` action, and re-export Kara's armature with the same FBX settings as `kara_retarget.py`. Simplest: re-run step 3 on a clip exported from that .blend.
6. **Build and look on the phone.** `game/Assets/Resources/Models/Kara3D/Anims/<name>.fbx` is already in place. Build the APK, then open the move's demo. It opens in 3D with a 3D / 2D switch; drag to turn Kara.
7. **Commit** the source clip, `<name>.blend`, `<name>.png` and the Unity `.fbx` plus its `.meta`.

## How the retarget works (if a clip looks wrong)

- **Bone matching:**
  - Bones are matched by name: Mixamo names with any prefix, plus common mocap names like `l_upleg`, `LeftThigh`, `hips_JNT` or `l_forearm`.
  - The spine chain is matched by position between the hips and the neck.
  - Fingers, toes ends and `_End` bones are ignored.
- **Orientation:** the clip is turned upright and to face like Kara (-Y), whatever axes it was saved with.
- **Rest pose:** Kara is first posed like the clip's rest pose, so T-pose clips drive A-pose Kara correctly.
- **Per frame:** each matched bone then copies the clip bone's world rotation change.
- **Hips and floor:** the hips travel is scaled by leg length, and the whole clip is lifted or lowered so Kara's lowest toe touches the floor like at rest.

## Mesh and weights

Only weights and blend shapes reach Unity. Preserve Volume and Corrective Smooth are Blender-only previews, so the weights are tuned with them off.

To rebuild `kara_mixamo.blend` from the pre-fix backup, run `kara_lat_fix.py` (on `kara_mixamo.backup-20261211-1955.blend`), then `kara_elbow_fix.py`, then `kara_hand_fix.py`, then `kara_grip_socket.py`, then `kara_face_paint.py`, then `kara_snout.py`, then `kara_head_form.py`, then `kara_head_parts.py`, then `kara_face_sculpt.py`, then `kara_remesh_head.py`, then `kara_head_layout.py`, then `kara_head_cleanup.py`, then `kara_bandana.py`, then `kara_bake_albedo.py`, then `kara_export_unity.py`.

Grip: there are no finger bones; each hand is a closed fist on its `Hand` bone. Weights snap to the grip sockets (`LeftGrip` / `RightGrip`): in Unity, `Demo3D` puts a dumbbell on each socket and runs a barbell through both sockets' centres, by the exercise's `equipment`. In Unity the socket's local Y (`transform.up`) is the bar direction. Add per-finger bones only if a demo needs an open hand.

## Not done yet

- No highlight on the worked muscles in 3D. The 2D demo has it; switch with 3D / 2D.
- No equipment (bars, benches) in the 3D panel yet.
- Close-up only: a small nick at the back of the elbow with the arm straight and the torso hinged (deadlift), faint creases behind the shoulder, and a shard on the lat with the arm fully overhead. None of these show at demo size. A retopo with proper armpit and elbow loops is the fix if a real clip shows them.
- The only clip so far, `squat`, comes from the made-up test mocap (`anim_test_clip.py`). Replace it with a real Mixamo or mocap squat.
