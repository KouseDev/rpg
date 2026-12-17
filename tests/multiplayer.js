'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),net=require('node:net');
const {spawn}=require('node:child_process'),WS=require('ws'),RPG=require('../public/rpg');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,timeout=5000){const end=Date.now()+timeout;while(Date.now()<end){const v=fn();if(v)return v;await sleep(25)}throw new Error('Tempo esgotado aguardando condição')}
async function port(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p}
function client(url){return new Promise((resolve,reject)=>{const ws=new WS(url),c={ws,rx:[],send:m=>ws.send(JSON.stringify(m))};ws.on('message',b=>c.rx.push(JSON.parse(b)));ws.on('error',reject);ws.on('open',()=>resolve(c))})}
const latest=(c,type)=>c.rx.findLast(m=>m.t===type);
test('multiplayer: migração, recompensa de combate, itens, isolamento e persistência', {timeout:45000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-v04-')),file=path.join(dir,'chars.json'),p=await port(),url='ws://127.0.0.1:'+p;
 const salt=crypto.randomBytes(16),hash=crypto.scryptSync('teste123',salt,32).toString('hex');
 // Fixture de personagem anterior com uma arma ainda bloqueada por nível.
 fs.writeFileSync(file,JSON.stringify({'teste/heroi':{salt:salt.toString('hex'),hash,x:0,z:0,rpg:{...RPG.profile(),xp:60,inventory:{training:1,cloth:1,iron:1,potion:3}}},'teste/legado':{salt:salt.toString('hex'),hash,x:0,z:0}}));
 let child;const clients=[];
 const stop=async()=>{for(const c of clients)if(c.ws.readyState===1)c.ws.close();if(child&&child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}};
 const start=async()=>{child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(p),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);await waitFor(()=>output.includes('Aetherion Online em'));};
 const join=async(name,world='teste')=>{const c=await client(url);clients.push(c);c.send({t:'join',name,pass:'teste123',world});const w=await waitFor(()=>latest(c,'welcome'));return {c,w}};
 try{
  await start();const {c,w}=await join('Heroi');const {c:friend,w:fw}=await join('Legado');const {c:other}=await join('Outro','isolado');
  assert.equal(fw.profile.inventory.potion,3);assert.equal(fw.profile.level,1);
  const snap=await waitFor(()=>latest(c,'s'));assert.equal(snap.e.length,RPG.ALL_SPAWNS.length);assert.equal(new Set(snap.e.map(e=>e[6])).size,Object.keys(RPG.MONSTERS).length);assert.equal(snap.p.length,2);assert.equal((await waitFor(()=>latest(other,'s'))).p.length,1);
  c.send({t:'equip',id:'iron'});c.send({t:'profile',profile:{level:30,gold:90000}});await sleep(200);assert.equal(latest(c,'profile'),undefined);
  async function go(tx,tz){for(let i=0;i<100;i++){const me=latest(c,'s').p.find(a=>a[0]===w.id),dx=tx-me[1],dz=tz-me[3],d=Math.hypot(dx,dz);if(d<.12)return;const step=Math.min(.85,d);c.send({t:'mv',x:me[1]+dx/d*step,z:me[3]+dz/d*step,y:0,yaw:Math.atan2(dx,dz),sp:6,a:'run'});await sleep(100)}throw Error('Caminho bloqueado: '+tx+','+tz)}
  await go(-1,8);await go(1,10);await go(0,26);
  let x=0,z=0;const end=Date.now()+20000;let lastAtk=0;
  while(Date.now()<end&&!latest(c,'profile')?.reward){
   const state=latest(c,'s'),me=state.p.find(a=>a[0]===w.id);x=me[1];z=me[3];if(me[7]<=0){c.send({t:'rez'});await sleep(150);continue}
   const enemy=state.e.filter(e=>e[6]==='boar'&&e[3]!=='dead').sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))[0];
   if(!enemy)break;
   const dx=enemy[0]-x,dz=enemy[1]-z,d=Math.hypot(dx,dz)||.01,yaw=Math.atan2(dx,dz);
   const step=d>2.2||RPG.CITY.safe(x,z)?Math.min(.85,d):0;
   c.send({t:'mv',x:x+dx/d*step,z:z+dz/d*step,y:0,yaw,sp:step?6:0,a:'run'});
   if(d<3.1&&!RPG.CITY.safe(x,z)&&Date.now()-lastAtk>1150&&state.me[1]>=25){c.send({t:'atk',k:'hv',yaw});lastAtk=Date.now()}
   await sleep(100);
  }
  const reward=await waitFor(()=>latest(c,'profile')?.reward&&latest(c,'profile'));assert.equal(reward.profile.level,2);assert.equal(reward.profile.gold,8);assert.equal(reward.profile.kills,1);assert.equal(reward.profile.inventory.meat,1);
  c.send({t:'equip',id:'iron'});await waitFor(()=>latest(c,'profile')?.profile.equipment.weapon==='iron');
  assert.equal(latest(other,'profile'),undefined);
  const appearance={...RPG.appearance(),body:1,outfit:1,skin:3,hair:4,style:2,cloth:2,eyes:3,accessory:2};
  c.send({t:'appearance',appearance});await waitFor(()=>latest(c,'profile')?.profile.appearance.hair===4);
  const remote=await waitFor(()=>latest(friend,'s')?.p.find(p=>p[0]===w.id&&p[11]?.hair===4));
  assert.deepEqual(remote[11],appearance);assert.equal(remote[10],'cloth');
  await stop();await start();
  const {c:again,w:restored}=await join('Heroi');assert.equal(restored.profile.level,2);assert.equal(restored.profile.gold,8);assert.equal(restored.profile.equipment.weapon,'iron');assert.equal(restored.profile.kills,1);assert.equal(restored.profile.inventory.meat,1);assert.deepEqual(restored.profile.appearance,appearance);
  assert.equal((await waitFor(()=>latest(again,'s'))).me[2],112);
 }finally{await stop();fs.rmSync(dir,{recursive:true,force:true})}
});
