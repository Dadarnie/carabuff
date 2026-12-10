# Blender (background): Kara's carabao head, modelled from scratch (no reference mesh).
# Carabao traits: wide flat crescent horns sweeping out-back-up, broad square muzzle, big nostrils, ears sideways under the horns.
# Run: blender -b --factory-startup --python assets-src/kara_head.py -- <out.png|out.blend|out.glb>
import bpy, sys, math
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:]; OUT = ARGS[0]; LOW = 'low' in ARGS[1:]   # 'low' = faceted low-poly look
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def srgb(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
def mat(name, col, rough=0.55):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*srgb(col), 1); b.inputs['Roughness'].default_value = rough
    return m
SKIN, NOSE, HORN, EAR_IN, LIME = mat('skin', '#4A4D57'), mat('nose', '#2E3038', 0.4), mat('horn', '#D3C9B1', 0.35), mat('ear_in', '#9A6468'), mat('lime', '#93D23A', 0.45)
EM = {k: mat(k, c, 0.2) for k, c in (('white', '#F4F1EA'), ('iris', '#6B3A1E'), ('pupil', '#121214'), ('glint', '#FFFFFF'))}

def smooth(o):
    for f in o.data.polygons: f.use_smooth = not LOW
    return o
def apply_all(o):
    bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)

# --- head: overlapping ellipsoids (semi-axes in m, forward is -Y), fused by voxel remesh into one smooth mesh ---
def blob(co, ax):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=co, segments=48, ring_count=24)
    o = bpy.context.active_object; o.scale = ax; return o
parts = [blob((0, 0.03, 0.12), (0.19, 0.18, 0.16)),      # skull
         blob((0, -0.06, 0.17), (0.17, 0.12, 0.09)),     # forehead: wide and flat on top like a carabao
         blob((0, -0.15, 0.0), (0.15, 0.15, 0.16)),      # face
         blob((0, -0.27, -0.10), (0.16, 0.12, 0.11)),    # muzzle: broad, square-ish
         blob((0, -0.34, -0.11), (0.15, 0.07, 0.085)),   # nose pad
         blob((0, -0.12, -0.14), (0.13, 0.14, 0.08))]    # jaw
for sgn in (-1, 1): parts.append(blob((sgn * 0.11, -0.10, 0.0), (0.08, 0.09, 0.09)))   # cheeks
bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); head = parts[0]; head.name = 'Kara_head'
bpy.ops.object.transform_apply(scale=True)
r = head.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = 0.005
s_ = head.modifiers.new('s', 'SMOOTH'); s_.iterations = 30; s_.factor = 0.8
apply_all(head)
for sgn in (-1, 1):   # nostrils: carve two ovals into the nose pad
    cut = blob((sgn * 0.055, -0.41, -0.10), (0.032, 0.04, 0.022)); cut.rotation_euler = (0, 0, sgn * math.radians(25))
    bo = head.modifiers.new('n', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = cut; apply_all(head); bpy.data.objects.remove(cut)
if LOW:   # facet it: collapse to a few hundred faces, keep the big planes
    d = head.modifiers.new('d', 'DECIMATE'); d.ratio = 160 / len(head.data.polygons); apply_all(head)
smooth(head); head.data.materials.clear(); head.data.materials.append(SKIN); head.data.materials.append(NOSE)
for f in head.data.polygons:   # darker nose pad
    c = f.center
    if c.y < -0.33 and c.z > -0.2: f.material_index = 1

# --- horns: flat crescents, out to the side, sweeping back then up (bezier tube with tapering radius) ---
def horn(sgn):
    cu = bpy.data.curves.new('horn', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 1 if LOW else 6; cu.resolution_u = 4 if LOW else 24
    sp = cu.splines.new('BEZIER'); pts = [((0.10, 0.03, 0.22), 0.08), ((0.30, 0.08, 0.25), 0.068), ((0.46, 0.16, 0.33), 0.045), ((0.51, 0.21, 0.48), 0.012)]
    sp.bezier_points.add(len(pts) - 1)
    for bp, (co, rad) in zip(sp.bezier_points, pts):
        bp.co = (sgn * co[0], co[1], co[2]); bp.radius = rad; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('Kara_horn', cu); sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH')
    o = bpy.context.active_object; o.scale = (1, 1, 0.72)   # carabao horns are flattened top-to-bottom
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(HORN); return smooth(o)
for sgn in (-1, 1): horn(sgn)

# --- ears: sideways, a bit droopy, just under the horn roots ---
for sgn in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(sgn * 0.23, 0.04, 0.09), segments=8 if LOW else 32, ring_count=5 if LOW else 16)
    e = bpy.context.active_object; e.scale = (0.11, 0.025, 0.05); e.rotation_euler = (0, sgn * math.radians(18), sgn * math.radians(-15))
    e.data.materials.append(SKIN); smooth(e)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(sgn * 0.24, 0.028, 0.088), segments=8 if LOW else 32, ring_count=5 if LOW else 16)
    i = bpy.context.active_object; i.scale = (0.085, 0.015, 0.035); i.rotation_euler = e.rotation_euler; i.data.materials.append(EAR_IN); smooth(i)

# --- eyes: friendly cartoon eyes set into the face, plus a soft brow lid over each ---
for sgn in (-1, 1):
    hit, loc, _, _ = head.ray_cast(Vector((sgn * 0.105, -2, 0.07)), Vector((0, 1, 0)))
    p = loc + Vector((0, 0.015, 0))
    for rad, off, s3, k in ((0.042, (0, 0, 0), (1, 0.6, 1.0), 'white'), (0.028, (0, -0.02, -0.003), (1, 0.3, 1.1), 'iris'),
                            (0.014, (0, -0.027, -0.003), (1, 0.3, 1.15), 'pupil'), (0.007, (-0.01, -0.033, 0.012), (1, 0.4, 1), 'glint')):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=rad, location=p + Vector(off), segments=32, ring_count=16)
        o = bpy.context.active_object; o.scale = s3; o.data.materials.append(EM[k]); smooth(o)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=p + Vector((sgn * 0.004, -0.004, 0.04)), segments=32, ring_count=16)   # upper lid / brow
    o = bpy.context.active_object; o.scale = (0.05, 0.03, 0.018); o.rotation_euler = (0, sgn * math.radians(10), 0); o.data.materials.append(SKIN); smooth(o)

# --- lime headband across the brow, between the horns ---
BZ = 0.19; ring = [v.co for v in head.data.vertices if abs(v.co.z - BZ) < 0.03]   # fit the band to the head slice at brow height
x0, x1 = min(q.x for q in ring), max(q.x for q in ring); y0, y1 = min(q.y for q in ring), max(q.y for q in ring)
bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.15, location=((x0 + x1) / 2, (y0 + y1) / 2, BZ), major_segments=16 if LOW else 64, minor_segments=4 if LOW else 12)
band = bpy.context.active_object; band.scale = ((x1 - x0) / 2 * 1.06, (y1 - y0) / 2 * 1.06, 0.2); band.data.materials.append(LIME); smooth(band)

# --- light, output ---
L = bpy.data.objects.new('key', bpy.data.lights.new('key', 'SUN')); L.data.energy = 2.6; L.data.angle = math.radians(25); sc.collection.objects.link(L); L.rotation_euler = (0.9, 0.2, -0.6)
L2 = bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'SUN')); L2.data.energy = 1.8; sc.collection.objects.link(L2); L2.rotation_euler = (-0.9, 0, 0.4)
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 1.5
if OUT.endswith('.blend'): bpy.ops.wm.save_as_mainfile(filepath=OUT); sys.exit()
if OUT.endswith('.glb'): bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB'); sys.exit()
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.5
try: sc.render.engine = 'BLENDER_EEVEE_NEXT'
except TypeError: sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x = sc.render.resolution_y = 640; sc.render.film_transparent = True
c = Vector((0, 0, 0.12))
for tag, d in (('', (0, -1, 0.05)), ('_34', (0.7, -1, 0.2)), ('_side', (-1, 0, 0.05))):
    cam.location = c + Vector(d).normalized() * 6; cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = OUT.replace('.png', tag + '.png'); bpy.ops.render.render(write_still=True)
