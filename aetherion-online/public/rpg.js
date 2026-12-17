/* Regras compartilhadas por cliente solo e servidor. No multiplayer, só o servidor concede recompensas. */
(function(root,factory){
 if(typeof module==='object'&&module.exports) module.exports=factory();
 else root.AetherionRPG=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const MAX_LEVEL=30, ITEMS={
  training:{name:'Espada de aprendiz',rarity:'comum',slot:'weapon',power:0,level:1},
  iron:{name:'Espada de ferro',rarity:'incomum',slot:'weapon',power:5,level:2},
  fang:{name:'Lâmina do predador',rarity:'raro',slot:'weapon',power:12,level:4},
  eclipse:{name:'Espada do Eclipse',rarity:'épico',slot:'weapon',power:22,level:8},
  cloth:{name:'Túnica de aprendiz',rarity:'comum',slot:'armor',armor:0,level:1},
  leather:{name:'Colete de couro',rarity:'incomum',slot:'armor',armor:3,level:2},
  hide:{name:'Armadura do caçador',rarity:'raro',slot:'armor',armor:7,level:4},
  stone:{name:'Couraça rúnica',rarity:'épico',slot:'armor',armor:12,level:8},
  potion:{name:'Poção de cura',rarity:'comum',heal:45},
  meat:{name:'Carne de javali',rarity:'comum'},
  pelt:{name:'Pele de lobo',rarity:'comum'},
  gel:{name:'Essência viscosa',rarity:'comum'},
  shard:{name:'Fragmento rúnico',rarity:'incomum'}
 };
 const MONSTERS={
  boar:{name:'Javali selvagem',level:1,hp:60,posture:40,r:.60,damage:18,speed:4.6,charge:10,aggro:13,range:6.8,windup:.75,active:.65,recover:1.1,respawn:18,xp:26,gold:8,loot:[['meat',1],['potion',.35],['iron',.16],['leather',.20]]},
  slime:{name:'Gota musgosa',level:2,hp:75,posture:28,r:.65,damage:14,speed:2.8,charge:6,aggro:11,range:3.6,windup:.6,active:.48,recover:.8,respawn:20,xp:35,gold:10,loot:[['gel',1],['potion',.45],['iron',.20],['leather',.22]]},
  wolf:{name:'Lobo cinzento',level:4,hp:125,posture:55,r:.65,damage:28,speed:6.4,charge:13,aggro:17,range:5.8,windup:.42,active:.5,recover:.85,respawn:23,xp:75,gold:22,loot:[['pelt',1],['potion',.40],['fang',.13],['hide',.18]]},
  golem:{name:'Sentinela de pedra',level:8,hp:290,posture:115,r:1.05,damage:43,speed:2.7,charge:5.3,aggro:12,range:3.8,windup:1.15,active:.58,recover:1.7,respawn:36,xp:190,gold:55,loot:[['shard',1],['potion',.55],['eclipse',.11],['stone',.15]]}
 };
 // Grupos em regiões diferentes do mesmo cenário. Índices de spawn são estáveis.
 const SPAWNS=[
  ['boar',-10,12],['boar',-24,-8],['boar',-16,29],['boar',-29,9],['boar',-37,-19],
  ['slime',27,-18],['slime',38,-28],['slime',19,-38],['slime',46,-9],
  ['wolf',-57,-45],['wolf',-69,-53],['wolf',-52,-65],['wolf',-75,-22],['wolf',-62,-10],
  ['golem',53,61],['golem',69,72],['golem',79,53]
 ];
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const int=(v,min,max,def)=>Number.isSafeInteger(v)?Math.min(max,Math.max(min,v)):def;
 const required=level=>Math.round(70+(level-1)*45+Math.pow(level-1,1.55)*18);
 function profile(raw){
  const r=raw&&typeof raw==='object'?raw:{}, inv={training:1,cloth:1};
  if(r.inventory&&typeof r.inventory==='object') for(const id of Object.keys(ITEMS)){
   const n=int(r.inventory[id],0,999,0);if(n)inv[id]=ITEMS[id].slot?1:n;
  }
  else inv.potion=3;
  const level=int(r.level,1,MAX_LEVEL,1),eq=r.equipment||{};
  const equipment={weapon:'training',armor:'cloth'};
  for(const slot of Object.keys(equipment)){const id=eq[slot];if(typeof id==='string'&&own(ITEMS,id)&&ITEMS[id].slot===slot&&inv[id]&&ITEMS[id].level<=level)equipment[slot]=id;}
  return {level,xp:level===MAX_LEVEL?0:int(r.xp,0,required(level)-1,0),gold:int(r.gold,0,99999999,0),kills:int(r.kills,0,99999999,0),inventory:inv,equipment};
 }
 function stats(p){return {maxHp:100+12*(p.level-1),power:(p.level-1)*2+ITEMS[p.equipment.weapon].power,armor:(p.level-1)+ITEMS[p.equipment.armor].armor};}
 function equip(p,id){if(typeof id!=='string'||!own(ITEMS,id)||!p.inventory[id])return false;const item=ITEMS[id];if(!item.slot||p.level<item.level)return false;p.equipment[item.slot]=id;return true;}
 function consume(p,id,hp){if(id!=='potion'||!p.inventory.potion||hp<=0||hp>=stats(p).maxHp)return null;p.inventory.potion--;return Math.min(stats(p).maxHp,hp+ITEMS.potion.heal);}
 function reward(p,type,random=Math.random){
  if(!own(MONSTERS,type))return null;
  const m=MONSTERS[type], before=p.level, xp=m.xp, gold=m.gold, drops=[];
  p.gold=Math.min(99999999,p.gold+gold);p.kills=Math.min(99999999,p.kills+1);
  if(p.level<MAX_LEVEL){p.xp+=xp;while(p.level<MAX_LEVEL&&p.xp>=required(p.level)){p.xp-=required(p.level);p.level++;}if(p.level===MAX_LEVEL)p.xp=0;}
  for(const [id,chance] of m.loot) if(random()<chance){if(ITEMS[id].slot&&p.inventory[id])continue;if((p.inventory[id]||0)>=999)continue;p.inventory[id]=(p.inventory[id]||0)+1;drops.push(id);}
  return {xp,gold,drops,levels:p.level-before,monster:m.name};
 }
 function spawnPoint(x,z,r,cir,box){
  const clear=(a,b)=>Math.hypot(a,b)<135&&!cir.some(c=>Math.hypot(a-c[0],b-c[1])<c[2]+r+.4)&&!box.some(c=>a>c[0]-r&&a<c[2]+r&&b>c[1]-r&&b<c[3]+r);
  if(clear(x,z))return [x,z];
  for(let d=2;d<=18;d+=2)for(let j=0;j<16;j++){let a=x+Math.cos(j*Math.PI/8)*d,b=z+Math.sin(j*Math.PI/8)*d;if(clear(a,b))return [a,b];}
  return [x,z];
 }
 function region(x,z){return x>40&&z>38?'Ruínas do Eclipse':x< -43?'Floresta de Eldryn':x>15&&z< -10?'Brejo de Lúmen':Math.hypot(x,z)<10?'Acampamento inicial':'Campos de Valen';}
 return {MAX_LEVEL,ITEMS,MONSTERS,SPAWNS,required,profile,stats,equip,consume,reward,spawnPoint,region};
});
