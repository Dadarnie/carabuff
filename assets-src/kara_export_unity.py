# Blender (background): export Kara (kara_mixamo.blend) to Unity after editing the mesh or weights.
# Run: blender -b assets-src/kara_mixamo.blend -P assets-src/kara_export_unity.py
# Same settings as the export at the end of kara_mixamo_rig.py; the .blend itself is not changed.
import bpy, os
arm = bpy.data.objects['Kara']
OUT_FBX = os.path.abspath(os.path.join(os.path.dirname(bpy.data.filepath), '..', 'game', 'Assets', 'Resources', 'Models', 'Kara3D', 'kara3d.fbx'))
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
                         use_mesh_modifiers=True, mesh_smooth_type='FACE', path_mode='STRIP', use_triangles=True)   # blender-export-pipelines unity_skeletal + triangulate (tangents match); non-deform bones kept on purpose (grip sockets)
print('wrote', OUT_FBX)
