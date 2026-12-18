'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),T=require('three'),R=require('../public/rpg'),B=require('../public/creatures'),W=R.WORLD,{browserAsset}=require('../web-assets'),crypto=require('node:crypto');
global.THREE=T;
require('three/examples/js/loaders/GLTFLoader.js');
function header(bin){assert.equal(bin.toString('ascii',0,4),'glTF');assert.equal(bin.readUInt32LE(8),bin.length);return JSON.parse(bin.toString('utf8',20,20+bin.readUInt32LE(12)));}
function withoutTextures(bin){
 const raw=header(bin),end=20+bin.readUInt32LE(12),rest=bin.subarray(end);
 delete raw.images;delete raw.textures;delete raw.samplers;
 for(const m of raw.materials||[]){delete m.normalTexture;delete m.occlusionTexture;delete m.emissiveTexture;if(m.pbrMetallicRoughness){delete m.pbrMetallicRoughness.baseColorTexture;delete m.pbrMetallicRoughness.metallicRoughnessTexture;}}
 const b=Buffer.from(JSON.stringify(raw)),j=Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,32)]),h=Buffer.alloc(20);
 h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(20+j.length+rest.length,8);h.writeUInt32LE(j.length,12);h.writeUInt32LE(0x4e4f534a,16);
 const result=Buffer.concat([h,j,rest]);return result.buffer.slice(result.byteOffset,result.byteOffset+result.length);
}
const load=bin=>new Promise((resolve,reject)=>new T.GLTFLoader().parse(withoutTextures(bin),'',g=>resolve(g.scene),reject));
test('Ascensão: oito GLBs web íntegros, texturas embutidas, geometria reduzida e poses finitas',async()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../public/bestiary/manifest.json'),'utf8'));
 const loaded=new Map();
 for(const row of manifest){
  const bin=await browserAsset(row.asset);assert.equal(bin.length,row.bytes);assert.equal(crypto.createHash('sha256').update(bin).digest('hex'),row.sha256);
  const gltf=header(bin);assert.ok(gltf.images?.length>0,row.asset);
  const tris=gltf.meshes.flatMap(x=>x.primitives).reduce((n,p)=>n+(gltf.accessors[p.indices]?.count||0)/3,0);
  assert.ok(tris>0&&tris<30000,row.asset+' '+tris);assert.ok(bin.length<2*1024*1024,row.asset);
  const a=await load(bin);loaded.set(row.asset.replace('.glb',''),a);
 }
 assert.equal(loaded.size,8);
 for(const [type,d] of Object.entries(B.CATALOG)){
  const asset=loaded.get(d.file);assert.ok(asset,type);const rig=B.instantiate(asset,type,1.2);
  assert.ok(rig?.joints.length>=7,type);let meshCount=0,hasMotion=false;
  rig.root.traverse(m=>{if(!m.isSkinnedMesh)return;meshCount++;
   const p=m.geometry.attributes.position,si=m.geometry.attributes.skinIndex,sw=m.geometry.attributes.skinWeight;
   assert.equal(p.count,sw.count);for(let i=0;i<p.count;i+=Math.max(1,Math.floor(p.count/100))){
    const sum=sw.getX(i)+sw.getY(i)+sw.getZ(i)+sw.getW(i);assert.ok(Math.abs(sum-1)<.001,type);
    for(const k of ['getX','getY','getZ','getW'])assert.ok(si[k](i)<rig.joints.length);
   }
  });assert.ok(meshCount>0,type);
  B.pose(rig,{state:'windup',pattern:'breath'},0,.2,2);rig.root.updateMatrixWorld(true);
  rig.root.traverse(m=>{if(!m.isSkinnedMesh)return;m.skeleton.update();const pos=m.geometry.attributes.position;for(let i=0;i<pos.count;i+=Math.max(1,Math.floor(pos.count/30))){
   const original=new T.Vector3().fromBufferAttribute(pos,i),v=m.boneTransform(i,original.clone());assert.ok(v.toArray().every(Number.isFinite),type);assert.ok(v.length()<60,type);if(v.distanceTo(original)>.015)hasMotion=true;
  }});assert.ok(hasMotion,type+' static');
 }
});
test('Ascensão: especialização válida, retrocompatibilidade, pontos limitados e recursos recalculados',()=>{
 const p=R.profile({level:30,inventory:{iron:1},equipment:{weapon:'iron'},gold:123});assert.equal(R.talentPoints(p),6);const before=R.stats(p);
 for(let i=0;i<5;i++)assert.ok(R.talentAction(p,'valor','learn').ok);
 assert.equal(R.talentAction(p,'valor','learn').ok,false);assert.ok(R.talentAction(p,'spirit','learn').ok);assert.equal(R.talentPoints(p),0);assert.equal(R.talentAction(p,'bulwark','learn').ok,false);
 assert.equal(R.stats(p).power,before.power+15);assert.equal(R.stats(p).maxMana,before.maxMana+6);assert.equal(R.stats(p).maxStamina,before.maxStamina+6);
 assert.deepEqual(R.profile(JSON.parse(JSON.stringify(p))).talents,p.talents);
 assert.equal(R.profile({...p,level:1}).talents.valor,undefined);
 const forged=R.profile({level:5,talents:{valor:999999,bulwark:5,spirit:'5',bogus:99}});assert.equal(R.talentPoints(forged),0);assert.equal(Object.values(forged.talents).reduce((a,b)=>a+b,0),1);
 assert.equal(R.talentAction(p,'__proto__','learn').ok,false);assert.ok(R.talentAction(p,null,'reset').ok);assert.equal(R.talentPoints(p),6);assert.equal(p.gold,123);assert.deepEqual(R.stats(p),before);
});
test('Ascensão: áreas de ataque de Vhaldrak, fases, recuo e escama somente em recompensa legítima',()=>{
 const def=R.MONSTERS.vesperBoss,e={def,type:'vesperBoss',r:def.r,x:3240,z:-93,hp:def.hp,mhp:def.hp,yaw:0,pst:def.posture};
 R.enemyWindup(e);assert.equal(e.pattern,'breath');assert.ok(R.enemyAttackHits(e,e.x,e.z+12));assert.equal(R.enemyAttackHits(e,e.x,e.z-5),false);assert.equal(R.enemyAttackHits(e,e.x+12,e.z),false);
 assert.ok(R.enemyWindupTime(e,def)>=1.35);
 R.enemyWindup(e);assert.equal(e.pattern,'sweep');assert.ok(R.enemyAttackHits(e,e.x+3,e.z+2));assert.equal(R.enemyAttackHits(e,e.x,e.z-3),false);
 R.enemyWindup(e);assert.equal(e.pattern,'pulse');assert.ok(R.enemyAttackHits(e,e.x,e.z-4));
 R.enemyWindup(e);assert.equal(e.pattern,'ring');assert.equal(R.enemyAttackHits(e,e.x,e.z+1),false);assert.ok(R.enemyAttackHits(e,e.x,e.z+6));assert.equal(R.enemyAttackHits(e,e.x,e.z+10),false);
 R.enemyHit(e,1,1,20,20);assert.equal(e.kx,0);assert.equal(e.kz,0);
 const p=R.profile({level:45});assert.equal(R.claimEnemyReward(e),false);R.enemyHit(e,def.hp,5,20,20);assert.ok(R.claimEnemyReward(e));const r=R.reward(p,'vesperBoss',()=>.99);assert.ok(r.drops.includes('dragonScale'));assert.equal(R.claimEnemyReward(e),false);
});
test('Ascensão: dez contratos válidos e retratos publicados sem dependência de origem externa',()=>{
 const ids=['guild_scout','guild_forest','guild_winter','guild_amber','guild_lumina','guild_crystal','guild_solar','guild_vesper','dragon_trial','dragon_scale'];
 for(const id of ids){const q=R.QUESTS[id];assert.ok(q?.repeatable);assert.ok(R.NPCS[q.giver]);assert.ok(W.pointsOfInterest.some(p=>p.id===q.where));if(q.kind==='hunt')assert.ok(R.SPAWN_LAYOUT.some(e=>e[0]===q.type&&W.floor(e[1],e[2])===q.floor));}
 for(const a of new Set(Object.values(B.CATALOG).map(v=>v.file))){const image=fs.readFileSync(path.join(__dirname,'../public/bestiary',a+'.webp'));assert.equal(image.toString('ascii',8,12),'WEBP');}
});
