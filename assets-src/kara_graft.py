# Blender (background) script: Kara v6 = buff_doggo_dude body (Sketchfab, T-pose) + minotaur head (Tripo), recoloured.
# Run: blender -b --factory-startup --python assets-src/kara_graft.py -- <out.png|out.blend|out.glb> [head_scale]
# Sources (not in repo, too big): C:/Users/darnie/Downloads/buff_doggo_dude.glb, C:/Users/darnie/Downloads/minotaur/source/minotaur 3d model.glb
import bpy, bmesh, sys, os, math
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(argv[0]); HEAD_K = float(argv[1]) if len(argv) > 1 else 2.0
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
H = 2.4                       # target body height (top of doggo head) in metres
NECK_Z = 1085 / 1321 * H      # doggo neck cut (chin ~1100 of 1321 units)

def imp(path):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path)
    return [o for o in bpy.data.objects if o not in before]

def bake(o):  # apply parent + transforms into mesh data
    m = o.matrix_world.copy(); o.parent = None; o.matrix_world = Matrix.Identity(4)
    o.data.transform(m)

def cut(o, keep):  # delete vertices where keep(world co) is False
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep(v.co)], context='VERTS')
    bm.to_mesh(o.data); bm.free()

# --- body ---
body = [o for o in imp(r'C:/Users/darnie/Downloads/buff_doggo_dude.glb') if o.type == 'MESH']
S = Matrix.Scale(H / 1321, 4)
for o in body: bake(o); o.data.transform(S)
DROP = {'eyes', 'hair', 'material', 'nose', 'badge', 'belt_badge'}
for o in list(body):
    mat = o.data.materials[0].name if o.data.materials else ''
    if mat.split('.')[0] in DROP: bpy.data.objects.remove(o); body.remove(o)
    else: cut(o, lambda c: c.z < NECK_Z and c.y < 0.3)   # drop head and the dog tail

# --- head ---
mino = next(o for o in imp(r'C:/Users/darnie/Downloads/minotaur/source/minotaur 3d model.glb') if o.type == 'MESH')
bake(mino)
mino.data.transform(Matrix.Rotation(math.radians(-90), 4, 'Z'))   # it faced +X; now faces -Y like the body
# head = above the neck; in front the jaw hangs lower than the trap hump behind it
cut(mino, lambda c: (c.z > 0.375 and c.y < 0.06) or (c.y < -0.03 and c.z > 0.29))   # no trap hump behind
ws = [v.co for v in mino.data.vertices]
base = Vector((sum(c.x for c in ws) / len(ws), sum(c.y for c in ws) / len(ws), min(c.z for c in ws)))
neck = [v.co for o in body for v in o.data.vertices if v.co.z > NECK_Z - 0.03 and abs(v.co.x) < 0.25]
ntop = Vector((sum(c.x for c in neck) / len(neck), sum(c.y for c in neck) / len(neck), NECK_Z))
mino.data.transform(Matrix.Translation(ntop - Vector((0, 0.04, 0.12))) @ Matrix.Rotation(math.radians(-12), 4, 'X') @ Matrix.Scale(HEAD_K, 4) @ Matrix.Translation(-base))
# --- Kara colours ---
def srgb(h):
    h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
def mat(name, color, rough=0.55):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*srgb(color), 1); b.inputs['Roughness'].default_value = rough
    return m
FUR, LEG, SHORTS, LIME, HOOF = mat('fur', '#34363E'), mat('legs', '#6CC63C'), mat('shorts', '#1F7A3A'), mat('lime', '#9BE22E', 0.45), mat('hoof', '#1E1F24', 0.4)
LEG_TOP = 553 / 1321 * H   # bottom of the boxers
for o in body:
    kind = (o.data.materials[0].name if o.data.materials else '').split('.')[0]
    o.data.materials.clear()
    if kind == 'body':
        o.data.materials.append(FUR); o.data.materials.append(LEG)
        for f in o.data.polygons: f.material_index = 1 if f.center.z < LEG_TOP + 0.02 else 0
    else:
        o.data.materials.append({'boxers': SHORTS, 'belt': LIME, 'paws': HOOF, 'claws': HOOF, 'hand_paws': FUR}.get(kind, FUR))
    for f in o.data.polygons: f.use_smooth = True
# head: keep the sculpted fur detail but tint it Kara's charcoal (texture -> greyscale x fur colour)
for m in mino.data.materials:
    nt = m.node_tree; bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    tex = next((n for n in nt.nodes if n.type == 'TEX_IMAGE'), None)
    if tex:
        bw = nt.nodes.new('ShaderNodeRGBToBW'); mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0; mix.inputs[7].default_value = (*[c * 3.2 for c in srgb('#34363E')], 1)
        nt.links.new(tex.outputs['Color'], bw.inputs[0]); nt.links.new(bw.outputs[0], mix.inputs[6]); nt.links.new(mix.outputs[2], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.6
# horns pale like the sheet (friendlier than the black horns)
HORN = mat('horn', '#D8CDB2', 0.35); mino.data.materials.append(HORN); hi = len(mino.data.materials) - 1
for f in mino.data.polygons:
    c = f.center
    if (c.z > 2.12 and abs(c.x) > 0.12) or c.z > 2.2: f.material_index = hi
    f.use_smooth = True
# lime headband
bpy.ops.mesh.primitive_torus_add(major_radius=0.13, minor_radius=0.02, location=(0, -0.03, 2.125), rotation=(math.radians(-18), 0, 0), major_segments=48, minor_segments=12)
band = bpy.context.active_object; band.scale = (1.0, 1.05, 1.6); band.data.materials.append(LIME)
print('head verts', len(mino.data.vertices), 'body parts', [(o.name, len(o.data.polygons)) for o in body])

# --- light + camera ---
L = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); L.data.energy = 3.5; sc.collection.objects.link(L); L.rotation_euler = (0.9, 0.2, -0.6)
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 0.9
if OUT.endswith('.blend'): bpy.ops.wm.save_as_mainfile(filepath=OUT); sys.exit()
if OUT.endswith('.glb'): bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB'); sys.exit()
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 3.0; cam.data.clip_end = 100
for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
    try: sc.render.engine = e; break
    except TypeError: pass
sc.render.resolution_x = sc.render.resolution_y = 640; sc.render.film_transparent = True
c = Vector((0, 0, 1.3))
for tag, d in (('', (0, -1, 0.1)), ('_side', (-1, 0, 0.1)), ('_head', (0.3, -1, 0.2))):
    cam.location = c + Vector(d).normalized() * 8; cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    if tag == '_head': cam.data.ortho_scale = 1.0; cam.location += Vector((0, 0, 0.85));
    sc.render.filepath = OUT.replace('.png', tag + '.png'); bpy.ops.render.render(write_still=True); print('wrote', sc.render.filepath)
