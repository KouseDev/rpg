/* Regras compartilhadas por cliente solo e servidor. No multiplayer, só o servidor concede recompensas. */
(function(root,factory){
 if(typeof module==='object'&&module.exports) module.exports=factory(require('./city'),require('./world'));
 else root.AetherionRPG=factory(root.AetherionCity,root.AetherionWorld);
})(typeof globalThis!=='undefined'?globalThis:this,function(CITY,WORLD){
 'use strict';
 const VERSION='0.6.2', MAX_LEVEL=30, WORLD_RADIUS=WORLD.RADIUS, SAFE_RADIUS=9, ITEMS={
  training:{name:'Espada de aprendiz',rarity:'comum',slot:'weapon',power:0,level:1},
  iron:{name:'Espada de ferro',rarity:'incomum',slot:'weapon',power:5,level:2},
  fang:{name:'Lâmina do predador',rarity:'raro',slot:'weapon',power:12,level:4},
  eclipse:{name:'Espada do Eclipse',rarity:'épico',slot:'weapon',power:22,level:8},
  luminaBlade:{name:'Lâmina de Lúmina',rarity:'épico',slot:'weapon',power:36,level:18},
  cloth:{name:'Túnica de aprendiz',rarity:'comum',slot:'armor',armor:0,level:1},
  leather:{name:'Colete de couro',rarity:'incomum',slot:'armor',armor:3,level:2},
  hide:{name:'Armadura do caçador',rarity:'raro',slot:'armor',armor:7,level:4},
  stone:{name:'Couraça rúnica',rarity:'épico',slot:'armor',armor:12,level:8},
  luminaArmor:{name:'Couraça de Ametista',rarity:'épico',slot:'armor',armor:21,level:20},
  potion:{name:'Poção de cura',rarity:'comum',heal:45},
  meat:{name:'Carne de javali',rarity:'comum'},
  pelt:{name:'Pele de lobo',rarity:'comum'},
  gel:{name:'Essência viscosa',rarity:'comum'},
  shard:{name:'Fragmento rúnico',rarity:'incomum'}
 };
 const APPEARANCE={skin:['Clara','Dourada','Morena','Escura'],hair:['Castanho','Preto','Louro','Prateado','Ruivo','Azul'],cloth:['Azul','Verde','Vinho','Cinza','Violeta'],style:['Curto','Lateral','Comprido']};
 function appearance(raw){const result={};for(const [k,options] of Object.entries(APPEARANCE)){result[k]=Number.isInteger(raw?.[k])&&raw[k]>=0&&raw[k]<options.length?raw[k]:0;}return result;}
 const MONSTERS={
  boar:{name:'Javali selvagem',level:1,hp:60,posture:40,r:.60,damage:18,speed:4.6,charge:10,aggro:13,range:6.8,windup:.75,active:.65,recover:1.1,respawn:18,xp:26,gold:8,loot:[['meat',1],['potion',.35],['iron',.16],['leather',.20]]},
  slime:{name:'Gota musgosa',level:2,hp:75,posture:28,r:.65,damage:14,speed:2.8,charge:6,aggro:11,range:3.6,windup:.6,active:.48,recover:.8,respawn:20,xp:35,gold:10,loot:[['gel',1],['potion',.45],['iron',.20],['leather',.22]]},
  wolf:{name:'Lobo cinzento',level:4,hp:125,posture:55,r:.65,damage:28,speed:6.4,charge:13,aggro:17,range:5.8,windup:.42,active:.5,recover:.85,respawn:23,xp:75,gold:22,loot:[['pelt',1],['potion',.40],['fang',.13],['hide',.18]]},
  golem:{name:'Sentinela de pedra',level:8,hp:290,posture:115,r:1.05,damage:43,speed:2.7,charge:5.3,aggro:12,range:3.8,windup:1.15,active:.58,recover:1.7,respawn:36,xp:190,gold:55,loot:[['shard',1],['potion',.55],['eclipse',.11],['stone',.15]]}
 };
 MONSTERS.direwolf={...MONSTERS.wolf,name:'Wendigo da geada',level:12,hp:345,posture:105,damage:47,speed:7,charge:14,xp:280,gold:80,respawn:28};
 MONSTERS.guardian={...MONSTERS.golem,name:'Devorador ancestral',level:16,hp:620,posture:170,damage:66,xp:470,gold:130,respawn:42};
 MONSTERS.warden={...MONSTERS.golem,name:'Arauto de Âmbar',level:18,hp:1050,posture:190,r:1.65,damage:58,speed:3.15,charge:7.8,aggro:21,range:5.4,windup:1.12,active:.65,recover:1.55,respawn:100,xp:950,gold:340,loot:[['shard',1],['potion',1],['eclipse',.45],['stone',.45]]};
 MONSTERS.lumina={...MONSTERS.slime,name:'Esporo de Lúmina',level:18,hp:350,damage:41,posture:75,speed:3.2,xp:320,gold:85,loot:[['gel',1],['potion',.6],['luminaBlade',.07]]};
 MONSTERS.luminaWolf={...MONSTERS.wolf,name:'Fera de Safira',level:20,hp:510,damage:55,posture:120,speed:6.5,xp:455,gold:120,loot:[['pelt',1],['potion',.6],['luminaBlade',.19]]};
 MONSTERS.luminaSentinel={...MONSTERS.golem,name:'Colosso de Ametista',level:22,hp:850,damage:70,posture:190,xp:680,gold:185,loot:[['shard',1],['potion',.65],['luminaArmor',.24],['luminaBlade',.20]]};
 function tempo(type,hp){const d=MONSTERS[type];return type==='warden'&&hp<=d.hp*.5?{...d,charge:10.4,windup:.74,damage:d.damage+10,recover:1.1}:d;}
 // Grupos em regiões diferentes do mesmo cenário. Índices de spawn são estáveis.
 const SPAWNS=[
  ['boar',0,33],['boar',-24,38],['boar',-16,29],['boar',-39,38],['boar',-69,-19],
  ['slime',40,-18],['slime',45,-28],['slime',35,-45],['slime',48,-9],
  ['wolf',-67,-45],['wolf',-69,-53],['wolf',-52,-72],['wolf',-75,-22],['wolf',-75,-10],
  ['golem',53,61],['golem',69,72],['golem',79,53],
  ['wolf',-105,-65],['wolf',-124,-45],['golem',116,78],['golem',105,98],
  ['direwolf',-85,-145],['direwolf',-115,-150],['direwolf',-145,-120],['direwolf',-155,-90],['direwolf',-95,-185],['direwolf',-42,-180],
  ['guardian',130,88],['guardian',152,110],['guardian',166,60],['guardian',185,35],['guardian',141,143],['guardian',93,160],
  ['direwolf',-202,-144],['direwolf',-232,-110],['direwolf',-235,-143],['wolf',-245,25],['wolf',-190,115],['golem',179,190],['guardian',239,105],['guardian',228,146],['guardian',188,185],['boar',-27,110],['slime',89,-175]
 ];
 const FLOOR_SPAWNS=[
 ['warden',...WORLD.BOSS],
 ...[[-18,24],[18,22],[-20,10],[19,5],[-7,28],[29,31]].map(([x,z])=>['lumina',WORLD.F2.x+x,z]),
 ...[[-42,2],[-31,-20],[42,0],[36,-23],[0,-23]].map(([x,z])=>['luminaWolf',WORLD.F2.x+x,z]),
 ...[[-25,-48],[25,-46],[0,-59],[55,-16],[-55,-12]].map(([x,z])=>['luminaSentinel',WORLD.F2.x+x,z])
 ];
 const ALL_SPAWNS=[...SPAWNS,...FLOOR_SPAWNS];
 function portalAt(x,z){const a=WORLD.PORTAL,b=WORLD.F2.portal;if(Math.hypot(x-a[0],z-a[1])<=3.4)return 1;if(Math.hypot(x-b[0],z-b[1])<=3.4)return 2;return 0;}
 function travel(x,z,unlocked){const from=portalAt(x,z);if(!from)return {ok:false,message:'Aproxime-se de um portal.'};
 if(from===1&&unlocked!==2)return {ok:false,message:'O Arauto de Âmbar precisa ser derrotado neste mundo.'};
 return {ok:true,from,to:from===1?2:1,position:from===1?WORLD.F2.landing.slice():[WORLD.PORTAL[0],WORLD.PORTAL[1]+3]};}
 function restorePosition(x,z,unlocked){if(WORLD.floor(x,z)===2&&unlocked!==2)return [0,0];return WORLD.recover(x,z);}
 // Vila e pontos de interação compartilhados por cliente e servidor.
 const NPCS={
  captain:{name:'Lyra',role:'Capitã da Vigília',x:-4,z:0,dialog:'Bem-vindo a Aetheria. Os caminhos além dos muros precisam de aventureiros. Posso confiar uma missão a você?'},
  merchant:{name:'Orin',role:'Mercador',x:-21,z:-8,dialog:'Ouro por provisões, e materiais de caça por ouro. Fazemos bons negócios!'},
  smith:{name:'Kael',role:'Ferreiro',x:11,z:5,dialog:'Uma lâmina confiável faz toda a diferença. Escolha uma arma ou armadura para sua próxima jornada.'}
 };
 const LANDMARKS=WORLD.landmarks;
 const VILLAGE_BOXES=[];
 const QUESTS={
  first_hunt:{name:'Primeiros passos',desc:'Derrote 3 javalis nos Campos de Valen.',type:'boar',target:3,level:1,xp:60,gold:36,potions:2},
  marsh:{name:'O brejo luminoso',desc:'Derrote 4 gotas musgosas no Brejo de Lúmen.',type:'slime',target:4,level:2,prereq:'first_hunt',xp:100,gold:65,potions:2},
  wolf_pack:{name:'O uivo de Eldryn',desc:'Derrote 4 lobos na Floresta de Eldryn.',type:'wolf',target:4,level:4,prereq:'marsh',xp:200,gold:120,potions:3},
  ruins:{name:'Ecos de pedra',desc:'Derrote 3 sentinelas nas Ruínas do Eclipse.',type:'golem',target:3,level:8,prereq:'wolf_pack',xp:390,gold:220,potions:4},
  frost:{name:'O inverno que uiva',desc:'Derrote 5 wendigos da geada nas Terras de Nivara.',type:'direwolf',target:5,level:12,prereq:'ruins',xp:780,gold:450,potions:5},
  ancient:{name:'A vigília ancestral',desc:'Derrote 4 devoradores nas Terras de Âmbar.',type:'guardian',target:4,level:16,prereq:'frost',xp:1250,gold:750,potions:6}
 };
 const SHOP={merchant:{buy:{potion:12},sell:{meat:5,gel:7,pelt:12,shard:25}},smith:{buy:{iron:55,leather:45,fang:160,hide:140,eclipse:450,stone:390,luminaBlade:1450,luminaArmor:1600},sell:{}}};
 const npcNear=(id,x,z)=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(NPCS,id)&&Math.hypot(x-NPCS[id].x,z-NPCS[id].z)<=3;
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
  const quests={};
  if(r.quests&&typeof r.quests==='object')for(const id of Object.keys(QUESTS)){const saved=r.quests[id],def=QUESTS[id];if(saved&&typeof saved==='object'){const count=int(saved.count,0,def.target,0);quests[id]={count,state:saved.state==='claimed'?'claimed':count>=def.target?'ready':'active'};}}
  return {level,xp:level===MAX_LEVEL?0:int(r.xp,0,required(level)-1,0),gold:int(r.gold,0,99999999,0),kills:int(r.kills,0,99999999,0),inventory:inv,equipment,quests,appearance:appearance(r.appearance)};
 }
 function stats(p){return {maxHp:100+12*(p.level-1),power:(p.level-1)*2+ITEMS[p.equipment.weapon].power,armor:(p.level-1)+ITEMS[p.equipment.armor].armor};}
 function equip(p,id){if(typeof id!=='string'||!own(ITEMS,id)||!p.inventory[id])return false;const item=ITEMS[id];if(!item.slot||p.level<item.level)return false;p.equipment[item.slot]=id;return true;}
 function consume(p,id,hp){if(id!=='potion'||!p.inventory.potion||hp<=0||hp>=stats(p).maxHp)return null;p.inventory.potion--;return Math.min(stats(p).maxHp,hp+ITEMS.potion.heal);}
 function gain(p,xp,gold){
  const before=p.level;p.gold=Math.min(99999999,p.gold+gold);
  if(p.level<MAX_LEVEL){p.xp+=xp;while(p.level<MAX_LEVEL&&p.xp>=required(p.level)){p.xp-=required(p.level);p.level++;}if(p.level===MAX_LEVEL)p.xp=0;}
  return p.level-before;
 }
 function questStatus(p,id){
  if(!own(QUESTS,id))return 'locked';const d=QUESTS[id],q=p.quests[id];
  if(q)return q.state;
  return p.level>=d.level&&(!d.prereq||p.quests[d.prereq]?.state==='claimed')?'available':'locked';
 }
 function questAction(p,id,action){
  if(typeof id!=='string'||!own(QUESTS,id))return {ok:false,message:'Missão desconhecida.'};
  const q=QUESTS[id],state=questStatus(p,id);
  if(action==='accept'&&state==='available'){p.quests[id]={count:0,state:'active'};return {ok:true,message:'Missão aceita: '+q.name};}
  if(action==='claim'&&state==='ready'){
   p.quests[id].state='claimed';const levels=gain(p,q.xp,q.gold);p.inventory.potion=Math.min(999,(p.inventory.potion||0)+q.potions);
   return {ok:true,message:'Missão concluída: '+q.name,reward:{monster:q.name,xp:q.xp,gold:q.gold,drops:[],levels}};
  }
  return {ok:false,message:'A missão ainda não pode ser realizada.'};
 }
 function trade(p,npc,id,action){
  if(typeof npc!=='string'||!own(SHOP,npc)||typeof id!=='string'||!own(ITEMS,id)||!['buy','sell'].includes(action))return {ok:false,message:'Negociação inválida.'};
  const catalog=SHOP[npc][action];if(!own(catalog,id))return {ok:false,message:'Item indisponível.'};
  const price=catalog[id],item=ITEMS[id],count=p.inventory[id]||0;
  if(action==='buy'){
   if(p.gold<price)return {ok:false,message:'Ouro insuficiente.'};
   if(item.slot&&(count||p.level<item.level))return {ok:false,message:count?'Você já tem esse equipamento.':'Nível insuficiente.'};
   if(count>=999)return {ok:false,message:'Limite de itens atingido.'};
   p.gold-=price;p.inventory[id]=count+1;return {ok:true,message:item.name+' comprado por '+price+' ouro.'};
  }
  if(count<1)return {ok:false,message:'Você não tem esse material.'};
  if(p.gold>99999999-price)return {ok:false,message:'Limite de ouro atingido.'};
  p.inventory[id]=count-1;p.gold+=price;return {ok:true,message:item.name+' vendido por '+price+' ouro.'};
 }
 function reward(p,type,random=Math.random){
  if(!own(MONSTERS,type))return null;
  const m=MONSTERS[type], xp=m.xp, gold=m.gold, drops=[],levels=gain(p,xp,gold),completed=[];
  p.kills=Math.min(99999999,p.kills+1);
  for(const id of Object.keys(QUESTS)){const q=p.quests[id],def=QUESTS[id];if(q?.state==='active'&&def.type===type){q.count=Math.min(def.target,q.count+1);if(q.count===def.target){q.state='ready';completed.push(def.name);}}}
  for(const [id,chance] of m.loot) if(random()<chance){if(ITEMS[id].slot&&p.inventory[id])continue;if((p.inventory[id]||0)>=999)continue;p.inventory[id]=(p.inventory[id]||0)+1;drops.push(id);}
  return {xp,gold,drops,levels,monster:m.name,completed};
 }
 function spawnPoint(x,z,r,cir,box){
  const f=WORLD.floor(x,z);const clear=(a,b)=>f===2?WORLD.floor(a,b)===2&&!WORLD.safe(a,b)&&WORLD.free(a,b,r+.15):Math.hypot(a,b)<WORLD_RADIUS-5&&!CITY.safe(a,b)&&!CITY.blocked(a,b,r)&&!cir.some(c=>Math.hypot(a-c[0],b-c[1])<c[2]+r+.4)&&!box.some(c=>a>c[0]-r&&a<c[2]+r&&b>c[1]-r&&b<c[3]+r);
  if(clear(x,z))return [x,z];
  for(let d=2;d<=18;d+=2)for(let j=0;j<16;j++){let a=x+Math.cos(j*Math.PI/8)*d,b=z+Math.sin(j*Math.PI/8)*d;if(clear(a,b))return [a,b];}
  return [x,z];
 }
 // Ciclo de vida único, usado pelo solo e pelo servidor. Só o dano letal
 // pode iniciar uma recompensa; morte nunca participa da física de movimento.
 function enemyCanBeHit(e){return e.hp>0&&!e.defeated&&e.state!=='dead'&&e.state!=='return'&&!WORLD.safe(e.x,e.z);}
 function enemyHit(e,damage,posture,kx,kz){
  if(!enemyCanBeHit(e)||!Number.isFinite(damage)||damage<=0)return null;
  e.hp=Math.max(0,e.hp-damage);e.pst-=posture;
  if(e.hp===0){e.state='dead';e.t=0;e.defeated=true;e.kx=e.kz=0;e.stuck=0;return 'dead';}
  e.kx=kx;e.kz=kz;
  if(e.pst<=0){e.pst=e.def.posture;e.state='stun';e.t=0;return 'stun';}
  if(e.state!=='charge'&&e.state!=='windup'){e.state='hurt';e.t=0;}
  return 'dmg';
 }
 function claimEnemyReward(e){
  if(e.state!=='dead'||e.hp!==0||!e.defeated||e.rewarded)return false;
  e.rewarded=true;return true;
 }
 function enemyReset(e){
  e.x=e.hx;e.z=e.hz;e.hp=e.mhp;e.pst=e.def.posture;e.state='idle';e.t=0;e.kx=e.kz=0;e.stuck=0;e.returnStuck=0;
  e.contributors?.clear();e.hs?.clear();e.did=false;e.defeated=false;e.rewarded=false;
 }
 function enemyReturn(e){
  if(e.hp<=0||e.state==='dead'||e.defeated||e.state==='return')return;
  e.state='return';e.t=0;e.kx=e.kz=0;e.stuck=0;e.returnStuck=0;e.contributors?.clear();
 }
 function enemyPath(e,ax,az,bx,bz){
  return !WORLD.safe(bx,bz)&&WORLD.clearSegment(ax,az,bx,bz,e.r);
 }
 // Escolhe um desvio curto sem atravessar objetos. Não altera o limite da arena.
 function enemyDetour(e,ax,az,dx,dz){
  const len=Math.hypot(dx,dz);if(len<1e-6)return false;
  const ang=Math.atan2(dx,dz);
  for(const turn of [0,.55,-.55,1.1,-1.1,1.57,-1.57]){
   const x=ax+Math.sin(ang+turn)*len,z=az+Math.cos(ang+turn)*len;
   if(enemyPath(e,ax,az,x,z)){e.x=x;e.z=z;return true;}
  }
  return false;
 }
 // Retorno não recebe dano e não regenera no caminho. Se não houver rota,
 // reassenta no spawn depois de alguns segundos, sem uma nova recompensa.
 function enemyLifecycle(e,dt){
  if(e.state==='dead'||e.hp<=0||e.defeated){
   if(e.state!=='dead'){e.state='dead';e.t=0;}
   e.hp=0;e.kx=e.kz=0;e.t+=dt;
   if(e.t>=e.def.respawn)enemyReset(e);
   return true;
  }
  if(e.state!=='return')return false;
  e.t+=dt;e.kx=e.kz=0;
  const dx=e.hx-e.x,dz=e.hz-e.z,dist=Math.hypot(dx,dz);
  if(dist<.65||e.t>=20){enemyReset(e);return true;}
  const step=Math.min(dist,e.def.speed*dt),ax=e.x,az=e.z;
  const moved=enemyDetour(e,ax,az,dx/dist*step,dz/dist*step);
  const progress=dist-Math.hypot(e.hx-e.x,e.hz-e.z);
  e.returnStuck=moved&&progress>step*.15?Math.max(0,(e.returnStuck||0)-dt*2):(e.returnStuck||0)+dt;
  if(moved)e.yaw=Math.atan2(e.x-ax,e.z-az);
  if(e.returnStuck>=2.5)enemyReset(e);
  return true;
 }
 function enemyMove(e,ax,az,dt,charged=false){
  // Um estado terminal não pode ser sobrescrito por colisões/knockback.
  if(e.hp<=0||e.defeated||e.state==='dead'){e.x=ax;e.z=az;e.kx=e.kz=0;return;}
  if(enemyPath(e,ax,az,e.x,e.z)){e.stuck=Math.max(0,(e.stuck||0)-dt*2);return;}
  const dx=e.x-ax,dz=e.z-az;e.x=ax;e.z=az;e.kx=e.kz=0;
  if(charged){if(e.state==='charge'){e.state='recover';e.t=0;}return;}
  if(e.state==='chase'){
   const moved=enemyDetour(e,ax,az,dx,dz);
   e.stuck=(e.stuck||0)+dt;
   if(moved)e.yaw=Math.atan2(e.x-ax,e.z-az);
   if(e.stuck>=2.5)enemyReturn(e);
  }else if(!enemyPath(e,ax,az,ax,az))enemyReturn(e);
 }
 function region(x,z){if(WORLD.floor(x,z)===2)return WORLD.safe(x,z)?'Refúgio de Lúmina':'Jardins de Lúmina';return CITY.safe(x,z)?'Cidadela de Aetheria':z<-95&&x<0?'Terras de Nivara':x>100&&z>0?'Terras de Âmbar':x>40&&z>38?'Ruínas do Eclipse':x< -43?'Floresta de Eldryn':x>15&&z< -10?'Brejo de Lúmen':'Campos de Valen';}
 return {VERSION,CITY,WORLD,MAX_LEVEL,WORLD_RADIUS,SAFE_RADIUS,APPEARANCE,appearance,ITEMS,MONSTERS,tempo,SPAWNS,FLOOR_SPAWNS,ALL_SPAWNS,portalAt,travel,restorePosition,NPCS,VILLAGE_BOXES,LANDMARKS,QUESTS,SHOP,required,profile,stats,equip,consume,reward,questStatus,questAction,trade,npcNear,spawnPoint,enemyCanBeHit,enemyHit,claimEnemyReward,enemyLifecycle,enemyMove,enemyReturn,region};
});
