# Blender (background): front and back renders of the rigged Kara at rest. Run: blender -b <file> -P this -- <out_dir>
import bpy, math, sys, os
O = sys.argv[sys.argv.index('--') + 1]
sc = bpy.context.scene; rig = bpy.data.objects['RIG_kara_master']
if rig.animation_data: rig.animation_data.action = None
cam = bpy.data.objects.new('C2', bpy.data.cameras.new('C2')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 60
for o in bpy.data.objects:
    if o.name.startswith(('WGT-', 'META')): o.hide_render = True
sc.render.resolution_x = sc.render.resolution_y = 420
for n, (loc, rot) in {'front': ((0, -3.2, 1.3), (90, 0, 0)), 'back': ((0, 3.2, 1.3), (90, 0, 180))}.items():
    cam.location = loc; cam.rotation_euler = [math.radians(a) for a in rot]
    sc.render.filepath = os.path.join(O, 'tank_' + n + '.png'); bpy.ops.render.render(write_still=True)
