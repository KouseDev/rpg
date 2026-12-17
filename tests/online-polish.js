'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),WS=require('ws'),RPG=require('../public/rpg'),net=require('node:net');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,ms=5000){const t=Date.now()+ms;while(Date.now()<t){const r=fn();if(r)return r;await sleep(20)}throw Error('Tempo esgotado');}
test('convite protegido, ping, autenticação e reconexão com o mesmo personagem', {timeout:15000},async()=>{
 const tmp=net.createServer();await new Promise(r=>tmp.listen(0,'127.0.0.1',r));const port=tmp.address().port;await new Promise(r=>tmp.close(r));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-online-')),file=path.join(dir,'chars.json'),url='http://127.0.0.1:'+port;
 const child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(port),DATA_FILE:file,AETHERION_EXIT_TOKEN:'only-host',AETHERION_INVITE_URL:'https://demo.trycloudflare.com',AETHERION_TUNNEL_STATUS:'ready'},stdio:['ignore','pipe','pipe']});
 const clients=[];
 async function open(name,pass='test-pass',version=RPG.VERSION){const ws=new WS(url.replace('http','ws')),rx=[];clients.push(ws);ws.on('message',b=>rx.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});ws.send(JSON.stringify({t:'join',name,world:'amigos',pass,version}));return{ws,rx,last:t=>rx.findLast(m=>m.t===t)};}
 try{
  let log='';child.stdout.on('data',b=>log+=b);await wait(()=>log.includes('Aetherion Online em'));
  assert.equal((await fetch(url+'/invite')).status,403);
  assert.equal((await fetch(url+'/invite',{headers:{'x-aetherion-exit':'wrong'}})).status,403);
  const inv=await(await fetch(url+'/invite',{headers:{'x-aetherion-exit':'only-host'}})).json();assert.equal(inv.url,'https://demo.trycloudflare.com');
  assert.equal((await fetch(url+'/media-manifest.js')).status,200);assert.equal((await fetch(url+'/polish.js')).status,200);
  assert.equal((await fetch(url+'/media/not-an-asset.mp3')).status,404);
  const old=await open('Antigo','test-pass','0.6.0');assert.match((await wait(()=>old.last('err'))).msg,/Versão incompatível/);
  const a=await open('Ari'),w=await wait(()=>a.last('welcome'));const b=await open('Bela');const second=await wait(()=>b.last('welcome'));assert.equal(second.players[0].name,'Ari');assert.ok(Math.hypot(second.x-w.x,second.z-w.z)>1.1);
  a.ws.send(JSON.stringify({t:'ping',stamp:12345}));assert.equal((await wait(()=>a.last('pong'))).stamp,12345);
  a.ws.close();await wait(()=>b.last('leave')?.id===w.id);
  const c=await open('Ari');const again=await wait(()=>c.last('welcome'));assert.notEqual(again.id,w.id);assert.deepEqual(again.profile,w.profile);
  assert.equal((await wait(()=>b.last('join')?.p.name==='Ari')),true);
  const bad=await open('Ari','wrong-pass');assert.match((await wait(()=>bad.last('err'))).msg,/Senha incorreta/);
 }finally{clients.forEach(w=>w.close());if(child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));}fs.rmSync(dir,{recursive:true,force:true})}
});
test('manifesto de mídia sem duplicatas e com nomes restritos',()=>{const names=require('../public/media-manifest');assert.equal(new Set(names).size,names.length);assert.equal(names.filter(n=>n.startsWith('creature-')).length,30);assert.equal(names.filter(n=>n.startsWith('ice-')).length,7);assert.equal(names.filter(n=>n.startsWith('sfx-')).length,107);assert.ok(names.every(n=>/^[a-z0-9_-]+\.(mp3|webp)$/.test(n)));});
test('launcher reconhece o URL de um túnel simulado (sem conexão externa)',{timeout:12000,skip:process.platform==='win32'},async()=>{
 const tmp=net.createServer();await new Promise(r=>tmp.listen(0,'127.0.0.1',r));const port=tmp.address().port;await new Promise(r=>tmp.close(r));const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-tunnel-'));
 fs.writeFileSync(path.join(dir,'cloudflared'),'#!/bin/sh\necho "https://aeth-test-fake.trycloudflare.com" >&2\nexec sleep 20\n',{mode:0o755});
 let child;try{child=spawn(process.execPath,['desktop/launcher.js','--server-only','--internet','--port',String(port)],{cwd:path.join(__dirname,'..'),env:{...process.env,PATH:dir+':'+process.env.PATH,DATA_FILE:path.join(dir,'chars.json')},stdio:['ignore','pipe','pipe']});
 let log='';child.stdout.on('data',b=>log+=b);child.stderr.on('data',b=>log+=b);await wait(()=>log.includes('Link de internet: https://aeth-test-fake.trycloudflare.com'));
 assert.equal((await fetch('http://127.0.0.1:'+port+'/health')).status,200);
 }finally{if(child?.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));}fs.rmSync(dir,{recursive:true,force:true})}
});
