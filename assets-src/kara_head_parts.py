# Blender (background): Kara's ears and bandana.
#  - Ears: Kara's old ears merged into the horn roots. They are shrunk into the head, and cupped, leaf-shaped ears
#    taken from a toon cow bust (structure only) are attached lower on each side: separate objects on the Head bone,
#    charcoal outside ("ear_outer"), pink inside ("ear_inner").
#  - Bandana: rebuilt thicker and following the head: across the forehead above the brows, dipping under the horn
#    roots at the sides (between ears and horns, no clipping), lower at the back, with a knot; the tails move with it.
# Run in place, once, after kara_head_form.py:
#   blender -b assets-src/kara_mixamo.blend -P assets-src/kara_head_parts.py -- <path to toon_cow-girl_bust.glb>
import bpy, bmesh, sys, math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

GLB = sys.argv[sys.argv.index('--') + 1]
P = 'mixamorig:'
arm = bpy.data.objects['Kara']; body = bpy.data.objects['kara_master']; me = body.data
def to_head(o):   # parent to the Head bone, keeping the world placement
    mw = o.matrix_world.copy(); o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = P + 'Head'; o.matrix_world = mw
def mat(name, rgb):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (*rgb, 1); return m

# ---------------- 1. shrink the old ears into the head ----------------
slot = {s.name: i for i, s in enumerate(body.material_slots)}
horn_v = set()
for p in me.polygons:
    if p.material_index == slot.get('horn'): horn_v.update(p.vertices)
old = [v.index for v in me.vertices if v.index not in horn_v and abs(v.co.x) >= 0.172 and 1.52 < v.co.z < 1.632 and -0.09 < v.co.y < 0.07]
# smooth the old ear into the head: relax it (edges held) into a clean membrane, then pull it just under the new ear's root
nb = [[] for _ in me.vertices]
for e in me.edges: i, j = e.vertices; nb[i].append(j); nb[j].append(i)
for v in old: c = me.vertices[v].co; me.vertices[v].co = Vector((math.copysign(0.168, c.x), c.y * 0.5, 1.582 + (c.z - 1.582) * 0.5))
oldset = set(old)
for _ in range(80):
    new = {i: sum((me.vertices[j].co for j in nb[i]), Vector()) / len(nb[i]) for i in old if nb[i]}
    for i, c in new.items(): me.vertices[i].co = c
n = len(old)
me.update(); print('old ears shrunk:', n, 'verts')

# ---------------- 2. cupped ears from the reference bust ----------------
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=GLB)
imported = [o for o in bpy.data.objects if o not in before]
src = next(o for o in imported if o.type == 'MESH')
M = src.matrix_world; sv = src.data.vertices
Pw = np.array([M @ v.co for v in sv])
f = np.array([0.7071, -0.7071, 0.0]); l = np.array([0.7071, 0.7071, 0.0])   # the bust faces f; its left is l
X = Pw @ l; cxm = np.median(X[Pw[:, 2] > -1]); X = X - cxm; Yf = Pw @ f; Z = Pw[:, 2]
CUT, K = 1.50, 0.105        # smaller ears (Gemini reference)          # ear = everything past CUT sideways (between the jaw and the horns); K = bust units -> metres
ROOT_X, ROOT_Z, ROOT_Y = 0.158, 1.582, 0.004   # root set into the head side
ear_mats = (mat('ear_outer', (0.019, 0.022, 0.027)), mat('ear_inner', (0.040, 0.034, 0.037)))   # dark; inner a touch warmer
for side in (-1, 1):
    sel = (np.sign(X) == side) & (np.abs(X) > CUT) & (Z > -0.95) & (Z < 0.5)
    idx = np.nonzero(sel)[0]; keep = set(idx.tolist())
    root = sel & (np.abs(X) < CUT + 0.12)
    yr, zr = Yf[root].mean(), Z[root].mean()
    bm = bmesh.new(); vmap = {}
    for i in idx:
        x = (X[i] - side * CUT) * K + side * ROOT_X
        y = -(Yf[i] - yr) * K + ROOT_Y
        z = (Z[i] - zr) * K + ROOT_Z
        vmap[i] = bm.verts.new((x, y, z))
    for p in src.data.polygons:
        if all(i in keep for i in p.vertices):
            try: bm.faces.new([vmap[i] for i in p.vertices])
            except ValueError: pass
    m = bpy.data.meshes.new('Kara_ear.' + ('L' if side > 0 else 'R')); bm.normal_update()
    # inner (cupped) side faces forward: pink; the rest is charcoal
    for fc in bm.faces: fc.material_index = 1 if (-fc.normal.y > 0.30 and abs(fc.normal.x) < 0.85) else 0
    bm.to_mesh(m); bm.free()
    for poly in m.polygons: poly.use_smooth = True
    m.materials.append(ear_mats[0]); m.materials.append(ear_mats[1])
    old = bpy.data.objects.get(m.name)
    if old: bpy.data.objects.remove(old)
    eo = bpy.data.objects.new(m.name, m); bpy.context.scene.collection.objects.link(eo); to_head(eo)
    print('ear', eo.name, len(m.vertices), 'verts')
for o in imported: bpy.data.objects.remove(o)

# ---------------- 3. bandana: thicker, between the ears and the horns ----------------
# the band follows the head, not the horns or ears: ray-cast against the head skin only
bmh = bmesh.new(); bmh.from_mesh(me)
bmesh.ops.delete(bmh, geom=[fc for fc in bmh.faces if fc.material_index in (slot.get('horn'), slot.get('ear_inner'))], context='FACES')
bvh = BVHTree.FromBMesh(bmh)
C0 = Vector((-0.004, -0.02, 0.0))            # head axis (x, y)
H, T, OFF = 0.046, 0.013, 0.0   # no gap off the skin               # band height, thickness, gap off the skin
def band_mid(a):                              # a = 0 front, pi back: high on the forehead, under the horn roots at the sides
    front = 0.5 + 0.5 * math.cos(a)
    ang = abs(math.atan2(math.sin(a), math.cos(a)))            # 0 front .. pi back
    t = min(1, max(0, (ang - math.radians(40)) / math.radians(42))); t = t * t * (3 - 2 * t)
    return 1.708 - 0.084 * t - 0.030 * max(0, (ang - math.radians(82)) / math.radians(98))   # forehead past the brows, under the horns, down to the knot
SEG, ROWS = 128, 9
# the band follows the head row by row; misses (gaps where horn faces were left out) are filled from neighbours, and
# each row is smoothed around the ring, so the band is even and hugs the skin
bm = bmesh.new(); rows_r = []
for r in range(ROWS):
    rr = []
    for k in range(SEG):
        a = 2 * math.pi * k / SEG; d = Vector((math.sin(a), -math.cos(a), 0))        # a = 0 points to Kara's front (-Y)
        z = band_mid(a) + (r / (ROWS - 1) - 0.5) * H
        hit = bvh.ray_cast(Vector((C0.x, C0.y, z)) + d * 0.6, -d)
        rr.append((hit[0].xy - C0.xy).length if hit[0] and 0.08 < (hit[0].xy - C0.xy).length < 0.26 else None)
    for k in range(SEG):
        if rr[k] is None: rr[k] = next(rr[(k + j) % SEG] for j in range(1, SEG) if rr[(k + j) % SEG] is not None)
    rr = [min(x, 0.172) for x in rr]   # never wider than the head's side (the skin around the horn roots bulges out)
    for _ in range(5): rr = [0.25 * rr[k - 1] + 0.5 * rr[k] + 0.25 * rr[(k + 1) % SEG] for k in range(SEG)]
    rows_r.append(rr)
# one radius per angle (the widest row): the band's face stays clean and vertical instead of following every bump
rows_hug = [list(rr) for rr in rows_r]
one = [max(rows_r[r][k] for r in range(ROWS)) for k in range(SEG)]
for _ in range(4): one = [0.25 * one[k - 1] + 0.5 * one[k] + 0.25 * one[(k + 1) % SEG] for k in range(SEG)]
rows_r = [one for _ in range(ROWS)]
rings = []
for k in range(SEG):
    a = 2 * math.pi * k / SEG; d = Vector((math.sin(a), -math.cos(a), 0)); zc = band_mid(a)
    rings.append([Vector((C0.x, C0.y, zc + (r / (ROWS - 1) - 0.5) * H)) + d * (rows_r[r][k] + OFF) for r in range(ROWS)])
# inner face hugs the skin row by row (no gap); outer face sits at the widest row + T, rounded at the edges: even and clean
inner_r = [[min(rows_hug[r][k], one[k]) - 0.0015 for r in range(ROWS)] for k in range(SEG)]
def at(k, r, rad):
    a = 2 * math.pi * k / SEG; d = Vector((math.sin(a), -math.cos(a), 0))
    return Vector((C0.x, C0.y, band_mid(a) + (r / (ROWS - 1) - 0.5) * H)) + d * rad
outer = [[bm.verts.new(at(k, r, one[k] + T * (0.55 + 0.45 * math.sin(math.pi * r / (ROWS - 1))))) for r in range(ROWS)] for k in range(SEG)]
inner = [[bm.verts.new(at(k, r, inner_r[k][r])) for r in range(ROWS)] for k in range(SEG)]
for k in range(SEG):
    k2 = (k + 1) % SEG
    for r in range(ROWS - 1):
        bm.faces.new([outer[k][r], outer[k2][r], outer[k2][r + 1], outer[k][r + 1]])
        bm.faces.new([inner[k][r + 1], inner[k2][r + 1], inner[k2][r], inner[k][r]])
    bm.faces.new([outer[k][0], inner[k][0], inner[k2][0], outer[k2][0]])
    bm.faces.new([outer[k2][ROWS - 1], inner[k2][ROWS - 1], inner[k][ROWS - 1], outer[k][ROWS - 1]])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
band = bpy.data.objects['Kara_headband']; old_mesh = band.data
newm = bpy.data.meshes.new('Kara_headband'); bm.to_mesh(newm); bm.free()
for poly in newm.polygons: poly.use_smooth = True
newm.materials.append(old_mesh.materials[0])
band.parent = None; band.matrix_world = Matrix.Identity(4); band.data = newm
for md in list(band.modifiers): band.modifiers.remove(md)
sub = band.modifiers.new('smooth', 'SUBSURF'); sub.levels = sub.render_levels = 2
to_head(band)
# knot at the back, and the tails moved down to it
back_z = band_mid(math.pi)
hit = bvh.ray_cast(Vector((C0.x, C0.y + 0.6, back_z)), Vector((0, -1, 0)))
knot_at = (hit[0] if hit[0] else Vector((C0.x, 0.15, back_z))) + Vector((0, OFF + T + 0.012, 0))
kn = bpy.data.objects.get('Kara_band_knot')
if kn: bpy.data.objects.remove(kn)
km = bpy.data.meshes.new('Kara_band_knot'); bmk = bmesh.new(); bmesh.ops.create_uvsphere(bmk, u_segments=24, v_segments=14, radius=1)
bmesh.ops.scale(bmk, vec=(0.026, 0.020, 0.024), verts=bmk.verts); bmk.to_mesh(km); bmk.free()
for poly in km.polygons: poly.use_smooth = True
km.materials.append(old_mesh.materials[0])
kn = bpy.data.objects.new('Kara_band_knot', km); bpy.context.scene.collection.objects.link(kn); kn.location = knot_at; to_head(kn)
for name in ('Kara_band_tail', 'Kara_band_tail.001'):
    t = bpy.data.objects.get(name)
    if not t: continue
    bb = [t.matrix_world @ Vector(c) for c in t.bound_box]; top = max(b.z for b in bb); ymid = sum(b.y for b in bb) / 8
    t.matrix_world = Matrix.Translation((0, knot_at.y - 0.004 - ymid, back_z - 0.004 - top)) @ t.matrix_world
print('bandana: front %.3f..%.3f, sides %.3f..%.3f, back %.3f' % (band_mid(0) - H / 2, band_mid(0) + H / 2, band_mid(math.pi / 2) - H / 2, band_mid(math.pi / 2) + H / 2, back_z))
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
