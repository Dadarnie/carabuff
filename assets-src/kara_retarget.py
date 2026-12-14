# Blender (background): put an animation clip (Mixamo FBX, Rokoko / DeepMotion FBX or BVH, any humanoid glTF) onto Kara
# and export it for the Unity 3D demo. No add-ons needed.
#
# Run: blender -b assets-src/kara_mixamo.blend -P assets-src/kara_retarget.py -- <clip.fbx|.bvh|.glb> <name> [options]
#   <name>        exercise id (back_squat) or 2D demo pattern (squat); Unity plays Anims/<id>.fbx, else Anims/<pattern>.fbx
#   --inplace     drop forward/sideways travel (keep the up/down of the hips)
#   --start N --end N   use only these source frames
#   --map file.json     extra bone names: {"source bone": "Hips" | "LeftArm" | …} (Mixamo names without "mixamorig:")
#   --preview     also render 4 frames to assets-src/kara_anims/<name>.png
# Writes game/Assets/Resources/Models/Kara3D/Anims/<name>.fbx and assets-src/kara_anims/<name>.blend (to tweak keys by hand).
#
# How it works: bones are matched by name (Mixamo names with any prefix, plus common mocap names; the spine chain is
# matched by position between hips and neck). Kara is first posed like the clip's rest pose (so T-pose clips work on
# A-pose Kara), then every frame each matched bone copies the clip bone's world rotation change. The hips move is
# scaled by leg length, and the clip is lifted or lowered so Kara's lowest foot touches the floor like at rest.
import bpy, sys, os, re, json
from mathutils import Matrix, Vector, Quaternion

ARGS = sys.argv[sys.argv.index('--') + 1:]
SRC, NAME = os.path.abspath(ARGS[0]), ARGS[1]
def opt(k, d=None): return ARGS[ARGS.index(k) + 1] if k in ARGS else d
INPLACE, PREVIEW = '--inplace' in ARGS, '--preview' in ARGS
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_FBX = os.path.join(ROOT, 'game', 'Assets', 'Resources', 'Models', 'Kara3D', 'Anims', NAME + '.fbx')
OUT_DIR = os.path.join(ROOT, 'assets-src', 'kara_anims')
P = 'mixamorig:'
kara = bpy.data.objects['Kara']
assert kara.matrix_world == Matrix.Identity(4), 'Kara must sit at the origin, unrotated'

# ---- import the clip ----
before = set(bpy.data.objects)
ext = os.path.splitext(SRC)[1].lower()
if ext == '.fbx': bpy.ops.import_scene.fbx(filepath=SRC, ignore_leaf_bones=False, automatic_bone_orientation=False)
elif ext == '.bvh': bpy.ops.import_anim.bvh(filepath=SRC, update_scene_fps=True, update_scene_duration=True)
elif ext in ('.glb', '.gltf'): bpy.ops.import_scene.gltf(filepath=SRC)
else: raise SystemExit('Clip must be .fbx, .bvh, .glb or .gltf')
new = [o for o in bpy.data.objects if o not in before]
src = max((o for o in new if o.type == 'ARMATURE'), key=lambda o: len(o.data.bones), default=None)
if not src or not (src.animation_data and src.animation_data.action): raise SystemExit('No animated armature in ' + SRC)
act = src.animation_data.action
f0, f1 = (int(x) for x in act.frame_range)
f0, f1 = int(opt('--start', f0)), int(opt('--end', f1))

# ---- match bones ----
def norm(n):
    n = re.split(r'[:|]', n)[-1].lower()
    n = re.sub(r'^(mixamorig\d*[_\-. ]*|(bip0?1|cc_base|def|bn|b|jnt)[_\-. ]+)', '', n)
    return re.sub(r'(_?jnt|_?joint|_?bone)$', '', n)
def side(n):
    if re.search(r'(^|[_\-. ])l([_\-. ]|$)|left', n): return 'Left'
    if re.search(r'(^|[_\-. ])r([_\-. ]|$)|right', n): return 'Right'
    return None
PARTS = [('UpLeg', r'upleg|upperleg|thigh|femur'), ('ToeBase', r'toe'), ('Foot', r'foot|ankle'), ('Leg', r'lowerleg|shin|calf|knee|leg'),
         ('Shoulder', r'shoulder|clavicle|collar'), ('ForeArm', r'forearm|lowerarm|elbow'), ('Hand', r'hand|wrist'), ('Arm', r'upperarm|arm')]
CENTER = [('Hips', r'^(hips?|pelvis)$'), ('Neck', r'^neck\d*$'), ('Head', r'^head$')]
def guess(name):
    n = norm(name)
    for m, rx in CENTER:
        if re.search(rx, n): return m
    s = side(n)
    if s:
        core = re.sub(r'left|right|(^|[_\-. ])[lr]([_\-. ]|$)', '', n)
        for m, rx in PARTS:
            if re.search(rx, core) and not re.search(r'end$|nub|finger|thumb|index|middle|ring|pinky', core): return s + m
    return None
MAP = {}
for b in src.data.bones:
    m = guess(b.name)
    if m and m not in MAP.values(): MAP[b.name] = m
if opt('--map'): MAP.update(json.load(open(opt('--map'))))
inv = {v: k for k, v in MAP.items()}
# Spine chain: the bones between hips and neck, matched by position (first → Spine, last → Spine2, a middle one → Spine1).
if 'Hips' in inv and 'Neck' in inv:
    chain, b = [], src.data.bones[inv['Neck']].parent
    while b and b.name != inv['Hips']: chain.insert(0, b.name); b = b.parent
    for k in [k for k, v in MAP.items() if v.startswith('Spine')]: del MAP[k]
    if chain: MAP[chain[0]] = 'Spine'; MAP[chain[-1]] = 'Spine2'
    if len(chain) >= 3: MAP[chain[len(chain) // 2]] = 'Spine1'
    inv = {v: k for k, v in MAP.items()}
need = ['Hips', 'Spine2', 'Neck', 'Head'] + [s + p for s in ('Left', 'Right') for p in ('UpLeg', 'Leg', 'Foot', 'Arm', 'ForeArm', 'Hand')]
missing = [m for m in need if m not in inv]
print('BONE MAP (clip → Kara):'); [print(f'  {k:28s} → {v}') for k, v in sorted(MAP.items(), key=lambda kv: kv[1])]
if missing: raise SystemExit(f'Could not match {missing}. Add them with --map (see the bone list above).')

# ---- rest-match: pose Kara like the clip's rest pose ----
SW = src.matrix_world.copy()
# Stand the clip up and turn it to face like Kara (-Y, left = +X), whatever axes it was saved with.
def rest_head(m): return SW @ src.data.bones[inv[m]].head_local
up = (rest_head('Head') - rest_head('Hips')).normalized()
C = up.rotation_difference(Vector((0, 0, 1))).to_matrix().to_4x4()
left = (C.to_3x3() @ (rest_head('LeftUpLeg') - rest_head('RightUpLeg'))); left.z = 0
face = left.normalized().cross(Vector((0, 0, 1)))
C = face.rotation_difference(Vector((0, -1, 0))).to_matrix().to_4x4() @ C
SW = C @ SW
if C != Matrix.Identity(4): print('turned the clip upright / to face -Y')
def src_rest(m): b = src.data.bones[inv[m]]; return SW @ b.matrix_local
order = [b.name for b in kara.data.bones]          # parents come before children
REL = {b.name: (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local.copy() for b in kara.data.bones}
match = {}                                          # Kara bone → armature-space matrix in the clip's rest pose
for n in order:
    b = kara.data.bones[n]; par = match[b.parent.name] if b.parent else Matrix.Identity(4)
    M = par @ REL[n] if b.parent else REL[n].copy()
    m = n[len(P):]
    if m in inv and m != 'Hips':
        sb = src.data.bones[inv[m]]
        want = ((SW @ sb.matrix_local).to_3x3() @ Vector((0, 1, 0))).normalized()   # clip bone direction at rest
        have = (M.to_3x3() @ Vector((0, 1, 0))).normalized()
        R = have.rotation_difference(want).to_matrix()
        loc = M.translation.copy(); M = (R @ M.to_3x3()).to_4x4(); M.translation = loc
    match[n] = M
def Q(M): return M.to_3x3().normalized().to_quaternion()
OFF = {m: Q(src_rest(m)).inverted() for m in inv}   # undo the clip's rest rotation

# ---- bake every frame ----
for o in kara.children: o.hide_viewport = True      # skip skinning while baking (fast)
kara.animation_data_create(); kara.animation_data.action = bpy.data.actions.new(NAME)
for pb in kara.pose.bones: pb.rotation_mode = 'QUATERNION'
def leg(head, names): return sum((head(names[i]) - head(names[i + 1])).length for i in range(len(names) - 1))
k = leg(lambda m: kara.data.bones[P + m].head_local, ['LeftUpLeg', 'LeftLeg', 'LeftFoot']) / \
    leg(lambda m: SW @ src.data.bones[inv[m]].head_local, ['LeftUpLeg', 'LeftLeg', 'LeftFoot'])   # leg-length ratio for the hips travel
ht0 = kara.data.bones[P + 'Hips'].head_local.copy()
bpy.context.scene.frame_set(f0); hs0 = SW @ src.pose.bones[inv['Hips']].head   # travel is measured from the first frame (BVH rests at 0)
frames, prevq = {}, {}
for f in range(f0, f1 + 1):
    bpy.context.scene.frame_set(f)
    cur = {}
    for n in order:
        b = kara.data.bones[n]; m = n[len(P):]
        par = cur[b.parent.name] if b.parent else Matrix.Identity(4)
        base = par @ REL[n] if b.parent else REL[n].copy()
        if m in inv:
            q = Q(SW @ src.pose.bones[inv[m]].matrix) @ OFF[m] @ Q(match[n])
            M = q.to_matrix().to_4x4(); M.translation = base.translation
            if m == 'Hips':
                hs = SW @ src.pose.bones[inv['Hips']].head
                d = (hs - hs0) * k
                if INPLACE: d.x = d.y = 0
                M.translation = ht0 + d
        else: M = base
        cur[n] = M
    frames[f] = cur
# floor: keep Kara's lowest toe at its rest height
def low(cur): return min((cur[P + t] @ Vector((0, kara.data.bones[P + t].length, 0))).z for t in ('LeftToeBase', 'RightToeBase'))
rest_low = min((kara.data.bones[P + t].tail_local.z) for t in ('LeftToeBase', 'RightToeBase'))
lift = rest_low - min(low(c) for c in frames.values())
for f, cur in frames.items():
    for M in cur.values(): M.translation.z += lift
    for n in order:
        b = kara.data.bones[n]; pb = kara.pose.bones[n]
        M = cur[n]; par = cur[b.parent.name] if b.parent else None
        basis = (REL[n].inverted() @ (par.inverted() @ M)) if par is not None else (REL[n].inverted() @ M)
        loc, q, _ = basis.decompose()
        if n in prevq: q.make_compatible(prevq[n])
        prevq[n] = q
        pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=f - f0)
        if n == P + 'Hips': pb.location = loc; pb.keyframe_insert('location', frame=f - f0)
for o in kara.children: o.hide_viewport = False
sc = bpy.context.scene; sc.frame_start, sc.frame_end = 0, f1 - f0
print(f'baked {f1 - f0 + 1} frames at {sc.render.fps} fps, floor lift {lift:+.3f} m, hips scale {k:.2f}')

# ---- clean up the clip, save, export ----
for o in new: bpy.data.objects.remove(o, do_unlink=True)
for a in [a for a in bpy.data.actions if a != kara.animation_data.action]: bpy.data.actions.remove(a)
os.makedirs(OUT_DIR, exist_ok=True); os.makedirs(os.path.dirname(OUT_FBX), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, NAME + '.blend'), copy=True)
bpy.ops.object.select_all(action='DESELECT'); kara.select_set(True); bpy.context.view_layer.objects.active = kara
bpy.ops.export_scene.fbx(filepath=OUT_FBX, use_selection=True, object_types={'ARMATURE'}, use_armature_deform_only=False, add_leaf_bones=False,
                         bake_anim=True, bake_anim_use_all_actions=False, bake_anim_use_nla_strips=False, bake_anim_force_startend_keying=True,
                         bake_anim_simplify_factor=0.0, apply_scale_options='FBX_SCALE_ALL', axis_forward='-Z', axis_up='Y')
print('wrote', OUT_FBX)

if PREVIEW:  # 4 frames side by side, front 3/4 view, for a quick look
    import math
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.8; cam.location = (3.2, -4.6, 1.0); cam.rotation_euler = (math.radians(88), 0, math.radians(35))
    sc.render.engine = 'BLENDER_WORKBENCH'; sc.render.resolution_x = sc.render.resolution_y = 360
    shots = []
    for i in range(4):
        sc.frame_set(round(i * sc.frame_end / 3)); sc.render.filepath = os.path.join(OUT_DIR, f'_{i}.png'); bpy.ops.render.render(write_still=True); shots.append(sc.render.filepath)
    strip = bpy.data.images.new('strip', 360 * 4, 360); px = [0.0] * (360 * 4 * 360 * 4)
    for i, s in enumerate(shots):
        im = bpy.data.images.load(s); p = list(im.pixels)
        for y in range(360):
            px[(y * 1440 + i * 360) * 4:(y * 1440 + i * 360 + 360) * 4] = p[y * 360 * 4:(y + 1) * 360 * 4]
        os.remove(s)
    strip.pixels = px; strip.filepath_raw = os.path.join(OUT_DIR, NAME + '.png'); strip.file_format = 'PNG'; strip.save()
    print('preview', strip.filepath_raw)
