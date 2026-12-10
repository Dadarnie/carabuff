# Blender (background): add a white tank top to the rigged Kara (kara_rigged_v2.blend), after the reference renders.
# A clean tube is shrink-wrapped onto the torso (arms removed from the target so it never grabs them), then a scoop neck,
# armholes and straps are cut on its even grid, so the edges stay smooth. It takes the body's skin weights and
# an Armature modifier, so it moves with the rig.
# Run: blender -b assets-src/kara_rigged_v2.blend -P assets-src/kara_tank_top.py
import bpy, bmesh, math

body = bpy.data.objects['kara_master']; rig = bpy.data.objects['RIG_kara_master']
if rig.animation_data: rig.animation_data.action = None
for n in ('Kara_tank', 'tank_target'):
    if bpy.data.objects.get(n): bpy.data.objects.remove(bpy.data.objects[n])
mw = body.matrix_world
BOT, TOP = 0.92, 1.53

# 1. Shrinkwrap target: the body without arms, around the torso only.
arm = {g.index for g in body.vertex_groups if 'upper_arm' in g.name or 'forearm' in g.name or 'hand' in g.name}  # not the shoulder: it covers the upper back
bm = bmesh.new(); bm.from_mesh(body.data); bm.transform(mw)
dl = bm.verts.layers.deform.active
def bad(v): return sum(w for g, w in v[dl].items() if g in arm) > 0.5 or not (0.85 < v.co.z < 1.7)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if any(bad(v) for v in f.verts)], context='FACES')
tme = bpy.data.meshes.new('tank_target'); bm.to_mesh(tme); bm.free()
target = bpy.data.objects.new('tank_target', tme); bpy.context.collection.objects.link(target)

# 2. A tube on an even grid around the torso, then wrapped onto it. It starts snug at the front and wide at the back
#    (found by trial: these starting shapes make every point land on the right side of the body).
SEG, RINGS = 160, 70
bm = bmesh.new()
rows = []
for r in range(RINGS + 1):
    z = BOT + (TOP - BOT) * r / RINGS
    rows.append([bm.verts.new((0.45 * math.cos(2 * math.pi * i / SEG), (0.58 if math.sin(2 * math.pi * i / SEG) > 0 else 0.30) * math.sin(2 * math.pi * i / SEG), z)) for i in range(SEG)])
for r in range(RINGS):
    for i in range(SEG):
        j = (i + 1) % SEG
        bm.faces.new((rows[r][i], rows[r][j], rows[r + 1][j], rows[r + 1][i]))
# 3. Cut the shape on the clean grid (rest-pose coords; Kara faces -Y).
def keep(c):  # on the unwrapped tube: x scaled to roughly the body's width there
    ax, z = abs(c.x) * 0.34 / 0.45, c.z
    if z < 1.30: return True
    if z < 1.42: return ax < 0.31 - (z - 1.30) * 0.7 and not (c.y < 0 and ax < 0.05 + (z - 1.30) * 1.0)   # armhole + scoop neck
    if c.y > 0 and z < 1.46: return ax < 0.22                                                             # back panel
    return 0.10 < ax < 0.20                                                                               # straps over the traps
bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f.calc_center_median())], context='FACES')
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
me = bpy.data.meshes.new('Kara_tank'); bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
tank = bpy.data.objects.new('Kara_tank', me); bpy.context.collection.objects.link(tank)
sw = tank.modifiers.new('wrap', 'SHRINKWRAP'); sw.target = target; sw.wrap_method = 'NEAREST_SURFACEPOINT'; sw.offset = 0.022
bpy.context.view_layer.objects.active = tank
bpy.ops.object.modifier_apply(modifier='wrap')
bpy.data.objects.remove(target)

# 4. Materials: white cotton, dark trim on the cut edges.
def mat(name, rgb, rough):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    return m
me.materials.append(mat('tank', (0.92, 0.93, 0.92), 0.85)); me.materials.append(mat('tank_trim', (0.03, 0.03, 0.035), 0.6))

# 5. Skin weights from the body, then follow the rig.
for g in body.vertex_groups: tank.vertex_groups.new(name=g.name)
dt = tank.modifiers.new('weights', 'DATA_TRANSFER'); dt.object = body; dt.use_vert_data = True
dt.data_types_verts = {'VGROUP_WEIGHTS'}; dt.vert_mapping = 'POLYINTERP_NEAREST'
bpy.ops.object.datalayout_transfer(modifier=dt.name); bpy.ops.object.modifier_apply(modifier=dt.name)
tank.parent = rig; tank.matrix_parent_inverse = rig.matrix_world.inverted()
am = tank.modifiers.new('rig', 'ARMATURE'); am.object = rig
s = tank.modifiers.new('thick', 'SOLIDIFY'); s.thickness = 0.008; s.offset = 1; s.use_rim = True; s.material_offset_rim = 1
tank.modifiers.new('smooth', 'SUBSURF').levels = 1
print('tank', len(me.vertices), 'verts')
bpy.ops.wm.save_mainfile()
