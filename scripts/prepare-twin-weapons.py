"""Private build: calibrate two supplied sword meshes, preserving their geometry and textures.
Run Blender with -b -P scripts/prepare-twin-weapons.py -- ../upload
Do not redistribute the original third-party assets without the appropriate permission.
"""
import bpy,numpy as np,zipfile,tempfile,pathlib,sys
from mathutils import Vector, Matrix
root=pathlib.Path(__file__).resolve().parents[1]
source=pathlib.Path(sys.argv[sys.argv.index('--')+1]).resolve()
with tempfile.TemporaryDirectory() as tmp:
 t=pathlib.Path(tmp)
 with zipfile.ZipFile(source/'sword-kirito-sao.zip') as z:(t/'Elucidator.glb').write_bytes(z.read('source/Elucidator.glb'))
 with zipfile.ZipFile(source/'sao-kirito-sword-3.zip') as z:(t/'nested.zip').write_bytes(z.read('source/kirito_sword_3.zip'))
 with zipfile.ZipFile(t/'nested.zip') as z:z.extractall(t)
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(t/'Elucidator.glb'))
 def meshes():return [o for o in bpy.context.scene.objects if o.type=='MESH']
 def points(o):return np.array([list(o.matrix_world@v.co) for v in o.data.vertices])
 def export_one(objs,name,center,axis,edge,length):
  axis=axis/np.linalg.norm(axis);edge=edge-axis*edge.dot(axis);edge/=np.linalg.norm(edge);thick=np.cross(edge,axis)
  basis=np.stack([edge,axis,thick]);vv=np.concatenate([points(o) for o in objs]);scale=length/np.ptp((vv-center)@axis)
  bpy.ops.object.select_all(action='DESELECT')
  for o in objs:
   mat=o.matrix_world.copy();o.parent=None;o.matrix_world=Matrix.Identity(4)
   for vert in o.data.vertices:vert.co=Vector(((np.array(mat@vert.co)-center)@basis.T*scale).tolist())
   o.data.update();o.select_set(True)
  bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
  # Normal map/roughness preserve original detail at a sensible texture budget.
  for slot in o.material_slots:
   if not slot.material or not slot.material.use_nodes:continue
   for node in slot.material.node_tree.nodes:
    if node.type=='TEX_IMAGE' and node.image and max(node.image.size)>1024:
     im=node.image;ratio=1024/max(im.size);im.scale(max(1,round(im.size[0]*ratio)),max(1,round(im.size[1]*ratio)))
  print(name,'length',length,'bounds',points(o).min(0),points(o).max(0));return o
 objs=meshes();v=np.concatenate([points(o) for o in objs]);c=v.mean(0);_,_,axes=np.linalg.svd(v-c,full_matrices=False);q=(v-c)@axes.T;axis=axes[0];edge=axes[1]
 # The textured sword's hilt is at the short, widened end of its PCA axis.
 if np.ptp(q[q[:,0]<np.quantile(q[:,0],.15),1])<np.ptp(q[q[:,0]>np.quantile(q[:,0],.85),1]):axis=-axis
 # Known source orientation: tip lies in the (negative X, negative Z) direction.
 if axis[0]>0:axis=-axis
 q=(v-c)@axis;lo,hi=q.min(),q.max();grip=v[(q>lo+(hi-lo)*.075)&(q<lo+(hi-lo)*.17)].mean(0)
 first=export_one(objs,'twinDawnModel',grip,axis,edge,1.12)
 # Load second mesh, and reconnect original texture maps if FBX material paths are missing.
 prior=set(bpy.context.scene.objects);bpy.ops.import_scene.fbx(filepath=str(next(t.glob('*.fbx'))));objs=[o for o in meshes() if o not in prior]
 hand=next(o for o in objs if o.name.startswith('hand_'));blade=next(o for o in objs if o.name.startswith('blade_'));h=points(hand);center=h.mean(0);axis=points(blade).mean(0)-center
 # Orient exactly along the long axis of the grip.
 _,_,ax=np.linalg.svd(h-center,full_matrices=False);direction=ax[0];direction*=np.sign(direction@axis);axis=direction
 for m in {m for o in objs for m in o.data.materials if m}:
  m.use_nodes=True;nodes=m.node_tree.nodes;links=m.node_tree.links;bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
  for suffix,socket in [('BaseColor','Base Color'),('Metallic','Metallic'),('Roughness','Roughness'),('Normal','Normal')]:
   file=next(t.glob('*_'+suffix+'.png'),None)
   if not file:continue
   image=bpy.data.images.load(str(file),check_existing=True);image.colorspace_settings.name='sRGB' if suffix=='BaseColor' else 'Non-Color';node=nodes.new('ShaderNodeTexImage');node.image=image
   if suffix=='Normal':normal=nodes.new('ShaderNodeNormalMap');links.new(node.outputs['Color'],normal.inputs['Color']);links.new(normal.outputs['Normal'],bs.inputs[socket])
   else:links.new(node.outputs['Color'],bs.inputs[socket])
 second=export_one(objs,'twinDuskModel',center,axis,np.array([1.,0,0]),1.08)
 bpy.ops.object.select_all(action='DESELECT');first.select_set(True);second.select_set(True);bpy.context.view_layer.objects.active=first
 # Blender Z-up, glTF Y-up: move local sword direction to Blender +Z before export.
 for o in [first,second]:
  for v in o.data.vertices:
   x,y,z=v.co;v.co=(x,-z,y)
  o.data.update()
 bpy.ops.export_scene.gltf(filepath=str(root/'public/assets/twin-weapon-models.glb'),export_format='GLB',use_selection=True,export_animations=False)
