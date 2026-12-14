# Blender (background): Kara as a Mixamo-compatible humanoid for the 3D exercise demo.
# Reads kara_rigged_v2.blend (Rigify rig, not changed), builds an armature named "Kara" with Mixamo bone names
# (mixamorig:Hips, Spine, Spine1, Spine2, Neck, Head, LeftShoulder, LeftArm, LeftForeArm, LeftHand, LeftUpLeg, LeftLeg,
# LeftFoot, LeftToeBase …) on the Rigify joints, moves the skin weights over (Rigify's DEF segments merged per Mixamo bone),
# drops the Rigify rig, saves kara_mixamo.blend and exports the skinned model for Unity (rest pose, no animation).
# Run: blender -b assets-src/kara_rigged_v2.blend -P assets-src/kara_mixamo_rig.py -- assets-src/kara_mixamo.blend game/Assets/Resources/Models/Kara3D/kara3d.fbx
import bpy, sys, os
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:]
OUT_BLEND, OUT_FBX = os.path.abspath(ARGS[0]), os.path.abspath(ARGS[1])
P = 'mixamorig:'
rig = bpy.data.objects['RIG_kara_master']

# Mixamo bone → (parent, Rigify DEF bones merged into it; the first gives the head, the last the tail)
BONES = {'Hips': (None, ['DEF-spine', 'DEF-pelvis.L', 'DEF-pelvis.R']), 'Spine': ('Hips', ['DEF-spine.001']),
         'Spine1': ('Spine', ['DEF-spine.002']), 'Spine2': ('Spine1', ['DEF-spine.003', 'DEF-breast.L', 'DEF-breast.R']),
         'Neck': ('Spine2', ['DEF-spine.004', 'DEF-spine.005']), 'Head': ('Neck', ['DEF-spine.006'])}
for s, S in (('L', 'Left'), ('R', 'Right')):
    BONES.update({f'{S}Shoulder': ('Spine2', [f'DEF-shoulder.{s}']), f'{S}Arm': (f'{S}Shoulder', [f'DEF-upper_arm.{s}', f'DEF-upper_arm.{s}.001']),
                  f'{S}ForeArm': (f'{S}Arm', [f'DEF-forearm.{s}', f'DEF-forearm.{s}.001']), f'{S}Hand': (f'{S}ForeArm', [f'DEF-hand.{s}']),
                  f'{S}UpLeg': ('Hips', [f'DEF-thigh.{s}', f'DEF-thigh.{s}.001']), f'{S}Leg': (f'{S}UpLeg', [f'DEF-shin.{s}', f'DEF-shin.{s}.001']),
                  f'{S}Foot': (f'{S}Leg', [f'DEF-foot.{s}']), f'{S}ToeBase': (f'{S}Foot', [f'DEF-toe.{s}'])})
# segments that only add weight (not position): pelvis and breast bones
WEIGHT_ONLY = {'DEF-pelvis.L', 'DEF-pelvis.R', 'DEF-breast.L', 'DEF-breast.R'}

# Read the Rigify joints and rolls (world space; the rig has an identity transform).
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
J = {b.name: (rig.matrix_world @ b.head.copy(), rig.matrix_world @ b.tail.copy(), b.roll) for b in rig.data.edit_bones if b.name.startswith('DEF-')}
bpy.ops.object.mode_set(mode='OBJECT')

arm = bpy.data.objects.new('Kara', bpy.data.armatures.new('Kara')); bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones
for name, (parent, src) in BONES.items():
    pos = [n for n in src if n not in WEIGHT_ONLY]
    b = eb.new(P + name); b.head, b.tail, b.roll = J[pos[0]][0], J[pos[-1]][1], J[pos[0]][2]
    if parent: b.parent = eb[P + parent]; b.use_connect = (b.head - eb[P + parent].tail).length < 1e-4
# Mixamo's end bones (not deforming), so the hierarchy matches a Mixamo character.
for end, at in (('HeadTop_End', 'Head'), ('LeftToe_End', 'LeftToeBase'), ('RightToe_End', 'RightToeBase')):
    p = eb[P + at]; b = eb.new(P + end); b.head = p.tail; b.tail = p.tail + (p.tail - p.head).normalized() * 0.05; b.parent = p; b.use_deform = False
bpy.ops.object.mode_set(mode='OBJECT')

# Skin: sum each vertex's DEF weights into the Mixamo groups, then point the Armature modifier at Kara.
SRC2DST = {d: P + m for m, (_, src) in BONES.items() for d in src}
for o in [o for o in bpy.data.objects if o.type == 'MESH' and o.parent == rig and o.vertex_groups]:
    old = {g.index: g.name for g in o.vertex_groups}
    new = {}
    for v in o.data.vertices:
        acc = {}
        for g in v.groups:
            dst = SRC2DST.get(old.get(g.group))
            if dst and g.weight > 0: acc[dst] = acc.get(dst, 0) + g.weight
        for dst, w in acc.items(): new.setdefault(dst, []).append((v.index, w))
    for g in list(o.vertex_groups): o.vertex_groups.remove(g)
    for dst, vw in new.items():
        g = o.vertex_groups.new(name=dst)
        for i, w in vw: g.add([i], min(w, 1.0), 'REPLACE')
    for m in o.modifiers:
        if m.type == 'ARMATURE': m.object = arm
    mw = o.matrix_world.copy(); o.parent = arm; o.parent_type = 'OBJECT'; o.matrix_world = mw
# Head pieces (eyes, lids, brows, headband) ride the Head bone.
# The Rigify file is posed with the head turned 70 deg; the new rig is in rest pose, so undo that turn on the head pieces.
pbh = rig.pose.bones['DEF-spine.006']; HEAD_POSE = rig.matrix_world @ pbh.matrix @ pbh.bone.matrix_local.inverted() @ rig.matrix_world.inverted()
for o in [o for o in bpy.data.objects if o.parent == rig and o.parent_type == 'BONE' and o.parent_bone == 'DEF-spine.006']:
    mw = HEAD_POSE.inverted() @ o.matrix_world; o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = P + 'Head'; o.matrix_world = mw

# Drop the Rigify rig, its widgets, the metarig and the stray sphere.
for o in [o for o in bpy.data.objects if o == rig or o.name.startswith(('WGT-', 'META')) or o.name == 'Sphere' or o.parent == rig]:
    bpy.data.objects.remove(o, do_unlink=True)
for c in [c for c in bpy.data.collections if c.name.startswith('WGT')]: bpy.data.collections.remove(c)
os.makedirs(os.path.dirname(OUT_BLEND), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
print('saved', OUT_BLEND)

# Export for Unity: body at full detail, shorts hems at 30%, flat materials (Unity's
# toon shader colours them), rest pose, deform bones + the end bones, no leaf bones.
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
    if o == arm or (o.type == 'MESH' and o.parent == arm): o.select_set(True)
    if o.type == 'MESH' and o.parent == arm:
        r = 0.3 if 'hem' in o.name else None   # body at full detail (~21k verts); hems are dense cloth strips, keep 30%
        if r:
            d = o.modifiers.new('lite', 'DECIMATE'); d.ratio = r; o.modifiers.move(len(o.modifiers) - 1, 0)
os.makedirs(os.path.dirname(OUT_FBX), exist_ok=True)
bpy.ops.export_scene.fbx(filepath=OUT_FBX, use_selection=True, object_types={'ARMATURE', 'MESH'}, use_armature_deform_only=False,
                         add_leaf_bones=False, bake_anim=False, apply_scale_options='FBX_SCALE_ALL', axis_forward='-Z', axis_up='Y',
                         use_mesh_modifiers=True, mesh_smooth_type='FACE', path_mode='STRIP')
print('wrote', OUT_FBX)
