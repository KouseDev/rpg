"""Build lightweight browser-safe avatar resources from the original project assets.
No third-party weapons or unverified NPC assets are included. The original
adventurer is the project's generated asset; outfit meshes and UAL are CC0.
The gzipped files contain the exact GLB skins/joints and base-color textures.
"""
import json,struct,gzip,io,pathlib,sys
from PIL import Image
root=pathlib.Path(__file__).resolve().parents[1]
src=root/'public/assets';out=root/'public/cloud-assets';out.mkdir(exist_ok=True)
def optimize(file):
 b=file.read_bytes();jl=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+jl]);data=b[28+jl:]
 d.pop('animations',None)
 mats=d.get('materials',[]);usedtex=set()
 for m in mats:
  m.pop('normalTexture',None);m.pop('occlusionTexture',None);m.pop('emissiveTexture',None)
  p=m.get('pbrMetallicRoughness',{});p.pop('metallicRoughnessTexture',None);p['metallicFactor']=.035;p['roughnessFactor']=.82
  if 'baseColorTexture' in p:usedtex.add(p['baseColorTexture']['index'])
 oldtex=d['textures'];oldim=d['images'];usedtex=sorted(usedtex);texmap={v:k for k,v in enumerate(usedtex)};usedim=sorted({oldtex[i]['source'] for i in usedtex});imap={v:k for k,v in enumerate(usedim)}
 d['textures']=[{**oldtex[i],'source':imap[oldtex[i]['source']]} for i in usedtex];d['images']=[oldim[i].copy() for i in usedim]
 for m in mats:
  if 'baseColorTexture' in m.get('pbrMetallicRoughness',{}):m['pbrMetallicRoughness']['baseColorTexture']['index']=texmap[m['pbrMetallicRoughness']['baseColorTexture']['index']]
 # Drop unused accessor data left by animation clips, and any tangents that
 # are no longer needed after removing normal maps.
 acc=set()
 for m in d['meshes']:
  for p in m['primitives']:
   p['attributes'].pop('TANGENT',None);acc.update(p['attributes'].values())
   if 'indices' in p:acc.add(p['indices'])
   for t in p.get('targets',[]):acc.update(t.values())
 for s in d.get('skins',[]):acc.add(s['inverseBindMatrices'])
 acc=sorted(acc);amap={v:k for k,v in enumerate(acc)};d['accessors']=[d['accessors'][i] for i in acc]
 for m in d['meshes']:
  for p in m['primitives']:
   p['attributes']={k:amap[v] for k,v in p['attributes'].items()}
   if 'indices' in p:p['indices']=amap[p['indices']]
   for t in p.get('targets',[]):
    for k,v in t.items():t[k]=amap[v]
 for s in d.get('skins',[]):s['inverseBindMatrices']=amap[s['inverseBindMatrices']]
 views=d['bufferViews'];packed=bytearray();newviews=[]
 def add(blob,old=None):
  while len(packed)%4:packed.append(0)
  i=len(newviews);newviews.append({**(old or {}),'buffer':0,'byteOffset':len(packed),'byteLength':len(blob)});packed.extend(blob);return i
 def raw(i):
  v=views[i];o=v.get('byteOffset',0);return data[o:o+v['byteLength']]
 remap={}
 for a in d['accessors']:
  i=a['bufferView']
  if i not in remap:remap[i]=add(raw(i),views[i])
  a['bufferView']=remap[i]
 for im in d['images']:
  pic=Image.open(io.BytesIO(raw(im['bufferView']))).convert('RGB');pic.thumbnail((768,768),Image.Resampling.LANCZOS);bio=io.BytesIO();pic.save(bio,'JPEG',quality=88,optimize=True)
  im['bufferView']=add(bio.getvalue());im['mimeType']='image/jpeg';im.pop('uri',None)
 while len(packed)%4:packed.append(0)
 d['bufferViews']=newviews;d['buffers']=[{'byteLength':len(packed)}]
 j=json.dumps(d,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 return struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(packed))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(packed),b'BIN\x00')+packed
for name in ['adventurer.glb','avatar-outfits.glb','motion.json']:
 if name.endswith('.glb'):b=optimize(src/name)
 else:
  j=json.loads((src/name).read_text());j['clips'].pop('mcoHeavy',None);b=json.dumps(j,separators=(',',':')).encode()
 gz=gzip.compress(b,6,mtime=0)
 # Shards are individual normal git blobs to keep repository transfers bounded.
 for p in out.glob(name+'.gz.*'):p.unlink()
 for i,k in enumerate(range(0,len(gz),192*1024)):
  (out/f'{name}.gz.{i:03d}').write_bytes(gz[k:k+192*1024])
 print(name,len(b),len(gz),len(list(out.glob(name+'.gz.*'))))
