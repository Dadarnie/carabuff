# Blender (background) script: Carabuff's 3D game icons, iron style (owner's pick): charcoal bodies, volt and
# orange accents, glossy toy materials, thick black outline (inverted hull), 3/4 tilt, transparent PNG.
# Run: blender -b --factory-startup --python assets-src/icons3d.py -- <name> <out.png> [px]
#   names: calendar, house, clipboard, stopwatch, flame, search, bell, gear, drop, coin, rings
import bpy, sys, os, math
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
NAME, OUT = argv[0], os.path.abspath(argv[1])
PX = int(argv[2]) if len(argv) > 2 else 512
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# brighter, candy-like toy colours (owner: more vibrant). Dark parts are deep slate-blue, not grey.
CHARCOAL, STEELDARK, VOLT, ORANGE, STEEL, PAPER, GLASS, CREAM = '#34406A', '#5566A0', '#C8FF00', '#FF7A1A', '#EEF3FA', '#FFFFFF', '#5BC8FF', '#FFE9C4'

def srgb(h):
    h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
MATS = {}
def toy(color, rough=0.38, metal=0.0, emit=0.25):
    if color in MATS: return MATS[color]
    m = bpy.data.materials.new(color); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*srgb(color), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for key in ('Coat Weight', 'Clearcoat'):
        if key in b.inputs: b.inputs[key].default_value = 0.35
    if emit and 'Emission Color' in b.inputs:
        b.inputs['Emission Color'].default_value = (*srgb(color), 1); b.inputs['Emission Strength'].default_value = emit * 0.45  # toned down (owner: too bright)
    MATS[color] = m
    return m
OUTLINE = bpy.data.materials.new('outline'); OUTLINE.use_nodes = True
_o = next(n for n in OUTLINE.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); _o.inputs['Base Color'].default_value = (*srgb('#141B3A'), 1)  # dark navy outline, game style; _o.inputs['Roughness'].default_value = 1
OUTLINE.use_backface_culling = True

def finish(o, color, thick=0.06, bevel=0.05, **kw):
    o.data.materials.append(toy(color, **kw)); o.data.materials.append(OUTLINE)
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'; b.harden_normals = True  # flat faces stay flat: no blotchy shading
    s = o.modifiers.new('outline', 'SOLIDIFY'); s.thickness = thick; s.offset = 1; s.use_flip_normals = True; s.material_offset = 1
    for f in o.data.polygons: f.use_smooth = True
    return o
def box(w, h, d, loc, color, rot=(0, 0, 0), **kw):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.active_object; o.scale = (w / 2, d / 2, h / 2)
    bpy.ops.object.transform_apply(scale=True); o.rotation_euler = [math.radians(a) for a in rot]; return finish(o, color, **kw)
def dumbbell(loc, rot, s=1.0, plate=ORANGE):
    # small prop dumbbell, built along x then posed: overlaps the main object like a game icon prop
    parts = [cyl(0.07 * s, 1.3 * s, (0, 0, 0), STEEL, rot=(0, math.pi / 2, 0), metal=0.2, bevel=0.02)]
    for x in (-1, 1):
        parts.append(cyl(0.34 * s, 0.18 * s, (x * 0.42 * s, 0, 0), plate, rot=(0, math.pi / 2, 0), emit=0.25, bevel=0.03))
        parts.append(cyl(0.24 * s, 0.12 * s, (x * 0.58 * s, 0, 0), CHARCOAL, rot=(0, math.pi / 2, 0), bevel=0.03))
    e = bpy.data.objects.new('prop', None); sc.collection.objects.link(e)
    for o in parts: o.parent = e
    e.location = loc; e.rotation_euler = [math.radians(a) for a in rot]
    return e
def cyl(r, depth, loc, color, rot=(0, 0, 0), verts=48, **kw):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot); return finish(bpy.context.active_object, color, **kw)
def tube(points, r, color, **kw):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'
    sp = cu.splines.new('POLY'); sp.points.add(len(points) - 1)
    for p, c in zip(sp.points, points): p.co = (*c, 1)
    cu.bevel_depth = r; cu.bevel_resolution = 4; cu.use_fill_caps = True
    o = bpy.data.objects.new('t', cu); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.convert(target='MESH')
    return finish(bpy.context.active_object, color, bevel=0, **kw)

# Front of each icon faces -Y (the camera). x = right, z = up.
def calendar():
    box(2.2, 2.0, 0.45, (0, 0, -0.1), CHARCOAL)
    box(2.2, 0.55, 0.5, (0, 0, 0.78), ORANGE, emit=0.25)
    box(1.75, 1.15, 0.08, (0, -0.24, -0.3), PAPER, bevel=0.03, emit=0.2)
    for x in (-0.55, 0.55): cyl(0.13, 0.5, (x, -0.05, 1.12), STEEL, rot=(0, 0, 0), metal=0.15)
    tube([(-0.5, -0.32, -0.3), (-0.12, -0.32, -0.65), (0.6, -0.32, 0.12)], 0.11, VOLT, emit=0.5)
    dumbbell((-0.45, -0.75, -1.05), (0, 18, -12), 0.85)
    # detail: binder rings through the header, date squares, a red circled day
    for x in (-0.55, 0.55): torus(0.17, 0.05, (x, -0.05, 0.95), STEEL, rot=(0, math.pi / 2, 0), metal=0.3)
    for r_, z in enumerate((0.12, -0.12)):
        for c_, x in enumerate((-0.6, -0.3, 0.0, 0.3, 0.6)):
            if not (r_ == 1 and c_ == 4): box(0.18, 0.05, 0.14, (x, -0.3, z), STEELDARK if (r_ + c_) % 2 else '#AFC0DA', bevel=0.02)
    torus(0.15, 0.035, (0.6, -0.33, -0.12), '#FF3B3B', emit=0.4)
    for x in (-0.8, 0.8): sph(0.08, (x, -0.27, 0.78), '#FFFFFF', emit=0.3)
    return (6, 0, 14)
def house():
    box(1.9, 1.4, 1.6, (0, 0, -0.35), CREAM)
    # roof: triangular prism, ridge along x
    w, d, z0, z1 = 1.15, 1.05, 0.3, 1.25
    v = [(x, y, z) for x in (-w, w) for (y, z) in ((-d, z0), (d, z0), (0, z1))]
    me = bpy.data.meshes.new('roof'); me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
    r = bpy.data.objects.new('roof', me); sc.collection.objects.link(r); finish(r, ORANGE, emit=0.25)
    box(0.5, 0.85, 0.12, (0.35, -0.82, -0.62), CHARCOAL, bevel=0.04)
    box(0.5, 0.45, 0.1, (-0.45, -0.82, -0.2), GLASS, bevel=0.04, emit=0.3)
    box(0.36, 0.7, 0.36, (0.55, 0.3, 1.0), CHARCOAL, bevel=0.05)
    box(0.42, 0.12, 0.42, (0.55, 0.3, 1.38), VOLT, bevel=0.03, emit=0.5)
    box(1.2, 0.32, 0.3, (-0.15, -0.95, 0.15), VOLT, rot=(0, 0, 0), bevel=0.06, emit=0.4)
    cyl(0.32, 0.5, (-0.95, -1.0, -0.85), CHARCOAL, verts=32)
    tube([(-1.15, -1.0, -0.62), (-1.1, -1.0, -0.42), (-0.8, -1.0, -0.42), (-0.75, -1.0, -0.62)], 0.06, CHARCOAL)
    # detail: window cross and sill, door knob and step, roof ridge cap, bushes, smoke puff
    box(0.05, 0.12, 0.45, (-0.45, -0.9, -0.2), CHARCOAL, bevel=0.01); box(0.5, 0.12, 0.05, (-0.45, -0.9, -0.2), CHARCOAL, bevel=0.01)
    box(0.62, 0.16, 0.08, (-0.45, -0.92, -0.46), ORANGE, bevel=0.02)
    sph(0.06, (0.5, -0.92, -0.62), VOLT, emit=0.5)
    box(0.75, 0.3, 0.1, (0.35, -0.85, -1.1), STEELDARK, bevel=0.03)
    cyl(0.07, 2.35, (0, 0, 1.25), '#E0601A', rot=(0, math.pi / 2, 0), verts=24)
    for x, r_ in ((0.95, 0.32), (1.2, 0.24)): sph(r_, (x, -0.75, -1.0), '#4CC46A', emit=0.25)
    for i, (x, z, r_) in enumerate(((0.62, 1.7, 0.14), (0.78, 1.92, 0.11))): sph(r_, (x, 0.3, z), '#DCE4F2', emit=0.3)
    return (10, 0, -30)
def clipboard():
    box(1.8, 2.4, 0.25, (0, 0, 0), CHARCOAL)
    box(1.45, 1.95, 0.06, (0, -0.15, -0.12), PAPER, bevel=0.02, emit=0.2)
    box(0.8, 0.3, 0.32, (0, -0.02, 1.15), STEEL, metal=0.2)
    for i, z in enumerate((0.45, -0.1, -0.65)):
        tube([(-0.55, -0.22, z), (-0.42, -0.22, z - 0.13), (-0.2, -0.22, z + 0.12)], 0.06, VOLT if i < 2 else STEELDARK, emit=0.4)
        box(0.65, 0.1, 0.05, (0.25, -0.2, z), STEELDARK, bevel=0.02)
    box(0.18, 1.5, 0.18, (0.75, -0.45, -0.45), ORANGE, rot=(0, -35, 0), bevel=0.04, emit=0.3)
    # detail: pencil tip and eraser, clip hole, gold star sticker, title bar
    cone(0.09, 0.0, 0.25, (1.17, -0.45, -1.05), CREAM, rot=(0, math.radians(145), 0))
    box(0.2, 0.2, 0.2, (0.33, -0.45, 0.15), '#FF8FB0', rot=(0, -35, 0), bevel=0.05)
    cyl(0.08, 0.36, (0, -0.02, 1.2), CHARCOAL, rot=FACE, verts=24, bevel=0)
    spiky(0.2, 0.08, (-0.5, -0.25, 0.92), '#FFCC33', 10, 0.5, emit=0.4)
    box(0.7, 0.06, 0.1, (0.15, -0.21, 0.88), ORANGE, bevel=0.02, emit=0.3)
    return (8, -10, 18)
def stopwatch():
    cyl(1.05, 0.45, (0, 0, -0.1), CHARCOAL, rot=(math.pi / 2, 0, 0), verts=64)
    cyl(0.82, 0.1, (0, -0.24, -0.1), PAPER, rot=(math.pi / 2, 0, 0), verts=64, emit=0.2, bevel=0.02)
    cyl(0.16, 0.3, (0, 0, 1.08), STEEL, metal=0.2)
    box(0.5, 0.2, 0.32, (0, 0, 1.3), ORANGE, emit=0.3)
    tube([(0, -0.31, -0.1), (0.38, -0.31, 0.35)], 0.06, ORANGE, emit=0.4)
    cyl(0.09, 0.08, (0, -0.32, -0.1), CHARCOAL, rot=(math.pi / 2, 0, 0), bevel=0)
    for a in range(0, 360, 30):
        t = math.radians(a); cyl(0.045, 0.04, (0.66 * math.sin(t), -0.3, -0.1 + 0.66 * math.cos(t)), VOLT if a % 90 == 0 else STEELDARK, rot=(math.pi / 2, 0, 0), verts=12, bevel=0)
    box(0.28, 0.14, 0.25, (0.75, 0, 0.75), VOLT, rot=(0, -40, 0), emit=0.5)
    # detail: metal bezel ring, left button, small lap dial, orange progress arc
    torus(0.9, 0.07, (0, -0.27, -0.1), STEEL, metal=0.35)
    box(0.28, 0.14, 0.25, (-0.75, 0, 0.75), ORANGE, rot=(0, 40, 0), emit=0.4)
    cyl(0.2, 0.04, (0, -0.31, -0.45), '#DCE4F2', rot=FACE, verts=32, bevel=0); torus(0.2, 0.025, (0, -0.32, -0.45), STEELDARK)
    tube([(0, -0.33, -0.45), (0.1, -0.33, -0.35)], 0.025, '#FF3B3B')
    tube([(0.82 * math.sin(math.radians(a)), -0.29, -0.1 + 0.82 * math.cos(math.radians(a))) for a in range(0, 130, 10)], 0.05, ORANGE, emit=0.5)
    return (14, 18, -16)

GOLD, GOLDDARK, BLUE, YELLOW = '#FFCC33', '#FF9F1A', '#3FB4FF', '#FFEA61'
FACE = (math.pi / 2, 0, 0)  # cylinder/torus facing the camera
def sph(r, loc, color, scale=(1, 1, 1), **kw):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=48, ring_count=24); o = bpy.context.active_object
    o.scale = scale; bpy.ops.object.transform_apply(scale=True); return finish(o, color, bevel=0, **kw)
def cone(r1, r2, depth, loc, color, rot=(0, 0, 0), **kw):
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot); return finish(bpy.context.active_object, color, bevel=0.03, **kw)
def torus(R_, r, loc, color, rot=FACE, **kw):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_, minor_radius=r, location=loc, rotation=rot, major_segments=64, minor_segments=16); return finish(bpy.context.active_object, color, bevel=0, **kw)
def spiky(r, depth, loc, color, verts, out, run=1, **kw):
    # cylinder with every other rim pair pushed out: gear teeth (out>1) or a star (out<1 pulls in)
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=FACE); o = bpy.context.active_object
    for v in o.data.vertices:
        if v.index < 2 * verts and (v.index // 2 // run) % 2: v.co.x *= out; v.co.y *= out
    return finish(o, color, **kw)
def shine(r, loc, scale=(1, 1, 1)):
    return sph(r, loc, PAPER, scale, emit=1.2, thick=0.001)
def tongue(x, z, h, w, lean, color, y=0.0, emit=0.45):
    # one flame tongue: round base + pointed tip, leaning sideways (degrees)
    e = bpy.data.objects.new('tongue', None); sc.collection.objects.link(e)
    for o in (sph(w, (0, 0, 0), color, emit=emit), cone(w * 0.99, 0.0, h, (0, 0, h / 2), color, emit=emit)): o.parent = e
    e.location = (x, y, z); e.rotation_euler = (0, math.radians(lean), 0)
FLAME = [(0, -1.0, 0), (0.78, -0.7, 0), (1.02, 0.0, 0), (0.9, 0.6, 0), (0.72, 1.1, 1), (0.45, 0.62, 0), (0.22, 0.85, 0),
         (-0.08, 1.75, 1), (-0.5, 1.0, 0), (-0.88, 0.5, 0), (-1.02, 0.0, 0), (-0.78, -0.7, 0)]  # (x, z, sharp tip?)
def flat(points, scale, loc, color, depth=0.22, puff=0.14, emit=0.45):
    # 2D outline -> puffy extruded badge shape (emoji style), standing up and facing the camera
    cu = bpy.data.curves.new('f', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    cu.extrude = depth; cu.bevel_depth = puff; cu.bevel_resolution = 5; cu.resolution_u = 16
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(points) - 1); sp.use_cyclic_u = True
    for bp, (x, z, sharp) in zip(sp.bezier_points, points):
        bp.co = (x * scale, z * scale, 0); bp.handle_left_type = bp.handle_right_type = 'VECTOR' if sharp else 'AUTO'
    o = bpy.data.objects.new('f', cu); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.convert(target='MESH')
    return finish(bpy.context.active_object, color, bevel=0, emit=emit)
def flame():
    # like the fire emoji: red-orange outer flame with a curled main tip and a small side tip, orange then yellow inside
    flat(FLAME, 1.0, (0, 0, 0), '#FF4A1A')
    flat(FLAME, 0.64, (0.02, -0.3, -0.32), '#FF9A1A', emit=0.55)
    flat(FLAME, 0.36, (0.03, -0.58, -0.56), YELLOW, emit=0.7)
    return (2, 0, 8)
def search():
    # magnifying glass: thick ring seen at 3/4, glass with a glint, collar + rounded handle down-right
    torus(0.62, 0.2, (-0.25, 0, 0.3), CHARCOAL); cyl(0.6, 0.08, (-0.25, 0.0, 0.3), GLASS, rot=FACE, emit=0.4, bevel=0)
    shine(0.1, (-0.5, -0.12, 0.55), (1.6, 0.5, 1.0))
    for c, ln, r, col in ((0.95, 0.3, 0.2, STEELDARK), (1.45, 0.75, 0.2, ORANGE)):
        cx, cz = -0.25 + 0.707 * c, 0.3 - 0.707 * c
        cyl(r, ln, (cx, 0, cz), col, rot=(0, math.radians(-45), 0), emit=0.3, bevel=0.06)
    return (10, 0, -12)
def bell():
    cone(0.95, 0.42, 1.3, (0, 0, 0), GOLD, emit=0.25); sph(0.44, (0, 0, 0.62), GOLD, emit=0.25)
    torus(0.98, 0.12, (0, 0, -0.65), GOLDDARK, rot=(0, 0, 0)); sph(0.24, (0, 0, -0.85), CHARCOAL)
    torus(0.16, 0.06, (0, 0, 1.12), STEELDARK, rot=(0, math.pi / 2, 0))
    return (6, -14, 12)
def gear():
    spiky(0.8, 0.4, (0, 0, 0), STEELDARK, 48, 1.28, run=3, bevel=0.03)
    cyl(0.36, 0.5, (0, 0, 0), VOLT, rot=FACE, emit=0.5); cyl(0.16, 0.56, (0, 0, 0), CHARCOAL, rot=FACE, bevel=0.02)
    return (14, 0, -20)
def drop():
    sph(0.8, (0, 0, -0.3), BLUE, emit=0.3); cone(0.79, 0.0, 1.4, (0, 0, 0.6), BLUE, emit=0.3)
    shine(0.16, (-0.35, -0.72, -0.1), (1, 0.4, 1.5))
    return (4, 0, 8)
def coin():
    cyl(0.95, 0.28, (0, 0, 0), GOLD, rot=FACE, verts=64, emit=0.25); cyl(0.72, 0.34, (0, 0, 0), GOLDDARK, rot=FACE, verts=64, emit=0.2, bevel=0.03)
    spiky(0.55, 0.42, (0, 0, 0), YELLOW, 10, 0.45, emit=0.45, bevel=0.02)
    return (8, 28, -26)
def rings():
    torus(0.95, 0.15, (0, 0, 0), ORANGE, emit=0.35); torus(0.62, 0.15, (0, -0.06, 0), VOLT, emit=0.45); torus(0.3, 0.15, (0, -0.12, 0), BLUE, emit=0.35)
    return (12, 0, -22)

RED, GREEN, GREENDARK, SKY = '#FF4A4A', '#7BD44A', '#3E9A2E', '#3D7BFF'
def prism(w, d, h, loc, color, **kw):
    # gable roof: triangular prism, ridge along x
    x0, y0, z0 = loc; v = [(x0 + x, y0 + y, z0 + z) for x in (-w / 2, w / 2) for (y, z) in ((-d / 2, 0), (d / 2, 0), (0, h))]
    me = bpy.data.meshes.new('roof'); me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
    o = bpy.data.objects.new('roof', me); sc.collection.objects.link(o); return finish(o, color, bevel=0.04, **kw)
def plus():
    # chunky lime plus on a darker base: the Check in button
    for z, y, c in ((-0.12, 0.18, '#5E9A00'), (0, 0, VOLT)):
        box(0.75, 2.1, 0.55, (0, y, z), c, bevel=0.16, emit=0.3); box(2.1, 0.75, 0.55, (0, y, z), c, bevel=0.16, emit=0.3)
    return (10, 0, -8)
def city():
    # mini town: green ground, blue tower with windows, two red-roofed houses
    box(2.6, 0.25, 1.4, (0, 0.1, -1.0), GREEN, bevel=0.08)
    box(0.8, 2.3, 0.8, (0.45, 0.25, 0.25), SKY, bevel=0.06)
    for zz in (0.95, 0.5, 0.05, -0.4):
        for xx in (0.28, 0.62): box(0.2, 0.24, 0.06, (xx, -0.18, zz), GLASS, bevel=0.02, emit=0.4)
    box(0.9, 0.8, 0.8, (-0.65, -0.25, -0.5), CREAM); prism(1.1, 1.0, 0.6, (-0.65, -0.25, -0.1), RED)
    box(0.25, 0.4, 0.06, (-0.65, -0.67, -0.7), CHARCOAL, bevel=0.02)
    box(0.6, 0.55, 0.6, (1.05, -0.5, -0.62), CREAM); prism(0.78, 0.78, 0.42, (1.05, -0.5, -0.34), RED)
    sph(0.32, (-1.15, 0.1, -0.55), GREENDARK)
    return (14, 0, -18)
def target():
    # archery target: red/white rings, blue-feathered arrow in the bullseye
    for r, c, y in ((1.0, RED, 0), (0.75, PAPER, -0.03), (0.5, RED, -0.06), (0.25, PAPER, -0.09)):
        cyl(r, 0.3, (0, y, 0), c, rot=FACE, verts=64, bevel=0.04)
    tube([(0, -0.3, 0), (0.95, -0.55, 0.95)], 0.07, STEELDARK)
    tube([(0.68, -0.5, 0.68), (1.0, -0.56, 1.0)], 0.16, SKY, emit=0.3)  # chunky blue arrow tail
    return (6, 22, -8)

# --- more icons in the same toy style (whole app, not just Home) ---
PINK, PURPLE, BROWN, TAN = '#FF5C8A', '#9B6BFF', '#B5733A', '#F2C48D'
def star():
    pts = [(math.sin(math.radians(a)) * (1.0 if i % 2 == 0 else 0.45), math.cos(math.radians(a)) * (1.0 if i % 2 == 0 else 0.45), 1) for i, a in enumerate(range(0, 360, 36))]
    flat(pts, 1.0, (0, 0, 0), GOLD, emit=0.4); shine(0.12, (-0.3, -0.35, 0.35), (1.4, 0.5, 1))
    return (6, 0, 10)
def heart():
    pts = [(0, -1.0, 1), (0.85, -0.15, 0), (0.95, 0.45, 0), (0.5, 0.85, 0), (0, 0.45, 1), (-0.5, 0.85, 0), (-0.95, 0.45, 0), (-0.85, -0.15, 0)]
    flat(pts, 1.0, (0, 0, 0), PINK, emit=0.45); shine(0.12, (-0.5, -0.35, 0.45), (1.4, 0.5, 1))
    return (6, 0, -8)
def family():
    heart(); sph(0.3, (-0.75, -0.4, -0.75), CREAM); sph(0.22, (0.8, -0.4, -0.8), TAN)
    return (6, 0, -8)
def bolt():
    pts = [(0.2, 1.1, 1), (-0.6, -0.05, 1), (-0.05, -0.05, 1), (-0.3, -1.1, 1), (0.6, 0.2, 1), (0.05, 0.2, 1)]
    flat(pts, 1.0, (0, 0, 0), VOLT, emit=0.55)
    return (6, 0, 10)
def check():
    cyl(1.0, 0.3, (0, 0.1, 0), GREEN, rot=FACE, verts=64, emit=0.3)
    tube([(-0.45, -0.2, 0.02), (-0.1, -0.2, -0.35), (0.5, -0.2, 0.4)], 0.13, PAPER, emit=0.5)
    return (8, 0, -14)
def lock():
    box(1.5, 1.2, 0.6, (0, 0, -0.35), GOLD, bevel=0.12, emit=0.25)
    torus(0.48, 0.14, (0, 0.0, 0.35), STEEL, rot=(math.pi / 2, 0, 0), metal=0.2)
    box(1.6, 0.5, 0.7, (0, 0, 0.12), GOLD, bevel=0.1, emit=0.25)  # hides the lower half of the shackle
    cyl(0.15, 0.1, (0, -0.32, -0.3), CHARCOAL, rot=FACE, bevel=0); box(0.1, 0.3, 0.1, (0, -0.32, -0.5), CHARCOAL, bevel=0.02)
    return (8, 0, -16)
def chest():
    box(2.0, 1.0, 1.2, (0, 0, -0.4), BROWN, bevel=0.08)
    cyl(0.62, 2.0, (0, 0, 0.1), BROWN, rot=(0, math.pi / 2, 0), verts=32)
    for x in (-0.75, 0.75): box(0.18, 1.6, 1.3, (x, 0, -0.1), GOLD, bevel=0.04, emit=0.3)
    box(0.36, 0.42, 0.2, (0, -0.65, -0.05), GOLD, bevel=0.06, emit=0.35)
    return (10, 0, -20)
def badge():
    for r, c, y in ((1.0, GOLD, 0), (0.72, GOLDDARK, -0.06)): cyl(r, 0.25, (0, y, 0.25), c, rot=FACE, verts=64, emit=0.3)
    for x, rot in ((-0.35, 15), (0.35, -15)): box(0.42, 1.0, 0.1, (x, 0.12, -0.85), RED if x < 0 else SKY, rot=(0, rot, 0), bevel=0.04)
    flat([(math.sin(math.radians(a)) * (0.42 if i % 2 == 0 else 0.19), math.cos(math.radians(a)) * (0.42 if i % 2 == 0 else 0.19), 1) for i, a in enumerate(range(0, 360, 36))], 1.0, (0, -0.25, 0.25), YELLOW, depth=0.05, puff=0.05)
    return (6, 0, 10)
def camera():
    box(2.2, 1.4, 0.8, (0, 0, -0.1), CHARCOAL, bevel=0.14)
    box(0.7, 0.35, 0.6, (-0.5, 0, 0.7), CHARCOAL, bevel=0.08)
    cyl(0.55, 0.4, (0, -0.45, -0.1), STEELDARK, rot=FACE); cyl(0.38, 0.45, (0, -0.5, -0.1), GLASS, rot=FACE, emit=0.4, bevel=0.02)
    shine(0.09, (-0.15, -0.75, 0.05)); box(0.3, 0.2, 0.2, (0.75, -0.2, 0.55), ORANGE, emit=0.4)
    return (8, 0, -14)
def hammer():
    box(0.24, 1.9, 0.24, (0, 0, -0.3), BROWN, bevel=0.06)
    box(1.4, 0.55, 0.55, (0, 0, 0.75), STEELDARK, bevel=0.1, metal=0.2); box(0.3, 0.6, 0.6, (-0.7, 0, 0.75), STEEL, bevel=0.08)
    return (8, 0, -35)
def bandage():
    box(2.4, 0.8, 0.18, (0, 0, 0), TAN, bevel=0.3); box(0.9, 0.62, 0.22, (0, -0.02, 0), CREAM, bevel=0.1)
    for x in (-0.18, 0.18):
        for z in (-0.12, 0.12): cyl(0.05, 0.05, (x, -0.13, z), BROWN, rot=FACE, verts=12, bevel=0)
    return (6, 0, -35)
def chair():
    box(1.4, 0.2, 1.3, (0, 0, -0.1), BROWN, bevel=0.06); box(1.4, 1.3, 0.2, (0, 0.55, 0.55), BROWN, bevel=0.06)
    for x in (-0.6, 0.6):
        for y in (-0.5, 0.5): box(0.16, 1.1, 0.16, (x, y, -0.7), BROWN, bevel=0.04)
    return (14, 0, -30)
def pencil():
    box(0.42, 1.9, 0.42, (0, 0, 0), ORANGE, bevel=0.06, emit=0.3); box(0.44, 0.3, 0.44, (0, 0, 1.05), PINK, bevel=0.08)
    box(0.46, 0.14, 0.46, (0, 0, 0.88), STEEL, bevel=0.02, metal=0.3)
    cone(0.3, 0.0, 0.6, (0, 0, -1.25), TAN, rot=(math.pi, 0, 0)); cone(0.1, 0.0, 0.2, (0, 0, -1.47), CHARCOAL, rot=(math.pi, 0, 0))
    return (8, 0, -40)
def bag():
    box(1.7, 1.6, 0.9, (0, 0, -0.3), PURPLE, bevel=0.12, emit=0.3)
    torus(0.45, 0.09, (0, 0, 0.6), CHARCOAL, rot=FACE)
    box(1.72, 0.2, 0.92, (0, 0, 0.42), VOLT, bevel=0.05, emit=0.4)
    return (8, 0, -14)
def shoe():
    box(1.9, 0.7, 0.85, (0.05, 0, -0.2), SKY, bevel=0.2, emit=0.3); box(0.9, 0.7, 0.8, (-0.45, 0, 0.35), SKY, bevel=0.22, emit=0.3)
    box(2.05, 0.25, 0.92, (0.05, 0, -0.62), PAPER, bevel=0.08)
    for x in (-0.2, 0.15, 0.5): box(0.08, 0.08, 0.5, (x, -0.45, 0.05), PAPER, bevel=0.02)
    return (10, 0, -28)
def kettlebell():
    sph(0.95, (0, 0, -0.35), CHARCOAL, (1, 1, 0.92)); box(1.3, 0.25, 0.9, (0, 0, -1.2), CHARCOAL, bevel=0.1)
    torus(0.55, 0.17, (0, 0, 0.6), STEELDARK, rot=FACE); box(0.9, 0.3, 0.2, (0, -0.85, -0.3), VOLT, bevel=0.08, emit=0.45)
    shine(0.12, (-0.45, -0.75, 0.0), (1.4, 0.5, 1))
    return (8, 0, -14)
def cup():
    cyl(0.7, 1.1, (0, 0, -0.2), PAPER, verts=48); cyl(0.6, 0.1, (0, 0, 0.32), BROWN, verts=48, bevel=0)
    torus(0.32, 0.1, (0.78, 0, -0.2), PAPER, rot=FACE)
    for x in (-0.2, 0.2): tube([(x, 0, 0.55), (x + 0.12, 0, 0.85), (x - 0.05, 0, 1.15)], 0.06, STEEL, emit=0.5)
    return (10, 0, -10)
def ruler():
    box(2.6, 0.55, 0.16, (0, 0, 0), GOLD, bevel=0.06, emit=0.3)
    for i in range(9): box(0.05, 0.25 if i % 2 else 0.38, 0.06, (-1.1 + i * 0.275, -0.1, 0.12), CHARCOAL, bevel=0.01)
    return (8, 0, -30)
def lamp():
    box(1.0, 0.18, 0.6, (0, 0, -1.1), CHARCOAL, bevel=0.05); box(0.12, 1.5, 0.12, (0, 0, -0.35), STEELDARK, bevel=0.03)
    cone(0.75, 0.35, 0.8, (0, 0, 0.6), YELLOW, emit=0.5)
    return (6, 0, 10)
def chart():
    for x, h, c in ((-0.75, 0.8, SKY), (0, 1.35, ORANGE), (0.75, 1.9, VOLT)): box(0.55, h, 0.55, (x, 0, -1.0 + h / 2), c, bevel=0.08, emit=0.35)
    tube([(-0.9, -0.4, 0.0), (0.0, -0.4, 0.6), (0.9, -0.4, 1.25)], 0.08, RED, emit=0.4)
    return (12, 0, -22)
def alert():
    flat([(0, 1.0, 1), (1.05, -0.8, 1), (-1.05, -0.8, 1)], 1.0, (0, 0, 0), GOLD, emit=0.35)
    box(0.2, 0.75, 0.12, (0, -0.5, 0.05), CHARCOAL, bevel=0.06); sph(0.13, (0, -0.5, -0.55), CHARCOAL)
    return (6, 0, 8)
def splits():
    for i, (c, z) in enumerate(((SKY, -0.75), (ORANGE, 0), (VOLT, 0.75))): box(2.0 - i * 0.25, 0.55, 1.0, (0, 0, z), c, bevel=0.1, emit=0.3)
    return (12, 0, -20)
def battery():
    box(1.1, 2.0, 0.7, (0, 0, -0.1), CHARCOAL, bevel=0.14); box(0.45, 0.22, 0.35, (0, 0, 1.0), STEEL, bevel=0.05)
    for z in (-0.65, -0.15, 0.35): box(0.8, 0.38, 0.12, (0, -0.34, z), VOLT, bevel=0.05, emit=0.5)
    return (6, 0, -12)

MODELS = {'plus': plus, 'city': city, 'target': target, 'calendar': calendar, 'house': house, 'clipboard': clipboard, 'stopwatch': stopwatch, 'flame': flame, 'search': search, 'bell': bell,
          'gear': gear, 'drop': drop, 'coin': coin, 'rings': rings,
          'star': star, 'heart': heart, 'family': family, 'bolt': bolt, 'check': check, 'lock': lock, 'chest': chest, 'badge': badge, 'camera': camera, 'hammer': hammer,
          'bandage': bandage, 'chair': chair, 'pencil': pencil, 'bag': bag, 'shoe': shoe, 'kettlebell': kettlebell, 'cup': cup, 'ruler': ruler, 'lamp': lamp,
          'chart': chart, 'alert': alert, 'splits': splits, 'battery': battery}
def bike():
    for x in (-0.85, 0.85): torus(0.6, 0.1, (x, 0, -0.4), CHARCOAL); cyl(0.12, 0.25, (x, 0, -0.4), STEEL, rot=FACE, bevel=0)
    tube([(-0.85, -0.05, -0.4), (-0.1, -0.05, -0.4), (0.4, -0.05, 0.35), (-0.4, -0.05, 0.35), (-0.1, -0.05, -0.4)], 0.07, ORANGE, emit=0.35)
    tube([(0.4, -0.05, 0.35), (0.85, -0.05, -0.4)], 0.07, ORANGE, emit=0.35); tube([(0.4, -0.05, 0.35), (0.5, -0.05, 0.7), (0.75, -0.05, 0.7)], 0.07, CHARCOAL)
    box(0.45, 0.14, 0.2, (-0.45, -0.05, 0.5), CHARCOAL, bevel=0.05)
    return (6, 0, -8)
def goggles():
    for x in (-0.55, 0.55): torus(0.42, 0.13, (x, 0, 0), SKY, emit=0.3); cyl(0.38, 0.1, (x, 0, 0), GLASS, rot=FACE, emit=0.45, bevel=0)
    tube([(-0.15, -0.05, 0.05), (0.15, -0.05, 0.05)], 0.08, SKY); tube([(-0.95, 0.05, 0), (-1.3, 0.3, 0)], 0.08, CHARCOAL); tube([(0.95, 0.05, 0), (1.3, 0.3, 0)], 0.08, CHARCOAL)
    shine(0.08, (-0.7, -0.15, 0.15)); shine(0.08, (0.4, -0.15, 0.15))
    return (10, 0, -10)
def oar():
    box(0.16, 2.4, 0.16, (0, 0, 0.3), BROWN, bevel=0.05); box(0.6, 0.9, 0.12, (0, 0, -1.1), SKY, bevel=0.2, emit=0.3)
    box(0.24, 0.4, 0.24, (0, 0, 1.4), CHARCOAL, bevel=0.06)
    return (8, 0, -40)
def jumprope():
    for x in (-0.8, 0.8): box(0.26, 0.8, 0.26, (x, 0, -0.6), ORANGE, bevel=0.1, emit=0.3)
    tube([(-0.8, 0, -0.2), (-0.8, 0, 0.3), (-0.6, 0, 1.0), (0, 0, 1.25), (0.6, 0, 1.0), (0.8, 0, 0.3), (0.8, 0, -0.2)], 0.07, VOLT, emit=0.45)
    return (6, 0, -8)
def mountain():
    cone(1.1, 0.0, 1.9, (-0.3, 0.1, 0), GREENDARK)
    cone(0.42, 0.0, 0.72, (-0.3, -0.02, 0.6), PAPER); cone(0.8, 0.0, 1.3, (0.7, -0.2, -0.3), GREEN)
    box(2.6, 0.2, 1.2, (0, 0, -0.95), GREEN, bevel=0.06)
    return (10, 0, -10)
def ball():
    sph(1.0, (0, 0, 0), ORANGE, emit=0.3)
    torus(1.0, 0.04, (0, 0, 0), CHARCOAL, rot=(0, 0, 0)); torus(1.0, 0.04, (0, 0, 0), CHARCOAL, rot=(0, math.pi / 2, 0)); torus(1.0, 0.04, (0, 0, 0), CHARCOAL, rot=FACE)
    shine(0.14, (-0.45, -0.75, 0.45), (1.4, 0.5, 1))
    return (10, 20, -10)
def cloud():
    for x, z, r in ((-0.6, -0.15, 0.55), (0.0, 0.2, 0.75), (0.6, -0.1, 0.6)): sph(r, (x, 0, z), SKY, emit=0.3)
    box(1.9, 0.6, 0.9, (0, 0, -0.45), SKY, bevel=0.28, emit=0.3)
    tube([(0, -0.8, -0.55), (0, -0.8, 0.25)], 0.11, PAPER, emit=0.5); cone(0.28, 0.0, 0.35, (0, -0.8, 0.38), PAPER, emit=0.5)
    return (6, 0, -8)
def folder():
    box(2.1, 1.5, 0.4, (0, 0, -0.2), GOLD, bevel=0.1, emit=0.25); box(0.8, 0.3, 0.38, (-0.6, 0.05, 0.6), GOLD, bevel=0.08, emit=0.25)
    tube([(0, -0.35, 0.6), (0, -0.35, -0.2)], 0.12, VOLT, emit=0.5); cone(0.3, 0.0, 0.38, (0, -0.35, -0.38), VOLT, rot=(math.pi, 0, 0), emit=0.5)
    return (8, 0, -12)
def person():
    sph(0.5, (0, 0, 0.75), TAN); sph(0.52, (0, 0.05, 0.92), BROWN, (1, 1, 0.55))
    box(1.4, 1.2, 0.8, (0, 0, -0.45), VOLT, bevel=0.35, emit=0.35)
    return (6, 0, -10)
def mic():
    sph(0.55, (0, 0, 0.75), STEELDARK); cyl(0.55, 0.7, (0, 0, 0.4), STEELDARK); sph(0.55, (0, 0, 0.05), STEELDARK)
    tube([(-0.8, 0, 0.3), (-0.75, 0, -0.35), (0, 0, -0.7), (0.75, 0, -0.35), (0.8, 0, 0.3)], 0.08, CHARCOAL)
    box(0.18, 0.5, 0.18, (0, 0, -0.95), CHARCOAL, bevel=0.05); box(0.9, 0.15, 0.5, (0, 0, -1.2), CHARCOAL, bevel=0.05)
    for z in (0.75, 0.45, 0.15): box(0.9, 0.06, 0.05, (0, -0.55, z), VOLT, bevel=0.02, emit=0.5)
    return (6, 0, -12)
def skipicon():
    for x in (-0.45, 0.45): flat([(-0.5, 0.65, 1), (0.55, 0.0, 1), (-0.5, -0.65, 1)], 1.0, (x, 0, 0), SKY, emit=0.4)
    box(0.22, 1.3, 0.3, (1.15, 0, 0), SKY, bevel=0.08, emit=0.4)
    return (6, 0, -8)
def flower():
    for a in range(0, 360, 60):
        t = math.radians(a); sph(0.42, (0.55 * math.cos(t), 0.05, 0.35 + 0.55 * math.sin(t)), PINK, (1, 0.5, 1), emit=0.35)
    sph(0.32, (0, -0.15, 0.35), YELLOW, emit=0.45)
    tube([(0, 0.05, -0.1), (0.1, 0.05, -1.3)], 0.08, GREENDARK); sph(0.28, (0.35, 0.05, -0.7), GREEN, (1.4, 0.5, 0.6))
    return (6, 0, -8)
def bench():
    box(2.4, 0.22, 0.8, (0, 0, 0), CHARCOAL, bevel=0.08); box(2.6, 0.18, 0.9, (0, 0, 0.18), ORANGE, bevel=0.07, emit=0.3)
    for x in (-0.9, 0.9): box(0.2, 0.9, 0.7, (x, 0, -0.5), STEELDARK, bevel=0.05)
    return (16, 0, -22)
def flag():
    cyl(0.07, 2.6, (-0.8, 0, 0), STEEL, metal=0.2); sph(0.14, (-0.8, 0, 1.35), GOLD)
    flat([(0, 0.5, 1), (1.6, 0.3, 0), (1.5, -0.45, 1), (0, -0.4, 1)], 1.0, (-0.75, 0, 0.6), RED, emit=0.4)
    box(0.8, 0.2, 0.6, (-0.8, 0, -1.3), CHARCOAL, bevel=0.05)
    return (8, 0, -14)
def fountain():
    cyl(1.15, 0.4, (0, 0, -0.9), STEEL, verts=48); cyl(0.95, 0.12, (0, 0, -0.68), SKY, verts=48, emit=0.4, bevel=0)
    cyl(0.16, 1.0, (0, 0, -0.2), STEEL); cyl(0.6, 0.2, (0, 0, 0.3), STEEL, verts=48); cyl(0.48, 0.1, (0, 0, 0.42), SKY, verts=48, emit=0.4, bevel=0)
    for a in (-1, 1): tube([(0, 0, 0.5), (0.35 * a, -0.1, 0.95), (0.7 * a, -0.1, 0.5)], 0.06, SKY, emit=0.6)
    sph(0.18, (0, 0, 0.75), SKY, emit=0.5)
    return (16, 0, -10)
def trophy():
    cone(0.75, 0.3, 1.0, (0, 0, 0.35), GOLD, rot=(math.pi, 0, 0), emit=0.3)
    for x in (-1, 1): torus(0.3, 0.08, (x * 0.75, 0, 0.45), GOLD, emit=0.3)
    cyl(0.12, 0.5, (0, 0, -0.35), GOLDDARK); box(1.0, 0.4, 0.6, (0, 0, -0.8), CHARCOAL, bevel=0.08)
    flat([(math.sin(math.radians(a)) * (0.3 if i % 2 == 0 else 0.13), math.cos(math.radians(a)) * (0.3 if i % 2 == 0 else 0.13), 1) for i, a in enumerate(range(0, 360, 36))], 1.0, (0, -0.72, 0.45), YELLOW, depth=0.05, puff=0.05)
    shine(0.09, (-0.4, -0.6, 0.65), (1, 0.5, 1.6))
    return (6, 0, -8)
MODELS.update({'bike': bike, 'goggles': goggles, 'oar': oar, 'jumprope': jumprope, 'mountain': mountain, 'ball': ball, 'cloud': cloud, 'folder': folder,
               'person': person, 'mic': mic, 'skip': skipicon, 'flower': flower, 'bench': bench, 'flag': flag, 'fountain': fountain, 'trophy': trophy})
TILT = MODELS[NAME]()

root = bpy.data.objects.new('icon', None); sc.collection.objects.link(root)
for o in list(sc.objects):
    if o is not root and o.parent is None: o.parent = root
root.rotation_euler = [math.radians(a) for a in TILT]  # each icon its own pose, not one shared slant
bpy.context.view_layer.update()

# camera: orthographic, framed on the icon's bounds
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'
pts = [o.matrix_world @ Vector(c) for o in sc.objects if o.type == 'MESH' for c in o.bound_box]
mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
cam.data.ortho_scale = max(mx.x - mn.x, mx.z - mn.z) * 1.18
cam.location = ((mn.x + mx.x) / 2, -10, (mn.z + mx.z) / 2); cam.rotation_euler = (math.pi / 2, 0, 0)
def light(loc, energy, color=(1, 1, 1)):
    L = bpy.data.lights.new('l', 'AREA'); L.energy = energy; L.color = color; L.size = 3; L.use_shadow = False  # outline shell self-shadow = speckle
    o = bpy.data.objects.new('l', L); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light((-4, -6, 5), 1150); light((5, -4, -1), 320, (0.85, 0.9, 1)); light((2, 5, 4), 650, (0.85, 1, 0.4))
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 0.55
engines = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
for e in ('CYCLES', 'BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):  # Cycles + denoise: clean, no grain
    if e in engines:
        try: sc.render.engine = e; break
        except TypeError: pass

# smooth, grain-free render: many AA samples, no raytraced noise
for attr, val in (('taa_render_samples', 128), ('use_raytracing', False), ('use_shadows', True)):
    try: setattr(sc.eevee, attr, val)
    except Exception: pass
if sc.render.engine == 'CYCLES': sc.cycles.samples = 96; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = PX
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
try: sc.view_settings.view_transform = 'Standard'
except TypeError: pass
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('engine', sc.render.engine, 'wrote', OUT)
