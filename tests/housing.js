'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),W=R.WORLD;
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),net=require('node:net'),{spawn}=require('node:child_process'),WS=require('ws'),T=require('three'),vm=require('node:vm');
test('residências: footprint retangular, porta acessível, preço, propriedade, descanso e renascimento',()=>{
 assert.ok(W.homes.length>=35);assert.equal(new Set(W.homes.map(h=>h.id)).size,W.homes.length);
 for(const h of W.homes){assert.ok(W.free(h.doorX,h.doorZ,.34));assert.ok(W.homeNear(h.id,h.doorX,h.doorZ));assert.equal(W.homeNear(h.id,h.x,h.z),false);assert.ok(!W.free(h.x,h.z));assert.ok(h.price>0);}
 const h=W.homes[0],p=R.profile({level:6,gold:h.price}),ctx={x:h.doorX,z:h.doorZ,unlocked:1,now:Date.now()};
 assert.equal(R.houseAction(p,h.id,'buy',{...ctx,x:0,z:0}).ok,false);
 assert.equal(R.houseAction(p,h.id,'buy',{...ctx,occupied:true}).ok,false);
 assert.equal(R.houseAction(p,h.id,'buy',ctx).ok,true);assert.equal(p.gold,0);
 assert.equal(R.houseAction(p,h.id,'buy',ctx).ok,false);
 assert.equal(R.houseAction(p,h.id,'bind',ctx).ok,true);assert.deepEqual(R.homeSpawn(R.profile(p),1),[h.doorX,h.doorZ]);
 assert.equal(R.houseAction(p,h.id,'rest',{...ctx,danger:true}).ok,false);assert.equal(R.houseAction(p,h.id,'rest',ctx).ok,true);assert.equal(R.houseAction(p,h.id,'rest',ctx).ok,false);
 assert.deepEqual(R.profile({homes:['bad',h.id,h.id],home:'bad'}).homes,[h.id]);assert.equal(R.profile({home:h.id}).home,null);
 assert.equal(R.houseAction(R.profile({gold:10000}),W.homes.find(h=>h.floor===3).id,'buy',ctx).ok,false);
});
test('normalize preserves imported transforms and establishes true dimensions',()=>{
 const src=fs.readFileSync(path.join(__dirname,'../public/living-world.js'),'utf8'),a=src.indexOf('function normalize('),b=src.indexOf('\n function tree',a);
 const ctx=vm.createContext({T,v3:(x,y,z)=>new T.Vector3(x,y,z)});vm.runInContext(src.slice(a,b)+';this.normalize=normalize',ctx);
 const g=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(2,3,4));g.add(mesh);g.position.set(10,-4,6);g.rotation.y=.5;g.scale.set(2,.8,3);
 const o=ctx.normalize(g),bb=new T.Box3().setFromObject(o),size=bb.getSize(new T.Vector3()),c=bb.getCenter(new T.Vector3());assert.ok(size.distanceTo(new T.Vector3(1,1,1))<1e-6);assert.ok(Math.abs(bb.min.y)<1e-6&&Math.abs(c.x)<1e-6&&Math.abs(c.z)<1e-6);assert.equal(g.position.x,10);assert.equal(g.scale.z,3);
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=9000){const end=Date.now()+ms;while(Date.now()<end){const v=fn();if(v)return v;await sleep(20)}throw Error('timeout')}
test('online: door, price, exclusive ownership (including offline), save and reload',{timeout:25000},async()=>{
 const h=W.homes[0],salt=crypto.randomBytes(16),hash=crypto.scryptSync('test1234',salt,32).toString('hex'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'housing-')),file=path.join(dir,'chars.json');
 const record=(x,z)=>({x,z,salt:salt.toString('hex'),hash,rpg:R.profile({gold:2000}),unlocked:1});
 fs.writeFileSync(file,JSON.stringify({'casa/alice':record(h.doorX,h.doorZ),'casa/bob':record(h.doorX,h.doorZ)}));
 const temp=net.createServer();await new Promise(r=>temp.listen(0,'127.0.0.1',r));const port=temp.address().port;await new Promise(r=>temp.close(r));
 let child,clients=[];
 async function start(){let log='';child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(port),DATA_FILE:file,SUPABASE_URL:'',SUPABASE_SERVICE_ROLE_KEY:''},stdio:['ignore','pipe','pipe']});child.stdout.on('data',d=>log+=d);child.stderr.on('data',d=>log+=d);await until(()=>log.includes('Aetherion Online em'));}
 async function stop(){for(const c of clients)c.close();clients=[];if(child&&child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));}}
 async function join(name){const ws=new WS('ws://127.0.0.1:'+port),rx=[];clients.push(ws);ws.on('message',b=>rx.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});const send=m=>ws.send(JSON.stringify(m));send({t:'join',name,pass:'test1234',world:'casa',version:R.VERSION});const welcome=await until(()=>rx.find(m=>m.t==='welcome'));return {ws,rx,send,welcome};}
 async function action(c,action,id=h.id){const n=c.rx.length;c.send({t:'housing',action,id});return until(()=>c.rx.slice(n).find(m=>m.t==='housing'&&m.id===id));}
 try{await start();const a=await join('Alice');assert.equal((await action(a,'view')).state,'available');assert.equal((await action(a,'buy')).state,'mine');const p=await until(()=>a.rx.find(m=>m.t==='profile'));assert.equal(p.profile.gold,2000-h.price);assert.deepEqual(p.profile.homes,[h.id]);await sleep(300);assert.match((await action(a,'bind')).message,/renascimento/);a.ws.close();await sleep(200);const b=await join('Bob');assert.equal((await action(b,'view')).state,'taken');assert.equal((await action(b,'buy')).state,'taken');assert.ok(!b.rx.some(m=>m.t==='profile'));await stop();
 await start();const a2=await join('Alice');assert.deepEqual(a2.welcome.profile.homes,[h.id]);assert.equal(a2.welcome.profile.home,h.id);assert.equal(a2.welcome.profile.gold,2000-h.price);
 }finally{await stop();fs.rmSync(dir,{recursive:true,force:true});}
});
