"""Retarget user-provided CC0 Quaternius outfits to Aetherion's live skeleton.
Run: python scripts/prepare-avatar-outfits.py ../upload
Creates one compact private GLB, four actual silhouettes, shared materials,
separate optional hoods, no duplicated rig, no original open hands."""
import json,struct,zipfile,pathlib,sys,io,math
import numpy as np
from scipy.spatial.transform import Rotation
from PIL import Image
src=pathlib.Path(sys.argv[1]); out=pathlib.Path(__file__).resolve().parents[1]/'public/assets/avatar-outfits.glb'
z=zipfile.ZipFile(src/'Modular Character Outfits - Fantasy[Standard].zip')
names=['hips','torso','head','aL','eL','hL','aR','eR','hR','tL','kL','fL','tR','kR','fR']
points=dict(zip(names,[(0,.92,0),(0,.98,0),(0,1.50,0),(.212,1.405,0),(.212,1.115,0),(.212,.86,0),(-.212,1.405,0),(-.212,1.115,0),(-.212,.86,0),(.10,.902,0),(.10,.472,0),(.10,.042,0),(-.10,.902,0),(-.10,.472,0),(-.10,.042,0)]))
points={k:np.array(v,dtype=float) for k,v in points.items()}
parents={'torso':'hips','head':'torso','aL':'torso','aR':'torso','eL':'aL','eR':'aR','hL':'eL','hR':'eR','tL':'hips','tR':'hips','kL':'tL','kR':'tR','fL':'kL','fR':'kR'}
g={'asset':{'version':'2.0','generator':'Aetherion outfit retarget'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[],'skins':[],'meshes':[],'buffers':[{}],'bufferViews':[],'accessors':[],'materials':[],'images':[],'textures':[],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}]}
buf=bytearray()
def view(b,target=None):
 while len(buf)%4:buf.append(0)
 i=len(g['bufferViews']);v={'buffer':0,'byteOffset':len(buf),'byteLength':len(b)}
 if target:v['target']=target
 g['bufferViews'].append(v);buf.extend(b);return i
def accessor(a,component,kind,target=None,bounds=False):
 a=np.ascontiguousarray(a);d={'bufferView':view(a.tobytes(),target),'componentType':component,'count':len(a),'type':kind}
 if bounds:d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
 g['accessors'].append(d);return len(g['accessors'])-1
for n in names:
 par=parents.get(n); node={'name':n,'translation':(points[n]-points[par] if par else points[n]).tolist(),'children':[]};g['nodes'].append(node)
 if par:g['nodes'][names.index(par)]['children'].append(names.index(n))
for node in g['nodes']:
 if not node['children']:del node['children']
ib=[]
for n in names:
 m=np.eye(4,dtype='<f4');m[:3,3]=-points[n];ib.append(m.T.reshape(16))
g['skins']=[{'joints':list(range(len(names))),'skeleton':0,'inverseBindMatrices':accessor(np.array(ib,dtype='<f4'),5126,'MAT4')}]
basep=next(p for p in z.namelist() if '/Outfits/Male_Ranger.gltf' in p and 'Legacy' not in p and 'glTF' in p).rsplit('/',1)[0]+'/'
matidx={}
def material(kind):
 if kind in matidx:return matidx[kind]
 def tx(name,size,lossy=False):
  raw=z.read(basep+'T_'+kind+'_'+name+'.png');im=Image.open(io.BytesIO(raw)).convert('RGB');im.thumbnail((size,size),Image.Resampling.LANCZOS);b=io.BytesIO();im.save(b,format='JPEG' if lossy else 'PNG',quality=91,optimize=True)
  i=len(g['images']);g['images'].append({'bufferView':view(b.getvalue()),'mimeType':'image/jpeg' if lossy else 'image/png'})
  j=len(g['textures']);g['textures'].append({'sampler':0,'source':i});return j
 matidx[kind]=len(g['materials']);g['materials'].append({'name':kind,'pbrMetallicRoughness':{'baseColorTexture':{'index':tx('BaseColor',1024,True)},'metallicRoughnessTexture':{'index':tx('ORM',512)},'metallicFactor':.62,'roughnessFactor':.89},'normalTexture':{'index':tx('Normal',512),'scale':.62},'doubleSided':True});return matidx[kind]
def rotate(a,b):
 a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);cross=np.cross(a,b);dot=np.dot(a,b)
 if np.linalg.norm(cross)<1e-7:return np.eye(3) if dot>0 else Rotation.from_rotvec(np.pi*np.array([0,0,1])).as_matrix()
 return Rotation.from_rotvec(cross/np.linalg.norm(cross)*math.acos(np.clip(dot,-1,1))).as_matrix()
for gender in ['Male','Female']:
 for kind in ['Peasant','Ranger']:
  tag=gender.lower()+kind; d=json.loads(z.read(basep+gender+'_'+kind+'.gltf')); data=z.read(basep+gender+'_'+kind+'.bin');nodes=d['nodes'];par={j:i for i,x in enumerate(nodes) for j in x.get('children',[])}
  cache={}
  def world(i):
   if i in cache:return cache[i]
   x=nodes[i];m=np.eye(4);m[:3,:3]=Rotation.from_quat(x.get('rotation',[0,0,0,1])).as_matrix()@np.diag(x.get('scale',[1,1,1]));m[:3,3]=x.get('translation',[0,0,0]);cache[i]=world(par[i])@m if i in par else m;return cache[i]
  srcpoints={x['name']:world(i)[:3,3] for i,x in enumerate(nodes)}
  def read(i):
   a=d['accessors'][i];v=d['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];typ={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']];dtype=np.dtype(typ)
   ar=np.ndarray((a['count'],n),dtype=dtype,buffer=data,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',n*dtype.itemsize),dtype.itemsize)).copy()
   if a.get('normalized'):ar=ar.astype(float)/np.iinfo(dtype).max
   return ar
  smap={'root':'hips','pelvis':'hips','spine_01':'torso','spine_02':'torso','spine_03':'torso','neck_01':'torso','Head':'head'}
  sourceAnchor={'hips':'pelvis','torso':'pelvis','head':'Head'}
  targetAnchor={'hips':points['hips'],'torso':points['hips'],'head':points['head']}
  matrices={}
  scaleY=(points['aL'][1]-points['hips'][1])/(srcpoints['upperarm_l'][1]-srcpoints['pelvis'][1])
  torsoScale=np.diag([1.10 if gender=='Male' else 1.22,scaleY,.93 if gender=='Male' else .89])
  matrices['hips']=torsoScale;matrices['torso']=torsoScale;matrices['head']=np.diag([.92,1.0,.93])
  for side,suf in [('L','l'),('R','r')]:
   for key,bone in [('a','upperarm'),('e','lowerarm'),('h','hand'),('t','thigh'),('k','calf'),('f','foot')]:
    key+=side; bone+='_'+suf;smap[bone]=key;sourceAnchor[key]=bone;targetAnchor[key]=points[key]
   smap['clavicle_'+suf]='torso';smap['ball_'+suf]='f'+side
   for key,nxt in [('a','e'),('e','h'),('t','k'),('k','f')]:
    a,b=key+side,nxt+side;v=srcpoints[sourceAnchor[b]]-srcpoints[sourceAnchor[a]];t=points[b]-points[a];u=v/np.linalg.norm(v)
    radial=.94 if gender=='Male' else .92
    scale=radial*np.eye(3)+(np.linalg.norm(t)/np.linalg.norm(v)-radial)*np.outer(u,u)
    matrices[a]=rotate(v,t)@scale
   matrices['h'+side]=matrices['e'+side];matrices['f'+side]=np.diag([.94,.90,.94])
  jointnames=[nodes[i]['name'] for i in d['skins'][0]['joints']]
  for n in jointnames:
   if n not in smap:
    if n.endswith('_l'):smap[n]='hL' if any(x in n for x in ['index','ring','pinky','thumb','middle']) else 'fL' if 'ball' in n else 'torso'
    elif n.endswith('_r'):smap[n]='hR' if any(x in n for x in ['index','ring','pinky','thumb','middle']) else 'fR' if 'ball' in n else 'torso'
    elif 'index' in n or 'ring' in n or 'pinky' in n or 'thumb' in n or 'middle' in n:smap[n]='hL' if '_l' in n else 'hR'
    else:smap[n]='head' if 'head' in n.lower() else 'torso'
  parts={'body':[],'hood':[]}
  for i,node in enumerate(nodes):
   if 'mesh' not in node:continue
   label='hood' if 'Hood' in node['name'] else 'body'
   for pr in d['meshes'][node['mesh']]['primitives']:
    a=pr['attributes'];p=read(a['POSITION']);uv=read(a['TEXCOORD_0']);ji=read(a['JOINTS_0']).astype(int);we=read(a['WEIGHTS_0']).astype(float);idx=read(pr['indices']).ravel().reshape(-1,3)
    m=world(i);p=p@m[:3,:3].T+m[:3,3]
    # Remove the open model fingertips, use weapon-aligned procedural hands on both bodies.
    if 'Arms' in node['name']:
     maxHand=abs(srcpoints['hand_l'][0])+.025
     idx=idx[np.abs(p[idx][:,:,0]).mean(axis=1)<maxHand]
    pos=np.zeros_like(p,dtype=float); weights=np.zeros((len(p),len(names)),dtype=float)
    for original,n in enumerate(jointnames):
     target=smap[n];k=names.index(target);w=(we*(ji==original)).sum(axis=1)
     if not w.any():continue
     anchor=sourceAnchor[target];tr=(p-srcpoints[anchor])@matrices[target].T+targetAnchor[target]
     pos+=w[:,None]*tr;weights[:,k]+=w
    order=np.argsort(-weights,axis=1)[:,:4];w=np.take_along_axis(weights,order,axis=1);total=w.sum(axis=1);zero=total<1e-7
    if np.any(zero):order[zero,0]=0;w[zero,0]=1;total[zero]=1;pos[zero]=p[zero]@torsoScale.T
    w/=total[:,None]
    pos=pos.astype('<f4');idx=idx.astype('<u4');parts[label].append((pos,uv.astype('<f4'),order.astype('<u2'),w.astype('<f4'),idx))
  for label,arrays in parts.items():
   if not arrays:continue
   offsets=0;inds=[]
   for p,u,j,w,i in arrays:inds.append(i+offsets);offsets+=len(p)
   pos,uv,ji,we=[np.concatenate([a[k] for a in arrays]) for k in range(4)]
   idx=np.concatenate(inds).ravel().astype('<u4');used,idx=np.unique(idx,return_inverse=True);pos,uv,ji,we=[a[used] for a in [pos,uv,ji,we]];idx=idx.astype('<u4')
   # Smooth normals reconstructed in canonical coordinates; original UVs and skin weights preserved.
   tri=idx.reshape(-1,3);f=np.cross(pos[tri[:,1]]-pos[tri[:,0]],pos[tri[:,2]]-pos[tri[:,0]]);norm=np.zeros_like(pos)
   for col in range(3):np.add.at(norm,tri[:,col],f)
   norm/=np.maximum(np.linalg.norm(norm,axis=1)[:,None],1e-9)
   attrs={'POSITION':accessor(pos,5126,'VEC3',34962,True),'NORMAL':accessor(norm.astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':accessor(uv,5126,'VEC2',34962),'JOINTS_0':accessor(ji,5123,'VEC4',34962),'WEIGHTS_0':accessor(we,5126,'VEC4',34962)}
   name=tag+('Hood' if label=='hood' else '');mi=len(g['meshes']);g['meshes'].append({'name':name,'primitives':[{'attributes':attrs,'indices':accessor(idx,5125,'SCALAR',34963),'material':material(kind)}]})
   g['scenes'][0]['nodes'].append(len(g['nodes']));g['nodes'].append({'name':name,'mesh':mi,'skin':0});print(name,len(pos),len(idx)//3, 'bounds',pos.min(axis=0),pos.max(axis=0))
while len(buf)%4:buf.append(0)
g['buffers'][0]['byteLength']=len(buf);j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
out.write_bytes(struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\x00')+buf);print(out,out.stat().st_size)
