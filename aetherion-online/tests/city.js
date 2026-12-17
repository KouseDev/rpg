'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../public/rpg'),C=R.CITY;
test('cidade: praça acessível, construções sólidas e três caminhos de saída',()=>{
 assert.equal(C.blocked(0,0),false);
 assert.equal(C.blocked(0,-9),true);
 assert.equal(C.clearSegment(0,0,0,8),false);
 const routes=[[[0,0],[-1,8],[1,10],[0,33]],[[0,0],[23,-5],[26,-8],[34,-10]],[[0,0],[-27,-6],[-29,-8],[-53,-28],[-58,-28],[-66,-20],[-65,-10]],[[0,0],[-16,-3],[-21,-8]],[[0,0],[-4,0]],[[0,0],[11,5]]];
 for(const route of routes)for(let i=1;i<route.length;i++)assert.ok(C.clearSegment(...route[i-1],...route[i]),JSON.stringify(route));
 assert.ok(R.SPAWNS.every(s=>!C.safe(s[1],s[2])&&!C.blocked(s[1],s[2])));
});
