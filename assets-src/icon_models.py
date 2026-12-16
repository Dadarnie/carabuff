# Blender (background): model the Home HUD icons as multi-part objects, one FBX each (owner, 2026-12-11).
# Part names carry the colour role read by iso_clay.py. System (owner, 2026-12-11): dark base + lime (acc) on every icon, plus one
# natural accent per object: gold (coins, trophies), fire orange->red (streak), sky (water, cardio, plan), body = violet (check-in, gems).
# Neutrals: dark, light (steel), white. Flame inner parts: org, yel. Disc icons are modelled facing +Z, upright ones facing -Y; save() turns them to the iso camera.
# Run: blender -b --factory-startup --python assets-src/icon_models.py -- <out_dir>
import bpy, bmesh, sys, math, os
from mathutils import Euler, Vector
OUT = sys.argv[sys.argv.index('--') + 1]; os.makedirs(OUT, exist_ok=True)
R = math.radians
FACE = Euler((R(62), 0, R(45)))   # disc front (+Z) turned almost to the camera
UP = Euler((0, 0, R(45)))         # upright front (-Y) turned to the camera
sc = None

def done(o, name, loc, rot, scale):
    o.name = name; o.scale = scale; o.rotation_euler = [R(a) for a in rot]; o.location = loc; return o
def add(kind, name, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), **kw):
    getattr(bpy.ops.mesh, 'primitive_' + kind + '_add')(**kw); return done(bpy.context.active_object, name, loc, rot, scale)
def cyl(name, r, depth, z=0, loc=None, rot=(0, 0, 0), n=48):
    return add('cylinder', name, loc or (0, 0, z), (r, r, depth / 2), rot, vertices=n)
def ring(name, R_, r, z=0, loc=None, rot=(0, 0, 0)):
    return add('torus', name, loc or (0, 0, z), (1, 1, 1), rot, major_radius=R_, minor_radius=r, major_segments=48, minor_segments=16)
def box(name, size, loc=(0, 0, 0), rot=(0, 0, 0)):
    return add('cube', name, loc, [s / 2 for s in size], rot)
def prism(name, pts, depth, z=0):  # flat 2D outline extruded along +Z
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x, y, z)) for x, y in pts])
    g = bmesh.ops.extrude_face_region(bm, geom=[f])['geom']
    bmesh.ops.translate(bm, vec=(0, 0, depth), verts=[v for v in g if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def tear(name, r, h, lean=0.0, wave=0.0, flat=1.0, loc=(0, 0, 0), rot=(0, 0, 0)):  # teardrop: round bottom, pointed top
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=28, radius=1); o = bpy.context.active_object
    for v in o.data.vertices:
        x, y, z = v.co; hr = math.hypot(x, y)
        p = math.sqrt(max(0, 1 - z * z)) if z <= 0 else (1 - z) ** 1.25
        if hr > 1e-6: x, y = x / hr * p, y / hr * p
        zz = z * (h if z > 0 else 1); t = max(z, 0)
        x += lean * t * t + wave * math.sin(t * math.pi * 1.6) * t
        v.co = (x * r, y * r * flat, zz * r)
    return done(o, name, loc, rot, (1, 1, 1))
def save(n, turn):
    bpy.context.view_layer.update()  # matrix_world is stale for the last part until the depsgraph updates
    for o in bpy.context.scene.objects: o.matrix_world = turn.to_matrix().to_4x4() @ o.matrix_world
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.export_scene.fbx(filepath=os.path.join(OUT, n + '.fbx'), use_selection=True); bpy.ops.object.delete()
def star(r1, r2, n=5): return [((r1 if i % 2 == 0 else r2) * math.sin(i * math.pi / n), (r1 if i % 2 == 0 else r2) * math.cos(i * math.pi / n)) for i in range(2 * n)]

bpy.ops.wm.read_factory_settings(use_empty=True)

# Iron: bumper plate, dark rubber, violet inner ring, lime hub, steel sleeve hole
cyl('dark_plate', 0.5, 0.16); cyl('acc_ring', 0.36, 0.2); cyl('dark_groove', 0.27, 0.22); cyl('light_hub', 0.19, 0.26)
cyl('light_sleeve', 0.08, 0.3); cyl('dark_hole', 0.05, 0.32)
for a in (30, 150, 270): box('dark_grip', (0.16, 0.05, 0.03), (0.43 * math.cos(R(a)), 0.43 * math.sin(R(a)), 0.08), (0, 0, a + 90))
save('iron', FACE)

# Coins: gold coin, darker rim, raised star
cyl('gold2_rim', 0.46, 0.1); cyl('gold_face', 0.38, 0.13); ring('gold2_bead', 0.38, 0.025, 0.065)
prism('gold_star', star(0.22, 0.095), 0.05, 0.06)
save('coin', FACE)

# Home: hex dumbbell, knurled steel handle, lime collars
for s in (-1, 1):
    add('cylinder', 'dark_head', (s * 0.36, 0, 0), (0.24, 0.24, 0.1), (0, 90, 0), vertices=6)
    add('cylinder', 'acc_band', (s * 0.36, 0, 0), (0.245, 0.245, 0.035), (0, 90, 0), vertices=6)
    cyl('dark_collar', 0.1, 0.06, loc=(s * 0.235, 0, 0), rot=(0, 90, 0))
cyl('light_handle', 0.055, 0.42, rot=(0, 90, 0))
for i in range(7): ring('dark_knurl', 0.056, 0.008, loc=(-0.15 + i * 0.05, 0, 0), rot=(0, 90, 0))
save('dumbbell', Euler((R(-12), 0, R(20))))

# Streak: real flame, red outer, orange middle, yellow core, two side licks
tear('fire_flame', 0.3, 2.8, lean=0.05, wave=0.16, flat=0.75, loc=(0, 0, 0.3))
tear('org_flame', 0.2, 2.4, lean=-0.04, wave=-0.08, flat=0.45, loc=(0.02, -0.17, 0.24))
tear('yel_core', 0.11, 2.1, flat=0.4, loc=(0.03, -0.24, 0.15))
tear('fire_lick', 0.13, 2.0, lean=-0.35, loc=(-0.27, 0.02, 0.15), rot=(0, -15, 0))
tear('fire_lick2', 0.1, 1.9, lean=0.3, loc=(0.27, -0.03, 0.12), rot=(0, 15, 0))
save('flame', UP)

# Build: hammer, lime head with dark faces, violet handle, dark grip wraps, lime end cap
box('acc_head', (0.56, 0.2, 0.2), (0, 0, 0.78))
for s in (-1, 1): cyl('dark_face', 0.105, 0.06, loc=(s * 0.3, 0, 0.78), rot=(0, 90, 0))
cyl('light_handle', 0.055, 0.7, z=0.35); cyl('dark_grip', 0.065, 0.26, z=0.16)
for i in range(3): ring('acc_wrap', 0.066, 0.012, z=0.07 + i * 0.09)
cyl('dark_cap', 0.07, 0.04, z=0.02)
save('hammer', UP)

# Activity: target with a dart, violet/steel rings, lime bullseye
cyl('red_t1', 0.48, 0.1); cyl('white_t2', 0.37, 0.12); cyl('red_t3', 0.26, 0.14); cyl('white_t4', 0.15, 0.16); cyl('acc_eye', 0.07, 0.18)
dart = Euler((R(-35), R(20), 0))
for name, r, d, z in (('light_tip', 0.015, 0.1, 0.12), ('dark_shaft', 0.025, 0.36, 0.33)):
    o = cyl(name, r, d, loc=(0, 0, 0)); o.location = dart.to_matrix() @ Vector((0, 0, z)); o.rotation_euler = dart
for a in (0, 120, 240):
    o = box('acc_fin', (0.012, 0.11, 0.14)); o.rotation_euler = dart; o.rotation_euler.rotate_axis('Z', R(a))
    o.location = dart.to_matrix() @ (Euler((0, 0, R(a))).to_matrix() @ Vector((0, 0.05, 0)) + Vector((0, 0, 0.5)))
save('target', FACE)

# Plan: calendar, violet header, steel page, dark binder rings, lime tick
box('white_page', (0.66, 0.12, 0.6), (0, 0, 0.3)); box('sky_head', (0.68, 0.14, 0.18), (0, 0, 0.64))
for x in (-0.18, 0.18): add('torus', 'dark_bind', (x, 0, 0.74), (1, 1, 1), (0, 90, 0), major_radius=0.07, minor_radius=0.02)
box('acc_tick1', (0.09, 0.04, 0.22), (-0.115, -0.07, 0.255), (0, -45, 0)); box('acc_tick2', (0.09, 0.04, 0.4), (0.085, -0.07, 0.335), (0, 40, 0))
save('calendar', UP)

# Check in: kettlebell, violet body, dark handle, lime label, dark base
add('uv_sphere', 'body_bell', (0, 0, 0.32), (0.33, 0.33, 0.3), segments=96, ring_count=64)
cyl('dark_base', 0.22, 0.06, z=0.04); add('torus', 'dark_handle', (0, 0, 0.62), (1, 1, 1.15), (90, 0, 0), major_radius=0.2, minor_radius=0.055)
cyl('acc_label', 0.13, 0.04, loc=(0, -0.3, 0.32), rot=(90, 0, 0)); cyl('dark_dot', 0.05, 0.05, loc=(0, -0.31, 0.32), rot=(90, 0, 0))
save('kettlebell', UP)

# Log: stopwatch, violet case, dark face, lime hand + ticks, steel crown with lime button
cyl('sky_case', 0.44, 0.16); cyl('acc_bezel', 0.4, 0.18); cyl('dark_face', 0.34, 0.2)
for a in range(0, 360, 30): box('white_tick', (0.025, 0.07 if a % 90 == 0 else 0.04, 0.02), (0.28 * math.sin(R(a)), 0.28 * math.cos(R(a)), 0.105), (0, 0, -a))
box('acc_hand', (0.035, 0.24, 0.02), (0.05, 0.09, 0.115), (0, 0, -30)); cyl('acc_pin', 0.04, 0.24)
cyl('light_stem', 0.04, 0.12, loc=(0, 0.5, 0), rot=(90, 0, 0)); cyl('acc_button', 0.08, 0.08, loc=(0, 0.58, 0), rot=(90, 0, 0))
ring('light_loop', 0.07, 0.02, loc=(0, 0.66, 0), rot=(0, 90, 0))
cyl('dark_side', 0.04, 0.08, loc=(0.36, 0.36, 0), rot=(90, 0, -45))
save('stopwatch', FACE)

# Water: bottle, dark body, violet cap, lime spout, lime drop on the front
cyl('sky_bottle', 0.2, 0.62, z=0.31); cyl('dark_shoulder', 0.21, 0.1, z=0.58); cyl('dark_cap', 0.15, 0.14, z=0.69)
cyl('acc_spout', 0.06, 0.1, z=0.8); ring('acc_band', 0.205, 0.02, z=0.12)
tear('white_drop', 0.08, 1.8, flat=0.35, loc=(0, -0.205, 0.3))
save('bottle', UP)

# ---- HUD and check-in icons (owner, 2026-12-11) ----
def outline2d(name, pts, depth, z=0, turn=None): return prism(name, pts, depth, z)
def gearpts(r1, r2, n=8):
    out = []
    for i in range(n):
        a = i * 2 * math.pi / n; w = math.pi / n * 0.55
        for aa, r in ((a - w * 1.4, r2), (a - w * 0.8, r1), (a + w * 0.8, r1), (a + w * 1.4, r2)): out.append((r * math.cos(aa), r * math.sin(aa)))
    return out

# Search: steel lens ring, sky glass, dark handle
ring('light_lens', 0.3, 0.07, z=0.1); cyl('sky_glass', 0.27, 0.06, z=0.1)
h = Euler((0, 0, R(-45))); o = box('dark_handle', (0.13, 0.42, 0.13)); o.rotation_euler = h; o.location = h.to_matrix() @ Vector((0, -0.55, 0.1))
o = cyl('acc_ferrule', 0.09, 0.08, loc=(0, 0, 0), rot=(90, 0, 0)); o.rotation_euler = Euler((R(90), 0, R(-45))); o.location = h.to_matrix() @ Vector((0, -0.37, 0.1))
save('search', FACE)

# Bell: gold bell, darker rim, dark clapper, lime top loop
tear('gold_bell', 0.34, 1.25, loc=(0, 0, 0.3)); cyl('gold2_rim', 0.37, 0.07, z=0.08)
add('uv_sphere', 'dark_clapper', (0, -0.06, 0.02), (0.08, 0.08, 0.08), segments=24, ring_count=16)
ring('acc_loop', 0.07, 0.025, loc=(0, 0, 0.76), rot=(90, 0, 0))
save('bell', UP)

# Gear: steel gear, lime hub, dark hole
prism('light_gear', gearpts(0.4, 0.5), 0.16, -0.08); cyl('acc_hub', 0.2, 0.2); cyl('dark_hole', 0.09, 0.22)
save('gear', FACE)

# Quests: violet clipboard, white sheet, dark clip, lime ticks
box('body_board', (0.62, 0.08, 0.82), (0, 0, 0.41)); box('white_sheet', (0.5, 0.06, 0.66), (0, -0.03, 0.38))
box('dark_clip', (0.26, 0.1, 0.12), (0, -0.02, 0.8)); ring('light_clipring', 0.06, 0.02, loc=(0, -0.02, 0.88), rot=(90, 0, 0))
for i in range(3):
    zz = 0.58 - i * 0.18
    box('acc_t1', (0.05, 0.03, 0.09), (-0.17, -0.07, zz - 0.01), (0, -45, 0)); box('acc_t2', (0.05, 0.03, 0.15), (-0.12, -0.07, zz + 0.01), (0, 40, 0))
    box('dark_line', (0.22, 0.03, 0.035), (0.08, -0.07, zz))
save('clipboard', UP)

# Energy low: dark battery, one red cell
def battery(n, cells, role):
    box('dark_bat', (0.36, 0.3, 0.7), (0, 0, 0.35)); box('light_cap', (0.14, 0.14, 0.06), (0, 0, 0.73))
    for i in range(cells): box(role + '_cell', (0.26, 0.04, 0.13), (0, -0.15, 0.13 + i * 0.16))
    save(n, UP)
battery('battery_low', 1, 'red'); battery('battery', 3, 'acc')

# Energy high: gold lightning bolt
prism('gold_bolt', [(0.08, 0.5), (-0.24, -0.04), (-0.02, -0.04), (-0.12, -0.5), (0.24, 0.08), (0.02, 0.08)], 0.14, -0.07)
save('bolt', FACE)

# Nothing hurts: lime badge with a dark tick
cyl('acc_badge', 0.42, 0.14); ring('acc_rim', 0.42, 0.04)
box('dark_tk1', (0.09, 0.2, 0.06), (-0.11, -0.03, 0.08), (0, 0, 45)); box('dark_tk2', (0.09, 0.4, 0.06), (0.06, 0.05, 0.08), (0, 0, -35))
save('check', FACE)

# Something's sore: bandage strip with a pad
box('white_strip', (0.86, 0.3, 0.06), (0, 0, 0)); box('org_pad', (0.3, 0.24, 0.09), (0, 0, 0.02))
for x in (-0.3, -0.22, 0.22, 0.3):
    for y in (-0.07, 0.07): cyl('light_dot', 0.018, 0.08, loc=(x, y, 0.02))
o_turn = Euler((R(62), 0, R(45 + 20)))
save('bandage', o_turn)

# ---- cardio activity icons (Log cardio, 2026-12-11): sky = cardio accent, lime tie on each ----
def cone(name, r, depth, loc=(0, 0, 0), rot=(0, 0, 0), n=40, r2=0.0):
    return add('cone', name, loc, (1, 1, 1), rot, vertices=n, radius1=r, radius2=r2, depth=depth)
def ball(name, r, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0)):
    return add('uv_sphere', name, loc, [s * r for s in scale], rot, segments=48, ring_count=32, radius=1)
def tube(name, pts, r):  # a rope through points, as a mesh
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1); sp.use_endpoint_u = True; sp.order_u = 4
    for p, c in zip(sp.points, pts): p.co = (*c, 1)
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.convert(target='MESH'); return o
def shoe(col):  # sneaker along X, toe at +X
    box('white_sole', (0.98, 0.36, 0.11), (0, 0, 0.055)); box('dark_tread', (0.9, 0.3, 0.04), (0, 0, 0.0))
    ball(col + '_toe', 1, (0.2, 0, 0.15), (0.3, 0.17, 0.13)); box(col + '_upper', (0.55, 0.34, 0.3), (-0.17, 0, 0.24))
    ball(col + '_heel', 1, (-0.36, 0, 0.32), (0.14, 0.17, 0.2)); box('dark_tab', (0.06, 0.12, 0.16), (-0.5, 0, 0.42))
    for i, x in enumerate((-0.2, -0.08, 0.04)): box('acc_lace', (0.05, 0.36, 0.035), (x, 0, 0.4 - i * 0.03), (0, -18, 0))
shoe('sky'); save('walk', Euler((0, 0, R(30))))
shoe('org')
for i, z in enumerate((0.18, 0.3, 0.42)): box('acc_speed', (0.26 - i * 0.04, 0.05, 0.05), (-0.72 + i * 0.03, 0, z))
save('run', Euler((0, 0, R(30))))
# bike: dark tyres, steel hubs, lime frame, dark seat and bars (side view in XZ, front -Y)
for x in (-0.36, 0.36): ring('dark_tyre', 0.24, 0.05, loc=(x, 0, 0.29), rot=(90, 0, 0)); cyl('light_hub', 0.05, 0.08, loc=(x, 0, 0.29), rot=(90, 0, 0))
for a, b in (((-0.36, 0.29), (-0.02, 0.29)), ((-0.02, 0.29), (-0.12, 0.62)), ((-0.12, 0.62), (0.26, 0.62)), ((0.26, 0.62), (-0.02, 0.29)), ((0.36, 0.29), (0.26, 0.62)), ((-0.36, 0.29), (-0.12, 0.62))):
    d = (b[0] - a[0], b[1] - a[1]); L = math.hypot(*d)
    cyl('acc_frame', 0.028, L, loc=((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2), rot=(0, math.degrees(math.atan2(d[0], d[1])), 0), n=16)
box('dark_seat', (0.2, 0.09, 0.05), (-0.15, 0, 0.7)); cyl('dark_stem', 0.02, 0.14, loc=(0.29, 0, 0.7), n=12); box('dark_bar', (0.06, 0.22, 0.04), (0.31, 0, 0.78))
save('bike', UP)
# swim: goggles, sky lenses in dark rims, dark strap, white glints
for x in (-0.22, 0.22): ring('dark_rim', 0.17, 0.045, loc=(x, 0, 0)); cyl('sky_lens', 0.16, 0.06, loc=(x, 0, 0.01)); ball('white_glint', 0.04, (x - 0.06, 0.06, 0.05), (1, 1, 0.4))
box('dark_bridge', (0.12, 0.05, 0.05), (0, 0, 0)); ring('acc_strap', 0.55, 0.03, loc=(0, 0, -0.06))
save('swim', FACE)
# row: two crossed oars, steel shafts, sky blades, lime grips
for s in (-1, 1):
    a = s * 38
    cyl('light_shaft', 0.03, 1.15, loc=(0, 0, 0.5), rot=(0, a, 0), n=16)
    bx, bz = 0.46 * math.sin(R(a)), 0.5 + 0.46 * math.cos(R(a)); ball('sky_blade', 1, (bx, 0, bz), (0.1, 0.03, 0.2), (0, a, 0))
    gx, gz = -0.5 * math.sin(R(a)), 0.5 - 0.5 * math.cos(R(a)); cyl('acc_grip', 0.045, 0.16, loc=(gx, 0, gz), rot=(0, a, 0), n=16)
save('row', UP)
# rope: jump rope, sky handles with lime caps, dark rope loop
for x in (-0.36, 0.36): cyl('sky_handle', 0.06, 0.32, loc=(x, 0, 0.2), n=24); cyl('acc_cap', 0.07, 0.05, loc=(x, 0, 0.38), n=24); cyl('dark_end', 0.045, 0.04, loc=(x, 0, 0.02), n=24)
tube('dark_rope', [(-0.36, 0, 0.4), (-0.42, 0, 0.75), (-0.2, 0, 0.98), (0.2, 0, 0.98), (0.42, 0, 0.75), (0.36, 0, 0.4)], 0.022)
save('rope', UP)
# hike: two peaks, white snow caps, lime flag
cone('light_peak', 0.5, 0.85, (0.12, 0.08, 0.425)); cone('dark_peak', 0.36, 0.6, (-0.3, -0.04, 0.3))
cone('white_snow', 0.16, 0.27, (0.12, 0.08, 0.715)); cone('white_snow', 0.1, 0.17, (-0.3, -0.04, 0.515))
cyl('dark_pole', 0.012, 0.26, loc=(0.12, 0.08, 0.95), n=12); box('acc_flag', (0.16, 0.02, 0.1), (0.2, 0.08, 1.03))
save('hike', UP)
# ball (sports): orange basketball with dark seams
ball('org_ball', 0.45)
ring('dark_seam', 0.452, 0.014); ring('dark_seam', 0.452, 0.014, rot=(90, 0, 0)); ring('dark_seam', 0.452, 0.014, rot=(0, 90, 0))
save('ball', FACE)
# star (other): thick gold star, lime centre
prism('gold_star', star(0.48, 0.21), 0.14, 0.0); prism('gold2_back', star(0.5, 0.22), 0.06, -0.05); cyl('acc_dot', 0.08, 0.04, z=0.15)
save('star', FACE)
