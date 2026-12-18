/* Aetherion bestiary: compact, textured hero meshes and procedural skinning.
   Source assets are optional; the built-in fallback remains playable. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('three'));
 else root.AetherionCreatures=factory(root.THREE);
})(typeof globalThis!=='undefined'?globalThis:this,function(T){
 'use strict';
 const CATALOG=Object.freeze({
  boar:{file:'beast-boar',rig:'quad',turn:Math.PI/2,size:1.85},
  mossBoar:{file:'beast-boar',rig:'quad',turn:Math.PI/2,size:2.06,tint:0xb7d59b},
  guardian:{file:'beast-boar',rig:'quad',turn:Math.PI/2,size:2.8,tint:0xba8962},
  amberBeast:{file:'beast-boar',rig:'quad',turn:Math.PI/2,size:3,tint:0xffdbab},
  lumina:{file:'beast-slime',rig:'human',turn:0,size:1.9,tint:0xc5c7ff},
  luminaWolf:{file:'beast-forest',rig:'human',turn:0,size:2.45},
  moonStalker:{file:'beast-noxariel',rig:'human',turn:0,size:2.4,tint:0xbbbfeb},
  luminaSentinel:{file:'beast-sentinel',rig:'human',turn:0,size:2.65,tint:0xb6beff},
  crystalKnight:{file:'beast-sentinel',rig:'human',turn:0,size:2.85,tint:0xc1b7ff},
  luminaBoss:{file:'beast-sentinel',rig:'human',turn:0,size:4.8,tint:0xc3b4ff},
  sunBoar:{file:'beast-sentinel',rig:'human',turn:0,size:2.35,tint:0xffc67f},
  redWolf:{file:'beast-noxariel',rig:'human',turn:0,size:2.55,tint:0xcc795d},
  solarKnight:{file:'beast-sentinel',rig:'human',turn:0,size:2.9},
  royalGuard:{file:'beast-centaur',rig:'centaur',turn:0,size:3.2},
  solarBoss:{file:'beast-noxariel',rig:'human',turn:0,size:5.15,tint:0xffdb98},
  ashHound:{file:'beast-centipede',rig:'quad',turn:0,size:2.9,tint:0x9f5d48},
  obsidianGolem:{file:'beast-sentinel',rig:'human',turn:0,size:3.0,tint:0x777b91},
  emberWraith:{file:'beast-noxariel',rig:'human',turn:0,size:3.3,tint:0xc2a1a2},
  vesperBoss:{file:'beast-dragon',rig:'dragon',turn:0,size:10.0},
  thornCrawler:{file:'beast-centipede',rig:'quad',turn:0,size:3.6,tint:0x8ecb91},
  thornEnt:{file:'beast-forest',rig:'human',turn:0,size:3.3,tint:0x8ec26c},
  thornCentaur:{file:'beast-centaur',rig:'centaur',turn:0,size:3.8,tint:0xb2d691},
  thalorBoss:{file:'beast-centipede',rig:'quad',turn:0,size:8.5,tint:0x6eac70},
  soulWraith:{file:'beast-noxariel',rig:'human',turn:0,size:3,tint:0x91a9db},
  soulGolem:{file:'beast-sentinel',rig:'human',turn:0,size:3.6,tint:0x8194be},
  soulKnight:{file:'beast-centaur',rig:'centaur',turn:0,size:4.2,tint:0xaab2de},
  nharisBoss:{file:'beast-noxariel',rig:'human',turn:0,size:6.4,tint:0x9ca6f2},
  onyxBeast:{file:'beast-centaur',rig:'centaur',turn:0,size:4.3,tint:0x7795b1},
  onyxSentinel:{file:'beast-sentinel',rig:'human',turn:0,size:4.4,tint:0xb9d9ea},
  onyxWraith:{file:'beast-noxariel',rig:'human',turn:0,size:4.2,tint:0xc4e8f8},
  noctharBoss:{file:'beast-black-dragon',rig:'dragon',turn:0,size:12.0,tint:0x647a9b}
 });
 const templates=new Map(),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
 const add=(arr,name,parent,x,y,z)=>{arr.push({name,parent,x,y,z});return arr.length-1;};
 function template(asset,def,type){
  const key=type;if(templates.has(key))return templates.get(key);
  const rot=new T.Matrix4().makeRotationY(def.turn),source=[];
  asset.updateMatrixWorld(true);asset.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position){const geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);geo.applyMatrix4(rot);geo.computeBoundingBox();source.push({geo,mat:o.material});}});
  if(!source.length)return null;
  const bb=new T.Box3();for(const a of source)bb.union(a.geo.boundingBox);
  const size=bb.getSize(new T.Vector3()),center=bb.getCenter(new T.Vector3()),factor=def.size/Math.max(def.rig==='human'?size.y:Math.max(size.x,size.y,size.z),.001);
  const w=size.x*factor,h=size.y*factor,d=size.z*factor,bones=[];
  add(bones,'base',-1,0,0,0);
  add(bones,'body',0,0,h*.45,0);
  if(def.rig==='human'){
   add(bones,'head',1,0,h*.36,0);
   for(const k of [-1,1])add(bones,k<0?'armL':'armR',1,k*w*.24,h*.27,0);
   for(const k of [-1,1])add(bones,k<0?'legL':'legR',0,k*w*.12,h*.44,0);
  }else{
   add(bones,'head',1,0,h*.25,d*.27);
   for(const k of [-1,1])for(const z of [-1,1])add(bones,(k<0?'L':'R')+(z<0?'Back':'Front'),0,k*w*(def.rig==='dragon'?.13:.2),h*.39,z*d*.24);
   add(bones,'tail',1,0,-h*.08,-d*.30);
   if(def.rig==='dragon')for(const k of [-1,1])add(bones,k<0?'wingL':'wingR',1,k*w*.12,h*.10,0);
  }
  for(const a of source){
   const g=a.geo;g.translate(-center.x,-bb.min.y,-center.z);g.scale(factor,factor,factor);
   const pos=g.attributes.position,indices=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4);
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)/Math.max(w,.001),y=pos.getY(i)/Math.max(h,.001),z=pos.getZ(i)/Math.max(d,.001),side=x>=0;
    let c;
    if(def.rig==='human'){
     const arm=smooth(.16,.34,Math.abs(x))*smooth(.20,.42,y)*(1-smooth(.75,.94,y)),
      leg=(1-smooth(.37,.52,y))*(1-arm),head=smooth(.76,.91,y)*(1-arm)*(1-leg);
     c=[[side?4:3,arm],[side?6:5,leg],[2,head],[1,Math.max(0,1-arm-leg-head)]];
    }else{
     const legIdx=3+(side?2:0)+(z>=0?1:0);
     const wing=def.rig==='dragon'?smooth(.16,.35,Math.abs(x)):0;
     const leg=(1-smooth(.26,.48,y))*smooth(.03,.18,Math.abs(x))*(1-wing);
     const head=smooth(.23,.44,z)*(1-wing)*(1-leg),tail=smooth(.26,.48,-z)*(1-wing)*(1-leg)*(1-head);
     c=[[legIdx,leg],[2,head],[7,tail],[def.rig==='dragon'?(side?9:8):1,wing]];
     const sum=c.reduce((n,v)=>n+v[1],0);c.push([1,Math.max(0,1-sum)]);c.sort((a,b)=>b[1]-a[1]);c=c.slice(0,4);
    }
    const sum=c.reduce((n,v)=>n+v[1],0)||1;for(let j=0;j<4;j++){indices[i*4+j]=c[j]?.[0]||0;weights[i*4+j]=(c[j]?.[1]||0)/sum;}
   }
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));g.computeBoundingBox();g.computeBoundingSphere();g.userData.sharedCreature=true;
  }
  const result={source,bones,w,h,d};templates.set(key,result);return result;
 }
 function instantiate(asset,type,parentScale=1){
  const def=CATALOG[type];if(!def)return null;
  const base=template(asset,def,type);if(!base)return null;
  const root=new T.Group(),joints=base.bones.map(d=>{const b=new T.Bone();b.name=d.name;b.position.set(d.x,d.y,d.z);return b;});
  for(const [i,d] of base.bones.entries())if(d.parent<0)root.add(joints[i]);else joints[d.parent].add(joints[i]);
  root.updateMatrixWorld(true);const skeleton=new T.Skeleton(joints),materials=[];
  for(const {geo,mat} of base.source){
   const clone=m=>{const mm=m.clone();mm.skinning=true;if(def.tint)mm.color.multiply(new T.Color(def.tint));materials.push(mm);return mm;};
   const mesh=new T.SkinnedMesh(geo,Array.isArray(mat)?mat.map(clone):clone(mat));mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);mesh.bind(skeleton);
  }
  root.scale.setScalar(1/Math.max(.001,parentScale));
  return {root,joints,materials,def,h:base.h,imported:true,phase:0};
 }
 function pose(v,e,speed,dt,time){
  const a=e.state,wind=a==='windup',strike=a==='charge',hurt=a==='hurt'||a==='stun',dead=a==='dead',moving=clamp(speed/3),f=1-Math.exp(-dt*12);
  v.phase=(v.phase||0)+speed*dt*2.8;
  const wave=Math.sin(v.phase),set=(j,axis,vv)=>{if(j)j.rotation[axis]+=(vv-j.rotation[axis])*f;};
  const b=v.joints,rig=v.def.rig;
  set(b[1],'x',wind?(rig==='dragon'?-.05:-.16):strike?(rig==='dragon'?.05:.17):hurt?-.09:.035*Math.sin(time*2.1));
  set(b[1],'z',moving*.045*wave);
  set(b[2],'x',wind?-.22:strike?.26:.04*Math.sin(time*2.9));
  if(rig==='human'){
   set(b[3],'x',wind?-1.0:strike?-.85:moving*.5*wave);set(b[4],'x',wind?-1.0:strike?-1.12:-moving*.5*wave);
   set(b[5],'x',dead?0:moving*.64*wave);set(b[6],'x',dead?0:-moving*.64*wave);
  }else{
   for(let i=3;i<=6;i++)set(b[i],'x',dead?0:moving*.56*wave*((i===3||i===6)?1:-1));
   set(b[7],'y',Math.sin(time*2.4+v.phase*.4)*.26);
   if(rig==='dragon'){
    const lift=wind?(e.pattern==='breath'?.49:.83):strike?.12:.27+.16*Math.sin(time*1.9);
    set(b[8],'z',-lift);set(b[9],'z',lift);set(b[8],'y',wind?.17:0);set(b[9],'y',wind?-.17:0);
   }
  }
  const scale=v.root.scale.y;
  v.root.position.y=(rig==='dragon'?(Math.min(2,e.terrainLift||0)+.30)*scale:0)+(dead?0:moving*Math.abs(wave)*Math.min(.08,v.h*.045)*scale);
  for(const m of v.materials)if(m.emissive)m.emissive.setRGB(hurt?.18:wind?.075:0,0,0);
 }
 return {CATALOG,instantiate,pose};
});
