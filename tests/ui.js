'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8'),css=fs.readFileSync(require.resolve('../public/polish.css'),'utf8');
function fixture(){
 const nodes=new Map(),attrs=new Map(),calls=[];let locked=false;
 function node(id){if(!nodes.has(id))nodes.set(id,{id,inert:false,attrs:new Map(),setAttribute(k,v){this.attrs.set(k,v)},removeAttribute(k){this.attrs.delete(k)},querySelector(){return node(id+'-card')},append(el){el.parentElement=this},focus(){calls.push('focus:'+id)},classList:{toggle(){}}});return nodes.get(id)}
 const context={$:node,P:{vx:2,vz:3},C:{state:'guard'},NET:{on:true,send:m=>calls.push(m.t)},paused:true,inventoryOpen:false,atlasOpen:false,npcOpen:null,expeditionOpen:false,hasStarted:true,isSolo:false,drag:true,clearKeys(){calls.push('clear')},locked:()=>locked,document:{body:{dataset:{}},querySelector:()=>node('center'),exitPointerLock(){locked=false;calls.push('unlock')},activeElement:{blur(){calls.push('blur')}}}};
 vm.createContext(context);
 const start=html.indexOf('const UI_SCREENS='),end=html.indexOf('const locked=',start);
 vm.runInContext(html.slice(start,end)+'\nthis.open=showScreen;this.snapshot=()=>({uiScreen,paused,inventoryOpen,npcOpen,atlasOpen,expeditionOpen,ignoreUnlock});',context);
 return {context,node,calls,lock:()=>locked=true};
}
test('UI: exatamente um diálogo ativo, foco e HUD coerentes em cada transição',()=>{
 const {context:c,node,lock,calls}=fixture();
 for(const [s,id,npc] of [['inventory','rpgpanel'],['npc','npcpanel','captain'],['housing','housingPanel'],['expedition','expeditionPanel'],['bestiary','atlasPanel'],['owner','ownerPanel'],['dead','dead'],['menu','menu'],['play',null]]){
  lock();c.open(s,npc);const x=c.snapshot();
  assert.equal(x.uiScreen,s);assert.equal(c.document.body.dataset.screen,s);assert.equal(node('gameHud').inert,s!=='play');assert.equal(x.inventoryOpen,s==='inventory');assert.equal(x.npcOpen,s==='npc'?npc:null);assert.equal(x.atlasOpen,s==='bestiary');assert.equal(x.expeditionOpen,s==='expedition');assert.equal(x.paused,s!=='play');assert.equal(c.P.vx,0);
  for(const screen of ['rpgpanel','npcpanel','housingPanel','expeditionPanel','atlasPanel','ownerPanel','dead','menu']){assert.equal(node(screen).inert,screen!==id);assert.equal(node(screen).attrs.get('aria-hidden'),String(screen!==id));}
  assert.equal(node('notice').parentElement.id,id?id+'-card':'center');
 }
 assert.ok(calls.includes('unlock'));assert.ok(calls.includes('focus:rez'));assert.ok(calls.includes('blur'));assert.equal(c.C.state,'free');
});
test('UI: estado visual central, IDs únicos e HUD sem posicionamento individual',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 for(const [screen,id] of [['menu','menu'],['inventory','rpgpanel'],['npc','npcpanel'],['housing','housingPanel'],['bestiary','atlasPanel'],['expedition','expeditionPanel'],['owner','ownerPanel'],['dead','dead']])assert.ok(css.includes('body[data-screen='+screen+'] #'+id));
 assert.ok(css.includes('body[data-screen=play] #gameHud'));
 assert.doesNotMatch(html,/\$\('(menu|rpgpanel|npcpanel|atlasPanel|expeditionPanel|dead)'\)\.style\.display/);
 assert.doesNotMatch(html,/h\.style\.top=\(\$\('hud'\)/);
});
