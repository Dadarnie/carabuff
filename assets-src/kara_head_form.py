# Blender (background): subtle head forms so Kara's painted face catches light, borrowing only structure from a
# toon cow bust (toon_cow-girl_bust.glb, used as a secondary reference): a rounded nose pad, soft brow ridges over
# the eyes, a little cheek fullness. Small pushes along the surface normal; nothing slides, so the painted eyes,
# brows, nostrils and mouth (FaceUV) stay exactly where they are. Kara's proportions, colours and style are unchanged.
# Positions are in the face-paint coordinates (FaceUV -> the rest-pose x/z the face was painted in).
# Run in place, once, after kara_snout.py (then re-bake and export):
#   blender -b assets-src/kara_mixamo.blend -P assets-src/kara_head_form.py
import bpy, math
from mathutils import Vector

X0, X1, Z0, Z1 = -0.21, 0.21, 1.40, 1.82            # same mapping as kara_face_paint.py
FORMS = [   # (centre x, centre z, radius x, radius z, push in metres): positive = outward
    (-0.005, 1.548, 0.085, 0.050, 0.0075),          # rounded nose pad (cute, bulb-like)
    (-0.092, 1.648, 0.042, 0.014, 0.0045),          # brow ridge, Kara's right
    (0.082, 1.646, 0.042, 0.014, 0.0045),           # brow ridge, Kara's left
    (-0.080, 1.555, 0.040, 0.040, 0.0035),          # cheek fullness, right
    (0.070, 1.553, 0.040, 0.040, 0.0035),           # cheek fullness, left
]
o = bpy.data.objects['kara_master']; me = o.data
uv = me.uv_layers['FaceUV']
vuv = {}
for loop in me.loops: vuv.setdefault(loop.vertex_index, uv.data[loop.index].uv.copy())
moved = 0
for v in me.vertices:
    if v.co.y > -0.02 or v.co.z < 1.40 or abs(v.co.x) > 0.2 or v.index not in vuv: continue   # front of the head only
    u, w = vuv[v.index]; x = X0 + u * (X1 - X0); z = Z0 + w * (Z1 - Z0)
    push = sum(d * math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2) * 2.0) for cx, cz, rx, rz, d in FORMS)
    if push > 1e-5: v.co += v.normal * push; moved += 1
me.update(); print('head form: moved', moved, 'verts')
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
