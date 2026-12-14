# Blender (background): tighten Kara's elbow weights (upper arm <-> forearm) so the elbow bends without collapsing.
# The old blend ran ~32 cm along the arm, so most of the bicep and forearm moved halfway and the joint lost volume.
# Now: 50/50 on the elbow line, fully upper arm ~5 cm above, fully forearm ~5 cm below. On the crease side (where the
# forearm folds toward the bicep) the 50% line sits ~1.5 cm toward the forearm and the band is shorter, so the bicep
# keeps its shape; on the point of the elbow the band is longer (~11 cm each way) so the skin stretches over the point
# when the arm bends and doesn't fold when the arm straightens past its slightly bent rest pose (deadlift, bench lockout).
# Only LeftArm/LeftForeArm (and Right) shares change; other bones keep their weight. Exports to Unity as-is.
# Run in place, once, right after kara_lat_fix.py (it reads the current split): blender -b assets-src/kara_mixamo.blend -P assets-src/kara_elbow_fix.py
import bpy
from mathutils import Vector

o = bpy.data.objects['kara_master']; a = bpy.data.objects['Kara']; me = o.data; P = 'mixamorig:'
G = {g.name.replace(P, ''): g for g in o.vertex_groups}; gi = {g.index: g.name.replace(P, '') for g in o.vertex_groups}
def ss(e0, e1, x): t = min(1, max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t)
nbr = [[] for _ in me.vertices]
for e in me.edges: i, j = e.vertices; nbr[i].append(j); nbr[j].append(i)

for S in ('Left', 'Right'):
    ua, fa = a.data.bones[P + S + 'Arm'], a.data.bones[P + S + 'ForeArm']
    E = fa.head_local; du = (ua.tail_local - ua.head_local).normalized()
    fwd = Vector((0, -1, 0)); fwd = (fwd - du * fwd.dot(du)).normalized()   # the forearm folds forward (Kara faces -Y)
    share, pool = {}, {}
    for v in me.vertices:
        if (v.co.x > 0) != (S == 'Left'): continue
        w = {gi[g.group]: g.weight for g in v.groups}
        ar, fo = w.get(S + 'Arm', 0), w.get(S + 'ForeArm', 0)
        if ar + fo < 0.3: continue
        d = v.co - E; t = d.dot(du)
        if abs(t) > 0.17: continue
        rad = d - du * t; inner = ss(-0.2, 0.6, rad.normalized().dot(fwd)) if rad.length > 1e-6 else 0.5
        c = 0.015 * inner; h = 0.11 - 0.065 * inner
        tgt = ss(c - h, c + h, t)
        k = ss(0.17, 0.13, abs(t))                         # fade back to the old split at the edge of the zone
        share[v.index] = fo / (ar + fo) + (tgt - fo / (ar + fo)) * k; pool[v.index] = (ar + fo, w)
    for _ in range(6):
        share = {i: 0.6 * s + 0.4 * sum(share.get(j, s) for j in nbr[i]) / max(1, len(nbr[i])) for i, s in share.items()}
    for i, s in share.items():
        p, w = pool[i]
        G[S + 'Arm'].add([i], p * (1 - s), 'REPLACE'); G[S + 'ForeArm'].add([i], p * s, 'REPLACE')
    print(S, 'elbow reweighted', len(share))

# Unity skins phones with 4 bones per vertex: keep the 4 strongest and renormalize, so Blender shows what the app shows.
for v in me.vertices:
    gs = sorted(((g.weight, g.group) for g in v.groups if g.weight > 1e-4), reverse=True)
    if not gs: continue
    keep = gs[:4]; tot = sum(w for w, _ in keep)
    for w, gidx in gs[4:]: o.vertex_groups[gidx].remove([v.index])
    for w, gidx in keep: o.vertex_groups[gidx].add([v.index], w / tot, 'REPLACE')
over = sum(1 for v in me.vertices if sum(1 for g in v.groups if g.weight > 1e-4) > 4)
bad = sum(1 for v in me.vertices if v.groups and abs(sum(g.weight for g in v.groups) - 1) > 0.01)
print('verts over 4 bones', over, '| not normalized', bad)
bpy.ops.wm.save_mainfile()
print('saved', bpy.data.filepath)
