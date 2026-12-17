"""Build a shared, walkable 2.5D city map from the exported render mesh.
Run after prepare-city.py, with its output directory as argument.
Requires NumPy and Pillow. Quantized floors: 5 cm; horizontal cells: 20 cm.
Only reachable, single-layer floors with headroom are kept; roofs stay solid.
"""
import base64, collections, json, math, pathlib, re, sys
import numpy as np
from PIL import Image, ImageDraw

target=pathlib.Path(__file__).resolve().parent.parent/'public/city.js'
if 'const N=' not in target.read_text():raise SystemExit("Ferramenta do diorama legado. Use na versão 0.5.4; a nova cidade usa import-houses.py.")
out=pathlib.Path(sys.argv[1])
old=json.loads((out/'city-grid.json').read_text())
X,Z,STEP,W,H=old['x'],old['z'],old['step']/2,old['w']*2,old['h']*2
oldcells=np.unpackbits(np.frombuffer(base64.b64decode(old['bits']),dtype=np.uint8)).reshape(old['h'],old['w']).repeat(2,axis=0).repeat(2,axis=1).astype(bool)
verts=[];faces=[]
for line in (out/'city.obj').open():
    if line.startswith('v '):verts.append([float(a) for a in line.split()[1:4]])
    elif line.startswith('f '):
        f=[int(a.split('/')[0])-1 for a in line.split()[1:]]
        faces.extend([[f[0],f[i],f[i+1]] for i in range(1,len(f)-1)])
verts=np.array(verts)
# A bit represents one 10 cm band of surface between y=0 and 6.3.
# For potential floors retain the exact height (quantized to 5 cm).
solid=np.zeros((H,W),np.uint64)
floor=np.zeros((H,W,90),dtype=np.bool_)
def clip(poly, axis, edge, above):
    res=[]
    for i,a in enumerate(poly):
        b=poly[(i+1)%len(poly)]
        ai=(a[axis]>=edge) if above else (a[axis]<=edge)
        bi=(b[axis]>=edge) if above else (b[axis]<=edge)
        if ai:res.append(a)
        if ai!=bi:res.append(a+(b-a)*((edge-a[axis])/(b[axis]-a[axis])))
    return res
def maskspan(a,b):
    if b<0 or a>6.3:return 0
    lo=max(0,round(a*10));hi=min(63,round(b*10))
    return ((1<<(hi-lo+1))-1)<<lo if hi>=lo else 0
for a in verts[faces]:
    lo=a.min(0);hi=a.max(0)
    if hi[1]<.04 or lo[1]>6.3:continue
    n=np.cross(a[1]-a[0],a[2]-a[0]);length=np.linalg.norm(n)
    if length<1e-10:continue
    ny=n[1]/length
    x0=max(0,math.floor((lo[0]-X)/STEP));x1=min(W-1,math.floor((hi[0]-X)/STEP))
    z0=max(0,math.floor((lo[2]-Z)/STEP));z1=min(H-1,math.floor((hi[2]-Z)/STEP))
    if x1<x0 or z1<z0:continue
    if abs(ny)>.30:
        # Accurate ray intersection at the cell centre.
        x,z=np.meshgrid(X+(np.arange(x0,x1+1)+.5)*STEP,Z+(np.arange(z0,z1+1)+.5)*STEP)
        es=[]
        for i in range(3):
            j=(i+1)%3;es.append((a[j,0]-a[i,0])*(z-a[i,2])-(a[j,2]-a[i,2])*(x-a[i,0]))
        inside=(np.minimum.reduce(es)>=-1e-7)|(np.maximum.reduce(es)<=1e-7)
        yy=a[0,1]-(n[0]*(x-a[0,0])+n[2]*(z-a[0,2]))/n[1]
        good=inside&(yy>=0)&(yy<=6.3)
        if good.any():
            values=np.clip(np.rint(yy*10),0,63).astype(np.uint64)
            solid[z0:z1+1,x0:x1+1]|=np.where(good,np.left_shift(np.uint64(1),values),np.uint64(0))
        if ny>.62:
            j,i=np.where(inside&(yy>=.06)&(yy<4.45))
            if len(j):floor[j+z0,i+x0,np.rint(yy[j,i]*20).astype(int)]=True
    else:
        # Exact clipping for steep/vertical triangles, including very thin walls.
        for j in range(z0,z1+1):
            p=clip(clip(a,2,Z+j*STEP,True),2,Z+(j+1)*STEP,False)
            if not p:continue
            start=max(x0,math.floor((min(q[0] for q in p)-X)/STEP));end=min(x1,math.floor((max(q[0] for q in p)-X)/STEP))
            for i in range(start,end+1):
                q=clip(clip(p,0,X+i*STEP,True),0,X+(i+1)*STEP,False)
                if q:
                    solid[j,i]|=np.uint64(maskspan(min(t[1] for t in q),max(t[1] for t in q)))
# For each cell select a floor with room for a 1.8 m avatar. Ground is valid
# below real archways; old cross-section preserves solidity for inaccessible façades.
candidate=np.full((H,W),255,np.uint8)
for h in range(1,90):
    y=h*.05
    # Permit a stair riser below/just above the tread, but no wall in the body.
    body=np.uint64(maskspan(y+.23,y+1.83))
    ok=floor[:,:,h]&((solid&body)==0)
    candidate[ok&(candidate==255)]=h
ground=(~oldcells)&((solid&np.uint64(maskspan(.25,1.83)))==0)
# A real shallow tread overrides terrain. Higher floors under bridges aren't
# selected above a clear ground layer (a deliberate single-floor limitation).
candidate[ground&((candidate>7)|(candidate==255))]=0
# Fill single-cell sampling gaps at stair noses. A real nearby tread on
# both sides, similar height, and clear headroom distinguish a riser
# from a wall. Never bridge a gap larger than one 20 cm cell.
for axis in (0,1):
    a=np.roll(candidate,1,axis=axis);b=np.roll(candidate,-1,axis=axis)
    hi=np.maximum(a,b);lo=np.minimum(a,b)
    gap=(candidate==255)&(hi<255)&(hi>0)&(hi.astype(np.int16)-lo<=7)
    for h in range(1,90):
        ok=gap&(hi==h)&((solid&np.uint64(maskspan(h*.05+.23,h*.05+1.83)))==0)
        if axis==0:ok[[0,-1],:]=False
        else:ok[:,[0,-1]]=False
        candidate[ok]=h
# Fill connected accessible floor regions. A vertical wall cannot be climbed;
# the highest allowed rise is a normal stair riser (35 cm).
nav=np.full((H,W),255,np.uint8)
q=collections.deque()
# Boundary is exterior terrain; also seed the known spawn square.
for j,i in [(j,i) for j in range(H) for i in (0,W-1)]+[(j,i) for i in range(W) for j in (0,H-1)]+[(int((0-Z)/STEP),int((0-X)/STEP))]:
    if candidate[j,i]==0 and nav[j,i]==255:nav[j,i]=0;q.append((j,i))
while q:
    j,i=q.popleft();h=int(nav[j,i])
    for jj,ii in ((j-1,i),(j+1,i),(j,i-1),(j,i+1)):
        if not (0<=jj<H and 0<=ii<W) or nav[jj,ii]!=255:continue
        hh=int(candidate[jj,ii])
        if hh==255 or abs(hh-h)>7:continue
        nav[jj,ii]=hh;q.append((jj,ii))
# Keep original free ground even in enclosed disconnected spaces; elevated
# floors must have a valid approach. This retains old save/movement semantics.
nav[(nav==255)&ground]=0
flat=nav.ravel();packed=bytearray()
i=0
while i<len(flat):
    val=int(flat[i]);j=i+1
    while j<len(flat) and flat[j]==val and j-i<65535:j+=1
    packed.extend((val,(j-i)&255,(j-i)>>8));i=j
data={'x':X,'z':Z,'step':STEP,'w':W,'h':H,'rle':base64.b64encode(packed).decode()}
s=target.read_text()
s,count=re.subn(r'const N=\{[^\n]*\};',lambda _: 'const N='+json.dumps(data,separators=(',',':'))+';',s,count=1)
if count!=1:raise RuntimeError('Missing navigation slot')
target.write_text(s)
np.save(out/'navigation.npy',nav)
rgb=np.zeros((H,W,3),np.uint8);rgb[nav==0]=(74,106,76);rgb[nav==255]=(30,32,37)
for h in range(1,90):rgb[nav==h]=(int(45+min(210,h*3)),int(200-min(140,h*2)),220)
Image.fromarray(rgb).save(out/'navigation.png')
print('Walkable floor cells:',np.sum((nav>0)&(nav<255)), 'solid cells:',np.sum(nav==255), 'encoded:',len(packed),'bytes')
