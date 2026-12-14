# Blender (background): fixes from the blender-asset-qa pass on Kara's head, after the horn lift (kara_head_layout.py).
#  - Relaxes the skin around the horn roots, the skull top between the horns and the temples: removes the folds and
#    peaks the lift pulled up (QA: z-fighting / back-to-back pairs at the horn root) and the stretched temple skin.
#    Horn surfaces stay fixed, so the horns keep their shape and stay welded.
#  - Triangulates n-gons (only along the neck stitch, from the plane cuts).
# Run in place after kara_head_layout.py: blender -b assets-src/kara_mixamo.blend -P assets-src/kara_head_cleanup.py
import bpy, bmesh
from mathutils import Vector
from mathutils.kdtree import KDTree

o = bpy.data.objects['kara_master']; me = o.data
names = {i: (s.material.name if s.material else '') for i, s in enumerate(o.material_slots)}
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
horn = {v for f in bm.faces if names[f.material_index] == 'horn' for v in f.verts}
kd = KDTree(len(horn))
for i, v in enumerate(horn): kd.insert(v.co, i)
kd.balance()
def region(v):
    c = v.co
    if v in horn or c.z < 1.60: return 0.0
    _, _, d = kd.find(c)
    w = 0.0
    if d < 0.035: w = max(w, 1 - d / 0.035)                                   # horn roots
    if abs(c.x) < 0.13 and c.z > 1.73: w = max(w, 0.8)                         # skull top between the horns
    if 0.11 < abs(c.x) < 0.21 and 1.62 < c.z < 1.71 and -0.12 < c.y < 0.10: w = max(w, 0.7)   # temples
    return w
W = {v: region(v) for v in bm.verts}
R = [v for v, w in W.items() if w > 0]
for _ in range(10):
    new = {}
    for v in R:
        nb = [e.other_vert(v) for e in v.link_edges]
        if nb: new[v] = v.co.lerp(sum((n.co for n in nb), Vector()) / len(nb), 0.5 * W[v])
    for v, c in new.items(): v.co = c
print('relaxed', len(R), 'verts around the horn roots, skull top and temples')
# folds: faces lying on top of other faces (< 1.1 mm, QA z-fighting / back-to-back) -> relax a small patch around them
from mathutils.bvhtree import BVHTree
for rnd in range(4):
    bm.faces.ensure_lookup_table(); bvh = BVHTree.FromBMesh(bm); spots = []
    for f in bm.faces:
        c = f.calc_center_median(); n = f.normal
        for d in (n, -n):
            h = bvh.ray_cast(c + d * 1e-5, d, 0.0011)
            if h[0] and h[2] != f.index and not set(bm.faces[h[2]].verts) & set(f.verts): spots.append(c.copy()); break
    if not spots: break
    patch = [v for v in bm.verts if min((v.co - p).length for p in spots) < 0.015]
    for _ in range(12):
        new = {v: v.co.lerp(sum((e.other_vert(v).co for e in v.link_edges), Vector()) / len(v.link_edges), 0.5) for v in patch if v.link_edges}
        for v, c in new.items(): v.co = c
    print('fold pass', rnd, ':', len(spots), 'overlapping faces, relaxed', len(patch), 'verts')
ng = [f for f in bm.faces if len(f.verts) > 4]
bmesh.ops.triangulate(bm, faces=ng); print('triangulated', len(ng), 'n-gons')
bmesh.ops.dissolve_degenerate(bm, dist=1e-4, edges=bm.edges[:])
bm.normal_update(); bm.to_mesh(me); bm.free(); me.update()
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
