'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),W=R.WORLD,T=require('three'),WEAP=require('../public/weapons');
const profile=(weapon,level=50)=>R.profile({level,inventory:{[weapon]:1},equipment:{weapon}});
test('legacy swords keep their timing, skill style derives only from owned equipped weapon',()=>{
 const p=profile('training',1);assert.equal(R.styleOf(p),'knight');assert.equal(R.attack(p,'l0').rg,2.1);assert.equal(R.attack(p,'hv').d,34);assert.equal(R.attack(p,'__proto__'),null);
 const forged=R.profile({level:1,inventory:{twinDawn:1},equipment:{weapon:'twinDawn'},style:'dual'});assert.equal(R.styleOf(forged),'knight');
 assert.equal(R.styleOf(profile('hunterBow')),'archer');assert.equal(R.styleOf(profile('thiefDaggers')),'assassin');assert.equal(R.styleOf(profile('heavyIron')),'great');assert.equal(R.styleOf(profile('twinDawn')),'dual');
});
test('each class has a different useful combat tradeoff',()=>{
 const k=R.attack(profile('training'),'l0'),a=R.attack(profile('hunterBow'),'l0'),s=R.attack(profile('thiefDaggers'),'l0'),d=R.attack(profile('twinDawn'),'l0'),h=R.attack(profile('heavyIron'),'hv');
 assert.ok(a.rg>k.rg*4&&a.targets===1&&a.arc>=.94&&a.w>k.w);
 assert.ok(s.w+s.r<k.w+k.r&&s.crit>k.crit&&s.rg<k.rg);assert.ok(d.rg>k.rg&&d.c>k.c);assert.ok(h.p>R.attack(profile('training'),'hv').p);
 assert.ok(R.guardFactor(profile('hunterBow'))>1);assert.ok(R.guardFactor(profile('guardSword'))<1);assert.ok(R.dodgeCost(profile('thiefDaggers'))<R.dodgeCost(profile('heavyIron')));
});
test('legendary twin sword economy has explicit level, expensive late-zone purchase, and no cheap bypass',()=>{
 const p=R.profile({level:33,gold:100000});assert.equal(R.trade(p,'solarSmith','twinDawn','buy').ok,false);p.level=34;
 assert.equal(R.trade(p,'smith','twinDawn','buy').ok,false);assert.equal(R.trade(p,'solarSmith','twinDawn','buy').ok,true);assert.equal(p.gold,76500);
 assert.equal(R.trade(p,'solarSmith','twinDawn','buy').ok,false);assert.equal(R.equip(p,'twinDawn'),true);assert.equal(R.styleOf(R.profile(JSON.parse(JSON.stringify(p)))),'dual');
 p.level=46;p.gold=45999;assert.equal(R.trade(p,'vesperSmith','twinDusk','buy').ok,false);p.gold=46000;assert.equal(R.trade(p,'vesperSmith','twinDusk','buy').ok,true);assert.equal(p.gold,0);
 assert.ok(!Object.values(R.MONSTERS).some(m=>m.loot.some(([id])=>id.startsWith('twin'))));
});
test('ranged attacks stop at first valid target, reject wrong floor and blocked paths, never reward dead or returning monsters',()=>{
 const [x,z]=[0,40],mock=(x,z,state='idle')=>({x,z,hp:30,r:.5,state,defeated:false});const p=profile('hunterBow'),d=R.attack(p,'l0');
 const near=mock(x,z+5),far=mock(x,z+10),side=mock(x+9,z+2),dead=mock(x,z+2,'dead'),ret=mock(x,z+3,'return'),other=mock(W.F2.x,z+5);
 assert.ok(W.clearSegment(x,z,x,z+10,.12), 'fixture must be walkable');
 const arr=[far,side,near,dead,ret,other],hits=new Set(),t=R.attackTargets(arr,x,z,0,d,hits);assert.equal(t[0].e,near);assert.equal(t.length,1);hits.add(t[0].i);
 assert.equal(R.attackTargets(arr,x,z,0,d,hits).length,0);assert.equal(R.attackTargets(arr,0,0,0,d,new Set()).length,0);
 const m=R.attackTargets([far],x,z,Math.PI,d,new Set());assert.equal(m.length,0);
 const kd=R.attack(profile('training'),'l0');assert.equal(R.attackTargets([far],x,z,0,kd,new Set()).length,0);
});
test('attack power is frozen at start, preventing equipment swap from changing the in-flight hit',()=>{
 const p=profile('hunterBow'),d=R.attack(p,'hv'),old=R.attackDamage(p,d,()=>.5);p.inventory.twinDusk=1;R.equip(p,'twinDusk');assert.deepEqual(R.attackDamage(p,d,()=>.5),old);
});
test('original class weapons are centered at the grip and dual blades are separate',()=>{
 for(const [style,id] of [['dual','twinDawn'],['assassin','thiefDaggers'],['great','heavyIron'],['archer','hunterBow'],['shield','guardSword']]){
  const a=WEAP.classWeapon(style,id,false),b=WEAP.classWeapon(style,id,true);
  assert.ok(style==='archer'||style==='shield'?b:a);
  if(['dual','assassin'].includes(style)){assert.ok(a&&b&&a!==b&&a.children[0]!==b.children[0]);}
  for(const m of [a,b].filter(Boolean)){const box=new T.Box3().setFromObject(m);assert.ok(box.min.y<.08&&box.max.y>.1);assert.ok(box.getSize(new T.Vector3()).length()<3);}
 }
});
test('bow holds server-measured charge, shields stop frontal damage and expose the rear',()=>{
 const p=profile('hunterBow'),weak=R.bowShot(p,'l0',.05),full=R.bowShot(p,'l0',1);
 assert.ok(weak.rg<full.rg&&weak.d<full.d&&weak.power<full.power);assert.equal(full.rg,12);assert.equal(full.w,0);assert.equal(R.bowShot(p,'l2',1),null);assert.equal(R.bowShot(profile('guardSword'),'l0',1),null);
 const shield=profile('guardSword');assert.equal(R.blockDamage(shield,50),0);assert.equal(R.blockDamage(profile('training'),50),5);
 assert.equal(R.guardFacing(shield,0,0,0,0,1),true);assert.equal(R.guardFacing(shield,0,0,0,0,-1),false);assert.equal(R.guardFacing(shield,0,0,0,1,0),true);
});
test('two-bone grip solver tracks a reachable weapon handle without stretching arms',()=>{
 const root=new T.Group(),sh=new T.Bone(),el=new T.Bone(),wrist=new T.Group(),socket=new T.Group();root.add(sh);sh.add(el);el.position.y=-.29;el.add(wrist);wrist.position.y=-.255;wrist.add(socket);socket.position.set(.014,-.029,.005);root.updateMatrixWorld(true);
 const target=new T.Vector3(.10,-.22,.32);
 assert.equal(WEAP.gripIK(sh,el,socket,target,new T.Vector3(1,-1,0)),true);
 assert.ok(socket.getWorldPosition(new T.Vector3()).distanceTo(target)<.05);
 assert.equal(el.position.y,-.29);assert.equal(wrist.position.y,-.255);
});
