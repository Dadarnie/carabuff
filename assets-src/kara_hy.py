# Blender (background): Kara v8 = Hunyuan3D-2.1 mesh (textured_mesh(1).glb, symmetric arms) from the turnaround sheet, colours fixed to the sheet.
# Run: blender -b --factory-startup --python assets-src/kara_hy.py -- <in.glb> <out.png|out.glb|out.blend>
import bpy, sys, math, numpy as np, colorsys
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; IN, OUT = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=IN)
o = next(o for o in sc.objects if o.type == 'MESH'); mw = o.matrix_world
import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(o.data); bm.free()   # welds split seams (else subsurf shows cracks)
def ss(a, b, t): t = min(1, max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t)
EYE_AT = ((-0.105, 0.63), (0.095, 0.625))   # ponytail: eye (x, z) read off the front render; re-measure if the mesh changes
eye_y = {ex: (mw @ o.ray_cast(mw.inverted() @ Vector((ex, -2, ez)), Vector((0, 1, 0)))[1]).y for ex, ez in EYE_AT}
for v in o.data.vertices:   # targeted shape tweaks (world == local here: no transform on the import)
    q = mw @ v.co; d = Vector((0, 0, 0))
    for ex, ez in EYE_AT:   # upper lid / brow ridge: pull the skin above each eye forward and down over the top third
        r = (Vector((q.x, 0, q.z)) - Vector((ex + (0.012 if ex > 0 else -0.012), 0, ez + 0.03))).length   # centred a bit toward the temple: inner corners stay open (friendly, not cross)
        w = (1 - ss(0.0, 0.05, r)) * ss(ez + 0.0, ez + 0.022, q.z) * (1 - ss(eye_y[ex] + 0.02, eye_y[ex] + 0.05, q.y))
        d += Vector((0, -0.02, -0.011)) * w
    for sx in (-1, 1):   # smile: broad, gentle lift of the mouth corners
        r = (Vector((q.x, 0, q.z)) - Vector((sx * 0.065, 0, 0.473))).length
        if q.y < -0.2: f_ = 1 - ss(0.0, 0.055, r); d.z += (0.006 + (0.007 if sx > 0 else 0)) * f_; d.y += (0.005 if sx > 0 else 0) * f_   # smirk: one corner up and back
        # traps: raise and widen where the neck meets the skull, so the head sits on a thick neck
        r2 = (q - Vector((sx * 0.14, 0.06, 0.40))).length
        w = 1 - ss(0.0, 0.16, r2); d += Vector((sx * 0.025, 0.01, 0.03)) * w
    v.co = mw.inverted() @ (q + d)
bm = bmesh.new(); bm.from_mesh(o.data)   # relax the muzzle so the upper-lip crease isn't pinched
mz = [v for v in bm.verts if (mw @ v.co).y < -0.2 and 0.43 < (mw @ v.co).z < 0.53 and abs((mw @ v.co).x) < 0.12]
bmesh.ops.smooth_vert(bm, verts=mz, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True); [bmesh.ops.smooth_vert(bm, verts=mz, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True) for _ in range(5)]
bm.to_mesh(o.data); bm.free()
for v in o.data.vertices:   # ears: droop the tips and fill them out a little (fleshy, not pinched)
    q = mw @ v.co; ax_ = abs(q.x)
    w = ss(0.2, 0.3, ax_) * (1 - ss(0.625, 0.65, q.z)) * ss(0.48, 0.52, q.z)
    if w > 0: v.co = mw.inverted() @ (q + Vector((0, 0, -0.035 * w * min(1.0, (ax_ - 0.2) / 0.12))) + (mw.to_3x3() @ v.normal) * 0.003 * w)
# cut real edge loops along the outfit borders (belt top/bottom, briefs leg line front + seat, ankle), so per-face materials meet on clean lines
bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(mw)
LV = np.array([tuple(v.co) for v in bm.verts]); LV = LV[(LV[:, 0] > 0.03) & (LV[:, 0] < 0.32)]   # one leg
def girth(z): q = LV[np.abs(LV[:, 2] - z) < 0.006]; return (np.ptp(q[:, 0]) + np.ptp(q[:, 1])) if len(q) > 8 else 9
ANK = float(min(np.arange(-0.92, -0.72, 0.005), key=girth)); print('ankle z', round(ANK, 3))   # narrowest point of the ankle
for co, no in (((0, 0, -0.02), (0, 0, 1)), ((0, 0, -0.1), (0, 0, 1)), ((0, 0, ANK), (0, 0, 1)), ((0, 0, -0.45), (-0.25, 0.15, 1)), ((0, 0, -0.45), (0.25, 0.15, 1))):
    g = [f for f in bm.faces if all(abs(v.co.x) < 0.34 and -0.9 < v.co.z < 0.0 for v in f.verts)]
    ge = list({e for f in g for e in f.edges}) + g + list({v for f in g for v in f.verts})
    bmesh.ops.bisect_plane(bm, geom=ge, plane_co=co, plane_no=Vector(no).normalized())
for sx in (-1, 1):   # horn root ring: one clean cut where each horn leaves the skull
    g = [f for f in bm.faces if all(0.6 < v.co.z < 0.72 and 0.15 < sx * v.co.x for v in f.verts)]
    bmesh.ops.bisect_plane(bm, geom=list({e for f in g for e in f.edges}) + g + list({v for f in g for v in f.verts}), plane_co=(0, 0, 0.655), plane_no=(0, 0, 1))
    g = [f for f in bm.faces if all(0.6 < v.co.z < 0.8 and 0.1 < sx * v.co.x < 0.25 for v in f.verts)]   # tilted root plane: the horn's base oval
    bmesh.ops.bisect_plane(bm, geom=list({e for f in g for e in f.edges}) + g + list({v for f in g for v in f.verts}), plane_co=(sx * 0.17, 0, 0.66), plane_no=Vector((sx, 0, 0.6)).normalized())
for sx in (-1, 1):   # iron the generator's wrinkles out of each hoof, keeping the front toe split
    hv = [v for v in bm.verts if v.co.z < ANK - 0.006 and 0.03 < sx * v.co.x < 0.32]
    if not hv: continue
    fy = min(v.co.y for v in hv); fx = sum(v.co.x for v in hv) / len(hv)
    for _ in range(12): bmesh.ops.smooth_vert(bm, verts=hv, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    fy = min(v.co.y for v in hv); zb = min(v.co.z for v in hv)
    for v in hv:   # one clean toe split: a soft groove down the front, deepest at the ground
        if v.co.y < fy + 0.05:
            w = (1 - ss(0.0, 0.014, abs(v.co.x - fx))) * ss(ANK - 0.03, zb + 0.01, v.co.z) * (1 - ss(fy + 0.02, fy + 0.05, v.co.y))
            v.co.y += 0.022 * w
HP = {}   # leggings run down to the hoof's diagonal crease: a tilted plane, high at the toe, low at the heel
for sx in (-1, 1):
    hv = [v for v in bm.verts if v.co.z < ANK and 0.03 < sx * v.co.x < 0.32]
    fy = min(v.co.y for v in hv); by_ = max(v.co.y for v in hv); H = ANK - min(v.co.z for v in hv)
    zf, zk = ANK - 0.05 * H, ANK - 0.6 * H; sl = (zk - zf) / (by_ - fy)   # z of the line = zf + sl * (y - fy)
    HP[sx] = (fy, zf, sl); no = Vector((0, -sl, 1)).normalized()
    g = [f for f in bm.faces if all(0.03 < sx * v.co.x < 0.32 and v.co.z < ANK + 0.01 for v in f.verts)]
    bmesh.ops.bisect_plane(bm, geom=list({e for f in g for e in f.edges}) + g + list({v for f in g for v in f.verts}), plane_co=(0, fy, zf), plane_no=no)
def hoofline(x, y): fy, zf, sl = HP[1 if x > 0 else -1]; return zf + sl * (y - fy)
def opening(x, y): return -0.45 + 0.25 * abs(x) - 0.15 * y   # shorts leg line: one tilted plane per leg, a little way down the thigh
def tankm(x, y, z):   # tank top region as a signed margin (m, + inside): armholes, scooped neck, straps, tucked under the belt
    ax = abs(x); fy = ss(-0.03, 0.17, y); base = 0.30 + 0.10 * fy
    strap = 0.53 + 0.04 * ss(-0.15, -0.05, y)   # straps run over the shoulder top, front to back, clear of the jaw
    return min(0.3 - 0.145 * ss(0.03, 0.5, z) - ax, base + (strap - base) * ss(0.07, 0.12, ax) - z, z + 0.03)
SV = [v for v in bm.verts if abs(v.co.x) < 0.34 and opening(v.co.x, v.co.y) + 0.012 < v.co.z < -0.112]   # shorts, away from their borders
for _ in range(6): bmesh.ops.smooth_vert(bm, verts=SV, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)   # fabric, not shrink-wrapped muscle
bm.normal_update()
DV = {}   # looser shorts and a belt that stands proud of them, so every colour change is a real step
for v in bm.verts:
    if abs(v.co.x) > 0.36 or v.co.z > 0.62 or v.co.z < -0.62: continue
    z = v.co.z; op = opening(v.co.x, v.co.y)
    belt = ss(-0.1, -0.088, z) * (1 - ss(-0.032, -0.02, z))   # rounded bevel inside each border, no vertical wall
    sh = ss(op, op + 0.02, z) * (1 - ss(-0.11, -0.1, z))
    tk = ss(-0.012, 0.004, tankm(v.co.x, v.co.y, v.co.z))   # skin under the tank (and just past its edge) sinks a little, so it never pokes through the cloth
    if belt + sh + tk == 0: continue
    DV[v] = (v.normal.copy(), 0.009 * belt + 0.008 * sh - 0.006 * tk * (1 - belt))
for _ in range(6):   # even out the push direction (raw normals at the cut loops are noisy and tear the edge)
    DV = {v: (sum((DV[w][0] for e in v.link_edges for w in [e.other_vert(v)] if w in DV), d).normalized(), m) for v, (d, m) in DV.items()}
for v, (d, m) in DV.items(): v.co += d * m
bm.normal_update()   # legging cuff: the green bulges out just above the line and drops back to the hoof, so the hem has depth
for v in bm.verts:
    if 0.03 < abs(v.co.x) < 0.32 and v.co.z < ANK + 0.05:
        d = v.co.z - hoofline(v.co.x, v.co.y)
        if -0.001 < d < 0.03: v.co += v.normal * 0.0 * ss(-0.001, 0.004, d) * (1 - ss(0.018, 0.03, d))
bm.transform(mw.inverted()); bm.to_mesh(o.data); bm.free()
def srgb(h): h = h.lstrip('#'); return tuple((int(h[i:i+2], 16) / 255) ** 2.2 for i in (0, 2, 4))
def flat(name, col, rough=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*srgb(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0
    return m
# baked texture: keep its painted shading, but matte, brighter and more saturated like the sheet
skin = o.data.materials[0]; nt = skin.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
for n in list(nt.nodes):
    if n.type in ('SEPARATE_COLOR',) or (n.type == 'TEX_IMAGE' and not any(l.to_node == b and l.to_socket.name == 'Base Color' for l in n.outputs[0].links)): nt.nodes.remove(n)
b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].default_value = 0.55
b.inputs['Subsurface Weight'].default_value = 0.0; b.inputs['Roughness'].default_value = 0.6; b.inputs['Specular IOR Level'].default_value = 0.3   # matte vinyl
tex = b.inputs['Base Color'].links[0].from_node
hsv = nt.nodes.new('ShaderNodeHueSaturation'); hsv.inputs['Saturation'].default_value = 1.35; hsv.inputs['Value'].default_value = 1.25
nt.links.new(tex.outputs['Color'], hsv.inputs['Color']); nt.links.new(hsv.outputs['Color'], b.inputs['Base Color'])
# where the texture is wrong (horns, hooves, blue-black fur) blend in fixed colours through smooth per-vertex masks,
# so borders fade instead of stair-stepping along triangles
def rgb(col): return (*srgb(col), 1)
LIME = flat('lime', '#319D45', 0.75)   # natural grass green, matte knit cloth (band, knot, tails)
_t = LIME.node_tree; _b = next(n for n in _t.nodes if n.type == 'BSDF_PRINCIPLED')   # fine knit ribs: wave bands -> bump
_tc = _t.nodes.new('ShaderNodeTexCoord'); _w = _t.nodes.new('ShaderNodeTexWave'); _w.wave_type = 'BANDS'; _w.bands_direction = 'Z'; _w.inputs['Scale'].default_value = 260
_bp = _t.nodes.new('ShaderNodeBump'); _bp.inputs['Strength'].default_value = 0.35; _bp.inputs['Distance'].default_value = 0.0015
_t.links.new(_tc.outputs['Object'], _w.inputs['Vector']); _t.links.new(_w.outputs['Fac'], _bp.inputs['Height']); _t.links.new(_bp.outputs['Normal'], _b.inputs['Normal'])
img = tex.image; W, H = img.size; px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)
uv = o.data.uv_layers.active.data; nv = len(o.data.vertices)
acc = np.zeros((nv, 4)); cnt = np.zeros(nv); fhsv = []
for f in o.data.polygons:
    c = mw @ f.center
    u = sum((uv[i].uv for i in f.loop_indices), Vector((0, 0))) / len(f.loop_indices)
    r, g, bl, _ = px[min(H - 1, int(u.y * H)), min(W - 1, int(u.x * W))]
    h, s, v = colorsys.rgb_to_hsv(r ** (1/2.2), g ** (1/2.2), bl ** (1/2.2))
    green = 0.15 < h < 0.45 and s > 0.25
    pink = (h < 0.05 or h > 0.9) and s > 0.35; fhsv.append((h, s, v))
    k = np.zeros(4)   # horn, hoof, fur, lime (paint over the dark notch in the generated headband)
    if abs(c.x) < 0.07 and 0.66 < c.z < 0.715 and c.y < -0.05: k[3] = 1; [acc.__setitem__(vi, acc[vi] + k) or cnt.__setitem__(vi, cnt[vi] + 1) for vi in f.vertices]; f.use_smooth = True; continue
    if (green and c.z < 0) or (pink and c.z > 0.5) or (-0.86 < c.z < 0 and abs(c.x) < 0.3): pass   # greens, inner ears, shaded legs keep the texture
    elif c.z > 0.6 and abs(c.x) > 0.19: k[0] = 1   # horns only out to the sides; the crown stays fur
    elif c.z < -0.86: k[1] = 1
    else: k[2] = 1
    for vi in f.vertices: acc[vi] += k; cnt[vi] += 1
    f.use_smooth = True
m = acc / np.maximum(cnt, 1)[:, None]; m0 = m.copy()
E = np.array([e.vertices[:] for e in o.data.edges])
for _ in range(4):   # Laplacian blur of the masks along edges
    sm = np.zeros_like(m); dg = np.zeros(nv)
    np.add.at(sm, E[:, 0], m[E[:, 1]]); np.add.at(sm, E[:, 1], m[E[:, 0]]); np.add.at(dg, E[:, 0], 1); np.add.at(dg, E[:, 1], 1)
    m = 0.5 * m + 0.5 * sm / np.maximum(dg, 1)[:, None]; m[:, 3] = m0[:, 3]   # lime patch stays crisp (no blur onto the forehead)
ca = o.data.color_attributes.new('mask', 'FLOAT_COLOR', 'POINT')
ca.data.foreach_set('color', m.astype(np.float32).ravel())
attr = nt.nodes.new('ShaderNodeVertexColor'); attr.layer_name = 'mask'; sep = nt.nodes.new('ShaderNodeSeparateColor')
nt.links.new(attr.outputs['Color'], sep.inputs[0])
bw = nt.nodes.new('ShaderNodeRGBToBW'); ramp = nt.nodes.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements   # fur: texture shading on the sheet's charcoal
e[0].position, e[0].color = 0.0, rgb('#191A1D'); e[1].position, e[1].color = 0.12, rgb('#343539')   # deep charcoal ~#292A2D-#343539, texture keeps the muscle shading
nt.links.new(tex.outputs['Color'], bw.inputs[0]); nt.links.new(bw.outputs[0], ramp.inputs[0])
col = ramp.outputs[0]   # charcoal fur everywhere as the base (raw texture left lighter patches on the neck); horns, ears, outfit have own materials
alpha_sep = nt.nodes.new('ShaderNodeVertexColor'); alpha_sep.layer_name = 'mask'
# outfit by shape (flat sheet colours): belt + leggings green, briefs cut up the thigh emerald; blurred edges
V = np.array([tuple(mw @ v.co) for v in o.data.vertices]); ax = np.abs(V[:, 0]); low = (ax < 0.32) & (V[:, 2] < -0.02) & (V[:, 2] > ANK)
shorts = low & (V[:, 2] <= -0.1) & ((V[:, 2] > -0.33 + 0.5 * ax) | ((V[:, 1] > 0.05) & (V[:, 2] > -0.42 + 0.3 * ax))); green = low & ~shorts   # briefs cover the seat at the back
brow = (V[:, 2] > 0.58) & (V[:, 2] < 0.76) & (ax < 0.16) & (V[:, 1] < 0.12)   # forehead: the texture's painted band -> fur (3D band replaces it)
m2 = np.stack([green, shorts, brow, np.ones(nv)], 1).astype(np.float64)
for _ in range(3):
    sm = np.zeros_like(m2); dg = np.zeros(nv)
    np.add.at(sm, E[:, 0], m2[E[:, 1]]); np.add.at(sm, E[:, 1], m2[E[:, 0]]); np.add.at(dg, E[:, 0], 1); np.add.at(dg, E[:, 1], 1)
    m2 = 0.5 * m2 + 0.5 * sm / np.maximum(dg, 1)[:, None]
o.data.color_attributes.new('mask2', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', m2.astype(np.float32).ravel())
# outfit as solid per-face materials (no blended paint): each face goes by its centre, so every boundary is a clean edge loop
BELT, SHORTSM, LEGS, HOOFM = flat('belt', '#68A32D', 0.45), flat('shorts', '#155732', 0.5), flat('leggings', '#62992B', 0.45), flat('hoof', '#1C1D20', 0.5)
for m_ in (BELT, SHORTSM, LEGS, HOOFM): o.data.materials.append(m_)
for f in o.data.polygons:
    c = V[list(f.vertices)].mean(0); cx_ = abs(c[0])
    if cx_ < 0.32 and c[2] <= hoofline(c[0], c[1]): f.material_index = 4; continue   # hoof: one solid black shape from the ankle down
    if not (cx_ < 0.32 and c[2] < -0.02): continue
    if c[2] > -0.1: f.material_index = 1
    elif c[2] > opening(c[0], c[1]): f.material_index = 2
    else: f.material_index = 0   # legs below the shorts: bare fur, same skin shader as the arms
# buckle: the forward-most faces at the belt front are all belt, so the briefs never stain its lower lip
bz = [i for i, f in enumerate(o.data.polygons) if abs(V[list(f.vertices)].mean(0)[0]) < 0.075 and -0.15 < V[list(f.vertices)].mean(0)[2] < -0.02]
yf = min(V[list(o.data.polygons[i].vertices)].mean(0)[1] for i in bz)
for i in bz:
    if V[list(o.data.polygons[i].vertices)].mean(0)[1] < yf + 0.02 and V[list(o.data.polygons[i].vertices)].mean(0)[2] > -0.1: o.data.polygons[i].material_index = 1   # buckle stays on the belt
# centre the buckle: find its front plate, slide the buckle bump sideways onto x=0 (soft falloff into the belt)
bk = np.array([V[list(o.data.polygons[i].vertices)].mean(0) for i in bz if V[list(o.data.polygons[i].vertices)].mean(0)[1] < yf + 0.008])
bcx = 0.5 * (bk[:, 0].min() + bk[:, 0].max()); print('buckle centre x', round(bcx, 4))
for v in o.data.vertices:
    q = mw @ v.co
    if -0.16 < q.z < 0.0 and q.y < yf + 0.035 and abs(q.x) < 0.2:
        w = 1 - ss(0.07, 0.14, abs(q.x - bcx)); v.co = mw.inverted() @ (q - Vector((bcx * w, 0, 0)))
vm = {}
for f in o.data.polygons:
    for vi in f.vertices: vm.setdefault(vi, set()).add(f.material_index)
def piping(pair, name, m_, r, smooth=0, off=0.0015):   # a thin tube along the border between two materials, so a garment reads as layered
  hem = {vi for vi, ms in vm.items() if ms >= pair}
  eg = {}
  for e in o.data.edges:
      a_, b_ = e.vertices
      if a_ in hem and b_ in hem: eg.setdefault(a_, []).append(b_); eg.setdefault(b_, []).append(a_)
  seen = set()
  for st in sorted(eg, key=lambda k: len(eg[k]) != 1):   # start at loose ends so an open line is walked whole
      if st in seen: continue
      path = [st]; seen.add(st)
      while True:
          nx = [n for n in eg[path[-1]] if n not in seen]
          if not nx: break
          path.append(nx[0]); seen.add(nx[0])
      if len(path) < 12: continue
      cu = bpy.data.curves.new('hem', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3
      spl = cu.splines.new('POLY'); spl.points.add(len(path) - 1); spl.use_cyclic_u = len(set(eg[path[-1]]) & {path[0]}) > 0
      P = [mw @ (o.data.vertices[vi].co + o.data.vertices[vi].normal * off) for vi in path]
      for _ in range(smooth): P = [P[0]] + [(P[k - 1] + 2 * P[k] + P[k + 1]) / 4 for k in range(1, len(P) - 1)] + [P[-1]]   # iron the face zigzag out of the line
      for pt, q in zip(spl.points, P): pt.co = (*q, 1)
      hm = bpy.data.objects.new(name, cu); sc.collection.objects.link(hm); cu.materials.append(m_)
      hm.modifiers.new('sub', 'SUBSURF').levels = 2
piping({2, 0}, 'Kara_shorts_hem', SHORTSM, 0.003)
TANKM, TRIMM = flat('tank', '#F2F0EA', 0.7), flat('tank_trim', '#E4E0D6', 0.65)
o.data.materials.append(TANKM); o.data.materials.append(TRIMM)
for f in o.data.polygons:   # tank top: fur faces inside the tank region
    c = V[list(f.vertices)].mean(0)
    if f.material_index == 0 and tankm(*c) > 0: f.material_index = 5
vm = {}
for f in o.data.polygons:
    for vi in f.vertices: vm.setdefault(vi, set()).add(f.material_index)
mi = mw.inverted()
for vi, ms in vm.items():   # snap the tank's border verts onto the smooth cut line (no sawtooth, unbroken trim)
    if not ms >= {0, 5}: continue
    q = mw @ o.data.vertices[vi].co
    for _ in range(4):
        m0 = tankm(*q); g = Vector([(tankm(*(q + Vector(d) * 1e-3)) - m0) / 1e-3 for d in ((1, 0, 0), (0, 1, 0), (0, 0, 1))])
        if g.length_squared < 1e-8: break
        q = q - g * (m0 / g.length_squared)
    o.data.vertices[vi].co = mi @ q
vm = {}
for f in o.data.polygons:
    for vi in f.vertices: vm.setdefault(vi, set()).add(f.material_index)
# tank top as its own garment object: a copy of the tank faces, cleaned, mirrored, edge-relaxed, then shrinkwrapped with cloth thickness
from mathutils.bvhtree import BVHTree
tk = o.copy(); tk.data = o.data.copy(); tk.modifiers.clear(); sc.collection.objects.link(tk); tk.name = 'Kara_tank'
BT = BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(f.vertices) for f in o.data.polygons])   # body surface (object space)
bm_ = bmesh.new(); bm_.from_mesh(tk.data)
bmesh.ops.delete(bm_, geom=[f for f in bm_.faces if f.material_index != 5 or ((lambda q: q.z > 0.46 and q.y < -0.06)(mw @ f.calc_center_median()))], context='FACES')   # strap tops stop below the jaw, which would poke through
bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if not v.link_faces], context='VERTS')
bmesh.ops.symmetrize(bm_, input=bm_.verts[:] + bm_.edges[:] + bm_.faces[:], direction='-X', dist=1e-4)   # character's right half copied onto the left
bmesh.ops.remove_doubles(bm_, verts=bm_.verts[:], dist=1e-4)
bmesh.ops.dissolve_degenerate(bm_, edges=bm_.edges[:], dist=0.002)
bm_.normal_update()
for _ in range(2):   # folded / pinched faces: normal fights the body normal under it -> drop them
    bad = []
    for f in bm_.faces:
        hit = BT.find_nearest(f.calc_center_median())
        if hit[0] is None or f.normal.dot(hit[1]) < 0.2 or f.calc_area() < 1e-7: bad.append(f)
    bmesh.ops.delete(bm_, geom=bad, context='FACES')
    bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if not v.link_faces], context='VERTS')
    for v in [v for v in bm_.verts if len(v.link_faces) == 1 and len(v.link_edges) == 2]: pass
bmesh.ops.holes_fill(bm_, edges=[e for e in bm_.edges if e.is_boundary], sides=40)   # patch the small holes (strap tops, side, back neck); the outlines are 120+ edges
def onbody(q): h = BT.find_nearest(q); return h[0] if h[0] is not None else q
for _ in range(15):   # sawtooth borders -> smooth curves: relax each open-edge vert toward its two border neighbours, kept on the body
    B = [v for v in bm_.verts if v.is_boundary]; tgt = {}
    for v in B:
        nb = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
        if len(nb) == 2: tgt[v] = v.co.lerp((nb[0].co + nb[1].co) / 2, 0.8)
    for v, q in tgt.items(): v.co = onbody(q)
    bmesh.ops.smooth_vert(bm_, verts=[v for v in bm_.verts if not v.is_boundary], factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    for v in bm_.verts:
        if not v.is_boundary: v.co = onbody(v.co)
bm_.to_mesh(tk.data); bm_.free()
tk.data.materials.clear(); tk.data.materials.append(TANKM)
for f in tk.data.polygons: f.material_index = 0; f.use_smooth = True
sw = tk.modifiers.new('shrinkwrap', 'SHRINKWRAP'); sw.target = o; sw.wrap_method = 'NEAREST_SURFACEPOINT'; sw.wrap_mode = 'OUTSIDE_SURFACE'; sw.offset = 0.006
sm_ = tk.modifiers.new('relax', 'SMOOTH'); sm_.factor = 0.5; sm_.iterations = 5
so = tk.modifiers.new('solidify', 'SOLIDIFY'); so.thickness = 0.008; so.offset = 1.0; so.use_even_offset = False; so.use_quality_normals = True   # Even Thickness throws spikes at sharp folds
tk.modifiers.new('subsurf', 'SUBSURF').levels = 1
# trim band: a tube along every open edge of the cleaned tank (collar, armholes, waist), riding on the cloth's outer face
dg = bpy.context.evaluated_depsgraph_get(); te = tk.evaluated_get(dg); me_e = bpy.data.meshes.new_from_object(te)
bmt = bmesh.new(); bmt.from_mesh(tk.data); bmt.verts.ensure_lookup_table()
seen = set()
for st in [v for v in bmt.verts if v.is_boundary]:
    if st in seen: continue
    loop = [st]; seen.add(st)
    while True:
        nx = [e.other_vert(loop[-1]) for e in loop[-1].link_edges if e.is_boundary and e.other_vert(loop[-1]) not in seen]
        if not nx: break
        loop.append(nx[0]); seen.add(nx[0])
    if len(loop) < 12 or (max(v.co.z for v in loop) - min(v.co.z for v in loop)) < 0.04: continue   # skip tiny inner holes
    cu = bpy.data.curves.new('tank_trim', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.005; cu.bevel_resolution = 3
    spl = cu.splines.new('POLY'); spl.points.add(len(loop) - 1); spl.use_cyclic_u = True
    P = []
    for v in loop:
        h = BT.find_nearest(v.co); n_ = h[1] if h[0] is not None else Vector((0, 0, 1)); P.append(mw @ (v.co + n_ * 0.012))
    for _ in range(8): P = [(P[k - 1] + 2 * P[k] + P[(k + 1) % len(P)]) / 4 for k in range(len(P))]   # even out the wobble along the trim
    for pt, q in zip(spl.points, P): pt.co = (*q, 1)
    tr = bpy.data.objects.new('Kara_tank_trim', cu); sc.collection.objects.link(tr); cu.materials.append(TRIMM); tr.modifiers.new('sub', 'SUBSURF').levels = 2
bmt.free(); bpy.data.meshes.remove(me_e)
for f in o.data.polygons:   # body under the tank goes back to fur
    if f.material_index == 5: f.material_index = 0
# horns and ears as solid per-face materials: label by texture + position, then a neighbour-majority pass cleans stray faces
HORNM = flat('horn', '#E8DFCA', 0.4); EARM = flat('ear_inner', '#191A1D', 0.7); FURM = flat('fur', '#292A2D', 0.62)
for m_ in (HORNM, EARM, FURM): o.data.materials.append(m_)
hn = HORNM.node_tree; hb_ = next(n for n in hn.nodes if n.type == 'BSDF_PRINCIPLED')   # warm tan at the root ring fading to ivory
HORN_DONE = False
iH, iE, iF = len(o.data.materials) - 3, len(o.data.materials) - 2, len(o.data.materials) - 1
for f in o.data.polygons:   # legs below the shorts: solid matte fur, so the scan texture's light patches don't show
    c = V[list(f.vertices)].mean(0)
    if f.material_index == 0 and abs(c[0]) < 0.32 and hoofline(c[0], c[1]) < c[2] < opening(c[0], c[1]): f.material_index = iF
FC = np.array([tuple(mw @ f.center) for f in o.data.polygons]); lab = np.zeros(len(FC), int)
HR = {}
for sx in (-1, 1):   # horn root: centre/axis/radius from two thin slices of the horn near the skull
    s1 = V[(sx * V[:, 0] > 0.185) & (sx * V[:, 0] < 0.2) & (V[:, 2] > 0.655) & (V[:, 2] < 0.79)]   # ponytail: root size read off the front render; re-measure if the mesh changes
    ax2 = np.array([sx, 0.15, -0.1]); ax2 /= np.linalg.norm(ax2)
    HR[sx] = (np.array([sx * 0.172, 0.5 * (s1[:, 1].min() + s1[:, 1].max()), 0.718]), ax2, 0.064)
# horn colour by distance past the root plane (mirrored with |x|): fur at the skull, a soft darker tan root, then ivory
c0_, a0_ = HR[1][0] - np.array([0.022, 0, 0]), HR[1][1]   # gradient starts right at the skull
gp = hn.nodes.new('ShaderNodeNewGeometry'); sx_ = hn.nodes.new('ShaderNodeSeparateXYZ'); ab = hn.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'
cb = hn.nodes.new('ShaderNodeCombineXYZ'); sub_ = hn.nodes.new('ShaderNodeVectorMath'); sub_.operation = 'SUBTRACT'; sub_.inputs[1].default_value = tuple(c0_)
dot_ = hn.nodes.new('ShaderNodeVectorMath'); dot_.operation = 'DOT_PRODUCT'; dot_.inputs[1].default_value = tuple(a0_)
mr = hn.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.0; mr.inputs['From Max'].default_value = 0.14
hr_ = hn.nodes.new('ShaderNodeValToRGB'); e_ = hr_.color_ramp.elements; e_[0].position, e_[0].color = 0.0, rgb('#292A2D'); e_[1].position, e_[1].color = 1.0, rgb('#E8DFCA')
e2_ = e_.new(0.12); e2_.color = rgb('#6B6357'); e3_ = e_.new(0.4); e3_.color = rgb('#D2C5AA')   # black root blends through warm grey and beige to cream
L_ = hn.links.new
L_(gp.outputs['Position'], sx_.inputs[0]); L_(sx_.outputs['X'], ab.inputs[0]); L_(ab.outputs[0], cb.inputs['X']); L_(sx_.outputs['Y'], cb.inputs['Y']); L_(sx_.outputs['Z'], cb.inputs['Z'])
L_(cb.outputs[0], sub_.inputs[0]); L_(sub_.outputs[0], dot_.inputs[0]); L_(dot_.outputs['Value'], mr.inputs['Value']); L_(mr.outputs['Result'], hr_.inputs['Fac']); L_(hr_.outputs['Color'], hb_.inputs['Base Color'])
for i, ((h, s_, v), c) in enumerate(zip(fhsv, FC)):
    ax_ = abs(c[0])
    sx = 1 if c[0] > 0 else -1
    if c[2] > 0.655 and (c - HR[sx][0]) @ HR[sx][1] > 0: lab[i] = 1   # past the fitted root ring: horn
    elif c[2] > 0.645 and ax_ > 0.12: lab[i] = 1   # temple next to the root: horn material too, its gradient shades it to fur
    elif 0.45 < c[2] < 0.6 and ax_ > 0.17 and ((h < 0.08 or h > 0.9) and s_ > 0.3): lab[i] = 2   # reddish = inner ear
    elif 0.45 < c[2] < 0.7 and ax_ > 0.16: lab[i] = 3   # rest of the ear / temple: fur
bmh = bmesh.new(); bmh.from_mesh(o.data); bmh.faces.ensure_lookup_table()
zone = [f.index for f in bmh.faces if lab[f.index] or (FC[f.index][2] > 0.45 and abs(FC[f.index][0]) > 0.16)]
nbr = {i: [g.index for e in bmh.faces[i].edges for g in e.link_faces if g.index != i] for i in zone}; bmh.free()
for _ in range(4):
    new = lab.copy()
    for i in zone:
        if abs(FC[i][2] - 0.655) < 0.01: continue   # keep the cut ring exact
        vals, cnts = np.unique(lab[nbr[i]], return_counts=True)
        if cnts.max() >= 3: new[i] = vals[cnts.argmax()]
    lab = new
lab[(lab == 1) & (FC[:, 2] < 0.655)] = 3   # nothing below the root cut is horn (smoothing pass left teeth there)
for f in o.data.polygons:
    if f.index in nbr and lab[f.index]: f.material_index = (iH, iE, 0)[lab[f.index] - 1]   # fur faces stay on the shaded skin (flat fur read as patches)
vfaces0 = {}
for f in o.data.polygons:
    for vi in f.vertices: vfaces0.setdefault(vi, []).append(f.index)
for f in o.data.polygons:   # forehead + nose bridge: one solid fur, no old-texture smudges
    c = FC[f.index]
    if abs(c[0]) < 0.13 and 0.55 < c[2] < 0.72 and c[1] < -0.12 and f.material_index == 0: f.material_index = iF   # forehead: solid fur, the texture has a bright square here
# horn-root collar: a smooth ring fitted to each horn/skull border, hiding the triangle zigzag
COLLAR = flat('horn_collar', '#222428', 0.58)
for v in o.data.vertices:   # sink the inner-ear hollow a little deeper
    if vfaces0.get(v.index) and all(o.data.polygons[j].material_index == iE for j in vfaces0[v.index]): v.co -= v.normal * 0.004
vfaces = {}
for f in o.data.polygons:
    for vi in f.vertices: vfaces.setdefault(vi, []).append(f.index)
a2 = nt.nodes.new('ShaderNodeVertexColor'); a2.layer_name = 'mask2'; sep2 = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(a2.outputs['Color'], sep2.inputs[0])
for ch, src in ((2, ramp.outputs[0]), (1, rgb('#1E1F24')), ('F', ramp.outputs[0])):   # fur, horn, hoof (belt/briefs/leggings are their own face materials); old painted band patch -> fur (the 3D band below replaces it)
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    nt.links.new(alpha_sep.outputs['Alpha'] if ch == 'A' else sep2.outputs[0] if ch == 'G' else sep2.outputs[1] if ch == 'S' else sep2.outputs[2] if ch == 'F' else sep.outputs[ch], mx.inputs['Factor']); nt.links.new(col, mx.inputs[6])
    if isinstance(src, tuple): mx.inputs[7].default_value = src
    else: nt.links.new(src, mx.inputs[7])
    col = mx.outputs[2]
nt.links.new(col, b.inputs['Base Color'])
# crisp fabric headband: a thin strip wrapped snugly on the skull over the painted one
N = 64; cx, cy = 0.0, 0.03   # 64 radial segments; rows a little proud of the skin, then shrinkwrapped on
me_ = bpy.data.meshes.new('band'); bmb = bmesh.new()
def onskull(k_, z):   # horizontal ray in from outside at fixed height: band stays level, never slides into the eye sockets
    d = Vector((math.cos(2 * math.pi * k_ / N), math.sin(2 * math.pi * k_ / N), 0)); c0 = mw.inverted() @ (Vector((cx, cy, z)) + d * 0.32)
    hit, loc, _, _ = o.ray_cast(c0, mw.inverted().to_3x3() @ -d)
    ell = Vector((cx + 0.145 * d.x, cy + 0.2 * d.y, z)) ; q = mw @ loc if hit else ell
    if (q.xy - Vector((cx, cy))).length > (ell.xy - Vector((cx, cy))).length * 1.08: q = Vector((cx + 0.13 * d.x, cy + 0.185 * d.y, z))   # ray hit a horn root: tuck inside the skull
    return q + d * 0.005
rows = [[onskull(k_, z + 0.015 * max(0.0, -math.sin(2 * math.pi * k_ / N)) ** 2) for k_ in range(N)] for z in (0.668, 0.68, 0.692, 0.704, 0.716)]   # brow arch: front centre rides higher
rows = [[bmb.verts.new(q) for q in rw] for rw in rows]
for r0, r1 in zip(rows, rows[1:]):
    for k_ in range(N): bmb.faces.new((r0[k_], r0[(k_ + 1) % N], r1[(k_ + 1) % N], r1[k_]))
bmesh.ops.recalc_face_normals(bmb, faces=bmb.faces); bmb.to_mesh(me_); bmb.free()
hb = bpy.data.objects.new('Kara_headband', me_); sc.collection.objects.link(hb); hb.data.materials.append(LIME)
for f in hb.data.polygons: f.use_smooth = True
smb = hb.modifiers.new('even', 'SMOOTH'); smb.factor = 0.7; smb.iterations = 10   # iron out the skin's bumps so the cloth reads smooth
so = hb.modifiers.new('thick', 'SOLIDIFY'); so.thickness = 0.011; so.offset = 1   # fuller, rounded cloth after subsurf
hb.modifiers.new('sub', 'SUBSURF').levels = 2
# measure the head slice at band height to hang the knot on its back
BZ = 0.665; ring = [mw @ v.co for v in o.data.vertices if abs((mw @ v.co).z - BZ) < 0.012 and abs((mw @ v.co).x) < 0.16]
x0, x1 = min(p.x for p in ring), max(p.x for p in ring); y0, y1 = min(p.y for p in ring), max(p.y for p in ring)
# knot at the back of the band, two tapered cloth tails hanging onto the neck
kc = Vector(((x0 + x1) / 2, y1 + 0.012, 0.69))   # knot on the band's back, between the horns
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=kc, segments=24, ring_count=12)
kn = bpy.context.active_object; kn.scale = (0.042, 0.028, 0.034); kn.data.materials.append(LIME); bpy.ops.object.transform_apply(scale=True)
for sx in (-1, 1):
    cu = bpy.data.curves.new('tail', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.024; cu.bevel_resolution = 3; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); pts = ((0.012, 0.0, 0.0, 1.0), (0.04, 0.03, -0.07, 0.85), (0.06, 0.035, -0.17, 0.65), (0.07, 0.02, -0.26, 0.4))
    sp.bezier_points.add(len(pts) - 1)
    for bp, (dx, dy, dz, rad) in zip(sp.bezier_points, pts):
        bp.co = kc + Vector((sx * dx, dy, dz)); bp.radius = rad; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    t = bpy.data.objects.new('Kara_band_tail', cu); sc.collection.objects.link(t); bpy.context.view_layer.objects.active = t
    bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); bpy.ops.object.convert(target='MESH')
    t = bpy.context.active_object
    bm2 = bmesh.new(); bm2.from_mesh(t.data); bmesh.ops.remove_doubles(bm2, verts=bm2.verts, dist=1e-5); bm2.to_mesh(t.data); bm2.free()
    for v in t.data.vertices:   # flatten into a cloth ribbon around its own centre line, lying on the neck
        c0 = kc + Vector((sx * 0.04, 0.03, v.co.z - kc.z)); v.co.y = c0.y + (v.co.y - c0.y) * 0.4
    t.data.materials.append(LIME); [setattr(f, 'use_smooth', True) for f in t.data.polygons]
[setattr(f, 'use_smooth', True) for f in kn.data.polygons]
# cartoon eyes like the sheet: white, big brown iris, black pupil, catch-light; sunk a little into the face
WHITE, IRIS, PUP = flat('eye', '#F4F1EA', 0.25), flat('iris', '#75452D', 0.2), flat('pupil', '#140F0C', 0.15)
GLINT = flat('glint', '#FFFFFF', 0.1)
LIDM = flat('lid', '#25262A', 0.62); BROW = flat('brow', '#292A2D', 0.62)   # same charcoal as the skin base
from mathutils import Matrix
def ball(r, loc, sc_, mat, yaw=0.0, name='Kara_eye'):   # ellipsoid built straight in world space (no operators, no object transforms)
    me = bpy.data.meshes.new(name); bm_ = bmesh.new(); bmesh.ops.create_uvsphere(bm_, u_segments=32, v_segments=16, radius=r)
    M = Matrix.Translation(loc) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Diagonal((*sc_, 1))
    bmesh.ops.transform(bm_, matrix=M, verts=bm_.verts); bm_.to_mesh(me); bm_.free()
    e = bpy.data.objects.new(name, me); sc.collection.objects.link(e); me.materials.append(mat)
    for f in me.polygons: f.use_smooth = True
    return e
for ex, ez in ((-0.105, 0.63), (0.095, 0.625)):   # ponytail: positions read off the front render; re-measure if the mesh changes
    hit, loc, nrm, _ = o.ray_cast(mw.inverted() @ Vector((ex, -2, ez)), Vector((0, 1, 0)))
    if not hit: continue
    pc = mw @ loc; bm_ = bmesh.new(); bm_.from_mesh(o.data)   # smooth the socket rim into a clean oval (relax creases at the corners)
    ring_ = [v for v in bm_.verts if 0.02 < ((mw @ v.co) - pc).length < 0.055]
    for _ in range(10): bmesh.ops.smooth_vert(bm_, verts=ring_, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm_.to_mesh(o.data); bm_.free()
    k = 0.95; a = 0.037 * 0.8 * k   # eye radius in depth: recessed, front ~1/3 shows; 5% smaller so the sclera clears the nose bridge
    p = mw @ loc + Vector((0, 0.3 * a + 0.019, 0))
    sx = 1 if ex > 0 else -1; yaw = math.radians(10)   # irises turned 10 deg outward: the sockets face slightly in, so straight -Y read as cross-eyed
    fwd = Vector((sx * math.sin(yaw), -math.cos(yaw), 0)); side = Vector((math.cos(yaw), sx * math.sin(yaw), 0))
    ball(0.037 * k, p, (1, 0.8, 0.95), WHITE, yaw=sx * math.radians(28))   # white turned with the face plane: no side bulge in profile
    for r, dist, sc3, m_ in ((0.025, 0.025, (1, 0.32, 1.05), IRIS), (0.011, 0.031, (1, 0.32, 1.1), PUP)):
        ball(r * k, p + fwd * dist + Vector((0, 0, -0.004)), sc3, m_, yaw=sx * yaw)
    ball(0.0065 * k, p + fwd * 0.036 + Vector((-0.009, 0, 0.009)), (1, 0.4, 1), GLINT)
    # upper lid hood: top of a shell just over the eyeball, cut at ~30% height, tipped forward so it rests on the iris top
    rl = 0.037 * k * 1.08; me = bpy.data.meshes.new('lid'); bm_ = bmesh.new(); bmesh.ops.create_uvsphere(bm_, u_segments=32, v_segments=16, radius=rl)
    bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if v.co.z < -0.08 * rl], context='VERTS')
    bmesh.ops.solidify(bm_, geom=bm_.faces[:], thickness=0.0025)
    M = Matrix.Translation(p) @ Matrix.Rotation(sx * yaw, 4, 'Z') @ Matrix.Rotation(math.radians(-28), 4, 'X') @ Matrix.Diagonal((1, 0.8, 0.95, 1))
    bmesh.ops.transform(bm_, matrix=M, verts=bm_.verts); bmesh.ops.recalc_face_normals(bm_, faces=bm_.faces); bm_.to_mesh(me); bm_.free()
    lid = bpy.data.objects.new('Kara_lid', me); sc.collection.objects.link(lid); me.materials.append(LIDM); [setattr(f, 'use_smooth', True) for f in me.polygons]
    # brow: soft curved pill of fur along the band's lower edge; inner end raised, outer end curving down (friendly arch)
    me = bpy.data.meshes.new('brow'); bm_ = bmesh.new(); bmesh.ops.create_uvsphere(bm_, u_segments=24, v_segments=12, radius=1)
    for v in bm_.verts:
        x = v.co.x * 0.03; v.co = Vector((x, v.co.y * 0.011, v.co.z * 0.0095 - 22 * x * x - sx * 0.3 * x))
    bmesh.ops.transform(bm_, matrix=Matrix.Translation(p + fwd * 0.04 + side * (sx * 0.002) + Vector((0, 0, 0.03))) @ Matrix.Rotation(sx * yaw, 4, 'Z'), verts=bm_.verts)
    bm_.to_mesh(me); bm_.free(); br = bpy.data.objects.new('Kara_brow', me); sc.collection.objects.link(br); me.materials.append(BROW); [setattr(f, 'use_smooth', True) for f in me.polygons]
def area(name, loc, power, col, size):   # soft 3-point studio rig: warm key, cool low fill, rim
    l = bpy.data.objects.new(name, bpy.data.lights.new(name, 'AREA')); l.data.energy = power; l.data.color = col; l.data.size = size
    sc.collection.objects.link(l); l.location = loc; l.rotation_euler = (Vector((0, 0, 0.2)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return l
area('key', (-2.2, -3.2, 2.6), 330, (1.0, 0.95, 0.88), 3.0)
area('fill', (1.8, -3.0, -0.4), 220, (0.95, 0.97, 1.0), 3.5)
area('rim', (1.5, 3.0, 2.4), 320, (1.0, 1.0, 1.0), 2.0)
area('rim2', (-1.8, 2.8, 1.0), 150, (0.9, 0.95, 1.0), 2.0)
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Strength'].default_value = 1.0
if OUT.endswith('.blend'):   # master file for rigging: named body, feet on the ground (Z=0), facing -Y
    o.name = 'kara_master'; lift = -min((mw @ v.co).z for v in o.data.vertices)
    for ob in [x for x in sc.objects if x.type == 'MESH']:
        ob.data.transform(ob.matrix_world); ob.matrix_world = Matrix.Identity(4); ob.data.transform(Matrix.Translation((0, 0, lift)))
    for ob in [x for x in sc.objects if x.type == 'CURVE']: ob.location.z += lift   # hem / lid curves move with the body
    c_ = list(sub_.inputs[1].default_value); c_[2] += lift; sub_.inputs[1].default_value = c_   # horn root gradient follows the lift
    bpy.ops.wm.save_as_mainfile(filepath=OUT); sys.exit()
if OUT.endswith('.glb'): bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB'); sys.exit()
o.modifiers.new('smooth', 'SUBSURF').levels = 1   # renders only; the .glb stays 40k tris
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'
try: sc.render.engine = 'BLENDER_EEVEE_NEXT'
except TypeError: sc.render.engine = 'BLENDER_EEVEE'
try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0.0
except TypeError: pass
sc.render.resolution_x = sc.render.resolution_y = 1024; sc.render.film_transparent = True   # transparent: composite onto the studio grey afterwards
try: sc.eevee.taa_render_samples = 128
except AttributeError: pass
for tag, d, ctr, k in (('', (0, -1, 0), (0, 0, 0), 2.2), ('_side', (-1, 0, 0), (0, 0, 0), 2.2), ('_back', (0, 1, 0), (0, 0, 0), 2.2), ('_head', (0, -1, 0), (0, 0, 0.66), 1.05), ('_hipf', (0, -1, 0), (0, 0, -0.3), 0.9), ('_hipb', (0, 1, 0), (0, 0, -0.3), 0.9)):
    c = Vector(ctr); cam.data.ortho_scale = k; cam.location = c + Vector(d) * 8
    cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = OUT.replace('.png', tag + '.png'); bpy.ops.render.render(write_still=True)
