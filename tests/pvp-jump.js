'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),net=require('node:net'),{spawn}=require('node:child_process'),WS=require('ws'),R=require('../public/rpg'),W=R.WORLD;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=5000){const end=Date.now()+ms;while(Date.now()<end){const result=fn();if(result)return result;await sleep(20)}throw Error('timeout')}
function field(){for(let z=40;z<235;z+=3)for(let x=-230;x<230;x+=3){if(W.floor(x,z)!==1||W.safe(x,z)||W.safe(x+1.4,z)||!W.clearSegment(x,z,x+1.4,z,.6)||R.SPAWN_LAYOUT.some(e=>Math.hypot(e[1]-x,e[2]-z)<25))continue;return [x,z]}throw Error('sem campo')}
test('balanceamento: XP em escala, armadura gradual, chefes fortes e dano PvP limitado',()=>{
 const low=R.profile(),high=R.profile({level:45,inventory:{vesperBlade:1,vesperArmor:1},equipment:{weapon:'vesperBlade',armor:'vesperArmor'}});
 for(const [id,m] of Object.entries(R.MONSTERS)){assert.ok(m.hp>=45&&m.damage>=10&&m.xp>0,id);if(!m.boss)assert.ok(m.xp<=Math.max(30,R.required(m.level)*.32),id);}
 assert.ok(R.MONSTERS.vesperBoss.hp>R.MONSTERS.warden.hp);assert.ok(R.damageTaken(high,100)<100&&R.damageTaken(high,100)>=38);assert.ok(R.pvpDamage(high,low,9999)<=22);
 const novice=R.reward(low,'boar',()=>1),veteran=R.reward(high,'boar',()=>1);assert.ok(novice.xp>veteran.xp);
});
test('pulo compartilhado: duas impulsões, terceiro negado, retorno ao chão',()=>{
 const j=R.jumpState();assert.ok(R.jumpStart(j));assert.equal(R.jumpStart(j),false);for(let i=0;i<25;i++)R.jumpStep(j,1/120);
 assert.ok(R.jumpStart(j));assert.equal(j.count,2);for(let i=0;i<30;i++)R.jumpStep(j,1/120);assert.ok(j.height>1.5);assert.equal(R.jumpStart(j),false);
 for(let i=0;i<150;i++)R.jumpStep(j,1/120);assert.deepEqual(j,R.jumpState());assert.ok(R.jumpStart(j));
});
test('rede real: fogo amigo fora da cidade e pulo duplo autoritativo sem XP PvP',{timeout:18000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-pvp-')),file=path.join(dir,'chars.json'),server=net.createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;await new Promise(r=>server.close(r));
 const [x,z]=field(),salt=crypto.randomBytes(16),hash=crypto.scryptSync('test1234',salt,32).toString('hex'),record=(x,z)=>({salt:salt.toString('hex'),hash,x,z,rpg:R.profile()});
 fs.writeFileSync(file,JSON.stringify({'beta/um':record(x,z),'beta/dois':record(x+1.4,z),'beta/tres':record(0,0),'beta/quatro':record(0,1.4)}));
 const child=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:String(port),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',d=>log+=d);child.stderr.on('data',d=>log+=d);const clients=[];
 async function join(name){const ws=new WS('ws://127.0.0.1:'+port),rx=[];clients.push(ws);ws.on('message',b=>rx.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});const send=m=>ws.send(JSON.stringify(m));send({t:'join',name,pass:'test1234',world:'beta',version:R.VERSION});const w=await until(()=>rx.find(m=>m.t==='welcome'));return {send,rx,w,last:t=>rx.findLast(m=>m.t===t)};}
 try{
  await until(()=>log.includes('Aetherion Online em'));const a=await join('Um'),b=await join('Dois'),c=await join('Tres'),d=await join('Quatro');await sleep(1300);
  const yaw=Math.atan2(b.w.x-a.w.x,b.w.z-a.w.z);a.send({t:'atk',k:'l0',yaw});const hit=await until(()=>b.rx.find(m=>m.t==='hurt'&&m.by===a.w.id&&m.id===b.w.id));
  assert.ok(hit.pvp&&hit.dmg>0&&hit.dmg<=22);await sleep(800);assert.equal(b.rx.filter(m=>m.t==='hurt'&&m.by===a.w.id&&m.id===b.w.id).length,1);assert.ok(b.last('s').me[0]<100);assert.ok(!a.rx.some(m=>m.t==='profile'&&m.reward));
  c.send({t:'atk',k:'l0',yaw:Math.atan2(d.w.x-c.w.x,d.w.z-c.w.z)});await sleep(600);assert.equal(d.last('s').me[0],100);
  a.send({t:'jump'});assert.equal((await until(()=>a.rx.find(m=>m.t==='jumpAck'))).count,1);await sleep(230);a.send({t:'jump'});await until(()=>a.rx.find(m=>m.t==='jumpAck'&&m.count===2&&!m.denied));a.send({t:'jump'});assert.ok(await until(()=>a.rx.find(m=>m.t==='jumpAck'&&m.denied)));
  await until(()=>a.rx.find(m=>m.t==='s'&&m.me[4]===2&&m.me[3]>1.5));await until(()=>a.last('s').me[4]===0);
  a.send({t:'mv',x:a.w.x,z:a.w.z,y:90,yaw:0,sp:0,a:'idle'});await sleep(180);assert.ok(Math.abs(a.last('s').p.find(p=>p[0]===a.w.id)[2]-W.walkHeight(a.w.x,a.w.z))<.05);
 }finally{for(const ws of clients)ws.close();child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));fs.rmSync(dir,{recursive:true,force:true})}
});
