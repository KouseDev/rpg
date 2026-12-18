'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {resetSeason,shouldReset,MARK}=require('../reset-season'),RPG=require('../public/rpg');
test('renascimento preserves credentials, backs up progress, resets once, isolates local mode',()=>{
 const old={name:'Heroi',hash:'test-hash',salt:'test-salt',rpg:RPG.profile({level:21,gold:999}),unlocked:3,completed:true,x:100,z:20,hp:200};
 const db={'amigos/heroi':old,'#world/amigos':{unlocked:4,completed:true}};
 const r=resetSeason(db);assert.equal(r.characters,1);assert.equal(r.payload['amigos/heroi'].hash,old.hash);assert.equal(r.payload['amigos/heroi'].salt,old.salt);assert.deepEqual(r.payload['amigos/heroi'].rpg,RPG.profile());assert.equal(r.payload['amigos/heroi'].unlocked,1);assert.equal(r.payload['#world/amigos'].unlocked,1);assert.equal(r.payload[MARK].backup['amigos/heroi'].rpg.level,21);assert.equal(db['amigos/heroi'].rpg.level,21);
 r.payload['amigos/heroi'].rpg.level=2;assert.equal(resetSeason(r.payload).changed,false);assert.equal(resetSeason(r.payload).payload['amigos/heroi'].rpg.level,2);
 assert.equal(shouldReset({}),false);assert.equal(shouldReset({RENDER:'true',SUPABASE_URL:'https://example.supabase.co'}),false);assert.equal(shouldReset({AETHERION_RESET_SEASON:'0.11.0'}),true);
});
