'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),net=require('node:net');
const {spawn}=require('node:child_process'),WS=require('ws'),R=require('../public/rpg'),W=R.WORLD;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=5000){const end=Date.now()+ms;while(Date.now()<end){const v=fn();if(v)return v;await sleep(25)}throw Error('Tempo esgotado')}
async function port(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p}
test('conquista: derrota real do chefe de Aetheria libera somente o combatente; espectadores e outros mundos continuam bloqueados',{timeout:75000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-floors-')),file=path.join(dir,'chars.json'),p=await port(),salt=crypto.randomBytes(16),hash=crypto.scryptSync('teste123',salt,32).toString('hex'),record=(x,z,rpg)=>({salt:salt.toString('hex'),hash,x,z,rpg});
 const champion=R.profile({level:30,inventory:{training:1,cloth:1,eclipse:1,stone:1,potion:80},equipment:{weapon:'eclipse',armor:'stone'}});
 fs.writeFileSync(file,JSON.stringify({'conquista/hero':record(W.BOSS[0],W.BOSS[1]-4,champion),'conquista/amigo':record(...W.PORTAL,R.profile()),'outro/amigo':record(...W.PORTAL,R.profile())}));
 let child;const clients=[];
 async function start(){child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(p),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);await until(()=>output.includes('Aetherion Online em'))}
 async function stop(){for(const c of clients)if(c.ws.readyState===1)c.ws.close();if(child&&child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}}
 async function join(name,world='conquista'){const ws=new WS('ws://127.0.0.1:'+p),rx=[],c={ws,rx,last:t=>rx.findLast(m=>m.t===t),send:m=>ws.send(JSON.stringify(m))};clients.push(c);ws.on('message',b=>{rx.push(JSON.parse(b));if(rx.length>1000)rx.shift()});await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});c.send({t:'join',name,world,pass:'teste123',version:R.VERSION});c.w=await until(()=>c.last('welcome'));return c}
 try{
  await start();const hero=await join('Hero'),friend=await join('Amigo'),other=await join('Amigo','outro');
  assert.equal(friend.w.unlocked,1);friend.send({t:'portal'});await until(()=>friend.last('notice')?.message.includes(R.MONSTERS.warden.name));
  friend.send({t:'mv',x:W.F2.x,z:W.F2.landing[1],y:0,sp:5,yaw:0,a:'run'});await until(()=>friend.last('tp'));assert.equal(friend.last('travel'),undefined);
  // Attack using the real server combat rules. No direct damage or admin unlock.
  let lastAtk=-1e10,lastPotion=-1e10;const deadline=Date.now()+47000;
  while(Date.now()<deadline&&!hero.last('conquest')){
   const s=hero.last('s'),m=s?.p.find(r=>r[0]===hero.w.id),e=s?.e.find(r=>r[6]==='warden');if(!m||!e){await sleep(100);continue}
   assert.ok(m[7]>0,'o combatente não deveria morrer neste teste de nível 30');
   const dx=e[0]-m[1],dz=e[1]-m[3],d=Math.hypot(dx,dz)||.01,yaw=Math.atan2(dx,dz),step=d>2.65?Math.min(.65,d-2.45):0;
   hero.send({t:'mv',x:m[1]+dx/d*step,z:m[3]+dz/d*step,y:m[2],sp:step?6:0,yaw,a:step?'run':'idle'});
   if(d<4.0&&Date.now()-lastAtk>1030&&s.me[1]>=25){hero.send({t:'atk',k:'hv',yaw});lastAtk=Date.now()}
   if(m[7]<320&&Date.now()-lastPotion>8200){hero.send({t:'potion'});lastPotion=Date.now()}
   await sleep(100);
  }
  assert.equal(hero.last('conquest')?.unlocked,2,'derrota real do chefe de Aetheria');assert.equal(friend.last('conquest'),undefined);assert.equal(friend.last('s').unlocked,1);assert.equal(other.last('conquest'),undefined);assert.equal(other.last('s').unlocked,1);
  const reward=await until(()=>hero.last('profile')?.reward?.monster===R.MONSTERS.warden.name&&hero.last('profile'));assert.ok(reward.profile.gold>=R.MONSTERS.warden.gold);
  friend.send({t:'portal'});await sleep(150);assert.equal(friend.last('travel'),undefined);
  other.send({t:'portal'});await until(()=>other.last('notice'));assert.equal(other.last('travel'),undefined);
  await stop();await start();const restored=await join('Hero');assert.equal(restored.w.unlocked,2);
  const spectator=await join('Amigo');assert.equal(spectator.w.unlocked,1);const isolated=await join('Amigo','outro');assert.equal(isolated.w.unlocked,1);
  const newcomer=await join('Novato');assert.equal(newcomer.w.unlocked,1);
  spectator.send({t:'portal'});await until(()=>spectator.last('notice'));assert.equal(spectator.last('travel'),undefined);
 }finally{await stop();fs.rmSync(dir,{recursive:true,force:true});}
});
