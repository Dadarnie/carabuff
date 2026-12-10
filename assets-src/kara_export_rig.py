# Blender (background): export the rigged Kara (kara_rigged_v2.blend) as a skinned glb for the app's 3D demos.
# Deform bones only, rest pose, no animation. Run: blender -b assets-src/kara_rigged_v2.blend -P assets-src/kara_export_rig.py -- public/models/kara_hero.glb
import bpy, sys
OUT = sys.argv[sys.argv.index('--') + 1]
rig = bpy.data.objects['RIG_kara_master']
if rig.animation_data: rig.animation_data.action = None
rig.data.pose_position = 'REST'
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
    if o.type in ('MESH', 'ARMATURE') and not o.name.startswith(('WGT-', 'META')) and o.name != 'Sphere' and (o == rig or o.parent == rig):
        o.select_set(True)
# Lighter for phones: thin the very dense hem lines and the body (applied only in the export, the .blend is not saved).
for o in bpy.data.objects:
    if o.type == 'MESH' and o.select_get():
        r = 0.06 if 'hem' in o.name else 0.45 if o.name == 'kara_master' else None
        if r:
            d = o.modifiers.new('lite', 'DECIMATE'); d.ratio = r
            o.modifiers.move(len(o.modifiers) - 1, 0)   # before the Armature modifier
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_skins=True, export_def_bones=True,
                          export_animations=False, export_apply=True, export_draco_mesh_compression_enable=False, export_image_format='WEBP')
print('wrote', OUT)
