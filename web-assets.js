'use strict';
// Optional, explicitly selected browser assets. Private/unknown models are never
// copied automatically into this folder or fetched from external services.
const fs=require('node:fs/promises'),path=require('node:path'),zlib=require('node:zlib'),{promisify}=require('node:util');
const unzip=promisify(zlib.gunzip),counts=Object.freeze({'village-furniture.glb':2,'beast-black-dragon.glb':3,'secret-forasteiro.glb':2,'adventurer.glb':5,'avatar-outfits.glb':9,'motion.json':2,'beast-boar.glb':1,'beast-centaur.glb':3,'beast-centipede.glb':7,'beast-dragon.glb':3,'beast-forest.glb':5,'beast-noxariel.glb':3,'beast-sentinel.glb':3,'beast-slime.glb':2});
const cache=new Map();
function browserAsset(name){
 if(!Object.hasOwn(counts,name))return Promise.reject(Object.assign(Error('Asset not configured'),{code:'ENOENT'}));
 if(!cache.has(name)){
  const dir=path.join(__dirname,'public','cloud-assets');
  const read=Promise.all(Array.from({length:counts[name]},(_,i)=>fs.readFile(path.join(dir,name+'.gz.'+String(i).padStart(3,'0'))))).then(parts=>unzip(Buffer.concat(parts),{maxOutputLength:12*1024*1024})).catch(err=>{cache.delete(name);throw err;});
  cache.set(name,read);
 }
 return cache.get(name);
}
module.exports={browserAsset};
