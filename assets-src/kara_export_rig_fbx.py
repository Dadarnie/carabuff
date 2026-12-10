# Blender (background): export the rigged Kara as a skinned FBX for the Unity 3D demos (M4). Same selection and
# phone decimation as kara_export_rig.py; deform bones only, no leaf bones, rest pose. The .blend is not saved.
# Run: blender -b assets-src/kara_rigged_v2.blend -P assets-src/kara_export_rig_fbx.py -- game/Assets/Resources/Models/kara_rig.fbx
import bpy, sys
OUT = sys.argv[sys.argv.index('--') + 1]
rig = bpy.data.objects['RIG_kara_master']
if rig.animation_data: rig.animation_data.action = None
rig.data.pose_position = 'REST'
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
    if o.type in ('MESH', 'ARMATURE') and not o.name.startswith(('WGT-', 'META')) and o.name != 'Sphere' and (o == rig or o.parent == rig):
        o.select_set(True)
for o in bpy.data.objects:
    if o.type == 'MESH' and o.select_get():
        r = 0.06 if 'hem' in o.name else 0.45 if o.name == 'kara_master' else None
        if r:
            d = o.modifiers.new('lite', 'DECIMATE'); d.ratio = r
            o.modifiers.move(len(o.modifiers) - 1, 0)
# FBX can't carry the skin's node graph (vertex colours mixed with a texture), so bake its Base Color to one texture
# (Cycles, diffuse colour only) and wire that straight into Base Color for the export.
import os
skin = bpy.data.materials['PBR_Material']; nt = skin.node_tree
bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
baked = bpy.data.images.new('kara_skin', 1024, 1024)
node = nt.nodes.new('ShaderNodeTexImage'); node.image = baked; nt.nodes.active = node
bpy.context.scene.render.engine = 'CYCLES'; bpy.context.scene.cycles.samples = 4
sel = [o for o in bpy.context.selected_objects]
body = [o for o in sel if o.type == 'MESH' and any(sl.material == skin for sl in o.material_slots)]
bpy.ops.object.select_all(action='DESELECT')
for o in body: o.select_set(True)
bpy.context.view_layer.objects.active = body[0]
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=8)
tex = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'kara_skin.png')
baked.filepath_raw = tex; baked.file_format = 'PNG'; baked.save()
nt.links.new(node.outputs['Color'], bsdf.inputs['Base Color'])
for o in sel: o.select_set(True)
bpy.ops.export_scene.fbx(filepath=OUT, use_selection=True, object_types={'ARMATURE', 'MESH'}, use_armature_deform_only=True,
                         add_leaf_bones=False, bake_anim=False, apply_scale_options='FBX_SCALE_ALL', axis_forward='-Z', axis_up='Y',
                         use_mesh_modifiers=True, mesh_smooth_type='FACE', path_mode='COPY', embed_textures=True)
print('wrote', OUT)
