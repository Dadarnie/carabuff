# Blender (background) script: full-body Kara, a jacked carabao standing on two legs. Built from metaballs
# (soft blended shapes, so muscles merge smoothly) plus simple meshes for the face, horns and headband.
# Our own design: carabao face after real carabao references, bodybuilder V-shape body. Exports public/models/kara.glb.
# Nodes the app animates: KaraArmL / KaraArmR (shoulder pivots), each with a child KaraForeL / KaraForeR (elbow pivot).
# Run: blender -b --factory-startup --python build_kara_body.py -- <out.glb> [preview_dir]
import bpy, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.join(os.path.dirname(__file__), '..', 'public', 'models', 'kara.glb')
PREVIEW = argv[1] if len(argv) > 1 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def hx(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
MATS = {}
def mat(name, color, rough=0.75):
    if name not in MATS:
        m = bpy.data.materials.new('kara_' + name); m.use_nodes = True
        b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
        b.inputs['Base Color'].default_value = (*hx(color), 1); b.inputs['Roughness'].default_value = rough
        m.diffuse_color = (*hx(color), 1)  # viewport/preview colour
        MATS[name] = m
    return MATS[name]
FUR, MUZZLE, NOSE, LIP, HORN, EAR_IN, EYE, IRIS, SHORTS, BAND, HOOF = (
    '#4A4E55', '#3A3D43', '#26282C', '#B7A6A2', '#B09C7E', '#D99A93', '#FFFFFF', '#4A2E1E', '#2F8A65', '#A6E07A', '#8F8270')

# ---------- metaball helper: one object per family; elements are ellipsoids ----------
def meta(name, color, elems, res=0.035):
    mb = bpy.data.metaballs.new(name); mb.resolution = mb.render_resolution = res; mb.threshold = 0.35
    ob = bpy.data.objects.new(name, mb); sc.collection.objects.link(ob)
    for (x, y, z), (sx, sy, sz), r, *rest in elems:
        e = mb.elements.new(); e.type = 'ELLIPSOID'; e.co = (x, y, z); e.radius = r * 1.3
        e.size_x, e.size_y, e.size_z = sx, sy, sz
        e.stiffness = rest[0] if rest else 2.0
    ob.data.materials.append(mat(name, color))
    return ob

def to_mesh(ob, ratio=None):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.convert(target='MESH')
    m = bpy.context.active_object
    if ratio:
        d = m.modifiers.new('dec', 'DECIMATE'); d.ratio = ratio; bpy.ops.object.modifier_apply(modifier='dec')
    for f in m.data.polygons: f.use_smooth = True
    return m

def blob(name, color, loc, scale, seg=24, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc, rotation=rot)
    b = bpy.context.active_object; b.name = name; b.scale = scale
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    b.data.materials.append(mat(name.split('_')[0], color))
    for f in b.data.polygons: f.use_smooth = True
    return b

def tube(name, color, pts, radius, taper=None, res=8):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, (bp, p) in enumerate(zip(sp.bezier_points, pts)):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
        bp.radius = taper[i] if taper else 1
    cu.bevel_depth = radius; cu.bevel_resolution = 3; cu.resolution_u = res; cu.use_fill_caps = True
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob)
    ob.data.materials.append(mat(name.split('_')[0], color))
    return to_mesh(ob)

# ---------- body: legs, waist, V-shaped torso, pecs, abs, traps, head ----------
E = lambda p, s, r, st=2.0: (p, s, r, st)
body = []
for s in (-1, 1):
    body += [E((s * 0.21, 0, 0.5), (0.9, 0.9, 1.4), 0.24),      # thigh (no skipping leg day)
             E((s * 0.21, 0.02, 0.2), (0.8, 0.8, 1.2), 0.18)]  # shin
body += [E((0, 0.02, 0.98), (1.3, 0.95, 0.9), 0.22),            # waist (narrow)
         E((0, 0.02, 1.32), (2.6, 1.35, 1.25), 0.25),            # big chest / lats
         E((0, 0.08, 1.6), (1.9, 1.1, 0.8), 0.22),               # traps
         E((0, -0.02, 1.92), (1.05, 1.0, 1.0), 0.33, 2.2)]       # head
for s in (-1, 1):
    body += [E((s * 0.16, -0.14, 1.44), (1.5, 0.55, 0.75), 0.17, 1.6)]  # pecs: wide, flat, high
    for z in (0.98, 1.08, 1.18):
        body += [E((s * 0.07, -0.15, z), (1, 0.5, 0.75), 0.065, 1.4)]   # abs
body = to_mesh(meta('KaraBody', FUR, body), 0.35)

shorts = to_mesh(meta('KaraShorts', SHORTS, [E((0, 0.02, 0.82), (2.05, 1.45, 0.95), 0.22),
                                               E((-0.2, 0.02, 0.66), (1.05, 1.05, 1.0), 0.2), E((0.2, 0.02, 0.66), (1.05, 1.05, 1.0), 0.2)]), 0.5)
for s in (-1, 1):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.13, depth=0.12, location=(s * 0.21, -0.02, 0.06))
    h = bpy.context.active_object; h.name = 'hoof'; h.data.materials.append(mat('hoof', HOOF))
    bev = h.modifiers.new('b', 'BEVEL'); bev.width = 0.03; bev.segments = 3; bpy.ops.object.modifier_apply(modifier='b')
    for f in h.data.polygons: f.use_smooth = True

# ---------- face (after real carabao art: broad dark muzzle, nostrils, friendly eyes) ----------
# Everything sits on the head's real surface, measured by casting rays at the body mesh.
def front(x, z):  # y of the body surface seen from the front
    ok, loc, *_ = body.ray_cast(Vector((x, -5, z)), Vector((0, 1, 0)))
    return loc.y if ok else -0.4
def side(z, sgn):  # x of the head surface seen from the side
    ok, loc, *_ = body.ray_cast(Vector((sgn * 5, -0.02, z)), Vector((-sgn, 0, 0)))
    return loc.x if ok else sgn * 0.4
HZ = 1.92  # head centre height
mz = HZ - 0.13; my = front(0, mz)
blob('muzzle', MUZZLE, (0, my + 0.07, mz), (0.27, 0.2, 0.19), 32)
mf = my + 0.07 - 0.2  # muzzle front
for sg in (-1, 1):
    blob('nose', NOSE, (sg * 0.09, mf + 0.02, mz + 0.03), (0.05, 0.03, 0.038), 16)
blob('lip', LIP, (0, mf + 0.07, mz - 0.11), (0.16, 0.06, 0.05), 24)
ez = HZ + 0.04
for sg in (-1, 1):
    ex = sg * 0.155; ey = front(ex, ez)
    blob('eye', EYE, (ex, ey + 0.02, ez), (0.08, 0.05, 0.09), 20)
    blob('iris', IRIS, (ex - sg * 0.01, ey - 0.025, ez - 0.005), (0.05, 0.026, 0.058), 16)
    blob('eye_shine', EYE, (ex - sg * 0.025 + 0.02, ey - 0.048, ez + 0.025), (0.015, 0.008, 0.015), 10)
    # ears: flat, straight out to the side, pink inside
    sx = side(HZ, sg)
    blob('ear', FUR, (sx + sg * 0.1, -0.02, HZ), (0.17, 0.055, 0.085), 20, rot=(0, sg * -0.25, 0))
    blob('earin', EAR_IN, (sx + sg * 0.12, -0.065, HZ), (0.12, 0.02, 0.055), 16, rot=(0, sg * -0.25, 0))
    # horns: thick at the base, sweeping out then up, tips curling in
    hz = HZ + 0.22; hx0 = side(hz, sg) - sg * 0.06
    tube('horn', HORN, [(hx0, 0.02, hz), (hx0 + sg * 0.3, 0.02, hz + 0.04), (hx0 + sg * 0.44, 0.0, hz + 0.25), (hx0 + sg * 0.34, -0.02, hz + 0.42)], 0.09, [1.0, 0.85, 0.6, 0.15], 10)
# headband above the eyes, sized to the head
bz = HZ + 0.16  # the band doubles as the brow line
br = max(abs(front(0, bz)), abs(side(bz, 1))) + 0.015
bpy.ops.mesh.primitive_torus_add(major_radius=br, minor_radius=0.045, location=(0, -0.02, bz), rotation=(0.05, 0, 0))
band = bpy.context.active_object; band.name = 'band'; band.data.materials.append(mat('band', BAND))
for f in band.data.polygons: f.use_smooth = True
tube('band_tail', BAND, [(0.1, br * 0.95, bz), (0.2, br + 0.12, bz - 0.08), (0.26, br + 0.15, bz - 0.2)], 0.035, [1, 0.8, 0.5])
print('head', round(my, 3), round(br, 3))
# tail with a tuft
tube('tail', FUR, [(0, 0.24, 0.85), (0.05, 0.38, 0.7), (0.04, 0.42, 0.5)], 0.03)
blob('tuft', NOSE, (0.04, 0.42, 0.45), (0.05, 0.05, 0.08), 12)

# ---------- arms: upper arm (shoulder pivot) + forearm and fist (elbow pivot), big like a bodybuilder ----------
def arm(s):
    tag = 'L' if s < 0 else 'R'
    sx = s * 0.58
    up = to_mesh(meta('KaraArm' + tag, FUR, [E((sx, 0.02, 1.48), (1.15, 1.05, 1.05), 0.2, 2.2),           # delt
                                              E((sx + s * 0.04, -0.08, 1.28), (1.0, 1.2, 1.3), 0.18, 2.4),  # biceps peak
                                              E((sx + s * 0.07, 0.06, 1.27), (0.8, 0.8, 1.4), 0.15)]), 0.4)  # triceps
    fo = to_mesh(meta('KaraFore' + tag, FUR, [E((sx + s * 0.09, -0.03, 1.0), (0.95, 0.95, 1.6), 0.15, 2.2),  # forearm
                                               E((sx + s * 0.1, -0.03, 0.8), (1, 1, 1), 0.14, 2.6)]), 0.4)  # fist
    up.name = 'KaraArm' + tag; fo.name = 'KaraFore' + tag
    # pivots: shoulder and elbow
    for ob, piv in ((up, (sx, 0.02, 1.5)), (fo, (sx + s * 0.07, -0.01, 1.12))):
        sc.cursor.location = piv
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    fo.parent = up; fo.matrix_parent_inverse = up.matrix_world.inverted()
    return up
arm(-1); arm(1)

# ---------- join the static parts into one body mesh; arms stay separate ----------
bpy.ops.object.select_all(action='DESELECT')
keep = []
for ob in sc.objects:
    if ob.type == 'MESH' and not ob.name.startswith(('KaraArm', 'KaraFore')): ob.select_set(True); keep.append(ob)
bpy.context.view_layer.objects.active = body
bpy.ops.object.join()
body = bpy.context.active_object; body.name = 'KaraBody'
sc.cursor.location = (0, 0, 0)
bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
for ob in sc.objects:
    if ob.name.startswith('KaraArm'): ob.parent = body; ob.matrix_parent_inverse = body.matrix_world.inverted()
n = sum(len(o.data.polygons) for o in sc.objects if o.type == 'MESH')
print('faces', n)

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.abspath(OUT), export_format='GLB', export_yup=True, export_apply=True)
print('exported', os.path.getsize(os.path.abspath(OUT)))

if PREVIEW:
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'MATERIAL'
    sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x, sc.render.resolution_y = 420, 520
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 3.0
    c = Vector((0, 0, 1.25))
    for name, d in [('front', (0, -1, 0.1)), ('three', (0.75, -1, 0.25)), ('side', (1, 0, 0.1))]:
        v = Vector(d).normalized(); cam.location = c + v * 10
        cam.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(PREVIEW, f'kb_{name}.png'); bpy.ops.render.render(write_still=True)
