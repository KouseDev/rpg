'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),C=R.CITY;
test('cidade: praça acessível, construções sólidas e três caminhos de saída',()=>{
 assert.equal(C.blocked(0,0),false);
 assert.equal(C.blocked(0,-9),true);
 assert.equal(C.clearSegment(0,0,0,8),true);assert.equal(C.clearSegment(0,0,0,-9),false);
 const routes=[...C.roads,[[0,0],[0,10],[0,31]],[[0,0],[-4,0]],[[0,0],[11,5]]];
 for(const route of routes)for(let i=1;i<route.length;i++)assert.ok(R.WORLD.clearSegment(...route[i-1],...route[i]),JSON.stringify(route));
 assert.ok(R.SPAWNS.every(s=>!C.safe(s[1],s[2])&&!C.blocked(s[1],s[2])));
});

test('mundo compartilhado: muros, portões abertos, corrimãos, árvores e migração de saves',()=>{
 const W=R.WORLD;
 for(const g of W.gates){
  const point=(x,z)=>[g.x+x*Math.cos(g.turn)+z*Math.sin(g.turn),g.z-x*Math.sin(g.turn)+z*Math.cos(g.turn)];
  assert.ok(W.clearSegment(...point(0,-2),...point(0,2)),g.name);
  assert.equal(W.clearSegment(...point(2.7,-2),...point(2.7,2)),false,g.name);
 }
 assert.equal(W.clearSegment(0,28,4,28),false);
 assert.ok(W.clearSegment(0,25,0,30));
 const t=W.trees.find(t=>Math.hypot(t[0],t[1])>150);
 assert.equal(W.free(t[0],t[1]),false);
 assert.ok(W.free(...W.recover(t[0],t[1])));
 assert.equal(W.clearSegment(299,0,301,0),false);
 assert.ok(W.free(0,0));assert.equal(W.RADIUS,300);
 for(const [kind,x,z] of R.SPAWNS){const p=R.spawnPoint(x,z,R.MONSTERS[kind].r,W.cir,W.box);assert.ok(W.free(...p,R.MONSTERS[kind].r));}
});

test('cidadela: quatro lados da praça caminháveis, altura e pedestal sólidos',()=>{
 const W=R.WORLD,base=W.H(0,0);
 const stairs=[[[0,0],[0,-4.5]],[[0,-18],[0,-13.5]],[[9,-9],[4.5,-9]],[[-9,-9],[-4.5,-9]]];
 for(const [a,b] of stairs){
  assert.ok(W.clearSegment(...a,...b),JSON.stringify([a,b]));
  assert.ok(W.clearSegment(...b,...a),'descida');
  assert.ok(Math.abs(W.walkHeight(...b)-base-.72)<.02,'piso elevado');
  assert.ok(Math.abs(W.walkHeight(...a)-W.H(...a))<.08,'solo original');
 }
 assert.equal(W.clearSegment(0,-5.5,0,-9),false,'cristal e pedestal sólidos');
 assert.deepEqual(W.recover(0,-4.5),[0,-4.5],'preserva save na plataforma');
});

test('reino modular: três interiores acessíveis, paredes, móveis e nove residências sólidas',()=>{
 const W=R.WORLD;
 for(const d of C.halls){
  const pt=(x,z)=>C.worldPoint(d,x,z),outside=pt(0,d.d/2+1),inside=pt(0,0);
  assert.ok(W.clearSegment(...outside,...inside),d.id+' entrada');
  assert.ok(W.clearSegment(...inside,...outside),d.id+' saída');
  assert.equal(W.clearSegment(...pt(d.door/2+.55,d.d/2+1),...pt(d.door/2+.55,d.d/2-1)),false,d.id+' fachada');
  assert.equal(W.clearSegment(...inside,...pt(0,-d.d/2-1)),false,d.id+' parede traseira');
  for(const f of d.furniture)assert.equal(W.free(...pt(f.x,f.z)),false,d.id+' móvel');
 }
 for(const d of C.houses){
  assert.equal(W.free(d.x,d.z),false,'residência fechada');
  assert.ok(W.free(...W.recover(d.x,d.z)),'migração de save em residência');
 }
 assert.equal(C.houses.length,9);
 for(const d of C.walls){const p=(z)=>C.worldPoint(d,0,z);assert.equal(W.clearSegment(...p(-1.8),...p(1.8)),false,'muralha contínua')}
 assert.equal(R.SPAWNS.length,44);
});

test('forja: acesso sem colisor fantasma e câmera distingue parede de passagem',()=>{
 const W=R.WORLD,y=W.H(0,0);
 assert.ok(W.clearSegment(10.5,6,15,6));
 assert.ok(!W.box.some(b=>b[0]===11.25&&b[1]===5.65));
 assert.ok(!W.box.some(b=>b[0]===-22.7&&b[1]===-12.25));
 assert.equal(W.cameraDistance(13,y+1.45,5,1,0,0,6),6);
 assert.ok(W.cameraDistance(13,y+1.45,7.2,1,0,0,6)<3);
 assert.equal(W.cameraDistance(13,y+7,7.2,1,0,0,6),6);
 for(const p of W.livingProps.filter(p=>p.kind.startsWith('house'))){
  const b=W.buildingBase(p.x,p.z,p.w,p.d,p.turn);
  assert.ok(b.top>=W.H(p.x,p.z)&&b.bottom<W.H(p.x,p.z)&&b.height>0);
 }
});
