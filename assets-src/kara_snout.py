# Blender (background): give Kara a bull snout instead of a flat, wide (frog-like) muzzle. A smooth deformation of the
# front of the head, no new features: the muzzle is pushed forward (longer), narrowed toward the tip, its sides pulled
# back so the front is rounded, and the tip dropped a little. The eye area and the back of the head barely move; horns
# and ears don't. The painted face rides on FaceUV, so nostrils and mouth move with the snout.
# Run in place, once, after kara_face_paint.py (before kara_bake_albedo.py):
#   blender -b assets-src/kara_mixamo.blend -P assets-src/kara_snout.py
import bpy
from mathutils import Vector

EXTEND, NARROW, ROUND, DROP = 0.035, 0.0, 0.03, 0.02   # broad, rounded, friendly (Pixar-style bust reference)
Y_START, Y_TIP = -0.10, -0.31        # the deformation grows from Y_START to the muzzle tip
Z_LO, Z_HI = (1.36, 1.42), (1.62, 1.70)   # full effect between the inner values, fading out to the outer ones
def ss(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

o = bpy.data.objects['kara_master']; me = o.data
moved = 0
for v in me.vertices:
    c = v.co
    if c.y > Y_START or c.z < Z_LO[0] or c.z > Z_HI[1] or abs(c.x) > 0.17: continue
    s = ss(Y_START, Y_TIP, c.y) * ss(Z_LO[0], Z_LO[1], c.z) * (1 - ss(Z_HI[0], Z_HI[1], c.z)) * (1 - ss(0.14, 0.17, abs(c.x)))
    if s <= 0: continue
    x = c.x * (1 - NARROW * s)
    y = c.y - EXTEND * s + ROUND * (x / 0.09) ** 2 * s
    z = c.z - DROP * s * s
    v.co = Vector((x, y, z)); moved += 1
me.update()
print('snout: moved', moved, 'verts')
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
