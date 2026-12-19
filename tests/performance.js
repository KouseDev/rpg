'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),T=require('three'),PERF=require('../public/performance'),RPG=require('../public/rpg');
test('quality presets decrease GPU workload and select safe fallback',()=>{
 assert.equal(PERF.recommend(2,8),'potato');assert.equal(PERF.recommend(8,2),'potato');assert.equal(PERF.recommend(4,8),'low');assert.equal(PERF.recommend(undefined,undefined),'balanced');
 assert.equal(PERF.profile('potato').shadows,false);assert.equal(PERF.profile('potato').particleCount,0);assert.equal(PERF.profile('potato').peopleRange,0);
 assert.equal(PERF.resolution('potato',2),.5);assert.equal(PERF.resolution('potato',1,'.35'),.35);assert.equal(PERF.resolution('low',1),.72);assert.equal(PERF.profile('invalid'),PERF.PRESETS.balanced);
 assert.equal(PERF.renderDue(10,0,30,false),false);assert.equal(PERF.renderDue(34,0,30,false),true);assert.equal(PERF.renderDue(34,0,0,true),false);
});
test('terrain tiles preserve vertices, attributes, exact triangle count and winding',()=>{
 const n=12,g=new T.PlaneGeometry(64,64,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){p.setY(i,RPG.WORLD.H(p.getX(i),p.getZ(i)));c.set([i*.1,.5,.3],i*3);}g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(c,3));
 const tiles=PERF.tileTerrain(T,g,new T.MeshLambertMaterial(),n,5);
 const triangles=geom=>{const pos=geom.attributes.position,index=geom.index.array,a=[];for(let i=0;i<index.length;i+=3)a.push([...index.slice(i,i+3)].map(k=>[pos.getX(k),pos.getY(k),pos.getZ(k)].join(',')).join('|'));return a;};
 assert.deepEqual(tiles.children.flatMap(x=>triangles(x.geometry)).sort(),triangles(g).sort());
 for(const o of tiles.children){const a=o.geometry.attributes;assert.ok(a.uv&&a.color&&a.normal);assert.ok(o.geometry.boundingSphere);assert.ok(o.receiveShadow);}
});
test('instance bounds include scaled rotated meshes; hidden matrix pruning resumes on reveal',()=>{
 const m=new T.InstancedMesh(new T.BoxGeometry(2,4,2),new T.MeshBasicMaterial(),2),mx=new T.Matrix4();
 m.setMatrixAt(0,mx.makeTranslation(-30,2,9));m.setMatrixAt(1,mx.compose(new T.Vector3(17,3,-26),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/4),new T.Vector3(3,2,1)));
 const box=PERF.instanceBounds(T,m);assert.ok(box.containsPoint(new T.Vector3(-31,0,8)));assert.ok(box.containsPoint(new T.Vector3(17,7,-26)));
 const root=new T.Group(),child=new T.Group();root.add(child);PERF.pruneHidden(root);root.visible=false;root.position.x=5;root.updateMatrixWorld(true);assert.equal(child.matrixWorld.elements[12],0);
 root.visible=true;root.updateMatrixWorld(true);assert.equal(child.matrixWorld.elements[12],5);
});
test('enemy visuals are lazy and separate from gameplay state',()=>{
 const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8');assert.match(html,/function makeEnemy\(type,sx,sz(?:,resolved=false)?\)[\s\S]*?deferredVisual:true/);assert.match(html,/if\(e.deferredVisual\)hydrateEnemy\(e\);/);assert.match(html,/if\(!e.g.visible\)return; if\(e.deferredVisual\)/);
});
test('static batches preserve world bounds and retain signs separately',()=>{
 const g=new T.Group(),opaque=new T.Mesh(new T.BoxGeometry(2,4,2),new T.MeshLambertMaterial({color:0xcc9944})),sign=new T.Mesh(new T.PlaneGeometry(2,1),new T.MeshBasicMaterial({transparent:true}));
 g.position.set(2000,4,3);opaque.position.set(3,2,10);sign.position.set(3,3,12);g.add(opaque,sign);
 const b=PERF.bakeStatic(T,g,28),mesh=b.children.find(x=>x.userData.perfBaked);
 assert.equal(b.children.length,2);assert.ok(mesh.geometry.attributes.color);const expected=new T.Box3().setFromObject(g),actual=new T.Box3().setFromObject(b);
 assert.ok(actual.min.distanceTo(expected.min)<.001);assert.ok(actual.max.distanceTo(expected.max)<.001);PERF.freezeStatic(b);assert.equal(mesh.matrixAutoUpdate,false);
});

test('cliente: neblina no primeiro quadro, reconexão e troca de qualidade nos sete andares',()=>{
 const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8');
 const start=html.indexOf('const floorThemes='),end=html.indexOf('function setFloor(f)',start);
 assert.ok(start>=0&&end>start);
 const apply=new Function(html.slice(start,end)+';return applyFloorFog')();
 assert.ok(html.includes('applyFloorFog(scene.fog,activeFloor,q,budget.shadows)'));
 const fog=new T.Fog(0);
 for(const f of [5,4,5,6,7,6,5,4,3,2,1,99]){
  for(const q of ['balanced','high','low','potato','balanced']){
   apply(fog,f,q,PERF.profile(q).shadows);
   assert.ok(Number.isFinite(fog.near)&&fog.near>0&&Number.isFinite(fog.far)&&fog.far>fog.near);
   if(q==='low')assert.deepEqual([fog.near,fog.far],[54,112]);
   if(q==='balanced'&&f>=5&&f<=7)assert.deepEqual([fog.near,fog.far],{5:[58,240],6:[38,190],7:[68,285]}[f]);
  }
 }
 const W=RPG.WORLD;
 for(const f of [5,6,7]){
  const a=RPG.travel(...W.FLOORS[f-1].next,f);
  assert.equal(a.to,f);assert.equal(W.floor(...a.position),f);
  assert.deepEqual(RPG.restorePosition(...a.position,f),a.position);
 }
});
