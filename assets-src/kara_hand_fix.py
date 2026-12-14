# Blender (background): Kara's grip. The hands are sculpted as closed fists and the rig has one Hand bone per side (no
# finger bones), so the fist *is* the grip: it should move as one rigid piece and only the wrist should blend.
# Before: forearm weight reached 4-6 % into the knuckles, so they smeared whenever the wrist bent. Now: 100 % Hand from
# ~3.5 cm past the wrist joint (knuckles, fingers, thumb), a short smooth blend across the wrist, old split further up.
# Run in place, once, after kara_elbow_fix.py: blender -b assets-src/kara_mixamo.blend -P assets-src/kara_hand_fix.py
import bpy

o = bpy.data.objects['kara_master']; a = bpy.data.objects['Kara']; me = o.data; P = 'mixamorig:'
G = {g.name.replace(P, ''): g for g in o.vertex_groups}; gi = {g.index: g.name.replace(P, '') for g in o.vertex_groups}
def ss(e0, e1, x): t = min(1, max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t)
nbr = [[] for _ in me.vertices]
for e in me.edges: i, j = e.vertices; nbr[i].append(j); nbr[j].append(i)

for S in ('Left', 'Right'):
    h = a.data.bones[P + S + 'Hand']; W = h.head_local; du = (h.tail_local - h.head_local).normalized()
    share, pool = {}, {}
    for v in me.vertices:
        if (v.co.x > 0) != (S == 'Left'): continue
        w = {gi[g.group]: g.weight for g in v.groups}
        ha, fo = w.get(S + 'Hand', 0), w.get(S + 'ForeArm', 0)
        if ha + fo < 0.3: continue
        t = (v.co - W).dot(du)
        if t < -0.11: continue
        tgt = ss(-0.035, 0.035, t)                       # wrist blend; fist fully on the Hand bone
        k = ss(-0.11, -0.07, t)                          # fade back to the old split up the forearm
        share[v.index] = ha / (ha + fo) + (tgt - ha / (ha + fo)) * k; pool[v.index] = ha + fo
    for _ in range(3):   # smooth only across the wrist; the fist stays exactly 1.0
        share = {i: (s if s > 0.999 else 0.6 * s + 0.4 * sum(share.get(j, s) for j in nbr[i]) / max(1, len(nbr[i]))) for i, s in share.items()}
    for i, s in share.items():
        G[S + 'Hand'].add([i], pool[i] * s, 'REPLACE')
        if pool[i] * (1 - s) > 1e-4: G[S + 'ForeArm'].add([i], pool[i] * (1 - s), 'REPLACE')
        else: G[S + 'ForeArm'].remove([i])
    print(S, 'hand reweighted', len(share))

bad = sum(1 for v in me.vertices if v.groups and abs(sum(g.weight for g in v.groups) - 1) > 0.01)
over = sum(1 for v in me.vertices if sum(1 for g in v.groups if g.weight > 1e-4) > 4)
print('not normalized', bad, '| over 4 bones', over)
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
