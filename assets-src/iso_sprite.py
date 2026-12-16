# Blender (background): render one gym piece as a 2D isometric sprite (docs 04 art direction).
# True isometric camera, 3-step toon shading, thick navy outline, transparent PNG.
# Run: blender -b --factory-startup --python assets-src/iso_sprite.py -- <model.fbx[@x@y@rotZ];...> <out.png> [cells] [frame_hex] [room]
# Colours (owner, 2026-12-10): dark gym, green LED strips, lime-green machines, dark plates mixed with violet/yellow/red.
import bpy, sys, math, os
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[0], os.path.abspath(argv[1]); CELLS = float(argv[2]) if len(argv) > 2 else 2
FRAME = argv[3] if len(argv) > 3 and argv[3] != '-' else '#B8EB00'; LED = '#C8FF00'; ROOM = len(argv) > 4 and argv[4] == 'room'
# Unity mode (2026-12-11): 'anchor <ortho> <px>' centres the camera on the world origin (footprint centre on the floor) at a fixed
# ortho scale, so every sprite shares one pixels-per-unit and its pivot is the image centre (Town.cs lines them up on the grid).
ANCHOR = 'anchor' in argv; AO = float(argv[argv.index('anchor') + 1]) if ANCHOR else 0; APX = int(argv[argv.index('anchor') + 2]) if ANCHOR else 0
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
for item in [i for i in SRC.split(';') if i]:  # several models make a scene: path@x@y@rotZ
    path, *pos = item.split('@'); before = set(sc.objects)
    bpy.ops.import_scene.fbx(filepath=os.path.abspath(path))
    for o in set(sc.objects) - before:
        if o.parent is None and pos:
            o.location.x += float(pos[0]); o.location.y += float(pos[1])
            if len(pos) > 2: o.rotation_euler.z += math.radians(float(pos[2]))
bpy.context.view_layer.update()
meshes = [o for o in sc.objects if o.type == 'MESH']

NAVY = (0.025, 0.022, 0.03, 1)
def srgb(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)
# per-part colours (object name prefix -> hex), first match wins
PALETTE = [('jhook', '#2A2D33'), ('plate2', FRAME), ('plate', '#24262B'), ('tree_plate', None), ('collar', '#C9CED6'),
           ('frame', FRAME), ('gplate', FRAME), ('vplate', '#7B4DDB'), ('yplate', '#F2C230'), ('rplate', '#D9433B'), ('dplate', '#24262B'),
           ('bell', '#24262B'), ('pad', '#2C2F36'), ('glass', '#7F95A8'),
           ('upright', FRAME), ('top_', FRAME), ('mat', '#1E2024'), ('hole', '#1E2024')]
def toon_hex(h): return toon(None, srgb(h), 'c' + h)
def toon(src, base=None, name=None):  # base colour x 3 flat light steps (light from the top-left, painted look)
    if base is not None: pass
    elif src and src.node_tree:
        b = next((n for n in src.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        base = tuple(b.inputs['Base Color'].default_value) if b else tuple(src.diffuse_color)
    else: base = tuple(src.diffuse_color) if src else (0.5, 0.5, 0.5, 1)
    m = bpy.data.materials.new(name or ((src.name if src else 'm') + '_toon')); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    d = t.nodes.new('ShaderNodeBsdfDiffuse'); s2r = t.nodes.new('ShaderNodeShaderToRGB')
    ramp = t.nodes.new('ShaderNodeValToRGB'); r = ramp.color_ramp; r.interpolation = 'CONSTANT'
    r.elements[0].position = 0.0; r.elements[0].color = (0.55, 0.55, 0.62, 1)
    r.elements[1].position = 0.18; r.elements[1].color = (0.8, 0.8, 0.84, 1)
    e = r.elements.new(0.5); e.color = (1, 1, 1, 1)
    mix = t.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1
    mix.inputs[6].default_value = base
    em = t.nodes.new('ShaderNodeEmission'); out = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(d.outputs[0], s2r.inputs[0]); t.links.new(s2r.outputs[0], ramp.inputs[0])
    t.links.new(ramp.outputs[0], mix.inputs[7]); t.links.new(mix.outputs[2], em.inputs[0]); t.links.new(em.outputs[0], out.inputs[0])
    return m
cache = {}
ROOMOBJ = []
if ROOM:  # oak plank floor + warm white walls, for previews only
    def slab(name, size, loc, h):
        bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.active_object; o.name = name
        o.scale = [v / 2 for v in size]; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(toon_hex(h)); o['hex'] = h
        ROOMOBJ.append(o); return o
    N = int(CELLS) if CELLS >= 4 else 4
    for i in range(N):  # dark rubber floor tiles, checker of two near-blacks
        for j in range(N): slab('tile', (0.98, 0.98, 0.06), (-N / 2 + i + 0.5, -N / 2 + j + 0.5, -0.03), '#2E3137' if (i + j) % 2 else '#33363C')
    slab('wall_l', (0.12, N, 2.6), (-N / 2 - 0.06, 0, 1.27), '#23262B'); slab('wall_r', (N, 0.12, 2.6), (0, N / 2 + 0.06, 1.27), '#2A2D33')
    for z in (0.12, 2.35):  # green LED strips (glow, no outline)
        for o in (slab('led', (0.03, N, 0.05), (-N / 2 + 0.005, 0, z), LED), slab('led', (N, 0.03, 0.05), (0, N / 2 - 0.005, z), LED)): o['glow'] = 1
TREE = {}
line = bpy.data.materials.new('outline'); line.use_nodes = True; lt = line.node_tree; lt.nodes.clear()
le = lt.nodes.new('ShaderNodeEmission'); le.inputs[0].default_value = NAVY; lo = lt.nodes.new('ShaderNodeOutputMaterial'); lt.links.new(le.outputs[0], lo.inputs[0])
line.use_backface_culling = True
for o in meshes + ROOMOBJ:
    if o.get('glow'):
        g = bpy.data.materials.new('glow'); g.use_nodes = True; gt = g.node_tree; gt.nodes.clear()
        ge = gt.nodes.new('ShaderNodeEmission'); ge.inputs[0].default_value = srgb(o['hex']); ge.inputs[1].default_value = 1.3
        go = gt.nodes.new('ShaderNodeOutputMaterial'); gt.links.new(ge.outputs[0], go.inputs[0]); o.data.materials[0] = g; continue
    pick = o.get('hex') or next((h for k, h in PALETTE if o.name.startswith(k)), 'keep')
    if o.name.startswith('tree_plate'): pick = ['#F2C230', '#D9433B'][len(TREE) % 2]; TREE[o.name] = 1
    if pick not in ('keep', None):
        if pick not in cache: cache[pick] = toon_hex(pick)
        for slot in o.material_slots: slot.material = cache[pick]
        o.data.materials.append(line); sol = o.modifiers.new('outline', 'SOLIDIFY'); sol.thickness = -0.022; sol.use_flip_normals = True
        sol.material_offset = len(o.material_slots) - 1; sol.use_rim = False; continue
    for i, slot in enumerate(o.material_slots):
        k = slot.material.name if slot.material else None
        if k not in cache: cache[k] = toon(slot.material)
        slot.material = cache[k]
    o.data.materials.append(line)  # inverted hull outline
    sol = o.modifiers.new('outline', 'SOLIDIFY'); sol.thickness = -0.022; sol.use_flip_normals = True
    sol.material_offset = len(o.material_slots) - 1; sol.use_rim = False

# frame: true isometric (35.264 deg down, 45 deg around)
lo_, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
for o in meshes:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c); lo_ = Vector(map(min, lo_, w)); hi = Vector(map(max, hi, w))
mid = (lo_ + hi) / 2 if meshes else Vector((0, 0, 0))
if ROOM: mid = Vector((0, 0, 1.1))
if ANCHOR: mid = Vector((0, 0, 0))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = AO if ANCHOR else N * 1.75 if ROOM else CELLS * 2.4
cam.rotation_euler = (math.radians(54.736), 0, math.radians(45))
cam.location = mid + cam.rotation_euler.to_matrix() @ Vector((0, 0, 20))
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.rotation_euler = (math.radians(50), 0, math.radians(-20)); sun.data.energy = 3

for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except TypeError: pass
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = APX if ANCHOR else 1600 if ROOM else 768
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
# trim to the sprite (keep a small margin) so every sprite sits on its footprint
img = bpy.data.images.load(OUT); W, H = img.size; px = list(img.pixels)
rows = [y for y in range(H) if any(px[(y * W + x) * 4 + 3] > 0.01 for x in range(0, W, 2))]
cols = [x for x in range(W) if any(px[(y * W + x) * 4 + 3] > 0.01 for y in range(0, H, 2))]
print('BBOX', min(cols), min(rows), max(cols), max(rows), 'of', W, H)
print('WROTE', OUT)
