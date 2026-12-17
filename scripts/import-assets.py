"""Blender: blender -b -P scripts/import-assets.py -- /pasta/dos/zips [diretório do diorama legado, opcional]
A cidade modular 0.5.5 é importada por import-houses.py.
Só importe arquivos cuja licença permita o uso pretendido.
"""
import bpy, pathlib, sys, zipfile, tempfile, io, math
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
source=pathlib.Path(args[0]); city=pathlib.Path(args[1]) if len(args)>1 else None
out=pathlib.Path(__file__).resolve().parent.parent/'public/assets';out.mkdir(exist_ok=True)
def reset():bpy.ops.wm.read_factory_settings(use_empty=True)
def image(p,maxsize=1024,normal=False):
    i=bpy.data.images.load(str(p))
    if normal:i.colorspace_settings.name='Non-Color'
    m=max(i.size)
    if m>maxsize:
        k=maxsize/m;i.scale(round(i.size[0]*k),round(i.size[1]*k))
        i.file_format='PNG'
    i.pack();return i
def material(p,n=None,pixel=False):
    m=bpy.data.materials.new('Material');m.use_nodes=True;nodes=m.node_tree.nodes;bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.8
    tex=nodes.new('ShaderNodeTexImage');tex.image=image(p,2048 if pixel else 1024);tex.interpolation='Closest' if pixel else 'Linear';m.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
    if n:
        texn=nodes.new('ShaderNodeTexImage');texn.image=image(n,1024,True);nm=nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.65;m.node_tree.links.new(texn.outputs['Color'],nm.inputs['Color']);m.node_tree.links.new(nm.outputs['Normal'],bs.inputs['Normal'])
    return m
def assign(mat):
    for o in bpy.context.scene.objects:
        if o.type=='MESH':
            o.data.materials.clear();o.data.materials.append(mat)
            for p in o.data.polygons:p.material_index=0
def export(name):bpy.ops.export_scene.gltf(filepath=str(out/name),export_format='GLB',export_yup=True,export_animations=True)
def obj(path):bpy.ops.wm.obj_import(filepath=str(path),forward_axis='NEGATIVE_Z',up_axis='Y')
if city is not None:
    reset();obj(city/'city.obj');assign(material(city/'palette.png',pixel=True));export('aetheria-city.glb')
with zipfile.ZipFile(source/'low-poly-forest-elf-rigged-3d-character.zip') as z:(out/'forest-elf.glb').write_bytes(z.read('source/forest_elf.glb'))
with tempfile.TemporaryDirectory() as td:
    t=pathlib.Path(td)
    for zipname,sub,objname,color,normal,name in [
      ('ghoul-vampire-the-devourer-of-the-damned.zip','source/GhoulVampire_Maia.zip','GhoulVampire_Maia.obj','GhoulVampire_Maia_Color.png','GhoulVampire_Maia_Normal.png','ghoul.glb'),
      ('wendigowolf-the-hunger-of-the-eternal-winter.zip','source/Wendigo_Wolf.zip','Wendigo_Wolf.obj','Wendigo_Maia_Color.png','Wendigo_Maia_Normal.png','wendigo.glb')]:
        with zipfile.ZipFile(source/zipname) as z,zipfile.ZipFile(io.BytesIO(z.read(sub))) as nested:
            (t/objname).write_bytes(nested.read(objname));(t/color).write_bytes(z.read('textures/'+color));(t/normal).write_bytes(z.read('textures/'+normal))
        reset();obj(t/objname);assign(material(t/color,t/normal));export(name)
    with zipfile.ZipFile(source/'free-fantasy-orc-weapons.zip') as z:
        f=t/'weapons.fbx';f.write_bytes(z.read('source/SimplePolygon_OrcFantasyWeapons_v1.fbx'));p=t/'weapons.png';p.write_bytes(z.read('textures/SimplePolygon_MultiColorPalette.png'))
    reset();bpy.ops.import_scene.fbx(filepath=str(f));assign(material(p,pixel=True));print('WEAPONS',[(o.name,tuple(o.dimensions)) for o in bpy.context.scene.objects if o.type=='MESH']);export('orc-weapons.glb')
print('Assets exportados em',out)
