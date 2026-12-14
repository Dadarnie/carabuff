# Blender (background): space Kara's horns / bandana / ears like the bust reference, and fix the eye in profile.
#  - Horns: lifted LIFT m so their bases sit above the bandana zone and sweep up and out from the top of the skull.
#    The skin around each root follows with a smooth falloff, so the horns stay welded into the head (one mesh).
#  - Eye in profile: a deeper socket and an upper lid that overhangs more (and a fuller lower lid), so from the side the
#    lid covers the eye instead of the eye reading flat or bulging. Positions in face-paint coordinates (FaceUV).
# Run in place after kara_remesh_head.py, then kara_bandana.py:
#   blender -b assets-src/kara_mixamo.blend -P assets-src/kara_head_layout.py
import bpy, math
from mathutils import Vector
from mathutils.kdtree import KDTree

LIFT, FALL = 0.042, 0.055
o = bpy.data.objects['kara_master']; me = o.data
names = {i: (s.material.name if s.material else '') for i, s in enumerate(o.material_slots)}
horn = set()
for p in me.polygons:
    if names[p.material_index] == 'horn': horn.update(p.vertices)
kd = KDTree(len(horn))
for i in horn: kd.insert(me.vertices[i].co, i)
kd.balance()
def ss(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
moved = 0
for v in me.vertices:
    c = v.co
    if v.index in horn: w = 1.0
    else:
        if c.z < 1.60 or abs(c.x) < 0.06: continue
        _, _, d = kd.find(c); w = 1 - ss(0.0, FALL, d)
        w *= ss(1.60, 1.66, c.z)          # never pull the cheeks / ears
    if w > 0: v.co.z += LIFT * w; moved += 1
print('horns lifted %.3f m (%d verts)' % (LIFT, moved))

# ---- eye profile ----
X0, X1, Z0, Z1 = -0.21, 0.21, 1.40, 1.82
EYES = [(-0.090, 1.619, -1), (0.080, 1.617, 1)]; ERX, ERZ = 0.035, 0.0275
uv = me.uv_layers['FaceUV']; vuv = {}
for l in me.loops: vuv.setdefault(l.vertex_index, uv.data[l.index].uv.copy())
def band(d, w): return math.exp(-(d / w) ** 2)
n = 0
for v in me.vertices:
    if v.co.y > -0.02 or v.index not in vuv: continue
    u, w = vuv[v.index]; x = X0 + u * (X1 - X0); z = Z0 + w * (Z1 - Z0)
    d = 0.0
    for cx, cz, s in EYES:
        ex, ez = (x - cx) / (ERX * 1.25), (z - cz) / (ERZ * 1.5)
        r = math.hypot(ex, ez)
        if r > 1.6: continue
        d += -0.0045 * max(0.0, 1 - r) ** 1.5                                       # deeper socket
        top = cz + ERZ * 0.55 + 0.004 * max(0.0, 1 - ((x - cx) / ERX) ** 2)          # rest upper-lid line
        d += 0.0065 * band(z - (top + 0.004), 0.0045) * max(0.0, 1 - abs((x - cx) / (ERX * 1.25)) ** 4)   # lid overhang
        d += 0.0030 * band(z - (cz - ERZ * 0.75), 0.004) * max(0.0, 1 - abs((x - cx) / (ERX * 1.2)) ** 4)  # lower lid
    if abs(d) > 1e-6: v.co += v.normal * d; n += 1
me.update(); print('eye profile sculpted', n, 'verts')
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
