"""Build the base-free Kauaʻi miniature from the full animated print, Blender 4.3."""
from pathlib import Path
import bpy

models = Path(__file__).resolve().parents[1] / 'public' / 'models'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(models / 'kilauea-point.glb'))
scene = bpy.context.scene
scene.frame_set(1)

# Use only the four grounded subjects. Neither the sky nor shore rotates with them.
roots = ['Little explorer', 'Nene Scout', 'Nene Pip', 'Kīlauea Point']
# The four root pivots follow the slope in the print. The island has level ground.
for name in roots:
    scene.objects[name].location.z = 0
bpy.context.view_layer.update()
details = {'Butterfly', 'Vent', 'Clog blossom', 'Clog blossom center', 'Caption',
           'Warp', 'Woven stripe', 'Nostril', 'Neck flute', 'Louver', 'Legend',
           'Standing seam', 'Fresnel prism', 'Brim stitching', 'Highlight', 'Tentacle'}
parts = [o for name in roots for o in scene.objects[name].children_recursive
         if o.type == 'MESH' and o.name.split('.')[0] not in details]
for obj in parts:
    transform = obj.matrix_world.copy()
    obj.parent = None
    obj.matrix_world = transform
    # Preserve the continuous brim and crown over the underlying hair.
    if obj.name.split('.')[0] in {'Indigo checks','Floppy brim','Cocoa cap'}:
        continue
    if len(obj.data.polygons) > 48:
        modifier = obj.modifiers.new('Island detail', 'DECIMATE')
        modifier.ratio = max(.11, 30 / len(obj.data.polygons))

floor = min((o.matrix_world @ v.co).z for o in parts for v in o.data.vertices)
bpy.ops.object.select_all(action='DESELECT')
for obj in parts:
    obj.location.z -= floor
    obj.select_set(True)

bpy.ops.export_scene.gltf(
    filepath=str(models / 'kilauea-point-mini.glb'), use_selection=True,
    export_animations=False, export_apply=True, export_texcoords=False)
