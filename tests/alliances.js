'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),W=R.WORLD,WEAP=require('../public/weapons'),T=require('three');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),net=require('node:net'),vm=require('node:vm'),{createRequire}=require('node:module'),{spawn}=require('node:child_process'),WS=require('ws');
const make=(weapon='training',level=25)=>R.profile({level,inventory:{[weapon]:1},equipment:{weapon}});
function field(){for(let z=40;z<235;z+=3)for(let x=-230;x<230;x+=3){if(W.floor(x,z)!==1||W.safe(x,z)||W.safe(x,z+9)||!W.clearSegment(x,z,x,z+9,.6)||R.SPAWN_LAYOUT.some(e=>Math.hypot(e[1]-x,e[2]-z)<32))continue;return [x,z]}throw Error('sem campo')}
test('maestrias persistentes, sete estilos, quatro artes e cinco cetros equipáveis',()=>{
 const p=make('willowScepter'),d=R.attack(p,'l0');assert.equal(R.masteryRank(p),1);assert.ok(R.magicStyle('healer'));
 for(let i=0;i<250;i++)R.masteryAward(p,'healer','warden');
 assert.equal(R.masteryRank(p),10);assert.equal(p.mastery.healer,900);assert.ok(R.attack(p,'l0').mastery>d.mastery);
 assert.equal(R.attackDamage(p,d,()=>.5).dmg,R.attackDamage(R.profile(),d,()=>.5).dmg,'frozen attack power and mastery');
 assert.equal(R.masteryAward(p,'healer','warden'),0);assert.equal(R.masteryAward(p,'injetado','warden'),0);
 assert.deepEqual(R.profile({mastery:{mage:9999,healer:-100,invalid:900}}).mastery,{mage:900});assert.deepEqual(R.profile(JSON.parse(JSON.stringify(p))).mastery,p.mastery);
 const novice=R.profile({gold:35});assert.ok(R.trade(novice,'smith','willowScepter','buy').ok);assert.ok(R.equip(novice,'willowScepter'));assert.equal(R.styleOf(novice),'healer');novice.gold=20;assert.ok(R.trade(novice,'merchant','manaPotion','buy').ok);assert.equal(R.consumeMana(novice,0),30);assert.equal(novice.inventory.manaPotion,0);assert.equal(R.consumeMana(novice,0),null);
 for(const id of Object.keys(R.ITEMS).filter(k=>R.ITEMS[k].style==='healer')){const g=WEAP.classWeapon('healer',id);assert.ok(new T.Box3().setFromObject(g).getSize(new T.Vector3()).y>1.4);assert.equal(WEAP.classWeapon('healer',id,true),null);}
 const stamp=Date.now(),cd=R.restoreCooldowns({s4:stamp+26000},stamp);assert.equal(R.cooldownLeft(cd,'s4',stamp),26);assert.equal(R.cooldownLeft(cd,'s3',stamp),0);
});
test('suporte: prioridade por saúde, somente vivos no grupo, alcance/andar/linha de visão; barreira limitada; gelo não trava o chefe',()=>{
 const [x,z]=field(),c={id:1,x,z,rpg:make('willowScepter'),hp:388,partyId:1},low={id:2,x,z:z+3,rpg:R.profile(),hp:20,partyId:1},hurt={id:3,x,z:z+5,rpg:R.profile(),hp:50,partyId:1},out={id:4,x,z:z+4,rpg:R.profile(),hp:1,partyId:4},far={...low,id:5,z:z+70},dead={...low,id:6,hp:0,dead:true},floor={...low,id:7,x:W.F2.x};
 const d=R.attack(c.rpg,'s1'),arr=[c,low,hurt,out,far,dead,floor];assert.deepEqual(R.supportTargets(c,arr,d).map(p=>p.id),[2]);assert.deepEqual(R.supportTargets(c,arr,R.attack(c.rpg,'s2')).map(p=>p.id),[2,3]);
 assert.equal(R.pvpTargets({...c,atk:{yaw:0}},arr,R.attack(c.rpg,'l0')).some(t=>t.p.id===2),false);
 assert.equal(R.healAmount(c.rpg,low.rpg,d),40,'max 40% PV');assert.equal(R.attackTargets([{x,z:z+2,r:.6,hp:50,state:'idle'}],x,z,0,d).length,0);
 const ward=R.attack(c.rpg,'s3');low.ward={capacity:R.wardCapacity(low.rpg,ward),until:7};const a=R.absorbWard(low,20,1);assert.deepEqual(a,{dmg:9,absorbed:11});assert.equal(low.ward.capacity,21);assert.equal(R.absorbWard(low,20,8).absorbed,0);
 const e={def:R.MONSTERS.warden,hp:100,state:'chase'},ice=R.attack(make('oakStaff'),'s2');R.applySlow(e,ice);assert.ok(e.slow<ice.slow&&e.slow>0&&R.slowFactor(e)>.8);R.enemyLifecycle(e,3);assert.equal(R.slowFactor(e),1);
});
test('participação de curandeiro: cura de ferida real do chefe, uma recompensa, sem crédito por PV de save ou pura cura PvP',()=>{
 const file=path.join(__dirname,'../server.js'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-support-')),save=path.join(dir,'chars.json'),req=createRequire(file),mod={exports:{}},ctx={require:req,module:mod,__dirname:path.dirname(file),process:{env:{DATA_FILE:save}},performance,console,Buffer,setInterval:()=>({unref(){}}),setTimeout:()=>({unref(){}})};
 try{vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nmodule.exports.hooks={getWorld,award,hurt,supportCast,DB};',ctx,{filename:file});const {getWorld,award,hurt,supportCast,DB}=mod.exports.hooks,w=getWorld('gr');
 const [x,z]=field(),e={type:'warden',def:R.MONSTERS.warden,x,z:z+5,state:'charge',hp:50,mhp:100,contributors:new Set([2]),combatStyles:new Map([[2,'knight']])};
 const player=(id,weapon,group,px,pz)=>{const rpg=make(weapon),p={id,key:'gr/'+id,partyId:group,x:px,z:pz,hp:R.stats(rpg).maxHp,rpg,unlocked:1,inv:0,guard:false,atk:{yaw:0},ws:{readyState:1,send(){}},w};DB[p.key]={rpg};w.players.set(id,p);return p};
 const heal=player(1,'willowScepter',1,x,z),tank=player(2,'training',1,x,z+2),passive=player(3,'willowScepter',1,x,z+3),fake=player(4,'training',1,x,z+4);
 fake.hp-=10;supportCast(w,passive,R.attack(passive.rpg,'s1'));assert.equal(e.contributors.has(3),false);
 hurt(w,tank,85,x,z+5,null,e);assert.ok(tank.wound.amount>0);supportCast(w,heal,R.attack(heal.rpg,'s1'));assert.equal(e.contributors.has(1),true);assert.equal(e.combatStyles.get(1),'healer');
 Object.assign(e,{hp:0,state:'dead',defeated:true});award(w,e,tank);assert.equal(heal.unlocked,2);assert.ok(heal.rpg.mastery.healer>0);assert.equal(passive.unlocked,1);const xp=heal.rpg.mastery.healer;award(w,e,tank);assert.equal(heal.rpg.mastery.healer,xp);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=4500){const end=Date.now()+ms;while(Date.now()<end){const r=fn();if(r)return r;await sleep(25)}throw Error('tempo esgotado');}
test('WebSocket real: convite e aceite, cura não afeta estranho, fogo amigo de grupo bloqueado, saída restaura PvP, recarga persiste',{timeout:25000},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-party-')),file=path.join(dir,'chars.json'),sock=net.createServer();await new Promise(r=>sock.listen(0,'127.0.0.1',r));const port=sock.address().port;await new Promise(r=>sock.close(r));
 const [x,z]=field(),salt=crypto.randomBytes(16),hash=crypto.scryptSync('teste123',salt,32).toString('hex'),rec=(z,rpg,hp)=>({salt:salt.toString('hex'),hash,x,z,rpg,hp});
 const healer=make('willowScepter');healer.inventory.manaPotion=2;fs.writeFileSync(file,JSON.stringify({'grupo/curador':rec(z,healer,388),'grupo/tanque':rec(z+3,R.profile(),20),'grupo/estranho':rec(z+6,R.profile(),10),'outro/isolado':rec(z+3,R.profile(),5)}));
 const ch=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:String(port),DATA_FILE:file},stdio:['ignore','pipe','pipe']});let log='';ch.stdout.on('data',b=>log+=b);ch.stderr.on('data',b=>log+=b);const all=[];
 async function join(name,world='grupo'){const ws=new WS('ws://127.0.0.1:'+port),rx=[];all.push(ws);ws.on('message',b=>rx.push(JSON.parse(b)));await new Promise((r,j)=>{ws.on('open',r);ws.on('error',j)});const send=m=>ws.send(JSON.stringify(m));send({t:'join',name,world,pass:'teste123',version:R.VERSION});const w=await until(()=>rx.find(m=>m.t==='welcome'));return {w,ws,send,rx,last:t=>rx.findLast(m=>m.t===t),result:req=>rx.find(m=>m.t==='castResult'&&m.req===req)}}
 try{await until(()=>log.includes('Aetherion Online em'));const a=await join('Curador'),b=await join('Tanque'),c=await join('Estranho'),outside=await join('Isolado','outro');
 b.send({t:'party',action:'accept',id:a.w.id,partyId:a.w.id});await sleep(450);assert.equal(b.last('partyState').members.length,0);
 a.send({t:'party',action:'invite',id:outside.w.id});await sleep(450);assert.equal(outside.last('partyState').invite,null);
 a.send({t:'party',action:'invite',id:b.w.id});await until(()=>b.last('partyState')?.invite?.id===a.w.id);b.send({t:'party',action:'accept'});await until(()=>a.last('partyState')?.members.length===2);
 a.send({t:'atk',k:'s1',yaw:0,req:1,heal:99999,targets:[c.w.id]});assert.equal((await until(()=>a.result(1))).ok,true);const healed=await until(()=>a.rx.find(m=>m.t==='supportFx'&&m.kind==='heal'));assert.equal(healed.id,b.w.id);assert.equal(healed.amount,40);await until(()=>b.last('s')?.me[0]===60);assert.equal(c.last('s').me[0],10);
 await sleep(1000);a.send({t:'atk',k:'s3',yaw:0,req:2});assert.equal((await until(()=>a.result(2))).ok,true);await until(()=>b.last('s')?.me[12]>0);assert.equal(c.last('s').me[12],0);
 await sleep(1100);a.send({t:'atk',k:'l0',yaw:0,req:3});assert.equal((await until(()=>a.result(3))).ok,true);await until(()=>c.rx.some(m=>m.t==='hurt'&&m.by===a.w.id&&m.id===c.w.id));assert.ok(!b.rx.some(m=>m.t==='hurt'&&m.by===a.w.id&&m.id===b.w.id));
 b.send({t:'party',action:'leave'});await until(()=>a.last('partyState')?.members.length===0);await sleep(650);a.send({t:'atk',k:'l0',yaw:0,req:4});assert.equal((await until(()=>a.result(4))).ok,true);await until(()=>b.rx.some(m=>m.t==='hurt'&&m.by===a.w.id&&m.id===b.w.id));
 a.send({t:'manaPotion',mana:99999});const elixir=await until(()=>a.rx.find(m=>m.t==='profile'&&m.profile.inventory.manaPotion===1));assert.ok(elixir.mana>0&&elixir.mana<=R.maxMana(healer));a.send({t:'manaPotion'});await sleep(150);assert.equal(a.last('profile').profile.inventory.manaPotion,1);
 a.ws.close();await until(()=>b.rx.some(m=>m.t==='leave'&&m.id===a.w.id));const again=await join('Curador');assert.ok(again.w.cooldowns[2]>0);assert.equal(again.last('partyState')?.members.length??0,0);assert.equal(again.w.profile.inventory.manaPotion,1);assert.ok(again.w.manaPotionCooldown>0);
 again.send({t:'atk',k:'s3',yaw:0,req:5,cooldown:0});assert.equal((await until(()=>again.result(5))).ok,false);
 }finally{for(const ws of all)ws.close();if(ch.exitCode===null){ch.kill('SIGTERM');await new Promise(r=>ch.once('exit',r));}fs.rmSync(dir,{recursive:true,force:true})}
});
