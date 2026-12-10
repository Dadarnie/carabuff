# Kara head portraits, one per voice (gentle, normal, savage), from the same 3D model as the Home screen.
# Adds brows, eyelids and a mouth on top of public/models/kara.glb, then renders the head on a transparent PNG.
# blender -b --factory-startup --python assets-src/kara_faces.py -- public/kara 512
# App icon mode: add 'icon' as a 3rd arg -> Android launcher icons (adaptive + legacy + round) and PWA icons.
import bpy, math, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, PX = os.path.abspath(argv[0]), int(argv[1]) if len(argv) > 1 else 512
HERE = os.path.dirname(os.path.abspath(__file__))
GLB = os.path.join(HERE, '..', 'public', 'models', 'kara.glb')

def mat(name, hexc, rough=0.5, emit=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    c = tuple(((int(hexc[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5))
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough
    return m

def capsule(name, a, b, r, m):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.active_object; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    for p in (a, b):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=16, ring_count=8)
        bpy.context.active_object.data.materials.append(m); bpy.context.active_object['face'] = 1
    o.data.materials.append(m); o['face'] = 1
    return o

def arc(name, cx, z, y, w, bend, r, m, n=9):
    # a curved tube across x: bend > 0 = smile (ends up), < 0 = frown
    pts = [(cx + w * (t / (n - 1) - 0.5), y, z + bend * (2 * t / (n - 1) - 1) ** 2) for t in range(n)]
    for p, q in zip(pts, pts[1:]): capsule(name, p, q, r, m)

def lid(x, z_top, tilt, m):
    # upper eyelid in fur colour: a flattened sphere sitting over the top of the eye, tilted (radians)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, location=(x, -0.3, z_top), segments=24, ring_count=12)
    o = bpy.context.active_object; o.scale = (1.15, 0.55, 0.62); o.rotation_euler = (0, tilt, 0)
    o.data.materials.append(m); o['face'] = 1

FACES = {
    # brow: (inner z, outer z), lid: eyelid z (None = open) and tilt, mouth: (bend, width)
    'gentle': dict(brow=(2.085, 2.06), lid=None, mouth=(0.03, 0.2)),
    'normal': dict(brow=(2.06, 2.075), lid=None, mouth=(0.012, 0.18)),
    'savage': dict(brow=(2.005, 2.09), lid=(2.035, 0.35), mouth=(-0.018, 0.2)),
    'sad': dict(brow=(2.095, 2.045), lid=None, mouth=(-0.022, 0.18)),
    'resting': dict(brow=(2.06, 2.06), lid=(1.975, 0.0), mouth=(0.01, 0.14)),
}

ICON = len(argv) > 2 and argv[2] == 'icon'
for mood, f in FACES.items():
    if ICON and mood != 'gentle': continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=GLB)
    for o in list(sc.objects):
        if o.type == 'MESH' and o.name == 'Cube': bpy.data.objects.remove(o)
    ink, fur = mat('ink', '#1E2128', 0.6), mat('fur', '#4A4E55', 0.7)
    for s in (-1, 1):
        inner, outer = (s * 0.07, -0.345, f['brow'][0]), (s * 0.24, -0.3, f['brow'][1])
        capsule('brow', inner, outer, 0.026, ink)
        if f['lid']: lid(s * 0.15, f['lid'][0], -s * f['lid'][1], fur)
    arc('mouth', 0, 1.665, -0.405, f['mouth'][1], f['mouth'][0], 0.014, ink)

    # head only: hide everything below the neck (arms, and the body under z 1.5)
    for o in list(sc.objects):
        if o.type == 'MESH' and o.name.startswith('KaraArm') or o.name.startswith('KaraFore'): o.hide_render = True
    bpy.ops.mesh.primitive_plane_add(size=0.01)  # keep a selection for the bisect below
    body = bpy.data.objects['KaraBody']; bpy.context.view_layer.objects.active = body
    for o in sc.objects: o.select_set(o is body)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.bisect(plane_co=(0, 0, 1.52), plane_no=(0, 0, 1), clear_inner=True, use_fill=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    # portrait only: a big round dome of a skull (like the reference art) that hides the horn roots.
    # Horns are found by their material and keep their original shape and place.
    C = Vector((0, -0.05, 1.9)); K = Vector((1.25, 1.15, 1.22))
    def grow(w):
        f = max(0.0, min(1.0, (w.z - 1.55) / 0.2))  # fade in above the neck
        k = Vector((1 + (K.x - 1) * f, 1 + (K.y - 1) * f, 1 + (K.z - 1) * f))
        return C + (w - C) * k
    for o in [o for o in sc.objects if o.type == 'MESH' and not o.hide_render]:
        mw = o.matrix_world; inv = mw.inverted(); me = o.data
        horn = set()
        if o.name == 'KaraBody':
            hm = {i for i, m in enumerate(me.materials) if m and 'horn' in m.name.lower()}
            for poly in me.polygons:
                if poly.material_index in hm: horn.update(poly.vertices)
        for v in me.vertices:
            if v.index not in horn: v.co = inv @ grow(mw @ v.co)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.6
    cam.location = (0, -4, 2.12); cam.rotation_euler = (math.radians(88), 0, 0)
    for loc, e in (((-2, -4, 4), 450), ((3, -2, 2), 150), ((0, 3, 4), 400)):
        L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.size = 3
        lo = bpy.data.objects.new('l', L); sc.collection.objects.link(lo); lo.location = loc
        lo.rotation_euler = (Vector((0, 0, 2)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 0.35
    for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
        try: sc.render.engine = e; break
        except TypeError: pass
    try: sc.eevee.taa_render_samples = 64
    except Exception: pass
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = PX
    try: sc.view_settings.view_transform = 'Standard'
    except TypeError: pass
    os.makedirs(OUT, exist_ok=True)
    if not ICON:
        sc.render.filepath = os.path.join(OUT, f'kara-{mood}.png')
        bpy.ops.render.render(write_still=True)
        print('wrote', sc.render.filepath)
        continue
    # ---- App icon ----
    VOLT = (0.578, 1.0, 0.0, 1)  # #C8FF00 in linear
    def shot(path, px, ortho, backdrop=None):
        for o in [o for o in sc.objects if o.name.startswith('Backdrop')]: bpy.data.objects.remove(o)
        if backdrop:
            if backdrop == 'disc': bpy.ops.mesh.primitive_circle_add(vertices=128, radius=ortho / 2, fill_type='NGON', location=(0, 1.5, cam.location.z))
            else: bpy.ops.mesh.primitive_plane_add(size=ortho * 1.2, location=(0, 1.5, cam.location.z))
            b = bpy.context.active_object; b.name = 'Backdrop'; b.rotation_euler = (math.radians(90), 0, 0)
            m = bpy.data.materials.new('bd'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
            em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = VOLT; em.inputs['Strength'].default_value = 1
            out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], out.inputs[0]); b.data.materials.append(m)
        cam.data.ortho_scale = ortho; sc.render.resolution_x = sc.render.resolution_y = px
        sc.render.filepath = path; bpy.ops.render.render(write_still=True); print('wrote', path)
    def scaled(src, dst, px):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        im = bpy.data.images.load(src); im.scale(px, px); im.filepath_raw = dst; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im); print('wrote', dst)
    tmp = os.path.join(OUT, '_icon')
    shot(tmp + '_fg.png', 432, 2.5)              # adaptive foreground: head inside the 66/108 safe zone
    shot(tmp + '_sq.png', 512, 1.95, 'square')   # legacy square + PWA
    shot(tmp + '_rd.png', 192, 1.95, 'disc')     # legacy round
    RES = os.path.join(HERE, '..', 'android', 'app', 'src', 'main', 'res')
    for d, n in (('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)):
        scaled(tmp + '_fg.png', os.path.join(RES, 'mipmap-' + d, 'ic_launcher_foreground.png'), int(108 * n))
        scaled(tmp + '_sq.png', os.path.join(RES, 'mipmap-' + d, 'ic_launcher.png'), int(48 * n))
        scaled(tmp + '_rd.png', os.path.join(RES, 'mipmap-' + d, 'ic_launcher_round.png'), int(48 * n))
    PUB = os.path.join(HERE, '..', 'public', 'icons')
    scaled(tmp + '_sq.png', os.path.join(PUB, 'icon-512.png'), 512)
    scaled(tmp + '_sq.png', os.path.join(PUB, 'icon-192.png'), 192)
    for t in ('_fg', '_sq', '_rd'): os.remove(tmp + t + '.png')
