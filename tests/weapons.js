'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),T=require('three'),W=require('../public/weapons'),R=require('../public/rpg');
function near(a,b,e=1e-6){assert.ok(a.distanceTo(b)<e,`distance ${a.distanceTo(b)}`)}
test('espadas: cada malha usa o centro do cabo, ponta +Y e lâmina mais longa que o pomo',()=>{
 for(const [name,data] of Object.entries(W.CALIBRATION)){
  const f=W.swordFrame(name),xf=p=>new T.Vector3(...p).applyQuaternion(f.rotation).multiplyScalar(f.scale).add(f.position);
  near(xf(data.grip),new T.Vector3());const tip=xf(data.tip);
  assert.ok(tip.y>.7,`${name}: lâmina virada ao contrário`);assert.ok(Math.abs(tip.x)<.15&&Math.abs(tip.z)<.015,`${name}: eixo incompatível`);
  const backward=data.axis==='-x'?[data.grip[0]+.12,0,data.grip[2]]:[0,data.grip[1]-.12,0];assert.ok(xf(backward).y<0);
 }
 assert.deepEqual(Object.keys(W.LOADOUT),Object.keys(R.ITEMS).filter(k=>R.ITEMS[k].slot==='weapon'));
});
test('espadas: troca, fallback, atualizações assíncronas e clones não duplicam armas',()=>{
 const templates={},holder=new T.Group(),fallback=new T.Group();fallback.name='fallbackWeapon';holder.add(fallback);
 function add(n){const s=new T.Mesh(new T.BoxGeometry(.02,.8,.02),new T.MeshBasicMaterial());s.name=n;s.position.set(3,4,5);s.scale.setScalar(3);templates[n]=W.makeTemplate(s)}
 assert.equal(W.equip(holder,'training',templates),null);assert.equal(fallback.visible,true);
 add('OrcSwords_Sword_01');add('OrcSwords_Sword_03');add('OrcSwords_Sword_02');
 const a=W.equip(holder,'training',templates);assert.ok(a);assert.equal(fallback.visible,false);assert.equal(holder.children.length,2);assert.equal(W.equip(holder,'training',templates),a);
 assert.equal(W.equip(holder,'iron',templates).userData.template,'OrcSwords_Sword_02');
 add('Weapon_Knight_Longsword');assert.equal(W.equip(holder,'iron',templates).userData.template,'Weapon_Knight_Longsword');
 assert.equal(W.equip(holder,'eclipse',templates).userData.template,'OrcSwords_Sword_03');
 add('Weapon_Greatsword_Claymore');const epic=W.equip(holder,'eclipse',templates);assert.equal(epic.userData.template,'Weapon_Greatsword_Claymore');
 assert.equal(holder.children.length,2);
 const remote=holder.clone(true);W.equip(remote,'fang',templates);assert.equal(remote.getObjectByName('importedWeapon').userData.weapon,'fang');assert.equal(holder.getObjectByName('importedWeapon'),epic);
 assert.equal(W.equip(remote,'training',{}),null);assert.equal(remote.getObjectByName('fallbackWeapon').visible,true);assert.equal(remote.children.length,1);
 // Object prototype keys aren't accepted as weapons.
 assert.equal(W.equip(remote,'__proto__',templates).userData.weapon,'training');
});
test('espadas: centro do cabo segue a mão em poses rotacionadas e diferentes escalas',()=>{
 const world=new T.Group(),hand=new T.Group(),holder=new T.Group();world.add(hand);hand.add(holder);holder.position.set(...W.SOCKET.position);holder.rotation.x=W.SOCKET.angle;
 for(const [name,data] of Object.entries(W.CALIBRATION)){
  const source=new T.Mesh(new T.BoxGeometry(.1,.1,.1));source.name=name;const template=W.makeTemplate(source);holder.add(template);
  for(const [a,b,c] of [[0,0,0],[.4,-1.1,.7],[-1.9,.3,-.6],[1.3,-.4,-1.1]]){
   world.rotation.y=1;hand.position.set(.1,1,.2);hand.rotation.set(a,b,c);world.updateMatrixWorld(true);
   const mesh=template.children[0];near(mesh.localToWorld(new T.Vector3(...data.grip)),holder.getWorldPosition(new T.Vector3()));
   const tip=holder.worldToLocal(mesh.localToWorld(new T.Vector3(...data.tip)));assert.ok(tip.y>.7);
  }
  holder.remove(template);
 }
});

test('escudo: 60 ciclos de guarda/repouso sem acumular rotação ou deformar o braço',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),html=fs.readFileSync(require.resolve('../public/index.html'),'utf8');
 const start=html.indexOf('function weaponPose('),end=html.indexOf('function combatPose(',start);
 const c={T,WEAP:W,clamp:(v,a,b)=>Math.max(a,Math.min(b,v))};vm.runInNewContext(html.slice(start,end)+'\nthis.pose=weaponPose;',c);
 function rig(yaw){
  const g=new T.Group();g.rotation.y=yaw;g.userData.hasShield=true;g.userData.combatStyle='knight';
  const joints=[];for(const side of ['L','R']){
   const sh=new T.Group();sh.name='motion_a'+side;sh.position.set(side==='L'?.212:-.212,1.35,0);g.add(sh);
   const el=new T.Group();el.name='motion_e'+side;el.position.set(0,-.29,0);sh.add(el);
   const hand=new T.Group();hand.position.set(0,-.255,0);el.add(hand);
   const socket=new T.Group();socket.name=side==='L'?'avatarOffhand':'avatarWeapon';socket.position.set(side==='L'?-.014:.014,-.029,.005);hand.add(socket);
   sh.rotation.set(-.12,.19,side==='L'?.11:-.11);el.rotation.set(-.27,.14,.08);socket.rotation.x=side==='L'?0:W.SOCKET.angle;
   joints.push(sh,el,socket);
  }
  return {g,joints};
 }
 for(const yaw of [0,.73,-2.08]){
  const {g,joints}=rig(yaw),base=joints.map(o=>o.quaternion.clone()),off=g.getObjectByName('avatarOffhand');
  let lastIdle=null;
  for(let i=0;i<60;i++){
   c.pose(g,'guard');g.updateMatrixWorld(true);
   const q=g.getWorldQuaternion(new T.Quaternion()),normal=new T.Vector3(0,0,1).applyQuaternion(off.getWorldQuaternion(new T.Quaternion()));
   near(normal,new T.Vector3(0,0,1).applyQuaternion(q),1e-5);
   c.pose(g,'idle');g.updateMatrixWorld(true);
   near(new T.Vector3(0,1,0).applyQuaternion(off.getWorldQuaternion(new T.Quaternion())),new T.Vector3(0,1,0).applyQuaternion(q),1e-5);
   const p=off.getWorldPosition(new T.Vector3());if(lastIdle)near(p,lastIdle,1e-5);lastIdle=p;
   W.restorePose(g);joints.forEach((o,k)=>assert.ok(o.quaternion.angleTo(base[k])<1e-6,'joint drift'));
  }
  g.userData.hasShield=false;c.pose(g,'idle');const right=g.getObjectByName('avatarWeapon');near(new T.Vector3(0,1,0).applyQuaternion(right.getWorldQuaternion(new T.Quaternion())),new T.Vector3(-.18,-.30,.93).normalize().applyQuaternion(g.getWorldQuaternion(new T.Quaternion())),1e-5);W.restorePose(g);joints.forEach((o,k)=>assert.ok(o.quaternion.angleTo(base[k])<1e-6));
 }
});
