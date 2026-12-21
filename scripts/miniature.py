"""Regenerate the Waikīkī map asset with Blender 4.3 from the full scene."""
import os
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath('public/models/seaside.glb'))
objects = list(bpy.context.scene.objects)

# Keep complete foreground assemblies. Guard the ranges against a reordered export.
groups = [
    ('Peach   /   face', 'Windblown dunes'),
    ('Pool stripes', 'Sand fleck'),
    ('Cherry crab', 'Fresh coconut'),
    ('Fresh coconut', 'Sea star'),
]
names = [obj.name for obj in objects]
for obj in objects:
    obj.select_set(False)

for start, end in groups:
    parts = objects[names.index(start):names.index(end)]
    assert parts
    floor = min((obj.matrix_world @ v.co).z for obj in parts for v in obj.data.vertices)
    for obj in parts:
        # Skip the towel tassels and tiny facial highlights at map scale.
        if obj.name.startswith(('Fringe', 'Blush mark', 'Spark', 'Lens glint')):
            continue
        if start == 'Pool stripes' and not obj.name.startswith(('Lagoon pillow','Cushion cord')):
            # The original towel drapes over uneven dunes. Fit it to the island beach.
            matrix = obj.matrix_world
            inverse = matrix.inverted()
            for v in obj.data.vertices:
                p = matrix @ v.co
                p.z = .025 + .19 * (p.z - floor)
                v.co = inverse @ p
        else:
            obj.location.z -= .22 if start in ('Pool stripes','Peach   /   face') else floor
        if len(obj.data.polygons) > 50:
            modifier = obj.modifiers.new('Island scale', 'DECIMATE')
            modifier.ratio = max(40 / len(obj.data.polygons), .055 if obj.name == 'Pool stripes' else .16)
        obj.select_set(True)

bpy.ops.export_scene.gltf(
    filepath=os.path.abspath('public/models/seaside-mini.glb'), use_selection=True,
    export_animations=False, export_apply=True, export_texcoords=False)
