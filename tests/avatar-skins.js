'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),T=require('three'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../public/index.html'),'utf8'),piece=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
test('casaco sem antebraço: pele ponderada cobre ombro a punho e só aparece nos trajes importados',()=>{
 const model=new T.Group(),skin=new T.MeshStandardMaterial({color:0xe4b38c}),shoulder=new T.Bone(),elbow=new T.Bone();model.add(shoulder);shoulder.position.set(.212,1.405,0);shoulder.add(elbow);elbow.position.set(0,-.29,0);shoulder.name='motion_aL';elbow.name='motion_eL';
 const ctx=vm.createContext({T,model,skin,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),skinLayerName:'realAdventurer'});
 vm.runInContext(piece('const skinMats=new Map();','const sleeveProfile=')+'\n'+piece('const armUnderlayProfile=','for(const [side,a]')+'\n'+piece('function baseMeshVisibility(','function styleAdventurer(')+'\n'+piece('function hasAvatarAncestor(','const outfitTemplates=')+'\nthis.make=skinnedLimb;this.profile=armUnderlayProfile;this.show=baseMeshVisibility;',ctx);
 const cover=ctx.make(shoulder,elbow,ctx.profile,.29,.085,[skin],'outfitSkin_L');cover.visible=false;
 const sleeve=new T.Mesh(new T.BoxGeometry(.1,.28,.1),skin);sleeve.name='original_sleeve';model.add(sleeve);const layer=new T.Group();layer.name='avatarOutfitLayer';model.add(layer);const outfit=new T.Mesh(new T.BoxGeometry(.2,.4,.2),skin);layer.add(outfit);
 ctx.show(model,'outfit');assert.ok(cover.visible);assert.equal(sleeve.visible,false);assert.equal(outfit.visible,true);
 const pos=cover.geometry.attributes.position,weights=cover.geometry.attributes.skinWeight;let lo=Infinity,hi=-Infinity;for(let i=0;i<pos.count;i++){lo=Math.min(lo,pos.getY(i));hi=Math.max(hi,pos.getY(i));assert.ok(Math.abs(weights.getX(i)+weights.getY(i)-1)<1e-6);}
 assert.ok(lo<=.86&&hi>=1.40,'pele cobre toda a extensão do braço');assert.equal(cover.skeleton.bones[1],elbow);
 elbow.rotation.x=-1.1;model.updateMatrixWorld(true);cover.skeleton.update();const original=new T.Vector3().fromBufferAttribute(pos,pos.count-1),bent=cover.boneTransform(pos.count-1,original.clone());assert.ok(bent.distanceTo(original)>.1,'antebraço deforma junto ao cotovelo');
 ctx.show(model,false);assert.equal(cover.visible,false);ctx.show(model,true);assert.equal(cover.visible,false);assert.equal(sleeve.visible,true);ctx.show(model,'outfit');assert.equal(cover.visible,true);
});
