# Blender (background): soft Pixar / Clash-of-Clans look-dev renders of Kara (EEVEE, Principled BSDF, 3-point studio light).
# Does not save the .blend. Body colours come from the baked kara_albedo.png (BodyUV), the face from face_<mood>.png
# (FaceUV); other pieces (headband, shorts hems) get flat Principled colours.
# Run: blender -b assets-src/kara_mixamo.blend -P assets-src/kara_lookdev.py -- <out_prefix> [mood]
import bpy, sys, os, math
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:]; OUT = os.path.abspath(ARGS[0]); MOOD = ARGS[1] if len(ARGS) > 1 else 'rest'
HERE = os.path.dirname(os.path.abspath(__file__)); K3D = os.path.join(HERE, '..', 'game', 'Assets', 'Resources', 'Models', 'Kara3D')
ROUGH = {'PBR_Material': 0.58, 'fur': 0.58, 'face': 0.58, 'leggings': 0.7, 'shorts': 0.72, 'belt': 0.45, 'lime': 0.6,
         'hoof': 0.45, 'horn': 0.48, 'ear_inner': 0.6}
FLAT = {'lime': 0x8CCB3A, 'shorts': 0x1F5E35, 'belt': 0x8CCB3A, 'leggings': 0x4C9A3A, 'ear_outer': 0x26292E, 'ear_inner': 0x3A3336}
def lin(h): return tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in [((h >> s) & 255) / 255 for s in (16, 8, 0)]) + (1,)

atlas = bpy.data.images.load(os.path.join(K3D, 'kara_albedo.png'), check_existing=False)
face = bpy.data.images.load(os.path.join(K3D, 'Face', 'face_%s.png' % MOOD), check_existing=False)
def principled(name, rough, base=None, image=None, uv=None, sheen=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0], out.inputs['Surface'])
    b.inputs['Roughness'].default_value = rough
    if sheen: b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Roughness'].default_value = 0.6
    if image:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = image; t.extension = 'EXTEND'
        u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = uv; nt.links.new(u.outputs[0], t.inputs[0])
        nt.links.new(t.outputs[0], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = lin(base)
    return m

body = bpy.data.objects['kara_master']
for i, slot in enumerate(body.material_slots):
    n = slot.material.name.split('.')[0]
    if n == 'face':   # shaded skin from the atlas, painted features layered on by the face texture's alpha
        m = principled('pbr_face', ROUGH['face'], image=atlas, uv='BodyUV', sheen=0.2); nt = m.node_tree   # same as the body, so no seam
        b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); base = b.inputs['Base Color'].links[0].from_socket
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = face; t.extension = 'EXTEND'
        u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = 'FaceUV'; nt.links.new(u.outputs[0], t.inputs[0])
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        nt.links.new(t.outputs['Alpha'], mx.inputs['Factor']); nt.links.new(base, mx.inputs[6]); nt.links.new(t.outputs['Color'], mx.inputs[7])
        nt.links.new(mx.outputs[2], b.inputs['Base Color']); body.material_slots[i].material = m
    else: body.material_slots[i].material = principled('pbr_' + n, ROUGH.get(n, 0.58), image=atlas, uv='BodyUV', sheen=0.2 if n in ('PBR_Material', 'fur') else 0)
for o in bpy.data.objects:
    if o.type == 'MESH' and o is not body:
        for i, slot in enumerate(o.material_slots):
            n = slot.material.name.split('.')[0] if slot.material else ''
            o.material_slots[i].material = principled('flat_' + n, ROUGH.get(n, 0.6), base=FLAT.get(n, 0x26292E))

sc = bpy.context.scene
try: sc.render.engine = 'BLENDER_EEVEE_NEXT'
except TypeError: sc.render.engine = 'BLENDER_EEVEE'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
sc.render.film_transparent = False
w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (0.82, 0.83, 0.85, 1); bg.inputs[1].default_value = 0.18
def area(name, loc, target, power, size, color):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = power; L.size = size; L.color = color
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area('key', (-2.2, -3.0, 2.8), (0, 0, 1.2), 420, 2.2, (1.0, 0.95, 0.88))     # warm key, front-left, high
area('fill', (2.6, -2.4, 1.4), (0, 0, 1.1), 120, 3.0, (0.86, 0.9, 1.0))      # cool fill, front-right
area('rim', (1.4, 3.0, 2.6), (0, 0, 1.4), 450, 1.5, (1.0, 0.98, 0.95))       # rim from behind, picks out the silhouette
sc.render.resolution_x, sc.render.resolution_y = 900, 900
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
def shot(name, direction, target, dist, lens):
    d = Vector(direction).normalized(); cam.data.lens = lens
    cam.location = Vector(target) + d * dist; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = '%s_%s.png' % (OUT, name); bpy.ops.render.render(write_still=True)
BUST = (0, -0.04, 1.56)
shot('bust_front', (0, -1, 0.04), BUST, 2.5, 60)
shot('bust_threeq', (-0.75, -0.66, 0.05), BUST, 2.5, 60)
shot('bust_back', (0, 1, 0.05), BUST, 2.5, 60)
shot('full_front', (0, -1, 0.05), (0, 0, 1.0), 4.3, 50)
shot('full_side', (-1, 0, 0.05), (0, 0, 1.0), 4.3, 50)
shot('full_threeq', (-0.7, -0.7, 0.08), (0, 0, 1.0), 4.3, 50)
shot('face', (-0.45, -0.89, 0.06), (0, -0.14, 1.58), 1.25, 85)
shot('face_front', (0, -1, 0.05), (0, -0.14, 1.57), 1.25, 85)
if 'joins' in ARGS:   # ear-to-head join and eye close-ups, plain and with the wireframe over them
    shot('ear_join', (1, -0.25, 0.25), (0.185, -0.005, 1.585), 0.75, 85)
    shot('eye', (0.2, -1, 0.05), (0.08, -0.17, 1.617), 0.6, 85)
    wo = body.copy(); wo.data = body.data; sc.collection.objects.link(wo)
    wm = wo.modifiers.new('wire', 'WIREFRAME'); wm.thickness = 0.0006; wm.use_replace = True
    wo.data = body.data.copy(); wo.data.materials.clear(); wo.data.materials.append(principled('wire', 0.9, base=0x0A0A0A))
    wo.modifiers['wire'].material_offset = 0
    shot('ear_join_wire', (1, -0.25, 0.25), (0.185, -0.005, 1.585), 0.75, 85)
    shot('eye_wire', (0.2, -1, 0.05), (0.08, -0.17, 1.617), 0.6, 85)
if 'heads' in ARGS:
    shot('head_side', (-1, 0, 0.05), (0, -0.05, 1.62), 1.5, 85)
    shot('head_back', (0.35, 0.94, 0.1), (0, 0, 1.62), 1.5, 85)
print('lookdev done', OUT)
