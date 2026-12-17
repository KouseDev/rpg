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
