# Blender (background): one-off fix for kara_mixamo.blend made before kara_mixamo_rig.py undid the head turn.
# kara_rigged_v2.blend is posed with the head turned 70 deg (DEF-spine.006); the eyes, lids, brows, headband and band tail
# kept that turned placement while the body went back to rest pose, so they sat around the side of the head.
# This reads the turn from kara_rigged_v2.blend and undoes it on those pieces (children of mixamorig:Head).
# Run: blender -b --factory-startup -P assets-src/kara_head_fix.py
import bpy, os
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'kara_rigged_v2.blend'))
rig = bpy.data.objects['RIG_kara_master']; pb = rig.pose.bones['DEF-spine.006']
HEAD_POSE = rig.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ rig.matrix_world.inverted()
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'kara_mixamo.blend'))
fixed = []
for o in bpy.data.objects:
    if o.parent and o.parent.name == 'Kara' and o.parent_type == 'BONE' and o.parent_bone == 'mixamorig:Head':
        o.matrix_world = HEAD_POSE.inverted() @ o.matrix_world; fixed.append(o.name)
print('fixed', len(fixed), fixed)
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
