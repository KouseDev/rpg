'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),T=require('three'),W=R.WORLD,WEAP=require('../public/weapons');
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('node:crypto'),net=require('node:net'),{spawn}=require('node:child_process'),WS=require('ws');
const make=(weapon,level=50)=>R.profile({level,inventory:{[weapon]:1},equipment:{weapon}});
test('artes: 7 estilos, quatro habilidades distintas, nível, arma equipada e consumo válidos',()=>{
 const ids=['training','hunterBow','thiefDaggers','heavyIron','twinDawn','oakStaff','willowScepter'];
 assert.equal(Object.keys(R.STYLES).length,7);
 const names=new Set();
 for(const weapon of ids){const p=make(weapon),style=R.styleOf(p);
  for(const key of R.SKILL_KEYS){const info=R.skillInfo(p,key),d=R.attack(p,key);assert.ok(d.skill&&d.style===style&&d.targets>=1&&d.targets<=5&&d.cooldown>=4&&d.cooldown<=R.MAX_COOLDOWN&&d.w>0&&d.r>0);
   assert.ok(d.mana>0||d.c>0);assert.ok(!names.has(info.name));names.add(info.name);
   if(info.level>1){const novice=make(weapon,Math.max(R.ITEMS[weapon].level,1));if(novice.level<info.level)assert.equal(R.attack(novice,key),null);}
  }
 }
 assert.equal(R.attack(make('training',1),'s1'),null);assert.equal(R.attack(make('training'),'fake'),null);
 const mage=make('oakStaff',8);assert.equal(R.attack(mage,'l1'),null);assert.ok(R.attack(mage,'l0').mana>0);
 assert.equal(R.bowShot(mage,'l0',9),null);assert.equal(R.stats(mage).maxMana,108);assert.equal(R.restoreMana(mage,999),108);assert.equal(R.restoreMana(mage,-99),0);
 const stamp=1700000000000,d=R.restoreCooldowns({s1:stamp+9000,s2:Infinity,exploit:stamp+999999},stamp);assert.equal(R.cooldownLeft(d,'s1',stamp),9);assert.equal(R.cooldownLeft(d,'s2',stamp),0);assert.equal(d.exploit,undefined);
 assert.equal(R.cooldownLeft(d,'s1',stamp+10000),0);
 const buy=R.profile({gold:35});assert.ok(R.trade(buy,'smith','oakStaff','buy').ok&&R.equip(buy,'oakStaff'));assert.equal(R.styleOf(buy),'mage');assert.equal(buy.gold,0);assert.equal(R.profile(JSON.parse(JSON.stringify(buy))).equipment.weapon,'oakStaff');
 for(const id of Object.keys(R.ITEMS).filter(id=>R.ITEMS[id].style==='mage')){const mesh=WEAP.classWeapon('mage',id);assert.ok(mesh);assert.ok(new T.Box3().setFromObject(mesh).getSize(new T.Vector3()).y>1.4);assert.equal(WEAP.classWeapon('mage',id,true),null);}
});
test('projétil mágico: primeira criatura, sem atravessar parede, atacar dentro da cidade ou atingir ninho morto',()=>{
 const p=make('oakStaff'),d=R.attack(p,'s1'),e=(x,z,state='idle')=>({x,z,hp:60,r:.6,state,defeated:false});
 const [x,z]=[0,40],close=e(x,z+4),far=e(x,z+10);assert.ok(W.clearSegment(x,z,x,z+10,.12));
 assert.deepEqual(R.attackTargets([far,close,e(x,z+1,'dead')],x,z,0,d,new Set()).map(a=>a.e),[close]);
 assert.equal(R.attackTargets([close],x,z,Math.PI,d,new Set()).length,0);assert.equal(R.attackTargets([close],0,0,0,d,new Set()).length,0);
 assert.equal(R.attackTargets([e(W.F2.x,z)],x,z,0,d,new Set()).length,0);
 const pulse=R.attack(p,'s2');assert.equal(pulse.targets,3);assert.ok(!R.isProjectile(pulse));assert.ok(R.singleStrike(pulse));
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=5500){let stop=Date.now()+ms;while(Date.now()<stop){let r=fn();if(r)return r;await sleep(20);}throw Error('tempo esgotado');}
function field(){for(let z=40;z<235;z+=3)for(let x=-230;x<230;x+=3){if(W.floor(x,z)!==1||W.safe(x,z)||W.safe(x,z+9)||!W.clearSegment(x,z,x,z+9,.6)||R.SPAWN_LAYOUT.some(e=>Math.hypot(e[1]-x,e[2]-z)<32))continue;return [x,z]}throw Error('sem campo')}
test('rede: mago real, mana autoritativa, primeiro corpo, recarga após reconexão e ataques falsos recusados',{timeout:23000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-arts-')),file=path.join(dir,'save.json'),socket=net.createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const [x,z]=field(),salt=crypto.randomBytes(16),hash=crypto.scryptSync('test1234',salt,32).toString('hex'),rec=(x,z,rpg,mana)=>({salt:salt.toString('hex'),hash,x,z,rpg,mana});
 fs.writeFileSync(file,JSON.stringify({'arts/mago':rec(x,z,make('oakStaff',8),75),'arts/alvo':rec(x,z+4,R.profile()),'arts/outro':rec(x,z+8,R.profile()),'arts/novato':rec(0,0,R.profile()),'arts/semenergia':rec(x+1.5,z,make('oakStaff',2),0)}));
 const child=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:String(port),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',d=>log+=d);child.stderr.on('data',d=>log+=d);const clients=[];
 async function join(name){const ws=new WS('ws://127.0.0.1:'+port),rx=[];clients.push(ws);ws.on('message',b=>rx.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});const send=m=>ws.send(JSON.stringify(m));send({t:'join',name,pass:'test1234',world:'arts',version:R.VERSION});const w=await until(()=>rx.find(m=>m.t==='welcome'));return {ws,send,rx,w,res:req=>rx.find(m=>m.t==='castResult'&&m.req===req)};}
 try{
  await until(()=>log.includes('Aetherion Online em'));const a=await join('Mago'),b=await join('Alvo'),c=await join('Outro'),n=await join('Novato'),low=await join('Semenergia');
  assert.equal(a.w.mana,75);assert.equal(a.w.profile.equipment.weapon,'oakStaff');
  n.send({t:'atk',k:'s1',yaw:0,req:1,level:50});assert.equal((await until(()=>n.res(1))).ok,false);
  low.send({t:'atk',k:'s1',yaw:0,req:1,mana:10000});assert.equal((await until(()=>low.res(1))).ok,false);
  a.send({t:'atk',k:'s1',yaw:0,req:1,mana:99999,damage:99999,cooldown:0,style:'dual'});
  const cast=await until(()=>a.res(1));assert.equal(cast.ok,true);assert.ok(cast.mana<75&&cast.cooldowns[0]>5);
  const fx=await until(()=>b.rx.find(m=>m.t==='castFx'&&m.id===a.w.id));assert.equal(fx.kind,'orb');assert.equal(fx.range,15);
  let hurt=await until(()=>b.rx.find(m=>m.t==='hurt'&&m.by===a.w.id&&m.id===b.w.id));assert.ok(hurt.dmg>0&&hurt.dmg<=22);
  assert.ok(!c.rx.some(m=>m.t==='hurt'&&m.by===a.w.id&&m.id===c.w.id));
  await sleep(900);a.send({t:'atk',k:'s1',yaw:0,req:2});assert.equal((await until(()=>a.res(2))).ok,false);
  // Reconnect within the same cooldown; progress, mana and the deadline persist.
  a.ws.close();await until(()=>b.rx.some(m=>m.t==='leave'&&m.id===a.w.id));const again=await join('Mago');assert.ok(again.w.cooldowns[0]>0&&again.w.mana<108);
  again.send({t:'atk',k:'s1',yaw:0,req:3});assert.equal((await until(()=>again.res(3))).ok,false);
  again.send({t:'atk',k:'l2',yaw:0,req:4});assert.equal((await until(()=>again.res(4))).ok,false);
  assert.equal(again.w.profile.gold,0);
  assert.ok(!a.rx.some(m=>m.t==='profile'&&m.reward));
 }finally{for(const w of clients)w.close();if(child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));}fs.rmSync(dir,{recursive:true,force:true})}
});
