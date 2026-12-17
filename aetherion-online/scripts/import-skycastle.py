"""Import user-supplied skycastle.zip with Blender: blender -b -P scripts/import-skycastle.py -- /path/to/skycastle.zip."""
import bpy, io, pathlib, sys, tempfile, zipfile
archive=pathlib.Path(sys.argv[sys.argv.index('--')+1])
out=pathlib.Path(__file__).resolve().parent.parent/'public/assets/skycastle.glb'
out.parent.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    folder=pathlib.Path(tmp)
    with zipfile.ZipFile(archive) as outer:
        with zipfile.ZipFile(io.BytesIO(outer.read('source/model.zip'))) as inner:
            for name in ('model/SFMC_main.obj','model/SFMC_main.mtl','model/Textures/Main_Pallete.png'):
                target=folder/name
                target.parent.mkdir(parents=True,exist_ok=True)
                target.write_bytes(inner.read(name))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.obj_import(filepath=str(folder/'model/SFMC_main.obj'),forward_axis='NEGATIVE_Z',up_axis='Y')
    mat=bpy.data.materials.new('Castle palette')
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    tex=nodes.new('ShaderNodeTexImage')
    tex.image=bpy.data.images.load(str(folder/'model/Textures/Main_Pallete.png'))
    tex.image.pack()
    tex.interpolation='Closest'
    shader=nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.88
    mat.node_tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
    for ob in bpy.context.scene.objects:
        if ob.type=='MESH':
            ob.data.materials.clear()
            ob.data.materials.append(mat)
    bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_yup=True)
print('Exportado:',out)
