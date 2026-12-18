'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),net=require('node:net'),{spawn}=require('node:child_process'),WS=require('ws'),RPG=require('../public/rpg');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,ms=6000){const end=Date.now()+ms;while(Date.now()<end){const v=fn();if(v)return v;await sleep(25)}throw Error('Tempo esgotado')}
async function port(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p}
test('Servidor exige proximidade, resgate único, compra e venda persistentes', {timeout:35000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-v05-')),file=path.join(dir,'chars.json'),p=await port();
 const salt=crypto.randomBytes(16),hash=crypto.scryptSync('teste123',salt,32).toString('hex'),profile=RPG.profile();profile.quests.first_hunt={state:'ready',count:3};profile.inventory.meat=2;profile.gold=50;
 fs.writeFileSync(file,JSON.stringify({'teste/heroi':{salt:salt.toString('hex'),hash,x:0,z:0,rpg:profile}}));
 let child,ws;try{
  child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(p),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);await waitFor(()=>output.includes('Aetherion Online em'));
  ws=new WS('ws://127.0.0.1:'+p);const received=[];ws.on('message',b=>received.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});
  const send=m=>ws.send(JSON.stringify(m)),last=t=>received.findLast(m=>m.t===t);
  send({t:'join',name:'Heroi',pass:'teste123',world:'teste',version:RPG.VERSION});const w=await waitFor(()=>last('welcome'));assert.equal(w.version,RPG.VERSION);
  let x=0,z=0;
  async function go(tx,tz){for(let i=0;i<20&&Math.hypot(tx-x,tz-z)>.05;i++){const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz),step=Math.min(1,d);x+=dx/d*step;z+=dz/d*step;send({t:'mv',x,y:0,z,yaw:0,sp:5,a:'walk'});await sleep(100)}}
  async function action(npc,id,action){const before=received.length;send({t:'npc',npc,id,action});return waitFor(()=>received.slice(before).find(m=>m.t==='notice'))}
  assert.match((await action('captain','first_hunt','claim')).message,/Aproxime/);assert.equal(last('profile'),undefined);
  for(const pt of [[-8,-2],[-8,-17],[0,-24.8],[0,-29.5],[RPG.NPCS.captain.x,RPG.NPCS.captain.z]])await go(...pt);assert.match((await action('captain','first_hunt','claim')).message,/concluída/);const claimed=last('profile').profile;assert.equal(claimed.gold,86);assert.equal(claimed.quests.first_hunt.state,'claimed');
  assert.match((await action('captain','first_hunt','claim')).message,/não pode/);
  for(const pt of [[0,-29.5],[0,-24.8],[-8,-17],[-8,-2],[0,0],[-10,0],[-16,-3],[-21,-8],[-25,-9],[-25,-14],[-23,-16],[-23,-21],[RPG.NPCS.merchant.x,RPG.NPCS.merchant.z]])await go(...pt);assert.match((await action('merchant','potion','buy')).message,/comprado/);assert.equal(last('profile').profile.gold,74);assert.match((await action('merchant','meat','sell')).message,/vendido/);assert.equal(last('profile').profile.gold,79);assert.equal(last('profile').profile.inventory.meat,1);
  const saved=JSON.parse(fs.readFileSync(file,'utf8'))['teste/heroi'];assert.equal(saved.rpg.gold,79);assert.equal(saved.rpg.quests.first_hunt.state,'claimed');
 }finally{if(ws)ws.close();if(child&&child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}fs.rmSync(dir,{recursive:true,force:true})}
});
