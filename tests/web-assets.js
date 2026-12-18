'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),net=require('node:net'),{browserAsset}=require('../web-assets');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const parse=bin=>{assert.equal(bin.toString('ascii',0,4),'glTF');assert.equal(bin.readUInt32LE(4),2);assert.equal(bin.readUInt32LE(8),bin.length);return JSON.parse(bin.toString('utf8',20,20+bin.readUInt32LE(12)))};
test('arquivos web recuperáveis: modelos completos, esqueletos e clipes aprovados',async()=>{
 const avatar=parse(await browserAsset('adventurer.glb'));assert.ok(avatar.skins.length>0);const rig=avatar.skins[0].joints.map(i=>avatar.nodes[i].name);for(const n of ['hips','head','tL','kL','fL','tR','kR','fR','aL','aR','hL','hR'])assert.ok(rig.includes(n),n);
 const outfits=parse(await browserAsset('avatar-outfits.glb'));for(const n of ['maleRanger','femaleRanger','malePeasant','femalePeasant'])assert.ok(outfits.nodes.some(x=>x.name===n&&x.skin!==undefined),n);
 const clips=JSON.parse(await browserAsset('motion.json'));for(const n of ['idle','walk','run','sprint','attack0'])assert.ok(clips.clips[n]?.frames.length,n);assert.equal(clips.clips.mcoHeavy,undefined);await assert.rejects(browserAsset('forest-elf.glb'));
});
test('servidor web sem originais: entrega avatar, trajes e movimento completos', {timeout:12000},async()=>{
 const tmp=net.createServer();await new Promise(r=>tmp.listen(0,'127.0.0.1',r));const port=tmp.address().port;await new Promise(r=>tmp.close(r));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-web-')),url='http://127.0.0.1:'+port,child=spawn(process.execPath,['server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(port),DATA_FILE:path.join(dir,'save.json'),AETHERION_WEB_ASSETS:'1'},stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',b=>log+=b);
 try{const t=Date.now()+7000;while(!log.includes('Aetherion Online em')&&Date.now()<t)await sleep(30);assert.ok(log.includes('Aetherion Online em'));
 for(const name of ['adventurer.glb','avatar-outfits.glb','motion.json']){const r=await fetch(url+'/'+name);assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await browserAsset(name));const h=await fetch(url+'/'+name,{method:'HEAD'});assert.equal(h.headers.get('content-length'),String((await browserAsset(name)).length));}
 assert.equal((await fetch(url+'/gait.js')).status,200);assert.equal((await fetch(url+'/atmosphere.js')).status,200);assert.equal((await fetch(url+'/forest-elf.glb')).status,404);assert.equal((await(await fetch(url+'/version')).json()).version,require('../public/rpg').VERSION);
 }finally{if(child.exitCode===null){child.kill('SIGTERM');await new Promise(r=>child.once('exit',r))}fs.rmSync(dir,{force:true,recursive:true})}
});
