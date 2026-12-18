'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),W=R.WORLD;
test('beta: all seven floors, safe spawns, blocked cross-floor movement, gated portals and routes',()=>{
 assert.equal(Object.keys(W.FLOORS).length,7);assert.equal(R.ALL_SPAWNS.length,218);assert.equal(Object.keys(R.MONSTERS).length,38);assert.equal(Object.keys(R.QUESTS).length,88);
 for(const f of Object.values(W.FLOORS)){assert.equal(W.floor(...f.landing),f.id);assert.ok(W.safe(...f.landing));assert.ok(W.free(...f.landing));assert.equal(W.floor(...f.boss),f.id);}
 for(const p of W.PORTALS){assert.ok(W.free(...p.point));assert.equal(R.portalInfo(...p.point).from,p.from);assert.equal(R.travel(...p.point,7).to,p.to);if(p.to>p.from)assert.equal(R.travel(...p.point,p.from).ok,false);assert.ok(W.free(...R.travel(...p.point,7).position));assert.ok(W.safe(...R.travel(...p.point,7).position));}
 for(const [id,n] of Object.entries(R.NPCS)){assert.ok(W.safe(n.x,n.z),id);assert.ok(W.free(n.x,n.z),id);}
 assert.equal(W.clearSegment(...W.F3.landing,...W.F4.landing),false);
 assert.deepEqual(R.restorePosition(...W.F4.landing,3),[0,0]);assert.deepEqual(R.restorePosition(...W.F4.landing,4),W.F4.landing);
 for(const [id,x,z] of R.ALL_SPAWNS){const p=R.spawnPoint(x,z,R.MONSTERS[id].r,W.cir,W.box);assert.equal(W.floor(...p),W.floor(x,z),id);assert.ok(W.free(...p,R.MONSTERS[id].r),id);assert.equal(W.safe(...p),false,id);}
});
test('beta: a walking route exists between the Solária refuge, every NPC, both portals, and each region',()=>{
 for(const f of [W.F2,W.F3,W.F4,W.F5,W.F6,W.F7]){
  const step=2,open=[[...f.landing]],seen=new Set([f.landing.join(',')]),dest=[...W.PORTALS.filter(p=>p.from===f.id).map(p=>p.point),...Object.values(R.NPCS).filter(n=>W.floor(n.x,n.z)===f.id).map(n=>[n.x,n.z]),...W.pointsOfInterest.filter(p=>p.floor===f.id).map(p=>[p.x,p.z])];
  for(let i=0;i<open.length&&dest.length;i++){
   const [x,z]=open[i];for(let j=dest.length-1;j>=0;j--)if(Math.hypot(x-dest[j][0],z-dest[j][1])<=3)dest.splice(j,1);
   for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){const a=x+dx,b=z+dz,key=a+','+b;if(seen.has(key))continue;seen.add(key);if(W.floor(a,b)===f.id&&W.clearSegment(x,z,a,b))open.push([a,b]);}
  }
  assert.deepEqual(dest,[],f.name+' unreachable points');
 }
});
test('beta: repeat missions preserve prereqs and grant once per new objective; legacy save migration',()=>{
 const p=R.profile({level:10,quests:{first_hunt:{count:3,state:'claimed'}}});assert.equal(p.quests.first_hunt.completed,1);assert.equal(R.questStatus(p,'marsh'),'available');
 assert.equal(R.interact(p,'scout','first_hunt','repeat').ok,false);assert.equal(R.interact(p,'captain','first_hunt','repeat').ok,true);assert.equal(p.quests.first_hunt.count,0);assert.equal(R.questStatus(p,'marsh'),'available');
 assert.equal(R.questAction(p,'first_hunt','claim').ok,false);for(let i=0;i<3;i++)R.reward(p,'boar',()=>.99);
 const before=p.gold;assert.equal(R.questAction(p,'first_hunt','claim').ok,true);assert.equal(p.gold-before,Math.round(36*.65));assert.equal(R.questAction(p,'first_hunt','claim').ok,false);assert.equal(R.profile(p).quests.first_hunt.completed,2);
});
test('beta: delivery consumes materials, selling removes readiness; cannot reuse stock',()=>{
 const p=R.profile({level:5,inventory:{meat:5}});assert.ok(R.interact(p,'herbalist','supplies','accept').ok);assert.equal(R.questStatus(p,'supplies'),'ready');
 assert.ok(R.trade(p,'herbalist','meat','sell').ok);assert.equal(R.questStatus(p,'supplies'),'active');assert.equal(R.questAction(p,'supplies','claim').ok,false);
 R.reward(p,'boar',()=>0);assert.equal(R.questStatus(p,'supplies'),'ready');assert.ok(R.questAction(p,'supplies','claim').ok);assert.equal(p.inventory.meat,0);assert.ok(R.questAction(p,'supplies','repeat').ok);assert.equal(R.questStatus(p,'supplies'),'active');
 assert.ok(R.profile(p).quests.supplies.completed===1);
});
test('beta: exploration requires physical checkpoints in order and resets on repeat',()=>{
 const p=R.profile(),q=R.QUESTS.valen_route,a=W.pointsOfInterest.find(t=>t.id===q.points[0]),b=W.pointsOfInterest.find(t=>t.id===q.points[1]);assert.ok(R.questAction(p,'valen_route','accept').ok);assert.equal(R.visitQuests(p,b.x,b.z).changed,false);assert.equal(R.visitQuests(p,a.x,a.z).changed,true);assert.equal(R.visitQuests(p,a.x,a.z).changed,false);
 assert.equal(R.questTarget(p,'valen_route',0,0).name,b.name);assert.deepEqual(R.visitQuests(p,b.x,b.z).ready,[q.name]);assert.equal(R.questTarget(p,'valen_route',0,0).kind,'return');assert.ok(R.questAction(p,'valen_route','claim').ok);assert.ok(R.questAction(p,'valen_route','repeat').ok);assert.equal(p.quests.valen_route.count,0);
});
test('beta: scaled gear tiers, highest level and healing, boss patterns alternate and reset',()=>{
 const p=R.profile({level:45,inventory:{vesperBlade:1,vesperArmor:1,potion:2}});assert.ok(R.equip(p,'vesperBlade'));assert.ok(R.equip(p,'vesperArmor'));assert.ok(R.potionHeal(p)>45);assert.ok(R.consume(p,'potion',100)>145);
 for(const type of ['luminaBoss','solarBoss','vesperBoss']){const d=R.MONSTERS[type],e={def:d,hp:d.hp,mhp:d.hp};for(const pattern of d.patternSet){R.enemyWindup(e);assert.equal(e.pattern,pattern);}R.enemyWindup(e);assert.equal(e.pattern,d.patternSet[0]);assert.ok(R.pulseRadius(e)>d.r+1);assert.ok(R.tempo(type,d.hp*.5).damage>d.damage);}
});
test('beta: patrol stays outside safe areas, never penetrates colliders or awards loot',()=>{
 const d=R.MONSTERS.boar,[x,z]=R.spawnPoint(0,33,d.r,W.cir,W.box),e={def:d,r:d.r,x,z,hx:x,hz:z,state:'idle',t:0};
 let moved=false;for(let i=0;i<1500;i++){e.t+=1/30;const ox=e.x,oz=e.z;R.enemyPatrol(e,1/30,25);assert.ok(W.free(e.x,e.z,d.r));assert.equal(W.safe(e.x,e.z),false);if(e.x!==ox||e.z!==oz)moved=true;}assert.ok(moved);assert.equal(R.claimEnemyReward(e),false);
});
