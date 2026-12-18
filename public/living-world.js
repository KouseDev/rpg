// Visual simulation only. All solid footprints are declared in world.js.
(function(root){
'use strict';
function create(T,scene,W,RPG,getAsset,pathMaterial,PERF=globalThis.AetherionPerformance){
 const world=new T.Group();world.name='Living realms';scene.add(world);
 const villageFurniture={},chunks=new Map(),dynamic=new T.Group(),people=new T.Group(),waters=[],actors=[],templates={},assetStatus={props:false,people:false,outfits:false};
 world.add(dynamic,people);
 const white=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true}),v3=(x,y,z)=>new T.Vector3(x,y,z),mat=(c,opts={})=>new T.MeshLambertMaterial({color:new T.Color(c).convertSRGBToLinear(),...opts});
 const wood=mat(0x654631),stone=mat(0x88817a),dark=mat(0x56505a),leaf=mat(0x518047),goldLeaf=mat(0xd89e35),silverLeaf=mat(0x579d98),bark=mat(0x4b3a33),emberLeaf=mat(0x884a46),cream=mat(0xc5af87),glass=new T.MeshBasicMaterial({color:0xffd69c}),blue=new T.MeshBasicMaterial({color:0x85dff1}),flame=new T.MeshBasicMaterial({color:0xffa54e});
 const mesh=(g,geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,ry=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=ry;g.add(o);return o;};
 const boxGeo=new T.BoxGeometry(1,1,1),ballGeo=new T.IcosahedronGeometry(.5,1),cylGeo=new T.CylinderGeometry(.5,.5,1,10),coneGeo=new T.ConeGeometry(.5,1,8),torusGeo=new T.TorusGeometry(.5,.07,6,24);
 function box(g,m,x,y,z,w,h,d,ry=0){return mesh(g,boxGeo,m,x,y,z,w,h,d,ry)}
 function sphere(g,m,x,y,z,w,h,d){return mesh(g,ballGeo,m,x,y,z,w,h,d)}
 function cyl(g,m,x,y,z,w,h,d){return mesh(g,cylGeo,m,x,y,z,w,h,d)}
 function cone(g,m,x,y,z,w,h,d){return mesh(g,coneGeo,m,x,y,z,w,h,d)}
 // Consolidate prototype parts using equal material and geometry, not one draw per object.
 function normalize(group){const result=new T.Group(),pivot=new T.Group();result.add(pivot);pivot.add(group);result.updateMatrixWorld(true);const b=new T.Box3().setFromObject(group),s=b.getSize(v3(0,0,0)),c=b.getCenter(v3(0,0,0));pivot.scale.set(1/Math.max(s.x,.001),1/Math.max(s.y,.001),1/Math.max(s.z,.001));pivot.position.set(-c.x*pivot.scale.x,-b.min.y*pivot.scale.y,-c.z*pivot.scale.z);result.updateMatrixWorld(true);return result;}
 function tree(kind,floor){
  const g=new T.Group(),pine=kind==='pine',silver=kind==='silverTree',ash=kind==='emberTree',l=ash?emberLeaf:silver?silverLeaf:floor===3?goldLeaf:leaf;
  if(pine){cyl(g,bark,0,.40,0,.12,.8,.12);for(let i=0;i<5;i++)cone(g,l,0,.38+i*.124,0,1-i*.14,.42,1-i*.14);}
  else{cyl(g,bark,0,.37,0,.15,.74,.15);
   for(let i=0;i<7;i++){const a=i*2.399963,x=Math.cos(a)*.32,z=Math.sin(a)*.32,y=.51+i%3*.10,d=v3(x,y-.34,z),o=cyl(g,bark,x/2,.34+d.y/2,z/2,.065,d.length(),.065);o.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());
    if(!ash)sphere(g,l,x,y+.14,z,.50,.38,.50);else{const b=cone(g,dark,x,y+.11,z,.16,.38,.16);b.rotation.z=Math.sin(a)*.48;}
    if(silver){cone(g,blue,x,y+.30,z,.13,.36,.13);sphere(g,blue,x+.1,y+.14,z-.1,.10,.14,.10);}
   }
   if(!ash)sphere(g,l,0,.91,0,.60,.36,.60);else cone(g,flame,0,.79,0,.12,.31,.12);
  }
  return normalize(g);
 }
 function generated(kind,floor){
  const g=new T.Group(),s=floor===4?dark:stone,accent=floor===2?blue:glass;
  if(['pine','oak','silverTree','emberTree'].includes(kind))return tree(kind,floor);
  if(kind==='garden'){
   cyl(g,s,0,.19,0,1.0,.38,1.0);cyl(g,mat(0x6a5538),0,.39,0,.88,.05,.88);
   for(let j=0;j<12;j++){const a=j*2.39996,r=.20+(j%4)*.065; sphere(g,j%3?leaf:goldLeaf,Math.cos(a)*r,.56+(j%3)*.08,Math.sin(a)*r,.23,.28,.23);if(j%3===0)sphere(g,j%2?glass:blue,Math.cos(a)*r,.72,Math.sin(a)*r,.13,.12,.13);}
  }else if(kind==='beacon'){
   cyl(g,s,0,.12,0,1,.24,1);cyl(g,wood,0,.55,0,.24,.76,.24);cyl(g,s,0,.88,0,.5,.14,.5);sphere(g,floor===4?flame:accent,0,1.04,0,.33,.35,.33);cone(g,s,0,1.29,0,.62,.24,.62);
  }else if(kind==='campfire'){
   for(let i=0;i<9;i++){const a=i*6.283/9;sphere(g,s,Math.sin(a)*.40,.10,Math.cos(a)*.40,.29,.20,.29);}
   for(let i=0;i<3;i++){const o=box(g,wood,0,.14,0,.66,.15,.13,i*1.04);}
   for(let i=0;i<3;i++){const o=cone(g,i===0?glass:flame,(i-1)*.14,.36,0,.27,.55-i*.08,.32);o.rotation.z=(i-1)*.14;}
  }else if(kind==='ruin'){
   box(g,s,0,.13,0,1,.26,1);for(let j=0;j<6;j++){let y=.26+j*.105;box(g,j%2?s:stone,0,y,0,.75-j*.045,.14,.81-j*.065,j%2*.06);}
   for(let i=0;i<3;i++)box(g,s,(i-1)*.24,.80+i*.058,0,.25,.28-i*.021,.54);box(g,accent,0,.57,.43,.12,.18,.035);
  }else if(kind==='canopy'){
   // Closed tent with visible ground-level canvas (not an invisible blocker).
   box(g,cream,0,.34,0,.95,.68,.95);
   const roof=cone(g,floor===4?mat(0x82493d):floor===2?mat(0x476e89):mat(0x637a53),0,.78,0,1.37,.47,1.37);roof.rotation.y=Math.PI/4;
   for(const a of [-1,1])box(g,wood,a*.45,.36,.46,.055,.72,.055);box(g,wood,0,.30,.49,.33,.58,.025);
  }else if(kind==='rack'){
   box(g,wood,0,.38,0,1,.12,.92);
   for(const x of [-.42,.42]){box(g,wood,x,.32,0,.11,.64,.78);box(g,wood,x,.68,-.35,.08,.70,.08);}
   box(g,wood,0,.71,-.35,.93,.51,.055);
   const names=['armsword','greatsword','dagger','displayaxe','staff'];
   for(let i=0;i<5;i++){
    const source=templates[names[i]],x=(i-2)*.18;if(source){const o=source.clone(true);o.position.set(x,.74,-.30);o.rotation.x=-Math.PI/2;o.rotation.z=(i-2)*.09;o.scale.set(.13,.053,.43);g.add(o);}
    else{box(g,stone,x,.72,-.30,.045,.36,.035);box(g,wood,x,.53,-.30,.1,.04,.07);}
   }
   if(templates.displaybow){const o=templates.displaybow.clone(true);o.scale.set(.56,.045,.16);o.position.set(0,.46,.12);g.add(o);}
  }else if(kind.endsWith('outfit')){
   const source=templates[kind];
   if(source){const o=source.clone(true);o.scale.set(.74,.83,.75);o.position.y=.11;g.add(o);}
   else{box(g,floor===2?silverLeaf:cream,0,.48,0,.56,.65,.49);}
   cyl(g,wood,0,.06,0,.84,.12,.80);cyl(g,wood,0,.45,0,.12,.8,.12);if(kind==='peasantoutfit')sphere(g,wood,0,.96,0,.24,.22,.36);
  }else if(kind.startsWith('house')){
   const color={1:0x945039,2:0x466e85,3:0x95623d,4:0x66505d,5:0x46684a,6:0x51566f,7:0x53758d}[floor];
   const roofing=mat(color,{side:T.DoubleSide}),wall=mat(floor===6?0xa2a0b0:0xdbc69c),trim=wood;
   // Exact 1×1 foundation; everything is modeled within that footprint.
   box(g,s,0,.065,0,1,.13,1);box(g,wall,0,.39,0,.98,.54,.98);
   const roofGeo=new T.BufferGeometry(),verts=[-.5,.66,-.5,.5,.66,-.5,0,1,-.5,-.5,.66,.5,.5,.66,.5,0,1,.5],idx=[0,3,2,2,3,5,1,2,4,2,5,4,0,2,1,3,4,5];
   roofGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));roofGeo.setIndex(idx);roofGeo.computeVertexNormals();
   mesh(g,roofGeo,roofing);
   for(const z of [-.492,.492]){box(g,trim,0,.64,z,.99,.045,.014);box(g,trim,0,.14,z,.99,.035,.014);
    for(const x of [-.46,.46])box(g,trim,x,.38,z,.065,.51,.014);}
   box(g,trim,0,.288,.493,.25,.38,.014);box(g,dark,0,.286,.5,.19,.33,.013);
   for(const x of [-.30,.30]){box(g,trim,x,.435,.494,.18,.22,.012);box(g,glass,x,.435,.499,.13,.17,.006);box(g,trim,x,.435,.503,.022,.17,.006);box(g,trim,x,.435,.503,.13,.020,.006);}
   for(const side of [-1,1]){box(g,trim,side*.492,.64,0,.014,.045,.99);box(g,glass,side*.498,.43,-.14,.008,.16,.25);}
   // Keep normalized dimensions exact and avoid stretching imported root transforms.
  }else if(kind==='bench'){box(g,wood,0,.74,0,1,.18,1);for(const z of [-.35,.35]){box(g,wood,0,.34,z,.80,.68,.10);box(g,dark,0,.10,z,.95,.12,.17);}}else if(kind==='streetlamp'){
   cyl(g,stone,0,.07,0,.42,.14,.42);cyl(g,wood,0,.45,0,.15,.85,.15);box(g,wood,0,.87,0,.45,.12,.45);sphere(g,glass,0,.79,0,.37,.19,.37);
  }else if(kind==='well'){
   cyl(g,stone,0,.23,0,.94,.46,.94);for(const x of [-.38,.38])box(g,wood,x,.57,0,.09,.74,.10);cone(g,wood,0,.88,0,1.25,.30,1.1);
  }else{
   // Ground-footprint-shaped fallback if a supplied archive fails to load.
   if(['barrel','pot','bucket','basin','stump'].includes(kind)){cyl(g,kind==='pot'?cream:wood,0,.5,0,1,1,1);for(const y of [.2,.8])cyl(g,dark,0,y,0,1.015,.06,1.015);}
   else{box(g,kind==='hay'?goldLeaf:wood,0,.5,0,1,1,1);box(g,dark,0,.82,0,1.015,.09,1.015);}
  }
  return normalize(g);
 }
 const moreAuthored=new Set(['pine','oak','silverTree','emberTree','garden','campfire','canopy','ruin','beacon','rack','peasantoutfit','rangeroutfit']);
 let cols=[],parts=0;
 const instanceMatrix=new T.Matrix4(),placeMatrix=new T.Matrix4(),quat=new T.Quaternion(),scale=new T.Vector3(),pos=new T.Vector3(),yawAxis=v3(0,1,0);
 function chunkFor(floor,x,z){
  const a=Math.floor(x/42),b=Math.floor(z/42),key=floor+'|'+a+'|'+b;
  if(!chunks.has(key)){const group=new T.Group();PERF?.pruneHidden(group);group.visible=false;world.add(group);chunks.set(key,{floor,x:(a+.5)*42,z:(b+.5)*42,group,buckets:new Map(),bounds:[],box:new T.Box3()});}
  return chunks.get(key);
 }
 const isHouse=p=>p.kind.startsWith('house');
 const supports=new WeakMap();
 function support(p){if(!supports.has(p)){const y=W.H(p.x,p.z);supports.set(p,isHouse(p)?W.buildingBase(p.x,p.z,p.baseW||p.w,p.baseD||p.d,p.turn):{top:y,height:0,bottom:y});}return supports.get(p);}
 function rebuild(){
  for(const c of chunks.values()){c.group.traverse(o=>{if(o.isInstancedMesh&&o.dispose)o.dispose()});world.remove(c.group);}chunks.clear();cols=[];parts=0;
  const cache=new Map();
  for(const p of W.livingProps){
   const c=chunkFor(p.floor,p.x,p.z),key=p.kind+'|'+p.floor;
   if(!c.buckets.has(key))c.buckets.set(key,[]);
   c.buckets.get(key).push(p);
  }
  for(const c of chunks.values())for(const [key,placements] of c.buckets){
   const first=placements[0];let source=cache.get(key);
   if(!source){source=isHouse(first)?generated(first.kind,first.floor):villageFurniture[first.kind]||(!moreAuthored.has(first.kind)&&templates[first.kind]?normalize(templates[first.kind].clone(true)):generated(first.kind,first.floor));source.updateMatrixWorld(true);cache.set(key,source);}
   if(isHouse(first)){
    const foundation=new T.InstancedMesh(boxGeo,stone,placements.length);foundation.castShadow=foundation.receiveShadow=true;foundation.frustumCulled=false;
    for(let i=0;i<placements.length;i++){const p=placements[i],base=support(p);foundation.setMatrixAt(i,placeMatrix.compose(pos.set(p.x,(base.top+base.bottom)/2,p.z),quat.setFromAxisAngle(yawAxis,p.turn),scale.set((p.baseW||p.w),base.height+.08,(p.baseD||p.d))));}
    foundation.instanceMatrix.needsUpdate=true;c.group.add(foundation);if(PERF){const bounds=PERF.instanceBounds(T,foundation);c.bounds.push({mesh:foundation,bounds});c.box.union(bounds);PERF.pruneHidden(foundation);}
   }
   // Combine duplicate prototype meshes that share one geometry/material, e.g. tree foliage.
   const groups=new Map(),inverse=source.matrixWorld.clone().invert();
   source.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const k=o.geometry.uuid+'|'+(Array.isArray(o.material)?o.material.map(m=>m.uuid).join(','):o.material.uuid);
    if(!groups.has(k))groups.set(k,{geometry:o.geometry,material:o.material,transforms:[]});
    groups.get(k).transforms.push(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));});
   for(const part of groups.values()){
    const b=new T.InstancedMesh(part.geometry,part.material,placements.length*part.transforms.length);b.frustumCulled=false;b.receiveShadow=true;b.castShadow=first.kind.startsWith('house')||['pine','oak','silverTree','emberTree','ruin','canopy','well'].includes(first.kind);let i=0;
    for(const p of placements){placeMatrix.compose(pos.set(p.x,support(p).top-.04,p.z),quat.setFromAxisAngle(yawAxis,p.turn),scale.set(p.w,p.h,p.d));for(const m of part.transforms)b.setMatrixAt(i++,instanceMatrix.multiplyMatrices(placeMatrix,m));}
    b.instanceMatrix.needsUpdate=true;c.group.add(b);if(PERF){const bounds=PERF.instanceBounds(T,b);c.bounds.push({mesh:b,bounds});c.box.union(bounds);PERF.pruneHidden(b);}parts++;
   }
  }
 }
 // Ultra-low fallback scenery is still present at every solid footprint,
 // but uses small, vertex-colored batches instead of hundreds of GLTF draws.
 const cheapFloors=new Map(),cheapBall=new T.IcosahedronGeometry(.5,0);
 function cheapPrototype(kind,floor){
  const g=new T.Group(),color=floor===3?goldLeaf:floor===2?silverLeaf:floor===4?emberLeaf:leaf;
  if(['pine','oak','silverTree','emberTree'].includes(kind)){
   cyl(g,bark,0,.34,0,.12,.68,.12);
   if(kind==='pine'){for(let i=0;i<3;i++)cone(g,color,0,.43+i*.18,0,.98-i*.26,.51,.98-i*.26);}
   else if(kind==='emberTree'){for(let i=0;i<3;i++){const a=i*2.094,o=cone(g,dark,Math.sin(a)*.22,.64,Math.cos(a)*.22,.10,.62,.10);o.rotation.z=(i-1)*.34;}}
   else{for(let i=0;i<3;i++){const a=i*2.094;mesh(g,cheapBall,color,Math.sin(a)*.21,.73,Math.cos(a)*.21,.64,.62,.64);}if(kind==='silverTree')cone(g,blue,0,.95,0,.14,.26,.14);}
  }else if(kind==='bench'){box(g,wood,0,.75,0,1,.21,1);for(const z of [-.35,.35])box(g,wood,0,.32,z,.84,.64,.10);}
  else if(kind==='fence'){for(const z of [-.43,.43])box(g,wood,0,.5,z,.8,1,.10);for(const h of [.35,.75])box(g,wood,0,h,0,.65,.13,1);}
  else if(kind==='woodpile'){for(let i=0;i<3;i++){const s=cyl(g,wood,(i-1)*.29,.25,0,.27,1,.27);s.rotation.x=Math.PI/2;}const a=cyl(g,wood,0,.63,0,.27,.94,.27);a.rotation.x=Math.PI/2;}
  else if(kind==='cartbarrels'){box(g,wood,0,.30,0,1,.45,.98);for(const x of [-.47,.47])for(const z of [-.27,.27]){const c=cyl(g,dark,x,.22,z,.43,.12,.43);c.rotation.z=Math.PI/2;}for(const z of [-.25,.25])cyl(g,wood,0,.73,z,.77,.72,.42);}
  else if(kind==='trough'){box(g,wood,0,.28,0,.98,.55,.98);box(g,blue,0,.57,0,.86,.025,.8);}
  else if(kind==='rack'){box(g,wood,0,.35,0,1,.12,.9);for(const x of [-.43,.43])box(g,wood,x,.55,-.33,.10,1,.10);box(g,wood,0,.8,-.33,.9,.14,.12);for(let i=0;i<4;i++)box(g,stone,(i-1.5)*.19,.61,-.19,.04,.67,.04);}
  else if(kind.endsWith('outfit')){cyl(g,wood,0,.12,0,.8,.24,.8);box(g,color,0,.60,0,.75,.68,.58);sphere(g,cream,0,.97,0,.30,.28,.30);}
  else if(kind==='garden'){cyl(g,stone,0,.21,0,1,.42,1);mesh(g,cheapBall,leaf,0,.61,0,.90,.73,.90);}
  else return generated(kind,floor);
  return normalize(g);
 }
 function cheapFloor(floor){
  if(cheapFloors.has(floor))return cheapFloors.get(floor);
  const root=new T.Group(),cache=new Map();
  for(const p of W.livingProps){if(p.floor!==floor)continue;
   if(!cache.has(p.kind))cache.set(p.kind,cheapPrototype(p.kind,floor));
   const base=support(p),o=cache.get(p.kind).clone(true);o.position.set(p.x,base.top-.04,p.z);
   if(isHouse(p))box(root,stone,p.x,(base.top+base.bottom)/2,p.z,(p.baseW||p.w),base.height+.08,(p.baseD||p.d),p.turn);o.rotation.y=p.turn;o.scale.set(p.w,p.h,p.d);root.add(o);
  }
  const batch=PERF.bakeStatic(T,root,28);batch.name='Lightweight scenery '+floor;world.add(batch);cheapFloors.set(floor,batch);return batch;
 }
 // Optional detailed decorations and resident rigs load only after a higher preset is requested.
 let detailedRequested=false,rebuildQueued=false;const boatRequests=[];
 function enqueue(){if(!rebuildQueued){rebuildQueued=true;setTimeout(()=>{rebuildQueued=false;rebuild();},0)}}
 function ensureDetailed(){
  if(detailedRequested)return;detailedRequested=true;rebuild();
  getAsset('village-furniture').then(g=>{if(!g)return;for(const o of g.children){if(['bench','crate','barrel','bucket'].includes(o.name)){const clone=o.clone(true);if(o.name==='bench')clone.rotation.y+=Math.PI/2;villageFurniture[o.name]=normalize(clone);}}assetStatus.villageFurniture=Object.keys(villageFurniture).length;enqueue()});
  getAsset('living-props').then(g=>{if(!g)return;for(const o of g.children)templates[o.name]=o;assetStatus.props=true;for(const add of boatRequests)add(g);enqueue()});
  getAsset('living-outfits').then(g=>{if(!g)return;for(const o of g.children)templates[o.name]=o;assetStatus.outfits=true;enqueue()});
  getAsset('living-people').then(g=>{if(g)addResidents(g)});
 }
 // Terrain pools: animated water/embers with a natural rock border.
 const walkways=[];
 if(pathMaterial){
  for(const f of [W.F2,W.F4,W.F5,W.F6,W.F7]){
   const g=new T.Group(),color=f.id===2?0x8ba4a8:0x827479,m=pathMaterial.clone();m.color.setHex(color).convertSRGBToLinear();g.visible=false;scene.add(g);walkways.push({g,floor:f.id});
   const [x,z]=f.landing,geo=new T.BufferGeometry(),verts=[],tex=[],idx=[],rings=10,segments=64;
   for(let j=0;j<=rings;j++)for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2,r=j/rings*5.3,xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;verts.push(xx,W.H(xx,zz)+.105,zz);tex.push((xx-x)/3,(zz-z)/3);if(j&&i){const k=j*(segments+1)+i;idx.push(k,k-1,k-segments-1,k-1,k-segments-2,k-segments-1);}}
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.setIndex(idx);geo.computeVertexNormals();const disk=new T.Mesh(geo,m);disk.receiveShadow=true;g.add(disk);
   for(const dest of [f.portal,...Object.values(RPG.NPCS).filter(n=>W.floor(n.x,n.z)===f.id).map(n=>[n.x,n.z])]){
    if(!W.clearSegment(x,z,...dest,.40))continue;const dx=dest[0]-x,dz=dest[1]-z,len=Math.hypot(dx,dz),count=Math.max(2,Math.ceil(len*2)),pos=[],uv=[],ix=[];
    for(let i=0;i<=count;i++){const t=i/count,px=x+dx*t,pz=z+dz*t;for(const side of [-1,1]){const a=px+dz/len*1.2*side,b=pz-dx/len*1.2*side;pos.push(a,W.H(a,b)+.115,b);uv.push((side+1)*.4,t*len/3);}if(i){const k=i*2;ix.push(k-2,k-1,k,k,k-1,k+1);}}
    const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(pos,3));a.setAttribute('uv',new T.Float32BufferAttribute(uv,2));a.setIndex(ix);a.computeVertexNormals();const lane=new T.Mesh(a,m);lane.receiveShadow=true;g.add(lane);
   }
  }
 }
 const waterUniforms=[];
 function pool(p){
  const g=new T.Group();PERF?.pruneHidden(g);g.position.set(p.x,p.y,p.z);scene.add(g);
  const uniforms=T.UniformsUtils.merge([T.UniformsLib.fog,{t:{value:0},lava:{value:p.lava?1:0},tint:{value:new T.Color(p.lava?0xec4b15:p.floor===2?0x54b9c6:0x3b9aab).convertSRGBToLinear()}}]);
  const waterMaterial=new T.ShaderMaterial({uniforms,fog:true,side:T.DoubleSide,
   vertexShader:'varying vec2 vUv; uniform float t; #include <fog_pars_vertex>\nvoid main(){vUv=uv;vec3 q=position;q.z+=.018*sin(q.x*3.+q.y*2.+t*2.);vec4 mvPosition=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
   fragmentShader:'varying vec2 vUv; uniform float t;uniform float lava;uniform vec3 tint;\n#include <fog_pars_fragment>\nvoid main(){vec2 a=(vUv-.5)*2.;float r=length(a);float w=sin(a.x*28.+a.y*19.+sin(a.y*17.+t*.8)*2.-t*1.65)*.5+.5;float w2=sin(a.x*12.-a.y*26.+t*1.2)*.5+.5;float foam=smoothstep(.82,.96,r)*(.5+.5*w2);vec3 c=tint*(.88+.18*w)+vec3(.055,.075,.086)*pow(w*w2,6.);c=mix(c,vec3(.56,.78,.78),foam*.70*(1.-lava));c=mix(c,mix(vec3(.18,.025,.018),vec3(1.,.36,.045),smoothstep(.42,.77,w*w2))*1.2,lava);gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n#include <encodings_fragment>\n}'.replace('; #include',';\n#include')});
  // Shader chunks must begin on their own line.
  waterMaterial.vertexShader=waterMaterial.vertexShader.replace('; #include',';\n#include');
  const surface=new T.Mesh(new T.CircleGeometry(p.r,64),waterMaterial);const simpleWater=new T.MeshBasicMaterial({color:p.lava?0xac4d25:p.floor===2?0x4a929e:0x397b99});surface.rotation.x=-Math.PI/2;g.add(surface);waterUniforms.push(uniforms);
  const rocks=new T.InstancedMesh(ballGeo,p.lava?dark:stone,34);rocks.receiveShadow=true;rocks.frustumCulled=false;const rand=W.rng(Math.floor(p.x*17+p.z));
  for(let i=0;i<34;i++){const a=i/34*Math.PI*2,rr=p.r+.05+rand()*.18,x=Math.sin(a)*rr,z=Math.cos(a)*rr,s=.70+rand()*.46,y=W.H(p.x+x,p.z+z);
   rocks.setMatrixAt(i,placeMatrix.compose(pos.set(x,y-p.y-.08,z),quat.setFromAxisAngle(yawAxis,a),scale.set(s,.48+rand()*.31,s*.85)));}
  g.add(rocks);
  if(!p.lava){const angle=rand()*6.28;for(let i=0;i<12;i++){const a=i*2.39996,rr=p.r*(.80+rand()*.08),x=Math.cos(a)*rr,z=Math.sin(a)*rr;const reed=cyl(g,leaf,x,.17,z,.08,.34,.08);reed.rotation.z=(i%3-1)*.19;const top=sphere(g,goldLeaf,x,.34,z,.12,.10,.12);if(i%3===0)sphere(g,p.floor===2?silverLeaf:leaf,x*.88,.035,z*.88,.46,.045,.37);}
   boatRequests.push(asset=>{const source=asset?.getObjectByName('boat');if(!source)return;const boat=source.clone(true);boat.scale.set(1.2,.58,2.25);boat.position.set(Math.cos(angle)*p.r*.63,-.10,Math.sin(angle)*p.r*.63);boat.rotation.y=angle+Math.PI/2;g.add(boat);});
  }
  waters.push({p,g,surface,waterMaterial,simpleWater});
 }
 W.livingPools.forEach(pool);
 // Ambient villagers have fixed places near buildings and shelters. Never grant
 // rewards or replace the real quest NPCs. Rig cloned with independent bones.
 function cloneRig(source){
  const g=source.clone(true),a=[],b=[],m=new Map();source.traverse(o=>a.push(o));g.traverse(o=>b.push(o));a.forEach((o,i)=>m.set(o,b[i]));
  for(const o of a){if(o.isSkinnedMesh){const c=m.get(o);c.bind(o.skeleton.clone(),o.bindMatrix);c.skeleton.bones=o.skeleton.bones.map(x=>m.get(x)||x);c.skeleton.boneInverses=o.skeleton.boneInverses.map(x=>x.clone());c.frustumCulled=false;c.castShadow=false;}}
  return g;
 }
 function addResidents(g){
  const models=g.children.filter(o=>o.name.startsWith('villager'));if(!models.length)return;
  for(const f of Object.values(W.FLOORS)){
   const rnd=W.rng(7119+f.id),count={1:12,2:5,3:10,4:4}[f.id];let n=0;
   const anchors=[...Object.values(RPG.CITY.stations).filter(d=>d.floor===f.id),...(f.id===1?RPG.CITY.houses:f.id===3?W.upperHouses:W.refugeShelters.filter(h=>h.floor===f.id))];
   for(let i=0;i<500&&n<count;i++){
    const anchor=anchors[i%anchors.length],angle=rnd()*Math.PI*2,r=2.8+rnd()*4;
    const x=anchor.x+Math.sin(angle)*r,z=anchor.z+Math.cos(angle)*r;
    const isClear=(x,z)=>W.safe(x,z)&&W.free(x,z,.43)&&Object.values(RPG.NPCS).every(v=>Math.hypot(v.x-x,v.z-z)>2.4)&&Math.hypot(x-f.landing[0],z-f.landing[1])>3&&W.PORTALS.every(p=>Math.hypot(x-p.point[0],z-p.point[1])>3);
    if(!isClear(x,z)||actors.some(a=>Math.hypot(a.x-x,a.z-z)<2.4))continue;
    const facing=Math.atan2(anchor.x-x,anchor.z-z);
    const source=models[(n+(f.id-1)*2)%models.length],o=cloneRig(source),wrapper=new T.Group();wrapper.add(o);PERF?.pruneHidden(wrapper);people.add(wrapper);wrapper.position.set(x,W.walkHeight(x,z),z);wrapper.visible=false;wrapper.updateMatrixWorld(true);
    const bones={},feet={};o.traverse(b=>{if(b.isBone){const name=b.name.toLowerCase();if(name.endsWith('_foot_l'))feet.foot=b;if(name.endsWith('_ball_l')||name.endsWith('_toe_l'))feet.toe=b;}});
    const front=feet.foot&&feet.toe?feet.toe.getWorldPosition(v3(0,0,0)).sub(feet.foot.getWorldPosition(v3(0,0,0))):v3(0,0,1),forwardOffset=Math.atan2(front.x,front.z);
    // Use the dominant anatomical axis (not the toe's slight outward splay).
    const frontYaw=Math.round(forwardOffset/(Math.PI/2))*(Math.PI/2);
    o.traverse(b=>{if(b.isBone){const name=b.name.toLowerCase();for(const part of ['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','thigh_l','thigh_r','calf_l','calf_r','head','spine_03'])if(name.endsWith('_'+part)){
      const inv=b.getWorldQuaternion(new T.Quaternion()).invert();bones[part]={b,base:b.quaternion.clone(),ax:v3(Math.cos(frontYaw),0,-Math.sin(frontYaw)).applyQuaternion(inv),az:v3(-Math.sin(frontYaw),0,-Math.cos(frontYaw)).applyQuaternion(inv),ay:v3(0,1,0).applyQuaternion(inv)};
    }}});
    actors.push({g:wrapper,model:o,bones,frontYaw,floor:f.id,x,z,facing,phase:rnd()*19});n++;
   }
  }
  assetStatus.people=true;
 }
 const tmpQ=new T.Quaternion(),tmpQ2=new T.Quaternion();
 function pose(a,t,walking,travelled=0){
  const wave=walking?Math.sin(travelled*2*Math.PI/.95):0;
  for(const [key,part] of Object.entries(a.bones)){const side=key.endsWith('_l')?1:-1;part.b.quaternion.copy(part.base);
   if(key.startsWith('upperarm')){part.b.quaternion.multiply(tmpQ.setFromAxisAngle(part.ax,-wave*side*.28));part.b.quaternion.multiply(tmpQ2.setFromAxisAngle(part.az,side*1.30));}
   else if(key.startsWith('lowerarm'))part.b.quaternion.multiply(tmpQ.setFromAxisAngle(part.ax,-.13-Math.max(0,wave*side)*.19));
   else if(key.startsWith('thigh'))part.b.quaternion.multiply(tmpQ.setFromAxisAngle(part.ax,wave*side*.32));
   else if(key.startsWith('calf'))part.b.quaternion.multiply(tmpQ.setFromAxisAngle(part.ax,Math.max(0,-wave*side)*.36));
   else if(key==='head')part.b.quaternion.multiply(tmpQ.setFromAxisAngle(part.ay,Math.sin(t*.85+a.phase)*.13));
   else if(key==='spine_03')part.b.quaternion.multiply(tmpQ.setFromAxisAngle(part.az,Math.sin(t*1.5)*.018));
  }
 }
 // Player-centred detail: dense, locally generated clumps rather than thousands
 // of extra scene nodes. Rebuild only when entering a new 8m grid cell.
 function coloredGeo(parts){
  const positions=[],normals=[],colors=[];
  for(const {geo,matrix,color} of parts){
   const a=geo.index?geo.toNonIndexed():geo.clone();a.applyMatrix4(matrix);
   positions.push(...a.attributes.position.array);normals.push(...a.attributes.normal.array);
   for(let i=0;i<a.attributes.position.count;i++)colors.push(color.r,color.g,color.b);a.dispose();
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g;
 }
 function part(geo,x,y,z,w,h,d,ry,c){return {geo,matrix:new T.Matrix4().compose(v3(x,y,z),new T.Quaternion().setFromAxisAngle(yawAxis,ry),v3(w,h,d)),color:new T.Color(c).convertSRGBToLinear()}}
 // Narrow triangular ribbon blades, broad clusters and flowers; actual polygons
 // are small, not giant walk-through bushes.
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute([-.038,0,0,.038,0,0,.025,.48,.09,-.038,0,0,.025,.48,.09,-.078,.25,.04],3));blade.computeVertexNormals();
 const tuft=coloredGeo(Array.from({length:6},(_,i)=>part(blade,Math.sin(i*2.4)*.105,0,Math.cos(i*2.4)*.105,1,.62+(i%3)*.17,1,i*2.4,0xffffff)));
 const flower=coloredGeo([part(cylGeo,0,.23,0,.025,.46,.025,0,0x5c873c),...Array.from({length:5},(_,i)=>part(ballGeo,Math.cos(i*1.257)*.075,.46,Math.sin(i*1.257)*.075,.13,.07,.13,0,0xffffff)),part(ballGeo,0,.50,0,.075,.065,.075,0,0xf9d56a)]);
 const bush=coloredGeo(Array.from({length:5},(_,i)=>part(ballGeo,Math.sin(i*2.4)*.21,.17+(i%2)*.13,Math.cos(i*2.4)*.21,.45,.36,.45,0,0xffffff)));
 const fungi=coloredGeo([part(cylGeo,0,.16,0,.078,.32,.078,0,0xe6d8bc),part(ballGeo,0,.35,0,.34,.17,.34,0,0xffffff),part(cylGeo,.16,.10,.14,.06,.20,.06,0,0xd7cbb1),part(ballGeo,.16,.21,.14,.24,.13,.24,0,0xffffff)]);
 const groundCrystal=coloredGeo([part(coneGeo,-.09,.22,0,.12,.43,.12,.4,0xffffff),part(coneGeo,.10,.15,.1,.12,.31,.12,1.2,0xffffff),part(coneGeo,.03,.34,-.06,.14,.68,.14,.9,0xffffff)]);
 const leafMat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}),flowerMat=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true}),local={};
 for(const [k,geo,n,m] of [['grass',tuft,6800,leafMat],['flower',flower,950,flowerMat],['bush',bush,420,flowerMat],['fungi',fungi,550,flowerMat],['crystal',groundCrystal,900,flowerMat]]){
  const o=new T.InstancedMesh(geo,m,n);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);o.count=0;o.frustumCulled=false;o.receiveShadow=true;o.castShadow=false;dynamic.add(o);local[k]={o,n,k:0};
 }
 const wind={value:0};leafMat.onBeforeCompile=shader=>{shader.uniforms.wind=wind;shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x += position.y*position.y*.18*sin(wind*1.6+instanceMatrix[3].x*.42+instanceMatrix[3].z*.25);');};
 let lastKey='';
 const colors={1:{grass:[0x73a055,0x5d8d3c,0x9bb45e],flower:[0xffefad,0xe2a2d4,0xf5d95c,0xf6f6d8],bush:[0x5d8446,0x8ea64c],fungi:[0xba7850,0xe0ceaf],crystal:[0x989d86]},2:{grass:[0x70c1a2,0x459c99,0x8aa9be],flower:[0xa8f1df,0xc4a8ff,0x80d9ff],bush:[0x527e82,0x69b6b0],fungi:[0x80dad3,0xc8aeff],crystal:[0x60b9cd,0xa5a3ed,0x91e3dd]},3:{grass:[0xbca15c,0xab8f49,0xd9b86b],flower:[0xe5a34b,0xfbd687,0xe98c5c],bush:[0xb28549,0xc29d53],fungi:[0xd5b074,0xbb7555],crystal:[0xc6a671]},4:{grass:[0x92694e,0x66505a,0x8f7772],flower:[0xea9156,0xdc6e4d],bush:[0x75484e,0x624855],fungi:[0xa7614c,0x96615d],crystal:[0xee8351,0xb14d47,0x705a76]},5:{grass:[0x4c8d4e,0x80ae55,0x9dc76b],flower:[0xead391,0xf1c4f4,0x80dcc3],bush:[0x3f7a4a,0x6c9d4c],fungi:[0xbb9ad1,0x91b4bb],crystal:[0x89d6b3]},6:{grass:[0x7b8b9d,0x8394ac],flower:[0xd2d8ed],bush:[0x657792,0x7a8493],fungi:[0x8c9ab4],crystal:[0x8eacd8,0x7288c6,0xd6d5fa]},7:{grass:[0x9dbac9,0xb5cdda],flower:[0xd5f0fa],bush:[0x81a4bb,0xa9c6d4],fungi:[0xb7dbe9],crystal:[0x89d7ed,0xb9e6fa,0xc2c9ff]}};
 const hash=(x,z)=>{const a=Math.sin(x*127.1+z*311.7)*43758.5453;return a-Math.floor(a);};
 function populateDetail(P,floor,q){
  const gx=Math.floor(P.x/8),gz=Math.floor(P.z/8),key=floor+'|'+gx+'|'+gz+'|'+q;if(key===lastKey)return;lastKey=key;
  const radius=q==='potato'?0:q==='low'?18:q==='high'?43:31,spacing=q==='low'?1.42:q==='high'?.77:.96,pal=colors[floor]||colors[1],c=new T.Color();
  for(const a of Object.values(local))a.k=0;
  if(!radius){for(const a of Object.values(local)){a.o.count=0;a.o.visible=false;}return;}for(const a of Object.values(local))a.o.visible=true;
  const a0=Math.floor((gx*8-radius)/spacing),a1=Math.ceil((gx*8+radius+8)/spacing),b0=Math.floor((gz*8-radius)/spacing),b1=Math.ceil((gz*8+radius+8)/spacing);
  function add(kind,x,z,s,ry,v){const a=local[kind];if(a.k>=a.n)return;const list=pal[kind],y=W.H(x,z);a.o.setMatrixAt(a.k,placeMatrix.compose(pos.set(x,y-.025,z),quat.setFromAxisAngle(yawAxis,ry),scale.set(s,s,s)));a.o.setColorAt(a.k++,c.setHex(list[Math.floor(v*list.length)%list.length]).convertSRGBToLinear());}
  for(let i=a0;i<=a1;i++)for(let j=b0;j<=b1;j++){
   const h=hash(i+floor*751,j),h2=hash(i+53,j-41),x=(i+h*.78)*spacing,z=(j+h2*.78)*spacing,d=Math.hypot(x-P.x,z-P.z);
   if(d>radius||W.floor(x,z)!==floor||W.landscapeRoad(x,z,floor)<2.6||!W.free(x,z,.17))continue;
   const urban=W.safe(x,z);
   if(urban){
    if(floor===1&&(Math.hypot(x,z+9)<7.6||RPG.CITY.halls.some(p=>Math.hypot(x-p.x,z-p.z)<Math.hypot(p.w,p.d)/2+.2)))continue;
    if(W.PORTALS.some(p=>Math.hypot(x-p.point[0],z-p.point[1])<4)||Object.values(RPG.NPCS).some(p=>Math.hypot(x-p.x,z-p.z)<1.8))continue;
    if(!W.livingProps.some(p=>p.floor===floor&&['oak','silverTree','emberTree','garden'].includes(p.kind)&&Math.hypot(x-p.x,z-p.z)<4.8))continue;
   }
   const cover=W.fbm(x*.083+floor*8,z*.083+.4),v=hash(i-123,j+27),ry=h*6.283;let s=.55+h2*.68;
   if(!urban&&cover<.30&&v<.78)continue;
   if(urban)s*=.72;
   if(floor===4||floor===6||floor===7){if(v<.34)add('crystal',x,z,s*.62,ry,h);else if(v<.55)add('grass',x,z,s*.56,ry,h);else if(v>.90)add('bush',x,z,s*.65,ry,h);continue;}
   if(v<.82)add('grass',x,z,s,ry,h);
   if(v>.84&&cover>.39)add(floor===2?'fungi':'flower',x,z,s*.85,ry,h2);
   if(v>.957&&cover>.47)add('bush',x,z,s*.85,ry,h);
   if(floor===2&&v<.11)add('crystal',x,z,s*.7,ry,h);
  }
  for(const a of Object.values(local)){a.o.count=a.k;a.o.instanceMatrix.needsUpdate=true;if(a.o.instanceColor)a.o.instanceColor.needsUpdate=true;}
 }
 // Small atmospheric accents on existing sites: signs on the ground plan and
 // sparks from fires, not a flood of emissive objects or unnecessary lights.
 const flock=new T.Group();scene.add(flock);const birds=[];
 const wingGeo=new T.BufferGeometry();wingGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.65,.015,-.11,.39,.025,.25,0,0,0,.39,.025,.25,.10,0,.34],3));wingGeo.computeVertexNormals();
 const wingMat=new T.MeshBasicMaterial({color:0x333a42,side:T.DoubleSide});
 for(let i=0;i<9;i++){const b=new T.Group(),l=new T.Mesh(wingGeo,wingMat),r=new T.Mesh(wingGeo,wingMat);r.scale.x=-1;b.add(l,r);flock.add(b);birds.push({b,l,r});}
 let started=false;
 function update(P,floor,time,quality,frustum){
  const q=quality||'balanced',budget=PERF?.profile(q),range=q==='potato'?40:q==='low'?55:q==='high'?135:88;wind.value=time;
  if(q==='potato'&&PERF)cheapFloor(floor);else ensureDetailed();
  for(const [f,g] of cheapFloors){g.visible=q==='potato'&&f===floor;if(g.visible)for(const m of g.children)if(m.userData.perfBaked)m.visible=Math.hypot(m.userData.cx-P.x,m.userData.cz-P.z)<75;}

  for(const c of chunks.values()){
   c.group.visible=q!=='potato'&&c.floor===floor&&Math.abs(c.x-P.x)<range+21&&Math.abs(c.z-P.z)<range+21&&(!frustum||budget?.shadows||frustum.intersectsBox(c.box));
   if(c.group.visible)for(const b of c.bounds)b.mesh.visible=!frustum||budget?.shadows||frustum.intersectsBox(b.bounds);
  }
  for(const a of waters){a.g.visible=a.p.floor===floor&&Math.hypot(a.p.x-P.x,a.p.z-P.z)<range+12;if(a.g.visible)a.surface.material=q==='potato'?a.simpleWater:a.waterMaterial;}
  for(const u of waterUniforms)u.t.value=time;
  for(const a of walkways)a.g.visible=a.floor===floor;
  flock.visible=q!=='potato'&&(floor===1||floor===3);
  if(flock.visible){const f=W.FLOORS[floor],angle=time*.055;for(let i=0;i<birds.length;i++){const {b,l,r}=birds[i],a=angle+i*.045,rad=54+i%3*2.5,x=f.x+Math.cos(a)*rad,z=18+Math.sin(a)*rad;b.position.set(x,17+Math.sin(i*2.4)*1.7,z);b.rotation.y=-a;const flap=Math.sin(time*5.7+i*.45)*.52;l.rotation.z=flap;r.rotation.z=-flap;}}
  populateDetail(P,floor,q);
  const peopleRange=budget?.peopleRange??(q==='low'?18:q==='high'?52:40);
  for(const a of actors){if(a.floor!==floor){a.g.visible=false;continue;}const d=Math.hypot(a.x-P.x,a.z-P.z);a.g.visible=d<peopleRange;if(!a.g.visible)continue;
   a.g.rotation.y=a.facing-a.frontYaw;pose(a,time+a.phase,false,0);
  }
  started=true;
 }
 return {update,world,assetStatus,actors,local,waters,chunks,get cheapFloors(){return cheapFloors;},get detailedRequested(){return detailedRequested;},get batches(){return parts},get started(){return started}};
}
root.AetherionLiving={create};
})(globalThis);
