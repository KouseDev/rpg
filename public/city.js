// Aetheria modular: dimensões compartilhadas por geometria, colisão, mapa e servidor.
// Nenhum diorama depende de uma grade de colisão estimada.
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AetherionCity=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const bounds={x0:-36,x1:36,z0:-41.5,z1:22.5};
const exits=[
 {name:'Portão Sul',short:'S',x:0,z:22.5,turn:0,desc:'Campos de Valen'},
 {name:'Portão Leste',short:'L',x:36,z:-9.5,turn:Math.PI/2,desc:'Brejo de Lúmen'},
 {name:'Portão Oeste',short:'O',x:-36,z:-9.5,turn:Math.PI/2,desc:'Floresta de Eldryn'}
];
// Closed, decorative dwellings from the provided modular house, with distinct roofs.
// Their ground-level body and bay are colliders; upper eaves are not solid floor.
const houses=[
 {x:-25,z:10,s:1.42,turn:Math.PI,variant:'Red'},
 {x:-12,z:14,s:1.25,turn:Math.PI,variant:'Moss'},
 {x:12,z:15,s:1.25,turn:Math.PI,variant:'Blue'},
 {x:27,z:14,s:1.34,turn:Math.PI,variant:'Red'},
 {x:-15,z:-32,s:1.45,turn:0,variant:'Blue'},
 {x:-28,z:-32,s:1.32,turn:0,variant:'Moss'},
 {x:15,z:-32,s:1.40,turn:0,variant:'Red'},
 {x:28,z:-32,s:1.28,turn:0,variant:'Blue'},
 {x:25,z:-20,s:1.40,turn:-Math.PI/2,variant:'Moss'}
];
// Ground-level accessible halls. Wall thickness, entrance, interior furniture
// and floor heights are also used by the renderer; roofs never block ground movement.
const halls=[
 {id:'guild',name:'Salão da Vigília',role:'Ponto de encontro',x:0,z:-29.5,w:12,d:9,h:4.8,door:3.5,turn:0,color:0x324e70,
  furniture:[{x:-3.5,z:-1.8,w:2.2,d:1.15,h:.86,kind:'table'},{x:3.5,z:-1.8,w:2.2,d:1.15,h:.86,kind:'table'},{x:0,z:-3.5,w:3.8,d:.65,h:1.0,kind:'bench'}]},
 {id:'tavern',name:'Estalagem da Lua',role:'Descanso dos viajantes',x:-23,z:-21,w:10,d:8,h:3.9,door:3.0,turn:0,color:0x8a4d35,
  furniture:[{x:-2.9,z:-.9,w:1.8,d:1.1,h:.82,kind:'table'},{x:2.9,z:-.9,w:1.8,d:1.1,h:.82,kind:'table'},{x:0,z:-3.05,w:4.0,d:.75,h:1,kind:'counter'}]},
 {id:'forge',name:'Forja de Kael',role:'Armas e armaduras',x:19,z:5,w:8,d:7,h:3.6,door:3.2,turn:-Math.PI/2,color:0x4b545d,
  furniture:[{x:-2.5,z:-1.8,w:1.4,d:1.15,h:.9,kind:'anvil'},{x:2.5,z:-1.8,w:1.4,d:.8,h:1,kind:'workbench'}]}
];
// Fixed service posts: a single source of truth for rendering, quest markers and
// proximity checks. Existing halls keep their actual furniture and doorway.
function indoor(id,hall,lx,lz,kind,label,turn=Math.PI){
 const d=halls.find(h=>h.id===hall),[x,z]=worldPoint(d,lx,lz);
 return {id,floor:1,x,z,turn:d.turn+turn,kind,label,hall};
}
function stall(id,floor,x,z,turn,kind,label){return {id,floor,x,z,turn,kind,label,
 furniture:{x:0,z:1.15,w:kind==='forge'?1.40:1.7,d:kind==='forge'?.98:.82,h:kind==='forge'?.90:.94},
 posts:[[-1.52,-.72],[1.52,-.72],[-1.52,2.05],[1.52,2.05]]};}
const stations=Object.freeze({
 captain:indoor('captain','guild',-3.5,-.58,'desk','Mesa de comando'),
 scout:indoor('scout','guild',3.5,-.58,'desk','Cartografia da Vigília'),
 merchant:indoor('merchant','tavern',0,-1.93,'trade','Balcão de provisões'),
 smith:indoor('smith','forge',-2.5,-.55,'forge','Bigorna de Kael'),
 herbalist:stall('herbalist',1,-10,5.8,0,'herbs','Boticária de Mira'),
 luminaKeeper:stall('luminaKeeper',2,1075,49,Math.PI,'desk','Santuário de Selene'),
 luminaTrader:stall('luminaTrader',2,1085,46,Math.PI,'forge','Forja lunar'),
 solarCaptain:stall('solarCaptain',3,2154,50,Math.PI,'desk','Posto da guarda solar'),
 solarSmith:stall('solarSmith',3,2167,49,Math.PI,'forge','Forja solar'),
 solarTrader:stall('solarTrader',3,2154,63,0,'trade','Mercado real'),
 vesperKeeper:stall('vesperKeeper',4,3235,68,Math.PI,'desk','Posto do Crepúsculo'),
 vesperSmith:stall('vesperSmith',4,3245,68,Math.PI,'forge','Forja de obsidiana'),
 thalorKeeper:stall('thalorKeeper',5,4314,65,Math.PI,'desk','Vigília das Raízes'),
 thalorSmith:stall('thalorSmith',5,4326,65,Math.PI,'forge','Forja de Thalor'),
 nharisKeeper:stall('nharisKeeper',6,5394,68,Math.PI,'desk','Farol dos Peregrinos'),
 nharisSmith:stall('nharisSmith',6,5406,68,Math.PI,'forge','Forja das Almas'),
 noctharKeeper:stall('noctharKeeper',7,6474,72,Math.PI,'desk','Última Vigília'),
 noctharSmith:stall('noctharSmith',7,6486,72,Math.PI,'forge','Forja de Ônix'),
 secret:{id:'secret',floor:1,x:-177,z:-76,turn:0,kind:'secret',label:'Refúgio do Forasteiro',secret:true}
});
function stationSolids(d){
 if(d.hall||d.secret)return [];
 const f=d.furniture;
 return [{x:f.x,z:f.z,w:f.w,d:f.d,h:f.h},...d.posts.map(([x,z])=>({x,z,w:.16,d:.16,h:2.52}))].map(f=>{
 const [x,z]=worldPoint(d,f.x,f.z);return {...f,x,z,turn:d.turn};
 });
}
const plaza={x:0,z:-9,pedestal:1.38,tiers:[{r:6.4,h:.18},{r:5.92,h:.36},{r:5.44,h:.54},{r:4.96,h:.72}]};
const roads=[
 [[0,0],[0,10],[0,22.5],[0,24.4]],
 [[0,0],[11,0],[19,-3],[25,-9.5],[36,-9.5],[42,-9.5]],
 [[0,0],[-10,0],[-16,-3],[-21,-8],[-28,-9.5],[-36,-9.5],[-42,-9.5]],
 [[0,0],[11,5],[15,5]],
 [[-21,-8],[-25,-9],[-25,-14],[-23,-17]],
 [[8,-2],[8,-17],[0,-24.8]],
 [[-8,-2],[-8,-17],[0,-24.8]]
];
const walls=[];
function wall(x,z,turn,sx=1){walls.push({model:'Wall_Castle_Straight_8m',x,z,turn,s:1,sx})}
for(const x of [-32,-24,-16,-8,8,16,24,32])wall(x,22.5,0);
for(const x of [-32,-24,-16,-8,0,8,16,24,32])wall(x,-41.5,0);
for(const x of [-36,36])for(const z of [-38,-31,-24,-17,-2,5,12,19])wall(x,z,Math.PI/2,.875);
const towers=[-36,36].flatMap(x=>[-41.5,22.5].map(z=>({model:'Tower_Castle_Corner_Round',x,z,turn:0,s:.88})));
const blocks=[];
function worldPoint(d,x,z){const s=d.s||1,c=Math.cos(d.turn||0),t=Math.sin(d.turn||0);return [d.x+s*(x*c+z*t),d.z+s*(-x*t+z*c)]}
function rect(d,x0,z0,x1,z1,h){const v=[[x0,z0],[x0,z1],[x1,z0],[x1,z1]].map(p=>worldPoint(d,...p));blocks.push([Math.min(...v.map(p=>p[0])),Math.min(...v.map(p=>p[1])),Math.max(...v.map(p=>p[0])),Math.max(...v.map(p=>p[1])),h*(d.s||1)])}
for(const d of houses){rect(d,-2.07,-3.08,2.07,3.08,3.25);rect(d,2.07,-.66,2.84,.95,2.1)}
for(const d of halls){
 const a=d.w/2,b=d.d/2,t=.34,e=d.door/2;
 rect(d,-a,-b,-a+t,b,d.h);rect(d,a-t,-b,a,b,d.h);rect(d,-a,-b,a,-b+t,d.h);
 rect(d,-a,b-t,-e,b,d.h);rect(d,e,b-t,a,b,d.h);
 for(const f of d.furniture)rect(d,f.x-f.w/2,f.z-f.d/2,f.x+f.w/2,f.z+f.d/2,f.h);
}
// Camera uses real vertical extents instead of extruding every wall to 12 m.
const cameraBounds=blocks.map(b=>[...b,0]);
cameraBounds.push([plaza.x-plaza.pedestal,plaza.z-plaza.pedestal,plaza.x+plaza.pedestal,plaza.z+plaza.pedestal,3.4,0]);
function cameraRect(d,x0,z0,x1,z1,top,bottom){const v=[[x0,z0],[x0,z1],[x1,z0],[x1,z1]].map(p=>worldPoint(d,...p));
 cameraBounds.push([Math.min(...v.map(p=>p[0])),Math.min(...v.map(p=>p[1])),Math.max(...v.map(p=>p[0])),Math.max(...v.map(p=>p[1])),top,bottom]);}
for(const d of halls){const a=d.w/2,b=d.d/2,t=.34,e=d.door/2;cameraRect(d,-e,b-t,e,b,d.h,2.7);cameraRect(d,-a-.35,-b-.35,a+.35,b+.35,d.h+1.65,d.h-.12);}
function distBox(x,z,b){const dx=Math.max(b[0]-x,0,x-b[2]),dz=Math.max(b[1]-z,0,z-b[3]);return dx*dx+dz*dz}
function blocked(x,z,r=.30){if(x<bounds.x0-r||x>bounds.x1+r||z<bounds.z0-r||z>bounds.z1+r)return false;if(Math.hypot(x-plaza.x,z-plaza.z)<plaza.pedestal+r)return true;return blocks.some(b=>distBox(x,z,b)<r*r||r===0&&distBox(x,z,b)===0)}
function floorHeight(x,z){const d=Math.hypot(x-plaza.x,z-plaza.z);let h=0;
 for(const t of plaza.tiers){const z=Math.max(0,Math.min(1,(t.r+.1-d)/.2));h+=.18*z}
 return h}
function rawHeight(x,z){return floorHeight(x,z)}
function cell(x,z){return blocked(x,z,0)?255:Math.round(floorHeight(x,z)/.05)}
function clearSegment(ax,az,bx,bz,r=.30){if(Math.max(ax,bx)<bounds.x0-r||Math.min(ax,bx)>bounds.x1+r||Math.max(az,bz)<bounds.z0-r||Math.min(az,bz)>bounds.z1+r)return true;const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.10));let prev=floorHeight(ax,az);for(let k=1;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,h=floorHeight(x,z);if(blocked(x,z,r)||h-prev>.35)return false;prev=h}return true}
const safe=(x,z)=>x>=bounds.x0+1.5&&x<=bounds.x1-1.5&&z>=bounds.z0+1.5&&z<=bounds.z1-1.5;
// Flat ground under every modular building and gate. The world beyond is unchanged.
const terrainDistance=(x,z)=>Math.max(bounds.x0-2-x,x-bounds.x1-2,bounds.z0-2-z,z-bounds.z1-2);
function channel(x,z){const a=Math.max(0,1-Math.abs(z-27.5)/3),b=Math.max(0,Math.min(1,(15-Math.abs(x))/2)),c=Math.max(0,Math.min(1,(Math.abs(x)-2.65)/.7));return -.82*a*b*c;}
return {bounds,houses,halls,stations,stationSolids,plaza,roads,walls,towers,blocks,cameraBounds,worldPoint,safe,terrainDistance,channel,blocked,clearSegment,exits,cell,rawHeight,floorHeight};
});
