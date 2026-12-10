# Blender (background) script: Kara the muscular carabao, full body, icon style (toy materials + navy outline).
# Muscles are metaballs, so they blend into one smooth body. Front faces -Y, z = up, feet at z = 0, ~2.4 tall.
# Run: blender -b --factory-startup --python assets-src/kara_body.py -- <out.png|out.glb> [px]
import bpy, sys, os, math
from mathutils import Vector, Euler, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(argv[0]); PX = int(argv[1]) if len(argv) > 1 else 768
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

FUR, FURHI, LEG, LEGDK, SHORTS, LIME, HORN, HOOF, WHITE, PINK = '#2E3038', '#3D404A', '#6CC63C', '#4E9E2A', '#1F7A3A', '#9BE22E', '#D8CDB2', '#26272C', '#FFFFFF', '#7A4A50'

def srgb(h):
    h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
MATS = {}
def toy(color, rough=0.5, emit=0.08):
    if color in MATS: return MATS[color]
    m = bpy.data.materials.new(color); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*srgb(color), 1); b.inputs['Roughness'].default_value = rough
    for key in ('Coat Weight', 'Clearcoat'):
        if key in b.inputs: b.inputs[key].default_value = 0.08
    if 'Emission Color' in b.inputs:
        b.inputs['Emission Color'].default_value = (*srgb(color), 1); b.inputs['Emission Strength'].default_value = emit
    MATS[color] = m; return m
OUTLINE = bpy.data.materials.new('outline'); OUTLINE.use_nodes = True
_ob = next(n for n in OUTLINE.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); _ob.inputs['Base Color'].default_value = (*srgb('#141B3A'), 1)
_ob.inputs['Roughness'].default_value = 1.0; _ob.inputs['Specular IOR Level'].default_value = 0.0  # matte: no silver halo
OUTLINE.use_backface_culling = True

def finish(o, color, thick=0.025):
    o.data.materials.append(toy(color, 0.3 if color == HORN else 0.5)); o.data.materials.append(OUTLINE)
    s = o.modifiers.new('outline', 'SOLIDIFY'); s.thickness = thick; s.offset = 1; s.use_flip_normals = True; s.material_offset = 1
    for f in o.data.polygons: f.use_smooth = True
    return o

BLOBN = [0]
def blob(color, elems, res=0.022, name='mb', raw=False):
    BLOBN[0] += 1; name = f'{name}{BLOBN[0]}'  # unique, no dot: Blender merges metaballs sharing a base name
    """One smooth metaball object -> mesh. elems: (loc, radius, (sx, sy, sz), rot_deg_xyz)."""
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = 0.35
    for loc, r, s, *rot in elems:
        e = mb.elements.new(); e.type = 'ELLIPSOID'; e.co = loc; e.radius = abs(r); e.stiffness = 1.4
        if r < 0: e.use_negative = True; e.stiffness = 1.0  # negative radius = carve a groove
        e.size_x, e.size_y, e.size_z = s
        if rot: e.rotation = Euler([math.radians(a) for a in rot[0]]).to_quaternion()
    o = bpy.data.objects.new(name, mb); sc.collection.objects.link(o)  # own name = own metaball family, so muscles stay separate plates
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.object.convert(target='MESH'); o = bpy.context.active_object
    if raw: return o
    m = o.modifiers.new('rm', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = 0.01
    m = o.modifiers.new('sm', 'SMOOTH'); m.iterations = 2; m.factor = 0.6
    bpy.ops.object.modifier_apply(modifier='rm'); bpy.ops.object.modifier_apply(modifier='sm')
    return finish(o, color)

def fuse(objs, color, voxel=0.015, smooth=10):
    """Join muscle blobs, voxel-remesh into one continuous skin, then smooth so muscles blend instead of creasing."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.active_object
    m = o.modifiers.new('rm', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    m = o.modifiers.new('sm', 'SMOOTH'); m.iterations = smooth; m.factor = 0.5
    bpy.ops.object.modifier_apply(modifier='rm'); bpy.ops.object.modifier_apply(modifier='sm')
    return finish(o, color)
def swing(objs, pivot, deg):  # rotate an arm about the shoulder around Y (A-pose)
    T = Matrix.Translation(pivot) @ Matrix.Rotation(math.radians(deg), 4, 'Y') @ Matrix.Translation(-Vector(pivot))
    for o in objs: o.data.transform(T)

def mirror(elems):  # duplicate x>0 elements onto -x
    out = []
    for loc, r, s, *rot in elems:
        out.append((loc, r, s, *rot))
        if abs(loc[0]) > 1e-4:
            rr = [(a, -b, -c) for (a, b, c) in rot] if rot else []
            out.append(((-loc[0], loc[1], loc[2]), r, s, *rr))
    return out

def sph(r, loc, color, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16)
    o = bpy.context.active_object; o.scale = scale; o.rotation_euler = [math.radians(a) for a in rot]
    return finish(o, color, 0.012)
def tube(points, radii, color):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(points) - 1)
    for p, c, r in zip(sp.bezier_points, points, radii):
        p.co = c; p.handle_left_type = p.handle_right_type = 'AUTO'; p.radius = r
    cu.bevel_depth = 1; cu.bevel_resolution = 6; cu.use_fill_caps = True; cu.resolution_u = 16
    o = bpy.data.objects.new('t', cu); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.convert(target='MESH')
    return finish(bpy.context.active_object, color)
def torus(R, r, loc, color, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, major_segments=48, minor_segments=12)
    o = bpy.context.active_object; o.scale = scale; o.rotation_euler = [math.radians(a) for a in rot]
    return finish(o, color, 0.012)

# Proportions measured from the owner's turnaround sheet (front view), scaled so horn tips sit at ~2.6.
# --- fur: torso, arms, neck, head (one blended skin) ---
# Core skin (fur) + separate muscle "plates" on top: each plate is its own blob, so its outline reads as a crease.
skin = [blob(FUR, mirror([
    ((0, 0.02, 1.55), 0.42, (1.1, 0.8, 0.85)),          # rib cage
    ((0, 0.0, 1.25), 0.3, (1.0, 0.8, 0.8)),             # waist
    ((0.18, 0.04, 1.9), 0.2, (1.4, 0.9, 0.7), (0, 30, 0)),  # trap
    ((0, 0.0, 1.93), 0.17, (1, 1, 1)),                  # neck
    ((0.33, 0.05, 1.55), 0.23, (0.75, 1.0, 1.4), (0, 20, 0)),  # lat
    ((0.15, 0.18, 1.65), 0.2, (1.2, 0.5, 1.0)),         # upper back
    ((0.08, 0.17, 1.3), 0.12, (0.8, 0.5, 1.6)),         # lower back
    ((0, 0.27, 1.5), -0.035, (0.8, 1, 8)),              # spine groove
    ((0.3, 0.27, 1.62), -0.03, (3, 1, 0.8), (0, 30, 0)),   # trap / lat edge
    ((0.42, 0.0, 1.78), 0.16, (1.4, 1, 1)),             # shoulder joint
    ((0, -0.02, 2.13), 0.22, (1, 1, 1)),                # skull
    ((0, -0.17, 1.98), 0.15, (1.05, 0.9, 0.85)),        # muzzle base
    ((0, -0.08, 1.92), 0.12, (1, 1, 1.5)),              # throat
]), name='core', raw=True)]
for x in (-1, 1):
    skin.append(blob(FUR, [((x * 0.17, -0.2, 1.58), 0.19, (1.15, 0.45, 0.7), (0, x * -10, 0))], name='pec', raw=True))
    skin.append(blob(FUR, [((x * 0.24, -0.15, 1.32), 0.1, (0.7, 0.5, 1.4), (0, x * 15, 0))], name='oblique', raw=True))
    for z in (1.44, 1.35, 1.26): skin.append(blob(FUR, [((x * 0.075, -0.2, z), 0.08, (1, 0.45, 0.7))], name='ab', raw=True))
    arm = [blob(FUR, [((x * 0.6, 0.0, 1.76), 0.19, (1, 1, 1.05)), ((x * 0.65, 0.0, 1.5), 0.13, (1, 1, 2.4)), ((x * 0.67, 0.0, 1.13), 0.12, (1, 1, 2.2))], name='armcore', raw=True),
           blob(FUR, [((x * 0.645, -0.09, 1.5), 0.13, (0.9, 0.8, 1.6))], name='biceps', raw=True),
           blob(FUR, [((x * 0.68, 0.08, 1.5), 0.13, (0.9, 0.8, 1.7))], name='triceps', raw=True),
           blob(FUR, [((x * 0.67, -0.04, 1.2), 0.16, (1, 0.9, 1.4)), ((x * 0.67, -0.02, 1.0), 0.11, (1, 1, 1))], name='forearm', raw=True),
           blob(FUR, [((x * 0.67, -0.04, 0.86), 0.14, (1.05, 1, 1)), ((x * 0.62, -0.15, 0.82), 0.055, (1, 1, 1)), ((x * 0.67, -0.16, 0.82), 0.055, (1, 1, 1)),
                      ((x * 0.72, -0.15, 0.82), 0.055, (1, 1, 1)), ((x * 0.6, -0.13, 0.92), 0.055, (1, 1, 1.4))], name='fist', raw=True)]
    swing(arm, (x * 0.45, 0, 1.78), -x * 20); skin += arm
fuse(skin, FUR)
sph(0.13, (0, -0.27, 1.95), FURHI, (1.3, 0.8, 0.7))   # muzzle
for x in (-1, 1):
    sph(0.03, (x * 0.055, -0.37, 1.96), HOOF, (1.2, 0.6, 1))           # nostril
    sph(0.08, (x * 0.25, -0.02, 2.1), FUR, (1.5, 0.5, 0.7), (0, x * 30, 0))   # ear
    sph(0.055, (x * 0.255, -0.05, 2.1), PINK, (1.3, 0.3, 0.55), (0, x * 30, 0))
    sph(0.035, (x * 0.09, -0.2, 2.12), WHITE, (1.1, 0.6, 0.6))
    sph(0.021, (x * 0.085, -0.225, 2.115), HOOF, (1, 0.5, 0.8))
    sph(0.06, (x * 0.09, -0.215, 2.145), FUR, (1.35, 0.45, 0.4), (0, x * -22, 0))   # heavy angry brow
    tube([(x * 0.16, -0.02, 2.22), (x * 0.38, 0.0, 2.24), (x * 0.55, 0.02, 2.35), (x * 0.48, 0.04, 2.58)], [0.1, 0.08, 0.05, 0.01], HORN)
torus(0.21, 0.035, (0, -0.02, 2.2), LIME, (1.02, 1.0, 1.5))        # headband
sph(0.05, (0, 0.2, 2.2), LIME, (1.3, 0.7, 1))                       # knot
for x in (-1, 1): tube([(x * 0.02, 0.21, 2.19), (x * 0.08, 0.25, 2.07), (x * 0.11, 0.27, 1.96)], [0.035, 0.03, 0.024], LIME)
# --- shorts + belt ---
blob(SHORTS, mirror([((0, 0.0, 1.07), 0.32, (1.05, 0.75, 0.5)), ((0.17, -0.02, 0.96), 0.2, (1, 1, 0.7))]))
torus(0.3, 0.04, (0, 0.0, 1.22), LIME, (1.05, 0.75, 1.9))
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.25, 1.22)); bpy.context.active_object.scale = (0.2, 0.03, 0.12); finish(bpy.context.active_object, LEGDK, 0.012)  # buckle
# --- legs ---
legs = [blob(LEG, mirror([
    ((0.21, 0.0, 0.78), 0.2, (1, 1, 1.7)),              # thigh core
    ((0.21, 0.0, 0.55), 0.14, (1, 1, 1.6)),             # knee
    ((0.22, -0.01, 0.28), 0.13, (1, 1, 2.3)),           # shin
    ((0.22, 0.0, 0.12), 0.12, (1, 1, 1.2)),             # ankle
]), name='legcore', raw=True)]
for x in (-1, 1):
    legs.append(blob(LEG, [((x * 0.2, -0.09, 0.8), 0.17, (1, 0.7, 1.6))], name='quad', raw=True))
    legs.append(blob(LEG, [((x * 0.3, -0.05, 0.74), 0.11, (0.8, 0.8, 1.5))], name='sweep', raw=True))
    legs.append(blob(LEG, [((x * 0.12, -0.11, 0.64), 0.09, (0.9, 0.8, 1.1))], name='teardrop', raw=True))
    legs.append(blob(LEG, [((x * 0.21, 0.1, 0.76), 0.14, (1, 0.8, 1.5))], name='ham', raw=True))
    legs.append(blob(LEG, [((x * 0.22, 0.09, 0.35), 0.13, (1, 0.8, 1.6))], name='calf', raw=True))
fuse(legs, LEG)
for x in (-1, 1):
    sph(0.12, (x * 0.21, -0.12, 0.55), LEGDK, (1, 0.55, 1))              # knee pad
    sph(0.1, (x * 0.22, -0.1, 0.28), LEGDK, (1, 0.5, 1.6))               # shin guard
    torus(0.13, 0.03, (x * 0.22, 0.0, 0.45), LEGDK, (1, 1, 1.3))         # cuff under knee
    torus(0.12, 0.03, (x * 0.22, 0.0, 0.1), LEGDK, (1, 1, 1.3))          # ankle cuff
    for d in (-1, 1): sph(0.12, (x * 0.22 + d * 0.055, -0.05, 0.06), HOOF, (0.5, 1.3, 0.6))   # cloven hoof

# --- lights, camera, render ---
def light(loc, energy, color=(1, 1, 1)):
    L = bpy.data.lights.new('l', 'AREA'); L.energy = energy; L.color = color; L.size = 3; L.use_shadow = False
    o = bpy.data.objects.new('l', L); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.2)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light((-3, -5, 4), 900); light((4, -3, 1), 260, (0.85, 0.9, 1)); light((2, 4, 4), 420, (0.9, 0.95, 1))
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 0.55

if OUT.endswith('.glb'):
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB'); print('wrote', OUT); sys.exit()

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 3.4
engines = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
    if e in engines:
        try: sc.render.engine = e; break
        except TypeError: pass
try: sc.eevee.taa_render_samples = 64
except Exception: pass
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = PX
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
try: sc.view_settings.view_transform = 'Standard'
except TypeError: pass
os.makedirs(os.path.dirname(OUT), exist_ok=True)
for tag, loc in (('', (-2.2, -6, 1.9)), ('_side', (-6.4, -0.3, 1.9)), ('_back', (0.6, 6.4, 1.9))):
    cam.location = loc; cam.rotation_euler = (Vector((0, 0, 1.38)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = OUT.replace('.png', tag + '.png'); bpy.ops.render.render(write_still=True); print('wrote', sc.render.filepath)
