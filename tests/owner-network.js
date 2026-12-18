'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),net=require('net'),{spawn}=require('child_process'),WS=require('ws'),R=require('../public/rpg');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,ms=7000){const end=Date.now()+ms;while(Date.now()<end){const v=fn();if(v)return v;await sleep(20)}throw Error('tempo esgotado')}
async function port(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const n=s.address().port;await new Promise(r=>s.close(r));return n}
test('painel privado: autenticação separada, validações, isolamento, persistência e perda da permissão na reconexão',{timeout:26000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-owner-')),file=path.join(dir,'chars.json'),p=await port(),key=crypto.randomBytes(32).toString('hex');
 const child=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:String(p),DATA_FILE:file,AETHERION_OWNER_NAME:'Dono',AETHERION_OWNER_WORLD:'beta',AETHERION_OWNER_KEY:key},stdio:['ignore','pipe','pipe']});
 let out='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>out+=d);const clients=[];
 async function join(name,world='beta',version=R.VERSION){const ws=new WS('ws://127.0.0.1:'+p),messages=[];clients.push(ws);ws.on('message',b=>messages.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});const send=m=>ws.send(JSON.stringify(m));send({t:'join',name,pass:'test1234',world,version});const welcome=await wait(()=>messages.find(m=>m.t==='welcome'));return {ws,messages,send,welcome};}
 async function request(a,m,type){const start=a.messages.length;a.send(m);return wait(()=>a.messages.slice(start).find(x=>x.t===type));}
 async function action(a,m){const v=await request(a,{t:'ownerAction',...m},'ownerResult');await sleep(390);return v;}
 try{
  await wait(()=>out.includes('Aetherion Online em'));const owner=await join('Dono'),friend=await join('Amigo'),other=await join('Dono','outro');
  assert.equal(owner.welcome.ownerAvailable,true);assert.equal(friend.welcome.ownerAvailable,false);assert.equal(other.welcome.ownerAvailable,false);
  assert.equal((await action(owner,{action:'gold',amount:9000})).ok,false);
  assert.equal((await request(friend,{t:'ownerAuth',key},'ownerState')).unlocked,false);
  assert.equal((await request(other,{t:'ownerAuth',key},'ownerState')).unlocked,false);
  assert.equal((await action(friend,{action:'level',level:50,ownerUnlocked:true})).ok,false);
  assert.equal((await request(owner,{t:'ownerAuth',key:'x'.repeat(64)},'ownerState')).unlocked,false);
  await sleep(2050);
  assert.equal((await request(owner,{t:'ownerAuth',key},'ownerState')).unlocked,true);
  assert.equal((await action(owner,{action:'gold',amount:5000})).ok,true);
  assert.equal((await action(owner,{action:'gold',amount:-5000})).ok,false);
  assert.equal((await action(owner,{action:'level',level:1000})).ok,false);
  assert.equal((await action(owner,{action:'item',item:'__proto__',equip:true})).ok,false);
  assert.equal((await action(owner,{action:'level',level:35,target:other.welcome.id})).ok,false);
  assert.equal((await action(owner,{action:'level',level:50})).ok,true);
  assert.equal((await action(owner,{action:'item',item:'guardSword',equip:true})).ok,true);
  const pp=owner.messages.findLast(m=>m.t==='profile').profile;
  assert.equal(owner.messages.findLast(m=>m.t==='profile').stamina,345);assert.equal(owner.messages.findLast(m=>m.t==='s').me[1],345);assert.equal(pp.level,50);assert.equal(pp.gold,5000);assert.equal(pp.equipment.weapon,'guardSword');assert.equal(pp.inventory.guardSword,1);
  assert.ok(!friend.messages.some(m=>m.t==='profile'||m.t==='ownerResult'&&m.ok===true||m.t==='ownerRoster'));
  const roster=owner.messages.findLast(m=>m.t==='ownerRoster');assert.deepEqual(roster.players.map(p=>p.name).sort(),['Amigo','Dono']);
  assert.equal((await action(owner,{action:'level',level:12,target:friend.welcome.id})).ok,true);
  assert.equal((await action(owner,{action:'gold',amount:200,target:friend.welcome.id})).ok,true);
  assert.equal(friend.messages.findLast(m=>m.t==='profile').stamina,155);assert.equal(friend.messages.findLast(m=>m.t==='s').me[1],155);assert.equal(friend.messages.findLast(m=>m.t==='profile').profile.level,12);
  assert.equal(friend.messages.findLast(m=>m.t==='profile').profile.gold,200);assert.ok(!friend.messages.some(m=>m.t==='ownerRoster'));
  const saved=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(saved['beta/dono'].rpg.gold,5000);assert.equal(saved['beta/dono'].rpg.level,50);assert.equal(saved['beta/dono'].rpg.equipment.weapon,'guardSword');assert.equal(saved['beta/amigo'].rpg.gold,200);assert.ok(!JSON.stringify(saved).includes(key));
  assert.equal((await request(owner,{t:'ownerLock'},'ownerState')).unlocked,false);
  assert.equal((await action(owner,{action:'gold',amount:10})).ok,false);
  owner.ws.close();await wait(()=>friend.messages.find(m=>m.t==='leave'&&m.id===owner.welcome.id));const again=await join('Dono');
  assert.equal(again.welcome.profile.gold,5000);assert.equal(again.welcome.profile.level,50);assert.equal(again.welcome.stamina,345);assert.equal((await action(again,{action:'gold',amount:10})).ok,false);
  again.ws.close();await wait(()=>friend.messages.find(m=>m.t==='leave'&&m.id===again.welcome.id));
  // Changed service positions and collision require a current client, rather than
  // letting older players interact with an invisible/relocated shopkeeper.
  const legacy=new WS('ws://127.0.0.1:'+p),oldMessages=[];clients.push(legacy);legacy.on('message',b=>oldMessages.push(JSON.parse(b)));await new Promise((r,j)=>{legacy.once('open',r);legacy.once('error',j)});
  legacy.send(JSON.stringify({t:'join',name:'Dono',pass:'test1234',world:'beta',version:'0.8.1'}));const rejected=await wait(()=>oldMessages.find(m=>m.t==='err'));assert.match(rejected.message||rejected.msg,/Versão incompatível/);assert.ok(!oldMessages.some(m=>m.t==='welcome'));
  const restored=await join('Dono');assert.equal(restored.welcome.stamina,345);assert.equal(restored.welcome.profile.gold,5000);
  assert.ok(!out.includes(key));
 }finally{for(const ws of clients)ws.close();child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));fs.rmSync(dir,{recursive:true,force:true})}
});
