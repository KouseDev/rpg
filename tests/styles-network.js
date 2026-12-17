'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),net=require('net'),{spawn}=require('child_process'),WS=require('ws'),R=require('../public/rpg');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,ms=7000){const end=Date.now()+ms;while(Date.now()<end){const v=fn();if(v)return v;await sleep(20)}throw Error('tempo esgotado')}
async function port(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const n=s.address().port;await new Promise(r=>s.close(r));return n}
test('rede real: arco equipado, primeiro disparo de longo alcance, combo forjado recusado e efeito observado por amigo',{timeout:18000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth071-')),file=path.join(dir,'chars.json'),p=await port(),salt=crypto.randomBytes(16),hash=crypto.scryptSync('test1234',salt,32).toString('hex'),auth={salt:salt.toString('hex'),hash};
 fs.writeFileSync(file,JSON.stringify({'estilos/arqueiro':{...auth,x:0,z:43,rpg:R.profile({level:4,inventory:{hunterBow:1,potion:3},equipment:{weapon:'hunterBow'}})},'estilos/amigo':{...auth,x:0,z:0,rpg:R.profile()}}));
 const child=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:String(p),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let out='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>out+=d);const clients=[];
 async function join(name){const ws=new WS('ws://127.0.0.1:'+p),messages=[];clients.push(ws);ws.on('message',b=>messages.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});const send=m=>ws.send(JSON.stringify(m));send({t:'join',name,pass:'test1234',world:'estilos',version:R.VERSION});const welcome=await wait(()=>messages.find(m=>m.t==='welcome'));return {ws,messages,send,welcome};}
 try{
  await wait(()=>out.includes('Aetherion Online em'));const a=await join('Arqueiro'),b=await join('Amigo');assert.equal(a.welcome.profile.equipment.weapon,'hunterBow');
  const snap=await wait(()=>b.messages.findLast(m=>m.t==='s'&&m.p.some(p=>p[0]===a.welcome.id)));assert.equal(snap.p.find(p=>p[0]===a.welcome.id)[9],'hunterBow');
  a.send({t:'atk',k:'l2',yaw:Math.PI,style:'dual',damage:99999});await sleep(180);assert.equal(a.messages.filter(m=>m.t==='hit'&&m.by===a.welcome.id).length,0);
  const state=a.messages.findLast(m=>m.t==='s'),me=state.p.find(p=>p[0]===a.welcome.id),e=state.e[0],dist=Math.hypot(e[0]-me[1],e[1]-me[3]);assert.ok(dist>4&&dist<13,dist);
  a.send({t:'draw',k:'l0',yaw:Math.atan2(e[0]-me[1],e[1]-me[3])});await sleep(400);assert.equal(a.messages.filter(m=>m.t==='arrow').length,0);const latest=a.messages.findLast(m=>m.t==='s'),target=latest.e[0];a.send({t:'release',yaw:Math.atan2(target[0]-me[1],target[1]-me[3]),damage:99999,range:99999,charge:99999});
  const arrow=await wait(()=>b.messages.find(m=>m.t==='arrow'&&m.id===a.welcome.id));assert.equal(arrow.range,12);
  const hit=await wait(()=>a.messages.find(m=>m.t==='hit'&&m.by===a.welcome.id));assert.ok(hit.dmg>0&&hit.dmg<60);await sleep(180);assert.equal(a.messages.filter(m=>m.t==='hit'&&m.by===a.welcome.id).length,1);
  a.send({t:'equip',id:'twinDawn'});await sleep(150);assert.ok(!a.messages.some(m=>m.t==='profile'&&m.profile.equipment.weapon==='twinDawn'));
 }finally{for(const ws of clients)ws.close();child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));fs.rmSync(dir,{recursive:true,force:true})}
});
