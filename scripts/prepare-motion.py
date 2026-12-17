"""Retarget UAL1 & UAL2 CC0 (Quaternius) para os pivôs do avatar.
python scripts/prepare-motion.py /pasta/dos/zips
Requer numpy e scipy. Mantém a animação in-place: posição vem da física.
"""
import json, math, pathlib, struct, sys, zipfile
import numpy as np
from scipy.spatial.transform import Rotation as R,Slerp
source=pathlib.Path(sys.argv[1]);out=pathlib.Path(__file__).resolve().parent.parent/'public/assets';out.mkdir(exist_ok=True)
mapping={'hips':'pelvis','torso':'spine_03','head':'Head','aL':'upperarm_l','aR':'upperarm_r','eL':'lowerarm_l','eR':'lowerarm_r','hL':'hand_l','hR':'hand_r','tL':'thigh_l','tR':'thigh_r','kL':'calf_l','kR':'calf_r','fL':'foot_l','fR':'foot_r'}
parents={'hips':None,'torso':'hips','head':'torso','aL':'torso','aR':'torso','eL':'aL','eR':'aR','hL':'eL','hR':'eR','tL':'hips','tR':'hips','kL':'tL','kR':'tR','fL':'kL','fR':'kR'}
keys=list(mapping); clips={}; elfClips={}
# Rig próprio da Lyra. Retarget por orientação de cada osso no espaço do modelo,
# sem copiar proporções nem posições do manequim.
elfb=(out/'forest-elf.glb').read_bytes();elf= json.loads(elfb[20:20+struct.unpack_from('<I',elfb,12)[0]])['nodes']
elfpar={j:i for i,n in enumerate(elf) for j in n.get('children',[])}
elfidx={n.get('name'):i for i,n in enumerate(elf)}
elfmap={'Hips':'pelvis','Spine':'spine_01','Chest':'spine_03','Neck':'neck_01','Head':'Head','Clavicle.L':'clavicle_l','Clavicle.R':'clavicle_r','UpperArm.L':'upperarm_l','UpperArm.R':'upperarm_r','Forearm.L':'lowerarm_l','Forearm.R':'lowerarm_r','Hand.L':'hand_l','Hand.R':'hand_r','Thigh.L':'thigh_l','Thigh.R':'thigh_r','Shin.L':'calf_l','Shin.R':'calf_r','Foot.L':'foot_l','Foot.R':'foot_r'}
erest=[R.from_quat(n.get('rotation',[0,0,0,1])) for n in elf];ecache={}
def er(i):
 if i not in ecache:ecache[i]=er(elfpar[i])*erest[i] if i in elfpar else erest[i]
 return ecache[i]

def load(path,selected):
 with zipfile.ZipFile(path) as z:
  b=z.read(next(n for n in z.namelist() if n.endswith('Standard.glb')))
 l=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+l]);bin=b[28+l:];nodes=d['nodes'];par={j:i for i,n in enumerate(nodes) for j in n.get('children',[])}
 idx={n['name']:i for i,n in enumerate(nodes)}
 def array(i):
  a=d['accessors'][i];v=d['bufferViews'][a['bufferView']]
  n={'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
  return np.frombuffer(bin,dtype='<f4',count=a['count']*n,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
 rest=[R.from_quat(n.get('rotation',[0,0,0,1])) for n in nodes];cache={}
 def wr(i):
  if i not in cache:cache[i]=wr(par[i])*rest[i] if i in par else rest[i]
  return cache[i]
 conv={}
 for k,n in mapping.items():
  i=idx[n]
  if k in ('aL','aR','eL','eR','hL','hR'):conv[k]=R.from_euler('z',180,degrees=True)
  elif k in ('tL','tR','kL','kR'):conv[k]=R.from_euler('x',180,degrees=True)
  else:conv[k]=wr(i).inv()
 for a in d['animations']:
  if a['name'] not in selected:continue
  tracks={}
  for c in a['channels']:
   if c['target']['path']!='rotation':continue
   s=a['samplers'][c['sampler']];t=array(s['input']).ravel();q=array(s['output'])
   if len(t)!=len(q):continue
   tracks[c['target']['node']]=(t,q)
  if not tracks:continue
  dur=max(t[-1] for t,q in tracks.values());N=max(2,math.ceil(dur*24)+1);ts=np.linspace(0,dur,N)
  rotations=[]
  for i,r in enumerate(rest):
   if i in tracks:
    t,q=tracks[i]
    rotations.append(Slerp(t,R.from_quat(q))(np.clip(ts,t[0],t[-1])) if len(t)>1 else R.from_quat(np.tile(q[0],(N,1))))
   else:rotations.append(R.from_quat(np.tile(r.as_quat(),(N,1))))
  world={}
  def ww(i):
   if i not in world:world[i]=ww(par[i])*rotations[i] if i in par else rotations[i]
   return world[i]
  glob={k:ww(idx[n])*conv[k] for k,n in mapping.items()}
  local={k:glob[parents[k]].inv()*glob[k] if parents[k] else glob[k] for k in keys}
  # Keep foot contact consistent with actual leg lengths. Jump poses are allowed to tuck.
  legY=[]
  for s,sign in [('L',1),('R',-1)]:
   p=glob['hips'].apply([.1*sign,-.018,0])+glob['t'+s].apply([0,-.43,0])+glob['k'+s].apply([0,-.43,0])
   heel=p+glob['f'+s].apply([0,-.045,-.01]);toe=p+glob['f'+s].apply([0,-.045,.12])
   legY.append(np.minimum(heel[:,1],toe[:,1]))
  hip=np.clip(-np.minimum(*legY),.45,1.02)
  # small corrective ankle height, but airborne position belongs to physics.
  if 'Jump' in a['name'] or 'Roll' in a['name']:hip=np.maximum(hip,.62)
  frames=[]
  for j in range(N):
   q=[]
   for k in keys:
    v=local[k][j].as_quat()
    if v[3]<0:v=-v
    q+=np.round(v,4).tolist()
   frames.append([round(float(hip[j]),4),*q])
  clips[selected[a['name']]]={'duration':round(float(dur),4),'frames':frames}
  if selected[a['name']] in ('idle','talk','nod','fold','interact'):
   eg={}
   for name,sname in elfmap.items():
    i=elfidx[name];si=idx[sname];ref=er(i)
    # Corrige A-pose/T-pose para braços e pernas.
    if any(name.startswith(x) for x in ('UpperArm','Forearm','Hand','Thigh','Shin')):
     ref=R.align_vectors([wr(si).apply([0,1,0])],[ref.apply([0,1,0])])[0]*ref
    eg[i]=ww(si)*wr(si).inv()*ref
   def ew(i):
    if i in eg:return eg[i]
    q=R.from_quat(np.tile(erest[i].as_quat(),(N,1)))
    return ew(elfpar[i])*q if i in elfpar else q
   qs=[]
   for name in elfmap:
    i=elfidx[name];q=ew(elfpar[i]).inv()*eg[i] if i in elfpar else eg[i]
    qs.append(q.as_quat())
   ef=np.stack(qs,axis=1);ef=np.where(ef[:,:,3:4]<0,-ef,ef)
   elfClips[selected[a['name']]]={'duration':round(float(dur),4),'frames':np.round(ef,4).reshape(N,-1).tolist()}
  print(a['name'],selected[a['name']],N)
load(source/'Universal Animation Library[Standard].zip',{'Idle_Loop':'idle','Idle_Talking_Loop':'talk','Walk_Loop':'walk','Jog_Fwd_Loop':'run','Sprint_Loop':'sprint','Jump_Start':'jump','Jump_Loop':'fall','Jump_Land':'land','Roll':'dodge','Hit_Chest':'hit','Sword_Idle':'armed','Sword_Attack':'attackFallback','Interact':'interact','Idle_Torch_Loop':'torch','Walk_Formal_Loop':'formal','Death01':'death','Sitting_Idle_Loop':'sit','Sitting_Talking_Loop':'sitTalk','Fixing_Kneeling':'kneel'})
load(source/'Universal Animation Library 2[Standard].zip',{'Idle_FoldArms_Loop':'fold','Sword_Block':'guard','Sword_Regular_A':'attack0','Sword_Regular_B':'attack1','Sword_Regular_C':'attack2','Sword_Heavy_Combo':'heavy','Idle_Lantern_Loop':'lantern','Yes':'nod','Idle_Shield_Loop':'shieldIdle','Idle_Rail_Call':'call','NinjaJump_Start':'doubleJump','NinjaJump_Idle_Loop':'airFlip','NinjaJump_Land':'flipLand','Walk_Carry_Loop':'carry','TreeChopping_Loop':'forge','Sword_Dash':'dash','Sword_Regular_Combo':'combo','Hit_Knockback':'knockback','Zombie_Idle_Loop':'creatureIdle','Zombie_Scratch':'creatureAttack','Zombie_Walk_Fwd_Loop':'creatureWalk'})
(out/'motion.json').write_text(json.dumps({'credit':'Quaternius UAL1 and UAL2 — CC0 1.0','joints':keys,'clips':clips,'elfJoints':list(elfmap),'elfClips':elfClips},separators=(',',':')))
