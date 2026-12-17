'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),net=require('node:net'),WS=require('ws');
const RPG=require('../public/rpg');
test('somente o launcher autorizado pode encerrar; envia aviso e salva', {timeout:15000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-exit-')),file=path.join(dir,'chars.json'),tmp=net.createServer();
 await new Promise(r=>tmp.listen(0,'127.0.0.1',r));const port=tmp.address().port;await new Promise(r=>tmp.close(r));const url='http://127.0.0.1:'+port;
 const child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(port),DATA_FILE:file,AETHERION_EXIT_TOKEN:'token-exclusivo-teste'},stdio:['ignore','pipe','pipe']});
 let ws;
 try{
  await new Promise((r,j)=>{child.stdout.on('data',b=>{if(String(b).includes('Aetherion Online em'))r()});child.once('error',j);child.once('exit',c=>j(Error('saída '+c)))});
  assert.equal((await fetch(url+'/shutdown',{method:'POST'})).status,403);
  assert.equal((await fetch(url+'/shutdown',{method:'POST',headers:{'x-aetherion-exit':'incorreto'}})).status,403);
  ws=new WS('ws://127.0.0.1:'+port);const received=[];ws.on('message',b=>received.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});
  ws.send(JSON.stringify({t:'join',name:'Teste',pass:'teste123',world:'teste',version:RPG.VERSION}));
  for(let i=0;i<100&&!received.some(m=>m.t==='welcome');i++)await new Promise(r=>setTimeout(r,20));
  assert.ok(received.some(m=>m.t==='welcome'));
  const stopped=new Promise(r=>child.once('exit',r));assert.equal((await fetch(url+'/shutdown',{method:'POST',headers:{'x-aetherion-exit':'token-exclusivo-teste'}})).status,200);
  assert.equal(await stopped,0);assert.ok(received.some(m=>m.t==='shutdown'));assert.ok(JSON.parse(fs.readFileSync(file,'utf8'))['teste/teste']);
 }finally{if(ws)ws.close();if(child.exitCode===null)child.kill('SIGTERM');fs.rmSync(dir,{recursive:true,force:true})}
});
