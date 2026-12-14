# Blender (background): grip sockets. Adds a non-deforming bone "LeftGrip" / "RightGrip" under each Hand bone, at the
# centre of the closed fist's grip channel, with the bone's Y axis along the bar (the knuckle row). Bars and dumbbells
# snap to these, in Blender test renders and in the Unity demo (Demo3D.cs), so every weight sits centred in the hand.
# The fist is sculpted solid, so the centre comes from slicing it across the knuckle row (left hand, rest pose):
#   palm-side face of the curled fingers x 0.405, back of the hand x 0.555, bottom of the fist z 0.61, fingertip/palm
#   crease z 0.71, the four fingers span y -0.03 .. 0.16. The channel runs straight front-to-back (along Y).
# Run in place, once, after kara_hand_fix.py: blender -b assets-src/kara_mixamo.blend -P assets-src/kara_grip_socket.py
import bpy
from mathutils import Vector

CENTRE = Vector((0.472, 0.065, 0.675))   # left hand; the right hand mirrors x. Middle of the fist across the fingers
                                         # (x 0.394..0.551 at this height), middle of the fist height (0.60..0.75), middle of the 4 fingers
AXIS = Vector((0, 1, 0))                 # along the knuckle row, front to back
P = 'mixamorig:'
a = bpy.data.objects['Kara']
bpy.context.view_layer.objects.active = a
bpy.ops.object.mode_set(mode='EDIT')
eb = a.data.edit_bones
for S, sx in (('Left', 1), ('Right', -1)):
    n = S + 'Grip'
    if n in eb: eb.remove(eb[n])
    b = eb.new(n); c = Vector((CENTRE.x * sx, CENTRE.y, CENTRE.z))
    b.head = c; b.tail = c + AXIS * 0.08; b.roll = 0
    b.parent = eb[P + S + 'Hand']; b.use_connect = False; b.use_deform = False
    print('socket', n, [round(v, 3) for v in b.head], 'axis', [round(v, 2) for v in AXIS])
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.wm.save_mainfile(); print('saved', bpy.data.filepath)
