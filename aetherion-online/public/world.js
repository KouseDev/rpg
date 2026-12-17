// Terreno, posições e colisões compartilhados. Não depende de Three.js.
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./city'));else root.AetherionWorld=factory(root.AetherionCity)})(typeof globalThis!=='undefined'?globalThis:this,CITY=>{
'use strict';
const PLAYER_RADIUS=.30,RADIUS=300,HX=58,HZ=36,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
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
const F2={x:1080,z:0,r:88,landing:[1080,50],portal:[1080,62],name:'Jardins de Lúmina'};
const PORTAL=[0,-20],BOSS=[204,170];
const floor=(x,z)=>Math.hypot(x-F2.x,z-F2.z)<=F2.r?2:Math.hypot(x,z)<=RADIUS?1:0;
const safe=(x,z)=>floor(x,z)===2?(Math.hypot(x-F2.landing[0],z-F2.landing[1])<=12||Math.hypot(x-F2.portal[0],z-F2.portal[1])<=6):CITY.safe(x,z);
function luminaHeight(x,z){const a=x-F2.x,b=z-F2.z,r=Math.hypot(a,b);
 return (fbm(a*.025+12,b*.025+7)-.45)*7+Math.sin(a*.12)*.35+Math.cos(b*.09)*.3+sstep(75,98,r)*5;
}
const f2Props=[];for(let i=0;i<42;i++){const a=i*2.3999632297,r=20+(i*19%54),x=F2.x+Math.cos(a)*r,z=Math.sin(a)*r;
 if(safe(x,z)||Math.abs(x-F2.x)<5||Math.abs(z)<4)continue;f2Props.push([x,z,1+(i%5)*.19,2.4+(i%4)*.6,i]);}
const f2Landmarks=[[F2.x+14,-8,2.2,9,'tree'],[F2.x-34,-31,2.4,10,'tree'],[F2.x+32,27,1.8,7,'tree'],[F2.x-13,44,.62,3,'obelisk'],[F2.x+13,44,.62,3,'obelisk'],[F2.x-30,2,.88,4,'obelisk'],[F2.x+36,-38,.88,4,'obelisk'],[F2.x-12,2,.8,4,'obelisk']];
function H(x,z){if(x>600)return luminaHeight(x,z);let h=H0(x,z);for(const f of FL)h=lerp(f[4],h,sstep(f[2],f[3],Math.hypot(x-f[0],z-f[1])));return lerp(H0(0,0),h,sstep(0,18,CITY.terrainDistance(x,z)))+CITY.channel(x,z)+.10*sstep(24,24.6,z)*(1-sstep(30.4,31,z))*(1-sstep(2.45,2.75,Math.abs(x)))}
// Original terrain stays unchanged. Elevated city surfaces only affect feet.
function walkHeight(x,z){const h=CITY.floorHeight(x,z),ground=H(x,z);return h>0?Math.max(ground,H(0,0)+h):ground}
const nearHouse=(x,z,r)=>Math.hypot(x-HX,z-HZ)<r;
const nearDecor=(x,z,r=4)=>decor.some(d=>Math.hypot(x-d.x,z-d.z)<r+5*d.s);
const trees=[],rocks=[],cir=[],box=[],structureBoxes=[];
const R=rng(20260101);for(let i=0;i<324;i++)R();
function tree(x,z,rng,minDist){if(CITY.terrainDistance(x,z)<3||Math.hypot(x,z)<10||pathDist(x,z)<5||nearHouse(x,z,11)||nearDecor(x,z))return false;if(fbm(x*.022+11,z*.022-4)<.46&&rng()>.08)return false;if(Math.hypot(H(x+1.5,z)-H(x-1.5,z),H(x,z+1.5)-H(x,z-1.5))>1.6)return false;if(trees.some(q=>(q[0]-x)**2+(q[1]-z)**2<minDist))return false;return true;}
for(let t=0;t<5000&&trees.length<330;t++){const x=(R()-.5)*270,z=(R()-.5)*270;if(Math.hypot(x,z)>135||!tree(x,z,R,6))continue;trees.push([x,z,.8+R()*.9,R()*6.28,R()])}
const rr=rng(60121);for(let i=0,n=0;i<14000&&n<650;i++){const x=(rr()-.5)*588,z=(rr()-.5)*588,r=Math.hypot(x,z);if(r<136||r>RADIUS-9||!tree(x,z,rr,9))continue;trees.push([x,z,.9+rr()*1.05,rr()*6.28,rr()]);n++}
trees.forEach(t=>cir.push([t[0],t[1],.38*t[2]+.1,99]));
for(let t=0;t<108;t++){const cx=(R()-.5)*560,cz=(R()-.5)*560;if(Math.hypot(cx,cz)>RADIUS-5||CITY.terrainDistance(cx,cz)<5||nearHouse(cx,cz,12)||nearDecor(cx,cz))continue;for(let j=0,n=1+(R()*3|0);j<n;j++){const x=cx+(R()-.5)*5,z=cz+(R()-.5)*5;if(pathDist(x,z)<2.4||CITY.terrainDistance(x,z)<3||nearDecor(x,z))continue;rocks.push([x,z,.6+R()*1.5,R()*6.28,R()])}}
rocks.forEach(r=>cir.push([r[0],r[1],r[2]*.88,r[2]*.85]));
for(const [x,z] of [[HX+3.6,HZ+3.2],[HX+4.5,HZ+2.7],[HX-3.8,HZ+3.4]])cir.push([x,z,.5,1]);
box.push([HX-3.25,HZ-2.75,HX+3.25,HZ+2.75,6]);for(const [x,z,k]of landmarks)cir.push([x,z,1.35,k==='crystal'?3.5:4.2]);
function rect(d,l,r,b,t,h){let pts=[[l,b],[l,t],[r,b],[r,t]].map(([x,z])=>[d.x+d.s*(x*(d.sx||1)*Math.cos(d.turn)+z*Math.sin(d.turn)),d.z+d.s*(-x*(d.sx||1)*Math.sin(d.turn)+z*Math.cos(d.turn))]);structureBoxes.push([Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1])),d.s*h])}
for(const d of decor){if(d.gate){rect(d,-4,-1.35,-1.5,1.5,8);rect(d,1.35,4,-1.5,1.5,8)}else if(d.model.includes('Straight'))rect(d,-4,4,-1.42,1.42,7.4);else if(d.model.includes('Corner'))rect(d,-3.45,3.45,-3.45,3.45,14.5);else if(d.model.includes('Watchtower'))rect(d,-1.85,1.85,-1.85,1.85,9);else rect(d,-1.8,1.8,-1.9,1.9,9)}
box.push(...structureBoxes);
// Portal na praça, com vão de passagem e colunas sólidas.
for(const [x,z] of [PORTAL,F2.portal])for(const dx of [-1.94,1.94])cir.push([x+dx,z,.46,3.5]);
for(const [x,z,r,h] of [...f2Props,...f2Landmarks])cir.push([x,z,r,h]);
// Corrimãos da ponte, não bloqueiam o tabuleiro central.
box.push([-22.7,-12.25,-19.3,-10.75,1.05],[11.25,5.65,14.45,6.5,.95]);
box.push([-2.9,24.5,-2.55,30.5,.95],[2.55,24.5,2.9,30.5,.95]);
function distanceBox(x,z,b){const dx=Math.max(b[0]-x,0,x-b[2]),dz=Math.max(b[1]-z,0,z-b[3]);return dx*dx+dz*dz}
// Broad-phase por bounding box do segmento e amostras de até 15 cm: evita atravessar objetos em esquivas.
function clearSegment(ax,az,bx,bz,r=PLAYER_RADIUS,opts={}){if(![ax,az,bx,bz,r].every(Number.isFinite)||!floor(ax,az)||floor(ax,az)!==floor(bx,bz)||!CITY.clearSegment(ax,az,bx,bz,r))return false;
 const lowX=Math.min(ax,bx)-r,hiX=Math.max(ax,bx)+r,lowZ=Math.min(az,bz)-r,hiZ=Math.max(az,bz)+r;
 const cc=cir.filter(c=>c[0]+c[2]>=lowX&&c[0]-c[2]<=hiX&&c[1]+c[2]>=lowZ&&c[1]-c[2]<=hiZ),bb=box.filter(b=>b[2]>=lowX&&b[0]<=hiX&&b[3]>=lowZ&&b[1]<=hiZ);
 const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.15));
 for(let i=1;i<=n;i++){const x=lerp(ax,bx,i/n),z=lerp(az,bz,i/n);for(const c of cc){const dr=c[2]+r;if((x-c[0])**2+(z-c[1])**2<dr*dr&&(!opts.cameraY||opts.cameraY<H(c[0],c[1])+c[3]))return false}for(const b of bb)if(distanceBox(x,z,b)<r*r&&(!opts.cameraY||opts.cameraY<H(x,z)+b[4]))return false;}
 return true}
// Solo, rede e migração consultam a mesma geometria.
function free(x,z,r=PLAYER_RADIUS){return clearSegment(x,z,x,z,r)}
function recover(x,z,r=PLAYER_RADIUS){if(!Number.isFinite(x)||!Number.isFinite(z)||!floor(x,z))return [0,0];if(free(x,z,r))return [x,z];for(let d=.5;d<=12;d+=.5)for(let a=0;a<32;a++){const xx=x+Math.cos(a*Math.PI/16)*d,zz=z+Math.sin(a*Math.PI/16)*d;if(floor(xx,zz)===floor(x,z)&&free(xx,zz,r))return [xx,zz]}return floor(x,z)===2?F2.landing.slice():[0,0]}
return {PLAYER_RADIUS,RADIUS,F2,PORTAL,BOSS,floor,safe,f2Props,f2Landmarks,H,walkHeight,H0,FL,HX,HZ,PATHX,pathDist,nearHouse,nearDecor,trees,rocks,cir,box,structureBoxes,decor,gates,landmarks,clearSegment,free,recover,rng,fbm};
});
