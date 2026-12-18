'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),net=require('node:net'),vm=require('node:vm'),{createRequire}=require('node:module'),{spawn}=require('node:child_process'),WS=require('ws'),R=require('../public/rpg'),W=R.WORLD;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));async function until(fn,ms=8000){const end=Date.now()+ms;while(Date.now()<end){const v=fn();if(v)return v;await sleep(20)}throw Error('Timed out')}
async function port(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p}
test('actual server: new floors, portal gates, persisted repeat quest and correct giver',{timeout:30000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-beta-')),file=path.join(dir,'chars.json'),p=await port(),salt=crypto.randomBytes(16),hash=crypto.scryptSync('teste123',salt,32).toString('hex');
 const rec=(x,z,profile)=>({salt:salt.toString('hex'),hash,x,z,rpg:profile});
 const progress=R.profile({level:30,gold:100,quests:{solar_intro:{state:'claimed',count:6}}});
 fs.writeFileSync(file,JSON.stringify({'#world/reino':{unlocked:3},'#world/completo':{unlocked:4},'reino/portal':rec(...W.F3.next,progress),'reino/giver':rec(R.NPCS.solarCaptain.x,R.NPCS.solarCaptain.z,progress),'completo/explorer':rec(...W.F3.next,R.profile({level:45}))}));
 const child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(p),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let out='';child.stdout.on('data',b=>out+=b);child.stderr.on('data',b=>out+=b);const cs=[];
 async function join(name,world){const ws=new WS('ws://127.0.0.1:'+p),rx=[],c={ws,rx,send:m=>ws.send(JSON.stringify(m)),last:t=>rx.findLast(m=>m.t===t)};cs.push(c);ws.on('message',b=>rx.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});c.send({t:'join',name,world,pass:'teste123',version:R.VERSION});c.w=await until(()=>c.last('welcome'));return c}
 try{await until(()=>out.includes('Aetherion Online em'));const gate=await join('Portal','reino'),giver=await join('Giver','reino'),hero=await join('Explorer','completo');assert.equal(giver.w.unlocked,3);const fresh=await join('Novato','reino');assert.equal(fresh.w.unlocked,1);gate.send({t:'portal'});assert.match((await until(()=>gate.last('notice'))).message,/Arconte da Aurora/);
  hero.send({t:'portal'});const tr=await until(()=>hero.last('travel'));assert.equal(tr.floor,4);assert.equal(tr.x,W.F4.x);assert.ok(W.safe(tr.x,tr.z));
  hero.send({t:'mv',x:W.F3.x,z:55,y:0,yaw:0,sp:4,a:'walk'});assert.ok(await until(()=>hero.last('tp')));
  giver.send({t:'npc',npc:'captain',id:'first_hunt',action:'accept'});assert.match((await until(()=>giver.last('notice'))).message,/Aproxime/);
  giver.send({t:'npc',npc:'solarCaptain',id:'lumina_intro',action:'accept'});await until(()=>giver.last('notice')?.message.includes('responsável'));
  giver.send({t:'npc',npc:'solarCaptain',id:'solar_intro',action:'repeat'});const profile=await until(()=>giver.last('profile')?.profile.quests.solar_intro.state==='active'&&giver.last('profile'));assert.equal(profile.profile.quests.solar_intro.completed,1);assert.equal(profile.profile.quests.solar_intro.count,0);
  giver.send({t:'npc',npc:'solarCaptain',id:'solar_intro',action:'claim'});await until(()=>giver.last('notice')?.message.includes('ainda não'));assert.equal(giver.last('profile').profile.gold,100);
  for(const c of cs)c.ws.close();await sleep(150);child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));const saved=JSON.parse(fs.readFileSync(file));assert.equal(saved['reino/giver'].rpg.quests.solar_intro.completed,1);assert.equal(saved['reino/giver'].rpg.quests.solar_intro.state,'active');assert.equal(saved['completo/explorer'].x,W.F4.x);assert.equal(saved['#world/reino'].unlocked,3);
 }finally{for(const c of cs)if(c.ws.readyState===1)c.ws.close();if(child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}fs.rmSync(dir,{recursive:true,force:true})}
});
test('actual server award: only nearby contributors unlock, bosses in order and once per spawn',()=>{
 const file=path.join(__dirname,'../server.js'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-beta-award-')),save=path.join(dir,'chars.json'),req=createRequire(file),mod={exports:{}};
 const c={require:req,module:mod,__dirname:path.dirname(file),process:{env:{DATA_FILE:save}},performance,console,Buffer,setInterval:()=>({unref(){}}),setTimeout:()=>({unref(){}})};
 try{vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nmodule.exports.hooks={getWorld,award,DB};',c,{filename:file});const {getWorld,award,DB}=mod.exports.hooks,w=getWorld('beta');
  function player(id){const key='beta/'+id,rx=[],p={id,key,rpg:R.profile(),unlocked:1,completed:false,hp:100,x:0,z:43,dead:false,ws:{readyState:1,send:s=>rx.push(JSON.parse(s))},rx};DB[key]={};w.players.set(id,p);return p;}
  const hero=player(1),friend=player(2),spectator=player(3),absent=player(4);
  function kill(type,floor){const d=R.MONSTERS[type],[x,z]=W.FLOORS[floor].boss;for(const p of [hero,friend,spectator]){p.x=x;p.z=z;}absent.x=0;absent.z=0;
   const e={type,def:d,hp:0,state:'dead',defeated:true,rewarded:false,x,z,contributors:new Set([1,2,4])};award(w,e,hero);const gold=hero.rpg.gold;award(w,e,hero);assert.equal(hero.rpg.gold,gold);assert.equal(e.rewarded,true);}
  kill('luminaBoss',2);assert.equal(hero.unlocked,1);kill('warden',1);assert.equal(hero.unlocked,2);assert.equal(friend.unlocked,2);assert.equal(spectator.unlocked,1);assert.equal(absent.unlocked,1);
  kill('luminaBoss',2);assert.equal(hero.unlocked,3);kill('solarBoss',3);assert.equal(hero.unlocked,4);kill('vesperBoss',4);assert.equal(hero.unlocked,5);assert.equal(hero.completed,false);kill('thalorBoss',5);assert.equal(hero.unlocked,6);kill('nharisBoss',6);assert.equal(hero.unlocked,7);kill('noctharBoss',7);assert.equal(hero.completed,true);assert.equal(friend.completed,true);assert.equal(spectator.rx.length,0);
  const saved=JSON.parse(fs.readFileSync(save));assert.equal(saved['beta/1'].unlocked,7);assert.equal(saved['beta/2'].completed,true);assert.equal(saved['beta/3'].unlocked,undefined);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
