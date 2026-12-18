'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),{createRequire}=require('node:module'),RPG=require('../public/rpg');
test('stamina por nível, progressão, limites e capacidade derivada após recarregar o save',()=>{
 for(let i=1;i<=RPG.MAX_LEVEL;i++)assert.equal(RPG.stats(RPG.profile({level:i})).maxStamina,100+5*(i-1));
 const p=RPG.profile({level:1,xp:RPG.required(1)-1}),before=RPG.stats(p);const reward=RPG.reward(p,'boar',()=>1);assert.ok(reward.levels>0);const after=RPG.stats(p);assert.equal(after.maxStamina,105);assert.equal(RPG.resizeResource(42,before.maxStamina,after.maxStamina),47);
 assert.equal(RPG.resizeResource(100,100,105),105);assert.equal(RPG.resizeResource(143,145,105),105);assert.equal(RPG.resizeResource(25,105,100),25);
 assert.equal(RPG.stats(RPG.profile(JSON.parse(JSON.stringify(p)))).maxStamina,after.maxStamina);
});
test('servidor: recompensa eleva vida e stamina; regeneração e guarda respeitam o novo limite',()=>{
 const file=path.join(__dirname,'../server.js'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-stamina-')),mod={exports:{}},ctx={require:createRequire(file),module:mod,__dirname:path.dirname(file),process:{env:{DATA_FILE:path.join(dir,'save.json')}},performance,console,Buffer,setInterval:()=>({unref(){}}),setTimeout:()=>({unref(){}})};
 try{vm.runInNewContext(fs.readFileSync(file,'utf8')+'\nmodule.exports.hooks={award,stepWorld,resizeVitals,snapshot};',ctx,{filename:file});const {award,stepWorld,snapshot,resizeVitals}=mod.exports.hooks,messages=[];
 const [kind,x,z]=RPG.SPAWN_LAYOUT.find(a=>a[0]==='boar'),p={id:1,x,z,y:RPG.WORLD.H(x,z),hp:50,stm:42,stT:0,dead:false,rpg:RPG.profile({level:1,xp:RPG.required(1)-1}),unlocked:1,ws:{readyState:1,send:m=>messages.push(JSON.parse(m)),bufferedAmount:0},jump:RPG.jumpState()},e={type:kind,x,z,hp:0,state:'dead',defeated:true,contributors:new Set([1])},w={players:new Map([[1,p]]),ens:[]};
 award(w,e,p);assert.equal(p.rpg.level,2);assert.equal(p.hp,62);assert.equal(p.stm,47);assert.equal(messages.find(m=>m.t==='profile').stamina,47);
 for(let i=0;i<300;i++)stepWorld(w,1/30);assert.equal(p.stm,105);p.guard=true;p.stm=90;stepWorld(w,1);assert.equal(p.stm,90);p.guard=false;stepWorld(w,1);assert.equal(p.stm,105);
 snapshot(w);assert.equal(messages.findLast(m=>m.t==='s').me[1],105);
 let before=RPG.stats(p.rpg);p.rpg=RPG.profile({level:1});resizeVitals(p,before);assert.equal(p.stm,100);
 }finally{fs.rmSync(dir,{force:true,recursive:true})}
});
