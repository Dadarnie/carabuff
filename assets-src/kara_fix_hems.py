# Blender (background): make the shorts hem lines follow the skeleton in kara_rigged_v2.blend.
# Converts each hem curve to mesh, copies skin weights from the body (nearest surface), adds an Armature modifier.
# Run: blender -b assets-src/kara_rigged_v2.blend -P assets-src/kara_fix_hems.py
import bpy
body = bpy.data.objects['kara_master']; rig = bpy.data.objects['RIG_kara_master']
if rig.animation_data: rig.animation_data.action = None
for ob in [o for o in bpy.data.objects if o.type == 'CURVE' and 'hem' in o.name]:
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.convert(target='MESH')
    ob = bpy.context.view_layer.objects.active
    mw = ob.matrix_world.copy(); ob.parent = None; ob.matrix_world = mw
    for g in body.vertex_groups: ob.vertex_groups.new(name=g.name)
    dt = ob.modifiers.new('weights', 'DATA_TRANSFER'); dt.object = body; dt.use_vert_data = True
    dt.data_types_verts = {'VGROUP_WEIGHTS'}; dt.vert_mapping = 'POLYINTERP_NEAREST'
    bpy.ops.object.datalayout_transfer(modifier=dt.name); bpy.ops.object.modifier_apply(modifier=dt.name)
    ob.parent = rig; ob.matrix_parent_inverse = rig.matrix_world.inverted()
    am = ob.modifiers.new('rig', 'ARMATURE'); am.object = rig
    print('fixed', ob.name, len(ob.data.vertices))
bpy.ops.wm.save_mainfile()
