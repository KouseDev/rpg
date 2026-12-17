'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),C=R.CITY;
test('cidade: praça acessível, construções sólidas e três caminhos de saída',()=>{
 assert.equal(C.blocked(0,0),false);
 assert.equal(C.blocked(0,-9),true);
 assert.equal(C.clearSegment(0,0,0,8),true);assert.equal(C.clearSegment(0,0,0,-9),false);
 const routes=[[[0,0],[-1,8],[1,10],[0,33]],[[0,0],[23,-5],[26,-8],[34,-10]],[[0,0],[-3,0],[-27,-6],[-29,-8],[-53,-28],[-58,-28],[-66,-20],[-73,-20],[-78,-20]],[[0,0],[-16,-3],[-21,-8]],[[0,0],[-4,0]],[[0,0],[11,5]]];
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

test('cidadela: quatro escadas, piso elevado, varanda e barreiras sem atravessar a malha',()=>{
 const W=R.WORLD,base=W.H(0,0);
 const stairs=[[[0,0],[0,-4.7]],[[0,-18],[0,-13.4]],[[9,-9],[4.6,-9]],[[-9,-9],[-4.6,-9]]];
 for(const [a,b] of stairs){
  assert.ok(W.clearSegment(...a,...b),JSON.stringify([a,b]));
  assert.ok(W.clearSegment(...b,...a),'descida');
  assert.ok(W.walkHeight(...b)-base>.60,'piso elevado');
  assert.ok(Math.abs(W.walkHeight(...a)-W.H(...a))<.08,'solo original');
 }
 assert.equal(W.clearSegment(0,-5.5,0,-9),false,'cristal e pedestal sólidos');
 assert.equal(W.clearSegment(4.5,-2.8,3.5,-4.8),false,'não escalar lateral abrupta');
 const porch=[[0,0],[-11.8,5.5],[-13.2,6.6],[-13.9,6.6]];
 for(let i=1;i<porch.length;i++){assert.ok(W.clearSegment(...porch[i-1],...porch[i]),'subida da varanda');assert.ok(W.clearSegment(...porch[i],...porch[i-1]),'descida da varanda')}
 assert.ok(W.walkHeight(...porch.at(-1))-base>1.35);
 assert.deepEqual(W.recover(0,-4.7),[0,-4.7],'preserva save na plataforma');
});
