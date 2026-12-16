# Blender (background): render one model as a glossy-clay isometric icon (owner, 2026-12-10/11).
# One finish for every part (soft-glossy clay), bevelled edges, one light direction with a single soft highlight,
# lime rim on the dark side, dark outline of fixed pixel width, soft contact shadow on a transparent PNG.
# Optical sizing: the camera frames each icon so its silhouette fills the same share of the frame.
# Run: blender -b --factory-startup --python assets-src/iso_clay.py -- <model.fbx> <out.png> [size_px] [samples]
import bpy, bmesh, sys, math, os
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
SIZE = int(argv[2]) if len(argv) > 2 else 1024; SAMPLES = int(argv[3]) if len(argv) > 3 else 256
FILL = 0.30        # silhouette area / frame area, same for every icon
OUTLINE_PX = 8     # outline width in render pixels, same for every icon
RIM = 1.6          # lime rim strength (shader, edges on the shadow side only)
FRAME = '#B8EB00'
# Colour system (icon_models.py): dark base + lime on every icon, one natural accent per object.
# Accents share one OKLCH lightness (0.74) and chroma (0.148) so they read as one family; *2 = same hue, L 0.64; light = L 0.84.
PALETTE = [('body', '#B794FB'), ('acc', '#C8FF00'), ('dark', '#1E1F25'), ('light', '#C9CED8'), ('white', '#F2F3F5'),
           ('gold2', '#B18500'), ('gold', '#D2A412'), ('fire', 'FIRE'), ('red', '#FA827A'), ('org', '#FFAF66'), ('yel', '#F3C446'),
           ('sky', '#3CB5FE'),
           ('jhook', '#2A2D33'), ('plate2', FRAME), ('plate', '#2E3138'), ('collar', '#C9CED6'), ('frame', FRAME), ('gplate', FRAME),
           ('vplate', '#7B4DDB'), ('yplate', '#F2C230'), ('rplate', '#D9433B'), ('dplate', '#2E3138'), ('bell', '#2E3138'),
           ('pad', '#2C2F36'), ('glass', '#7F95A8'), ('mat', '#1E2024')]
FIRE = ('#F18F44', '#D7635D')  # orange base -> red tip, same family
def srgb(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
bpy.ops.import_scene.fbx(filepath=SRC)
meshes = [o for o in sc.objects if o.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in meshes: o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)  # bevel width in real units

cache = {}
def clay(h):  # the one finish: soft-glossy clay
    if h in cache: return cache[h]
    m = bpy.data.materials.new('clay' + h); m.use_nodes = True; nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    if h == 'FIRE':
        tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].color = srgb(FIRE[0]); ramp.color_ramp.elements[1].color = srgb(FIRE[1])
        ramp.color_ramp.elements[0].position = 0.15; ramp.color_ramp.elements[1].position = 0.8
        nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = srgb(h)
    b.inputs['Roughness'].default_value = 0.5; b.inputs['Specular IOR Level'].default_value = 0.3
    b.inputs['Coat Weight'].default_value = 0.3; b.inputs['Coat Roughness'].default_value = 0.32  # soft sheen, no hot spots
    b.inputs['Subsurface Weight'].default_value = 0.05; b.inputs['Subsurface Scale'].default_value = 0.02
    # lime rim: edge-only glow (facing^8) on the shadow side (normals toward camera-right), added on top of the clay
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.3
    pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 8
    g = nt.nodes.new('ShaderNodeNewGeometry'); dt = nt.nodes.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'
    dt.inputs[1].default_value = (0.707, 0.707, 0.0)
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; mx.inputs[1].default_value = 0
    mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu2 = nt.nodes.new('ShaderNodeMath'); mu2.operation = 'MULTIPLY'
    mu2.inputs[1].default_value = RIM
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = srgb('#C8FF00')
    ad = nt.nodes.new('ShaderNodeAddShader'); out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    L = nt.links.new
    L(lw.outputs['Facing'], pw.inputs[0]); L(g.outputs['Normal'], dt.inputs[0]); L(dt.outputs['Value'], mx.inputs[0])
    L(pw.outputs[0], mu.inputs[0]); L(mx.outputs[0], mu.inputs[1]); L(mu.outputs[0], mu2.inputs[0]); L(mu2.outputs[0], em.inputs['Strength'])
    L(b.outputs[0], ad.inputs[0]); L(em.outputs[0], ad.inputs[1]); L(ad.outputs[0], out.inputs['Surface'])
    cache[h] = m; return m
for o in meshes:
    h = next((c for k, c in PALETTE if o.name.startswith(k)), '#8A8F98')
    o.data.materials.clear(); o.data.materials.append(clay(h))
    bv = o.modifiers.new('bevel', 'BEVEL'); bv.width = 0.02; bv.segments = 3; bv.limit_method = 'ANGLE'
    bv.angle_limit = math.radians(30)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='bevel')
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))

lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
for o in meshes:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c); lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
mid, span = (lo + hi) / 2, max(hi - lo)

# camera: true isometric, framed on the silhouette (convex hull of the projected vertices) for optical sizing
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.rotation_euler = (math.radians(54.736), 0, math.radians(45))
Rc = cam.rotation_euler.to_matrix(); X, Y, Z = Rc.col[0], Rc.col[1], Rc.col[2]
pts = sorted({(round((o.matrix_world @ v.co).dot(X), 5), round((o.matrix_world @ v.co).dot(Y), 5)) for o in meshes for v in o.data.vertices})
def half(ps):
    h = []
    for p in ps:
        while len(h) > 1 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0: h.pop()
        h.append(p)
    return h[:-1]
hull = half(pts) + half(pts[::-1])
A = cx = cy = 0
for (x0, y0), (x1, y1) in zip(hull, hull[1:] + hull[:1]):
    k = x0 * y1 - x1 * y0; A += k; cx += (x0 + x1) * k; cy += (y0 + y1) * k
A /= 2; cx /= 6 * A; cy /= 6 * A
reach = 2 * max(max(abs(x - cx), abs(y - cy)) for x, y in hull)  # long shapes must still fit the frame
cam.data.ortho_scale = max(math.sqrt(abs(A) / FILL), reach / 0.8)
cam.location = cx * X + cy * Y + mid.dot(Z) * Z + 20 * span * Z
print('HULL', round(abs(A), 4), 'ORTHO', round(cam.data.ortho_scale, 3))

# dark outline per part: inverted hull as a camera-only copy pushed out along the normals, fixed pixel width.
# Cycles has no backface culling, so the hull shows only its far side (faces toward the camera) and is clear elsewhere.
ink = bpy.data.materials.new('ink'); ink.use_nodes = True; nt = ink.node_tree; nt.nodes.clear()
geo = nt.nodes.new('ShaderNodeNewGeometry'); mixs = nt.nodes.new('ShaderNodeMixShader')
em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (0.008, 0.008, 0.012, 1)
tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mo = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(geo.outputs['Backfacing'], mixs.inputs[0]); nt.links.new(em.outputs[0], mixs.inputs[1])
nt.links.new(tr.outputs[0], mixs.inputs[2]); nt.links.new(mixs.outputs[0], mo.inputs[0])
T = OUTLINE_PX * cam.data.ortho_scale / SIZE
for o in meshes:
    bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    for v in bm.verts: v.co += v.normal * T
    bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new(o.name + '_ink'); bm.to_mesh(me); bm.free()
    me.materials.append(ink); h = bpy.data.objects.new(o.name + '_ink', me); h.matrix_world = o.matrix_world
    sc.collection.objects.link(h)
    for k in ('visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'): setattr(h, k, False)

# soft contact shadow: shadow-catcher floor just under the model
bpy.ops.mesh.primitive_plane_add(size=span * 6, location=(mid.x, mid.y, lo.z - 0.001)); bpy.context.active_object.is_shadow_catcher = True

def area(name, energy, size, loc, color=(1, 1, 1)):
    l = bpy.data.objects.new(name, bpy.data.lights.new(name, 'AREA')); sc.collection.objects.link(l)
    l.data.energy, l.data.size, l.data.color = energy, size, color; l.location = mid + Vector(loc)
    l.rotation_euler = (Vector(mid) - l.location).to_track_quat('-Z', 'Y').to_euler(); return l
# one light direction for the whole set: big soft key front-left above gives the single soft highlight
area('key', 160 * span * span, span * 4, (-1.5 * span, -2.2 * span, 3 * span))
area('fill', 55 * span * span, span * 4, (2.5 * span, -1.0 * span, 1.2 * span), (0.92, 0.95, 1)).data.specular_factor = 0  # no 2nd highlight

w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (0.05, 0.055, 0.065, 1); bg.inputs[1].default_value = 0.6

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.005
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = SIZE
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
print('WROTE', OUT)
