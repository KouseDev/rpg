'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),W=R.WORLD,fs=require('fs'),vm=require('vm'),os=require('os'),path=require('path'),net=require('net'),crypto=require('crypto'),{spawn}=require('child_process'),WS=require('ws');
test('living world: same deterministic props, terrain and collision in browser and Node',()=>{
 const ctx=vm.createContext({});for(const file of ['city','world','rpg'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../public',file+'.js'),'utf8'),ctx);
 const C=ctx.AetherionRPG.WORLD;
 assert.equal(JSON.stringify(C.livingProps),JSON.stringify(W.livingProps));assert.equal(JSON.stringify(C.livingPools),JSON.stringify(W.livingPools));assert.equal(JSON.stringify(C.livingSites),JSON.stringify(W.livingSites));
 assert.ok(W.livingProps.length>=600);assert.ok(W.livingSites.length>=12);assert.ok(W.livingPools.length>=6);
 for(const p of W.livingProps){assert.equal(W.floor(p.x,p.z),p.floor);assert.equal(W.free(p.x,p.z),!p.solid,p.kind);assert.equal(C.free(p.x,p.z),!p.solid);assert.equal(C.H(p.x,p.z),W.H(p.x,p.z));}
 for(const p of W.livingPools){assert.equal(W.floor(p.x,p.z),p.floor);assert.ok(W.H(p.x,p.z)<p.y-(p.lava?.5:.25));assert.equal(W.free(p.x,p.z),!p.lava);assert.ok(W.free(...W.recover(p.x,p.z)));assert.equal(p.lava,p.floor===4);}
 for(const f of Object.values(W.FLOORS)){assert.ok(W.livingProps.filter(p=>p.floor===f.id).length>=100);assert.ok(W.livingPools.some(p=>p.floor===f.id));assert.ok(W.livingSites.some(p=>p.floor===f.id));}
 for(const n of Object.values(R.NPCS))assert.ok(W.free(n.x,n.z,.6),n.name);
 for(const f of Object.values(W.FLOORS))assert.ok(W.free(...f.landing,.6));
});
test('ornamentos pequenos são atravessáveis e não aparecem no índice de colisões',()=>{
 const kinds=new Set(['garden','box','crate','barrel','hay','woodpile','pot','bucket','basin','bag','chest','bench','trough','stump']);
 const decor=W.livingProps.filter(p=>kinds.has(p.kind));assert.ok(decor.length>=200);
 for(const p of decor){assert.equal(p.solid,false,p.kind);assert.ok(W.free(p.x,p.z),p.kind);assert.ok(!W.cir.some(c=>c[0]===p.x&&c[1]===p.z));assert.ok(!W.box.some(b=>b[5]===p.x&&b[6]===p.z));}
 for(const k of ['garden','crate','box']){const p=decor.find(p=>p.kind===k&&p.floor===1);assert.ok(p);assert.ok(W.walkSegment(p.x-.25,p.z,p.x+.25,p.z),k);assert.ok(W.movementSegment(p.x-.25,p.z,p.x+.25,p.z),k);}
 assert.ok(W.livingProps.filter(p=>p.kind.startsWith('house')).every(p=>p.solid&&!W.free(p.x,p.z)));assert.ok(W.livingPools.every(p=>W.free(p.x,p.z)===!p.lava));
});
test('living world: reachable city exits, existing quest destinations and rural sites on every floor',()=>{
 for(const f of Object.values(W.FLOORS)){
  const st=2,queue=[[...f.landing]],seen=new Set([f.landing.join(',')]),dest=[
   ...Object.values(R.NPCS).filter(n=>W.floor(n.x,n.z)===f.id).map(n=>[n.x,n.z,2.8,n.name]),
   ...W.PORTALS.filter(p=>p.from===f.id).map(p=>[...p.point,2.4,'portal']),
   ...(f.id===1?W.gates.map(p=>[p.x,p.z,1.2,p.name]):[]),
   ...W.pointsOfInterest.filter(p=>p.floor===f.id).map(p=>[p.x,p.z,4,p.name]),
   ...W.livingSites.filter(p=>p.floor===f.id).map(p=>[p.x,p.z,6,p.name])
  ];
  for(let i=0;i<queue.length&&dest.length;i++){
   const [x,z]=queue[i];for(let j=dest.length-1;j>=0;j--)if(Math.hypot(x-dest[j][0],z-dest[j][1])<=dest[j][2])dest.splice(j,1);
   for(const [dx,dz] of [[st,0],[-st,0],[0,st],[0,-st]]){const a=x+dx,b=z+dz,k=a+','+b;if(seen.has(k))continue;if(W.floor(a,b)!==f.id)continue;if(W.clearSegment(x,z,a,b)){seen.add(k);queue.push([a,b]);}}
  }
  assert.deepEqual(dest,[],f.name);
 }
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=7000){const end=Date.now()+ms;while(Date.now()<end){const v=fn();if(v)return v;await sleep(20);}throw Error('timeout')}
test('living world: real server rejects crossing lava and restores old saves on solid scenery',{timeout:15000},async()=>{
 const tmp=net.createServer();await new Promise(r=>tmp.listen(0,'127.0.0.1',r));const port=tmp.address().port;await new Promise(r=>tmp.close(r));
 const p=W.livingPools.find(p=>p.lava);let start,blocked,legal;
 for(let i=0;i<32;i++){const a=i*Math.PI/16,x=p.x+Math.cos(a)*(p.r+.45),z=p.z+Math.sin(a)*(p.r+.45),tx=p.x+Math.cos(a)*(p.r-.25),tz=p.z+Math.sin(a)*(p.r-.25),lx=x+Math.cos(a)*.25,lz=z+Math.sin(a)*.25;if(W.free(x,z)&&!W.clearSegment(x,z,tx,tz)&&W.clearSegment(x,z,lx,lz)){start=[x,z];blocked=[tx,tz];legal=[lx,lz];break;}}
 assert.ok(start);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'living-net-')),file=path.join(dir,'chars.json'),salt=crypto.randomBytes(16),hash=crypto.scryptSync('test1234',salt,32).toString('hex'),record=(x,z)=>({x,z,salt:salt.toString('hex'),hash,rpg:R.profile({level:25})});
 fs.writeFileSync(file,JSON.stringify({'#world/vivo':{unlocked:4},'vivo/lago':record(...start),'vivo/antigo':record(p.x,p.z)}));
 const child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(port),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',b=>log+=b);child.stderr.on('data',b=>log+=b);const clients=[];
 async function join(name){const ws=new WS('ws://127.0.0.1:'+port),rx=[];clients.push(ws);ws.on('message',b=>rx.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});ws.send(JSON.stringify({t:'join',name,pass:'test1234',world:'vivo',version:R.VERSION}));return {ws,rx,w:await until(()=>rx.find(m=>m.t==='welcome'))};}
 try{
  await until(()=>log.includes('Aetherion Online em'));
  const a=await join('Lago'),b=await join('Antigo');assert.ok(W.free(b.w.x,b.w.z));assert.equal(W.floor(b.w.x,b.w.z),4);
  assert.equal((await fetch('http://127.0.0.1:'+port+'/living-world.js')).status,200);
  // Binary assets are optional in the public source checkout, but enabled in a private build.
  await sleep(200);a.ws.send(JSON.stringify({t:'mv',x:blocked[0],z:blocked[1],y:W.H(...blocked),sp:3,yaw:0,a:'walk'}));const tp=await until(()=>a.rx.find(m=>m.t==='tp'));assert.ok(Math.hypot(tp.x-start[0],tp.z-start[1])<.05);
  await sleep(150);a.ws.send(JSON.stringify({t:'mv',x:legal[0],z:legal[1],y:W.H(...legal),sp:3,yaw:0,a:'walk'}));assert.ok(await until(()=>b.rx.findLast(m=>m.t==='s')?.p.some(r=>r[0]===a.w.id&&Math.hypot(r[1]-legal[0],r[3]-legal[1])<.05)));
 }finally{for(const ws of clients)ws.close();if(child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));}fs.rmSync(dir,{force:true,recursive:true});}
});
test('eight new contracts use reachable new landmarks, require visits in order and can be repeated without duplicate rewards',()=>{
 const all=Object.entries(R.QUESTS).filter(([k])=>k.startsWith('living_'));assert.equal(all.length,8);
 for(const [id,q] of all){
  const before=R.profile({level:50,quests:q.prereq?{[q.prereq]:{state:'claimed',count:R.QUESTS[q.prereq].target}}:{}});
  assert.equal(R.interact(before,q.giver,id,'accept').ok,true,id);
  const points=q.points.map(k=>W.pointsOfInterest.find(p=>p.id===k));
  for(const p of points){assert.ok(p.living);assert.ok(W.free(p.x,p.z));assert.equal(p.floor,q.floor);}
  if(points.length>1&&Math.hypot(points[0].x-points[1].x,points[0].z-points[1].z)>7)assert.equal(R.visitQuests(before,points[1].x,points[1].z).changed,false);
  for(const p of points)assert.ok(R.visitQuests(before,p.x,p.z).changed);
  assert.equal(R.interact(before,q.giver,id,'claim').ok,true);assert.equal(before.gold,q.gold);
  assert.equal(R.interact(before,q.giver,id,'claim').ok,false);
  assert.equal(R.interact(before,q.giver,id,'repeat').ok,true);
  assert.equal(before.quests[id].count,0);assert.equal(R.questReward(before,id).gold,Math.round(q.gold*.65));
 }
});
