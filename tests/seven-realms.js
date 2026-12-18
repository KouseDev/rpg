'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),W=R.WORLD,{resetSeason,MARK}=require('../reset-season'),{browserAsset}=require('../web-assets');
test('Seven Realms: progression and floor-specific mobs, exclusive rewards and collision-safe props',()=>{
 const types=new Map();
 for(const [id,x,z] of R.SPAWN_LAYOUT){
  const f=W.floor(x,z),m=R.MONSTERS[id];assert.ok(f>0);assert.ok(!W.safe(x,z));assert.ok(W.free(x,z,m.r));
  if(f===1)assert.ok(['boar','wolf','slime'].includes(m.family||id),id);
  if(types.has(id))assert.equal(types.get(id),f,id);else types.set(id,f);
  assert.ok(!m.loot.some(([k])=>R.ITEMS[k]?.devOnly||R.ITEMS[k]?.secret));
 }
 for(const [id,q] of Object.entries(R.QUESTS)){if(q.kind==='hunt')assert.equal(types.get(q.type),q.floor,id);assert.ok(!R.ITEMS[q.rewardItem]?.devOnly);}
 for(const s of Object.values(R.SHOP))for(const k of Object.keys(s.buy))assert.ok(!R.ITEMS[k].devOnly&&!R.ITEMS[k].secret);
 for(const p of W.refugeFires)assert.ok(W.free(p.x,p.z,.24));
 for(const f of W.livingProps.filter(p=>p.kind==='campfire')){assert.ok(!f.solid);assert.ok(W.free(f.x,f.z,.24));}
 assert.equal(R.MAX_FLOORS,7);assert.equal(R.MAX_LEVEL,85);assert.equal(R.BOSS_UNLOCK.vesperBoss,5);assert.equal(R.BOSS_UNLOCK.nharisBoss,7);assert.equal(R.FINAL_BOSS,'noctharBoss');
});
test('Seven Realms: secret only unlocked by interaction, reward only once, appearance persisted',()=>{
 const p=R.profile({level:6,appearance:{outfit:3}});assert.equal(p.appearance.outfit,0);assert.equal(R.questStatus(p,'secret_trial'),'locked');assert.equal(R.interact(p,'captain','secret_trial','accept').ok,false);
 assert.equal(R.npcNear('secret',0,0),false);const n=R.NPCS.secret;assert.ok(R.npcNear('secret',n.x,n.z));
 assert.ok(R.interact(p,'secret','','discover').ok);p.appearance=R.appearance({outfit:3},p.secretUnlocked);assert.equal(R.profile(p).appearance.outfit,3);
 assert.ok(R.interact(p,'secret','secret_trial','accept').ok);for(let i=0;i<8;i++)R.reward(p,'wolf',()=>.99);
 assert.ok(R.interact(p,'secret','secret_trial','claim').ok);assert.equal(p.inventory.secretBlade,1);assert.equal(R.interact(p,'secret','secret_trial','claim').ok,false);assert.equal(R.interact(p,'secret','secret_trial','repeat').ok,false);
});
test('Seven Realms: reset archives mana, cooldown and equipment, preserves login, idempotent',()=>{
 const p={hash:'h',salt:'s',rpg:R.profile({level:70,gold:999}),unlocked:7,completed:true,x:6480,z:72,hp:500,mana:222,cooldowns:{s1:12},manaPotionUntil:678};
 const out=resetSeason({'friends/hero':p});const a=out.payload['friends/hero'];assert.equal(a.hash,p.hash);assert.equal(a.rpg.level,1);assert.equal(a.rpg.gold,0);assert.equal(a.unlocked,1);assert.equal(a.mana,80);assert.equal(a.manaPotionUntil,0);assert.equal(out.payload[MARK].backup['friends/hero'].mana,222);assert.deepEqual(out.payload[MARK].backup['friends/hero'].cooldowns,p.cooldowns);assert.equal(resetSeason(out.payload).changed,false);
});
test('Seven Realms: new web asset GLB containers and embedded texture payloads',async()=>{
 for(const name of ['beast-black-dragon.glb','secret-forasteiro.glb','village-furniture.glb']){
  const b=await browserAsset(name);assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.length);const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));assert.ok(j.meshes.length);assert.ok(j.images.length);assert.ok(b.length<2*1024*1024);
 }
});
