# Blender (background): pose the rigged Kara (kara_rigged_v2.blend) through exercise moves and render a contact sheet.
# Run: blender -b assets-src/kara_rigged_v2.blend -P assets-src/kara_pose_test.py -- <out_dir>
import bpy, sys, os, math
OUT = sys.argv[sys.argv.index('--') + 1:][0]
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene
rig = bpy.data.objects['RIG_kara_master']
pb = rig.pose.bones
if rig.animation_data: rig.animation_data.action = None  # drop the rigging stress-test animation
for side in 'LR':  # FK on arms and legs, so we can set joint angles directly
    pb['upper_arm_parent.' + side]['IK_FK'] = 1.0  # arms FK (set angles)
    pb['thigh_parent.' + side]['IK_FK'] = 0.0      # legs IK: feet stay planted while the hips move
R = math.radians

def reset():
    for b in pb: b.rotation_mode = 'XYZ'; b.rotation_euler = (0, 0, 0); b.location = (0, 0, 0)

# Each pose: bone -> degrees about the side axis (armature X; negative = forward for hips/shoulders), applied
# parent first and in armature space, because the Rigify bones have rolled local axes. '_drop' lowers the body (m).
# Names without .L/.R are applied to both sides.
from mathutils import Matrix
POSES = {  # '_hips': (back, down) m, '_footL' / '_footR': forward m
    'stand': {},
    'squat': {'spine_fk.001': 20, 'upper_arm_fk': -80, '_hips': (0.28, 0.45)},
    'curl': {'upper_arm_fk': -10, 'forearm_fk': -125},
    'press': {'upper_arm_fk': -165, 'forearm_fk': -20},
    'deadlift': {'spine_fk': 45, 'spine_fk.001': 15, 'upper_arm_fk': -55, '_hips': (0.3, 0.2)},
    'lunge': {'_footL': 0.45, '_footR': -0.45, '_hips': (0.0, 0.38)},
}
ORDER = ['spine_fk', 'spine_fk.001', 'spine_fk.002', 'spine_fk.003', 'upper_arm_fk', 'forearm_fk', 'thigh_fk', 'shin_fk']
def turn(b, deg):
    h = b.head.copy()
    b.matrix = Matrix.Translation(h) @ Matrix.Rotation(R(deg), 4, 'X') @ Matrix.Translation(-h) @ b.matrix
    bpy.context.view_layer.update()
def apply(p):
    reset(); bpy.context.view_layer.update()
    for base in ORDER:
        for n in ([base] if base.startswith('spine') else [base + '.L', base + '.R']):
            deg = p.get(n, p.get(base))
            if deg is not None and n in pb: turn(pb[n], deg)
    def move(n, v):
        b = pb[n]; b.matrix = Matrix.Translation(v) @ b.matrix; bpy.context.view_layer.update()
    if '_hips' in p: move('torso', (0, p['_hips'][0], -p['_hips'][1]))  # +Y is behind Kara (she faces -Y)
    for t in 'LR':
        if '_foot' + t in p: move('foot_ik.' + t, (0, -p['_foot' + t], 0))
    bpy.context.view_layer.update()

cam = bpy.data.objects.get('Cam') or bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam'))
if cam.name not in sc.collection.objects: sc.collection.objects.link(cam)
sc.camera = cam; cam.data.lens = 70
cam.location = (3.6, -4.9, 1.15); cam.rotation_euler = (R(84), 0, R(36))
for o in bpy.data.objects:
    if o.name.startswith('WGT-') or o.name.startswith('META'): o.hide_render = True
for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
    try: sc.render.engine = e; break
    except TypeError: pass
sc.render.resolution_x = sc.render.resolution_y = 420
sc.render.film_transparent = False
for name, p in POSES.items():
    apply(p)
    sc.render.filepath = os.path.join(OUT, f'pose_{name}.png')
    bpy.ops.render.render(write_still=True)
    print('wrote', sc.render.filepath)
