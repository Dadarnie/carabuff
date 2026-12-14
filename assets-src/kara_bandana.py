# Blender (background): route Kara's bandana through the gap between the horn bases (above) and the ears (below),
# like the bust reference: full height across the forehead above the brows, narrowing to fit under the horns and over
# the ears at the sides (CLEAR m of air to both), full height again at the back down to the knot. The gap is measured
# from the mesh (horn / ear faces per angle), so it follows the model. Inner face hugs the skin, outer face is even.
# Run in place after kara_remesh_head.py (or any time the head changes): blender -b assets-src/kara_mixamo.blend -P assets-src/kara_bandana.py
import bpy, bmesh, math
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

P = 'mixamorig:'; arm = bpy.data.objects['Kara']; body = bpy.data.objects['kara_master']; me = body.data
C0 = Vector((-0.004, -0.02, 0.0)); SEG, ROWS, T, CLEAR, MIN_H = 96, 7, 0.011, 0.003, 0.026
FRONT_Z, FRONT_H, BACK_Z = 1.704, 0.039, 1.655        # low across the forehead (bottom 1.685 just above the brows), nearly level to the knot (reference)
names = {i: (s.material.name if s.material else '') for i, s in enumerate(body.material_slots)}
def ang_of(p): return math.atan2(p.x - C0.x, -(p.y - C0.y)) % (2 * math.pi)   # 0 = front, increasing toward Kara's left

# ---- measure the gap per angle ----
horn_lo = [None] * SEG; ear_hi = [None] * SEG
for p in me.polygons:
    c = p.center; n = names[p.material_index]
    if not (1.5 < c.z < 1.8): continue
    k = int(ang_of(c) / (2 * math.pi) * SEG) % SEG; r = (c.xy - C0.xy).length
    if n == 'horn' and r < 0.215: horn_lo[k] = min(horn_lo[k] or 9, c.z)
    if n.startswith('ear_'): ear_hi[k] = max(ear_hi[k] or 0, c.z)
def spread(a, reach, f):   # widen each measurement to its neighbours (the band has width)
    out = list(a)
    for k, v in enumerate(a):
        if v is None: continue
        for j in range(-reach, reach + 1):
            i = (k + j) % SEG; out[i] = v if out[i] is None else f(out[i], v)
    return out
horn_lo = spread(horn_lo, 3, min); ear_hi = spread(ear_hi, 3, max)
lo, hi = [], []
for k in range(SEG):
    a = 2 * math.pi * k / SEG; back = 0.5 - 0.5 * math.cos(a)          # 0 front .. 1 back
    zc = FRONT_Z + (BACK_Z - FRONT_Z) * back; h = FRONT_H / 2
    top, bot = zc + h, zc - h
    if horn_lo[k] is not None: top = min(top, horn_lo[k] - CLEAR)
    if ear_hi[k] is not None: bot = max(bot, ear_hi[k] + CLEAR)
    if horn_lo[k] is not None and top - bot < MIN_H: bot = top - MIN_H   # never thinner than MIN_H
    lo.append(bot); hi.append(top)
for _ in range(14):   # smooth the route so the band flows instead of stepping
    lo = [min(lo[k], 0.25 * lo[k - 1] + 0.5 * lo[k] + 0.25 * lo[(k + 1) % SEG]) if horn_lo[k] is None else lo[k] for k in range(SEG)]
    lo = [0.25 * lo[k - 1] + 0.5 * lo[k] + 0.25 * lo[(k + 1) % SEG] for k in range(SEG)]
    hi = [0.25 * hi[k - 1] + 0.5 * hi[k] + 0.25 * hi[(k + 1) % SEG] for k in range(SEG)]
for k in range(SEG):   # re-apply the hard limits after smoothing
    if horn_lo[k] is not None: hi[k] = min(hi[k], horn_lo[k] - CLEAR)
    if ear_hi[k] is not None: lo[k] = max(lo[k], ear_hi[k] + CLEAR)
    if hi[k] - lo[k] < MIN_H: lo[k] = hi[k] - MIN_H

# ---- head radius per row (skin only), hugging inner face, even outer face ----
bmh = bmesh.new(); bmh.from_mesh(me)
bmesh.ops.delete(bmh, geom=[f for f in bmh.faces if names[f.material_index] == 'horn' or names[f.material_index].startswith('ear_')], context='FACES')
bvh = BVHTree.FromBMesh(bmh)
def zr(k, r): return lo[k] + (hi[k] - lo[k]) * r / (ROWS - 1)
rows = []
for r in range(ROWS):
    rr = []
    for k in range(SEG):
        a = 2 * math.pi * k / SEG; d = Vector((math.sin(a), -math.cos(a), 0))
        hit = bvh.ray_cast(Vector((C0.x, C0.y, zr(k, r))) + d * 0.6, -d)
        rr.append((hit[0].xy - C0.xy).length if hit[0] and 0.08 < (hit[0].xy - C0.xy).length < 0.26 else None)
    for k in range(SEG):
        if rr[k] is None: rr[k] = next(rr[(k + j) % SEG] for j in range(1, SEG) if rr[(k + j) % SEG] is not None)
    rr = [min(x, 0.175) for x in rr]
    for _ in range(5): rr = [0.25 * rr[k - 1] + 0.5 * rr[k] + 0.25 * rr[(k + 1) % SEG] for k in range(SEG)]
    rows.append(rr)
one = [max(rows[r][k] for r in range(ROWS)) for k in range(SEG)]
for _ in range(4): one = [0.25 * one[k - 1] + 0.5 * one[k] + 0.25 * one[(k + 1) % SEG] for k in range(SEG)]
bm = bmesh.new()
def at(k, r, rad):
    a = 2 * math.pi * k / SEG; d = Vector((math.sin(a), -math.cos(a), 0))
    return Vector((C0.x, C0.y, zr(k, r))) + d * rad
# outer face follows each row (wraps the head, no brim where the cheeks bulge), blended a little toward an even face
outer = [[bm.verts.new(at(k, r, 0.75 * rows[r][k] + 0.25 * one[k] + T * (0.55 + 0.45 * math.sin(math.pi * r / (ROWS - 1))))) for r in range(ROWS)] for k in range(SEG)]
inner = [[bm.verts.new(at(k, r, min(rows[r][k], one[k]) - 0.0015)) for r in range(ROWS)] for k in range(SEG)]
for k in range(SEG):
    k2 = (k + 1) % SEG
    for r in range(ROWS - 1):
        bm.faces.new([outer[k][r], outer[k2][r], outer[k2][r + 1], outer[k][r + 1]])
    bm.faces.new([outer[k][0], inner[k][0], inner[k2][0], outer[k2][0]])
    bm.faces.new([outer[k2][ROWS - 1], inner[k2][ROWS - 1], inner[k][ROWS - 1], outer[k][ROWS - 1]])
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')   # inner face left out: drop its unused verts
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
band = bpy.data.objects['Kara_headband']; mat = band.data.materials[0]
newm = bpy.data.meshes.new('Kara_headband'); bm.to_mesh(newm); bm.free()
for poly in newm.polygons: poly.use_smooth = True
newm.materials.append(mat)
band.parent = None; band.matrix_world = Matrix.Identity(4); band.data = newm
for md in list(band.modifiers): band.modifiers.remove(md)
sub = band.modifiers.new('smooth', 'SUBSURF'); sub.levels = sub.render_levels = 1
mw = band.matrix_world.copy(); band.parent = arm; band.parent_type = 'BONE'; band.parent_bone = P + 'Head'; band.matrix_world = mw

# ---- knot and tails follow the back of the band ----
kb = SEG // 2; back_z = (lo[kb] + hi[kb]) / 2
knot_at = at(kb, (ROWS - 1) / 2, one[kb] + T + 0.010)
kn = bpy.data.objects.get('Kara_band_knot')
if kn: mw = kn.matrix_world.copy(); mw.translation = knot_at; kn.matrix_world = mw
for name in ('Kara_band_tail', 'Kara_band_tail.001'):
    t = bpy.data.objects.get(name)
    if not t: continue
    bb = [t.matrix_world @ Vector(c) for c in t.bound_box]; top = max(b.z for b in bb); ymid = sum(b.y for b in bb) / 8
    t.matrix_world = Matrix.Translation((0, knot_at.y - 0.004 - ymid, back_z - 0.004 - top)) @ t.matrix_world
side = [k for k in range(SEG) if ear_hi[k] is not None]
print('bandana: front %.3f..%.3f | at the ears %.3f..%.3f (ear top %.3f, horn base %.3f) | back %.3f' % (
    lo[0], hi[0], max(lo[k] for k in side), min(hi[k] for k in side), max(ear_hi[k] for k in side), min(horn_lo[k] for k in side if horn_lo[k]), back_z))
# asset-qa: the inner face (pressed against the skin) is left out - hidden back-to-back faces; UVs for every piece
def unwrap(o):
    for x in bpy.context.view_layer.objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.01); bpy.ops.object.mode_set(mode='OBJECT')
for name in ('Kara_headband', 'Kara_band_knot', 'Kara_band_tail', 'Kara_band_tail.001'):
    if bpy.data.objects.get(name): unwrap(bpy.data.objects[name])
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
