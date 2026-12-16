# Blender (background): chunky toy-style gym equipment for the Unity game (game-plan.md, G-0).
# 1 Blender unit = 1 grid cell. Origin at the footprint centre, floor at z=0. Exports one FBX per piece.
# Run: blender -b --factory-startup --python assets-src/gym_equipment.py -- <out_dir> [preview.png]
import bpy, sys, os, math
argv = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(argv[0]); PREVIEW = os.path.abspath(argv[1]) if len(argv) > 1 else None
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

def srgb(h): h = h.lstrip('#'); return [((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)] + [1]
MATS = {}
def mat(name, hexc, rough=0.45, metal=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(hexc); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    m.diffuse_color = srgb(hexc); MATS[name] = m; return m
SLATE, STEEL, VOLT, ORANGE, RUBBER, WOOD, WHITE = (mat('slate', '#34406A'), mat('steel', '#C9D2DE', 0.3, 0.8), mat('volt', '#C8FF00', 0.4),
    mat('orange', '#FF7A1A', 0.4), mat('rubber', '#22252C', 0.8), mat('wood', '#B5833A', 0.6), mat('white', '#F2F4F8', 0.5))

def bevel(o, w=0.03):
    m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = 3; m.limit_method = 'ANGLE'
def box(name, size, loc, m, rot=(0, 0, 0), bw=0.03, parent=None):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=[math.radians(a) for a in rot]); o = bpy.context.active_object
    o.name = name; o.scale = [s / 2 for s in size]; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if bw: bevel(o, bw)
    o.parent = parent; return o
def cyl(name, r, depth, loc, m, rot=(0, 0, 0), parent=None, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=[math.radians(a) for a in rot], vertices=verts)
    o = bpy.context.active_object; o.name = name; o.data.materials.append(m); bevel(o, min(0.02, r / 3))
    bpy.ops.object.shade_smooth(); o.parent = parent; return o
def root(name):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); return e

# Front desk (3x3 cells): L-shaped counter, lime top, monitor, Kara logo plate, plant, water cooler.
def desk():
    r = root('desk')
    box('counter', (2.2, 0.7, 1.0), (0, 0.6, 0.5), SLATE, parent=r)
    box('counter_side', (0.7, 1.6, 1.0), (-0.75, -0.35, 0.5), SLATE, parent=r)
    box('top', (2.35, 0.85, 0.08), (0, 0.6, 1.04), VOLT, parent=r)
    box('top_side', (0.85, 1.75, 0.08), (-0.75, -0.35, 1.04), VOLT, parent=r)
    box('kick', (2.25, 0.05, 0.12), (0, 0.24, 0.06), RUBBER, bw=0.01, parent=r)
    box('logo', (0.9, 0.04, 0.35), (0.35, 0.23, 0.62), ORANGE, parent=r)
    box('screen', (0.6, 0.06, 0.4), (0.4, 0.75, 1.38), RUBBER, parent=r); box('screen_glow', (0.52, 0.02, 0.32), (0.4, 0.71, 1.38), WHITE, bw=0.005, parent=r)
    cyl('stand', 0.04, 0.25, (0.4, 0.78, 1.15), STEEL, parent=r)
    cyl('pot', 0.18, 0.3, (1.15, 1.15, 0.15), ORANGE, parent=r)
    for i, (x, y, z, s) in enumerate(((1.15, 1.15, 0.45, 0.22), (1.05, 1.2, 0.6, 0.16), (1.25, 1.1, 0.58, 0.15))):
        bpy.ops.mesh.primitive_ico_sphere_add(radius=s, location=(x, y, z), subdivisions=2); o = bpy.context.active_object
        o.data.materials.append(mat('leaf', '#4CC46A', 0.6)); o.parent = r
    cyl('cooler', 0.2, 0.9, (-1.15, 1.15, 0.45), WHITE, parent=r); cyl('jug', 0.17, 0.4, (-1.15, 1.15, 1.1), mat('water', '#5BC8FF', 0.1), parent=r)
    return r

# Squat rack (2x2 cells): four uprights, top bars, J-hooks, safety arms, loaded barbell, plate tree, floor mat.
def rack():
    r = root('rack')
    box('mat', (1.9, 1.9, 0.05), (0, 0, 0.025), RUBBER, bw=0.01, parent=r)
    for x in (-0.6, 0.6):
        for y in (-0.45, 0.45): box('upright', (0.1, 0.1, 2.3), (x, y, 1.2), SLATE, bw=0.015, parent=r)
        box('top_y', (0.1, 1.0, 0.1), (x, 0, 2.3), SLATE, bw=0.015, parent=r)
        for z in range(4, 21): box('hole', (0.02, 0.03, 0.03), (x + (0.051 if x > 0 else -0.051), -0.45, z * 0.1), RUBBER, bw=0, parent=r)
        box('jhook', (0.12, 0.12, 0.08), (x, -0.55, 1.35), ORANGE, bw=0.02, parent=r)
        box('safety', (0.08, 0.7, 0.06), (x, -0.1, 0.8), STEEL, bw=0.015, parent=r)
    box('top_x', (1.3, 0.1, 0.1), (0, 0.45, 2.3), SLATE, bw=0.015, parent=r)
    box('pullup', (1.3, 0.08, 0.08), (0, -0.45, 2.3), STEEL, bw=0.015, parent=r)
    cyl('bar', 0.03, 2.0, (0, -0.56, 1.42), STEEL, rot=(0, 90, 0), parent=r)
    for x in (-0.88, 0.88):
        cyl('plate', 0.3, 0.06, (x, -0.56, 1.42), ORANGE, rot=(0, 90, 0), parent=r)
        cyl('plate2', 0.22, 0.05, (x + (0.06 if x > 0 else -0.06), -0.56, 1.42), SLATE, rot=(0, 90, 0), parent=r)
        cyl('collar', 0.05, 0.05, (x + (0.11 if x > 0 else -0.11), -0.56, 1.42), VOLT, rot=(0, 90, 0), parent=r)
    cyl('tree', 0.04, 0.8, (0.7, 0.75, 0.45), STEEL, parent=r)
    for z, rr in ((0.25, 0.22), (0.55, 0.17)): cyl('tree_plate', rr, 0.05, (0.7, 0.75, z), ORANGE if rr > 0.2 else VOLT, parent=r)
    return r

def dumbbells():  # 2-tier dumbbell rack (2x1 cells): green frame, black dumbbells
    r = root('dumbbells')
    for x in (-0.85, 0.85):
        box('frame_leg', (0.08, 0.6, 0.08), (x, 0, 0.04), SLATE, bw=0.01, parent=r)
        box('frame_post', (0.08, 0.08, 0.85), (x, 0.15, 0.45), SLATE, bw=0.01, parent=r)
        box('frame_post', (0.08, 0.08, 0.55), (x, -0.15, 0.3), SLATE, bw=0.01, parent=r)
    for y, z in ((-0.15, 0.55), (0.15, 0.85)): box('frame_tier', (1.8, 0.28, 0.05), (0, y, z), SLATE, bw=0.01, parent=r)
    for row, (y, z) in enumerate(((-0.15, 0.55), (0.15, 0.85))):
        for i in range(6):
            x = -0.7 + i * 0.28; s = 0.06 + 0.012 * i + 0.01 * row
            cyl('handle', 0.018, 0.22, (x, y, z + 0.1), STEEL, rot=(90, 0, 0), parent=r)
            for e in (-0.1, 0.1):
                cyl('bell', s, 0.07, (x, y + e, z + 0.1), RUBBER, rot=(90, 0, 0), parent=r, verts=6)
    return r

def mirror():  # wall mirror (2 cells wide), green trim
    r = root('mirror')
    box('glass', (1.8, 0.03, 1.6), (0, 0, 1.2), WHITE, bw=0, parent=r)
    for z in (0.37, 2.03): box('frame_trim', (1.9, 0.06, 0.06), (0, 0, z), SLATE, bw=0.01, parent=r)
    for x in (-0.93, 0.93): box('frame_trim', (0.06, 0.06, 1.72), (x, 0, 1.2), SLATE, bw=0.01, parent=r)
    return r

def bench():  # flat bench (2x1): dark pad on green legs
    r = root('bench')
    box('pad', (1.3, 0.34, 0.12), (0, 0, 0.5), RUBBER, bw=0.04, parent=r)
    box('frame_spine', (1.1, 0.08, 0.08), (0, 0, 0.38), SLATE, bw=0.01, parent=r)
    for x in (-0.5, 0.5):
        box('frame_leg', (0.08, 0.08, 0.38), (x, 0, 0.2), SLATE, bw=0.01, parent=r)
        box('frame_foot', (0.1, 0.5, 0.06), (x, 0, 0.03), SLATE, bw=0.01, parent=r)
    return r

def plates():  # plate tree (1 cell) + a small floor stack: green / violet / yellow / red / dark
    r = root('plates')
    box('frame_base', (0.7, 0.7, 0.06), (0, 0, 0.03), SLATE, bw=0.01, parent=r)
    cyl('handle', 0.04, 1.1, (0, 0, 0.6), STEEL, parent=r)
    for (dx, dy, z), (kind, rr) in zip(((0, -0.12, 0.35), (0, 0.12, 0.35), (0, -0.12, 0.75), (0, 0.12, 0.75)),
                                      (('dplate', 0.3), ('gplate', 0.3), ('vplate', 0.22), ('yplate', 0.22))):
        cyl('handle', 0.025, 0.2, (dx, dy * 1.4, z), STEEL, rot=(90, 0, 0), parent=r)
        for k in range(2): cyl(kind, rr, 0.05, (dx, dy + (0.05 * k if dy > 0 else -0.05 * k), z), RUBBER, rot=(90, 0, 0), parent=r)
    for k, kind in enumerate(('rplate', 'vplate', 'gplate')): cyl(kind, 0.24 - k * 0.04, 0.05, (0.55, -0.45, 0.025 + k * 0.05), RUBBER, parent=r)
    return r

def torus(name, R, r, loc, m, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=[math.radians(a) for a in rot]); o = bpy.context.active_object
    o.name = name; o.data.materials.append(m); bpy.ops.object.shade_smooth(); o.parent = parent; return o

# Part names choose the sprite colour in iso_sprite.py (frame = lime, pad/bell/plate/mat = dark, v/y/r/gplate = violet/yellow/red/lime).
def mats():  # stretch area (2x2): two flat mats, a rolled mat, a foam roller
    r = root('mats')
    box('vplate_mat', (0.62, 1.6, 0.04), (-0.4, 0, 0.02), RUBBER, bw=0.01, parent=r)
    box('gplate_mat', (0.62, 1.6, 0.04), (0.35, 0.05, 0.02), RUBBER, bw=0.01, parent=r)
    cyl('vplate_roll', 0.13, 0.6, (0.4, -0.65, 0.13), RUBBER, rot=(0, 90, 0), parent=r)
    cyl('rplate_roller', 0.09, 0.45, (-0.55, 0.75, 0.09), RUBBER, rot=(0, 90, 0), parent=r)
    return r

def cable():  # cable machine (2x2): two towers, weight stacks, pulleys, handles
    r = root('cable')
    box('mat', (1.9, 1.0, 0.05), (0, 0.3, 0.025), RUBBER, bw=0.01, parent=r)
    for x in (-0.75, 0.75):
        box('frame_post', (0.1, 0.1, 2.2), (x, 0.55, 1.1), SLATE, bw=0.015, parent=r)
        box('frame_post', (0.1, 0.1, 2.2), (x, 0.15, 1.1), SLATE, bw=0.015, parent=r)
        box('frame_top', (0.1, 0.5, 0.1), (x, 0.35, 2.2), SLATE, bw=0.015, parent=r)
        for k in range(8): box('plate_stack', (0.28, 0.22, 0.07), (x, 0.35, 0.12 + k * 0.08), RUBBER, bw=0.01, parent=r)
        cyl('collar_rod', 0.015, 1.5, (x, 0.35, 1.3), STEEL, parent=r)
        cyl('collar_pulley', 0.07, 0.04, (x, 0.05, 1.9), STEEL, rot=(0, 90, 0), parent=r)
        cyl('jhook_cable', 0.008, 1.2, (x, 0.0, 1.3), RUBBER, parent=r)
        box('yplate_grip', (0.16, 0.05, 0.05), (x, -0.02, 0.7), RUBBER, bw=0.015, parent=r)
    box('frame_beam', (1.6, 0.1, 0.1), (0, 0.35, 2.2), SLATE, bw=0.015, parent=r)
    return r

def pullup():  # pull-up station (1x1): two posts, bar, dip handles, feet
    r = root('pullup')
    for x in (-0.38, 0.38):
        box('frame_post', (0.09, 0.09, 2.3), (x, 0, 1.15), SLATE, bw=0.015, parent=r)
        box('frame_foot', (0.12, 0.8, 0.07), (x, 0, 0.035), SLATE, bw=0.01, parent=r)
        box('pad_dip', (0.07, 0.35, 0.07), (x, -0.25, 1.2), RUBBER, bw=0.02, parent=r)
    cyl('collar_bar', 0.03, 0.95, (0, 0, 2.25), STEEL, rot=(0, 90, 0), parent=r)
    box('pad_back', (0.6, 0.06, 0.4), (0, 0.06, 1.35), RUBBER, bw=0.02, parent=r)
    return r

def bike():  # spin bike (1x1): base, flywheel, post, seat, bars
    r = root('bike')
    box('frame_base', (0.12, 0.8, 0.06), (0, 0, 0.03), SLATE, bw=0.01, parent=r)
    box('frame_cross', (0.5, 0.1, 0.06), (0, 0.32, 0.03), SLATE, bw=0.01, parent=r); box('frame_cross', (0.5, 0.1, 0.06), (0, -0.32, 0.03), SLATE, bw=0.01, parent=r)
    cyl('plate_fly', 0.26, 0.08, (0, -0.25, 0.4), RUBBER, rot=(0, 90, 0), parent=r); torus('gplate_rim', 0.25, 0.025, (0, -0.25, 0.4), RUBBER, rot=(0, 90, 0), parent=r)
    box('frame_body', (0.1, 0.55, 0.1), (0, 0.0, 0.55), SLATE, rot=(35, 0, 0), bw=0.015, parent=r)
    box('frame_seatpost', (0.08, 0.08, 0.5), (0, 0.22, 0.75), SLATE, bw=0.01, parent=r); box('pad_seat', (0.18, 0.3, 0.08), (0, 0.24, 1.02), RUBBER, bw=0.03, parent=r)
    box('frame_stem', (0.08, 0.08, 0.6), (0, -0.28, 0.85), SLATE, bw=0.01, parent=r)
    cyl('collar_bars', 0.025, 0.45, (0, -0.32, 1.15), STEEL, rot=(0, 90, 0), parent=r)
    return r

def treadmill():  # treadmill (2x2): deck, belt, rails, console
    r = root('treadmill')
    box('mat_deck', (0.75, 1.8, 0.16), (0, 0.1, 0.08), RUBBER, bw=0.02, parent=r)
    box('pad_belt', (0.55, 1.6, 0.02), (0, 0.15, 0.17), RUBBER, bw=0, parent=r)
    for x in (-0.36, 0.36):
        box('frame_up', (0.07, 0.07, 1.15), (x, -0.72, 0.65), SLATE, bw=0.01, parent=r)
        box('frame_rail', (0.06, 0.45, 0.06), (x, -0.52, 1.1), SLATE, bw=0.01, parent=r)
    box('pad_console', (0.8, 0.22, 0.32), (0, -0.78, 1.3), RUBBER, rot=(-25, 0, 0), bw=0.03, parent=r)
    box('glass_screen', (0.5, 0.02, 0.18), (0, -0.68, 1.33), WHITE, rot=(-25, 0, 0), bw=0, parent=r)
    box('gplate_strip', (0.04, 1.6, 0.03), (0.3, 0.15, 0.17), RUBBER, bw=0, parent=r); box('gplate_strip', (0.04, 1.6, 0.03), (-0.3, 0.15, 0.17), RUBBER, bw=0, parent=r)
    return r

def kettlebells():  # kettlebell shelf (1x1): two tiers, four coloured bells
    r = root('kettlebells')
    for x in (-0.38, 0.38): box('frame_side', (0.06, 0.5, 0.8), (x, 0, 0.4), SLATE, bw=0.01, parent=r)
    for z in (0.08, 0.5): box('frame_shelf', (0.8, 0.5, 0.05), (0, 0, z), SLATE, bw=0.01, parent=r)
    for (x, z), kind in zip(((-0.18, 0.1), (0.18, 0.1), (-0.18, 0.52), (0.18, 0.52)), ('dplate_kb', 'rplate_kb', 'vplate_kb', 'yplate_kb')):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.13, location=(x, 0, z + 0.14)); o = bpy.context.active_object; o.name = kind; o.scale.z = 0.9
        o.data.materials.append(RUBBER); bpy.ops.object.shade_smooth(); o.parent = r
        torus('bell_h', 0.08, 0.02, (x, 0, z + 0.3), RUBBER, rot=(90, 0, 0), parent=r)
    return r

def platform():  # lifting platform (3x3): rubber border, wood centre, loaded barbell on the floor
    r = root('platform')
    box('mat_border', (2.8, 2.8, 0.06), (0, 0, 0.03), RUBBER, bw=0.01, parent=r)
    box('wood_top', (1.2, 2.7, 0.065), (0, 0, 0.035), WOOD, bw=0.005, parent=r)
    cyl('collar_bar', 0.025, 2.3, (0, 0.2, 0.3), STEEL, rot=(0, 90, 0), parent=r)
    for x in (-0.95, 0.95):
        cyl('gplate_big', 0.28, 0.08, (x, 0.2, 0.3), RUBBER, rot=(0, 90, 0), parent=r)
        cyl('rplate_mid', 0.22, 0.06, (x + (0.08 if x > 0 else -0.08), 0.2, 0.3), RUBBER, rot=(0, 90, 0), parent=r)
        cyl('collar_c', 0.04, 0.05, (x + (0.14 if x > 0 else -0.14), 0.2, 0.3), STEEL, rot=(0, 90, 0), parent=r)
    return r

PIECES = {'desk': desk, 'rack': rack, 'dumbbells': dumbbells, 'mirror': mirror, 'bench': bench, 'plates': plates, 'mats': mats, 'cable': cable,
          'pullup': pullup, 'bike': bike, 'treadmill': treadmill, 'kettlebells': kettlebells, 'platform': platform}
os.makedirs(OUT, exist_ok=True)
roots = {n: f() for n, f in PIECES.items()}
for n, r in roots.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in [r] + list(r.children_recursive): o.select_set(True)
    bpy.ops.export_scene.fbx(filepath=os.path.join(OUT, n + '.fbx'), use_selection=True, apply_scale_options='FBX_SCALE_ALL', axis_forward='-Z', axis_up='Y',
                             bake_space_transform=True, use_mesh_modifiers=True, object_types={'EMPTY', 'MESH'}, mesh_smooth_type='FACE', add_leaf_bones=False)
    print('wrote', n)

if PREVIEW:  # side-by-side look check
    roots['desk'].location.x = -1.6; roots['rack'].location.x = 1.6
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 6.5; cam.location = (7, -7, 6); cam.rotation_euler = (math.radians(58), 0, math.radians(45))
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3.5; sun.rotation_euler = (math.radians(50), 0, math.radians(30)); sc.collection.objects.link(sun)
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 0.8
    try: sc.render.engine = 'BLENDER_EEVEE'
    except TypeError: pass
    sc.render.resolution_x, sc.render.resolution_y = 900, 600; sc.render.filepath = PREVIEW; bpy.ops.render.render(write_still=True); print('preview', PREVIEW)
