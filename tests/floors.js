'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),W=R.WORLD;
test('andares: áreas transitáveis isoladas, portais e migração de posição',()=>{
 assert.equal(W.floor(0,0),1);assert.equal(W.floor(...W.F2.landing),2);assert.equal(W.floor(600,0),0);
 assert.equal(W.clearSegment(...W.PORTAL,...W.F2.landing),false);
 assert.equal(W.clearSegment(...W.F2.landing,...W.PORTAL),false);
 assert.ok(W.free(...W.PORTAL));assert.ok(W.free(...W.F2.portal));assert.ok(W.free(...W.F2.landing));
 assert.ok(W.safe(...W.F2.landing));assert.equal(W.safe(W.F2.x,0),false);
 assert.equal(W.clearSegment(W.F2.x+W.F2.r-1,0,W.F2.x+W.F2.r+1,0),false);
 assert.ok(W.clearSegment(...W.F2.landing,W.F2.x,0));
 assert.deepEqual(R.restorePosition(...W.F2.landing,1),[0,0]);
 assert.deepEqual(R.restorePosition(...W.F2.landing,2),W.F2.landing);
 assert.equal(R.travel(...W.PORTAL,1).ok,false);assert.equal(R.travel(0,0,2).ok,false);
 const a=R.travel(...W.PORTAL,2);assert.equal(a.to,2);assert.deepEqual(a.position,W.F2.landing);
 const b=R.travel(...W.F2.portal,2);assert.equal(b.to,1);assert.ok(W.safe(...b.position));assert.ok(W.free(...b.position));
 for(const [kind,x,z] of R.ALL_SPAWNS){const p=R.spawnPoint(x,z,R.MONSTERS[kind].r,W.cir,W.box);assert.equal(W.floor(...p),W.floor(x,z));assert.ok(W.free(...p,R.MONSTERS[kind].r));assert.equal(W.safe(...p),false);}
});
test('Arauto entra em fúria abaixo da metade, e Lúmina tem novos equipamentos progressivos',()=>{
 const b=R.MONSTERS.warden,phase=R.tempo('warden',b.hp/2);assert.ok(phase.charge>b.charge&&phase.windup<b.windup&&phase.damage>b.damage);
 assert.equal(R.tempo('boar',1),R.MONSTERS.boar);
 const p=R.profile({level:20,inventory:{training:1,cloth:1}});R.reward(p,'luminaSentinel',()=>0);assert.ok(p.inventory.luminaBlade);assert.ok(p.inventory.luminaArmor);
 assert.ok(R.equip(p,'luminaBlade')&&R.equip(p,'luminaArmor'));assert.ok(R.stats(p).power>R.stats(R.profile({level:20,inventory:{eclipse:1},equipment:{weapon:'eclipse'}})).power);
 const low=R.profile({level:1,inventory:{luminaBlade:1,luminaArmor:1}});assert.equal(R.equip(low,'luminaBlade'),false);assert.equal(R.equip(low,'luminaArmor'),false);
});
