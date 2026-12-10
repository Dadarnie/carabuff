# Blender (background): Kara v10, an editable rebuild of the Hunyuan3D sheet model.
#   - body re-meshed into clean even quads-ish topology (voxel remesh + decimate), no texture: flat sheet colours per region
#   - horns, headband and eyes are separate objects, so each can be moved/reshaped on its own
# Run: blender -b --factory-startup --python assets-src/kara_build.py -- <in.glb> <out.blend|out.glb|out.png>
import bpy, bmesh, sys, math, colorsys, numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree

a = sys.argv[sys.argv.index('--') + 1:]; IN, OUT = a[0], a[1]
VOXEL, TRIS = 0.008, 40000          # remesh detail (m) and final triangle budget for the phone
EYES = ((-0.105, 0.63), (0.095, 0.625))   # (x, z) of each eye on the face; re-measure if the source mesh changes
BAND_Z = 0.665                       # headband height
PAL = {'fur': '#454852', 'horn': '#D3C9B1', 'hoof': '#24252B', 'lime': '#93D23A', 'shorts': '#1F7A3A',
       'legs': '#6BB83E', 'ear': '#8E5A5E'}

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def srgb(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
def mat(name, rough=0.55):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*srgb(PAL.get(name, '#FFFFFF')), 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = 0
    return m
M = {k: mat(k, 0.35 if k == 'horn' else 0.55) for k in PAL}

# --- 1. read the generated model and label every face from its painted texture + position ---
bpy.ops.import_scene.gltf(filepath=IN)
src = next(o for o in sc.objects if o.type == 'MESH'); src.data.transform(src.matrix_world); src.matrix_world.identity()
b = next(n for n in src.data.materials[0].node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
img = b.inputs['Base Color'].links[0].from_node.image; W, H = img.size
px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)
uv = src.data.uv_layers.active.data
def label(f):
    c = f.center
    u = sum((uv[i].uv for i in f.loop_indices), Vector((0, 0))) / len(f.loop_indices)
    r, g, bl, _ = px[min(H - 1, int(u.y * H)), min(W - 1, int(u.x * W))]
    h, s, v = colorsys.rgb_to_hsv(r ** (1 / 2.2), g ** (1 / 2.2), bl ** (1 / 2.2))
    green = 0.15 < h < 0.45 and s > 0.25
    if abs(c.x) < 0.32 and c.z < -0.02:   # lower body by shape (its paint is blotchy): belt, briefs cut up the thigh, legs, hooves
        if c.z < -0.88: return 'hoof'
        if c.z > -0.1: return 'lime'
        if c.z > -0.33 + 0.5 * abs(c.x): return 'shorts'
        return 'legs'
    if c.z > 0.6 and (abs(c.x) > 0.2 or c.z > 0.76 or (v > 0.5 and abs(c.x) > 0.12)) and not green: return 'horn'
    if (h < 0.05 or h > 0.9) and s > 0.35 and c.z > 0.5: return 'ear'
    return 'fur'
tree = KDTree(len(src.data.polygons)); labels = []
for i, f in enumerate(src.data.polygons): tree.insert(f.center, i); labels.append(label(f))
tree.balance()

# --- 2. clean body: voxel remesh (watertight, even), smooth, decimate to the phone budget ---
body = src.copy(); body.data = src.data.copy(); sc.collection.objects.link(body); body.name = 'Kara_body'
body.data.materials.clear(); body.data.uv_layers.remove(body.data.uv_layers.active)
for m_ in ('VOXEL',):
    r = body.modifiers.new('remesh', 'REMESH'); r.mode = m_; r.voxel_size = VOXEL
sm = body.modifiers.new('smooth', 'SMOOTH'); sm.iterations = 4; sm.factor = 0.5
bpy.context.view_layer.objects.active = body
for md in list(body.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
d = body.modifiers.new('dec', 'DECIMATE'); d.ratio = min(1, TRIS / max(1, len(body.data.polygons))); bpy.ops.object.modifier_apply(modifier='dec')
# colour each new face from the nearest labelled source face, then clean stray single faces by majority of neighbours
names = list(PAL); [body.data.materials.append(M[k]) for k in names]
lab = np.array([names.index(labels[tree.find(f.center)[1]]) for f in body.data.polygons])
bm = bmesh.new(); bm.from_mesh(body.data); bm.faces.ensure_lookup_table()
for _ in range(4):
    new = lab.copy()
    for f in bm.faces:
        nb = [lab[g.index] for e in f.edges for g in e.link_faces if g is not f]
        if nb: vals, cnts = np.unique(nb, return_counts=True); new[f.index] = vals[cnts.argmax()] if cnts.max() >= 2 else lab[f.index]
    lab = new
bm.free()
for f, k in zip(body.data.polygons, lab): f.material_index = int(k); f.use_smooth = True
bpy.data.objects.remove(src)

# --- 3. separate parts: horns become their own object (rigid; easy to reshape or swap) ---
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT')
body.active_material_index = names.index('horn'); bpy.ops.object.material_slot_select(); bpy.ops.mesh.separate(type='SELECTED')
bpy.ops.object.mode_set(mode='OBJECT')
for o in sc.objects:
    if o.type == 'MESH' and o is not body: o.name = 'Kara_horns'; o.data.materials.clear(); o.data.materials.append(M['horn'])

def done(o, m):
    o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth = True
    return o
# headband: torus fitted to the head slice
ring = [v.co for v in body.data.vertices if abs(v.co.z - BAND_Z) < 0.012 and abs(v.co.x) < 0.16]
x0, x1 = min(p.x for p in ring), max(p.x for p in ring); y0, y1 = min(p.y for p in ring), max(p.y for p in ring)
bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.035, location=((x0 + x1) / 2, (y0 + y1) / 2, BAND_Z), major_segments=64, minor_segments=12)
band = done(bpy.context.active_object, M['lime']); band.name = 'Kara_headband'; band.scale = ((x1 - x0) / 2, (y1 - y0) / 2, 0.7)
# eyes: white, brown iris, pupil, catch-light; one object per eye so they can blink / look around later
EM = {k: mat(k, 0.25) for k in ('white', 'iris', 'pupil', 'glint')}
for k, c in (('white', '#F4F1EA'), ('iris', '#6B3A1E'), ('pupil', '#121214'), ('glint', '#FFFFFF')):
    next(n for n in EM[k].node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (*srgb(c), 1)
for side, (ex, ez) in zip('RL', EYES):
    hit, loc, _, _ = body.ray_cast(Vector((ex, -2, ez)), Vector((0, 1, 0)))
    if not hit: continue
    p = loc + Vector((0, 0.012, 0)); parts = []
    for r, off, s_, k in ((0.04, (0, 0, 0), (1, 0.55, 0.9), 'white'), (0.026, (0, -0.018, -0.002), (1, 0.3, 1.05), 'iris'),
                          (0.013, (0, -0.024, -0.002), (1, 0.3, 1.1), 'pupil'), (0.006, (-0.008, -0.03, 0.01), (1, 0.4, 1), 'glint')):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p + Vector(off), segments=32, ring_count=16)
        e = bpy.context.active_object; e.scale = s_; done(e, EM[k]); parts.append(e)
    bpy.ops.object.select_all(action='DESELECT')
    for e in parts: e.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); parts[0].name = 'Kara_eye_' + side
print('tris', sum(len(o.data.polygons) for o in sc.objects if o.type == 'MESH'), [o.name for o in sc.objects])

# --- 4. output ---
L = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); L.data.energy = 2.5; L.data.angle = math.radians(25); sc.collection.objects.link(L); L.rotation_euler = (0.9, 0.2, -0.6)
L2 = bpy.data.objects.new('back', bpy.data.lights.new('back', 'SUN')); L2.data.energy = 2; sc.collection.objects.link(L2); L2.rotation_euler = (-0.9, 0, 0.4)
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 1.6
if OUT.endswith('.blend'): bpy.ops.wm.save_as_mainfile(filepath=OUT); sys.exit()
if OUT.endswith('.glb'): bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB'); sys.exit()
for o in sc.objects:
    if o.type == 'MESH' and o.name in ('Kara_body', 'Kara_horns'): o.modifiers.new('sub', 'SUBSURF').levels = 1   # renders only
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
try: sc.render.engine = 'BLENDER_EEVEE_NEXT'
except TypeError: sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x = sc.render.resolution_y = 640; sc.render.film_transparent = True
for tag, dv, ctr, k in (('', (0, -1, 0), (0, 0, 0), 2.2), ('_side', (-1, 0, 0), (0, 0, 0), 2.2), ('_back', (0, 1, 0), (0, 0, 0), 2.2), ('_head', (0, -1, 0), (0, 0, 0.62), 0.7)):
    c = Vector(ctr); cam.data.ortho_scale = k; cam.location = c + Vector(dv) * 8
    cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = OUT.replace('.png', tag + '.png'); bpy.ops.render.render(write_still=True)
