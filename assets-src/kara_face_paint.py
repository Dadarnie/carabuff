# Blender (background): Kara's face as a painted texture (PS2 / anime-game style) instead of modeled features.
#  - Deletes the 3D eyes, lids and brows, and smooths the face area of the head (the shallow sculpted nostril dips and
#    lumps), so the head is a simple smooth surface.
#  - Gives the body one UV map, "FaceUV": a flat projection from the front, so the face area maps to a square texture
#    (x -0.21..0.21 m, z 1.40..1.82 m in the rest pose). The front of the head gets its own material "face".
#  - Paints four expression textures (rest, smile, frown, open): eyes, brows, nostrils and mouth drawn flat on a skin
#    background in the body's grey, so the edge of the face area is invisible. The app swaps them for moods.
#    Written to game/Assets/Resources/Models/Kara3D/Face/face_<mood>.png (1024 px, drawn with numpy, anti-aliased).
# Run on the copy saved before any face work, then export:
#   blender -b assets-src/kara_mixamo.backup-face.blend -P assets-src/kara_face_paint.py -- assets-src/kara_mixamo.blend
# Repaint the textures only (keeps the current geometry and UVs):
#   blender -b assets-src/kara_mixamo.blend -P assets-src/kara_face_paint.py -- textures
import bpy, sys, os, math
import numpy as np
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:]
TEX_ONLY = ARGS[0] == 'textures'   # repaint the face textures only (keeps geometry and UVs, e.g. after kara_snout.py)
OUT_BLEND = None if TEX_ONLY else os.path.abspath(ARGS[0])
HERE = os.path.dirname(os.path.abspath(__file__))
TEX_DIR = os.path.join(HERE, '..', 'game', 'Assets', 'Resources', 'Models', 'Kara3D', 'Face')
X0, X1, Z0, Z1, RES = -0.21, 0.21, 1.40, 1.82, 1024
SKIN = (0x26, 0x29, 0x2E)   # charcoal fur (Pixar-style look; matches kara_bake_albedo.py)

if not TEX_ONLY:
    # ---------------- geometry ----------------
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and o.name.startswith(('Kara_eye', 'Kara_lid', 'Kara_brow', 'Kara_mouth', 'Kara_nostril')):
            bpy.data.objects.remove(o)
    body = bpy.data.objects['kara_master']; me = body.data
    slot = {s.name: i for i, s in enumerate(body.material_slots)}
    def in_face(co): return co.z > 1.42 and abs(co.x) < 0.2 and co.y < -0.02
    # smooth the face area (not its edge): removes the nostril dips and sculpt lumps
    nbr = [[] for _ in me.vertices]
    for e in me.edges: i, j = e.vertices; nbr[i].append(j); nbr[j].append(i)
    face_v = [v.index for v in me.vertices if 1.44 < v.co.z < 1.70 and abs(v.co.x) < 0.16 and v.co.y < -0.08]
    co = {i: me.vertices[i].co.copy() for i in face_v}
    for _ in range(4):
        new = {}
        for i in face_v:
            avg = sum((co.get(j, me.vertices[j].co) for j in nbr[i]), Vector()) / max(1, len(nbr[i]))
            w = 0.5 * min(1, (0.16 - abs(co[i].x)) / 0.03) * min(1, (co[i].z - 1.44) / 0.03, (1.70 - co[i].z) / 0.03)   # fade at the edge
            new[i] = co[i].lerp(avg, max(0, w))
        co = new
    for i, c in co.items(): me.vertices[i].co = c
    print('smoothed', len(face_v), 'face verts')

    # one UV map: front projection
    for uv in list(me.uv_layers): me.uv_layers.remove(uv)
    uvl = me.uv_layers.new(name='FaceUV')
    for loop in me.loops:
        c = me.vertices[loop.vertex_index].co
        uvl.data[loop.index].uv = ((c.x - X0) / (X1 - X0), (c.z - Z0) / (Z1 - Z0))

    # "face" material on the front of the head (skin, not horn / ear / fur trims)
    face_mat = bpy.data.materials.get('face') or bpy.data.materials.new('face')
    if 'face' not in slot: me.materials.append(face_mat); slot['face'] = len(me.materials) - 1
    n = 0
    for p in me.polygons:
        if body.material_slots[p.material_index].name in ('PBR_Material', 'fur') and in_face(p.center) and p.normal.y < -0.1:
            p.material_index = slot['face']; n += 1
    print('face polygons', n)

# ---------------- painting ----------------
px = (X1 - X0) / RES
xs = X0 + (np.arange(RES) + 0.5) * px; zs = Z1 - (np.arange(RES) + 0.5) * px
GX, GZ = np.meshgrid(xs, zs)
def cov(sdf): return np.clip(0.5 - sdf / px, 0, 1)[..., None]
def ellipse(cx, cz, rx, rz, ang=0.0):
    c, s = math.cos(ang), math.sin(ang); u = (GX - cx) * c + (GZ - cz) * s; v = -(GX - cx) * s + (GZ - cz) * c
    k = np.sqrt((u / rx) ** 2 + (v / rz) ** 2); return (k - 1) * min(rx, rz)
def polyline(pts, thick, taper=None):
    d = np.full(GX.shape, 1e9); t_all = np.zeros(GX.shape)
    L = [0.0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.dist(a, b))
    for k, (a, b) in enumerate(zip(pts, pts[1:])):
        ax, az = a; bx, bz = b; dx, dz = bx - ax, bz - az; ll = dx * dx + dz * dz or 1e-12
        t = np.clip(((GX - ax) * dx + (GZ - az) * dz) / ll, 0, 1)
        dd = np.hypot(GX - ax - t * dx, GZ - az - t * dz)
        m = dd < d; d = np.where(m, dd, d); t_all = np.where(m, (L[k] + t * math.sqrt(ll)) / L[-1], t_all)
    w = thick / 2 if taper is None else thick / 2 * np.interp(t_all, [0, 0.5, 1], taper)
    return d - w
def curve(f, x0, x1, n=40): return [(x, f(x)) for x in np.linspace(x0, x1, n)]
ALPHA = None   # feature coverage: the textures are transparent except where a feature is painted
def paint(img, color, sdf, clip=None, soft=1.0):
    d = sdf if clip is None else np.maximum(sdf, clip)
    a = np.clip(0.5 - d / (px * soft), 0, 1)[..., None]          # soft > 1: a feathered edge (shading, not a line)
    img[:] = img * (1 - a) + np.array(color, float) / 255 * a
    if ALPHA is not None:   # painting skin (eyelids) clears coverage; anything else adds it
        ALPHA[:] = ALPHA * (1 - a) if tuple(color) == tuple(SKIN) else ALPHA * (1 - a) + a
DARK, WHITE, PUPIL, TONGUE, LID = (0x12, 0x13, 0x16), (0xF4, 0xEF, 0xE6), (0x0B, 0x0A, 0x0A), (0x8A, 0x4A, 0x50), (0x10, 0x11, 0x14)
IRIS, IRIS_RIM, IRIS_LOW = (0x86, 0x52, 0x2C), (0x3A, 0x22, 0x12), (0xB0, 0x74, 0x40)   # warm brown, lighter at the bottom
RIDGE, FOLD, SOFTLINE = (0x1C, 0x1E, 0x22), (0x17, 0x18, 0x1C), (0x1A, 0x1C, 0x20)
RIDGE_LIT = (0x48, 0x4C, 0x55)                                 # lit top of the brow ridge
SNOUT, NOSTRIL, LIP, MOUTH_LINE, MOUTH_IN = (0x36, 0x34, 0x39), (0x0E, 0x0D, 0x10), (0x30, 0x2D, 0x32), (0x0F, 0x0E, 0x11), (0x2A, 0x16, 0x1A)   # muted charcoal muzzle (Gemini reference): a touch lighter and warmer than the fur   # brow-ridge shade, lid crease, soft lines
GAZE = (-0.0045, 0.0015)        # both irises glance a little to one side and up: alive, not a dead-ahead stare
CATCH = (-0.0045, 0.0060)       # catchlight from the key light's side (same on both eyes)

EYES = [(-0.090, 1.619, -1), (0.080, 1.617, 1)]       # centre x, z, side (+1 = Kara's left): on the front of the face, like the reference
MOODS = {
    # Every mood is built on the warm rest face (bust reference): relaxed upper lids, a lower lid lifted by the smile.
    #   lid: upper-lid cover (inner, outer) as a fraction of eye height; low: lower-lid lift; brow: (lift, tilt); curl: mouth corners
    'rest':  dict(lid=(0.30, 0.24), low=0.20, brow=(0.031, 0.003), mouth='smile', curl=0.016, cheek=0.6),
    'smile': dict(lid=(0.26, 0.22), low=0.36, brow=(0.034, 0.006), mouth='smile', curl=0.026, cheek=1.0),
    'frown': dict(lid=(0.40, 0.26), low=0.12, brow=(0.026, -0.012), mouth='frown', curl=-0.012, cheek=0.0),
    'open':  dict(lid=(0.18, 0.14), low=0.22, brow=(0.037, 0.006), mouth='open', curl=0.0, cheek=0.8),
}
def face_image(m):
    global ALPHA
    img = np.empty((RES, RES, 3)); img[:] = np.array(SKIN, float) / 255; ALPHA = np.zeros((RES, RES, 1))
    for cx, cz, s in EYES:
        rx, rz, tilt = 0.035, 0.0275, s * 0.12       # almond, a little taller at the inner corner
        # brow ridge: soft shading above the eye socket (reads as a sculpted ridge)
        paint(img, RIDGE, ellipse(cx - s * 0.002, cz + 0.028, 0.044, 0.015, -s * 0.10), soft=14)
        eye = ellipse(cx, cz, rx, rz, tilt)
        paint(img, WHITE, eye)
        ix, iz = cx + GAZE[0], cz - 0.0015 + GAZE[1]
        paint(img, IRIS_RIM, ellipse(ix, iz, 0.0226, 0.0234), clip=eye)
        paint(img, IRIS, ellipse(ix, iz, 0.0202, 0.0210), clip=eye)
        paint(img, IRIS_LOW, ellipse(ix, iz - 0.009, 0.0160, 0.0090), clip=np.maximum(eye, ellipse(ix, iz, 0.0196, 0.0204)), soft=5)
        paint(img, PUPIL, ellipse(ix, iz, 0.0100, 0.0108), clip=eye)
        paint(img, WHITE, ellipse(ix + CATCH[0] * 1.3, iz + CATCH[1] * 1.3, 0.0058, 0.0058), clip=eye)   # catchlight
        paint(img, WHITE, ellipse(ix - CATCH[0] * 1.2, iz - CATCH[1] * 1.0, 0.0022, 0.0022), clip=eye)
        # upper lid: skin over the top of the eye, a dark lash line on its edge, a crease above it
        li, lo = m['lid']; zi = cz + rz - 2 * rz * li; zo = cz + rz - 2 * rz * lo
        xi, xo = cx - s * rx * 1.12, cx + s * rx * 1.12
        def lid_z(x): t = (x - xi) / (xo - xi); return zi + (zo - zi) * t + 0.0045 * math.sin(math.pi * t)
        lid_pts = curve(lid_z, xi, xo)
        lidline = np.interp(GX, sorted([p[0] for p in lid_pts]), [p[1] for p in sorted(lid_pts)])
        paint(img, SKIN, np.maximum(ellipse(cx, cz, rx * 1.12, rz * 1.45, tilt), lidline - GZ))
        paint(img, LID, polyline(lid_pts + [(xo + s * 0.005, lid_z(xo) + 0.002)], 0.0046, taper=(0.5, 1.0, 0.8)))
        fold = [(x, z + 0.0085 - 0.0018 * abs((x - cx) / rx)) for x, z in lid_pts[4:-4]]
        paint(img, FOLD, polyline(fold, 0.0018, taper=(0.3, 1.0, 0.3)))
        if m['low'] > 0:   # lower lid lifted by the smile: the smile reaches the eyes
            zl = cz - rz + 2 * rz * m['low']
            low_pts = curve(lambda x: zl - 0.006 * math.sin(math.pi * (x - xi) / (xo - xi)), xi, xo)
            lowline = np.interp(GX, sorted([p[0] for p in low_pts]), [p[1] for p in sorted(low_pts)])
            paint(img, SKIN, np.maximum(ellipse(cx, cz, rx * 1.12, rz * 1.45, tilt), GZ - lowline))
            paint(img, SOFTLINE, polyline(low_pts[3:-3], 0.0020, taper=(0.3, 1.0, 0.3)))
        # brow: a soft, rounded stroke on the ridge; inner end lifted (friendly) unless frowning
        lift, btilt = m['brow']; bz = cz + lift
        bz += 0.011
        brow = [(cx - s * 0.031, bz + btilt), (cx - s * 0.005, bz + 0.005 + btilt * 0.4), (cx + s * 0.031, bz - 0.001)]
        paint(img, RIDGE_LIT, polyline([(x, z + 0.0098) for x, z in brow], 0.006, taper=(0.4, 1.0, 0.3)), soft=5)   # light on the ridge
        paint(img, DARK, polyline(brow, 0.0175, taper=(0.85, 1.0, 0.55)))                                     # thick, defined brow (reference), below the bandana
    paint(img, SNOUT, ellipse(-0.004, 1.541, 0.088, 0.050), soft=16)          # snout pad, soft edge into the fur
    for s in (-1, 1):   # nostrils: pink-brown ovals, outer side up
        paint(img, NOSTRIL, ellipse(s * 0.060, 1.551, 0.0145, 0.0095, s * math.radians(18)))
    W, MZ, c = 0.060, 1.480, m['curl']   # friendly smile across the lower muzzle
    if m['mouth'] == 'open':   # happy open mouth
        hole = np.maximum(ellipse(0, MZ - 0.012, 0.044, 0.030), GZ - (MZ + 0.002 + 0.008 * (GX / 0.044) ** 2))   # flat-ish top lip, round bottom
        paint(img, LIP, np.maximum(ellipse(0, MZ - 0.012, 0.050, 0.037), GZ - (MZ + 0.006 + 0.008 * (GX / 0.05) ** 2)), soft=3)   # pink lips around it
        paint(img, MOUTH_IN, hole)
        paint(img, TONGUE, ellipse(0, MZ - 0.030, 0.030, 0.015), clip=hole)
    else:
        mouth = curve(lambda x: MZ + c * (x / W) ** 2 - (0.004 if m['mouth'] == 'smile' else 0) * (1 - (x / W) ** 2), -W, W)
        paint(img, LIP, polyline([(x, z - 0.008) for x, z in mouth[4:-4]], 0.012, taper=(0.2, 1.0, 0.2)), soft=5)   # pink lower lip
        paint(img, LIP, polyline([(x, z + 0.005) for x, z in mouth[8:-8]], 0.006, taper=(0.2, 1.0, 0.2)), soft=5)   # thin upper lip
        paint(img, MOUTH_LINE, polyline(mouth, 0.0068, taper=(0.5, 1.0, 0.5)))
        for s in (-1, 1):   # corner ticks
            ex, ez = mouth[0 if s < 0 else -1]
            paint(img, MOUTH_LINE, polyline([(ex, ez), (ex + s * 0.005, ez + (0.006 if c >= 0 else -0.006))], 0.0028))
    if m['cheek'] > 0:   # smile creases on the cheeks, outside the mouth corners
        for s in (-1, 1):
            x0 = s * (W + 0.012)
            arc = [(x0 + s * 0.004 * math.sin(t), MZ + 0.012 - 0.022 * t / math.pi * m['cheek']) for t in np.linspace(0, math.pi, 12)]
            paint(img, SOFTLINE, polyline(arc, 0.0022, taper=(0.2, 1.0, 0.2)))
    return img

os.makedirs(TEX_DIR, exist_ok=True)
for name, m in MOODS.items():
    img = face_image(m)
    rgba = np.concatenate([img[::-1], ALPHA[::-1]], axis=2)   # Blender images start at the bottom row; alpha = features
    old = bpy.data.images.get('face_' + name)
    if old: bpy.data.images.remove(old)
    im = bpy.data.images.new('face_' + name, RES, RES, alpha=True)
    im.pixels.foreach_set(rgba.astype(np.float32).ravel())
    path = os.path.join(TEX_DIR, 'face_%s.png' % name); im.filepath_raw = path; im.file_format = 'PNG'; im.save()
    print('painted', path)

if not TEX_ONLY:
    # Blender preview: the face material shows face_rest
    face_mat.use_nodes = True; nt = face_mat.node_tree
    bsdf = next(nd for nd in nt.nodes if nd.type == 'BSDF_PRINCIPLED')
    tex = next((nd for nd in nt.nodes if nd.type == 'TEX_IMAGE'), None) or nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images['face_rest']; tex.extension = 'EXTEND'
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND); print('saved', OUT_BLEND)
