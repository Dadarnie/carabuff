# Blender (background): render an SVG of flat shapes to a square PNG (Workbench, exact colours). Used for app icons.
# blender -b --factory-startup --python assets-src/svg2png.py -- in.svg out.png 512
import bpy, sys
from mathutils import Vector
src, out, px = sys.argv[sys.argv.index('--') + 1:][:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_curve.svg(filepath=src)
objs = [o for o in bpy.context.scene.objects if o.type == 'CURVE']
for i, o in enumerate(objs): o.location.z += i * 0.0001
bb = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
mn = Vector((min(v.x for v in bb), min(v.y for v in bb), 0)); mx = Vector((max(v.x for v in bb), max(v.y for v in bb), 0))
sc = bpy.context.scene
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(mx.x - mn.x, mx.y - mn.y)
cam.location = ((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, 10)
sc.render.engine = 'BLENDER_WORKBENCH'
sc.display.shading.light = 'FLAT'; sc.display.shading.color_type = 'MATERIAL'
sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x = sc.render.resolution_y = int(px)
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
