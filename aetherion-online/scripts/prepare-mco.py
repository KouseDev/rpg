"""Adapta o combo in-place do pacote MCO TC Sword Free ao avatar.
Após prepare-motion.py: blender -b -P scripts/prepare-mco.py -- /pasta/uploads
Só use a animação fornecida de acordo com seus direitos.
"""
import bpy, math, pathlib, tempfile, zipfile, sys, json
from mathutils import Matrix,Vector,Quaternion
src=pathlib.Path(sys.argv[sys.argv.index('--')+1]);out=pathlib.Path(__file__).resolve().parent.parent/'public/assets/motion.json'
bpy.ops.wm.read_factory_settings(use_empty=True)
with tempfile.TemporaryDirectory() as td:
 with zipfile.ZipFile(src/'MCO_TC_Sword_Free_Pack_01.zip') as z:
  n=next(s for s in reversed(z.namelist()) if s.endswith('KBS_Sword_ATK_Combo_01_001_IP.fbx'))
  z.extract(n,td);bpy.ops.import_scene.fbx(filepath=str(pathlib.Path(td)/n))
 arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE' and o.data.bones.get('pelvis'))
 print('MCO armature',arm.name,[b.name for b in arm.data.bones])
 B=Matrix.Rotation(-math.pi/2,3,'X');wm=arm.matrix_world.to_3x3().normalized()
 def source_q(m):return (B@wm@m.to_3x3().normalized()).to_quaternion()
 def vector(a,b):return (B@wm@(arm.data.bones[b].head_local-arm.data.bones[a].head_local)).normalized()
 def reference(a,b):
  y=-vector(a,b);z=Vector((0,0,1));z=(z-y*y.dot(z))
  if z.length<.01:z=Vector((0,1,0))-y*y.y
  z.normalize();x=y.cross(z).normalized();return Matrix((x,y,z)).transposed().to_quaternion()
 mapping={'hips':'pelvis','torso':'spine_03','head':'head','aL':'upperarm_l','aR':'upperarm_r','eL':'lowerarm_l','eR':'lowerarm_r','hL':'hand_l','hR':'hand_r','tL':'thigh_l','tR':'thigh_r','kL':'calf_l','kR':'calf_r','fL':'foot_l','fR':'foot_r'}
 parent={'hips':None,'torso':'hips','head':'torso','aL':'torso','aR':'torso','eL':'aL','eR':'aR','hL':'eL','hR':'eR','tL':'hips','tR':'hips','kL':'tL','kR':'tR','fL':'kL','fR':'kR'}
 # Head may be capitalized in some FBX exports.
 for k,n in list(mapping.items()):
  if arm.data.bones.get(n) is None:
   print('missing',k,n);mapping[k]=next(b.name for b in arm.data.bones if b.name.lower()==n.lower())
 cal={}
 for k,n in mapping.items():
  rest=source_q(arm.data.bones[n].matrix_local)
  if len(k)==2 and k[0] in 'aetkh':
   child=({'a':'lowerarm','e':'hand','h':'middle_01','t':'calf','k':'foot'}[k[0]])+'_'+k[1].lower()
   q=reference(n,child)
  else:q=Quaternion()
  cal[k]=rest.inverted()@q
 frames=[]
 # The full clip has several swings. Use its first two seconds as the visual heavy strike;
 # sample 1–55 at 30 fps; authoritative combat retains its own hit window.
 for f in range(1,56):
  bpy.context.scene.frame_set(f);bpy.context.view_layer.update()
  glob={k:source_q(arm.pose.bones[n].matrix)@cal[k] for k,n in mapping.items()}
  ys=[]
  for side,sgn in [('L',1),('R',-1)]:
   p=glob['hips']@Vector((.1*sgn,-.018,0))+glob['t'+side]@Vector((0,-.43,0))+glob['k'+side]@Vector((0,-.43,0))
   ys.append(min((p+glob['f'+side]@Vector((0,-.045,z))).y for z in (-.01,.12)))
  fr=[round(max(.45,min(1.02,-min(ys))),4)]
  for k in mapping:
   q=glob[parent[k]].inverted()@glob[k] if parent[k] else glob[k];q.normalize()
   if q.w<0:q.negate()
   fr.extend(round(v,4) for v in (q.x,q.y,q.z,q.w))
  frames.append(fr)
 d=json.loads(out.read_text())
 if list(mapping)!=d['joints']:raise RuntimeError('Joint mismatch')
 d['clips']['mcoHeavy']={'duration':1.8,'frames':frames};d['mco']='MCO TC Sword Free Pack, KBS Sword ATK Combo IP (trecho adaptado)'
 out.write_text(json.dumps(d,separators=(',',':')))
 print('MCO heavy:',len(frames),'frames')
