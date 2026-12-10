# 3D avatar pictures (man, woman) for the "Who's training?" picker. Same shapes and colours as the
# town avatar in src/screens/Town3D.jsx, untrained sizes, rendered on a transparent PNG.
# blender -b --factory-startup --python assets-src/avatars3d.py -- public/avatars 384
import bpy, math, os, sys

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, PX = os.path.abspath(argv[0]), int(argv[1]) if len(argv) > 1 else 384
os.makedirs(OUT, exist_ok=True)

def mat(hexv, rough=0.6):
    m = bpy.data.materials.new(hex(hexv)); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    c = [((hexv >> s & 255) / 255) ** 2.2 for s in (16, 8, 0)]
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough
    return m

def done(o, m, sc=(1, 1, 1)):
    o.data.materials.append(m); o.scale = sc
    bpy.ops.object.shade_smooth(); return o

# three.js y-up (x, y, z) -> Blender z-up (x, -z, y)
def sphere(r, m, x, y, z, sc=(1, 1, 1), half=False):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, -z, y), segments=24, ring_count=12)
    o = bpy.context.active_object
    if half:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.bisect(plane_co=(x, -z, y), plane_no=(0, 0, 1), clear_inner=True); bpy.ops.object.mode_set(mode='OBJECT')
    return done(o, m, sc)

def capsule(r, length, m, x, y, z, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, -z, y), segments=20, ring_count=12)
    o = bpy.context.active_object
    for v in o.data.vertices:  # stretch the sphere's middle into a capsule
        v.co.z += math.copysign(length / 2, v.co.z) if abs(v.co.z) > 1e-6 else 0
    return done(o, m, sc)

def box(w, h, d, m, x, y, z):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, -z, y)); o = bpy.context.active_object
    o.scale = (w, d, h); o.data.materials.append(m)
    bev = o.modifiers.new('b', 'BEVEL'); bev.width = 0.02; bev.segments = 3
    return o

for who in ('man', 'woman'):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    woman = who == 'woman'
    skin, shirt, shorts, hair = mat(0xd9a77c), mat(0xa6e07a), mat(0x0f5c45), mat(0x2b1e16, 0.8)
    dark, white, cheek, lip = mat(0x2b2e33), mat(0xffffff, 0.2), mat(0xf08a7a), mat(0x8a3a2a)
    sh = 0.17 if woman else 0.2
    capsule(0.17 * (0.92 if woman else 1), 0.32, shirt, 0, 1.0, 0, (1, 0.7, 1))
    capsule(0.13, 0.12, shorts, 0, 0.72, 0, (1, 0.75, 1))
    sphere(0.15, skin, 0, 1.43, 0)
    for s in (-1, 1):
        sphere(0.022, dark, s * 0.05, 1.45, 0.13); sphere(0.008, white, s * 0.05 + 0.008, 1.46, 0.15)
        b = box(0.05, 0.012, 0.02, hair, s * 0.055, 1.5, 0.135); b.rotation_euler.y = s * 0.15
        sphere(0.02, cheek, s * 0.085, 1.39, 0.115, (1, 0.4, 1)); sphere(0.035, skin, s * 0.15, 1.43, 0)
        sphere(0.075, shirt, s * (sh + 0.05), 1.18, 0)
        capsule(0.055, 0.22, skin, s * (sh + 0.05), 0.98, 0); capsule(0.048, 0.2, skin, s * (sh + 0.05), 0.73, 0)
        capsule(0.075, 0.32, skin, s * 0.09, 0.42, 0)
        box(0.12, 0.08, 0.22, white, s * 0.09, 0.06, 0.04); box(0.125, 0.025, 0.225, dark, s * 0.09, 0.02, 0.04)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.03, minor_radius=0.008, location=(0, -0.14, 1.385))
    t = bpy.context.active_object; t.rotation_euler.x = math.pi / 2; t.data.materials.append(lip)
    for v in t.data.vertices:  # keep the lower half: a smile
        if v.co.y > 0.004: v.co.y = 0.004
    sphere(0.155, hair, 0, 1.46, -0.01, half=True)
    if woman: capsule(0.05, 0.2, hair, 0, 1.34, -0.15)

    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.85
    cam.location = (1.6, -3.6, 0.82); cam.rotation_euler = (math.radians(88), 0, math.radians(24))
    for loc, e in (((-2, -4, 4), 450), ((3, -2, 2), 150), ((0, 3, 4), 400)):
        L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.size = 3
        lo = bpy.data.objects.new('l', L); sc.collection.objects.link(lo); lo.location = loc
        from mathutils import Vector
        lo.rotation_euler = (Vector((0, 0, 0.8)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 0.35
    for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
        try: sc.render.engine = e; break
        except TypeError: pass
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = PX
    sc.view_settings.view_transform = 'Standard'
    sc.render.filepath = os.path.join(OUT, who + '.png'); bpy.ops.render.render(write_still=True)
    print('wrote', sc.render.filepath)
