# Blender (background): rig kara_master with a Rigify basic_human, joints placed for Kara's proportions.
# Run: blender -b assets-src/kara_master.blend -P assets-src/kara_rig.py -- <out.blend>
# Uses the blender-character-rigging skill scripts (rigify_build, bind_mesh, stress_poses).
import bpy, sys, os
from mathutils import Vector
SK = os.path.expanduser('~/.claude/skills-blender/blender-character-rigging/scripts'); sys.path.insert(0, SK)
import rigify_build, bind_mesh, stress_poses
OUT = sys.argv[sys.argv.index('--') + 1:][0]
Z = 0.9975   # the master was lifted by this so feet sit at Z=0; joints below are read off the front/side renders in the old frame
def P(x, y, z): return Vector((x, y, z + Z))
print('ADD', rigify_build.run(add='basic_human', fit='kara_master'))
meta = bpy.data.objects['metarig'] if 'metarig' in bpy.data.objects else next(o for o in bpy.data.objects if o.type == 'ARMATURE')
# joints sit at the pivot (inside the volume). L side = +X (facing -Y)
J = {'spine': (P(0, 0.03, -0.12), P(0, 0.03, -0.02)), 'spine.001': (None, P(0, 0.02, 0.10)), 'spine.002': (None, P(0, 0.02, 0.22)),
     'spine.003': (None, P(0, 0.03, 0.36)), 'spine.004': (None, P(0, 0.05, 0.42)), 'spine.005': (None, P(0, 0.03, 0.50)), 'spine.006': (None, P(0, -0.02, 0.86)),
     'shoulder.L': (P(0.06, 0.0, 0.36), P(0.30, 0.06, 0.34)), 'upper_arm.L': (P(0.36, 0.08, 0.30), P(0.45, 0.12, 0.05)),
     'forearm.L': (None, P(0.47, 0.06, -0.22)), 'hand.L': (None, P(0.47, 0.05, -0.38)),
     'thigh.L': (P(0.14, 0.03, -0.20), P(0.15, 0.0, -0.58)), 'shin.L': (None, P(0.145, 0.04, -0.90)),
     'foot.L': (None, P(0.14, -0.10, -0.97)), 'toe.L': (None, P(0.14, -0.17, -0.99)),
     'heel.02.L': (P(0.10, 0.06, -0.99), P(0.18, 0.06, -0.99)), 'pelvis.L': (P(0, 0.03, -0.12), P(0.16, -0.05, -0.02))}
bpy.context.view_layer.objects.active = meta; meta.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
eb = meta.data.edit_bones
for name, (head, tail) in J.items():
    if name not in eb: print('missing bone', name); continue
    b = eb[name]
    b.head = head if head is not None else b.parent.tail   # chains: each bone starts where its parent ends
    b.tail = tail
for name in [b.name for b in eb if b.name.endswith('.R')]: eb.remove(eb[name])
bpy.ops.armature.select_all(action='SELECT'); bpy.ops.armature.symmetrize(direction='POSITIVE_X')
bpy.ops.object.mode_set(mode='OBJECT')
print('GEN', rigify_build.run(metarig=meta.name, generate=True))
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and o is not meta)
print('BIND', bind_mesh.run(armature=rig.name, meshes=['kara_master']))
# accessories ride rigidly on the head bone
head_bone = 'DEF-spine.006' if 'DEF-spine.006' in rig.data.bones else 'head'
for ob in [o for o in bpy.data.objects if o.type == 'MESH' and o.name != 'kara_master']:
    mwo = ob.matrix_world.copy(); ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = head_bone; ob.matrix_world = mwo
print('STRESS', stress_poses.run(armature=rig.name))
meta.hide_set(True); meta.hide_render = True
bpy.ops.wm.save_as_mainfile(filepath=OUT)
