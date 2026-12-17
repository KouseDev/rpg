"""Seleciona e otimiza os FBX autorizados: Blender 4.3+, zip de modelos e bônus de facções.
blender -b -P scripts/import-medieval.py -- /pasta/uploads
Não modifica os ZIPs. A versão 5.3 dos .blend requer Blender atualizado.
"""
import bpy, pathlib, sys, zipfile, tempfile, math
from mathutils import Matrix,Vector
src=pathlib.Path(sys.argv[sys.argv.index('--')+1]);root=pathlib.Path(__file__).resolve().parent.parent
out=root/'public/assets';out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
models=['Wall_Castle_Gatehouse_8m','Wall_Castle_Straight_8m','Tower_Castle_Corner_Round','Tower_Wooden_Watchtower','Siege_Tower_Mobile','Weapon_Knight_Longsword','Weapon_Greatsword_Claymore','Weapon_Battle_Axe_Double','Weapon_Flanged_War_Mace','Weapon_Guard_Halberd','Weapon_Heavy_Crossbow']
dedup={}
with tempfile.TemporaryDirectory() as d:
 p=pathlib.Path(d)
 with zipfile.ZipFile(src/'MedievalKingdomPBR_FBX_Pack_Part2.zip') as z:
  for n in z.namelist():
   if any(n.startswith('models/'+m+'/') for m in models):z.extract(n,p)
 with zipfile.ZipFile(src/'MedievalKingdomPBR_4Faction_Textures_Bonus.zip') as z:
  for n in z.namelist():
   if n.startswith('Faction_Textures/Faction_RoyalBlue/'):z.extract(n,p)
 for model in models:
  before=set(bpy.data.objects)
  bpy.ops.import_scene.fbx(filepath=str(p/'models'/model/(model+'.fbx')))
  obs=list(set(bpy.data.objects)-before)
  # Deixe o portão permanentemente aberto e levante a grade.
  if 'Gatehouse' in model:
   for o in obs:
    if o.name.startswith('Door_L'):o.rotation_euler.z+=math.pi/2
    elif o.name.startswith('Door_R'):o.rotation_euler.z-=math.pi/2
    elif o.name.startswith('Portcullis'):o.location.z+=3.05
  bpy.context.view_layer.update()
  meshes=[o for o in obs if o.type=='MESH']
  for o in meshes:
   world=o.matrix_world.copy();o.parent=None;o.matrix_world=world
   for i,m in enumerate(o.data.materials):
    if m is None:continue
    key=m.name.split('.')[0]
    if key in dedup:o.data.materials[i]=dedup[key];continue
    dedup[key]=m
    if m.node_tree:
     for node in m.node_tree.nodes:
      if node.type!='TEX_IMAGE' or not node.image:continue
      im=node.image
      path=pathlib.Path(bpy.path.abspath(im.filepath))
      if key=='Faction_Crimson':
       q=p/'Faction_Textures/Faction_RoyalBlue'/path.name.replace('Faction_Crimson','Faction_RoyalBlue')
       if q.exists():
        old=im;im=bpy.data.images.load(str(q),check_existing=True);im.colorspace_settings.name=old.colorspace_settings.name;node.image=im
      if max(im.size)>512:
       k=512/max(im.size);im.scale(round(im.size[0]*k),round(im.size[1]*k));im.file_format='PNG'
      if im.size[0]:im.pack()
  for o in obs:
   if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
  bpy.ops.object.select_all(action='DESELECT')
  for o in meshes:o.select_set(True)
  bpy.context.view_layer.objects.active=meshes[0]
  bpy.ops.object.join();o=bpy.context.object;o.name=model
  # Mesh local = coordenadas de mundo, com pivô no solo.
  o.data.transform(o.matrix_world);o.matrix_world=Matrix.Identity(4)
  print(model,'vertices',len(o.data.vertices),'bounds',tuple(round(x,2) for x in o.dimensions))
 bpy.ops.export_scene.gltf(filepath=str(out/'medieval-kit.glb'),export_format='GLB',export_yup=True,export_animations=False)
