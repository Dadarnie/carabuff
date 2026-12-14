# Blender (background): render Kara in a test pose for deformation review.
# Run: blender -b assets-src/kara_mixamo.blend -P assets-src/kara_pose_render.py -- <T|pose|rest|elbow|squat|bench|benchtop|deadlift> <out_prefix>
# Writes <out_prefix>_front.png, _back.png, _armpit.png (Workbench, studio light + cavity so muscle forms read).
import bpy, sys, math
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index('--') + 1:]; MODE, OUT = argv[0], argv[1]; BARS = 'bars' in argv[2:]
a = bpy.data.objects['Kara']; P = 'mixamorig:'; sc = bpy.context.scene
for pb in a.pose.bones: pb.rotation_mode = 'QUATERNION'; pb.matrix_basis = Matrix.Identity(4)
bpy.context.view_layer.update()
def aim(name, target, roll_deg=0):
    pb = a.pose.bones[P + name]; b = pb.bone
    d = (pb.tail - pb.head).normalized(); R = d.rotation_difference(Vector(target).normalized()).to_matrix().to_4x4()
    if roll_deg: R = Matrix.Rotation(math.radians(roll_deg), 4, Vector(target).normalized()) @ R
    M = pb.matrix.copy(); h = M.translation.copy(); M.translation = (0, 0, 0)
    pb.matrix = Matrix.Translation(h) @ R @ M; bpy.context.view_layer.update()
if MODE == 'T':
    for s, x in (('Left', 1), ('Right', -1)): aim(s + 'Arm', (x, 0, 0)); aim(s + 'ForeArm', (x, 0, 0))
elif MODE == 'pose':   # left arm overhead, right arm forward with the elbow bent (row / press stretch)
    pb = a.pose.bones[P + 'LeftShoulder']; d = (pb.tail - pb.head).normalized(); aim('LeftShoulder', (d.x, d.y, d.z + 0.4))   # collarbone lifts, as in real clips
    aim('LeftArm', (0.35, 0.05, 1)); aim('LeftForeArm', (0.15, 0.05, 1))
    aim('RightArm', (-0.25, -1, -0.15)); aim('RightForeArm', (-0.1, -0.3, 1))
elif MODE == 'elbow':   # arms down, elbows bent 120 deg (forearms forward and up)
    for s in ('Left', 'Right'):
        pb = a.pose.bones[P + s + 'Arm']; d = (pb.tail - pb.head).normalized()
        aim(s + 'ForeArm', Matrix.Rotation(math.radians(-120), 3, 'X') @ d)
elif MODE == 'squat':   # bottom of a bodyweight squat: thighs near level, arms reaching forward
    for s, x in (('Left', 1), ('Right', -1)):
        aim(s + 'UpLeg', (0.25 * x, -0.9, -0.35)); aim(s + 'Leg', (0.05 * x, 0.3, -1)); aim(s + 'Foot', (0.05 * x, -1, -0.3))
        aim(s + 'Arm', (0.12 * x, -1, -0.05)); aim(s + 'ForeArm', (0.05 * x, -1, 0))
    aim('Spine', (0, -0.35, 1))
elif MODE in ('bench', 'benchtop'):   # bench press, standing frame: bottom = elbows out and down, forearms forward; top = arms straight
    for s, x in (('Left', 1), ('Right', -1)):
        if MODE == 'bench': aim(s + 'Arm', (0.85 * x, -0.25, -0.35)); aim(s + 'ForeArm', (0.05 * x, -1, 0.05))
        else: aim(s + 'Arm', (0.2 * x, -1, 0)); aim(s + 'ForeArm', (0.15 * x, -1, 0))
elif MODE == 'deadlift':   # start of a deadlift: hips hinged, back flat, arms hanging straight to the bar
    aim('Hips', (0, -0.62, 0.78)); aim('Spine', (0, -0.72, 0.69))   # hinge mostly at the hips, a little through the spine
    for s, x in (('Left', 1), ('Right', -1)):
        aim(s + 'UpLeg', (0.08 * x, -0.45, -1)); aim(s + 'Leg', (0.03 * x, 0.15, -1))
        aim(s + 'Arm', (0.08 * x, -0.1, -1)); aim(s + 'ForeArm', (0.05 * x, 0, -1))
elif MODE == 'wrist':   # wrists bent the way a grip loads them: left flexed, right extended, forearms forward
    for s, x, k in (('Left', 1, 1), ('Right', -1, -1)):
        aim(s + 'ForeArm', (0.1 * x, -1, -0.1)); fd = a.pose.bones[P + s + 'ForeArm']; fd = (fd.tail - fd.head).normalized()
        aim(s + 'Hand', Matrix.Rotation(math.radians(40 * k), 3, Vector((1, 0, 0))) @ fd)
if BARS:   # a dumbbell handle snapped to each grip socket (LeftGrip / RightGrip bones, kara_grip_socket.py)
    import bmesh
    for s in ('Left', 'Right'):
        me2 = bpy.data.meshes.new('bar'); bm = bmesh.new()
        bmesh.ops.create_cone(bm, segments=20, radius1=0.016, radius2=0.016, depth=0.34, cap_ends=True)
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(-90), 3, 'X'))   # cylinder along bone Y
        bm.to_mesh(me2)
        bar = bpy.data.objects.new(s + '_bar', me2); sc.collection.objects.link(bar)
        bar.matrix_world = a.matrix_world @ a.pose.bones[s + 'Grip'].matrix
for o in bpy.data.objects:
    if o.type == 'MESH' and o.name.startswith('Kara_shorts_hem'): o.hide_render = False
sc.render.engine = 'BLENDER_WORKBENCH'; sh = sc.display.shading
sh.light = 'STUDIO'; sh.color_type = 'SINGLE'; sh.single_color = (0.55, 0.57, 0.6); sh.show_cavity = True
sh.cavity_type = 'BOTH'; sh.cavity_ridge_factor = 1.2; sh.cavity_valley_factor = 1.4; sh.show_specular_highlight = False
sc.render.resolution_x, sc.render.resolution_y = 900, 1100; sc.render.film_transparent = False
cam = bpy.data.objects.new('rcam', bpy.data.cameras.new('rcam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'
def shot(name, loc, look, scale):
    cam.location = loc; cam.data.ortho_scale = scale
    cam.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = f'{OUT}_{name}.png'; bpy.ops.render.render(write_still=True)
w = 2.3 if MODE != 'rest' else 2.0
shot('front', (0, -6, 1.2), (0, 0, 1.2), w)
shot('back', (0, 6, 1.2), (0, 0, 1.2), w)
shot('armpit', (2.2, -4.2, 1.25), (0.25, 0, 1.2), 0.85)
shot('armback', (2.0, 4.2, 0.9), (0.25, 0, 1.2), 0.85)
e = a.matrix_world @ a.pose.bones[P + 'LeftForeArm'].head
shot('elbow', tuple(e + Vector((4, 0.3, 0.2))), tuple(e), 0.55)          # outer side of the left elbow
shot('elbowin', tuple(e + Vector((-1.2, -3.8, 0.4))), tuple(e), 0.55)    # inner (crease) side
hd = a.matrix_world @ ((a.pose.bones[P + 'LeftHand'].head + a.pose.bones[P + 'LeftHand'].tail) / 2)
shot('hand', tuple(hd + Vector((3, -2.5, 0.8))), tuple(hd), 0.4)
shot('handin', tuple(hd + Vector((-1.5, -3.5, -1.2))), tuple(hd), 0.4)
if BARS:   # x-ray views relative to the left grip socket: down the bar (should sit centred in the fist) and side-on
    G = a.matrix_world @ a.pose.bones['LeftGrip'].matrix; gc = G.translation; gy = G.to_3x3().col[1].normalized(); gz = G.to_3x3().col[2].normalized()
    sh.show_xray = True; sh.xray_alpha = 0.45
    shot('gripend', tuple(gc - gy * 3), tuple(gc), 0.3)
    shot('gripside', tuple(gc + gz * 3), tuple(gc), 0.4)
    sh.show_xray = False
print('rendered', OUT)
