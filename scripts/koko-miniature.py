"""Rebuild the little Oʻahu hikers with Blender 4.3 in background mode."""
from pathlib import Path
import bpy
from mathutils import Quaternion

models = Path(__file__).resolve().parents[1] / 'public' / 'models'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(models / 'koko-head.glb'))
scene = bpy.context.scene
scene.frame_set(1)

# Ground each climber on a few short ties, leaving the hillside and sky in the print.
girl, dad = scene.objects['Trailblazer'], scene.objects['Dad']
girl.location = (-1.34, .29, .51)
dad.location = (1.30, -.81, .13)
# From the overhead island camera both brims would shade their faces. Lift
# the heads for the miniature only, keeping the wave in the print unchanged.
for name, yaw, pitch in [('Look back', -.09, -.58), ('Looking up', .45, -.48)]:
    head = scene.objects[name]
    head.animation_data_clear()
    head.rotation_quaternion = (Quaternion((0, 0, 1), yaw) @ head.rotation_quaternion
                                @ Quaternion((1, 0, 0), pitch))
bpy.context.view_layer.update()
omit = {'Felled seam', 'Eyelet', 'Stitch', 'Strap snaps', 'Peak seam', 'Zipper pull',
        'Topstitch', 'Sport stripe', 'Lace', 'Whale eye',
        'Ridge logo', 'Ankle stripe', 'Pocket zip', 'Wave', 'Sunray'}
parts = [o for root in (girl, dad) for o in root.children_recursive
         if o.type == 'MESH' and o.name.split('.')[0] not in omit]
for obj in parts:
    transform = obj.matrix_world.copy()
    obj.parent = None
    obj.matrix_world = transform
    if obj.name.split('.')[0] in {'Six-panel cap', 'Curved bill', 'Cocoa cap', 'Mochi'}:
        continue
    if len(obj.data.polygons) > 48:
        modifier = obj.modifiers.new('Island detail', 'DECIMATE')
        modifier.ratio = max(.10, 24 / len(obj.data.polygons))

for i, (x, y, top) in enumerate([(1.05, -1.085, .13), (.20, -.535, .32), (-.89, .29, .51)]):
    tie = scene.objects[f'Railway tie {i:02}']
    tie.location = (x, y, top / 2)
    tie.dimensions = (3.32, .5 if i < 2 else .74, top)
    parts.append(tie)

bpy.ops.object.select_all(action='DESELECT')
for obj in parts:
    obj.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(models / 'koko-head-mini.glb'), use_selection=True,
    export_animations=False, export_apply=True, export_texcoords=False)
