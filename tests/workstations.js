'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),T=require('three'),WEAP=require('../public/weapons'),RPG=require('../public/rpg'),W=RPG.WORLD,{browserAsset}=require('../web-assets');
const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8'),piece=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,near=(a,b,e=.005)=>assert.ok(a.distanceTo(b)<e,'distance '+a.distanceTo(b));
function avatarContext(){
 const ctx={T,WEAP,RPG,W,scene:new T.Scene(),tex:()=>new T.Texture(),lm:(c,props={})=>new T.MeshLambertMaterial({color:c,...props}),clamp,lerp,clearGait:()=>{},weaponTemplates:{},twinTemplates:{},refreshAvatarVisual:()=>{},sstep:(a,b,x)=>clamp((x-a)/(b-a),0,1),document:{}};
 vm.createContext(ctx);vm.runInContext(piece('const clothTex=','let adventurerTemplate=')+piece('function prepareAdventurer(','function styleAdventurer(')+piece('function hasAvatarAncestor(','const outfitTemplates=')+piece('function weaponLook(','// Outros objetos')+piece('function weaponPose(','function combatPose(')+piece('function stationWorkPose(','function npcUpdate(')+'\nthis.model=model;this.pose=weaponPose;this.look=weaponLook;this.work=stationWorkPose;this.prepare=prepareAdventurer;this.show=baseMeshVisibility;this.bind=nativeBind;this.pos=nativePos;',ctx);
 return ctx;
}
test('postos: todos os NPCs têm endereço seguro, acessível e sincronizado com missões',()=>{
 const C=RPG.CITY;assert.equal(Object.keys(C.stations).length,Object.keys(RPG.NPCS).length);
 for(const [id,s] of Object.entries(C.stations)){
  const n=RPG.NPCS[id];assert.equal(n.x,s.x);assert.equal(n.z,s.z);assert.equal(n.station,s.label);
  assert.equal(W.floor(s.x,s.z),s.floor);assert.ok(W.safe(s.x,s.z));assert.ok(W.free(s.x,s.z,.6),id);assert.ok(RPG.npcNear(id,s.x,s.z));
  for(const f of C.stationSolids(s))assert.ok(!W.free(f.x,f.z),id+' furniture');
  // At least one free player interaction spot beside each workstation.
  assert.ok(Array.from({length:16},(_,i)=>[s.x+Math.sin(i*Math.PI/8)*1.9,s.z+Math.cos(i*Math.PI/8)*1.9]).some(([x,z])=>W.free(x,z)&&RPG.npcNear(id,x,z)),id);
 }
 for(const [id,route] of Object.entries({captain:[[-8,-2],[-8,-17],[0,-24.8],[0,-29.5],[-3.5,-30.08]],scout:[[8,-2],[8,-17],[0,-24.8],[0,-29.5],[3.5,-30.08]],smith:[[11,5],[15,5],[19,5],[19.55,2.5]],merchant:[[-10,0],[-16,-3],[-21,-8],[-25,-9],[-25,-14],[-23,-16],[-23,-21],[-23,-22.93]]})){
  let p=[0,0];for(const q of route){assert.ok(W.walkSegment(...p,...q),id+' '+q);p=q;}assert.ok(RPG.npcNear(id,...p));
 }
 assert.equal(RPG.npcNear('smith',19.55,.5),false,'outside forge through exterior wall');
});
test('martelo nos quatro reinos: contato com a bigorna, sem movimento de raiz e sem deslocamento dos pés',()=>{
 const c=avatarContext(),g=c.model;
 for(const s of Object.values(RPG.CITY.stations).filter(s=>s.kind==='forge')){
  g.position.set(s.x,W.walkHeight(s.x,s.z),s.z);g.rotation.y=s.turn;const start=g.position.clone(),n={hero:g,station:s,index:0,talkBlend:0};
  for(let i=0;i<100;i++){
   c.work(n,1/60,i/60,false);near(start,g.position,1e-8);assert.equal(g.getObjectByName('motion_hips').position.y,.92);
   for(const j of ['tL','tR','kL','kR','fL','fR'])assert.ok(g.getObjectByName('motion_'+j).quaternion.angleTo(new T.Quaternion())<1e-6);
  }
  c.work(n,1/60,1.26*.45,false);const holder=g.getObjectByName('avatarWeapon');near(holder.localToWorld(new T.Vector3(0,.53,0)),g.localToWorld(new T.Vector3(-.12,.98,.91)),.014);
  for(let i=0;i<60;i++)c.work(n,1/60,i/60,true,.5);near(g.position,start,1e-8);assert.ok(n.talkBlend>.99);
 }
});
test('todas as armas: cabo e mão juntos; lâminas para frente, escudo vertical, montante em duas mãos',()=>{
 const c=avatarContext(),g=c.model,axis=socket=>new T.Vector3(0,1,0).applyQuaternion(socket.getWorldQuaternion(new T.Quaternion()));
 for(const id of Object.keys(RPG.ITEMS).filter(k=>RPG.ITEMS[k].slot==='weapon')){
  const a=g.getObjectByName('avatarWeapon'),b=g.getObjectByName('avatarOffhand'),style=RPG.styleOf(id);c.look(g,id);
  for(const yaw of [0,.85,-2.5]){g.rotation.y=yaw;for(const anim of ['idle','walk','run','guard','attack0','heavy','jump','fall']){
   c.pose(g,anim,.6);const q=g.getWorldQuaternion(new T.Quaternion()),forward=new T.Vector3(0,0,1).applyQuaternion(q);
   if(['idle','walk','run'].includes(anim)&&style!=='archer'&&!RPG.magicStyle(style)){assert.ok(axis(a).dot(forward)>.45&&axis(a).y>.78,id);if(style==='dual'||style==='assassin')assert.ok(axis(b).dot(forward)>.45&&axis(b).y>.78,id);}
   if(style==='great'){near(b.getWorldPosition(new T.Vector3()),a.localToWorld(new T.Vector3(0,-.155,0)),.025);assert.ok(axis(a).dot(axis(b))>.999,id);}
   if(style==='archer'||RPG.ITEMS[id].shield){assert.ok(axis(b).dot(new T.Vector3(0,1,0))>.999,id);}
   assert.ok(Math.abs(a.rotation.x-WEAP.SOCKET.angle)<1e-6);assert.ok(Math.abs(b.rotation.x-WEAP.SOCKET.angle)<1e-6);WEAP.restorePose(g);
  }}
 }
});
function loadGeometryWithoutTextures(bin){
 const doc=JSON.parse(bin.toString('utf8',20,20+bin.readUInt32LE(12))),data=20+bin.readUInt32LE(12)+8;
 function attr(i){const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],Type={5126:Float32Array,5121:Uint8Array,5123:Uint16Array,5125:Uint32Array}[a.componentType],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],offset=data+(v.byteOffset||0)+(a.byteOffset||0),bytes=Type.BYTES_PER_ELEMENT,stride=(v.byteStride||n*bytes)/bytes;
  const raw=new Type(bin.buffer,bin.byteOffset+offset,(a.count-1)*stride+n),out=new Type(a.count*n);for(let j=0;j<a.count;j++)for(let k=0;k<n;k++)out[j*n+k]=raw[j*stride+k];return new T.BufferAttribute(out,n,!!a.normalized);}
 const geo=new T.BufferGeometry(),p=doc.meshes[0].primitives[0];for(const [key,name] of Object.entries({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'}))if(p.attributes[key]!==undefined)geo.setAttribute(name,attr(p.attributes[key]));geo.setIndex(attr(p.indices));
 const mesh=new T.SkinnedMesh(geo,new T.MeshBasicMaterial()),nodes=doc.nodes.map(n=>{const o=n.mesh===0?mesh:new T.Bone();o.name=n.name||'';if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);return o;});
 for(let i=0;i<nodes.length;i++)for(const child of doc.nodes[i].children||[])nodes[i].add(nodes[child]);
 const root=new T.Group();for(const i of doc.scenes[doc.scene||0].nodes)root.add(nodes[i]);root.updateMatrixWorld(true);if(doc.skins)mesh.bind(new T.Skeleton(doc.skins[0].joints.map(i=>nodes[i])));return {root,mesh};
}
test('modelo texturizado aprovado: mãos antigas recortadas, punhos nativos visíveis sem cortar a malha do corpo',async()=>{
 const c=avatarContext(),{root,mesh}=loadGeometryWithoutTextures(await browserAsset('adventurer.glb')),prepared=c.prepare(root);
 assert.ok(prepared);const orig=mesh.geometry.index.count,kept=prepared.geometry.index.count;assert.ok(kept<orig&&kept>orig*.90,`${kept} / ${orig}`);
 const g=c.model;c.show(g,false);for(const id of ['motion_hR','motion_hL']){let count=0;g.getObjectByName(id).traverse(o=>{if(o.isMesh&&o.visible)count++;});assert.ok(count>3,id);}
 // A fresh pose does not rotate the socket away from the fist.
 c.look(g,'twinDawn');c.pose(g,'idle');const r=g.getObjectByName('avatarWeapon');assert.equal(r.parent.name,'motion_hR');assert.ok(r.getObjectByName('classWeapon'));
});
test('fio das lâminas: face da malha vertical e cabo centrado, sem rodar arco, escudo nem cajado',()=>{
 const c=avatarContext(),g=c.model,right=g.getObjectByName('avatarWeapon'),off=g.getObjectByName('avatarOffhand');
 const axis=(obj,v)=>v.clone().applyQuaternion(obj.getWorldQuaternion(new T.Quaternion()));
 const verify=(socket,visual)=>{
  assert.ok(visual?.visible,'visual da lâmina');
  near(visual.getWorldPosition(new T.Vector3()),socket.getWorldPosition(new T.Vector3()),1e-6);
  assert.ok(Math.abs(axis(visual,new T.Vector3(0,0,1)).dot(axis(socket,new T.Vector3(1,0,0))))>.999);
  assert.ok(Math.abs(axis(visual,new T.Vector3(0,0,1)).y)<.18);
  assert.ok(axis(visual,new T.Vector3(0,1,0)).y>.78);
 };
 for(const id of ['training','royalShield','thiefDaggers','heavyIron','twinDawn','twinDusk']){
  c.look(g,id);
  for(const anim of ['idle','walk','run']){
   c.pose(g,anim);const v=right.getObjectByName(RPG.styleOf(id)==='knight'?'fallbackWeapon':'classWeapon');verify(right,v);
   const b=off.getObjectByName('classWeapon');if(id==='royalShield')assert.equal(b.rotation.y,0);
   if(['dual','assassin'].includes(RPG.styleOf(id)))verify(off,b);WEAP.restorePose(g);
  }
 }
 for(const name of ['twinDawnModel','twinDuskModel']){
  const v=new T.Group();v.name=name;const child=new T.Mesh(new T.BoxGeometry(.12,1,.024));child.position.y=.46;v.add(child);c.twinTemplates[name]=v;
 }
 c.look(g,'twinDusk');c.pose(g,'idle');verify(right,right.getObjectByName('classWeapon'));verify(off,off.getObjectByName('classWeapon'));WEAP.restorePose(g);
 const a=right.getObjectByName('classWeapon'),b=off.getObjectByName('classWeapon');c.look(g,'twinDusk');assert.equal(right.getObjectByName('classWeapon'),a);assert.equal(off.getObjectByName('classWeapon'),b);assert.equal(a.children[0].name,'bladeMesh');
 c.look(g,'hunterBow');assert.equal(off.getObjectByName('classWeapon').rotation.y,0);
 c.look(g,'oakStaff');c.pose(g,'idle');assert.equal(right.getObjectByName('classWeapon').rotation.y,0);assert.ok(axis(right,new T.Vector3(0,1,0)).y>.96);assert.equal(off.getObjectByName('classWeapon'),undefined);WEAP.restorePose(g);
 c.pose(g,'heavy',0,.5);assert.ok(axis(right,new T.Vector3(0,1,0)).dot(new T.Vector3(0,0,1).applyQuaternion(g.getWorldQuaternion(new T.Quaternion())))>.80);WEAP.restorePose(g);
 c.look(g,'training');c.weaponTemplates.OrcSwords_Sword_01=WEAP.makeTemplate(Object.assign(new T.Mesh(new T.BoxGeometry(.1,.1,.1)),{name:'OrcSwords_Sword_01'}));
 c.look(g,'training');c.pose(g,'idle');verify(right,right.getObjectByName('importedWeapon'));
});
test('Forasteiro: pista local, modelo visível perto do lago e descoberta apenas ao conversar',()=>{
 const secret=RPG.NPCS.secret;
 const n={origin:{position:secret},station:RPG.CITY.stations.secret,sp:{material:{},scale:{set(){}}},baseYaw:0,index:0};
 const ctx={RPG,W,P:{x:-137,z:-88},npcActors:{secret:n},qualityBudget:{npcRange:42},clamp,wrapA:v=>v,stationWorkPose(){},time:0,npcOpen:null};
 vm.createContext(ctx);vm.runInContext(piece('function secretClue(','function nearbyNPC(')+piece('function npcUpdate(','/* ---------- animação procedural'),ctx);
 const clue=ctx.secretClue(-137,-88,false);assert.equal(clue.meters,42);assert.equal(clue.direction,'O');
 assert.equal(ctx.secretClue(0,0,false),null);assert.equal(ctx.secretClue(-177,-76,true),null);
 ctx.npcUpdate(.016);assert.equal(n.origin.visible,true);assert.equal(RPG.npcNear('secret',ctx.P.x,ctx.P.z),false);
 ctx.P.x=-176;ctx.P.z=-76;ctx.npcUpdate(.016);assert.equal(n.sp.visible,true);assert.ok(RPG.npcNear('secret',ctx.P.x,ctx.P.z));
});
test('Forasteiro usa o GLB real sem sobrepor braços, tórax ou cabeça do herói',async()=>{
 const c=avatarContext(),g=c.model;
 c.asset=loadGeometryWithoutTextures(await browserAsset('secret-forasteiro.glb')).root;
 vm.runInContext('secretBust=prepareSecret(asset);styleSecret(model);styleSecret(model);',c);
 const bust=g.getObjectByName('secretBust'),layer=g.getObjectByName('avatarOutfitLayer');
 assert.equal(layer.children.length,7);
 assert.equal(g.getObjectByName('skin_arm_L').visible,false);
 assert.equal(g.getObjectByName('skin_arm_R').visible,false);
 for(const part of g.getObjectByName('motion_torso').children.filter(o=>o.isMesh&&!o.userData.waist))assert.equal(part.visible,false);
 const n={hero:g,station:RPG.CITY.stations.secret,index:1,talkBlend:0};
 for(const talk of [false,true]){
  c.work(n,1,1,talk,.5);g.updateMatrixWorld(true);
  const box=new T.Box3(),v=new T.Vector3(),a=bust.geometry.attributes;
  for(let i=0;i<a.position.count;i++){
   const weights=new T.Vector4().fromBufferAttribute(a.skinWeight,i);
   assert.ok(Math.abs(weights.manhattanLength()-1)<1e-5);
   box.expandByPoint(bust.boneTransform(i,v.fromBufferAttribute(a.position,i)));
  }
  assert.ok(box.max.y>1.73&&box.max.y<1.90&&box.min.y<1.05&&box.min.y>.95);
  for(const side of ['L','R']){
   assert.ok(g.getObjectByName('skin_leg_'+side).visible);
   const cuff=g.getObjectByName('secretCuff'+side);
   near(cuff.boneTransform(0,v.fromBufferAttribute(cuff.geometry.attributes.position,0)),g.worldToLocal(g.getObjectByName('motion_h'+side).getWorldPosition(new T.Vector3())));
  }
 }
 layer.visible=false;c.show(g,true);assert.ok(g.getObjectByName('skin_arm_L').visible);
});
