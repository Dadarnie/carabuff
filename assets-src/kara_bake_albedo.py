# Blender (background): Kara's body colours as one baked texture (soft Pixar-style look; set STYLE = 'cel' for the old ink look).
#  - New UV map "BodyUV" (Smart UV Project, padding between islands) becomes UV channel 0; "FaceUV" (the front
#    projection for the painted face) moves to channel 1.
#  - Bakes kara_albedo.png (2048 px, 16 px bleed margin around every island so colours never leak across seams):
#    each material's flat colour, with the old ragged material borders replaced by smooth lines drawn per pixel
#    (horn starts at |x| > HORN_X, tan at the root to ivory at the tip; the inner-ear colour only inside the ears), the
#    rest face painted in, and soft ambient occlusion so the muscles read as rounded masses (STYLE 'soft'), or dark
#    anime crease lines where the sculpt is concave (STYLE 'cel').
# Run in place, after kara_face_paint.py: blender -b assets-src/kara_mixamo.blend -P assets-src/kara_bake_albedo.py
#   optional: -- preview   (bakes 1024 px, quicker, for tuning)
import bpy, os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'game', 'Assets', 'Resources', 'Models', 'Kara3D', 'kara_albedo.png')
PREVIEW = 'preview' in sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else False
RES = 1024 if PREVIEW else 2048
HORN_X, EAR_X = 0.128, 0.205
SHADOW_PCT, CUT_PCT = 89, 97.5   # concavity percentiles: shadow tone from 86, black cut lines from 96.5

STYLE = 'soft'
COL = {'PBR_Material': 0x26292E, 'fur': 0x26292E, 'face': 0x26292E, 'leggings': 0x4C9A3A, 'shorts': 0x1F5E35,
       'belt': 0x8CCB3A, 'lime': 0x8CCB3A, 'hoof': 0x1B1C20, 'horn': 0xC9BC9E, 'ear_inner': 0x3A3336, 'ear_outer': 0x26292E}
HORN_ROOT = 0x957B55      # tan at the root of the horn, ivory toward the tip
AO_MIN = 0.55             # how dark the deepest occlusion gets (1 = none)
LINE = 0x0E0F12          # cut lines between muscle groups
SHADE = {'PBR_Material': 0x2A2C31, 'fur': 0x2A2C31, 'leggings': 0x44711B, 'shorts': 0x0A4232}   # painted muscle shadow
def lin(h): return tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in [((h >> s) & 255) / 255 for s in (16, 8, 0)]) + (1,)

o = bpy.data.objects['kara_master']; me = o.data
for ob in bpy.context.view_layer.objects: ob.select_set(False)
bpy.context.view_layer.objects.active = o; o.select_set(True)

# ---- UVs: BodyUV (channel 0) + FaceUV (channel 1) ----
if 'BodyUV' not in me.uv_layers:
    face_uv = [d.uv.copy() for d in me.uv_layers['FaceUV'].data]
    for uv in list(me.uv_layers): me.uv_layers.remove(uv)
    body = me.uv_layers.new(name='BodyUV'); me.uv_layers.active = body
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.012, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    fl = me.uv_layers.new(name='FaceUV')
    for d, uv in zip(fl.data, face_uv): d.uv = uv
    me.uv_layers.active = me.uv_layers['BodyUV']; me.uv_layers['BodyUV'].active_render = True
print('UV maps', [u.name for u in me.uv_layers])

# ---- concavity per vertex (how far the neighbours sit in front of the vertex), as attribute "crease" ----
import numpy as np
nbr = [[] for _ in me.vertices]
for e in me.edges: i, j = e.vertices; nbr[i].append(j); nbr[j].append(i)
co = np.array([v.co for v in me.vertices]); nrm = np.array([v.normal for v in me.vertices])
cav = np.zeros(len(co))
for i, ns in enumerate(nbr):
    if not ns: continue
    d = co[ns].mean(0) - co[i]; el = np.linalg.norm(co[ns] - co[i], axis=1).mean() or 1
    cav[i] = d.dot(nrm[i]) / el
for _ in range(9): cav = np.array([0.5 * cav[i] + 0.5 * cav[ns].mean() if ns else cav[i] for i, ns in enumerate(nbr)])
thr = np.percentile(cav, SHADOW_PCT); top = np.percentile(cav, 99.5) - thr + 1e-9
CUT = float((np.percentile(cav, CUT_PCT) - thr) / top)   # crease value where the cut lines start
att = me.attributes.get('crease') or me.attributes.new('crease', 'FLOAT', 'POINT')
att.data.foreach_set('value', ((cav - thr) / top).astype(np.float32))   # 0 = shadow edge, CUT = cut line, < 0 outside
print('crease: shadow from', round(float(thr), 4), 'cut at', round(CUT, 3))

# ---- bake materials: emission = the colour we want in the texture ----
img = bpy.data.images.get('kara_albedo')
if img: bpy.data.images.remove(img)
img = bpy.data.images.new('kara_albedo', RES, RES, alpha=False)
face_img = bpy.data.images.get('face_rest')
saved = {}
for slot in o.material_slots:
    m = slot.material; name = m.name.split('.')[0]
    saved[m.name] = m.node_tree.copy() if m.use_nodes else None
    m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo.outputs['Position'], sep.inputs[0])
    ax = nt.nodes.new('ShaderNodeMath'); ax.operation = 'ABSOLUTE'; nt.links.new(sep.outputs['X'], ax.inputs[0])
    def rgb(h): n = nt.nodes.new('ShaderNodeRGB'); n.outputs[0].default_value = lin(h); return n.outputs[0]
    def step(edge0, edge1, value):   # smoothstep over 1-2 mm: a clean painted edge
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'
        mr.inputs['From Min'].default_value = edge0; mr.inputs['From Max'].default_value = edge1
        nt.links.new(value, mr.inputs['Value']); return mr.outputs['Result']
    def mix(fac, a, b):
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        nt.links.new(fac, mx.inputs['Factor']); nt.links.new(a, mx.inputs[6]); nt.links.new(b, mx.inputs[7]); return mx.outputs[2]
    skin = rgb(COL['PBR_Material'])
    if name == 'horn':
        horn = mix(step(HORN_X + 0.02, 0.44, ax.outputs[0]), rgb(HORN_ROOT), rgb(COL['horn']))
        col = mix(step(HORN_X - 0.001, HORN_X + 0.001, ax.outputs[0]), skin, horn)
    elif name == 'ear_inner': col = rgb(COL['ear_inner'])   # the welded ears carry their own colours
    elif name == 'face' and STYLE == 'cel' and face_img:
        uvn = nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map = 'FaceUV'
        tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = face_img; tx.extension = 'EXTEND'
        nt.links.new(uvn.outputs[0], tx.inputs[0]); col = tx.outputs[0]
    elif name == 'face': col = skin   # soft style: the face area is shaded skin; the painted features are layered on at runtime
    else: col = rgb(COL.get(name, 0x3A3D43))
    if STYLE == 'soft':   # soft ambient occlusion: muscles read as rounded masses
        ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.samples = 24; ao.inputs['Distance'].default_value = 0.06
        k = nt.nodes.new('ShaderNodeMapRange'); k.inputs['To Min'].default_value = AO_MIN; nt.links.new(ao.outputs['AO'], k.inputs['Value'])
        mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
        cm = nt.nodes.new('ShaderNodeCombineColor'); [nt.links.new(k.outputs[0], cm.inputs[i]) for i in range(3)]
        nt.links.new(col, mul.inputs[6]); nt.links.new(cm.outputs[0], mul.inputs[7]); col = mul.outputs[2]
    if STYLE == 'cel' and name in ('PBR_Material', 'fur', 'leggings', 'shorts'):   # crease lines on skin and cloth
        at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_type = 'GEOMETRY'; at.attribute_name = 'crease'
        cr = at.outputs['Fac']
        def math(op, a, b=None):
            n = nt.nodes.new('ShaderNodeMath'); n.operation = op
            nt.links.new(a, n.inputs[0]) if not isinstance(a, float) else n.inputs[0].__setattr__('default_value', a)
            if b is not None: (nt.links.new(b, n.inputs[1]) if not isinstance(b, float) else n.inputs[1].__setattr__('default_value', b))
            return n.outputs[0]
        shade = rgb(SHADE[name])
        # one thin line around each shadow shape, a little outside it (the anime "second line" that gives depth)
        ring = math('MULTIPLY', step(-0.30, -0.26, cr), step(-0.18, -0.22, cr))
        col = mix(math('MULTIPLY', ring, 0.9), col, shade)
        col = mix(step(0.0, 0.04, cr), col, shade)              # muscle shadow tone in the grooves
        col = mix(step(CUT, CUT + 0.05, cr), col, rgb(LINE))   # black cut between muscle groups
    nt.links.new(col, em.inputs['Color'])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; nt.nodes.active = t   # bake target

sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16 if STYLE == 'soft' else 1
sc.render.bake.margin = 16 if not PREVIEW else 8; sc.render.bake.margin_type = 'EXTEND'; sc.render.bake.use_clear = True
bpy.ops.object.bake(type='EMIT')
img.filepath_raw = os.path.abspath(OUT); img.file_format = 'PNG'; img.save()
print('baked', os.path.abspath(OUT), RES)

# restore the preview materials, and point every body material at the atlas for Blender previews
for slot in o.material_slots:
    m = slot.material; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(bs.outputs[0], out.inputs['Surface'])
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img; nt.links.new(tx.outputs[0], bs.inputs['Base Color'])
if not PREVIEW: bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
