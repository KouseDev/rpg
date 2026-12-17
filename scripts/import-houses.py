"""Texturiza e converte a casa medieval fornecida, sem alterar o .blend original.
blender -b -P scripts/import-houses.py -- /pasta/upload
Apenas materiais e geometria do arquivo autorizado; exporta uma malha GLB com telhado tingível.
"""
import bpy, numpy as np, math, pathlib, sys, tempfile, struct, zlib
from mathutils import Matrix
source=pathlib.Path(sys.argv[sys.argv.index('--')+1])
out=pathlib.Path(__file__).resolve().parent.parent/'public/assets'
bpy.ops.wm.open_mainfile(filepath=str(source/'Medieval_Small_House.blend'))
mesh=[o for o in bpy.context.scene.objects if o.type=='MESH']
for o in list(bpy.context.scene.objects):
    if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
# Texturas originais geradas por código: grão de madeira, pedra, estuque e ardósia.
N=256;Y,X=np.mgrid[0:N,0:N];rng=np.random.default_rng(419)
def texture(name,base,kind):
    noise=rng.normal(0,1.8,(N,N))
    if kind=='wood':
        noise+=6*np.sin(X*.19+1.5*np.sin(Y*.024))+2*np.sin(X*.61+np.sin(Y*.045))
        noise-=13*((X%64)<3)
    elif kind=='stone':
        row=Y//32;xx=(X+(row%2)*32)%64;yy=Y%32
        edge=(xx<2)|(xx>61)|(yy<2)|(yy>29)
        noise+=5*np.sin((row*29+(X+(row%2)*32)//64)*1.2)+3*np.sin(X*.16+Y*.21)
        noise-=edge*22
    elif kind=='roof':
        noise+=3*np.sin(X*.14)+4*np.cos(Y*.17)+rng.normal(0,1,(N,N))
    elif kind=='plaster':
        noise+=3*np.sin(X*.037+Y*.023)+2*np.cos(Y*.11-X*.07)
    rgb=np.clip(np.array(base)[None,None,:]+noise[:,:,None],0,255).astype(np.uint8)
    # Encode the actual sRGB bytes before loading. Changing Blender's generated
    # image colorspace after assigning pixels can discard the pixel buffer.
    def chunk(k,data):return struct.pack('>I',len(data))+k+data+struct.pack('>I',zlib.crc32(k+data)&0xffffffff)
    raw=b''.join(b'\x00'+rgb[i].tobytes() for i in range(N))
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',N,N,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
    with tempfile.TemporaryDirectory() as td:
        path=pathlib.Path(td)/(name+'.png');path.write_bytes(png)
        im=bpy.data.images.load(str(path));im.name=name;im.pack()
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.86
    tx=mat.node_tree.nodes.new('ShaderNodeTexImage');tx.image=im;mat.node_tree.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
    return mat
materials={
 'timber':texture('Oak beams',(92,66,45),'wood'),
 'plaster':texture('Warm lime plaster',(217,201,165),'plaster'),
 'stone':texture('Weathered sandstone',(125,123,111),'stone'),
 'door':texture('Dark oak doors',(108,78,51),'wood'),
 'metal':texture('Forged iron',(58,64,65),'roof'),
 'glass':texture('Amber windows',(216,158,79),'roof')
}
roof=texture('Roof Tile',(229,229,229),'roof')
def kind(name):
    if name in ['Main_Roof','Small_Roof_Down','Small_Roof_Up']:return 'roof'
    if name.startswith(('Rock','Tube')):return 'stone'
    if name.startswith(('Window','Glass')) and 'Wood' not in name:return 'glass'
    if name.startswith(('Hand_Door','Hanging','Light')):return 'metal'
    if name.startswith(('Door','Tag','Window_Wood','Frame')):return 'door'
    if 'Collum' in name or 'Colum' in name or 'Floor' in name or 'row.' in name:return 'timber'
    return 'plaster'
# Bake object transforms, project UVs using dominant axis, preserve the detailed roof.
for o in mesh:
    mw=o.matrix_world.copy();o.parent=None;o.data.transform(mw);o.matrix_world=Matrix.Identity(4)
    k=kind(o.name);o.data.materials.clear();o.data.materials.append(roof if k=='roof' else materials[k])
    uv=o.data.uv_layers.active or o.data.uv_layers.new(name='Generated UV')
    for p in o.data.polygons:
        p.material_index=0
        axis=max(range(3),key=lambda j:abs(p.normal[j]))
        axes=[j for j in range(3) if j!=axis]
        for li in p.loop_indices:
            co=o.data.vertices[o.data.loops[li].vertex_index].co
            u,v=co[axes[0]],co[axes[1]];uv.data[li].uv=(u*.72,v*.72)
# One mesh, multiple materials per variant; roof color changes without geometry duplication at runtime.
bpy.ops.object.select_all(action='DESELECT')
for o in mesh:o.select_set(True)
bpy.context.view_layer.objects.active=mesh[0];bpy.ops.object.join()
base=bpy.context.object;base.name='House'
for o in bpy.context.scene.objects:
    if o.type=='MESH':
        print(o.name,len(o.data.vertices),list(o.dimensions))
bpy.ops.export_scene.gltf(filepath=str(out/'city-houses.glb'),export_format='GLB',export_animations=False,export_yup=True)
