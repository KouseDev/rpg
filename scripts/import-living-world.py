"""Build private GLBs from the user-supplied environment packs.
blender -b -t 3 -P scripts/import-living-world.py -- ../upload
Geometry is normalized for the shared placement manifest; textures are packed.
"""
import bpy, pathlib, sys, tempfile, zipfile, math
from mathutils import Vector, Matrix, Quaternion
src=pathlib.Path(sys.argv[sys.argv.index('--')+1]).resolve()
dest=pathlib.Path(__file__).resolve().parent.parent/'public/assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat_from_image(name,imgpath):
    im=bpy.data.images.load(str(imgpath),check_existing=True);im.pack()
    if max(im.size)>1024:im.scale(1024,1024);im.pack()
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;bs=n.get('Principled BSDF');bs.inputs['Roughness'].default_value=.83
    tx=n.new('ShaderNodeTexImage');tx.image=im;m.node_tree.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
    return m
def load(p):
    before=set(bpy.data.objects)
    if p.suffix.lower()=='.fbx':bpy.ops.import_scene.fbx(filepath=str(p),use_anim=False)
    elif p.suffix.lower()=='.obj':
        bpy.ops.wm.obj_import(filepath=str(p)) if hasattr(bpy.ops.wm,'obj_import') else bpy.ops.import_scene.obj(filepath=str(p))
    else:bpy.ops.import_scene.gltf(filepath=str(p))
    return [o for o in bpy.data.objects if o not in before]
def mesh_bounds(mesh):
    coords=[o.matrix_world@Vector(c) for o in mesh for c in o.bound_box]
    return Vector([min(v[i] for v in coords) for i in range(3)]),Vector([max(v[i] for v in coords) for i in range(3)])
def static(name,objects,mat=None):
    meshes=[o for o in objects if o.type=='MESH' and o.name!='Icosphere' and not o.name.startswith('Icosphere.')]
    if not meshes:raise RuntimeError(name)
    for o in meshes:
        o.data=o.data.copy();mw=o.matrix_world.copy();o.parent=None;o.data.transform(mw);o.matrix_world=Matrix.Identity(4)
        if mat:
            o.data.materials.clear();o.data.materials.append(mat)
            for poly in o.data.polygons:poly.material_index=0
    for o in objects:
        if o not in meshes:bpy.data.objects.remove(o,do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes:o.select_set(True)
    bpy.context.view_layer.objects.active=meshes[0];bpy.ops.object.join();o=bpy.context.object
    lo,hi=mesh_bounds([o]);dim=hi-lo;mid=(hi+lo)*.5
    o.data.transform(Matrix.Diagonal(Vector((1/max(dim.x,.0001),1/max(dim.y,.0001),1/max(dim.z,.0001),1)))@Matrix.Translation(Vector((-mid.x,-mid.y,-lo.z))))
    o.name=name;print('IMPORTED',name,tuple(round(v,3) for v in dim),len(o.data.polygons),flush=True)
    return o
def export(name):
    bpy.ops.export_scene.gltf(filepath=str(dest/(name+'.glb')),export_format='GLB',export_animations=False,export_yup=True)
with tempfile.TemporaryDirectory() as td:
    temp=pathlib.Path(td)
    packs={}
    def pack(key,filename,texture=None):
        d=temp/key;d.mkdir()
        with zipfile.ZipFile(src/filename) as z:z.extractall(d)
        packs[key]=(d,mat_from_image(key,d/texture) if texture else None)
    def take(key,file,name):
        d,m=packs[key];return static(name,load(d/file),m)
    pack('architecture','free-medieval-houses-3d-low-poly-pack.zip')
    d,_=packs['architecture'];im=next(d.rglob('*.png'));packs['architecture']=(d,mat_from_image('House atlas',im))
    for i in [1,3,6,9,12,17]:
        d,_=packs['architecture'];p=next(x for x in (d/'fbx/House_Full_ordinar').glob('*.fbx') if x.stem.lower()==f'house_{i:02d}_full')
        take('architecture',p.relative_to(d),f'house{i}')
    pack('props','free-medieval-props-3d-low-poly-pack.zip','Textures/T_Medieval_ Props.png')
    for k,f in {'barrel':'Barrel','box':'Box','well':'Well','hay':'Haystack_01','woodpile':'Firewood','pot':'Pot_01','trough':'Trough','chest':'Chest','bucket':'Bucket','sign':'Signpost_01','basin':'Basin','stump':'Stump','axe':'Axe','fork':'Fork'}.items():take('props',f'Fbx/{f}.fbx',k)
    pack('environment','free-environment-props-3d-low-poly-models.zip','Texture/Texture.png')
    for k,f in {'bench':'bench','lamp':'Lamp_3','fence':'Fense_1','bag':'Bag_1','pavers':'Road_stone_2'}.items():take('environment',f'FBX/{f}.fbx',k)
    pack('village','modular_village_collection.zip')
    for k,f in {'cart':'Prop_Cart_1_Hay','cartbarrels':'Prop_Cart_1_Barrels','boat':'Prop_Boat_1','awning':'Canopy_Full','crate':'Prop_Crate_1_Open','streetlamp':'Prop_Lamp_Street'}.items():take('village',f'Modular Village/{f}.obj',k)
    pack('weapons','Low Poly Weapon Pack with Image Texture - by Kickin It Studios.zip','Low Poly Weapon Texture.png')
    for k,f in {'armsword':'Arming_Sword','greatsword':'Great_Sword','dagger':'Dagger','displaybow':'Bow','displayaxe':'Bearded_Axe','hammer':'Anvil_Hammer','staff':'Wizard_Staff'}.items():take('weapons',f'Weapons for Itch with image texture.fbx_{f}.fbx',k)
    export('living-props')
    # People retain original bones and atlas. Wrap each rig independently for shared clones.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    pack('people','Free Medieval 3D People Low Poly Pack.zip','texture/people_texture_map.png')
    d,m=packs['people']
    for k,f in {'villager1':'peasant_1','villager2':'peasant_3','villager3':'peasant_5','villager4':'city_dwellers_1','villager5':'city_dwellers_2','villager6':'rich_citizzens_2','villager7':'rich_citizzens_3','villager8':'king'}.items():
        ob=load(d/f'fbx/people_unity/{f}.fbx');mesh=[o for o in ob if o.type=='MESH'];lo,hi=mesh_bounds(mesh);mid=(hi+lo)*.5
        group=bpy.data.objects.new(k,None);bpy.context.collection.objects.link(group)
        for o in ob:
            if o.parent not in ob:o.parent=group
            if o.type=='MESH':
                o.data.materials.clear();o.data.materials.append(m)
                for p in o.data.polygons:p.material_index=0
            if o.type=='ARMATURE':
                # Prefix bones so names are unique in combined GLB.
                for b in o.data.bones:b.name=k+'_'+b.name
        s=1.75/max(hi.z-lo.z,.1);group.scale=(s,s,s);group.location=(-mid.x*s,-mid.y*s,-lo.z*s)
    export('living-people')
    # Headless modular outfits are displayed on tailoring dummies, never falsely
    # assigned to the differently-rigged player model.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    pack('outfits','Modular Character Outfits - Fantasy[Standard].zip')
    d,_=packs['outfits']
    for k,f in [('peasantoutfit','Male_Peasant'),('rangeroutfit','Female_Ranger')]:
        p=next(x for x in d.rglob(f+'.gltf') if 'Legacy' not in str(x) and '/Outfits/' in str(x))
        ob=load(p);meshes=[o for o in ob if o.type=='MESH' and not o.name.startswith('Icosphere')]
        for img in bpy.data.images:
            if img.size[0]>1024 or img.size[1]>1024:img.scale(1024,1024);img.pack()
        # Rotate shoulders from T-pose using the armature-space Z-axis equivalent.
        arm=next((o for o in ob if o.type=='ARMATURE'),None)
        if arm:
            for b in arm.pose.bones:
                n=b.name.lower()
                if 'upperarm' in n and n.endswith(('_l','_r')):
                    axis=(arm.matrix_world@b.bone.matrix_local).to_quaternion().inverted()@Vector((0,1,0))
                    b.rotation_mode='QUATERNION';b.rotation_quaternion=Quaternion(axis, math.radians(75 if n.endswith('_l') else -75))
        bpy.context.view_layer.update()
        for o in meshes:
            ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get());new=bpy.data.meshes.new_from_object(ev);o.modifiers.clear();o.data=new
        static(k,ob)
    export('living-outfits')
