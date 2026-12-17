"""Optimized variant of the existing private house asset, preserving materials/UVs."""
import bpy,pathlib
out=pathlib.Path(__file__).resolve().parent.parent/'public/assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(out/'city-houses.glb'))
for o in bpy.context.scene.objects:
    if o.type!='MESH':continue
    bpy.context.view_layer.objects.active=o
    # Preserve seams and silhouette; large flat surfaces need far fewer triangles.
    mod=o.modifiers.new('Private gameplay LOD','DECIMATE');mod.ratio=.42
    bpy.ops.object.modifier_apply(modifier=mod.name)
    print(o.name,len(o.data.polygons))
bpy.ops.export_scene.gltf(filepath=str(out/'city-houses-lod.glb'),export_format='GLB',export_animations=False,export_yup=True)
