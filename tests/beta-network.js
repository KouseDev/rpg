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
 try{await until(()=>out.includes('Aetherion Online em'));const gate=await join('Portal','reino'),giver=await join('Giver','reino'),hero=await join('Explorer','completo');assert.equal(giver.w.unlocked,3);gate.send({t:'portal'});assert.match((await until(()=>gate.last('notice'))).message,/Leão/);
  hero.send({t:'portal'});const tr=await until(()=>hero.last('travel'));assert.equal(tr.floor,4);assert.equal(tr.x,W.F4.x);assert.ok(W.safe(tr.x,tr.z));
  hero.send({t:'mv',x:W.F3.x,z:55,y:0,yaw:0,sp:4,a:'walk'});assert.ok(await until(()=>hero.last('tp')));
  giver.send({t:'npc',npc:'captain',id:'first_hunt',action:'accept'});assert.match((await until(()=>giver.last('notice'))).message,/Aproxime/);
  giver.send({t:'npc',npc:'solarCaptain',id:'lumina_intro',action:'accept'});await until(()=>giver.last('notice')?.message.includes('responsável'));
  giver.send({t:'npc',npc:'solarCaptain',id:'solar_intro',action:'repeat'});const profile=await until(()=>giver.last('profile')?.profile.quests.solar_intro.state==='active'&&giver.last('profile'));assert.equal(profile.profile.quests.solar_intro.completed,1);assert.equal(profile.profile.quests.solar_intro.count,0);
  giver.send({t:'npc',npc:'solarCaptain',id:'solar_intro',action:'claim'});await until(()=>giver.last('notice')?.message.includes('ainda não'));assert.equal(giver.last('profile').profile.gold,100);
  for(const c of cs)c.ws.close();await sleep(150);child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));const saved=JSON.parse(fs.readFileSync(file));assert.equal(saved['reino/giver'].rpg.quests.solar_intro.completed,1);assert.equal(saved['reino/giver'].rpg.quests.solar_intro.state,'active');assert.equal(saved['completo/explorer'].x,W.F4.x);assert.equal(saved['#world/reino'].unlocked,3);
 }finally{for(const c of cs)if(c.ws.readyState===1)c.ws.close();if(child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}fs.rmSync(dir,{recursive:true,force:true})}
});
test('actual server award logic: higher bosses unlock in order, persist and award only once per spawn',()=>{
 const file=path.join(__dirname,'../server.js'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-beta-award-')),save=path.join(dir,'chars.json'),req=createRequire(file),mod={exports:{}};
 const c={require:req,module:mod,__dirname:path.dirname(file),process:{env:{DATA_FILE:save}},performance,console,Buffer,setInterval:()=>({unref(){}}),setTimeout:()=>({unref(){}})};
 try{vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nmodule.exports.hooks={getWorld,award};',c,{filename:file});const {getWorld,award}=mod.exports.hooks,w=getWorld('beta'),other=getWorld('other');
  function kill(type){const d=R.MONSTERS[type],e={type,def:d,hp:0,state:'dead',defeated:true,rewarded:false,contributors:new Set()};award(w,e,null);award(w,e,null);assert.equal(e.rewarded,true);}
  kill('luminaBoss');assert.equal(w.unlocked,1);kill('warden');assert.equal(w.unlocked,2);kill('luminaBoss');assert.equal(w.unlocked,3);kill('solarBoss');assert.equal(w.unlocked,4);kill('vesperBoss');assert.equal(w.completed,true);assert.equal(other.unlocked,1);const saved=JSON.parse(fs.readFileSync(save));assert.equal(saved['#world/beta'].unlocked,4);assert.equal(saved['#world/beta'].completed,true);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
