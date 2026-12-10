# Blender (background): the dashboard Kara (public/models/kara.glb) with a simple skeleton, for the exercise demos.
# Joins the body and arm pieces, adds bones at Kara's joints, skins with automatic weights, exports a skinned glb.
# Run: blender -b --factory-startup --python assets-src/kara_demo_rig.py -- public/models/kara_rig.glb
import bpy, sys
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1:][0]
bpy.ops.wm.read_factory_settings(use_empty=True)
import os
bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'kara.glb'))

meshes = [o for o in bpy.data.objects if o.type == 'MESH']
for o in meshes:  # bake transforms so the join keeps the arms where they are
    o.select_set(True)
bpy.context.view_layer.objects.active = next(o for o in meshes if o.name == 'KaraBody')
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.object.join()
body = bpy.context.view_layer.objects.active
body.name = 'Kara'

# Joints (Blender: Kara faces -Y, L side = -X here, matching KaraArmL at x -0.58).
J = {
    'hips': ((0, 0.02, 0.86), (0, 0.02, 1.15)),
    'chest': ((0, 0.02, 1.15), (0, 0.04, 1.62)),
    'head': ((0, 0.04, 1.62), (0, -0.02, 2.15)),
}
for s, t in ((-1, 'L'), (1, 'R')):
    J['upperArm' + t] = ((s * 0.5, 0.02, 1.52), (s * 0.63, 0.0, 1.13))
    J['foreArm' + t] = ((s * 0.63, 0.0, 1.13), (s * 0.68, -0.03, 0.72))
    J['thigh' + t] = ((s * 0.21, 0.0, 0.84), (s * 0.21, 0.0, 0.38))
    J['shin' + t] = ((s * 0.21, 0.0, 0.38), (s * 0.21, 0.02, 0.03))
PARENT = {'chest': 'hips', 'head': 'chest', 'upperArmL': 'chest', 'upperArmR': 'chest', 'foreArmL': 'upperArmL', 'foreArmR': 'upperArmR',
          'thighL': 'hips', 'thighR': 'hips', 'shinL': 'thighL', 'shinR': 'thighR'}

bpy.ops.object.select_all(action='DESELECT')
bpy.ops.object.armature_add(location=(0, 0, 0))
arm = bpy.context.active_object; arm.name = 'KaraRig'
bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones
for b in list(eb): eb.remove(b)
for n, (h, tl) in J.items():
    b = eb.new(n); b.head = Vector(h); b.tail = Vector(tl)
for n, p in PARENT.items(): eb[n].parent = eb[p]
bpy.ops.object.mode_set(mode='OBJECT')

body.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_NAME')
# Weights by distance to each bone (heat weighting fails on this metaball mesh): the 2 nearest bones, blended near joints.
segs = {n: (Vector(h), Vector(t)) for n, (h, t) in J.items()}
def dist(p, a, b):
    ab = b - a; k = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); return (a + ab * k - p).length
vg = {n: body.vertex_groups.get(n) or body.vertex_groups.new(name=n) for n in J}
for v in body.data.vertices:
    p = body.matrix_world @ v.co
    if p.z > 1.7: vg['head'].add([v.index], 1.0, 'REPLACE'); continue   # rigid head and horns
    side = 'L' if p.x < 0 else 'R'
    cand = [n for n in J if not (n.endswith('L') and side == 'R') and not (n.endswith('R') and side == 'L')]
    d = sorted((dist(p, *segs[n]), n) for n in cand)[:2]
    w0 = 1.0 / (d[0][0] + 1e-3) ** 4; w1 = 1.0 / (d[1][0] + 1e-3) ** 4
    vg[d[0][1]].add([v.index], w0 / (w0 + w1), 'REPLACE'); vg[d[1][1]].add([v.index], w1 / (w0 + w1), 'REPLACE')
print('groups', [g.name for g in body.vertex_groups])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_skins=True, export_animations=False, export_apply=False)
print('wrote', OUT)
