'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),{createRequire}=require('node:module');
const RPG=require('../public/rpg'),W=RPG.WORLD,def=RPG.MONSTERS.boar;
function fixture(){
 // Start on the legal edge of a real tree/rock collision, with knockback
 // toward the collider and a clear line to the attacker.
 for(const [x,z,r] of W.cir){
  if(W.floor(x,z)!==1||W.safe(x,z))continue;
  const ex=x+r+def.r+.07,px=ex+1.25;
  if(W.safe(ex,z)||W.safe(px,z)||!W.free(ex,z,def.r)||!W.free(px,z)||!W.clearSegment(px,z,ex,z,.12)||W.clearSegment(ex,z,ex-.2,z,def.r))continue;
  return {ex,z,px,cx:x};
 }
 throw Error('Colisor de teste não encontrado');
}
function monster(){const f=fixture();return {type:'boar',def,r:def.r,x:f.ex,z:f.z,hx:f.ex,hz:f.z,hp:def.hp,mhp:def.hp,pst:def.posture,state:'chase',t:0,yaw:0,kx:0,kz:0,dx:0,dz:1,hs:new Set(),contributors:new Set(),did:false,ph:0,g:{position:{set(){}},rotation:{y:0,z:0}},hd:{rotation:{x:0}},bm:{emissive:{setRGB(){}}},legs:[],...f};}
test('letal junto a colisor: morte imutável, uma recompensa, renasce só após o tempo',()=>{
 const e=monster(),x=e.x,z=e.z;assert.equal(RPG.enemyHit(e,1000,20,-6,0),'dead');assert.equal(e.kx,0);assert.equal(RPG.claimEnemyReward(e),true);
 // Inject a movement against the real solid wall (old build turned this into return).
 e.x-=.2;RPG.enemyMove(e,x,z,1/30);assert.equal(e.state,'dead');assert.equal(e.x,x);
 for(let i=0;i<def.respawn*30-1;i++){assert.equal(RPG.enemyHit(e,100,50,-6,0),null);assert.equal(RPG.claimEnemyReward(e),false);RPG.enemyLifecycle(e,1/30);}
 assert.equal(e.hp,0);assert.equal(e.state,'dead');
 RPG.enemyLifecycle(e,.1);assert.equal(e.hp,def.hp);assert.equal(e.state,'idle');assert.equal(e.x,e.hx);assert.equal(RPG.enemyHit(e,1000,20,-6,0),'dead');assert.equal(RPG.claimEnemyReward(e),true);
});
test('retorno bloqueado: sem regeneração ou prêmio no trajeto; reset limitado',()=>{
 const e=monster();e.hp=12;e.x=e.cx;RPG.enemyReturn(e);assert.equal(e.state,'return');
 for(let i=0;i<50;i++){RPG.enemyLifecycle(e,1/30);assert.equal(e.state,'return');assert.equal(e.hp,12);assert.equal(RPG.enemyHit(e,1000,20,0,0),null);assert.equal(RPG.claimEnemyReward(e),false);}
 for(let i=0;i<100&&e.state==='return';i++)RPG.enemyLifecycle(e,1/30);
 assert.equal(e.state,'idle');assert.equal(e.hp,def.hp);assert.equal(e.x,e.hx);assert.ok(W.free(e.x,e.z,e.r));
});
test('ataque investida contra objeto recupera sem curar; perseguição tenta desvio',()=>{
 const e=monster(),x=e.x,z=e.z;e.hp=30;e.state='charge';e.x-=.2;RPG.enemyMove(e,x,z,1/30,true);assert.equal(e.state,'recover');assert.equal(e.hp,30);assert.equal(e.x,x);
 e.state='chase';e.x-=.2;RPG.enemyMove(e,x,z,1/30);assert.equal(e.state,'chase');assert.equal(e.hp,30);assert.ok(W.free(e.x,e.z,e.r));
});
function serverHooks(){
 const file=path.join(__dirname,'../server.js'),req=createRequire(file),mod={exports:{}};
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-enemy-'));const c={require:req,module:mod,__dirname:path.dirname(file),process:{env:{DATA_FILE:path.join(dir,'test.json')}},performance,console,Buffer,setInterval:()=>({unref(){}}),setTimeout:()=>({unref(){}})};
 vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nmodule.exports.hooks={hitE,ai,award,hurt,stepWorld,handle};',c,{filename:file});
 return {...mod.exports.hooks,close:()=>fs.rmSync(dir,{recursive:true,force:true})};
}
test('servidor real: dois jogadores, golpe letal encostado em obstáculo e spam durante cadáver',()=>{
 const {hitE,ai,award,close}=serverHooks();try{
  const e=monster(),msgs=[],p={id:1,x:e.px,z:e.z,dead:false,hp:100,rpg:RPG.profile(),atk:{yaw:-Math.PI/2,hit:new Set()},ws:{readyState:1,send:s=>msgs.push(JSON.parse(s))}},q={...p,id:2,x:p.x+4,rpg:RPG.profile(),atk:{yaw:Math.PI/2,hit:new Set()}},w={code:'teste',unlocked:1,players:new Map([[1,p],[2,q]]),ens:[e]};
  e.hp=1;e.contributors.add(2);hitE(w,p,{d:34,rg:2.5,p:35,hv:true});assert.equal(e.state,'dead');
  assert.equal(p.rpg.gold,def.gold);assert.equal(q.rpg.gold,def.gold);
  for(let i=0;i<150;i++){ai(w,e,1/30,0);p.atk.hit.clear();q.atk.hit.clear();hitE(w,p,{d:34,rg:2.5,p:35,hv:true});hitE(w,q,{d:34,rg:2.5,p:35,hv:true});award(w,e,p);}
  assert.equal(e.state,'dead');assert.equal(e.hp,0);assert.equal(p.rpg.gold,def.gold);assert.equal(p.rpg.kills,1);assert.equal(q.rpg.kills,1);
  assert.equal(msgs.filter(m=>m.t==='profile'&&m.reward).length,2);
 }finally{close()}
});
test('solo real: mesmo golpe e IA por 150 passos, sem duplicar XP/ouro',()=>{
 const e=monster();e.hp=1;const progress=RPG.profile(),C={hit:new Set(),state:'free',hp:100,st:100},P={x:e.px,z:e.z},HV={d:34,rg:2.5,p:35};let count=0;
 const src=fs.readFileSync(path.join(__dirname,'../public/index.html'),'utf8'),hit=src.slice(src.indexOf('function hitEnemies('),src.indexOf('function hurtPlayer(')),ai=src.slice(src.indexOf('function enemiesUpdate('),src.indexOf('/* ---------- multiplayer (Fase 3)'));
 const ctx={$:()=>({value:'balanced'}),RPG,W,C,P,HV,progress,ENS:[e],NET:{on:false},isSolo:true,safe:()=>W.safe(P.x,P.z),H:W.H,fwd:()=>[-1,0],maxHp:()=>RPG.stats(progress).maxHp,saveSolo(){},applyProfile(){},rewardNotice(){count++},dmgNum(){},spark(){},conquest(){},pushPlayer(){},attachCreature(){},creaturePose(){},proceduralCreatureMotion(){},PERF:require('../public/performance'),releaseEnemyVisual(){},POL:{enemy(){}},time:0,wrapA:a=>a};
 const resize=src.slice(src.indexOf('function resizeSoloVitals('),src.indexOf('function notify('));
 const warn=src.slice(src.indexOf('function updateCreatureWarnings('),src.indexOf('function enemyRange('));
 vm.runInNewContext(resize+'\n'+hit+'\n'+warn+'\n'+ai+'\nthis.hitEnemies=hitEnemies;this.enemiesUpdate=enemiesUpdate;',ctx);
 ctx.hitEnemies(HV);assert.equal(e.state,'dead');
 for(let i=0;i<150;i++){ctx.enemiesUpdate(1/30);C.hit.clear();ctx.hitEnemies(HV);}
 assert.equal(count,1);assert.equal(progress.kills,1);assert.equal(progress.gold,def.gold);assert.equal(e.hp,0);assert.equal(e.state,'dead');
});

test('servidor lento: golpe atrasado ainda dá dano uma única vez; escudo frontal protege e quebra sem stamina',()=>{
 const {stepWorld,hurt,handle,close}=serverHooks();try{
  const e=monster(),msgs=[],p={id:1,x:e.px,z:e.z,dead:false,hp:100,stm:100,stT:0,inv:0,guard:false,yaw:-Math.PI/2,rpg:RPG.profile({level:10,inventory:{heavyIron:1,guardSword:1},equipment:{weapon:'heavyIron'}}),ws:{readyState:1,send:s=>msgs.push(JSON.parse(s))}},w={code:'combat',players:new Map([[1,p]]),ens:[e]};p.w=w;
  p.atk={d:RPG.attack(p.rpg,'l0'),t0:performance.now()/1000-2,hit:new Set(),yaw:p.yaw};
  stepWorld(w,1/30);assert.ok(e.hp<def.hp);assert.equal(p.atk,null);const n=msgs.filter(m=>m.t==='hit').length;stepWorld(w,1/30);assert.equal(msgs.filter(m=>m.t==='hit').length,n);
  assert.equal(RPG.equip(p.rpg,'guardSword'),true);p.hp=100;p.guard=true;p.gAt=performance.now()/1000-1;p.inv=0;p.stm=100;
  assert.equal(hurt(w,p,30,p.x-1,p.z),'block');assert.equal(p.hp,100);assert.ok(p.stm<100);
  p.stm=0;assert.equal(hurt(w,p,30,p.x-1,p.z),'gbreak');assert.equal(p.guard,false);assert.ok(p.hp<100);
  p.inv=0;p.stm=100;handle(p,{t:'guard',on:true,yaw:p.yaw});p.gAt=performance.now()/1000-1;
  assert.equal(hurt(w,p,20,p.x+1,p.z),'hit');assert.equal(p.guard,false);
 }finally{close()}
});

test('todos os spawns mantêm espécies e andares, afastados entre si e dos chefes',()=>{
 const layout=RPG.SPAWN_LAYOUT;assert.equal(layout.length,RPG.ALL_SPAWNS.length);
 for(let i=0;i<layout.length;i++){
  const [kind,x,z]=layout[i],orig=RPG.ALL_SPAWNS[i],d=RPG.MONSTERS[kind];assert.equal(kind,orig[0]);assert.equal(W.floor(x,z),W.floor(orig[1],orig[2]));
  assert.ok(W.free(x,z,d.r)&&!W.safe(x,z),kind);
  for(let j=0;j<i;j++){const [k,xx,zz]=layout[j];if(W.floor(x,z)!==W.floor(xx,zz))continue;assert.ok(Math.hypot(x-xx,z-zz)>=(d.boss||RPG.MONSTERS[k].boss?24:14)-.001,[kind,k,x,z,xx,zz]);}
 }
});
test('spawn protegido: espera jogador se afastar, intervalo de graça e sem ataques em massa',()=>{
 const e=monster();RPG.enemyHit(e,1000,20,0,0);RPG.enemyLifecycle(e,def.respawn+2,[{x:e.hx+1,z:e.hz,dead:false}]);assert.equal(e.hp,0);
 RPG.enemyLifecycle(e,.1,[{x:e.hx+50,z:e.hz,dead:false}]);assert.equal(e.state,'idle');assert.ok(e.spawnGrace>0);assert.equal(RPG.canEngage(e,[e],1,20),false);
 RPG.enemyLifecycle(e,4);assert.ok(RPG.canEngage(e,[e],1,1));
 const a=monster(),b=monster(),c=monster();a.targetId=b.targetId=1;c.state='idle';a.state='chase';b.state='idle';
 assert.equal(RPG.canEngage(c,[a,b,c],1,1),false);assert.equal(RPG.canEngage(c,[a,b,c],1,4),true);
 b.state='windup';assert.equal(RPG.canEngage(c,[a,b,c],1,20),false);assert.equal(RPG.canWindup(c,[a,b,c],1),false);
 b.state='chase';assert.equal(RPG.canWindup(c,[a,b,c],1),true);b.def={...def,boss:true};assert.equal(RPG.canWindup(c,[a,b,c],1),false);
 const [kind,x,z]=RPG.SPAWN_LAYOUT.find(s=>s[0]==='boar');Object.assign(a,{x,z,state:'idle'});Object.assign(c,{x,z,state:'idle'});RPG.separateEnemies([a,c]);assert.ok(Math.hypot(a.x-c.x,a.z-c.z)>0);assert.ok(W.free(a.x,a.z,a.r)&&W.free(c.x,c.z,c.r));
});
