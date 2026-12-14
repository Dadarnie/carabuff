# Blender (background): rebuild Kara's head as one continuous, welded surface (no gaps, holes or seams at the ears).
#  1. Joins the ear objects into the body (as a source copy), closes the ear roots.
#  2. Takes everything above the neck (z > CUT): head, horns, muzzle, ears; voxel-remeshes it into one closed surface of
#     even quads (VOXEL m), so the ears are fused into the head.
#  3. Cuts the new head at CUT + GAP and the body at CUT; zipper-bridges the two flat neck rings (same plane shape).
#  4. Copies skin weights, the painted-face UVs (FaceUV) and materials from the original by nearest-surface
#     interpolation; 4 bones per vertex. BodyUV is removed (kara_bake_albedo.py re-unwraps and re-bakes).
# Run on the copy with separate ears (after kara_face_sculpt.py):
#   blender -b assets-src/kara_mixamo.backup-preweld.blend -P assets-src/kara_remesh_head.py -- assets-src/kara_mixamo.blend
import bpy, bmesh, sys, math, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.interpolate import poly_3d_calc

OUT = os.path.abspath(sys.argv[sys.argv.index('--') + 1])
CUT, GAP, VOXEL, HEAD_QUADS = 1.405, 0.008, 0.0032, 14000   # blender-retopology-uv: quadriflow (clean quads), not decimate
NRM = Vector((0, -0.25, 1)).normalized()     # neck cut tilted lower at the front, so it passes under the chin
def sd(p, off=0.0): return (Vector(p) - Vector((0, 0, CUT))).dot(NRM) - off
body = bpy.data.objects['kara_master']
ears = [bpy.data.objects[n] for n in ('Kara_ear.L', 'Kara_ear.R') if n in bpy.data.objects]
for o in bpy.context.view_layer.objects: o.select_set(False)
for e in ears: e.select_set(True)
body.select_set(True); bpy.context.view_layer.objects.active = body
bpy.ops.object.join()            # body now also holds the (unwelded) ears
me = body.data
groups = [g.name for g in body.vertex_groups]
head_gi = body.vertex_groups['mixamorig:Head'].index if 'mixamorig:Head' in body.vertex_groups else body.vertex_groups.new(name='mixamorig:Head').index
EAR_SLOTS = {i for i, s in enumerate(body.material_slots) if s.material and s.material.name.startswith('ear_')}

# ---- source copy for transfer (ears get the Head bone) ----
src = bmesh.new(); src.from_mesh(me)
sdl = src.verts.layers.deform.verify(); sfuv = src.loops.layers.uv['FaceUV']
for f in src.faces:
    if f.material_index in EAR_SLOTS:
        for v in f.verts: v[sdl].clear(); v[sdl][head_gi] = 1.0
sbvh = BVHTree.FromPolygons([v.co.copy() for v in src.verts], [[v.index for v in f.verts] for f in src.faces])
src.verts.ensure_lookup_table(); src.faces.ensure_lookup_table()

# ---- head piece: above the cut, closed, remeshed ----
hb = bmesh.new(); hb.from_mesh(me)
bmesh.ops.bisect_plane(hb, geom=hb.verts[:] + hb.edges[:] + hb.faces[:], plane_co=Vector((0, 0, CUT)) - NRM * 0.02, plane_no=NRM, clear_inner=True)
bmesh.ops.holes_fill(hb, edges=[e for e in hb.edges if e.is_boundary], sides=0)
hm = bpy.data.meshes.new('head_tmp'); hb.to_mesh(hm); hb.free()
ho = bpy.data.objects.new('head_tmp', hm); bpy.context.scene.collection.objects.link(ho)
hm.remesh_voxel_size = VOXEL; hm.remesh_voxel_adaptivity = 0.0; hm.use_remesh_fix_poles = True
for o in bpy.context.view_layer.objects: o.select_set(False)
ho.select_set(True); bpy.context.view_layer.objects.active = ho
bpy.ops.object.voxel_remesh()
# keep only the outer surface (closed ear roots can leave an inner shell), then reduce to a phone-friendly count;
# the collapse decimate keeps density where the surface curves (muzzle, eyes, ears)
kb = bmesh.new(); kb.from_mesh(ho.data); kb.verts.ensure_lookup_table()
seen, islands = set(), []
for v in kb.verts:
    if v in seen: continue
    st, isl = [v], []; seen.add(v)
    while st:
        x = st.pop(); isl.append(x)
        for e in x.link_edges:
            y = e.other_vert(x)
            if y not in seen: seen.add(y); st.append(y)
    islands.append(isl)
islands.sort(key=len, reverse=True)
bmesh.ops.delete(kb, geom=[v for isl in islands[1:] for v in isl], context='VERTS')
# quadriflow needs a clean manifold with consistent normals: weld, drop pinched (non-manifold) bits, fill, re-orient
bmesh.ops.remove_doubles(kb, verts=kb.verts[:], dist=1e-5)
for _ in range(3):
    bad = [e for e in kb.edges if not e.is_manifold]
    badv = [v for v in kb.verts if not v.is_manifold]
    if not bad and not badv: break
    bmesh.ops.delete(kb, geom=list({f for e in bad for f in e.link_faces} | {f for v in badv for f in v.link_faces}), context='FACES')
    bmesh.ops.delete(kb, geom=[v for v in kb.verts if not v.link_faces], context='VERTS')
    bmesh.ops.holes_fill(kb, edges=[e for e in kb.edges if e.is_boundary], sides=0)
bmesh.ops.triangulate(kb, faces=[f for f in kb.faces if len(f.verts) > 4])
bmesh.ops.recalc_face_normals(kb, faces=kb.faces[:])
print('voxel surface: non-manifold edges %d verts %d' % (sum(1 for e in kb.edges if not e.is_manifold), sum(1 for v in kb.verts if not v.is_manifold)))
kb.to_mesh(ho.data); kb.free()
# quadriflow via blender-retopology-uv's auto_retopo (it voxel-sizes the input to the target density, retries on the
# source if needed, and shrinkwraps the result back on): clean, mirrored quads instead of decimated triangles
SKILL = os.path.join(os.path.expanduser('~'), 'carabuff', '.claude', 'skills', 'blender-retopology-uv', 'scripts')
if not os.path.isdir(SKILL): SKILL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.claude', 'skills', 'blender-retopology-uv', 'scripts')
sys.path.insert(0, SKILL); import auto_retopo
res = auto_retopo.run(objects=[ho.name], method='quadriflow', tris=HEAD_QUADS * 2, symmetry=True)
print('auto_retopo:', res)
low = bpy.data.objects.get(ho.name + '_low')
if low is None or len(low.data.polygons) >= len(ho.data.polygons): raise SystemExit('quadriflow retopo failed: ' + str(res))
old = ho; ho = low; hm_old = old.data; bpy.data.objects.remove(old); bpy.data.meshes.remove(hm_old); hm = ho.data
cb = bmesh.new(); cb.from_mesh(ho.data)                  # close any slit the retopo left open before the neck cut
holes = [e for e in cb.edges if e.is_boundary]
if holes: bmesh.ops.holes_fill(cb, edges=holes, sides=0); bmesh.ops.triangulate(cb, faces=[f for f in cb.faces if len(f.verts) > 4])
print('retopo head: closed %d open edges' % len(holes)); cb.to_mesh(ho.data); cb.free()
quads = sum(1 for p in ho.data.polygons if len(p.vertices) == 4)
print('retopo head (quadriflow): %d verts, %d faces, %.0f%% quads (dropped %d inner shells)' % (len(ho.data.vertices), len(ho.data.polygons), 100 * quads / max(1, len(ho.data.polygons)), len(islands) - 1))

# ---- cut both at the neck and stitch ----
bb = bmesh.new(); bb.from_mesh(me)
bmesh.ops.bisect_plane(bb, geom=bb.verts[:] + bb.edges[:] + bb.faces[:], plane_co=(0, 0, CUT), plane_no=NRM, clear_outer=True)
nh = bmesh.new(); nh.from_mesh(ho.data)
bmesh.ops.bisect_plane(nh, geom=nh.verts[:] + nh.edges[:] + nh.faces[:], plane_co=Vector((0, 0, CUT)) + NRM * GAP, plane_no=NRM, clear_inner=True)
nh.verts.ensure_lookup_table(); seen, isl_all = set(), []   # keep only the head itself (a shoulder cap can poke above the cut)
for v in nh.verts:
    if v in seen: continue
    st, isl = [v], []; seen.add(v)
    while st:
        x = st.pop(); isl.append(x)
        for e in x.link_edges:
            y = e.other_vert(x)
            if y not in seen: seen.add(y); st.append(y)
    isl_all.append(isl)
isl_all.sort(key=len, reverse=True)
if len(isl_all) > 1: bmesh.ops.delete(nh, geom=[v for isl in isl_all[1:] for v in isl], context='VERTS')
print('head piece: dropped %d stray caps' % (len(isl_all) - 1))
tmp = bpy.data.meshes.new('nh'); nh.to_mesh(tmp); nh.free()
bb.from_mesh(tmp)        # append the head into the body bmesh
bpy.data.meshes.remove(tmp); bpy.data.objects.remove(ho); bpy.data.meshes.remove(hm)
def loops_of(edges):
    edges = set(edges); out = []
    while edges:
        e = edges.pop(); loop = [e.verts[0], e.verts[1]]
        while True:
            nxt = next((x for x in loop[-1].link_edges if x in edges), None)
            if not nxt: break
            edges.discard(nxt); w = nxt.other_vert(loop[-1])
            if w is loop[0]: break
            loop.append(w)
        out.append(loop)
    return out
bnd = [e for e in bb.edges if e.is_boundary]
low = [l for l in loops_of([e for e in bnd if all(abs(sd(v.co)) < 1e-4 for v in e.verts)]) if len(l) > 3]
up = [l for l in loops_of([e for e in bnd if all(abs(sd(v.co, GAP)) < 1e-4 for v in e.verts)]) if len(l) > 3]
print('neck rings: body', [len(l) for l in low], 'head', [len(l) for l in up])
new = []
for A0 in low:
    ca = sum((v.co for v in A0), Vector()) / len(A0)
    B0 = min(up, key=lambda l: ((sum((v.co for v in l), Vector()) / len(l)) - ca).xy.length)
    ang = lambda v: math.atan2(v.co.y - ca.y, v.co.x - ca.x) % (2 * math.pi)
    A = sorted(A0, key=ang); B = sorted(B0, key=ang)
    ia = ib = 0; na, nb_ = len(A), len(B)
    while ia < na or ib < nb_:
        a0, a1 = A[ia % na], A[(ia + 1) % na]; b0, b1 = B[ib % nb_], B[(ib + 1) % nb_]
        ta = ang(a1) + (2 * math.pi if ia + 1 >= na else 0); tb = ang(b1) + (2 * math.pi if ib + 1 >= nb_ else 0)
        if ib >= nb_ or (ia < na and ta <= tb): tri = (a0, a1, b0); ia += 1
        else: tri = (a0, b1, b0); ib += 1
        if len(set(tri)) == 3:
            try: new.append(bb.faces.new(tri))
            except ValueError: pass
left = [e for e in bb.edges if e.is_boundary]          # any tiny leftover openings (a few edges) get filled
if left: bmesh.ops.holes_fill(bb, edges=left, sides=12)
bmesh.ops.recalc_face_normals(bb, faces=bb.faces[:])
print('stitched neck with', len(new), 'faces; open edges left:', sum(1 for e in bb.edges if e.is_boundary))

# ---- transfer weights, FaceUV, materials onto the new head + stitch ----
dl = bb.verts.layers.deform.verify(); fuv = bb.loops.layers.uv['FaceUV']
def sample(p):
    loc, nrm, fi, _ = sbvh.find_nearest(p)
    f = src.faces[fi]; w = poly_3d_calc([v.co for v in f.verts], loc); return f, w
changed = [f for f in bb.faces if sd(f.calc_center_median()) > -0.001]
vset = {v for f in changed for v in f.verts if sd(v.co) > 1e-5}
for v in vset:
    f, w = sample(v.co); acc = {}
    for sv, k in zip(f.verts, w):
        for g, x in sv[sdl].items(): acc[g] = acc.get(g, 0) + x * k
    top = sorted(acc.items(), key=lambda kv: -kv[1])[:4]; tot = sum(x for _, x in top) or 1
    v[dl].clear()
    for g, x in top:
        if x / tot > 1e-4: v[dl][g] = x / tot
for f in changed:
    sf, _ = sample(f.calc_center_median()); f.material_index = sf.material_index; f.smooth = True
    for l in f.loops:
        sf2, w = sample(l.vert.co)
        l[fuv].uv = sum((sl[sfuv].uv * k for sl, k in zip(sf2.loops, w)), Vector((0, 0)))
src.free()
if 'BodyUV' in bb.loops.layers.uv: bb.loops.layers.uv.remove(bb.loops.layers.uv['BodyUV'])
# asset-qa clean-up: weld duplicates, drop degenerate faces, 4 bone influences everywhere (Unity mobile)
bmesh.ops.remove_doubles(bb, verts=bb.verts[:], dist=1e-5)
bmesh.ops.dissolve_degenerate(bb, dist=1e-4, edges=bb.edges[:])
for v in bb.verts:
    w = sorted(v[dl].items(), key=lambda kv: -kv[1])
    if len(w) > 4:
        keep = w[:4]; tot = sum(x for _, x in keep) or 1; v[dl].clear()
        for g, x in keep: v[dl][g] = x / tot
bb.to_mesh(me); bb.free(); me.update()
if 'FaceUV' in me.uv_layers: me.uv_layers['FaceUV'].active = True
print('head rebuilt:', len(me.vertices), 'verts total')
bpy.ops.wm.save_as_mainfile(filepath=OUT); print('saved', OUT)
