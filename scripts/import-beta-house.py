"""Convert supplied Pure3D OBJ + original textures to a compact GLB.
Run: blender -b -P scripts/import-beta-house.py -- /path/Pure3D_Medieval_bld_13.zip
Raw mesh and textures are not republished in Git.
"""
import bpy, pathlib, sys, zipfile, tempfile, re
from mathutils import Matrix
src=pathlib.Path(sys.argv[sys.argv.index('--')+1]).resolve()
out=pathlib.Path(__file__).resolve().parents[1]/'public/assets'/'pure3d-house.glb'
with tempfile.TemporaryDirectory() as td:
 root=pathlib.Path(td)
 # Explicit regular entries only, no arbitrary archive paths.
 with zipfile.ZipFile(src) as z:
  for n in z.namelist():
   if n.startswith('bld_13/obj/') and n.endswith(('.obj','.mtl')) or n=='bld_13/textures.zip':
    q=root/pathlib.Path(n).name;q.write_bytes(z.read(n))
 with zipfile.ZipFile(root/'textures.zip') as z:
  for n in z.namelist():
   if re.fullmatch(r'textures/[a-z0-9_-]+-[dn]\.tga',n): (root/pathlib.Path(n).name).write_bytes(z.read(n))
 mtl=next(root.glob('*.mtl'))
 s=mtl.read_text(errors='replace')
 s=re.sub(r'(?m)^\s*map_(Ka|Kd|d)\s+.*[\\/]([^\\/\n\r]+)\s*$',lambda m:f'map_{m[1]} {m[2]}',s)
 mtl.write_text(s)
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.wm.obj_import(filepath=str(next(root.glob('*.obj'))),forward_axis='NEGATIVE_Z',up_axis='Y')
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
 for o in meshes:
  mat=o.matrix_world.copy();o.parent=None;o.data.transform(mat);o.matrix_world=Matrix.Identity(4)
 # Rebuild material nodes, correct UV textures and normal maps. No texture fallback if a map is present.
 mapping={'roof_wood':'roof_woodtile'}
 for m in bpy.data.materials:
  name=mapping.get(m.name,m.name)
  m.use_nodes=True;t=m.node_tree;t.nodes.clear()
  bs=t.nodes.new('ShaderNodeBsdfPrincipled');outnode=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(bs.outputs['BSDF'],outnode.inputs['Surface']);bs.inputs['Roughness'].default_value=.79
  for suffix in ['d','n']:
   f=root/(name+'-'+suffix+'.tga')
   if not f.exists(): continue
   im=bpy.data.images.load(str(f),check_existing=True);im.name=name+'-'+suffix
   if suffix=='n':im.colorspace_settings.name='Non-Color'
   if max(im.size)>1024:
    ratio=1024/max(im.size);im.scale(round(im.size[0]*ratio),round(im.size[1]*ratio))
   # Save PNG (normal) / JPEG (albedo) for compact portable GLB.
   f2=root/(name+'-'+suffix+('.jpg' if suffix=='d' else '.png'))
   im.file_format='JPEG' if suffix=='d' else 'PNG';im.filepath_raw=str(f2);im.save();im.pack()
   tx=t.nodes.new('ShaderNodeTexImage');tx.image=im
   if suffix=='d':t.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
   else:
    norm=t.nodes.new('ShaderNodeNormalMap');norm.inputs['Strength'].default_value=.58;t.links.new(tx.outputs['Color'],norm.inputs['Color']);t.links.new(norm.outputs['Normal'],bs.inputs['Normal'])
 bpy.ops.object.select_all(action='DESELECT')
 for o in meshes:o.select_set(True)
 bpy.context.view_layer.objects.active=meshes[0];bpy.ops.object.join()
 ob=bpy.context.object;ob.name='Pure3DHouse'
 print('house bounds',list(ob.dimensions),'vertices',len(ob.data.vertices),'material slots',len(ob.material_slots))
 bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_yup=True,export_animations=False,export_image_format='AUTO')
