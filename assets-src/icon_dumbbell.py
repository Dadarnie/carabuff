# Blender (background) script: a mobile-game style 3D icon, rendered to a transparent PNG.
# Chunky dumbbell: steel handle, volt plates, glossy toy materials, thick black outline (inverted hull), 3/4 tilt.
# Run: blender -b --factory-startup --python assets-src/icon_dumbbell.py -- public/icons3d/dumbbell.png 512 iron  (owner's pick: iron)
import bpy, sys, os, math
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else 'public/icons3d/dumbbell.png')
PX = int(argv[1]) if len(argv) > 1 else 512
# Colourways in the Iron & Volt theme: plate, inner plate, rim accent, collar. Volt is an accent, not the whole icon.
PALETTES = {
  'iron': ('#2F5FD8', '#4C82F0', '#C8FF00', '#FF7A1A'),  # glossy blue (owner's mockup)
  'fire': ('#FF6A1A', '#D8480A', '#FFD166', '#2E333C'),
  'electric': ('#2F7BFF', '#1C56C8', '#C8FF00', '#2E333C'),
  'volt': ('#C8FF00', '#9BD400', '#FFFFFF', '#3A4049'),
}
PAL = PALETTES[argv[2] if len(argv) > 2 else 'iron']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def srgb(h):
    h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))

def toy(name, color, rough=0.38, metal=0.0, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*srgb(color), 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    for key in ('Coat Weight', 'Clearcoat'):
        if key in b.inputs: b.inputs[key].default_value = 0.35
    if emit and 'Emission Color' in b.inputs:
        b.inputs['Emission Color'].default_value = (*srgb(color), 1); b.inputs['Emission Strength'].default_value = emit * 0.45
    return m

OUTLINE = bpy.data.materials.new('outline'); OUTLINE.use_nodes = True
ob = next(n for n in OUTLINE.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
ob.inputs['Base Color'].default_value = (*srgb('#141B3A'), 1); ob.inputs['Roughness'].default_value = 1
OUTLINE.use_backface_culling = True

def outlined(o, thick=0.06):
    # Inverted hull: a solidify shell with flipped normals in black, culled from the front = cartoon outline.
    o.data.materials.append(OUTLINE)
    s = o.modifiers.new('outline', 'SOLIDIFY'); s.thickness = thick; s.offset = 1; s.use_flip_normals = True
    s.material_offset = len(o.data.materials) - 1
    for f in o.data.polygons: f.use_smooth = True
    w = o.modifiers.new('bevel', 'BEVEL'); w.width = 0.04; w.segments = 4
    o.modifiers.move(1, 0)

def cyl(name, r, depth, x, mat, verts=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=(x, 0, 0), rotation=(0, math.pi / 2, 0))
    o = bpy.context.active_object; o.name = name; o.data.materials.append(mat); outlined(o); return o

steel = toy('steel', '#E8EEF4', 0.22, 0.15)
plate, plateIn, rim, dark = toy('plate', PAL[0], 0.25, 0.0, 0.15), toy('plateIn', PAL[1], 0.3, 0.0, 0.1), toy('rim', PAL[2], 0.2, 0.0, 0.6), toy('collar', PAL[3], 0.3, 0.0, 0.2)
cyl('handle', 0.16, 2.6, 0, steel)
for s in (-1, 1):
    cyl('plate_big', 0.95, 0.34, s * 0.72, plate)
    cyl('plate_mid', 0.75, 0.26, s * 1.02, plateIn)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.82, minor_radius=0.05, location=(s * (0.72 + 0.17), 0, 0), rotation=(0, math.pi / 2, 0))
    r = bpy.context.active_object; r.data.materials.append(rim)  # accent ring on the outer face
    cyl('collar', 0.26, 0.22, s * 1.26, dark)
    cyl('cap', 0.2, 0.12, s * 1.42, steel)
# grip knurl rings on the handle
for x in (-0.3, -0.1, 0.1, 0.3):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.165, minor_radius=0.02, location=(x, 0, 0), rotation=(0, math.pi / 2, 0))
    bpy.context.active_object.data.materials.append(toy('knurl', '#B8C2CC', 0.4, 0.2))

# group, tilt to a playful 3/4 angle
root = bpy.data.objects.new('icon', None); sc.collection.objects.link(root)
for o in list(sc.objects):
    if o.type == 'MESH': o.parent = root
root.rotation_euler = (math.radians(18), math.radians(-12), math.radians(28))

# camera + lights (key, fill, volt rim)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 3.9
cam.location = (0, -10, 0); cam.rotation_euler = (math.pi / 2, 0, 0)
def light(kind, loc, energy, color=(1, 1, 1), size=3):
    L = bpy.data.lights.new(kind, kind); L.energy = energy * 0.45; L.color = color; L.use_shadow = False  # no speckle
    if kind == 'AREA': L.size = size
    o = bpy.data.objects.new(kind, L); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('AREA', (-4, -6, 5), 2600)
light('AREA', (5, -4, -1), 900, (0.85, 0.9, 1))
light('AREA', (2, 5, 4), 1400, (0.85, 1, 0.4))
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs['Strength'].default_value = 0.55

# render: EEVEE if available, transparent background, a touch of bloom-free contrast
engines = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE', 'CYCLES'):
    if e in engines:
        try: sc.render.engine = e; break
        except TypeError: pass
if sc.render.engine == 'CYCLES': sc.cycles.samples = 64

# smooth, grain-free render: many AA samples, no raytraced noise
for attr, val in (('taa_render_samples', 128), ('use_raytracing', False), ('use_shadows', True)):
    try: setattr(sc.eevee, attr, val)
    except Exception: pass
if sc.render.engine == 'CYCLES': sc.cycles.samples = 256; sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = PX
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
try: sc.view_settings.view_transform = 'Standard'  # vivid toy colours, no filmic fade
except TypeError: pass
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('engine', sc.render.engine, 'wrote', OUT)
