'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),net=require('node:net'),{spawn}=require('node:child_process'),WS=require('ws'),RPG=require('../public/rpg');
const R=RPG,wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=6000){const end=Date.now()+ms;while(Date.now()<end){const a=fn();if(a)return a;await wait(20);}throw Error('Tempo esgotado');}
async function freePort(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p;}
test('forja: custo crescente, material consumido, prestígio por item, sem duplicação ou nível indevido',()=>{
 const p=R.profile({level:50,gold:50000,inventory:{iron:1,leather:1,vesperBlade:1,gel:100,ember:100},equipment:{weapon:'iron',armor:'leather'}});
 const base=R.stats(p);let gold=p.gold,gel=p.inventory.gel;
 for(let i=0;i<5;i++){const q=R.forgeQuote(p,'smith','iron');assert.equal(q.rank,i);assert.ok(q.ok);assert.equal(q.next,i+1);assert.ok(R.interact(p,'smith','iron','upgrade',i).ok);gold-=q.cost;gel-=q.count;assert.equal(p.gold,gold);assert.equal(p.inventory.gel,gel);assert.equal(R.upgradeRank(p,'iron'),i+1);assert.ok(!R.interact(p,'smith','iron','upgrade',i).ok);}
 assert.ok(!R.forgeQuote(p,'smith','iron').ok);assert.equal(R.stats(p).power,base.power+5);assert.equal(R.stats(p).armor,base.armor);
 assert.ok(R.interact(p,'smith','leather','upgrade',0).ok);assert.equal(R.stats(p).armor,base.armor+1);assert.equal(R.attack(p,'l0').power,R.stats(p).power);
 assert.ok(!R.interact(p,'merchant','iron','upgrade',5).ok);assert.ok(!R.interact(p,'smith','vesperBlade','upgrade',0).ok);assert.ok(!R.interact(p,'smith','fang','upgrade',0).ok);assert.ok(!R.interact(p,'smith','gel','upgrade',0).ok);assert.ok(!R.interact(p,'smith','__proto__','upgrade',0).ok);
 const saved=R.profile(JSON.parse(JSON.stringify(p)));assert.deepEqual(saved.upgrades,{iron:5,leather:1});assert.equal(R.stats(saved).power,R.stats(p).power);
 assert.ok(R.equip(saved,'training'));assert.equal(R.upgradeRank(saved,'iron'),5);assert.ok(R.equip(saved,'iron'));assert.equal(R.stats(saved).power,R.stats(p).power);
 const forged=R.profile({level:1,upgrades:{training:999,iron:5,gel:4,cloth:'5',nope:5}});assert.deepEqual(forged.upgrades,{training:5});assert.deepEqual(R.profile({}).upgrades,{});
 const novice=R.profile({level:2,gold:1000,inventory:{iron:1,gel:10}});assert.ok(R.interact(novice,'smith','iron','upgrade',0).ok);assert.match(R.forgeQuote(novice,'smith','iron').reason,/nível/);
});
test('doze contratos novos existem, têm responsáveis, objetivos no andar certo, recompensas repetíveis e locais válidos',()=>{
 const ids=['forge_valen','forge_temper','forge_rune','lake_patrol','lumina_artisan','lumina_polish','lumina_crossing','lumina_nightwatch','solar_temper','solar_watch','vesper_forge','vesper_watch'];
 const p=R.profile({level:50});
 for(const id of ids){const q=R.QUESTS[id];assert.ok(q&&q.repeatable);assert.equal(q.floor,R.WORLD.floor(R.NPCS[q.giver].x,R.NPCS[q.giver].z));if(q.prereq)p.quests[q.prereq]={state:'claimed',completed:1,count:R.QUESTS[q.prereq].target};assert.ok(R.interact(p,q.giver,id,'accept').ok);if(q.kind==='gather'){p.inventory[q.item]=q.target;R.refreshQuestItems(p);}else if(q.kind==='explore'){for(const point of q.points){const a=R.WORLD.pointsOfInterest.find(p=>p.id===point);assert.equal(a.floor,q.floor);assert.ok(R.WORLD.free(a.x,a.z));R.visitQuests(p,a.x,a.z);}}else{const sp=R.SPAWN_LAYOUT.find(a=>a[0]===q.type);assert.equal(R.WORLD.floor(sp[1],sp[2]),q.floor);for(let i=0;i<q.target;i++)R.reward(p,q.type,()=>1);}
 assert.equal(R.questStatus(p,id),'ready',id);const gold=p.gold;assert.ok(R.interact(p,q.giver,id,'claim').ok,id);assert.ok(p.gold>gold);assert.ok(!R.interact(p,q.giver,id,'claim').ok);assert.ok(R.interact(p,q.giver,id,'repeat').ok);}
});
test('servidor WebSocket: aprimoramento só no ferreiro, rejeita replay, persiste e reconecta', {timeout:16000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-forge-')),file=path.join(dir,'save.json'),port=await freePort(),salt=crypto.randomBytes(16),hash=crypto.scryptSync('forge-test',salt,32).toString('hex'),p=R.profile({level:10,gold:1000,inventory:{iron:1,gel:35},equipment:{weapon:'iron'}}),smith=R.NPCS.smith;
 fs.writeFileSync(file,JSON.stringify({'forge/artesao':{salt:salt.toString('hex'),hash,x:smith.x,z:smith.z,rpg:p},'forge/distante':{salt:salt.toString('hex'),hash,x:0,z:0,rpg:p}}));
 let child,clients=[];try{
  child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(port),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',b=>log+=b);child.stderr.on('data',b=>log+=b);await until(()=>log.includes('Aetherion Online em'));
  async function join(name){const ws=new WS('ws://127.0.0.1:'+port),messages=[];clients.push(ws);ws.on('message',b=>messages.push(JSON.parse(b)));await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});const send=m=>ws.send(JSON.stringify(m));send({t:'join',name,pass:'forge-test',world:'forge',version:R.VERSION});const welcome=await until(()=>messages.find(m=>m.t==='welcome'));return {ws,send,messages,welcome};}
  async function act(c,rank){const i=c.messages.length;c.send({t:'npc',npc:'smith',id:'iron',action:'upgrade',rank,cost:0});return until(()=>c.messages.slice(i).find(m=>m.t==='notice'));}
  const a=await join('Artesao'),b=await join('Distante');assert.match((await act(b,0)).message,/Aproxime/);assert.match((await act(a,0)).message,/aprimorado/);
  const q=R.forgeQuote(p,'smith','iron'),changed=a.messages.findLast(m=>m.t==='profile').profile;
  assert.equal(changed.upgrades.iron,1);assert.equal(changed.gold,p.gold-q.cost);assert.equal(changed.inventory.gel,p.inventory.gel-q.count);
  assert.match((await act(a,0)).message,/atualizada/);assert.match((await act(a,5)).message,/atualizada/);
  await until(()=>JSON.parse(fs.readFileSync(file,'utf8'))['forge/artesao'].rpg.upgrades?.iron===1);
  a.ws.close();await new Promise(r=>a.ws.once('close',r));await wait(150);const c=await join('Artesao');assert.equal(c.welcome.profile.upgrades.iron,1);assert.equal(c.welcome.profile.gold,changed.gold);
 }finally{for(const ws of clients)ws.close();if(child&&child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}fs.rmSync(dir,{recursive:true,force:true});}
});
