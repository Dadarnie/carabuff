# Blender (background): Kara's head, hand-built low-poly (big flat planes, figurine style), from scratch.
# The head is a chain of cross-section loops bridged into a solid; every loop is a line below, so reshaping = editing numbers.
# Run: blender -b --factory-startup --python assets-src/kara_head_lp.py -- <out.png|out.blend|out.glb>
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix

OUT = sys.argv[sys.argv.index('--') + 1:][0]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def srgb(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
def mat(name, col, rough=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*srgb(col), 1); b.inputs['Roughness'].default_value = rough
    return m
SKIN, NOSE, HORN, LIME, EARIN = mat('skin', '#4A4D57'), mat('nose', '#2A2C33'), mat('horn', '#D3C9B1', 0.45), mat('lime', '#93D23A', 0.5), mat('ear_in', '#9A6468')
WHITE, PUPIL = mat('white', '#F4F1EA', 0.3), mat('pupil', '#141418', 0.3)

def loft(name, loops, m, cap=True):
    """bridge a list of vertex loops (same count) into a closed faceted solid"""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    rings = [[bm.verts.new(p) for p in lp] for lp in loops]; n = len(loops[0])
    for a, b in zip(rings, rings[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    if cap: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); me.materials.append(m); return o

# --- head: cross-sections from the back of the skull (+Y) to the nose (-Y) ---
# each: (y, half-width, top z, bottom z, brow lift) -> a 10-point loop: crown, brow corner, temple, jaw corner, chin
def section(y, w, t, b, brow=0.0):
    h = t - b
    half = [(0, t), (0.62 * w, t - 0.12 * h + brow), (w, t - 0.42 * h), (0.9 * w, b + 0.28 * h), (0.5 * w, b)]
    pts = half + [(-x, z) for x, z in reversed(half[1:-1])] + []
    pts = [half[0]] + half[1:] + [(-x, z) for x, z in reversed(half[1:])]
    pts = pts[:-1] if pts[-1] == pts[0] else pts
    return [Vector((x, y, z)) for x, z in pts]
S = [section(0.17, 0.11, 0.10, -0.08),
     section(0.08, 0.18, 0.22, -0.14),
     section(-0.03, 0.20, 0.25, -0.16, 0.035),   # brow ridge juts out
     section(-0.11, 0.165, 0.15, -0.18),        # eye line, sunk under the brow
     section(-0.21, 0.135, 0.07, -0.19),        # long wedge snout
     section(-0.31, 0.145, 0.02, -0.18),        # muzzle flares a little (carabao)
     section(-0.37, 0.12, -0.01, -0.15)]        # flat nose front
head = loft('Kara_head', S, SKIN)
head.data.materials.append(NOSE); head.data.polygons[-1].material_index = 1   # nose cap darker

# nostrils: two small dark faceted pucks on the nose front
for s in (-1, 1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=(s * 0.05, -0.372, -0.085))
    o = bpy.context.active_object; o.scale = (0.03, 0.012, 0.02); o.data.materials.append(PUPIL)

# --- horns: 6-sided tubes along a path, out to the side then up, tapering to a point ---
def tube(name, path, m, sides=6):
    loops = []
    for i, (p, r) in enumerate(path):
        p = Vector(p); d = (Vector(path[min(i + 1, len(path) - 1)][0]) - Vector(path[max(i - 1, 0)][0])).normalized()
        q = d.to_track_quat('Z', 'Y').to_matrix()
        loops.append([p + q @ Vector((math.cos(a) * r, math.sin(a) * r * 0.8, 0)) for a in (2 * math.pi * k / sides for k in range(sides))])
    return loft(name, loops, m)
for s in (-1, 1):
    tube('Kara_horn', [((s * 0.12, 0.04, 0.20), 0.06), ((s * 0.24, 0.05, 0.25), 0.055), ((s * 0.34, 0.06, 0.32), 0.04),
                       ((s * 0.38, 0.05, 0.43), 0.025), ((s * 0.37, 0.03, 0.52), 0.004)], HORN)

# --- ears: flat angular leaves sticking out sideways under the horns ---
for s in (-1, 1):
    ear = loft('Kara_ear', [[Vector((s * 0.17, 0.06 + dy, 0.10 + dz)) for dy, dz in ((0, 0.03), (0.02, 0), (0, -0.03), (-0.02, 0))],
                            [Vector((s * 0.27, 0.07 + dy, 0.07 + dz)) for dy, dz in ((0, 0.035), (0.012, 0), (0, -0.035), (-0.012, 0))],
                            [Vector((s * 0.33, 0.08, 0.04)) for _ in range(4)]], SKIN)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=(s * 0.26, 0.055, 0.07))
    o = bpy.context.active_object; o.scale = (0.05, 0.006, 0.022); o.data.materials.append(EARIN)

# --- eyes: white faceted ovals under the brow with a dark pupil; brow plane above keeps the figurine's strong look ---
for s in (-1, 1):
    hit, loc, nrm, _ = head.ray_cast(Vector((s * 0.1, -2, 0.09)), Vector((0, 1, 0)))
    p = loc + Vector((0, 0.008, 0))
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=p)
    o = bpy.context.active_object; o.scale = (0.046, 0.018, 0.038); o.rotation_euler = (0, s * math.radians(-8), 0); o.data.materials.append(WHITE)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=p + Vector((-s * 0.006, -0.012, -0.004)))
    o = bpy.context.active_object; o.scale = (0.022, 0.01, 0.027); o.data.materials.append(PUPIL)

# --- headband: 14-sided band wrapped onto the skull (raycast inward around the head), front a bit higher ---
def bandring(dz):
    pts = []
    for k in range(14):
        a = 2 * math.pi * k / 14; d = Vector((math.cos(a), math.sin(a), 0)); y = 0.02 + math.sin(a) * 0.1
        z = 0.165 + dz - (y - 0.02) * 0.35
        hit, loc, nrm, _ = head.ray_cast(Vector((0, 0.02, z)) + d * 1.0, -d)
        pts.append(loc + d * 0.012 if hit else Vector((0, 0.02, z)) + d * 0.2)
    return pts
bl = loft('Kara_headband', [bandring(-0.022), bandring(0.022)], LIME, cap=False)
bl.modifiers.new('t', 'SOLIDIFY').thickness = 0.015

for o in sc.objects:
    if o.type == 'MESH':
        for f in o.data.polygons: f.use_smooth = False

# --- light, output ---
L = bpy.data.objects.new('key', bpy.data.lights.new('key', 'SUN')); L.data.energy = 3; L.data.angle = math.radians(10); sc.collection.objects.link(L); L.rotation_euler = (0.9, 0.25, -0.7)
L2 = bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'SUN')); L2.data.energy = 1.5; sc.collection.objects.link(L2); L2.rotation_euler = (-0.9, 0, 0.5)
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 1.2
if OUT.endswith('.blend'): bpy.ops.wm.save_as_mainfile(filepath=OUT); sys.exit()
if OUT.endswith('.glb'): bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB'); sys.exit()
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.1
try: sc.render.engine = 'BLENDER_EEVEE_NEXT'
except TypeError: sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x = sc.render.resolution_y = 640; sc.render.film_transparent = True
c = Vector((0, -0.05, 0.12))
for tag, d in (('', (0, -1, 0.1)), ('_34', (0.75, -1, 0.25)), ('_side', (-1, 0, 0.05))):
    cam.location = c + Vector(d).normalized() * 6; cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = OUT.replace('.png', tag + '.png'); bpy.ops.render.render(write_still=True)
