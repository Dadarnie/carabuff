# Blender (background): a test clip for kara_retarget.py — a bodyweight squat on a made-up mocap skeleton that is NOT
# Kara's: T-pose, 1.75 m, DeepMotion-style names (hips_JNT, l_upleg_JNT …). Writes the same clip as .fbx and .bvh.
# Run: blender -b --factory-startup -P assets-src/anim_test_clip.py -- <out_without_extension>
import bpy, sys, math
from mathutils import Euler
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
arm = bpy.data.objects.new('mocap', bpy.data.armatures.new('mocap')); bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones
def B(n, h, t, p=None):
    b = eb.new(n); b.head, b.tail = h, t
    if p: b.parent = eb[p]; b.use_connect = (eb[p].tail - b.head).length < 1e-5
B('hips_JNT', (0, 0, 0.95), (0, 0, 1.05))
B('spine_JNT', (0, 0, 1.05), (0, 0, 1.17), 'hips_JNT'); B('spine1_JNT', (0, 0, 1.17), (0, 0, 1.29), 'spine_JNT'); B('spine2_JNT', (0, 0, 1.29), (0, 0, 1.43), 'spine1_JNT')
B('neck_JNT', (0, 0, 1.43), (0, 0, 1.53), 'spine2_JNT'); B('head_JNT', (0, 0, 1.53), (0, 0, 1.75), 'neck_JNT')
for s, x in (('l', 1), ('r', -1)):
    B(f'{s}_shoulder_JNT', (0.03 * x, 0, 1.40), (0.17 * x, 0, 1.40), 'spine2_JNT')
    B(f'{s}_arm_JNT', (0.17 * x, 0, 1.40), (0.45 * x, 0, 1.40), f'{s}_shoulder_JNT')      # T-pose: arms straight out
    B(f'{s}_forearm_JNT', (0.45 * x, 0, 1.40), (0.70 * x, 0, 1.40), f'{s}_arm_JNT'); B(f'{s}_hand_JNT', (0.70 * x, 0, 1.40), (0.80 * x, 0, 1.40), f'{s}_forearm_JNT')
    B(f'{s}_upleg_JNT', (0.10 * x, 0, 0.93), (0.10 * x, 0, 0.50), 'hips_JNT'); B(f'{s}_leg_JNT', (0.10 * x, 0, 0.50), (0.10 * x, 0, 0.08), f'{s}_upleg_JNT')
    B(f'{s}_foot_JNT', (0.10 * x, 0, 0.08), (0.10 * x, -0.12, 0.02), f'{s}_leg_JNT'); B(f'{s}_toebase_JNT', (0.10 * x, -0.12, 0.02), (0.10 * x, -0.20, 0.02), f'{s}_foot_JNT')
bpy.ops.object.mode_set(mode='POSE')
sc = bpy.context.scene; sc.render.fps = 30; sc.frame_start, sc.frame_end = 0, 60
for pb in arm.pose.bones: pb.rotation_mode = 'XYZ'
HZ, TH, AR, DN = [float(v) for v in (sys.argv[sys.argv.index('--') + 2:] + ['-1', '-1', '-1', '-1'])[:4]]
def key(f, d):  # d = depth 0..1 of the squat
    pb = arm.pose.bones
    pb['hips_JNT'].location = (0, -0.40 * d, HZ * 0.13 * d)  # bone-local Y is up: down 0.40 m, and back 0.13 m
    for s, x in (('l', 1), ('r', -1)):
        pb[f'{s}_upleg_JNT'].rotation_euler = Euler((math.radians(TH * 95 * d), 0, 0))   # hip flexion: thigh forward
        pb[f'{s}_leg_JNT'].rotation_euler = Euler((math.radians(-TH * 115 * d), 0, 0))   # knee bend
        pb[f'{s}_foot_JNT'].rotation_euler = Euler((math.radians(TH * 20 * d), 0, 0))
        pb[f'{s}_arm_JNT'].rotation_euler = Euler((math.radians(DN * 75 * (1 - d)), 0, math.radians(AR * x * 80 * d)), 'ZXY')   # arms down when standing, forward as you sit
    pb['spine_JNT'].rotation_euler = Euler((math.radians(25 * d), 0, 0))
    for b in pb:
        b.keyframe_insert('rotation_euler', frame=f)
    pb['hips_JNT'].keyframe_insert('location', frame=f)
for f in range(0, 61, 5):
    key(f, (1 - math.cos(f / 60 * 2 * math.pi)) / 2)
sc.frame_set(0); print('CHECK0 hand', tuple(round(v, 2) for v in arm.matrix_world @ arm.pose.bones['l_hand_JNT'].head), 'rhand', tuple(round(v, 2) for v in arm.matrix_world @ arm.pose.bones['r_hand_JNT'].head))
sc.frame_set(30); W = arm.matrix_world; pb = arm.pose.bones
print('CHECK hips', tuple(round(v, 2) for v in W @ pb['hips_JNT'].head), 'knee', tuple(round(v, 2) for v in W @ pb['l_leg_JNT'].head), 'hand', tuple(round(v, 2) for v in W @ pb['l_hand_JNT'].head))
bpy.ops.object.mode_set(mode='OBJECT'); arm.select_set(True)
bpy.ops.export_scene.fbx(filepath=OUT + '.fbx', use_selection=True, object_types={'ARMATURE'}, add_leaf_bones=False, bake_anim=True,
                         bake_anim_use_all_actions=False, bake_anim_use_nla_strips=False, axis_forward='-Z', axis_up='Y')
try: bpy.ops.export_anim.bvh(filepath=OUT + '.bvh', frame_start=0, frame_end=60); print('wrote bvh')
except Exception as e: print('no bvh exporter:', e)
print('wrote', OUT)
