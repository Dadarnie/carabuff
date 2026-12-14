# Blender (background): sculpted depth for Kara's face, registered to the painted face (structure from a toon cow bust;
# Kara's warm, cute style and colours unchanged). Structure lives in the geometry, colour and fine detail stay painted.
#  - Subdivides the muzzle and eye areas (about 3 mm edges instead of 1 cm) so small forms can be carved; UVs and
#    skin weights are interpolated, then each vertex is limited to 4 bones again (Unity).
#  - Muzzle: nostrils carved deep with a raised rim, a soft nose bridge, a mouth groove with an upper and lower lip and
#    dimpled corners (follows the rest mouth; the other moods' painted mouths sit on the same lips).
#  - Eyes: set into sockets, a raised upper-lid fold with a crease above it, and a lower-lid fold.
#  - Ears: deeper inner cup with a fold ridge along the inside.
# Positions are in the face-paint coordinates (FaceUV), the same numbers kara_face_paint.py paints with.
# Run in place, once, after kara_head_parts.py: blender -b assets-src/kara_mixamo.blend -P assets-src/kara_face_sculpt.py
import bpy, bmesh, math
import numpy as np
from mathutils import Vector

X0, X1, Z0, Z1 = -0.21, 0.21, 1.40, 1.82
EYES = [(-0.090, 1.619, -1), (0.080, 1.617, 1)]
ERX, ERZ = 0.035, 0.0275                      # painted eye size
LID_REST = (0.30, 0.24); LOW_REST = 0.20       # rest mood lids (kara_face_paint.py)
W, MZ, CURL = 0.060, 1.480, 0.016              # rest mouth
NOSTRILS = [(s * 0.060, 1.551, 0.0145, 0.0095, s * math.radians(18)) for s in (-1, 1)]

o = bpy.data.objects['kara_master']; me = o.data
bm = bmesh.new(); bm.from_mesh(me)
uvl = bm.loops.layers.uv['FaceUV']; dl = bm.verts.layers.deform.verify()
def paint_xz(v):
    l = v.link_loops
    if not l: return None
    u = l[0][uvl].uv; return X0 + u.x * (X1 - X0), Z0 + u.y * (Z1 - Z0)

# ---- 1. subdivide the muzzle and eye areas ----
def in_detail(x, z):
    if abs(x) < 0.13 and 1.445 < z < 1.60: return True                      # muzzle
    return any(abs(x - cx) < 0.065 and abs(z - cz) < 0.050 for cx, cz, _ in EYES)
faces = []
for f in bm.faces:
    if f.calc_center_median().y > -0.03: continue
    xz = [paint_xz(v) for v in f.verts]
    if all(p and in_detail(*p) for p in xz): faces.append(f)
edges = list({e for f in faces for e in f.edges})
bmesh.ops.subdivide_edges(bm, edges=edges, cuts=2, use_grid_fill=True, smooth=0.6)
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
bm.normal_update()
print('subdivided', len(faces), 'faces ->', len(bm.verts), 'verts')

# ---- signed-distance helpers in paint coordinates ----
def ell(x, z, cx, cz, rx, rz, ang=0.0):
    c, s = math.cos(ang), math.sin(ang); u = (x - cx) * c + (z - cz) * s; w = -(x - cx) * s + (z - cz) * c
    return (math.sqrt((u / rx) ** 2 + (w / rz) ** 2) - 1) * min(rx, rz)
def seg_dist(x, z, pts):
    best = 9
    for (ax, az), (bx, bz) in zip(pts, pts[1:]):
        dx, dz = bx - ax, bz - az; t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
        best = min(best, math.hypot(x - ax - t * dx, z - az - t * dz))
    return best
def band(d, w): return math.exp(-(d / w) ** 2)
mouth = [(x, MZ + CURL * (x / W) ** 2 - 0.004 * (1 - (x / W) ** 2)) for x in np.linspace(-W, W, 40)]
def mouth_z(x): return MZ + CURL * (x / W) ** 2 - 0.004 * (1 - (x / W) ** 2)

def offset(x, z):
    d = 0.0
    # nostrils: deep, with a soft raised rim
    for cx, cz, rx, rz, a in NOSTRILS:
        e = ell(x, z, cx, cz, rx, rz, a)
        d += -0.011 * (1 - min(1, max(0, (e + 0.004) / 0.008))) ** 2 if e < 0.004 else 0
        d += 0.0022 * band(e - 0.0055, 0.003)
    # nose bridge: a soft ridge running up from the pad
    if abs(x + 0.004) < 0.04 and 1.575 < z < 1.675:
        d += 0.0035 * band(x + 0.004, 0.016) * min(1, (z - 1.575) / 0.02) * min(1, (1.675 - z) / 0.03)
    # mouth: groove, lips above and below, dimpled corners
    if abs(x) < W + 0.02 and 1.445 < z < 1.515:
        dm = seg_dist(x, z, mouth); above = z > mouth_z(max(-W, min(W, x)))
        d += -0.0055 * band(dm, 0.0028)
        d += (0.0026 if above else 0.0038) * band(dm - (0.0075 if above else 0.0095), 0.0045)
    for s in (-1, 1):
        d += -0.004 * band(math.hypot(x - s * (W + 0.004), z - (MZ + CURL + 0.002)), 0.0045)
    # eyes: socket, upper-lid fold, crease above it, lower-lid fold
    for cx, cz, s in EYES:
        tilt = s * 0.12
        e = ell(x, z, cx, cz, ERX, ERZ, tilt)
        d += -0.0055 * (1 - min(1, max(0, (e + 0.006) / 0.010)))           # the eye sits in a socket
        li, lo = LID_REST; zi = cz + ERZ - 2 * ERZ * li; zo = cz + ERZ - 2 * ERZ * lo
        xi, xo = cx - s * ERX * 1.12, cx + s * ERX * 1.12
        t = (x - xi) / (xo - xi)
        if -0.1 < t < 1.1:
            lid = zi + (zo - zi) * t + 0.0045 * math.sin(math.pi * max(0, min(1, t)))
            edge = 1 if 0 <= t <= 1 else 0.4
            d += 0.0042 * band(z - (lid + 0.0035), 0.0040) * edge                # upper-lid fold
            d += -0.0020 * band(z - (lid + 0.0105), 0.0022) * edge               # crease above it
            low = cz - ERZ + 2 * ERZ * LOW_REST - 0.006 * math.sin(math.pi * max(0, min(1, t)))
            d += 0.0028 * band(z - (low - 0.0035), 0.0038) * edge                # lower-lid fold
    return d

n = 0
for v in bm.verts:
    if v.co.y > -0.02 or v.co.z < 1.40 or abs(v.co.x) > 0.2: continue
    p = paint_xz(v)
    if not p: continue
    d = offset(*p)
    if abs(d) > 1e-6: v.co += v.normal * d; n += 1
print('sculpted', n, 'verts')

# ---- 4 bones per vertex (interpolated weights can add more) ----
for v in bm.verts:
    w = sorted(v[dl].items(), key=lambda kv: -kv[1])
    if len(w) > 4 or (w and abs(sum(x for _, x in w) - 1) > 1e-3):
        keep = w[:4]; tot = sum(x for _, x in keep) or 1
        v[dl].clear()
        for g, x in keep: v[dl][g] = x / tot
bm.to_mesh(me); bm.free(); me.update()

# ---- ears: deeper inner cup with a fold ridge ----
for name in ('Kara_ear.L', 'Kara_ear.R'):
    eo = bpy.data.objects.get(name)
    if not eo: continue
    em = eo.data; inner = set()
    for p in em.polygons:
        if p.material_index == 1: inner.update(p.vertices)
    pts = np.array([em.vertices[i].co for i in inner]); c = pts.mean(0); rad = np.linalg.norm(pts - c, axis=1).max() or 1
    for i in inner:
        v = em.vertices[i]; rr = np.linalg.norm(np.array(v.co) - c) / rad
        v.co = v.co - v.normal * (0.006 * (1 - rr ** 2) - 0.0025 * math.exp(-((rr - 0.55) / 0.12) ** 2))   # cup + fold ridge
    em.update()
print('ears cupped')
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
