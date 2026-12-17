'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto'),http=require('node:http'),net=require('node:net'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),WS=require('ws');
const {cloudStore,SaveConflict}=require('../cloud-store'),RPG=require('../public/rpg');
const cfg={SUPABASE_URL:'https://test.supabase.co',SUPABASE_SECRET_KEY:'sb_secret_TEST_ONLY_DO_NOT_USE'};
function fakeDatabase(){
 let row={payload:{},revision:randomUUID()},loseReply=false,fail=false;
 const request=async(url,opts)=>{
  assert.equal(opts.headers.apikey,cfg.SUPABASE_SECRET_KEY);const u=new URL(url);
  assert.equal(u.pathname,'/rest/v1/aetherion_save');
  if(fail)throw Error('offline');
  if(opts.method==='PATCH'){
   if(u.searchParams.get('revision')!=='eq.'+row.revision)return Response.json([]);
   row={...row,...JSON.parse(opts.body)};if(loseReply){loseReply=false;throw Error('response lost');}
   return Response.json([{revision:row.revision}]);
  }
  return Response.json([row]);
 };
 return {request,get row(){return row;},loseReply:()=>loseReply=true,fail:v=>fail=v};
}
test('cloud: secret required, invalid config fails closed',()=>{
 assert.equal(cloudStore({}),null);
 assert.throws(()=>cloudStore({RENDER:'true'}),/Cloud exige/);
 assert.throws(()=>cloudStore({...cfg,SUPABASE_SECRET_KEY:'sb_publishable_test'}),/Cloud exige/);
 assert.throws(()=>cloudStore({...cfg,SUPABASE_URL:'https://evil.com'}),/inválida/);
});
test('cloud: restore, serialized write, retry after lost reply, stale writer rejected',async()=>{
 const fake=fakeDatabase(),a=cloudStore(cfg,fake.request),b=cloudStore(cfg,fake.request);
 assert.deepEqual(await a.load(),{});await b.load();await a.write({hero:{level:4}});
 assert.deepEqual(fake.row.payload,{hero:{level:4}});
 await assert.rejects(b.write({hero:{level:1}}),SaveConflict);
 fake.loseReply();await assert.rejects(a.write({hero:{level:7}}),/acessar/);
 await a.write({hero:{level:8}});
 assert.deepEqual(await cloudStore(cfg,fake.request).load(),{hero:{level:8}});
 fake.fail(true);await assert.rejects(a.write({hero:{level:9}}),/acessar/);
 fake.fail(false);await a.write({hero:{level:10}});assert.equal(fake.row.payload.hero.level,10);
});
const listen=server=>new Promise(r=>server.listen(0,'127.0.0.1',()=>r(server.address().port)));
const close=server=>new Promise(r=>server.close(r));
function event(emitter,eventName){return new Promise((r,j)=>{emitter.once(eventName,r);emitter.once('error',j);});}
function received(ws,predicate){return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{ws.off('message',handler);reject(Error('mensagem não recebida'));},5000);function handler(buf){const msg=JSON.parse(buf);if(predicate(msg)){clearTimeout(timeout);ws.off('message',handler);resolve(msg);}}ws.on('message',handler);});}
test('cloud: actual WebSocket login survives server restart with no local save', {timeout:25000},async()=>{
 const fake=fakeDatabase(),mock=http.createServer(async(req,res)=>{
  try{let body='';for await(const chunk of req)body+=chunk;const out=await fake.request('https://test.supabase.co'+req.url,{method:req.method,headers:req.headers,body});res.writeHead(out.status,{'Content-Type':'application/json'});res.end(await out.text());}catch{res.writeHead(503);res.end('unavailable');}
 });const mockPort=await listen(mock),dir=fs.mkdtempSync(path.join(os.tmpdir(),'aetherion-cloud-test-'));
 const preload=path.join(dir,'preload.cjs'),saveFile=path.join(dir,'must-not-exist.json');fs.writeFileSync(preload,`const original=global.fetch;global.fetch=(url,opts)=>original(String(url).replace('https://test.supabase.co','http://127.0.0.1:${mockPort}'),opts);`);
 let child,ws;
 async function start(){const probe=net.createServer(),port=await listen(probe);await close(probe);child=spawn(process.execPath,['--require',preload,'server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,...cfg,PORT:String(port),DATA_FILE:saveFile},stdio:['ignore','pipe','pipe']});await new Promise((r,j)=>{let logs='';child.stdout.on('data',b=>{logs+=b;if(logs.includes('Aetherion Online em'))r();});child.once('exit',c=>j(Error('server exit '+c)));child.once('error',j);});ws=new WS('ws://127.0.0.1:'+port);await event(ws,'open');}
 async function join(pass){const result=received(ws,m=>m.t==='welcome'||m.t==='err');ws.send(JSON.stringify({t:'join',name:'Heroi',world:'cloudtest',pass,version:RPG.VERSION}));return result;}
 async function stop(){const exited=event(child,'exit');child.kill('SIGTERM');assert.equal(await exited,0);ws.terminate();ws=null;child=null;}
 try{await start();assert.equal((await join('teste123')).t,'welcome');await stop();const first=structuredClone(fake.row.payload['cloudtest/heroi']);assert.ok(first.hash&&first.salt);assert.ok(!fs.existsSync(saveFile));await start();assert.equal((await join('errado')).t,'err');await new Promise(r=>setTimeout(r,1100));const again=await join('teste123');assert.equal(again.t,'welcome');assert.equal(again.profile.level,first.rpg.level);await stop();assert.equal(fake.row.payload['cloudtest/heroi'].hash,first.hash);assert.ok(!fs.existsSync(saveFile));}finally{if(ws)ws.terminate();if(child&&child.exitCode===null)child.kill('SIGKILL');await close(mock);fs.rmSync(dir,{recursive:true,force:true});}
});
