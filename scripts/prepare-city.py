"""Prepara o arquivo entregue pelo usuário. Requer Python com Pillow; Blender converte o OBJ recortado.
python scripts/prepare-city.py /caminho/skycastle.zip /tmp/aetherion-city
"""
import base64, collections, io, json, math, pathlib, re, subprocess, sys, zipfile
from PIL import Image, ImageDraw
target=pathlib.Path(__file__).resolve().parent.parent/'public/city.js'
if 'const D=' not in target.read_text():raise SystemExit("Ferramenta do diorama legado. Use na versão 0.5.4; a nova cidade usa import-houses.py.")
src=pathlib.Path(sys.argv[1]); out=pathlib.Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(src) as zz,zipfile.ZipFile(io.BytesIO(zz.read('source/model.zip'))) as z:
    raw=z.read('model/SFMC_main.obj').decode()
    (out/'palette.png').write_bytes(z.read('model/Textures/Main_Pallete.png'))
v=[];faces=[];vt=[];norm=[]
for line in raw.splitlines():
    if line.startswith('v '): v.append(tuple(map(float,line.split()[1:4])))
    elif line.startswith('f '): faces.append(line.split()[1:])
    elif line.startswith('vt '):vt.append(line)
    elif line.startswith('vn '):norm.append(line)
parents=list(range(len(v)))
def root(x):
    while x!=parents[x]:
        parents[x]=parents[parents[x]];x=parents[x]
    return x
def vid(f):return int(f.split('/')[0])-1
for f in faces:
    a=vid(f[0])
    for t in f[1:]:parents[root(vid(t))]=root(a)
comps=collections.defaultdict(list)
for i in range(len(v)):comps[root(i)].append(i)
scale=.8
def world(p,shift=0):return ((p[0]-15)*scale,(p[1]-25.7-shift)*scale,(p[2]-45)*scale)
valid={};bounds={};transformed=[None]*len(v)
for k,ii in comps.items():
    lo=[min(v[i][j] for i in ii) for j in range(3)];hi=[max(v[i][j] for i in ii) for j in range(3)]
    mid=[(a+b)/2 for a,b in zip(lo,hi)]
    if lo[1]<23.7 or mid[0]<-65 or mid[0]>55 or mid[2]<-37 or mid[2]>73:continue # remove rocha, água e peças periféricas
    shift=17.1 if lo[1]>=42.4 and -13<mid[0]<17 and -36<mid[2]<-14 else 0
    # Retira módulos da muralha exatamente onde ficam novos portões sul e leste.
    if (10<mid[0]<20 and 64.6<mid[2]<70.6) or (47<mid[0]<52 and 29<mid[2]<36.5):continue
    # Retira pedras finas do chão do diorama (eram visuais sem volume útil).
    if 25.3<=lo[1]<=26.25 and hi[1]-lo[1]<.52 and max(hi[0]-lo[0],hi[2]-lo[2])<3.6:continue
    # Desmonta bonecos e objetos estáticos sobre o caminho de saída da praça.
    wx,_,wz=world(mid,shift)
    if -.9<wx<6.7 and 2.6<wz<9.4:continue
    a,b=world(lo,shift),world(hi,shift)
    # Two static diorama characters stood directly on the fountain staircase.
    # Remove only their separate components, not the steps or their railings.
    if -1.8<=a[0] and b[0]<=-.30 and -5.60<=a[2] and b[2]<=-2.65 and a[1]>=.79 and b[1]<=3.05:continue
    # The lamp/post assembly intersects the diagonal house stair approach.
    # Shift the whole assembly (including lamp head) to the side of the path.
    move=(.6,0,2.4) if -10.45<=a[0] and b[0]<=-9.15 and 5.35<=a[2] and b[2]<=6.67 else (0,0,0)
    def shifted(p):return tuple(q+d for q,d in zip(world(p,shift),move))
    valid[k]=True
    for i in ii:transformed[i]=shifted(v[i])
    a,b=shifted(lo),shifted(hi);bounds[k]=(a,b)
# Remove componentes órfãos no ar: só mantemos o que está ancorado ao chão
# ou toca outra peça já apoiada. Tolerância para enfeites/encaixes de telhado.
supported={k for k,(a,b) in bounds.items() if a[1]<=.60}
remaining=set(valid)-supported
while remaining:
    added=set()
    for k in remaining:
        a,b=bounds[k]
        if any(all(a[j]<=bounds[t][1][j]+.42 and b[j]>=bounds[t][0][j]-.42 for j in (0,1,2)) for t in supported):added.add(k)
    if not added:break
    supported.update(added);remaining-=added
for k in remaining:valid.pop(k,None)
print('componentes suspensos removidos:',len(remaining))
# Mantém índices OBJ e UV originais; pontos não utilizados não entram no GLB.
used=[f for f in faces if root(vid(f[0])) in valid]
mapping={i:idx+1 for idx,i in enumerate(sorted({vid(t) for f in used for t in f}))}
with open(out/'city.obj','w') as o:
    o.write('o City\n')
    for i in sorted(mapping):o.write('v '+' '.join(f'{a:.6f}' for a in transformed[i])+'\n')
    o.write('\n'.join(vt+norm)+'\n')
    for f in used:o.write('f '+' '.join(str(mapping[vid(t)])+'/'+t.split('/',1)[1] if '/' in t else str(mapping[vid(t)]) for t in f)+'\n')
# Colisão de malha: recorta cada face no intervalo vertical do corpo. Dados em grid comum aos dois lados.
X,Z,STEP,W,H=-72,-72,.4,280,250
im=Image.new('1',(W,H));d=ImageDraw.Draw(im)
def clip(poly,y,above):
    out=[]
    for i,a in enumerate(poly):
        b=poly[(i+1)%len(poly)]
        ai=(a[1]>=y) if above else (a[1]<=y);bi=(b[1]>=y) if above else (b[1]<=y)
        if ai:out.append(a)
        if ai!=bi:
            q=(y-a[1])/(b[1]-a[1]);out.append(tuple(a[j]+q*(b[j]-a[j]) for j in range(3)))
    return out
for f in used:
    poly=[transformed[vid(t)] for t in f]
    if max(p[1] for p in poly)<.36 or min(p[1] for p in poly)>2.35:continue
    poly=clip(clip(poly,.36,True),2.35,False)
    if len(poly)<2:continue
    pts=[((p[0]-X)/STEP,(p[2]-Z)/STEP) for p in poly]
    d.polygon(pts,fill=1)
# Fill interior of enclosed footprint components, only large architectural pieces
# leaving actual arch and paths open; existing footprint polygons stop passage.
# draw forced gate clearance for small artifacts? mesh and grid use same geometry; no.
im.save(out/'collision.png')
# 1 bit per cell, Pillow row pitch width multiple of 8
b=base64.b64encode(im.tobytes()).decode()
data={'x':X,'z':Z,'step':STEP,'w':W,'h':H,'bits':b}
(out/'city-grid.json').write_text(json.dumps(data,separators=(',',':')))
# Mantenha a grade compartilhada sincronizada com o cenário exportado.
source=target.read_text()
source,count=re.subn(r'const D=\{[^\n]+?\},bytes=',lambda _:'const D='+json.dumps(data,separators=(',',':'))+',bytes=',source,count=1)
if count!=1:raise RuntimeError('Não foi possível sincronizar a grade de colisão')
target.write_text(source)

print('city:',len(valid),'components,',len(used),'faces,',len(mapping),'verts; collision',W,H,'occupied',sum(im.getdata()))

subprocess.run([sys.executable,str(pathlib.Path(__file__).with_name('prepare-city-navigation.py')),str(out)],check=True)
