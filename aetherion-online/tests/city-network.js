'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),net=require('node:net');
const {spawn}=require('node:child_process'),WS=require('ws'),R=require('../public/rpg'),W=R.WORLD;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=5000){const deadline=Date.now()+ms;while(Date.now()<deadline){const v=fn();if(v)return v;await sleep(20)}throw Error('Tempo esgotado')}
async function port(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p}
test('Rede: amigos observam o mesmo piso, sobem e descem, não atravessam o pedestal, restauram a posição elevada e entram no salão',{timeout:35000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-stairs-')),file=path.join(dir,'chars.json'),p=await port();
 const child=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:String(p),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);
 const clients=[];
 const join=async(name)=>{const ws=new WS('ws://127.0.0.1:'+p),rx=[];clients.push(ws);ws.on('message',b=>rx.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});ws.send(JSON.stringify({t:'join',name,pass:'teste123',world:'escadas',version:R.VERSION}));const welcome=await until(()=>rx.find(m=>m.t==='welcome'));return {ws,rx,welcome}};
 try{
  await until(()=>output.includes('Aetherion Online em'));
  const hero=await join('Heroi'),friend=await join('Amigo'),id=hero.welcome.id;
  const observed=()=>friend.rx.findLast(m=>m.t==='s')?.p.find(row=>row[0]===id);
  async function move(x,z,y=W.walkHeight(x,z)){hero.ws.send(JSON.stringify({t:'mv',x,y,z,yaw:0,sp:3,a:'walk'}));return until(()=>{const v=observed();return v&&Math.hypot(v[1]-x,v[3]-z)<.015?v:null})}
  for(let z=-.25;z>=-4.5;z-=.25){const a=await move(0,z,W.H(0,z));assert.ok(Math.abs(a[2]-W.walkHeight(0,z))<.015,'servidor fixa altura do piso')}
  const top=observed();assert.ok(top[2]-W.H(0,0)>.65);
  // Move into pedestal; movement must be rejected even at a claimed airborne Y.
  for(let z=-4.75;z>=-6.75;z-=.25)await move(0,z);
  hero.ws.send(JSON.stringify({t:'mv',x:0,y:W.walkHeight(0,-6.75)+1.5,z:-8.6,yaw:0,sp:6,a:'jump'}));await until(()=>hero.rx.findLast(m=>m.t==='tp'));assert.ok(observed()[3]>-7);
  for(let z=-6.5;z<=-4.5;z+=.25)await move(0,z);
  hero.ws.close();await until(()=>hero.ws.readyState===WS.CLOSED);await sleep(150);
  const restored=await join('Heroi');assert.ok(Math.abs(restored.welcome.z+4.5)<.015);
  const rid=restored.welcome.id;const snap=await until(()=>friend.rx.findLast(m=>m.t==='s')?.p.find(row=>row[0]===rid));assert.ok(Math.abs(snap[2]-W.walkHeight(0,-4.5))<.015);
  restored.ws.close();
  const descent=await (async()=>{await sleep(150);return join('Heroi')})();const did=descent.welcome.id;
  for(let z=-4.25;z<=0;z+=.25){descent.ws.send(JSON.stringify({t:'mv',x:0,y:W.walkHeight(0,z),z,yaw:0,sp:3,a:'walk'}));await until(()=>{const v=friend.rx.findLast(m=>m.t==='s')?.p.find(row=>row[0]===did);return v&&Math.abs(v[3]-z)<.015})}
  assert.ok(Math.abs(friend.rx.findLast(m=>m.t==='s').p.find(row=>row[0]===did)[2]-W.H(0,0))<.015);
  // Enter the guild through the same opening used by the renderer.
  let x=0,z=0;
  async function walk(tx,tz){const ax=x,az=z,n=Math.ceil(Math.hypot(tx-x,tz-z)/.65);for(let i=1;i<=n;i++){x=ax+(tx-ax)*i/n;z=az+(tz-az)*i/n;descent.ws.send(JSON.stringify({t:'mv',x,y:W.walkHeight(x,z),z,yaw:0,sp:5,a:'walk'}));await until(()=>{const v=friend.rx.findLast(m=>m.t==='s')?.p.find(row=>row[0]===did);return v&&Math.hypot(v[1]-x,v[3]-z)<.015})}}
  for(const [x,z] of [[8,-2],[8,-17],[0,-24.8],[0,-29.5],[5.2,-29.5]])await walk(x,z);
  descent.ws.send(JSON.stringify({t:'mv',x:6.7,z:-29.5,y:W.walkHeight(x,z),yaw:0,sp:5,a:'walk'}));
  await until(()=>descent.rx.find(m=>m.t==='tp'));assert.ok(friend.rx.findLast(m=>m.t==='s').p.find(row=>row[0]===did)[1]<5.5);
  for(const [x,z] of [[0,-29.5],[0,-24.8],[8,-17]])await walk(x,z);

 }finally{for(const ws of clients)if(ws.readyState===WS.OPEN)ws.close();if(child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}fs.rmSync(dir,{recursive:true,force:true})}
});
