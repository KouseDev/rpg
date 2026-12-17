'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),C=require('../public/cloud-client');
const local='http://127.0.0.1:3000',cloud=C.DEFAULT;
test('cloud client defaults to hosted world from launcher without changing local or solo modes',()=>{
 assert.equal(C.initialAddress('?cloud=1',local,'http://old-host:3000'),cloud);
 assert.equal(C.initialAddress('?local=1',local,cloud),'');assert.equal(C.initialAddress('?world=Amigos',cloud,'old'),'');
});
test('cloud client exact room preserved from invite, secure host and local fallback',()=>{
 const a=C.target(cloud+'/?world=Meus-Amigos',local,'errado');assert.equal(a.world,'Meus-Amigos');assert.equal(a.url,'wss://aetherion-online-a3vf.onrender.com');
 assert.equal(C.target('aetherion-online-a3vf.onrender.com',local,'Amigos').url,a.url);
 assert.equal(C.target('',local,'Amigos').url,'ws://127.0.0.1:3000');
 assert.throws(()=>C.target('http://192.168.0.1',cloud,'Amigos'));assert.throws(()=>C.target(cloud+'/?key=secret',local,'Amigos'));
 assert.equal(C.invite(cloud,local,'','Mundo-A'),cloud+'/?world=Mundo-A');
 assert.equal(C.invite(cloud+'/?world=MundoId',local,'','Outro'),cloud+'/?world=MundoId');assert.equal(C.invite('http://127.0.0.1:3000',local,'','Mundo'),'');
});
