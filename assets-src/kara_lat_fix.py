# Blender (background): fix Kara's lats and armpits on the Mixamo rig.
#   Shape (rest pose): taper the lats into the waist (V-taper), deepen the armpit crease so the arm/lat web is thinner,
#   and carve shallow grooves so deltoid, pec and lat read as separate masses.
#   Weights: the side of the chest and the lat belong to the spine, the arm only takes over across a narrow band at the
#   armpit crease, so raising the arm stretches a small armpit instead of dragging the lat out like a web.
# Run on the pre-fix file and save over kara_mixamo.blend:
#   blender -b assets-src/kara_mixamo.backup-20261211-1955.blend -P assets-src/kara_lat_fix.py -- assets-src/kara_mixamo.blend
import bpy, sys, math
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1]
o = bpy.data.objects['kara_master']; me = o.data; P = 'mixamorig:'
def ss(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

# body skin only: the belt and shorts never move
skip = set()
for p in me.polygons:
    if o.material_slots[p.material_index].name in ('belt', 'shorts', 'leggings'): skip.update(p.vertices)
nbr = [[] for _ in me.vertices]
for e in me.edges: a, b = e.vertices; nbr[a].append(b); nbr[b].append(a)
co0 = [v.co.copy() for v in me.vertices]; nrm = [v.normal.copy() for v in me.vertices]

# ---------- 1. shape ----------
def taper(z):   # how much of the side (beyond the spine core) to pull in, by height
    return 0.24 * ss(0.985, 1.03, z) * (1 - ss(1.12, 1.25, z))
def groove_lines():
    # (x, z) polylines on the left side; 'f' = front surface, 'b' = back surface. Mirrored for the right side.
    return [('f', [(0.235, 1.43), (0.26, 1.34), (0.275, 1.25), (0.285, 1.16)], 0.007),          # deltoid | pec
            ('b', [(0.255, 1.31), (0.31, 1.275), (0.37, 1.255), (0.43, 1.255)], 0.006),          # rear deltoid | lat + triceps
            ('b', [(0.27, 1.25), (0.275, 1.17), (0.28, 1.09)], 0.008),                            # lat | arm
            ('f', [(0.255, 1.20), (0.27, 1.14), (0.28, 1.09)], 0.006)]                            # pec edge | armpit
def seg_d(px, pz, a, b):
    ax, az = a; bx, bz = b; dx, dz = bx - ax, bz - az
    t = max(0, min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)))
    return math.hypot(px - ax - t * dx, pz - az - t * dz)

new = [c.copy() for c in co0]
for i, c in enumerate(co0):
    if i in skip: continue
    s = 1 if c.x >= 0 else -1; X = abs(c.x); z = c.z
    d = Vector((0, 0, 0))
    # V-taper: torso side only (the hanging arm starts at |x| ~ 0.29 below the armpit)
    if X > 0.08 and 0.98 < z < 1.26:
        k = taper(z) * ss(0.08, 0.2, X) * (1 - ss(0.27, 0.30, X))
        d.x += -s * (X - 0.10) * k
    # thinner web: push the armpit crease in along its normal (strongest at the old low armpit)
    if 1.05 < z < 1.24 and 0.24 < X < 0.33:
        w = ss(1.04, 1.11, z) * (1 - ss(1.16, 1.25, z)) * math.exp(-((X - 0.28) / 0.018) ** 2)
        d += -nrm[i] * 0.008 * w
    # grooves between the muscle masses
    for side, pts, depth in groove_lines():
        face_ok = nrm[i].y < -0.15 if side == 'f' else nrm[i].y > 0.15
        if not face_ok: continue
        dist = min(seg_d(X, z, pts[j], pts[j + 1]) for j in range(len(pts) - 1))
        if dist < 0.03: d += -nrm[i] * depth * math.exp(-(dist / 0.009) ** 2)
    new[i] = c + d
# relax the moved area a little so the edits blend into the sculpt
moved = [i for i in range(len(new)) if (new[i] - co0[i]).length > 1e-5]
region = set(moved); [region.update(nbr[i]) for i in moved]; region -= skip
for _ in range(4):
    tmp = {}
    for i in region:
        if nbr[i]:
            avg = sum((new[j] for j in nbr[i]), Vector()) / len(nbr[i])
            tmp[i] = new[i].lerp(avg, 0.35)
    # keep the relax from shrinking the body: only relax the offset, not the original shape
    for i, v in tmp.items():
        avg0 = sum((co0[j] for j in nbr[i]), Vector()) / len(nbr[i])
        new[i] = v - (co0[i].lerp(avg0, 0.35) - co0[i])
for i in region | set(moved): me.vertices[i].co = new[i]
print('moved', len(moved), 'verts; max', round(max((new[i] - co0[i]).length for i in moved) * 1000, 1), 'mm')

# ---------- 2. weights ----------
G = {g.name.replace(P, ''): g for g in o.vertex_groups}
def wts(i): return {o.vertex_groups[g.group].name.replace(P, ''): g.weight for g in me.vertices[i].groups}
TORSO = ('Spine', 'Spine1', 'Spine2')
target = {}
for i, c in enumerate(co0):
    X = abs(c.x); z = c.z
    if i in skip or X < 0.12 or not (0.98 < z < 1.40): continue
    S = 'Left' if c.x >= 0 else 'Right'; w = wts(i)
    ARM = (S + 'Arm', S + 'ForeArm', S + 'Hand'); arm = sum(w.get(g, 0) for g in ARM); tor = sum(w.get(t, 0) for t in TORSO); pool = arm + tor
    if pool < 1e-4: continue
    old = arm / pool
    band = ss(0.25, 0.335, X)                                # torso -> arm across the armpit crease
    if z < 1.07 and X > 0.30: band = 1                        # the hanging arm below the armpit
    blend = ss(0.99, 1.03, z) * (1 - ss(1.30, 1.38, z))       # leave the shoulder top and the forearm as they were
    target[i] = (old + (band - old) * blend, pool, S, w)
# smooth the arm share over the mesh so the band has no steps
share = {i: t[0] for i, t in target.items()}
for _ in range(10):
    share = {i: 0.5 * share[i] + 0.5 * sum(share.get(j, share[i]) for j in nbr[i]) / max(1, len(nbr[i])) for i in share}
changed = 0
for i, (_, pool, S, w) in target.items():
    a = share[i]; tor_old = {t: w.get(t, 0) for t in TORSO}; ts = sum(tor_old.values())
    if ts < 1e-4: tor_old = {('Spine2' if co0[i].z > 1.15 else 'Spine1'): 1.0}; ts = 1.0
    arm_old = {g: w.get(g, 0) for g in (S + 'Arm', S + 'ForeArm', S + 'Hand')}; asum = sum(arm_old.values())
    if asum < 1e-4: arm_old = {S + 'Arm': 1.0}; asum = 1.0
    for g, v in arm_old.items():
        val = pool * a * v / asum
        if val > 1e-4: G[g].add([i], val, 'REPLACE')
        elif g in w: G[g].remove([i])
    for t, v in tor_old.items():
        val = pool * (1 - a) * v / ts
        if val > 1e-4: G[t].add([i], val, 'REPLACE')
        elif t in w: G[t].remove([i])
    changed += 1
print('reweighted', changed, 'verts')

bpy.ops.wm.save_as_mainfile(filepath=OUT, copy=False)
print('saved', OUT)
