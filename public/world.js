// Terreno, posições e colisões compartilhados. Não depende de Three.js.
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./city'));else root.AetherionWorld=factory(root.AetherionCity)})(typeof globalThis!=='undefined'?globalThis:this,CITY=>{
'use strict';
const PLAYER_RADIUS=.24,RADIUS=300,HX=58,HZ=36,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>{const h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)};
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y){let s=0,a=.5,f=1;for(let i=0;i<4;i++){s+=a*vn(x*f,y*f);f*=2;a*=.5}return s}
const PATHX=z=>Math.sin(z*.03)*12+Math.sin(z*.011)*8,pathDist=(x,z)=>Math.abs(x-PATHX(z));
function H0(x,z){const r=Math.hypot(x,z);let h=(fbm(x*.011+3.1,z*.011-7.7)-.45)*24+(fbm(x*.07,z*.07)-.5)*1.4;h*=.2+.8*sstep(2.5,10,pathDist(x,z));return h+sstep(270,325,r)*(30+fbm(x*.03,z*.03)*34)}
// Entradas em escala humana e dois postos exploráveis na fronteira. Rotação em radianos.
const gates=CITY.exits;
const decor=[
 ...gates.map(g=>({model:'Wall_Castle_Gatehouse_8m',...g,s:1,gate:true})),
 ...CITY.walls,...CITY.towers,
 {model:'Tower_Wooden_Watchtower',x:11,z:-22,turn:.15,s:.75},
 {model:'Tower_Wooden_Watchtower',x:-210,z:-125,turn:.25,s:1.15},
 {model:'Wall_Castle_Straight_8m',x:-218,z:-125,turn:0,s:1},
 {model:'Tower_Castle_Corner_Round',x:214,z:119,turn:0,s:1.2},
 {model:'Wall_Castle_Straight_8m',x:222,z:119,turn:0,s:1},
 {model:'Siege_Tower_Mobile',x:215,z:129,turn:.4,s:1}
];
const landmarks=[[-65,-130,'crystal'],[-126,-108,'crystal'],[-103,-174,'crystal'],[116,126,'obelisk'],[158,94,'obelisk'],[177,48,'obelisk'],[-218,-142,'crystal'],[231,101,'obelisk']];
const FL=[[0,0,9,16],[HX,HZ,8,16],[-73,-20,7,13],[-214,-125,14,23],[218,122,18,28]].map(f=>[...f,H0(f[0],f[1])]);
// Andar independente, separado por uma faixa intransitável. Coordenadas estáveis
// permitem manter o protocolo e os saves antigos sem alterar o raio de Aetheria.
const F2={id:2,x:1080,z:0,r:112,landing:[1080,50],portal:[1080,62],next:[1092,50],boss:[1080,-88],name:'Jardins de Lúmina',short:'Lúmina',refuge:'Refúgio de Lúmina'};
const F3={id:3,x:2160,z:0,r:124,landing:[2160,55],portal:[2160,70],next:[2172,55],boss:[2160,-99],name:'Reino de Solária',short:'Solária',refuge:'Cidadela de Solária'};
const F4={id:4,x:3240,z:0,r:116,landing:[3240,68],portal:[3240,80],next:[3252,68],boss:[3240,-93],name:'Caldeira de Vesper',short:'Vesper',refuge:'Bastião de Vesper'};
const F5={id:5,x:4320,z:0,r:136,landing:[4320,65],portal:[4320,78],next:[4332,65],boss:[4320,-105],name:'Bosque de Thalor',short:'Thalor',refuge:'Vila dos Guardiões'};
const F6={id:6,x:5400,z:0,r:144,landing:[5400,68],portal:[5400,81],next:[5412,68],boss:[5400,-112],name:'Necrópole de Nharis',short:'Nharis',refuge:'Farol dos Peregrinos'};
const F7={id:7,x:6480,z:0,r:154,landing:[6480,72],portal:[6480,85],boss:[6480,-119],name:'Céus de Nocthar',short:'Nocthar',refuge:'Última Vigília'};
const PORTAL=[0,-20],BOSS=[204,170];
const FLOORS={1:{id:1,x:0,z:0,r:RADIUS,name:'Terras de Aetheria',short:'Aetheria',refuge:'Cidadela de Aetheria',landing:[0,0],next:PORTAL,boss:BOSS},2:F2,3:F3,4:F4,5:F5,6:F6,7:F7};
const floor=(x,z)=>{if(!Number.isFinite(x)||!Number.isFinite(z))return 0;for(const f of Object.values(FLOORS))if((x-f.x)**2+(z-f.z)**2<=f.r*f.r)return f.id;return 0};
const safe=(x,z)=>{const f=floor(x,z);if(f===1)return CITY.safe(x,z)||Math.hypot(x+177,z+76)<=4;if(f===2)return Math.hypot(x-F2.x,z-50)<=16||Math.hypot(x-F2.x,z-62)<=6;if(f===3)return Math.abs(x-F3.x)<=22&&z>=14&&z<=78;if(f>=4){const o=FLOORS[f];return Math.hypot(x-o.x,z-o.landing[1])<=18||Math.hypot(x-o.x,z-o.portal[1])<=6;}return false};
const PORTALS=[{point:PORTAL,from:1,to:2},{point:F2.portal,from:2,to:1},{point:F2.next,from:2,to:3},{point:F3.portal,from:3,to:2},{point:F3.next,from:3,to:4},{point:F4.portal,from:4,to:3},{point:F4.next,from:4,to:5},{point:F5.portal,from:5,to:4},{point:F5.next,from:5,to:6},{point:F6.portal,from:6,to:5},{point:F6.next,from:6,to:7},{point:F7.portal,from:7,to:6}];
function luminaHeight(x,z){const a=x-F2.x,b=z-F2.z,r=Math.hypot(a,b);
 return (fbm(a*.025+12,b*.025+7)-.45)*7+Math.sin(a*.12)*.35+Math.cos(b*.09)*.3+sstep(99,116,r)*6;
}
function upperHeight(f,x,z){const a=x-f.x,b=z,r=Math.hypot(a,b),base=(fbm(a*.019+f.id*8,b*.021-11)-.44)*(f.id===3?12:19)+Math.sin(a*.055)*.65+Math.cos(b*.061)*.55+sstep(f.r-15,f.r+2,r)*9;const d=f.id===3?Math.max(Math.abs(a)-22,Math.abs(b-46)-32,0):Math.max(0,Math.hypot(a,b-f.landing[1])-18);const refuge=lerp(.4,base,sstep(0,13,d)),arena=Math.hypot(x-f.boss[0],z-f.boss[1]);return lerp(.35,refuge,sstep(f.id>=4?20:14,f.id>=4?35:27,arena));}
// Shared footprint list: no invisible colliders and no blocked main roads.
const upperHouses=[[-14,44,5.5,7,1],[-14,58,6.5,8,0],[-14,70,5.5,7,2],[14,40,5.5,7,2],[14,70,6.5,8,1],[-7,72,4.5,6,0],[20,57,4.5,6,0]].map(([a,z,w,d,style])=>({x:F3.x+a,z,w,d,style}));
const upperKeep={x:F3.x,z:23,w:15,d:12,h:11};
const upperTowers=[[-21,34],[21,34],[-21,78],[21,78]].map(([x,z])=>({x:F3.x+x,z,r:2.25,h:7.6}));
const upperFountain={x:F3.x-8.5,z:55,r:1.55,h:1.7};
// Rest stops at the two later refuges: consistent collision/visible dimensions.
const refugeShelters=[{floor:2,x:F2.x-9,z:56,w:4.5,d:3.5,h:3.2},{floor:2,x:F2.x+8,z:57,w:4.0,d:3.2,h:3.2},{floor:4,x:F4.x-9,z:76,w:4.5,d:3.5,h:3.2},{floor:4,x:F4.x+9,z:76,w:4.5,d:3.5,h:3.2}];
const refugeFires=[{floor:2,x:F2.x-7,z:44,r:.85,h:.5},{floor:4,x:F4.x,z:59,r:.85,h:.5}];
const upperWalls=[];
function wall(x,z,w,d,h=3.4){upperWalls.push({x:F3.x+x,z,w,d,h});}
for(const z of [34,78]){wall(-14,z,16,1.6);wall(14,z,16,1.6);}
for(const x of [-22,22]){wall(x,43,1.6,18);wall(x,69,1.6,18);}
const upperProps=[];for(const f of [F3,F4,F5,F6,F7])for(let i=0;i<82;i++){
 const a=i*2.3999632297,r=19+(i*23%(f.r-26)),x=f.x+Math.cos(a)*r,z=Math.sin(a)*r;
 if(safe(x,z)||Math.abs(x-f.x)<6||Math.abs(z)<5||Math.hypot(x-f.boss[0],z-f.boss[1])<(f.id>=4?30:15)||Math.hypot(x-f.landing[0],z-f.landing[1])<21)continue;
 upperProps.push([x,z,.85+(i%5)*.30,3.3+(i%4)*1.3,i,f.id]);
}
const pointsOfInterest=[
 {id:'valen',floor:1,x:9,z:48,name:'Campos de Valen',level:1},{id:'lumen',floor:1,x:43,z:-27,name:'Brejo de Lúmen',level:2},{id:'eldryn',floor:1,x:-67,z:-43,name:'Floresta de Eldryn',level:4},{id:'eclipse',floor:1,x:66,z:65,name:'Ruínas do Eclipse',level:8},{id:'nivara',floor:1,x:-110,z:-151,name:'Terras de Nivara',level:12},{id:'amber',floor:1,x:145,z:106,name:'Terras de Âmbar',level:16},
 {id:'observatory',floor:1,x:-210,z:-122,name:'Posto do Norte',level:10},{id:'watch',floor:1,x:209,z:116,name:'Posto de Âmbar',level:14},
 {id:'glade',floor:2,x:1080,z:15,name:'Clareira dos Esporos',level:18},{id:'sapphire',floor:2,x:1038,z:-19,name:'Bosque de Safira',level:20},{id:'amethyst',floor:2,x:1109,z:-49,name:'Santuário de Ametista',level:22},{id:'moon',floor:2,x:1015,z:-64,name:'Lagoa Lunar',level:23},{id:'crown',floor:2,x:1080,z:-88,name:'Coroa de Cristal',level:26},
 {id:'solar',floor:3,x:2128,z:15,name:'Pradaria Dourada',level:26},{id:'redwood',floor:3,x:2207,z:-13,name:'Bosque Rubro',level:28},{id:'citadelruins',floor:3,x:2106,z:-52,name:'Ruínas do Sol',level:30},{id:'solarspike',floor:3,x:2160,z:-99,name:'Bastião Solar',level:34},
 {id:'ashes',floor:4,x:3205,z:27,name:'Campos de Cinzas',level:34},{id:'obsidian',floor:4,x:3286,z:-12,name:'Garganta de Obsidiana',level:37},{id:'ember',floor:4,x:3195,z:-46,name:'Vale das Brasas',level:40},{id:'spire',floor:4,x:3240,z:-93,name:'Trono de Vesper',level:45}
];
for(const f of [F5,F6,F7]){
 const names={5:['Clareira das Raízes','Ninho de Âmbar','Gruta dos Enxames','Trono de Thalor'],6:['Cemitério das Lanternas','Cripta dos Exilados','Muralha das Almas','Sepulcro do Regente'],7:['Vale dos Ossos','Picos de Ônix','Planície dos Dragões','Altar de Nocthar']}[f.id];
 for(const [i,[dx,z]] of [[-43,24],[51,-19],[-43,-57],[0,f.boss[1]]].entries())pointsOfInterest.push({id:'realm'+f.id+'-'+i,floor:f.id,x:f.x+dx,z,name:names[i],level:[0,0,0,0,0,47,58,69][f.id]+i*3});
 refugeShelters.push({floor:f.id,x:f.x-10,z:f.landing[1]+9,w:4.5,d:3.5,h:3.2},{floor:f.id,x:f.x+10,z:f.landing[1]+9,w:4.5,d:3.5,h:3.2});
 refugeFires.push({floor:f.id,x:f.x,z:f.landing[1]-10,r:.85,h:.5});
}
const f2Props=[];for(let i=0;i<42;i++){const a=i*2.3999632297,r=20+(i*19%54),x=F2.x+Math.cos(a)*r,z=Math.sin(a)*r;
 if(safe(x,z)||Math.abs(x-F2.x)<5||Math.abs(z)<4)continue;f2Props.push([x,z,1+(i%5)*.19,2.4+(i%4)*.6,i]);}
for(let i=0;i<42;i++){const a=i*2.39996323+.64,r=82+i%4*6,x=F2.x+Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x-F2.boss[0],z-F2.boss[1])<13||safe(x,z)||Math.abs(x-F2.x)<5)continue;f2Props.push([x,z,1.15+i%4*.24,3.6+i%5*.63,42+i]);}
const f2Landmarks=[[F2.x+14,-8,2.2,9,'tree'],[F2.x-34,-31,2.4,10,'tree'],[F2.x+32,27,1.8,7,'tree'],[F2.x-13,44,.62,3,'obelisk'],[F2.x+13,44,.62,3,'obelisk'],[F2.x-30,2,.88,4,'obelisk'],[F2.x+36,-38,.88,4,'obelisk'],[F2.x-12,2,.8,4,'obelisk']];
const livingPools=[];
const CITY_BASE=H0(0,0);
function baseHeight(x,z){if(x>1600){const f=FLOORS[Math.max(3,Math.min(7,Math.round(x/1080)+1))];return upperHeight(f,x,z);}if(x>600)return luminaHeight(x,z);const dist=CITY.terrainDistance(x,z);if(dist<=0)return CITY_BASE+CITY.channel(x,z);let h=H0(x,z);for(const f of FL)h=lerp(f[4],h,sstep(f[2],f[3],Math.hypot(x-f[0],z-f[1])));return lerp(CITY_BASE,h,sstep(0,18,dist))+CITY.channel(x,z)}
// Planks are a walkable surface, not a sudden step in terrain at the city boundary.
function bridgeHeight(x,z){return .13*sstep(23.9,24.6,z)*(1-sstep(30.4,31.1,z))*(1-sstep(2.45,2.75,Math.abs(x)));}

// Small bounded basins: the terrain itself is lowered within the shoreline.
function H(x,z){let h=baseHeight(x,z);for(const p of livingPools){const dx=x-p.x,dz=z-p.z;if(Math.abs(dx)>p.r+2||Math.abs(dz)>p.r+2)continue;const d=Math.hypot(dx,dz);h=lerp(p.y-(p.lava?.75:.36),h,sstep(p.r*.60,p.r+1.6,d));}return h;}
// Original terrain stays unchanged. Elevated city surfaces only affect feet.
function walkHeight(x,z){const h=Math.max(CITY.floorHeight(x,z),bridgeHeight(x,z)),ground=H(x,z);return h>0?Math.max(ground,CITY_BASE+h):ground}
const nearHouse=(x,z,r)=>Math.hypot(x-HX,z-HZ)<r;
const nearDecor=(x,z,r=4)=>decor.some(d=>Math.hypot(x-d.x,z-d.z)<r+5*d.s);
const trees=[],rocks=[],cir=[],box=[],structureBoxes=[];
const R=rng(20260101);for(let i=0;i<324;i++)R();
function tree(x,z,rng,minDist){if(CITY.terrainDistance(x,z)<3||Math.hypot(x,z)<10||pathDist(x,z)<5||nearHouse(x,z,11)||nearDecor(x,z))return false;if(fbm(x*.022+11,z*.022-4)<.46&&rng()>.08)return false;if(Math.hypot(H(x+1.5,z)-H(x-1.5,z),H(x,z+1.5)-H(x,z-1.5))>1.6)return false;if(trees.some(q=>(q[0]-x)**2+(q[1]-z)**2<minDist))return false;return true;}
for(let t=0;t<5000&&trees.length<330;t++){const x=(R()-.5)*270,z=(R()-.5)*270;if(Math.hypot(x,z)>135||!tree(x,z,R,6))continue;trees.push([x,z,.8+R()*.9,R()*6.28,R()])}
const rr=rng(60121);for(let i=0,n=0;i<14000&&n<650;i++){const x=(rr()-.5)*588,z=(rr()-.5)*588,r=Math.hypot(x,z);if(r<136||r>RADIUS-9||!tree(x,z,rr,9))continue;trees.push([x,z,.9+rr()*1.05,rr()*6.28,rr()]);n++}
trees.forEach(t=>cir.push([t[0],t[1],.36*t[2],3*t[2]]));
for(let t=0;t<108;t++){const cx=(R()-.5)*560,cz=(R()-.5)*560;if(Math.hypot(cx,cz)>RADIUS-5||CITY.terrainDistance(cx,cz)<5||nearHouse(cx,cz,12)||nearDecor(cx,cz))continue;for(let j=0,n=1+(R()*3|0);j<n;j++){const x=cx+(R()-.5)*5,z=cz+(R()-.5)*5;if(pathDist(x,z)<2.4||CITY.terrainDistance(x,z)<3||nearDecor(x,z))continue;rocks.push([x,z,.6+R()*1.5,R()*6.28,R()])}}
rocks.forEach(r=>cir.push([r[0],r[1],r[2]*Math.min(.90+r[4]*.5,1.20-r[4]*.3)*.93,r[2]*(.65+r[4]*.4)]));
const cosmeticCottageProps=[[HX+3.6,HZ+3.2],[HX+4.5,HZ+2.7],[HX-3.8,HZ+3.4]].map(([x,z])=>[x,z,.5,1]);cir.push(...cosmeticCottageProps); // reservadas apenas durante a geração
box.push([HX-3.15,HZ-2.65,HX+3.15,HZ+2.65,5.8]); // Solid footprint of the woodland cottage.
// OBB (local footprint + broad-phase AABB), measured at walking height in GLBs.
function orientedBox(x,z,w,d,h,turn=0){
 const c=Math.cos(turn),s=Math.sin(turn),hw=w/2,hd=d/2,rx=Math.abs(c)*hw+Math.abs(s)*hd,rz=Math.abs(s)*hw+Math.abs(c)*hd;
 return [x-rx,z-rz,x+rx,z+rz,h,x,z,turn,hw,hd];
}
function rect(d,l,r,b,t,h){
 const x=(l+r)/2*d.s*(d.sx||1),z=(b+t)/2*d.s,c=Math.cos(d.turn),s=Math.sin(d.turn);
 structureBoxes.push(orientedBox(d.x+x*c+z*s,d.z-x*s+z*c,(r-l)*d.s*(d.sx||1),(t-b)*d.s,h*d.s,d.turn));
}
for(const d of decor){
 if(d.gate){rect(d,-4,-1.35,-1.425,1.6,8);rect(d,1.35,4,-1.425,1.6,8);}
 else if(d.model.includes('Straight'))rect(d,-4,4,-1.425,1.60,7.4);
 // Rounded corners have a central turret and two wall attachment portions.
 else if(d.model.includes('Corner')){rect(d,-2.30,2.30,-2.30,2.30,14.5);rect(d,2.30,4,-1.425,1.60,7.4);rect(d,-1.425,1.60,-4,-2.30,7.4);}
 else if(d.model.includes('Watchtower'))rect(d,-1.69,1.69,-1.69,1.69,9);
 else rect(d,-1.94,1.94,-2.084,2.084,9);
}
box.push(...structureBoxes);
// Only the visible workstation furniture and slim posts are solid. No canopy-sized barrier.
for(const d of Object.values(CITY.stations))for(const f of CITY.stationSolids(d))box.push(orientedBox(f.x,f.z,f.w,f.d,f.h,f.turn));
// Portal na praça, com vão de passagem e colunas sólidas.
for(const {point:[x,z]} of PORTALS)for(const dx of [-1.94,1.94])cir.push([x+dx,z,.46,3.5]);
for(const [x,z,r,h] of f2Props)cir.push([x,z,r*.92,h]);
for(const [x,z,r,h,kind] of f2Landmarks)cir.push([x,z,kind==='tree'?r*.43:r,h]);
for(const [x,z,r,h,i,f] of upperProps)cir.push([x,z,f===3?r*.56:r*.83,h]);
for(const o of [...upperHouses,...upperWalls,upperKeep,...refugeShelters])box.push([o.x-o.w/2,o.z-o.d/2,o.x+o.w/2,o.z+o.d/2,o.h||5.5]);
for(const o of [...upperTowers,upperFountain])cir.push([o.x,o.z,o.r,o.h]);
// Só os dois corrimãos da ponte sul ainda existem na cena.
// Removed legacy railings at the inn/forge: no visible object occupies them.
box.push([-2.855,24.45,-2.645,30.55,.95],[2.645,24.45,2.855,30.55,.95]);
function distanceBox(x,z,b){if(b.length===10){const dx=x-b[5],dz=z-b[6],c=Math.cos(b[7]),s=Math.sin(b[7]),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.max(0,Math.abs(lx)-b[8])**2+Math.max(0,Math.abs(lz)-b[9])**2;}const dx=Math.max(b[0]-x,0,x-b[2]),dz=Math.max(b[1]-z,0,z-b[3]);return dx*dx+dz*dz}
// Spatial grid: consistent collision queries without scanning the whole map.
const CELL=16,grid=new Map();
const cellKey=(x,z)=>x+','+z;
function insertCollider(c,isBox){const x0=isBox?c[0]:c[0]-c[2],z0=isBox?c[1]:c[1]-c[2],x1=isBox?c[2]:c[0]+c[2],z1=isBox?c[3]:c[1]+c[2];for(let x=Math.floor(x0/CELL);x<=Math.floor(x1/CELL);x++)for(let z=Math.floor(z0/CELL);z<=Math.floor(z1/CELL);z++){const key=cellKey(x,z);let a=grid.get(key);if(!a){a=[[],[]];grid.set(key,a)}a[isBox?1:0].push(c);}}
cir.forEach(c=>insertCollider(c,false));box.forEach(c=>insertCollider(c,true));
function nearbyColliders(x0,z0,x1,z1){const cc=new Set(),bb=new Set();for(let x=Math.floor(x0/CELL);x<=Math.floor(x1/CELL);x++)for(let z=Math.floor(z0/CELL);z<=Math.floor(z1/CELL);z++){const a=grid.get(cellKey(x,z));if(!a)continue;for(const c of a[0])cc.add(c);for(const b of a[1])bb.add(b);}return [[...cc],[...bb]];}
// Broad-phase por bounding box do segmento e amostras de até 15 cm: evita atravessar objetos em esquivas.
function clearSegment(ax,az,bx,bz,r=PLAYER_RADIUS,opts={}){if(![ax,az,bx,bz,r].every(Number.isFinite)||!floor(ax,az)||floor(ax,az)!==floor(bx,bz)||!CITY.clearSegment(ax,az,bx,bz,r))return false;
 const lowX=Math.min(ax,bx)-r,hiX=Math.max(ax,bx)+r,lowZ=Math.min(az,bz)-r,hiZ=Math.max(az,bz)+r;
 const [cc,bb]=nearbyColliders(lowX,lowZ,hiX,hiZ);
 const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.15));
 for(let i=1;i<=n;i++){const x=lerp(ax,bx,i/n),z=lerp(az,bz,i/n);for(const c of cc){const dr=c[2]+r;if((x-c[0])**2+(z-c[1])**2<dr*dr&&(!opts.cameraY||opts.cameraY<H(c[0],c[1])+c[3]))return false}for(const b of bb)if((distanceBox(x,z,b)<r*r||r===0&&distanceBox(x,z,b)===0)&&(!opts.cameraY||opts.cameraY<H(x,z)+b[4]))return false;}
 return true}
// Solo, rede e migração consultam a mesma geometria.
// Match the client's short wall-sliding path, without accepting a teleport
// through a corner. Only one short packet's displacement can use this fallback.
function cameraDistance(ax,ay,az,dx,dy,dz,length,r=.20){
 const bx=ax+dx*length,bz=az+dz*length;
 const [cc,bb]=nearbyColliders(Math.min(ax,bx)-r,Math.min(az,bz)-r,Math.max(ax,bx)+r,Math.max(az,bz)+r);
 const city=CITY.cameraBounds.filter(b=>b[0]-r<=Math.max(ax,bx)&&b[2]+r>=Math.min(ax,bx)&&b[1]-r<=Math.max(az,bz)&&b[3]+r>=Math.min(az,bz));
 const n=Math.max(1,Math.ceil(length/.30));
 for(let i=1;i<=n;i++){
  const t=i/n*length,x=ax+dx*t,y=ay+dy*t,z=az+dz*t,ground=walkHeight(x,z);
  let blocked=y<ground+.35;
  if(!blocked)for(const b of city)if((distanceBox(x,z,b)<r*r||r===0&&distanceBox(x,z,b)===0)&&y+r>CITY_BASE+(b[5]||0)&&y-r<CITY_BASE+b[4]){blocked=true;break;}
  if(!blocked)for(const c of cc)if((x-c[0])**2+(z-c[1])**2<(c[2]+r)**2&&y<ground+c[3]+r){blocked=true;break;}
  if(!blocked)for(const b of bb)if((distanceBox(x,z,b)<r*r||r===0&&distanceBox(x,z,b)===0)&&y<ground+b[4]+r){blocked=true;break;}
  if(blocked)return Math.max(.60,(i-1)/n*length-.10);
 }
 return length;
}
// Ground support sampled at center and corners: roof/body move as one unit.
function buildingBase(x,z,w,d,turn=0){
 const ys=[H(x,z)],c=Math.cos(turn),s=Math.sin(turn);for(const a of [-1,1])for(const b of [-1,1]){const dx=a*w*.46,dz=b*d*.46;ys.push(H(x+dx*c+dz*s,z-dx*s+dz*c));}
 const top=Math.max(...ys),bottom=Math.min(...ys)-.10;return {top,bottom,height:top-bottom};
}
// Walk up ordinary curbs, steps and slopes even at very small simulation steps.
 // Walls are still checked by the full collision geometry.
function walkSegment(ax,az,bx,bz,r=PLAYER_RADIUS){
 if(!clearSegment(ax,az,bx,bz,r))return false;
 const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.10));let h=walkHeight(ax,az);
 for(let i=1;i<=n;i++){const y=walkHeight(lerp(ax,bx,i/n),lerp(az,bz,i/n));if(y-h>.30)return false;h=y;}return true;
}
function movementSegment(ax,az,bx,bz,r=PLAYER_RADIUS){
 if(walkSegment(ax,az,bx,bz,r))return true;
 if(Math.hypot(bx-ax,bz-az)>1.5)return false;
 return (walkSegment(ax,az,bx,az,r)&&walkSegment(bx,az,bx,bz,r))||
 (walkSegment(ax,az,ax,bz,r)&&walkSegment(ax,bz,bx,bz,r));
}
function free(x,z,r=PLAYER_RADIUS){return clearSegment(x,z,x,z,r)}
function recover(x,z,r=PLAYER_RADIUS){if(!Number.isFinite(x)||!Number.isFinite(z)||!floor(x,z))return [0,0];if(free(x,z,r))return [x,z];for(let d=.5;d<=12;d+=.5)for(let a=0;a<32;a++){const xx=x+Math.cos(a*Math.PI/16)*d,zz=z+Math.sin(a*Math.PI/16)*d;if(floor(xx,zz)===floor(x,z)&&free(xx,zz,r))return [xx,zz]}return (FLOORS[floor(x,z)]?.landing||[0,0]).slice()}
// Extra scenery is generated only once, after the RPG has supplied its immutable
// spawn/NPC positions. Same deterministic manifest and grid on host and clients.
const livingProps=[],livingSites=[],homes=[];
// Small scenery is purely visual. Keep its footprint during procedural
// placement so existing towns, spawns and quest landmarks stay in place.
const passableProps=new Set(['garden','box','crate','barrel','hay','woodpile','pot','bucket','basin','bag','chest','bench','trough','stump','campfire','beacon','sign','rack','peasantoutfit','rangeroutfit']);

const scenerySizes={
 house1:[6.3,5.5,5],house3:[5.1,4.4,5.1],house6:[5.2,4.5,4.4],house9:[8.0,4.9,4.7],house12:[4.7,6.4,4.7],house17:[5.4,8.9,7],
 barrel:[.78,.95,.78],box:[.81,.72,.81],well:[2.1,2.59,1.46],hay:[.78,1.02,.71],woodpile:[1.15,.57,.93],pot:[.53,.43,.48],trough:[1.8,.49,.64],chest:[1,.79,.76],bucket:[.52,.47,.52],sign:[.65,1.54,.58],basin:[.9,.57,.9],stump:[.74,.5,.74],bench:[.69,.48,2.12],bag:[.63,.92,.85],cart:[1.8,1.5,3.2],cartbarrels:[1.8,1.5,3.2],crate:[.87,.85,.87],streetlamp:[.82,2.75,.45],fence:[.22,1.05,2.7],peasantoutfit:[.66,1.57,.35],rangeroutfit:[.62,1.73,.35],
 // authored tents, shrines, trees and ruined arches use the same footprints as imported props
 canopy:[2.5,2.5,2.5],garden:[1.9,.5,1.9],pine:[2.8,5.3,2.8],oak:[3.5,5.2,3.5],silverTree:[3.4,6.1,3.4],emberTree:[2.6,4.8,2.6],ruin:[3.4,3.9,2.9],beacon:[1.15,2.8,1.15],campfire:[1.3,.65,1.3],rack:[2.3,1.6,.85]
};
const segmentDist=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
function cityRoad(x,z){return Math.min(...CITY.roads.flatMap(a=>a.slice(1).map((b,i)=>segmentDist(x,z,a[i],b))))}
function landscapeRoad(x,z,f){if(f===1)return CITY.terrainDistance(x,z)<0?cityRoad(x,z):pathDist(x,z);const a=Math.abs(x-FLOORS[f].x);return Math.min(a,Math.abs(z-(f===3?55:0)));}
let livingBuilt=false;
function populateLiving(protectedPoints=[]){
 if(livingBuilt)return;livingBuilt=true;
 const rnd=rng(726123),reserved=protectedPoints.concat(PORTALS.map(p=>[...p.point,4]),Object.values(FLOORS).flatMap(f=>[[...f.landing,4],[...f.boss,f.id>=4?31:17]]),pointsOfInterest.map(p=>[p.x,p.z,4]));
 const placementOnly=new Set(cosmeticCottageProps);
 const nearReserved=(x,z,r)=>reserved.some(p=>Math.hypot(p[0]-x,p[1]-z)<r+p[2]);
 // radius includes roof eaves for placement only; collision matches the base.
 function add(kind,x,z,scale=1,turn=0,town=false){
  const f=floor(x,z),sz=scenerySizes[kind];if(!f||!sz)return false;
  const [w,h,d]=sz.map(n=>n*scale),radius=Math.hypot(w,d)/2,r=radius+.28,building=kind.startsWith('house')||kind==='canopy'||kind==='ruin';
  if(nearReserved(x,z,r)||!free(x,z,r+.42)||floor(x+r,z)!==f||floor(x,z+r)!==f||floor(x-r,z)!==f||floor(x,z-r)!==f)return false;
  if(f===1&&Math.hypot(x,z+9)<8+r||landscapeRoad(x,z,f)<r+(town?1.4:2.0))return false;
  // Original halls are interactive interiors. No additional solid scenery in
  // their floor plan, door threshold, or approach apron (including rotated forge).
  if(f===1&&CITY.halls.some(d=>{const dx=x-d.x,dz=z-d.z,c=Math.cos(d.turn),s=Math.sin(d.turn),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<d.w/2+r+1.0&&lz>-d.d/2-r-.7&&lz<d.d/2+r+2.2;}))return false;
  if(town&&!safe(x,z)||!town&&safe(x,z))return false;
  if(f===1&&CITY.terrainDistance(x,z)<3&&!town)return false;
  const dy=Math.max(Math.abs(H(x+w*.45,z)-H(x-w*.45,z)),Math.abs(H(x,z+d*.45)-H(x,z-d*.45)));
  if(dy>(building?1.15:.72))return false;
  const yaw=building?Math.round(turn/Math.PI)*Math.PI:turn;
  // Round objects/trees get a trunk or ground footprint, not an oversized crown.
  const isTree=['pine','oak','silverTree','emberTree'].includes(kind);
  const ratios={house1:[.94,.99],house3:[.94,.94],house6:[.94,.94],house9:[.97,.94],house12:[.96,.95],house17:[.95,.99],box:[.98,1],crate:[1,1],hay:[.94,.99],woodpile:[.96,.98],trough:[1,.72],chest:[.98,1],bench:[.84,.93],cart:[.95,.88],cartbarrels:[.95,.88],fence:[.83,.68],peasantoutfit:[.84,.80],rangeroutfit:[.84,.80],rack:[.99,.94],canopy:[.94,.94],ruin:[1,1],sign:[.44,.46],streetlamp:[.42,.42]};
  const profile=ratios[kind],isBox=!!profile,rot=yaw;
  const bw=w*(kind.startsWith('house')?1:profile?.[0]||1),bd=d*(kind.startsWith('house')?1:profile?.[1]||1);
  const footRadius=isTree?Math.min(w,d)*(kind==='emberTree'?.12:.075):kind==='pot'?Math.min(w,d)*.41:kind==='bucket'?Math.min(w,d)*.39:kind==='basin'?Math.min(w,d)*.45:kind==='well'?Math.min(w,d)*.47:Math.min(w,d)*.49;
  const col=isBox?orientedBox(x,z,bw,bd,h,rot):[x,z,footRadius,isTree?h*.74:h];
  const solid=!passableProps.has(kind);livingProps.push({kind,x,z,floor:f,w,h,d,baseW:kind.startsWith('house')?w:bw,baseD:kind.startsWith('house')?d:bd,turn:rot,solid});
  (isBox?box:cir).push(col);insertCollider(col,isBox);if(!solid)placementOnly.add(col);
  return true;
 }
 const townKinds=['barrel','box','hay','woodpile','pot','trough','bucket','bench','bag','crate','streetlamp','garden','campfire','beacon','well','rack','peasantoutfit','rangeroutfit','cartbarrels'];
 // Pools are bounded obstacles, never placed on a quest destination or spawn.
 const poolPlans=[[1,-53,17,5.6],[1,47,-58,6],[1,-155,-56,7],[1,126,39,7],[2,-56,-65,7],[2,30,-13,5.6],[3,-46,17,6],[3,44,-34,6.5],[4,-48,15,5.8],[4,40,-42,7],[5,-52,-22,5.8],[5,51,34,6],[6,-58,14,5.5],[6,52,-49,6],[7,-50,-25,6],[7,52,16,6]];
 for(const [id,ax,az,r] of poolPlans){const f=FLOORS[id];for(let i=0;i<40;i++){const a=i*2.39996,rad=i*.58,x=f.x+ax+Math.cos(a)*rad,z=az+Math.sin(a)*rad;
  if(floor(x,z)!==id||safe(x,z)||nearReserved(x,z,r+2)||landscapeRoad(x,z,id)<r+4||!free(x,z,r+2)||id===1&&CITY.terrainDistance(x,z)<r+4)continue;
  if(floor(x+r+2,z)!==id||floor(x-r-2,z)!==id||floor(x,z+r+2)!==id||floor(x,z-r-2)!==id)continue;
  const y=baseHeight(x,z)-.12,range=Math.max(Math.abs(baseHeight(x+r,z)-baseHeight(x-r,z)),Math.abs(baseHeight(x,z+r)-baseHeight(x,z-r)));
  if(range>2.1)continue;
  livingPools.push({floor:id,x,z,r,y,lava:id===4});const c=[x,z,r,.55];cir.push(c);insertCollider(c,false);if(id!==4)placementOnly.add(c);break;
 }}
 // Hand-selected placements first, for points in view on entry and along streets.
 const townPlans={
  1:[[-14,8,'oak'],[15,13,'oak'],[-12,-18,'oak'],[12,-18,'oak'],[-17,15,'oak'],[25,-3,'oak'],[-25,1,'oak'],[5,8,'garden'],[-5,8,'garden'],[-7,4,'streetlamp'],[5,4,'streetlamp'],[6,11,'bench'],[-8,12,'bench'],[-15,1,'cart'],[12,10,'rack'],[22,15,'cart'],[-19,12,'cartbarrels'],[-16,-10,'barrel'],[-19,-4,'crate'],[-16,-15,'peasantoutfit'],[-18,-16,'rangeroutfit'],[15,9,'rack'],[8,-12,'garden'],[-8,-12,'garden'],[17,-10,'well'],[-12,-23,'well'],[-28,4,'cartbarrels']],
  2:[[-11,42,'silverTree'],[11,52,'silverTree'],[-10,42,'garden'],[10,40,'silverTree'],[-5,57,'streetlamp'],[5,57,'streetlamp'],[-10,48,'bench'],[10,50,'rack'],[-11,60,'barrel'],[11,60,'rangeroutfit']],
  3:[[-9,35,'oak'],[9,35,'oak'],[-9,69,'oak'],[9,67,'oak'],[-4,41,'streetlamp'],[4,41,'streetlamp'],[-5,59,'garden'],[5,61,'garden'],[7,60,'peasantoutfit'],[10,63,'rack'],[-8,66,'well'],[7,52,'cartbarrels'],[-6,48,'bench'],[9,47,'barrel'],[16,51,'crate'],[-9,39,'streetlamp']],
  4:[[-12,61,'emberTree'],[12,73,'emberTree'],[-8,64,'beacon'],[8,64,'beacon'],[-10,69,'bench'],[10,69,'rack'],[8,74,'barrel'],[-8,72,'chest'],[-7,78,'streetlamp'],[7,78,'streetlamp']]
 };
 for(const f of Object.values(FLOORS)){
  for(const [a,z,k] of (townPlans[f.id]||[[-8,60,'campfire'],[8,60,'bench'],[-9,67,'streetlamp'],[9,67,'streetlamp']]))add(k,f.x+a,z,1,0,true);
  const treeKind=f.id===2?'silverTree':f.id===4?'emberTree':'oak',urbanTarget={1:11,2:4,3:8,4:3,5:7,6:3,7:3}[f.id];
  for(let i=0,n=0;i<1600&&n<urbanTarget;i++){const x=f.x+(rnd()-.5)*(f.id===1?63:f.id===3?39:30),z=f.id===1?-10+(rnd()-.5)*55:f.landing[1]+(rnd()-.5)*(f.id===3?58:29);if(add(treeKind,x,z,.57+rnd()*.19,rnd()*6.28,true))n++;}
  const count=f.id===1?49:f.id===3?32:18;
  for(let i=0,n=0;i<1200&&n<count;i++){
   const x=f.x+(rnd()-.5)*(f.id===1?63:f.id===3?39:30),z=f.id===1?-10+(rnd()-.5)*55:f.landing[1]+(rnd()-.5)*(f.id===3?58:29);
   let k=townKinds[Math.floor(rnd()*townKinds.length)];
   if(f.id===2&&k==='garden')k='silverTree';if(f.id===4&&['garden','hay','pot'].includes(k))k='beacon';
   if(add(k,x,z,.72+rnd()*.28,rnd()*6.28,true))n++;
  }
 }
 // Hamlets, camps and ruins are grouped rather than strewn uniformly over the map.
 const plans=[
  [1,-53,43,'Aldeia dos Campos',['house1','house3','house6'],'cart'],
  [1,47,23,'Pouso do Leste',['house9','house3'],'well'],
  [1,-102,48,'Pouso de Eldryn',['house6','house12'],'cartbarrels'],
  [1,-200,-122,'Entreposto do Norte',['house3','house6'],'campfire'],
  [1,211,119,'Entreposto de Âmbar',['house9','house12'],'cart'],
  [2,-24,49,'Acampamento de Safira',['canopy','house3'],'campfire'],
  [2,39,30,'Vigília dos Jardins',['canopy','canopy'],'beacon'],
  [2,-64,-55,'Santuário dos Viajantes',['ruin','beacon'],'chest'],
  [3,-33,57,'Vila dos Peregrinos',['house1','house6','house3'],'well'],
  [3,35,58,'Bairro dos Artesãos',['house9','house17','house12'],'cartbarrels'],
  [3,-62,-40,'Ruínas dos Peregrinos',['ruin','ruin'],'beacon'],
  [4,-28,64,'Posto das Brasas',['house3','canopy'],'campfire'],
  [4,45,31,'Acampamento Cinzento',['canopy','ruin'],'beacon'],
  [4,-50,-48,'Memorial de Obsidiana',['ruin','ruin'],'beacon'],[5,-32,53,'Refúgio das Raízes',['house3','house6'],'campfire'],[5,47,23,'Posto do Enxame',['canopy','house3'],'beacon'],[6,-35,54,'Farol dos Peregrinos',['ruin','canopy'],'campfire'],[6,46,-21,'Cripta Exterior',['ruin','ruin'],'beacon'],[7,-36,58,'Último Acampamento',['canopy','house6'],'campfire'],[7,56,-42,'Mirante dos Dragões',['ruin','beacon'],'beacon']
 ];
 for(const [siteIndex,[id,dx,z,name,buildings,centerpiece]] of plans.entries()){
  const f=FLOORS[id],cx=f.x+dx,cz=z;let anchor=null;
  for(const [i,k] of buildings.entries()){
   for(let j=0;j<40;j++){const a=i*2.4+j*2.39996,rad=6+j*.50,x=cx+Math.cos(a)*rad,z=cz+Math.sin(a)*rad;
    if(add(k,x,z,.85+(i%3)*.07,i%2*Math.PI)){anchor??=[x,z];break;}
   }
  }
  if(!anchor)continue;
  livingSites.push({id:'living-site-'+siteIndex,floor:id,x:anchor[0],z:anchor[1],name});
  for(let i=0;i<100;i++){const a=i*2.39996,d=3+i%8*1.4,x=anchor[0]+Math.cos(a)*d,z=anchor[1]+Math.sin(a)*d;
   const k=i===0?centerpiece:['barrel','box','woodpile','hay','bench','fence','chest','streetlamp','campfire'][i%9];
   if(id===4&&k==='hay')continue;if(add(k,x,z,.8+rnd()*.2,a)&&i>30)break;
  }
 }
 // Groves farther from settlements. Species and spacing differ by biome.
 for(const f of Object.values(FLOORS)){const target={1:88,2:62,3:70,4:50,5:95,6:42,7:35}[f.id],kind={1:'pine',2:'silverTree',3:'pine',4:'emberTree',5:'oak',6:'emberTree',7:'silverTree'}[f.id];for(let i=0,n=0;i<2200&&n<target;i++){
  const x=f.x+(rnd()-.5)*f.r*1.8,z=(rnd()-.5)*f.r*1.8;
  if(fbm(x*.045,z*.045)<.45||f.id===1&&z>0&&Math.abs(x)<75)continue;
  if(add(kind,x,z,.7+rnd()*.7,rnd()*6.28))n++;
 }}
 const levels={1:4,2:19,3:28,4:36,5:48,6:59,7:70};
 for(const s of livingSites){const [x,z]=recover(s.x,s.z,.48);pointsOfInterest.push({id:s.id,floor:s.floor,x,z,name:s.name,level:s.floor===1&&Number(s.id.split('-').at(-1))>=3?10:levels[s.floor],living:true});}
 const names={1:['Lago dos Salgueiros','Lago dos Pinheiros','Lago de Âmbar'],2:['Espelho de Safira','Fonte dos Cristais'],3:['Lago do Peregrino','Lago Rubro'],4:['Caldeirão de Obsidiana'],5:['Lago das Raízes','Nascente de Thalor'],6:['Espelho das Almas','Lago Cinzento'],7:['Espelho Celestial','Lago das Estrelas']};
 const counts={};
 for(const p of livingPools){const i=counts[p.floor]||0;counts[p.floor]=i+1;p.id='living-pool-'+p.floor+'-'+i;p.name=names[p.floor][i]||'Lago '+(i+1);const [x,z]=recover(p.x,p.z,.48);pointsOfInterest.push({id:p.id,floor:p.floor,x,z,name:p.name,level:levels[p.floor],living:true});}
 // Remove temporary footprints from BOTH the spatial index and public arrays:
 // AI, combat, player movement, camera and server validation agree.
 for(const list of [cir,box])for(let i=list.length-1;i>=0;i--)if(placementOnly.has(list[i]))list.splice(i,1);
 grid.clear();cir.forEach(c=>insertCollider(c,false));box.forEach(c=>insertCollider(c,true));
 function register(id,name,x,z,w,d,turn=0){
  const f=floor(x,z),c=Math.cos(turn),s=Math.sin(turn),px=x+s*(d/2+.75),pz=z+c*(d/2+.75);
  // A property is offered only if its visible front door has a reachable apron.
  if(!free(px,pz,.34))return;
  const price=Math.round((170+w*d*7)*(1+(f-1)*.85)/10)*10;
  homes.push(Object.freeze({id,name,x,z,w,d,turn,floor:f,doorX:px,doorZ:pz,price,safe:safe(px,pz)}));
 }
 CITY.houses.forEach((h,i)=>register('aetheria-'+(i+1),'Residência de Aetheria '+(i+1),h.x,h.z,CITY.HOUSE.w*h.s,CITY.HOUSE.d*h.s,h.turn));
 upperHouses.forEach((h,i)=>register('solaria-'+(i+1),'Residência de Solária '+(i+1),h.x,h.z,h.w,h.d));
 register('casa-valen','Casa de Valen',HX,HZ,6.3,5.3);
 for(const p of livingProps.filter(p=>p.kind.startsWith('house'))){
  const i=homes.filter(h=>h.floor===p.floor).length+1;
  register('rural-'+p.floor+'-'+Math.round(p.x*100)+'-'+Math.round(p.z*100),'Morada de '+FLOORS[p.floor].short+' '+i,p.x,p.z,p.w,p.d,p.turn);
 }
}
function homeAt(id){return typeof id==='string'?homes.find(h=>h.id===id):undefined}
function homeNear(id,x,z){
 const h=homeAt(id);if(!h||floor(x,z)!==h.floor||!Number.isFinite(x)||!Number.isFinite(z))return false;
 const dx=x-h.x,dz=z-h.z,c=Math.cos(h.turn),s=Math.sin(h.turn);
 return dx*s+dz*c>=h.d/2+.12&&Math.hypot(x-h.doorX,z-h.doorZ)<=2.5&&clearSegment(x,z,h.doorX,h.doorZ,.20);
}
function nearestHome(x,z){return homes.filter(h=>homeNear(h.id,x,z)).sort((a,b)=>Math.hypot(x-a.doorX,z-a.doorZ)-Math.hypot(x-b.doorX,z-b.doorZ))[0]||null}

return {PLAYER_RADIUS,RADIUS,F2,F3,F4,F5,F6,F7,FLOORS,PORTALS,PORTAL,BOSS,floor,safe,f2Props,f2Landmarks,upperHouses,upperWalls,upperKeep,upperTowers,upperFountain,refugeShelters,refugeFires,upperProps,pointsOfInterest,H,walkHeight,H0,FL,HX,HZ,PATHX,pathDist,nearHouse,nearDecor,trees,rocks,cir,box,structureBoxes,decor,gates,landmarks,clearSegment,walkSegment,movementSegment,cameraDistance,buildingBase,nearbyColliders,free,recover,rng,fbm,livingProps,livingSites,livingPools,populateLiving,landscapeRoad,homes,homeAt,homeNear,nearestHome};
});
