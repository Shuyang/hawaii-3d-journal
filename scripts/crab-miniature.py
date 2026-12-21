"""Build the static Oʻahu tabletop vignette from the animated print (Blender 4.3)."""
from pathlib import Path
import bpy

models = Path(__file__).resolve().parents[1] / 'public' / 'models'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(models / 'cajun-crab.glb'))
scene = bpy.context.scene
scene.frame_set(1)

# Leave the island visible under the table. Keep the seat, diners and seafood.
omit = {
    'Lagoon plinth', 'Pinstripe inlay', 'Mint rim', 'Oak floor', 'Board seam',
    'Curved back frame', 'Back piping', 'Espresso upholstery', 'Tuft', 'Button',
    'Oak fluting', 'Maple rail', 'Brass edge', 'Pacific enamel', 'Cajun Crab Waikiki',
    'Gleam', 'Printed lettering', 'Cola', 'Bubbles', 'Rice', 'Green onion', 'Garlic',
    'Candy friendship bracelet', 'Shell dots', 'Shrimp glint', 'Glass highlight',
    'Crab blush', 'Glint', 'Brass ring', 'Sleeve seam', 'Bib binding', 'Pull tab',
}
parts = []
for obj in list(scene.objects):
    if obj.type != 'MESH' or obj.name.split('.')[0] in omit:
        continue
    transform = obj.matrix_world.copy()
    obj.parent = None
    obj.matrix_world = transform
    if len(obj.data.polygons) > 42:
        decimate = obj.modifiers.new('Island detail', 'DECIMATE')
        decimate.ratio = max(.085, 28 / len(obj.data.polygons))
    parts.append(obj)

floor = min((obj.matrix_world @ v.co).z for obj in parts for v in obj.data.vertices)
bpy.ops.object.select_all(action='DESELECT')
for obj in parts:
    obj.location.z -= floor
    obj.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(models / 'cajun-crab-mini.glb'), use_selection=True,
    export_animations=False, export_apply=True, export_texcoords=False)
