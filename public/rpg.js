/* Regras compartilhadas por cliente solo e servidor. No multiplayer, só o servidor concede recompensas. */
(function(root,factory){
 if(typeof module==='object'&&module.exports) module.exports=factory(require('./city'),require('./world'));
 else root.AetherionRPG=factory(root.AetherionCity,root.AetherionWorld);
})(typeof globalThis!=='undefined'?globalThis:this,function(CITY,WORLD){
 'use strict';
 const VERSION='0.11.1', MAX_LEVEL=85, WORLD_RADIUS=WORLD.RADIUS, SAFE_RADIUS=9, ITEMS={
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
  manaPotion:{name:'Elixir de mana',rarity:'comum',mana:true},
  meat:{name:'Carne de javali',rarity:'comum'},
  pelt:{name:'Pele de lobo',rarity:'comum'},
  gel:{name:'Essência viscosa',rarity:'comum'},
  shard:{name:'Fragmento rúnico',rarity:'incomum'}
 };
 Object.assign(ITEMS,{
  bronze:{name:'Sabre do explorador',rarity:'incomum',slot:'weapon',power:8,level:3},
  rangerArmor:{name:'Manto da Vigília',rarity:'raro',slot:'armor',armor:10,level:6},
  frostBlade:{name:'Espada de Nivara',rarity:'épico',slot:'weapon',power:29,level:12},
  amberArmor:{name:'Armadura de Âmbar',rarity:'épico',slot:'armor',armor:17,level:15},
  moonBlade:{name:'Espada Lunar',rarity:'épico',slot:'weapon',power:48,level:23},
  moonArmor:{name:'Armadura da Lua',rarity:'épico',slot:'armor',armor:29,level:24},
  solarBlade:{name:'Lâmina Solar',rarity:'épico',slot:'weapon',power:61,level:27},
  solarArmor:{name:'Placas de Solária',rarity:'épico',slot:'armor',armor:37,level:28},
  royalBlade:{name:'Juramento do Rei',rarity:'lendário',slot:'weapon',power:78,level:32},
  royalArmor:{name:'Armadura do Regente',rarity:'lendário',slot:'armor',armor:47,level:33},
  emberBlade:{name:'Fim da Brasa',rarity:'lendário',slot:'weapon',power:96,level:37},
  emberArmor:{name:'Couraça de Obsidiana',rarity:'lendário',slot:'armor',armor:59,level:38},
  vesperBlade:{name:'Herança de Vesper',rarity:'lendário',slot:'weapon',power:124,level:44},
  vesperArmor:{name:'Placas do Crepúsculo',rarity:'lendário',slot:'armor',armor:75,level:45},
  crystal:{name:'Cristal de Lúmina',rarity:'incomum'},
  sunstone:{name:'Pedra solar',rarity:'raro'},
  ember:{name:'Brasa eterna',rarity:'raro'},
  royalSeal:{name:'Selo de Solária',rarity:'épico'},
  vesperSeal:{name:'Selo de Vesper',rarity:'épico'}, dragonScale:{name:'Escama do dragão ancestral',rarity:'lendário'}
 });
 Object.assign(ITEMS,{
  thornBlade:{name:'Lâmina dos Espinhos',rarity:'lendário',slot:'weapon',power:145,level:48},thornArmor:{name:'Traje de Thalor',rarity:'lendário',slot:'armor',armor:92,level:48},
  soulBlade:{name:'Espada das Almas',rarity:'lendário',slot:'weapon',power:174,level:59},soulArmor:{name:'Placas de Nharis',rarity:'lendário',slot:'armor',armor:119,level:59},
  nightBlade:{name:'Lâmina do Último Céu',rarity:'mítico',slot:'weapon',power:220,level:71},nightArmor:{name:'Couraça de Ônix',rarity:'mítico',slot:'armor',armor:150,level:71},
  thornBow:{name:'Arco das Raízes',rarity:'lendário',slot:'weapon',style:'archer',power:139,level:48},thornStaff:{name:'Cajado de Thalor',rarity:'lendário',slot:'weapon',style:'mage',power:145,level:48},thornScepter:{name:'Cetro das Raízes',rarity:'lendário',slot:'weapon',style:'healer',power:140,level:48},thornDaggers:{name:'Presas de Thalor',rarity:'lendário',slot:'weapon',style:'assassin',power:142,level:48},thornGreat:{name:'Montante espinhoso',rarity:'lendário',slot:'weapon',style:'great',power:144,level:48},thornTwin:{name:'Gêmeas de Thalor',rarity:'lendário',slot:'weapon',style:'dual',power:148,level:48},
  soulBow:{name:'Arco espectral',rarity:'lendário',slot:'weapon',style:'archer',power:169,level:59},soulStaff:{name:'Cajado dos Ecos',rarity:'lendário',slot:'weapon',style:'mage',power:174,level:59},soulScepter:{name:'Cetro dos Peregrinos',rarity:'lendário',slot:'weapon',style:'healer',power:170,level:59},soulDaggers:{name:'Punhais espectrais',rarity:'lendário',slot:'weapon',style:'assassin',power:172,level:59},soulGreat:{name:'Montante de Nharis',rarity:'lendário',slot:'weapon',style:'great',power:175,level:59},soulTwin:{name:'Gêmeas das Almas',rarity:'lendário',slot:'weapon',style:'dual',power:179,level:59},
  nightBow:{name:'Arco de Nocthar',rarity:'mítico',slot:'weapon',style:'archer',power:215,level:71},nightStaff:{name:'Cajado do Último Céu',rarity:'mítico',slot:'weapon',style:'mage',power:220,level:71},nightScepter:{name:'Cetro da Última Vigília',rarity:'mítico',slot:'weapon',style:'healer',power:216,level:71},nightDaggers:{name:'Punhais de Ônix',rarity:'mítico',slot:'weapon',style:'assassin',power:219,level:71},nightGreat:{name:'Montante do Eclipse Final',rarity:'mítico',slot:'weapon',style:'great',power:224,level:71},nightTwin:{name:'Gêmeas do Último Céu',rarity:'mítico',slot:'weapon',style:'dual',power:228,level:71},
  amberSap:{name:'Seiva ancestral',rarity:'raro'},soulFragment:{name:'Fragmento de alma',rarity:'épico'},onyxScale:{name:'Escama de ônix',rarity:'lendário'},
  secretBlade:{name:'Juramento do Forasteiro',rarity:'mítico',slot:'weapon',power:19,level:4,secret:true},
  masterBlade:{name:'Vontade do Mestre',rarity:'mítico',slot:'weapon',power:500,level:1,devOnly:true},
  masterStaff:{name:'Cajado da Criação',rarity:'mítico',slot:'weapon',style:'mage',power:485,level:1,devOnly:true},
  masterScepter:{name:'Cetro da Origem',rarity:'mítico',slot:'weapon',style:'healer',power:480,level:1,devOnly:true},
  masterTwin:{name:'Gêmeas do Criador',rarity:'mítico',slot:'weapon',style:'dual',power:510,level:1,devOnly:true},
  masterArmor:{name:'Armadura do Arquiteto',rarity:'mítico',slot:'armor',armor:500,level:1,devOnly:true}
 });
 // Combat styles are inferred from the equipped weapon, not from a client-claimed class.
 const STYLES=Object.freeze({
  knight:{name:'Cavaleiro',description:'Combate equilibrado, defesa e quebra de postura.',guard:1,crit:.12,dodge:18},
  archer:{name:'Arqueiro',description:'Disparos precisos à distância; apenas um alvo por flecha. Guarda frágil.',guard:1.65,crit:.16,dodge:16},
  assassin:{name:'Assassino',description:'Adagas velozes, críticos frequentes e alcance curto. Evite enfrentar golpes de frente.',guard:1.5,crit:.28,dodge:14},
  dual:{name:'Dançarino das Lâminas',description:'Duas espadas, combos amplos e ataque forte. Exige domínio e bastante stamina.',guard:1.25,crit:.18,dodge:19},
  great:{name:'Espadachim pesado',description:'Uma espada de duas mãos, ataques lentos e forte quebra de postura.',guard:.95,crit:.12,dodge:22},
  mage:{name:'Mago',description:'Cajados, conjuração à distância e mana própria. Use esquiva para manter distância.',guard:1.8,crit:.10,dodge:17},
  healer:{name:'Curandeiro',description:'Suporte de grupo, cura e proteção; também combate sozinho com luz sagrada.',guard:1.7,crit:.08,dodge:17}
 });
 Object.assign(ITEMS,{
  hunterBow:{name:'Arco do Batedor',rarity:'incomum',slot:'weapon',style:'archer',power:3,level:2},
  frostBow:{name:'Arco da Geada',rarity:'raro',slot:'weapon',style:'archer',power:24,level:12},
  lunarBow:{name:'Arco da Lua Crescente',rarity:'épico',slot:'weapon',style:'archer',power:43,level:23},
  dawnBow:{name:'Arco da Aurora',rarity:'lendário',slot:'weapon',style:'archer',power:72,level:32},
  duskBow:{name:'Arco das Estrelas',rarity:'lendário',slot:'weapon',style:'archer',power:115,level:44},
  thiefDaggers:{name:'Adagas da Névoa',rarity:'incomum',slot:'weapon',style:'assassin',power:4,level:3},
  frostDaggers:{name:'Garras de Nivara',rarity:'raro',slot:'weapon',style:'assassin',power:26,level:12},
  lunarDaggers:{name:'Presas da Lua',rarity:'épico',slot:'weapon',style:'assassin',power:44,level:23},
  dawnDaggers:{name:'Agulhas da Coroa',rarity:'lendário',slot:'weapon',style:'assassin',power:71,level:32},
  duskDaggers:{name:'Lâminas do Silêncio',rarity:'lendário',slot:'weapon',style:'assassin',power:116,level:44},
  guardSword:{name:'Espada e escudo da Vigília',rarity:'raro',slot:'weapon',style:'knight',shield:true,power:11,level:4},
  royalShield:{name:'Espada e escudo da Coroa',rarity:'lendário',slot:'weapon',style:'knight',shield:true,power:76,level:32},
  heavyIron:{name:'Montante do Peregrino',rarity:'raro',slot:'weapon',style:'great',power:13,level:5},
  heavyMoon:{name:'Montante da Lua',rarity:'épico',slot:'weapon',style:'great',power:45,level:23},
  heavyDusk:{name:'Montante de Obsidiana',rarity:'lendário',slot:'weapon',style:'great',power:111,level:44},
  twinDawn:{name:'Gêmeas do Firmamento',rarity:'lendário',slot:'weapon',style:'dual',power:82,level:34},
  twinDusk:{name:'Gêmeas do Equinócio',rarity:'lendário',slot:'weapon',style:'dual',power:132,level:46},
  oakStaff:{name:'Cajado de Salgueiro',rarity:'comum',slot:'weapon',style:'mage',power:2,level:1},
  frostStaff:{name:'Cajado da Bruma',rarity:'raro',slot:'weapon',style:'mage',power:25,level:12},
  lunarStaff:{name:'Cajado de Ametista',rarity:'épico',slot:'weapon',style:'mage',power:46,level:23},
  dawnStaff:{name:'Cajado da Aurora',rarity:'lendário',slot:'weapon',style:'mage',power:77,level:32},
  duskStaff:{name:'Cajado do Crepúsculo',rarity:'lendário',slot:'weapon',style:'mage',power:119,level:44},
  willowScepter:{name:'Cetro da Alvorada',rarity:'comum',slot:'weapon',style:'healer',power:2,level:1},
  frostScepter:{name:'Cetro da Fonte',rarity:'raro',slot:'weapon',style:'healer',power:23,level:12},
  lunarScepter:{name:'Cetro da Lua Serena',rarity:'épico',slot:'weapon',style:'healer',power:42,level:23},
  dawnScepter:{name:'Cetro do Sol Benevolente',rarity:'lendário',slot:'weapon',style:'healer',power:74,level:32},
  duskScepter:{name:'Cetro da Esperança',rarity:'lendário',slot:'weapon',style:'healer',power:115,level:44}
 });
 // Combat arts are original, unlocked by character level and current weapon.
 // Both slots retain their cooldown across weapon changes / reconnections.
 const SKILL_KEYS=Object.freeze(['s1','s2','s3','s4']), MAX_COOLDOWN=34;
 const SKILLS=Object.freeze({
  knight:[{name:'Corte Crescente',level:2,w:.32,a:.13,r:.43,d:35,rg:2.85,c:22,p:28,arc:.42,targets:2,cooldown:5,color:0x8de2ff,desc:'Um corte ascendente concentrado.'},{name:'Ruptura da Vigília',level:6,w:.57,a:.16,r:.58,d:46,rg:3.15,c:35,p:52,arc:.05,targets:3,cooldown:10,color:0xffd18b,desc:'Golpe amplo para quebrar postura.'}],
  archer:[{name:'Flecha Celeste',level:2,w:.42,a:.10,r:.36,d:30,rg:19,c:23,p:9,arc:.96,targets:1,cooldown:5,color:0xa7e6ff,desc:'Disparo rápido de longo alcance.'},{name:'Tiro do Horizonte',level:8,w:.75,a:.10,r:.52,d:52,rg:24,c:36,p:21,arc:.96,targets:1,cooldown:10,color:0xe9ca8f,desc:'Disparo preciso e poderoso.'}],
  assassin:[{name:'Corte da Névoa',level:3,w:.15,a:.10,r:.30,d:31,rg:1.95,c:17,p:13,arc:.48,targets:1,cooldown:4,color:0x92d0c5,desc:'Ataque curto e veloz.'},{name:'Vórtice Sombrio',level:8,w:.30,a:.13,r:.46,d:40,rg:2.35,c:27,p:25,arc:-.15,targets:3,cooldown:8,color:0xba96ef,desc:'Corte circular de adagas.'}],
  great:[{name:'Ruptura do Solo',level:5,w:.48,a:.18,r:.55,d:48,rg:3.35,c:29,p:55,arc:.10,targets:3,cooldown:6,color:0xe6b57a,desc:'Montante contra a postura do inimigo.'},{name:'Fenda Titânica',level:12,w:.69,a:.18,r:.68,d:63,rg:3.7,c:41,p:72,arc:-.05,targets:4,cooldown:11,color:0xff9d71,desc:'Golpe poderoso, lento e abrangente.'}],
  dual:[{name:'Espiral do Firmamento',level:34,w:.28,a:.15,r:.43,d:52,rg:3.0,c:29,p:31,arc:.05,targets:3,cooldown:5,color:0x9fbaff,desc:'Corte combinado das duas lâminas.'},{name:'Dança do Eclipse',level:40,w:.56,a:.17,r:.61,d:69,rg:3.35,c:43,p:45,arc:-.32,targets:4,cooldown:11,color:0xff9bda,desc:'Artes cruzadas em um amplo arco.'}],
  mage:[{name:'Orbe Ígneo',level:2,w:.55,a:.11,r:.52,d:40,rg:15,c:0,mana:27,p:15,arc:.96,targets:1,cooldown:6,color:0xff9258,projectile:'arcane',desc:'Orbe de fogo concentrado em um alvo.'},{name:'Pulso Glacial',level:8,w:.70,a:.16,r:.55,d:38,rg:5.1,c:0,mana:39,p:32,arc:.05,targets:3,cooldown:11,color:0x83e7ff,projectile:'pulse',slow:3,desc:'Geada contra até três alvos; reduz sua marcha por 3 s.'}],
  healer:[{name:'Luz Restauradora',level:2,w:.48,a:.10,r:.38,d:0,rg:12,c:0,mana:22,p:0,arc:-1,targets:1,cooldown:5,color:0x81e4ad,support:'heal',heal:.24,desc:'Cura o companheiro mais ferido no alcance (ou você).'},
   {name:'Onda de Renovação',level:8,w:.65,a:.10,r:.48,d:0,rg:9,c:0,mana:38,p:0,arc:-1,targets:5,cooldown:12,color:0x7deac6,support:'heal',heal:.18,desc:'Restaura a vida de até cinco membros próximos, incluindo você.'}]
 });
 // Higher arts extend the same four universal slots; no paywall, purchased skills or external assets.
 const advanced={
  knight:[{name:'Baluarte da Vigília',level:14,w:.35,a:.10,r:.42,d:0,rg:1,c:35,p:0,arc:-1,targets:1,cooldown:17,color:0xe9c884,support:'ward',self:true,ward: .32,wardTime:6,desc:'Protege você de ataques de criaturas por até 6 s.'},{name:'Julgamento da Coroa',level:25,w:.62,a:.14,r:.62,d:76,rg:3.9,c:48,p:65,arc:-.25,targets:4,cooldown:19,color:0xffe3aa,desc:'Golpe amplo que rompe a postura.'}],
  archer:[{name:'Chuva de Cometas',level:14,w:.63,a:.12,r:.52,d:39,rg:16,c:34,p:22,arc:.65,targets:4,cooldown:14,color:0x9bddff,projectile:'volley',desc:'Dispara uma salva contra até quatro alvos à frente.'},{name:'Estrela Perfurante',level:25,w:.82,a:.10,r:.62,d:91,rg:26,c:47,p:34,arc:.97,targets:1,cooldown:20,color:0xffd27f,desc:'Flecha concentrada de longo alcance.'}],
  assassin:[{name:'Marca da Penumbra',level:14,w:.22,a:.10,r:.38,d:60,rg:2.3,c:27,p:18,arc:.6,targets:1,cooldown:12,color:0xb19ded,desc:'Estocada rápida de alto dano.'},{name:'Lua Carmesim',level:25,w:.46,a:.15,r:.56,d:75,rg:2.7,c:42,p:31,arc:-.35,targets:4,cooldown:18,color:0xff8194,desc:'Corte circular que atinge até quatro inimigos.'}],
  great:[{name:'Ímpeto da Montanha',level:18,w:.60,a:.18,r:.70,d:75,rg:4,c:43,p:93,arc:.18,targets:3,cooldown:15,color:0xffb977,desc:'Golpe pesado de enorme quebra de postura.'},{name:'Terra Partida',level:28,w:.94,a:.20,r:.85,d:105,rg:4.8,c:54,p:95,arc:-.4,targets:4,cooldown:23,color:0xff8f4e,desc:'Impacto de longo preparo contra vários alvos.'}],
  dual:[{name:'Constelação de Aço',level:42,w:.38,a:.14,r:.53,d:90,rg:3.8,c:47,p:51,arc:-.35,targets:4,cooldown:16,color:0xa3caff,desc:'Corte cruzado poderoso.'},{name:'Última Aurora',level:48,w:.70,a:.19,r:.72,d:126,rg:4.2,c:62,p:70,arc:-.65,targets:5,cooldown:24,color:0xfca4e7,desc:'Golpe amplo das duas espadas.'}],
  mage:[{name:'Relâmpagos da Tempestade',level:14,w:.70,a:.12,r:.55,d:54,rg:12,c:0,mana:42,p:45,arc:.45,targets:3,cooldown:14,color:0xc2b3ff,projectile:'lightning',desc:'Descargas em até três inimigos no cone à frente.'},{name:'Nova Astral',level:25,w:.95,a:.14,r:.70,d:85,rg:7.5,c:0,mana:58,p:52,arc:-1,targets:5,cooldown:22,color:0xffb679,projectile:'pulse',desc:'Explosão circular de energia astral.'}],
  healer:[{name:'Santuário de Âmbar',level:14,w:.52,a:.10,r:.48,d:0,rg:10,c:0,mana:40,p:0,arc:-1,targets:5,cooldown:18,color:0xffd490,support:'ward',ward:.32,wardTime:7,desc:'Barreira contra criaturas para até cinco aliados por até 7 s.'},{name:'Graça da Aurora',level:25,w:.86,a:.12,r:.60,d:0,rg:12,c:0,mana:58,p:0,arc:-1,targets:5,cooldown:26,color:0xb1ffdd,support:'heal',heal:.34,desc:'Grande cura em área; não revive personagens caídos.'}]
 };
 for(const [style,arts] of Object.entries(advanced)){SKILLS[style].push(...arts);Object.freeze(SKILLS[style]);}
 const magicStyle=style=>style==='mage'||style==='healer';
 const sameParty=(a,b)=>a===b||!!a.partyId&&a.partyId===b.partyId;
 const masteryRank=(p,style=styleOf(p))=>Math.min(10,Math.floor((p.mastery?.[style]||0)/100)+1);
 const masteryBonus=(p,style)=>1+(masteryRank(p,style)-1)*.01;
 function masteryAward(p,style,type){
  if(!own(STYLES,style)||!own(MONSTERS,type)||masteryRank(p,style)>=10)return 0;
  const m=MONSTERS[type],gain=Math.max(1,Math.round((m.boss?32:6+Math.floor(m.level/4))*Math.max(.15,1-Math.max(0,p.level-m.level-5)*.06)));
  const old=p.mastery?.[style]||0;p.mastery??={};p.mastery[style]=Math.min(900,old+gain);return p.mastery[style]-old;
 }
 // Restoration is capped against the RECIPIENT'S health; level and weapon determine output.
 function healAmount(caster,target,d){return Math.max(1,Math.min(Math.round(stats(target).maxHp*.40),Math.round((11+stats(caster).maxHp*d.heal+(d.power??stats(caster).power)*.30)*(d.mastery??masteryBonus(caster,'healer')))));}
 function supportTargets(caster,players,d,t=0){
  const origin=WORLD.floor(caster.x,caster.z);
  if(!origin||caster.dead||!d.support)return [];
  return Array.from(players).filter(p=>!p.dead&&p.hp>0&&sameParty(caster,p)&&(!d.self||p===caster)&&WORLD.floor(p.x,p.z)===origin&&WORLD.safe(p.x,p.z)===WORLD.safe(caster.x,caster.z)&&Math.hypot(p.x-caster.x,p.z-caster.z)<=d.rg&&Math.abs((p.y??WORLD.walkHeight(p.x,p.z))-(caster.y??WORLD.walkHeight(caster.x,caster.z)))<2.5&&WORLD.clearSegment(caster.x,caster.z,p.x,p.z,.12)&&(d.support==='heal'?p.hp<stats(p.rpg).maxHp:!(p.ward?.until>t&&p.ward.capacity>=wardCapacity(p.rpg,d)))).sort((a,b)=>a.hp/stats(a.rpg).maxHp-b.hp/stats(b.rpg).maxHp||a.hp-b.hp||a.id-b.id).slice(0,d.targets);
 }
 function wardCapacity(p,d){return Math.ceil(stats(p).maxHp*d.ward);}
 function absorbWard(target,dmg,t){const w=target.ward;if(!w||w.until<=t||w.capacity<=0)return {dmg,absorbed:0};const absorbed=Math.min(w.capacity,Math.round(dmg*.55));w.capacity-=absorbed;return {dmg:dmg-absorbed,absorbed};}
 const slowFactor=e=>e.slow>0?(e.def.boss?.88:.70):1;
 function applySlow(e,d){if(d.slow&&enemyCanBeHit(e))e.slow=Math.max(e.slow||0,d.slow*(e.def.boss?.65:1));}
 const castKind=d=>d.support==='heal'?'heal':d.support==='ward'?'ward':d.projectile==='arcane'?'orb':d.projectile==='pulse'?'pulse':d.projectile==='lightning'?'lightning':d.projectile==='volley'?'volley':d.style==='archer'?'flash':'slash';
 
 const skillInfo=(p,key)=>SKILLS[styleOf(p)]?.[SKILL_KEYS.indexOf(key)]||null;
 // Shared talent allocation: existing saves start with every earned point unspent.
 const TALENTS=Object.freeze({
  valor:{name:'Valor',desc:'Golpes e feitiços mais fortes',stat:'+3 poder por ponto',color:'#ffbd85'},
  bulwark:{name:'Bastião',desc:'Resistência para proteger a equipe',stat:'+12 vida e +2 defesa por ponto',color:'#8bd9d2'},
  spirit:{name:'Espírito',desc:'Energia para artes e conjurações',stat:'+6 stamina e +6 mana por ponto',color:'#aeb6ff'}
 });
 const talentBudget=p=>Math.floor(Math.max(1,Math.min(MAX_LEVEL,p.level))/5);
 const talentRank=(p,id)=>Object.hasOwn(TALENTS,id)&&Number.isSafeInteger(p.talents?.[id])?Math.min(5,Math.max(0,p.talents[id])):0;
 function restoreTalents(p,raw){let budget=talentBudget(p);const out={};for(const id of Object.keys(TALENTS)){const n=Math.min(budget,talentRank({talents:raw},id));if(n)out[id]=n;budget-=n;}return out;}
 const talentPoints=p=>Math.max(0,talentBudget(p)-Object.keys(TALENTS).reduce((n,id)=>n+talentRank(p,id),0));
 function talentAction(p,id,action){
  if(action==='reset'){p.talents={};return {ok:true,message:'Talentos redistribuídos.'};}
  if(action!=='learn'||typeof id!=='string'||!Object.hasOwn(TALENTS,id))return {ok:false,message:'Talento inválido.'};
  if(talentRank(p,id)>=5||talentPoints(p)<1)return {ok:false,message:'Sem pontos disponíveis ou talento no máximo.'};
  p.talents??={};p.talents[id]=talentRank(p,id)+1;return {ok:true,message:TALENTS[id].name+' · grau '+p.talents[id]};
 }
 const maxMana=p=>80+4*(p.level-1)+6*talentRank(p,'spirit');
 const manaRate=safe=>safe?18:8;
 function restoreCooldowns(raw,stamp=Date.now()){
  return Object.fromEntries(SKILL_KEYS.map(k=>[k,Number.isFinite(raw?.[k])?Math.max(0,Math.min(stamp+MAX_COOLDOWN*1000,raw[k])):0]));
 }
 const cooldownLeft=(cooldowns,key,stamp=Date.now())=>Math.max(0,((cooldowns?.[key]||0)-stamp)/1000);
 function restoreMana(p,value){return Number.isFinite(value)?Math.max(0,Math.min(maxMana(p),value)):maxMana(p);}
 const isProjectile=d=>(d.style==='archer'&&d.projectile!=='volley')||d.projectile==='arcane';
 const rangedAttack=d=>d.style==='archer'||magicStyle(d.style);
 const singleStrike=d=>!!d.skill||rangedAttack(d);
 const BASE_ATTACKS={
  l0:{w:.16,a:.14,r:.24,d:12,rg:2.1,c:10,p:10,tilt:.9},
  l1:{w:.14,a:.14,r:.24,d:14,rg:2.2,c:10,p:10,tilt:0},
  l2:{w:.2,a:.16,r:.38,d:22,rg:2.3,c:14,p:18,tilt:-.9},
  hv:{w:.45,a:.16,r:.5,d:34,rg:2.5,c:25,p:35,tilt:1.45,hv:true}
 };
 const styleOf=p=>ITEMS[typeof p==='string'?p:p?.equipment?.weapon]?.style||'knight';
 function attack(p,key){
  const style=styleOf(p),skill=skillInfo(p,key);
  if(skill){
   if(p.level<skill.level)return null;
   return {...skill,key,style,skill:true,hv:true,tilt:key==='s1'?1.1:-.65,crit:STYLES[style].crit,power:Math.round(stats(p).power*(style==='mage'?.82:style==='archer'?.89:1)),mana:skill.mana||0,mastery:masteryBonus(p,style)};
  }
  if(!Object.prototype.hasOwnProperty.call(BASE_ATTACKS,key)||(magicStyle(style)&&key!=='l0'&&key!=='hv'))return null;
  const heavy=key==='hv',d={...BASE_ATTACKS[key],key,style,crit:STYLES[style].crit,arc:.3,targets:Infinity,power:stats(p).power,mastery:masteryBonus(p,style)};
  if(style==='archer')Object.assign(d,{w:heavy?.75:.36,a:.13,r:heavy?.58:.37,d:heavy?32:15,rg:heavy?17:12,c:heavy?28:13,p:heavy?15:4,arc:heavy?.965:.94,targets:1,power:Math.round(d.power*.89)});
  if(style==='assassin')Object.assign(d,{w:d.w*.7,a:d.a*.8,r:d.r*.64,d:d.d*.75,rg:heavy?1.95:1.6,c:heavy?22:8,p:d.p*.55,arc:.5,power:Math.round(d.power*.73)});
  if(style==='dual')Object.assign(d,{w:d.w*.95,a:d.a,r:d.r*.86,d:d.d*1.36,rg:heavy?2.85:2.5,c:heavy?34:key==='l2'?21:16,p:d.p*1.12,arc:heavy?-.1:.12,power:Math.round(d.power*1.07)});
  if(style==='great')Object.assign(d,{w:d.w*1.55,a:d.a*1.1,r:d.r*1.35,d:d.d*1.46,rg:heavy?3.3:2.75,c:heavy?31:15,p:d.p*1.7,arc:.14,power:Math.round(d.power*1.1)});
  if(style==='mage')Object.assign(d,{w:heavy?.62:.32,a:.11,r:heavy?.48:.34,d:heavy?26:11,rg:heavy?15:11,c:0,mana:heavy?20:10,p:heavy?16:5,arc:.96,targets:1,projectile:'arcane',color:heavy?0xb398ff:0x8fe8ff,power:Math.round(d.power*.82)});
  if(style==='healer')Object.assign(d,heavy?{w:.55,a:.1,r:.7,d:0,rg:10,c:0,mana:19,p:0,arc:-1,targets:1,support:'heal',heal:.17,color:0xa7f3cb}:{w:.35,a:.11,r:.40,d:12,rg:11,c:0,mana:9,p:5,arc:.96,targets:1,projectile:'arcane',color:0xfce9a4,power:Math.round(d.power*.70)});
  return d;
 }
 // The server measures hold time; the client uses the very same charge curve.
 function bowShot(p,key,held){
  if(styleOf(p)!=='archer'||!['l0','hv'].includes(key))return null;
  const d=attack(p,key),charge=Math.max(.12,Math.min(1,(Number.isFinite(held)?held:0)/d.w));
  return {...d,charge,w:0,d:Math.round(d.d*(.38+.62*charge)),power:Math.round(d.power*(.45+.55*charge)),rg:d.rg*(.55+.45*charge),p:d.p*charge};
 }
 function guardFacing(p,x,z,yaw,ex,ez){
  const dx=ex-x,dz=ez-z,len=Math.hypot(dx,dz);
  return len<.18||(dx*Math.sin(yaw)+dz*Math.cos(yaw))/len>(ITEMS[p.equipment.weapon]?.shield?-.12:.34);
 }
 function blockDamage(p,dmg){return ITEMS[p.equipment.weapon]?.shield?0:Math.round(dmg*.1);}
 function attackTargets(enemies,x,z,yaw,d,hit){
  if(d.support||WORLD.safe(x,z)||!WORLD.floor(x,z))return [];
  const fx=Math.sin(yaw),fz=Math.cos(yaw),eligible=[];
  for(let i=0;i<enemies.length;i++){const e=enemies[i];if(hit?.has(i)||!enemyCanBeHit(e)||WORLD.floor(e.x,e.z)!==WORLD.floor(x,z))continue;
   const dx=e.x-x,dz=e.z-z,dist=Math.hypot(dx,dz)||.01,aim=(dx*fx+dz*fz)/dist;
   const forward=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);
   // An arrow hits the body, not just its center; forbid firing backwards.
   const aimed=d.projectile==='pulse'?true:isProjectile(d)?forward>=0&&side<=e.r+.19+forward*(d.projectile==='arcane'?.13:.07):aim>=(d.arc??.3)||dist<=e.r+.24;
   if(dist>d.rg+e.r+.12||!aimed||!WORLD.clearSegment(x,z,e.x,e.z,.12))continue;
   eligible.push({e,i,dx,dz,dist,aim});
  }
  eligible.sort((a,b)=>a.dist-b.dist||b.aim-a.aim||a.i-b.i);
  const cap=d.targets??Infinity;return eligible.slice(0,Math.max(0,cap-(hit?.size||0)));
 }
 function attackDamage(p,d,random=Math.random){const crit=random()<(d.crit??.12);return {crit,dmg:Math.max(1,Math.round((d.d+(d.power??stats(p).power))*(d.mastery??1)*(crit?1.8:1)*(.9+random()*.2)))}}
 const guardFactor=p=>ITEMS[p.equipment.weapon]?.shield?.74:STYLES[styleOf(p)].guard;
 const dodgeCost=p=>STYLES[styleOf(p)].dodge;
 const APPEARANCE={body:['Masculino','Feminino'],outfit:['Aventureiro 3D','Aldeão','Patrulheiro','Forasteiro secreto'],skin:['Clara','Dourada','Morena','Escura'],hair:['Castanho','Preto','Louro','Prateado','Ruivo','Azul'],cloth:['Azul','Verde','Vinho','Cinza','Violeta','Âmbar','Marfim','Petróleo'],style:['Curto','Lateral','Comprido','Franja','Rabo de cavalo','Tranças'],eyes:['Verdes','Castanhos','Azuis','Cinzentos','Âmbar'],headwear:['Sem capuz','Capuz'],accessory:['Nenhum','Broche','Manto']};
 function appearance(raw,allowSecret=true){const result={};for(const [k,options] of Object.entries(APPEARANCE)){result[k]=Number.isInteger(raw?.[k])&&raw[k]>=0&&raw[k]<options.length?raw[k]:0;}if(!allowSecret&&result.outfit===3)result.outfit=0;return result;}
 const MONSTERS={
  boar:{name:'Javali selvagem',level:1,hp:60,posture:40,r:.60,damage:18,speed:4.6,charge:10,aggro:13,range:6.8,windup:.75,active:.65,recover:1.1,respawn:18,xp:26,gold:8,loot:[['meat',1],['potion',.35],['iron',.16],['leather',.20]]},
  slime:{name:'Gelatina musgosa',level:2,hp:75,posture:28,r:.65,damage:14,speed:2.8,charge:6,aggro:11,range:3.6,windup:.6,active:.48,recover:.8,respawn:20,xp:35,gold:10,loot:[['gel',1],['potion',.45],['iron',.20],['leather',.22]]},
  wolf:{name:'Lobo cinzento',level:4,hp:125,posture:55,r:.65,damage:28,speed:6.4,charge:13,aggro:17,range:5.8,windup:.42,active:.5,recover:.85,respawn:23,xp:75,gold:22,loot:[['pelt',1],['potion',.40],['fang',.13],['hide',.18]]},
  golem:{name:'Sentinela de pedra',level:8,hp:290,posture:115,r:1.05,damage:43,speed:2.7,charge:5.3,aggro:12,range:3.8,windup:1.15,active:.58,recover:1.7,respawn:36,xp:190,gold:55,loot:[['shard',1],['potion',.55],['eclipse',.11],['stone',.15]]}
 };
 MONSTERS.direwolf={...MONSTERS.wolf,name:'Wendigo da geada',level:12,hp:345,posture:105,damage:47,speed:7,charge:14,xp:280,gold:80,respawn:28};
 MONSTERS.guardian={...MONSTERS.golem,name:'Devorador ancestral',level:16,hp:620,posture:170,damage:66,xp:470,gold:130,respawn:42};
 MONSTERS.warden={...MONSTERS.golem,name:'Arauto de Âmbar',level:18,hp:1050,posture:190,r:1.65,damage:58,speed:3.15,charge:7.8,aggro:21,range:5.4,windup:1.12,active:.65,recover:1.55,respawn:100,xp:950,gold:340,loot:[['shard',1],['potion',1],['eclipse',.45],['stone',.45]]};
 MONSTERS.lumina={...MONSTERS.slime,name:'Gelatina de Lúmina',level:18,hp:350,damage:41,posture:75,speed:3.2,xp:320,gold:85,loot:[['gel',1],['potion',.6],['luminaBlade',.07]]};
 MONSTERS.luminaWolf={...MONSTERS.wolf,name:'Fera de Safira',level:20,hp:510,damage:55,posture:120,speed:6.5,xp:455,gold:120,loot:[['pelt',1],['potion',.6],['luminaBlade',.19]]};
 MONSTERS.luminaSentinel={...MONSTERS.golem,name:'Colosso de Ametista',level:22,hp:850,damage:70,posture:190,xp:680,gold:185,loot:[['shard',1],['potion',.65],['luminaArmor',.24],['luminaBlade',.20]]};
 // Visual families retain calibrated assets; variants have distinct palettes and stats.
 for(const [id,base,name,level,hp,damage,xp,gold,extra] of [
  ['mossBoar','boar','Javali espinhoso',3,105,24,58,16,{loot:[['meat',1],['bronze',.18],['potion',.35]]}],
  ['woodStalker','wolf','Rastreador de Eldryn',6,205,34,125,35,{speed:7.2,loot:[['pelt',1],['rangerArmor',.17],['potion',.45]]}],
  ['runeGolem','golem','Guardião rúnico',10,390,49,240,68,{loot:[['shard',1],['frostBlade',.12],['rangerArmor',.12]]}],
  ['amberBeast','guardian','Fera de Âmbar',17,700,65,540,145,{loot:[['shard',1],['amberArmor',.19],['potion',.62]]}],
  ['moonStalker','luminaWolf','Espectro lunar',23,690,64,700,165,{speed:7.4,loot:[['crystal',1],['moonBlade',.15],['potion',.65]]}],
  ['crystalKnight','luminaSentinel','Cavaleiro cristalino',25,1050,78,920,260,{loot:[['crystal',1],['moonArmor',.25],['moonBlade',.18],['potion',.7]]}],
  ['luminaBoss','warden','Regente de Cristal',26,2300,92,2200,750,{boss:true,r:1.8,loot:[['crystal',1],['moonBlade',.65],['moonArmor',.65],['potion',1]]}],
  ['sunBoar','mossBoar','Javali solar',26,860,73,850,230,{loot:[['sunstone',1],['solarBlade',.12],['potion',.7]]}],
  ['redWolf','moonStalker','Lobo rubro',28,1120,87,1100,300,{loot:[['sunstone',1],['solarArmor',.20],['solarBlade',.15],['potion',.7]]}],
  ['solarKnight','crystalKnight','Sentinela do Sol',30,1560,102,1450,410,{loot:[['sunstone',1],['royalBlade',.15],['solarArmor',.25],['potion',.8]]}],
  ['royalGuard','solarKnight','Guardião da Coroa',32,1930,116,1850,490,{loot:[['sunstone',1],['royalArmor',.22],['royalBlade',.18],['potion',.8]]}],
  ['solarBoss','luminaBoss','Arconte da Aurora',34,3900,135,4200,1250,{boss:true,loot:[['royalSeal',1],['royalBlade',.75],['royalArmor',.75],['potion',1]]}],
  ['ashHound','redWolf','Cão de cinzas',34,1700,121,1800,470,{loot:[['ember',1],['emberBlade',.14],['potion',.8]]}],
  ['obsidianGolem','royalGuard','Colosso de Obsidiana',37,2400,148,2450,640,{loot:[['ember',1],['emberArmor',.23],['emberBlade',.2],['potion',.8]]}],
  ['emberWraith','obsidianGolem','Carrasco das Brasas',40,3000,166,3100,830,{loot:[['ember',1],['vesperBlade',.17],['vesperArmor',.14],['potion',.9]]}],
  ['vesperBoss','solarBoss','Vhaldrak, Dragão do Crepúsculo',45,6800,205,8800,2500,{boss:true,r:2.05,loot:[['vesperSeal',1],['dragonScale',1],['vesperBlade',.85],['vesperArmor',.85],['potion',1]]}]
 ]){const b=MONSTERS[base];MONSTERS[id]={...b,name,level,hp,damage,xp,gold,posture:Math.round(40+level*6),family:b.family||base,boss:false,...extra}}
 MONSTERS.warden.boss=true;
 // Dedicated mechanics with a consistent ID for former saves, quests and conquest.
 Object.assign(MONSTERS.warden,{patternSet:['charge','sweep','pulse'],pulse:true});
 Object.assign(MONSTERS.luminaBoss,{patternSet:['charge','ring','pulse']});
 Object.assign(MONSTERS.solarBoss,{patternSet:['charge','sweep','ring']});
 Object.assign(MONSTERS.vesperBoss,{patternSet:['breath','sweep','pulse','ring'],r:2.05,range:9.2,aggro:28,windup:1.45,recover:1.7,charge:7.0,respawn:130});
 for(const id of ['luminaBoss','solarBoss','vesperBoss'])MONSTERS[id].pulse=true;
 MONSTERS.lumina.loot.push(['crystal',.4]);MONSTERS.luminaWolf.loot.push(['crystal',.7]);MONSTERS.luminaSentinel.loot.push(['crystal',1]);
 // Season 0.11: first-floor wildlife is strictly boars, wolves and slimes.
 // Retain existing IDs for scripts and quests but give each a distinct species.
 Object.assign(MONSTERS.golem,{name:'Lobo das ruínas',family:'wolf',r:.72,speed:5.6});
 Object.assign(MONSTERS.runeGolem,{name:'Gelatina rúnica',family:'slime',r:.85,speed:3.1});
 Object.assign(MONSTERS.guardian,{name:'Javali ancestral',family:'boar',r:.92,speed:4.2});
 Object.assign(MONSTERS.amberBeast,{name:'Javali de Âmbar',family:'boar',r:1.02});
 Object.assign(MONSTERS.woodStalker,{name:'Lobo de Eldryn',family:'wolf'});
 Object.assign(MONSTERS.direwolf,{name:'Lobo branco de Nivara',family:'wolf'});
 Object.assign(MONSTERS.warden,{name:'Fenrir, Alfa de Âmbar',family:'wolf',r:1.65});
 // Different identities per realm, not recolored copies of the early wildlife.
 Object.assign(MONSTERS.lumina,{name:'Esporo ambulante',family:'golem'});
 Object.assign(MONSTERS.luminaWolf,{name:'Ent de Safira',family:'golem'});
 Object.assign(MONSTERS.moonStalker,{name:'Espírito lunar',family:'guardian'});
 Object.assign(MONSTERS.sunBoar,{name:'Legionário solar',family:'golem'});
 Object.assign(MONSTERS.redWolf,{name:'Cavaleiro rubro',family:'golem'});
 Object.assign(MONSTERS.ashHound,{name:'Escaravelho de cinzas',family:'golem'});
 const higher=[
 ['thornCrawler','luminaBoss','Rastejante de Thalor',48,'amberSap','thornBlade'],
 ['thornEnt','luminaSentinel','Ent ancestral',51,'amberSap','thornArmor'],
 ['thornCentaur','royalGuard','Guardião dos Espinhos',54,'amberSap','thornTwin'],
 ['thalorBoss','luminaBoss','Rainha do Enxame',56,'amberSap','thornBlade',true],
 ['soulWraith','emberWraith','Espectro de Nharis',59,'soulFragment','soulBlade'],
 ['soulGolem','obsidianGolem','Guardião Sepulcral',62,'soulFragment','soulArmor'],
 ['soulKnight','solarKnight','Cavaleiro sem Alma',65,'soulFragment','soulStaff'],
 ['nharisBoss','solarBoss','Regente da Necrópole',67,'soulFragment','soulBlade',true],
 ['onyxBeast','royalGuard','Fera de Ônix',70,'onyxScale','nightBlade'],
 ['onyxSentinel','obsidianGolem','Sentinela do Último Céu',73,'onyxScale','nightArmor'],
 ['onyxWraith','emberWraith','Arauto das Tempestades',76,'onyxScale','nightTwin'],
 ['noctharBoss','vesperBoss','Nocthar, Dragão do Abismo',80,'onyxScale','nightBlade',true]
 ];
 for(const [id,base,name,level,material,gear,boss=false] of higher){
  const b=MONSTERS[base];MONSTERS[id]={...b,name,level,boss,patternSet:boss?(id==='noctharBoss'?['breath','sweep','ring','pulse']:['sweep','ring','charge','pulse']):undefined,pulse:boss,r:boss?(id==='noctharBoss'?2.4:1.85):Math.min(1.2,b.r),range:boss?(id==='noctharBoss'?10:6.5):Math.min(5,b.range),aggro:boss?28:16,windup:boss?1.28:.90,recover:boss?1.65:1.12,respawn:boss?150:35,gold:Math.round(level*(boss?75:22)),loot:[[material,1],[gear,boss?1:.19],['potion',.8]]};
 }
 // Alternative class gear can also be found during the normal adventure.
 // Each new drop belongs to that species only (variant loot arrays may share references).
 for(const [type,items] of Object.entries({
  boar:[['hunterBow',.10]],mossBoar:[['thiefDaggers',.12]],wolf:[['guardSword',.10],['heavyIron',.07]],
  direwolf:[['frostBow',.12],['frostDaggers',.12]],moonStalker:[['lunarBow',.16],['lunarDaggers',.16]],
  crystalKnight:[['heavyMoon',.14]],solarBoss:[['dawnBow',.33],['dawnDaggers',.33],['royalShield',.30]],
  emberWraith:[['duskBow',.16],['duskDaggers',.16],['heavyDusk',.16]]
 })){MONSTERS[type].loot=[...MONSTERS[type].loot,...items];}
 // Combat curve: reference damage includes a reasonable weapon of the tier,
 // not the rarest drop. Regular creatures need ~4–6 normal strikes, tanks
 // ~7–8, bosses ~20–30. Rewards scale with the actual next-level requirement.
 const levelXP=level=>Math.round(70+(level-1)*45+Math.pow(level-1,1.55)*18);
 for(const [id,m] of Object.entries(MONSTERS)){
  const tier=Math.max(...Object.values(ITEMS).filter(i=>i.slot==='weapon'&&!i.devOnly&&!i.secret&&i.level<=m.level).map(i=>i.power||0));
  const power=12+2*(m.level-1)+tier*.75,heroHp=100+12*(m.level-1),family=m.family||id;
  const tank=/(golem|guardian|warden|Sentinel|Knight|Guard)/i.test(id+' '+family),agile=/wolf|stalker|hound/i.test(id+' '+family);
  const strikes=m.boss?20+(m.level-18)*.23:tank?7.2:agile?4.7:4.3;
  m.hp=Math.max(45,Math.round(power*strikes/5)*5);
  m.damage=Math.max(10,Math.round(heroHp*(m.boss?.215:tank?.168:agile?.146:.135)));
  m.posture=Math.max(24,Math.round(m.hp*(m.boss?.15:.28)));
  m.xp=m.boss?Math.round(levelXP(m.level)*.92):Math.max(id==='boar'?26:30,Math.round(levelXP(m.level)*(.30-m.level*.002)));
 }
 // Damage mitigation is proportional, so armor remains useful without
 // making endgame monsters hit for 1. No creature changes an existing save.
 function damageTaken(p,raw){
  const armor=stats(p).armor,mitigation=Math.min(.62,armor/(armor+65+p.level*1.8));
  return Math.max(1,Math.round(raw*(1-mitigation)));
 }
 // Friendly fire is possible outside refuges, but no one-shotting beginners.
 function pvpDamage(attacker,defender,raw){
  const gap=Math.max(0,attacker.level-defender.level),scale=Math.max(.30,1-gap*.018);
  return Math.max(1,Math.min(Math.round(stats(defender).maxHp*.22),damageTaken(defender,raw*.64*scale)));
 }
 function pvpTargets(attacker,players,d,hit=new Set()){
  const result=[];
  if(attacker.dead||WORLD.safe(attacker.x,attacker.z))return result;
  for(const p of players){
   if(p.id===attacker.id||sameParty(attacker,p)||d.support||p.dead||p.hp<=0||hit.has(p.id)||WORLD.safe(p.x,p.z)||WORLD.floor(p.x,p.z)!==WORLD.floor(attacker.x,attacker.z))continue;
   // Use the authoritative heights, with a small tolerance for latencies.
   if(Math.abs((p.y??WORLD.walkHeight(p.x,p.z))-(attacker.y??WORLD.walkHeight(attacker.x,attacker.z)))>(isProjectile(d)?2.4:1.55))continue;
   const dx=p.x-attacker.x,dz=p.z-attacker.z,dist=Math.hypot(dx,dz)||.01,fx=Math.sin(attacker.atk.yaw),fz=Math.cos(attacker.atk.yaw),forward=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);
   if(dist>d.rg+.43||!(d.projectile==='pulse'?true:isProjectile(d)?forward>=0&&side<=.42+forward*(d.projectile==='arcane'?.13:.07):forward/dist>=(d.arc??.3)||dist<.55)||!WORLD.clearSegment(attacker.x,attacker.z,p.x,p.z,.12))continue;
   result.push({p,dist});
  }
  return result.sort((a,b)=>a.dist-b.dist||a.p.id-b.p.id);
 }
 // Shared vertical motion, one ground jump and one air jump per landing.
 const JUMP=Object.freeze({first:7.6,second:6.65,gravity:22,max:2,minAir:.09});
 function jumpState(){return {height:0,vy:0,count:0,air:0};}
 function jumpStart(j){
  if(j.count>=JUMP.max||(j.count>0&&j.air<JUMP.minAir))return false;
  j.vy=j.count===0?JUMP.first:JUMP.second;j.count++;j.air=0;return true;
 }
 function jumpStep(j,dt){
  if(!j.count)return j;
  j.air+=dt;j.vy-=JUMP.gravity*dt;j.height+=j.vy*dt;
  if(j.height<=0&&j.vy<0){j.height=0;j.vy=0;j.count=0;j.air=0;}
  return j;
 }
 const BOSS_UNLOCK={warden:2,luminaBoss:3,solarBoss:4,vesperBoss:5,thalorBoss:6,nharisBoss:7};
 const FINAL_BOSS='noctharBoss',MAX_FLOORS=Object.keys(WORLD.FLOORS).length;
 const unlockValue=v=>Number.isInteger(v)?Math.max(1,Math.min(MAX_FLOORS,v)):1;
 function tempo(type,hp){const d=MONSTERS[type];return d.boss&&hp<=d.hp*.5?{...d,charge:d.charge*1.33,windup:d.windup*.66,damage:d.damage+Math.round(d.damage*.17),recover:d.recover*.71}:d;}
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
 // Keep all legacy indices intact; additions are appended.
 const EXPANSION_SPAWNS=[
 ...[['mossBoar',[[15,49],[-36,62],[30,77],[-45,95],[49,15]]],['woodStalker',[[-89,-58],[-93,-98],[-41,-118],[-139,-31],[-134,56],[-190,-70]]],['runeGolem',[[88,83],[118,59],[70,122],[27,143],[169,154]]],['amberBeast',[[172,118],[216,90],[219,160],[125,196],[257,63]]],['boar',[[-12,65],[18,45],[-52,56]]],['slime',[[25,-37],[62,-37],[35,-64]]],['wolf',[[-98,-14],[-106,12]]],['direwolf',[[-161,-178],[-187,-95],[-64,-164]]],['guardian',[[188,65],[210,48],[112,191]]]].flatMap(([t,ps])=>ps.map(([x,z])=>[t,x,z])),
 ...[['lumina',[[30,52],[-32,45],[9,15],[-48,28]]],['luminaWolf',[[-64,14],[65,11],[-45,-44],[48,-36]]],['luminaSentinel',[[65,-43],[-56,-56],[28,-73]]],['moonStalker',[[-66,-60],[-79,-26],[72,-33],[43,-61],[-36,-78]]],['crystalKnight',[[20,-87],[-25,-86],[56,-64],[-58,-74]]]].flatMap(([t,ps])=>ps.map(([x,z])=>[t,WORLD.F2.x+x,z])),
 ['luminaBoss',...WORLD.F2.boss],
 ...[['sunBoar',[[-33,15],[-43,33],[-53,18],[-66,47],[34,19],[51,37],[67,28]]],['redWolf',[[47,-13],[58,-24],[78,-12],[52,-49],[-24,-25],[-37,-13]]],['solarKnight',[[-54,-52],[-70,-46],[-46,-65],[30,-55],[72,-51],[-82,-8]]],['royalGuard',[[-32,-85],[29,-80],[50,-85],[-53,-87],[-11,-70]]]].flatMap(([t,ps])=>ps.map(([x,z])=>[t,WORLD.F3.x+x,z])),
 ['solarBoss',...WORLD.F3.boss],
 ...[['ashHound',[[-35,27],[-53,34],[-64,18],[41,45],[32,24],[62,31]]],['obsidianGolem',[[46,-12],[67,-17],[66,-41],[-34,-21],[-68,-20],[-44,-38]]],['emberWraith',[[-45,-46],[-67,-63],[-23,-74],[30,-65],[48,-78],[16,-79]]]].flatMap(([t,ps])=>ps.map(([x,z])=>[t,WORLD.F4.x+x,z])),
 ['vesperBoss',...WORLD.F4.boss]
 ];
 const UPPER_SPAWNS=[];
 for(const [f,types] of [[WORLD.F5,['thornCrawler','thornEnt','thornCentaur','thalorBoss']],[WORLD.F6,['soulWraith','soulGolem','soulKnight','nharisBoss']],[WORLD.F7,['onyxBeast','onyxSentinel','onyxWraith','noctharBoss']]]){
  const clusters=[[[-43,24],[-62,31],[-50,49],[-68,9],[31,32],[56,43]],[[51,-19],[67,-10],[45,-42],[76,-33],[-34,-18],[-55,-28]],[[-43,-57],[-68,-69],[-29,-82],[30,-68],[48,-80],[69,-63]]];
  for(let i=0;i<3;i++)for(const [x,z] of clusters[i])UPPER_SPAWNS.push([types[i],f.x+x,z]);UPPER_SPAWNS.push([types[3],...f.boss]);
 }
 const ALL_SPAWNS=[...SPAWNS,...FLOOR_SPAWNS,...EXPANSION_SPAWNS,...UPPER_SPAWNS];
 function portalInfo(x,z){return WORLD.PORTALS.find(p=>Math.hypot(x-p.point[0],z-p.point[1])<=3.4)||null}
 function portalAt(x,z){return portalInfo(x,z)?.from||0;}
 function travel(x,z,unlocked){const p=portalInfo(x,z);if(!p)return {ok:false,message:'Aproxime-se de um portal.'};
 if(p.to>unlockValue(unlocked))return {ok:false,message:MONSTERS[Object.keys(BOSS_UNLOCK).find(k=>BOSS_UNLOCK[k]===p.to)].name+' precisa ser derrotado com sua participação.'};
 const position=p.to>p.from?WORLD.FLOORS[p.to].landing.slice():p.to===1?[WORLD.PORTAL[0],WORLD.PORTAL[1]+3]:WORLD.FLOORS[p.to].landing.slice();
 return {ok:true,from:p.from,to:p.to,position};}
 function restorePosition(x,z,unlocked){if(WORLD.floor(x,z)>unlockValue(unlocked))return [0,0];return WORLD.recover(x,z);}
 // Vila e pontos de interação compartilhados por cliente e servidor.
 const NPCS={
  captain:{name:'Lyra',role:'Capitã da Vigília',x:-4,z:0,dialog:'Bem-vindo a Aetheria. Os caminhos além dos muros precisam de aventureiros. Posso confiar uma missão a você?'},
  merchant:{name:'Orin',role:'Mercador',x:-21,z:-8,dialog:'Ouro por provisões, e materiais de caça por ouro. Fazemos bons negócios!'},
  smith:{name:'Kael',role:'Ferreiro',x:11,z:5,dialog:'Uma lâmina confiável faz toda a diferença. Traga ouro e materiais para aprimorar suas armas e armaduras.'}
 };
 Object.assign(NPCS,{
  scout:{name:'Noah',role:'Explorador da Vigília',x:7,z:1,dialog:'Cartografe os campos e traga notícias dos postos. Também tenho contratos de caça.'},
  herbalist:{name:'Mira',role:'Boticária',x:-10,z:5,dialog:'Preciso dos materiais que encontrar fora dos muros. Podemos negociar provisões.'},
  luminaKeeper:{name:'Selene',role:'Guardiã de Lúmina',x:1075,z:49,dialog:'Os cristais perderam seu brilho. Investigue os santuários e liberte os Jardins.'},
  luminaTrader:{name:'Aren',role:'Armeiro lunar',x:1085,z:46,dialog:'Equipamentos encantados para enfrentar as feras de cristal.'},
  solarCaptain:{name:'Darian',role:'Comandante de Solária',x:2154,z:50,dialog:'Bem-vindo às muralhas solares! As patrulhas precisam de reforços. O Arconte aguarda no norte.'},
  solarSmith:{name:'Helia',role:'Mestra da forja solar',x:2167,z:49,dialog:'A forja de Solária usa pedra solar. Meu melhor aço vem das ruínas do norte.'},
  solarTrader:{name:'Ravi',role:'Intendente real',x:2154,z:63,dialog:'Comerciamos provisões e pedra solar. Ajude a abastecer o reino.'},
  vesperKeeper:{name:'Nyra',role:'Vigia do Crepúsculo',x:3235,z:68,dialog:'Vesper nunca dorme. Devemos extinguir o soberano e restaurar a passagem.'},
  vesperSmith:{name:'Bram',role:'Ferreiro de obsidiana',x:3245,z:68,dialog:'As melhores lâminas resistem às brasas. Escolha suas armas com cuidado.'}
 });
 Object.assign(NPCS,{
  thalorKeeper:{name:'Iara',role:'Vigia das Raízes',dialog:'A Rainha do Enxame ocupa o norte. Proteja a floresta.'},thalorSmith:{name:'Oren',role:'Ferreiro de Thalor',dialog:'A seiva ancestral fortalece armas.'},
  nharisKeeper:{name:'Elyra',role:'Guardião das Lanternas',dialog:'Os ecos da necrópole precisam de repouso.'},nharisSmith:{name:'Malrik',role:'Ferreiro das Almas',dialog:'Fragmentos de alma moldam equipamentos.'},
  noctharKeeper:{name:'Astra',role:'Última Vigília',dialog:'Nocthar guarda o céu além da muralha.'},noctharSmith:{name:'Varric',role:'Forja de Ônix',dialog:'Escamas de ônix resistem ao fogo do dragão.'},
  secret:{name:'O Forasteiro',role:'Personagem secreto',dialog:'Você me encontrou. Prove sua coragem e o meu juramento será seu.',secret:true}
 });
 for(const [id,station] of Object.entries(CITY.stations)){Object.assign(NPCS[id],{x:station.x,z:station.z,station:station.label});}
 // Reserve every pre-existing spawn, named destination and quest NPC before
 // adding new solid scenery. Placement is deterministic and does not alter IDs.
 WORLD.populateLiving([...ALL_SPAWNS.map(([id,x,z])=>[x,z,MONSTERS[id].r+3]),...Object.values(NPCS).map(n=>[n.x,n.z,3.6])]);
 // Preserve every legacy index and monster type; resolve the final homes in one
 // deterministic pass, with boss arenas reserved before ordinary mobs.
 function spacedSpawns(){
  const homes=[],out=new Array(ALL_SPAWNS.length);
  const order=ALL_SPAWNS.map((v,i)=>i).sort((a,b)=>Number(!!MONSTERS[ALL_SPAWNS[b][0]].boss)-Number(!!MONSTERS[ALL_SPAWNS[a][0]].boss)||a-b);
  for(const i of order){const [type,x,z]=ALL_SPAWNS[i],def=MONSTERS[type],floor=WORLD.floor(x,z);
   const legal=(a,b)=>WORLD.floor(a,b)===floor&&!WORLD.safe(a,b)&&WORLD.free(a,b,def.r+.15)&&homes.every(q=>q.floor!==floor||Math.hypot(q.x-a,q.z-b)>=(q.boss||def.boss?Math.max(24,q.r+def.r+12):14));
   let chosen=legal(x,z)?[x,z]:null;
   for(let d=2;!chosen&&d<=48;d+=2)for(let j=0;!chosen&&j<24;j++){
    const a=j*Math.PI/12,xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d;if(legal(xx,zz))chosen=[xx,zz];
   }
   if(!chosen)chosen=spawnPoint(x,z,def.r);
   out[i]=[type,...chosen];homes.push({x:chosen[0],z:chosen[1],floor,r:def.r,boss:!!def.boss});
  }return out;
 }
 const SPAWN_LAYOUT=spacedSpawns();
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
 const poi=id=>WORLD.pointsOfInterest.find(p=>p.id===id);
 const hunt=(name,type,target,level,xp,gold,giver,where,prereq)=>({name,type,target,level,xp,gold,potions:Math.max(2,Math.floor(level/5)),giver,where,prereq,kind:'hunt',desc:'Derrote '+target+' × '+MONSTERS[type].name+' em '+poi(where).name+'.'});
 const gather=(name,item,target,level,xp,gold,giver,where,prereq)=>({name,item,target,level,xp,gold,potions:2,giver,where,prereq,kind:'gather',desc:'Entregue '+target+' × '+ITEMS[item].name+'. Os materiais serão consumidos.'});
 const explore=(name,points,level,xp,gold,giver,prereq)=>({name,points,target:points.length,level,xp,gold,potions:2,giver,where:points[0],prereq,kind:'explore',desc:'Visite, em ordem: '+points.map(id=>poi(id).name).join(' → ')+'.'});
 Object.assign(QUESTS,{
  valen_route:explore('Uma trilha segura',['valen','lumen'],1,125,75,'scout'),
  forest_route:explore('Cartografia de Eldryn',['eldryn','observatory'],6,420,250,'scout','valen_route'),
  amber_route:explore('Mensageiro da fronteira',['eclipse','watch','amber'],12,1000,520,'scout','forest_route'),
  supplies:gather('Provisões da cidadela','meat',5,1,100,72,'herbalist','valen'),
  moss_hunt:hunt('Espinhos nos campos','mossBoar',4,3,210,135,'scout','valen'),
  gel_supply:gather('O remédio de Mira','gel',6,2,160,100,'herbalist','lumen'),
  pelt_supply:gather('Couro para o inverno','pelt',6,5,320,235,'herbalist','eldryn'),
  stalker_hunt:hunt('Predadores da mata','woodStalker',5,6,420,270,'scout','eldryn'),
  rune_hunt:hunt('Pedras despertas','runeGolem',4,10,810,460,'scout','eclipse'),
  shard_supply:gather('Runas da Vigília','shard',5,10,600,420,'herbalist','eclipse'),
  amber_hunt:hunt('Feras da fronteira','amberBeast',4,17,1550,850,'scout','amber'),
  warden_hunt:hunt('Conquista: Arauto de Âmbar','warden',1,16,1900,1050,'captain','amber','ancient'),
  lumina_intro:hunt('O brilho perdido','lumina',6,18,1350,750,'luminaKeeper','glade'),
  sapphire_hunt:hunt('Os dentes de safira','luminaWolf',5,20,1800,950,'luminaKeeper','sapphire','lumina_intro'),
  crystal_supply:gather('Cristais para o refúgio','crystal',8,19,1450,850,'luminaTrader','glade'),
  lumina_route:explore('Caminho dos santuários',['glade','sapphire','amethyst','moon'],18,1950,1100,'luminaKeeper'),
  sentinel_hunt:hunt('Pilares de ametista','luminaSentinel',4,22,2150,1200,'luminaKeeper','amethyst','sapphire_hunt'),
  moon_hunt:hunt('Caçada sob a lua','moonStalker',5,23,2450,1350,'luminaKeeper','moon'),
  crystal_guard:hunt('A ordem de cristal','crystalKnight',4,24,2850,1550,'luminaKeeper','crown','sentinel_hunt'),
  lumina_conquest:hunt('O Regente de Cristal','luminaBoss',1,24,3900,2000,'luminaKeeper','crown','crystal_guard'),
  solar_intro:hunt('Colheita de Solária','sunBoar',6,26,2700,1600,'solarCaptain','solar'),
  solar_route:explore('Rotas do reino',['solar','redwood','citadelruins','solarspike'],26,3200,1850,'solarCaptain'),
  solar_supplies:gather('A forja solar','sunstone',10,26,2500,1400,'solarTrader','solar'),
  red_hunt:hunt('Uivos rubros','redWolf',6,28,3500,2050,'solarCaptain','redwood','solar_intro'),
  solar_ruins:hunt('Estandartes perdidos','solarKnight',5,30,4300,2500,'solarCaptain','citadelruins','red_hunt'),
  royal_hunt:hunt('O círculo da coroa','royalGuard',4,32,5100,2900,'solarCaptain','solarspike','solar_ruins'),
  solar_conquest:hunt('O Arconte da Aurora','solarBoss',1,32,6500,3600,'solarCaptain','solarspike','royal_hunt'),
  ashes_hunt:hunt('Nos campos de cinza','ashHound',6,34,5200,3000,'vesperKeeper','ashes'),
  vesper_route:explore('A trilha do crepúsculo',['ashes','obsidian','ember','spire'],34,5600,3250,'vesperKeeper'),
  ember_supply:gather('A forja que não apaga','ember',12,35,4600,2800,'vesperSmith','ashes'),
  obsidian_hunt:hunt('O peso da obsidiana','obsidianGolem',5,37,6500,3900,'vesperKeeper','obsidian','ashes_hunt'),
  wraith_hunt:hunt('Carrascos de Vesper','emberWraith',5,40,8500,5000,'vesperKeeper','ember','obsidian_hunt'),
  vesper_conquest:hunt('O dragão do Crepúsculo','vesperBoss',1,43,12000,6800,'vesperKeeper','spire','wraith_hunt')
 });
 // Eight local contracts give the new scenery a gameplay purpose. The points
 // are on accessible ground just outside buildings or along the water's bank.
 const site=id=>'living-site-'+id,pool=(f,i)=>'living-pool-'+f+'-'+i;
 Object.assign(QUESTS,{
  living_valen:explore('Por entre aldeias',[site(0),site(1),site(2)],3,285,170,'scout'),
  living_frontier:explore('O correio dos entrepostos',[site(3),site(4),pool(1,2)],10,790,420,'scout','living_valen'),
  living_lumina_camps:explore('A chama dos refúgios',[site(5),site(6)],19,1650,880,'luminaKeeper'),
  living_lumina_lakes:explore('Águas de safira',[pool(2,0),site(7),pool(2,1)],22,2250,1250,'luminaTrader'),
  living_solar_villages:explore('Estrada dos artesãos',[site(8),site(9),pool(3,0)],27,2650,1450,'solarTrader'),
  living_solar_ruins:explore('O legado do sol',[site(10),pool(3,1)],30,3100,1650,'solarCaptain'),
  living_vesper_camps:explore('Entre brasas e abrigo',[site(11),site(12)],35,4300,2450,'vesperKeeper'),
  living_vesper_memorial:explore('Vigília da última chama',[site(13),pool(4,0)],39,5400,2950,'vesperSmith')
 });
 // Artisan contracts give materials and repeatable exploration another use.
 Object.assign(QUESTS,{
  forge_valen:hunt('Prova do aço', 'boar',5,2,125,95,'smith','valen'),
  forge_temper:gather('Óleo para a têmpera','gel',4,3,170,140,'smith','lumen','forge_valen'),
  forge_rune:gather('Pedra de afiar rúnica','shard',4,9,650,460,'smith','eclipse','forge_temper'),
  lake_patrol:explore('Pelas margens dos lagos',[pool(1,0),pool(1,1),site(3)],5,380,265,'scout','living_valen'),
  lumina_artisan:hunt('Afiando sob as estrelas','luminaWolf',4,20,1580,1050,'luminaTrader','sapphire'),
  lumina_polish:gather('Cristais de polimento','crystal',6,21,1600,1120,'luminaTrader','amethyst','lumina_artisan'),
  lumina_crossing:explore('Cartas entre santuários',[site(5),pool(2,0),site(7)],21,2040,1280,'luminaKeeper','living_lumina_camps'),
  lumina_nightwatch:hunt('Patrulha do luar','moonStalker',4,23,2050,1420,'luminaKeeper','moon','lumina_crossing'),
  solar_temper:gather('A liga da aurora','sunstone',7,28,2700,1920,'solarSmith','solar'),
  solar_watch:hunt('A guarda da estrada dourada','solarKnight',4,30,3650,2350,'solarCaptain','citadelruins','solar_temper'),
  vesper_forge:gather('Brasas para o mestre','ember',8,36,4400,2730,'vesperSmith','ember'),
  vesper_watch:explore('O último correio',[site(11),site(13),pool(4,0)],40,6900,4050,'vesperKeeper','living_vesper_camps'),
  guild_scout:hunt('Proteger os viajantes','mossBoar',4,3,205,110,'scout','valen'),
  guild_forest:hunt('A ameaça sob as raízes','woodStalker',4,6,440,220,'scout','eldryn','guild_scout'),
  guild_winter:hunt('Vigília nas neves','direwolf',4,12,850,420,'captain','nivara'),
  guild_amber:hunt('Cerco ao devorador','amberBeast',3,16,1500,750,'captain','amber','guild_winter'),
  guild_lumina:hunt('Sementes da lua','lumina',5,18,1460,740,'luminaKeeper','glade'),
  guild_crystal:hunt('Cavaleiros do santuário','crystalKnight',4,24,3100,1650,'luminaKeeper','amethyst','guild_lumina'),
  guild_solar:hunt('Patrulha da coroa','royalGuard',4,32,4300,2300,'solarCaptain','solarspike'),
  guild_vesper:hunt('A legião da caldeira','emberWraith',4,40,6100,3650,'vesperKeeper','ember'),
  dragon_trial:hunt('O despertar de Vhaldrak','vesperBoss',1,43,13600,7200,'vesperKeeper','spire','guild_vesper'),
  dragon_scale:gather('Relíquia do Crepúsculo','dragonScale',1,43,6900,3900,'vesperSmith','spire')
 });
 for(const [id,config] of Object.entries({
  thalor:[5,'thalorKeeper','thalorSmith',['thornCrawler','thornEnt','thornCentaur','thalorBoss'],'amberSap',47],
  nharis:[6,'nharisKeeper','nharisSmith',['soulWraith','soulGolem','soulKnight','nharisBoss'],'soulFragment',58],
  nocthar:[7,'noctharKeeper','noctharSmith',['onyxBeast','onyxSentinel','onyxWraith','noctharBoss'],'onyxScale',69]
 })){
  const [f,keeper,smith,types,mat,level]=config,where=i=>'realm'+f+'-'+i;
  QUESTS[id+'_hunt']=hunt('Patrulha de '+WORLD.FLOORS[f].short,types[0],6,level,level*155,level*90,keeper,where(0));
  QUESTS[id+'_guard']=hunt('A ameaça crescente',types[1],5,level+3,level*175,level*100,keeper,where(1),id+'_hunt');
  QUESTS[id+'_elite']=hunt('Círculo dos guardiões',types[2],4,level+5,level*220,level*120,keeper,where(2),id+'_guard');
  QUESTS[id+'_conquest']=hunt('Conquista: '+MONSTERS[types[3]].name,types[3],1,level+7,level*320,level*180,keeper,where(3),id+'_elite');
  QUESTS[id+'_route']=explore('Mapeando '+WORLD.FLOORS[f].short,[0,1,2,3].map(where),level,level*140,level*80,keeper);
  QUESTS[id+'_supply']=gather('Materiais para '+WORLD.FLOORS[f].short,mat,10,level,level*150,level*95,smith,where(0));
 }
 QUESTS.secret_trial={...hunt('O Juramento do Forasteiro','wolf',8,4,600,350,'secret','eldryn'),secret:true,rewardItem:'secretBlade',repeatable:false};
 Object.assign(QUESTS.ruins,{name:'Predadores das ruínas'});Object.assign(QUESTS.rune_hunt,{name:'Gelatinas rúnicas'});Object.assign(QUESTS.ancient,{name:'O javali ancestral'});Object.assign(QUESTS.warden_hunt,{name:'Conquista: Fenrir, Alfa de Âmbar'});
 for(const [id,q] of Object.entries(QUESTS)){q.giver=q.giver||'captain';q.kind=q.kind||'hunt';q.where=q.where||({first_hunt:'valen',marsh:'lumen',wolf_pack:'eldryn',ruins:'eclipse',frost:'nivara',ancient:'amber'}[id]);q.floor=WORLD.floor(NPCS[q.giver].x,NPCS[q.giver].z);q.repeatable=q.secret!==true;if(q.kind==='hunt'&&q.type)q.desc='Derrote '+q.target+' × '+MONSTERS[q.type].name+' em '+poi(q.where).name+'.';}
 const SHOP={merchant:{buy:{potion:12},sell:{meat:5,gel:7,pelt:12,shard:25}},smith:{buy:{iron:55,leather:45,bronze:120,fang:160,hide:140,rangerArmor:300,eclipse:450,stone:390,frostBlade:850,amberArmor:1100,luminaBlade:1450,luminaArmor:1600},sell:{}},
 herbalist:{buy:{potion:12},sell:{meat:5,gel:7,pelt:12,shard:25}},
 luminaTrader:{buy:{potion:12,luminaBlade:1450,luminaArmor:1600,moonBlade:2600,moonArmor:2750},sell:{crystal:50,shard:25}},
 solarSmith:{buy:{potion:12,solarBlade:3550,solarArmor:3900,royalBlade:5400,royalArmor:5700},sell:{sunstone:85}},
 solarTrader:{buy:{potion:12},sell:{sunstone:85,crystal:50}},
 vesperSmith:{buy:{potion:12,emberBlade:7200,emberArmor:7900,vesperBlade:11200,vesperArmor:12000},sell:{ember:125,sunstone:85}}};
 // Tiered class sets follow the same region economy. Twins are deliberately rare
 // purchases in later realms; there is no cheap loot bypass.
 Object.assign(SHOP.smith.buy,{hunterBow:70,thiefDaggers:145,guardSword:225,heavyIron:300,frostBow:850,frostDaggers:850,oakStaff:35,frostStaff:880,willowScepter:35,frostScepter:880});
 Object.assign(SHOP.luminaTrader.buy,{lunarBow:2600,lunarDaggers:2600,heavyMoon:2800,lunarStaff:2800,lunarScepter:2800});
 Object.assign(SHOP.solarSmith.buy,{dawnBow:5400,dawnDaggers:5400,royalShield:5600,twinDawn:23500,dawnStaff:5700,dawnScepter:5700});
 Object.assign(SHOP.vesperSmith.buy,{duskBow:11200,duskDaggers:11200,heavyDusk:11800,twinDusk:46000,duskStaff:11900,duskScepter:11900});
 for(const [id,prefix,material,level] of [['thalorSmith','thorn','amberSap',48],['nharisSmith','soul','soulFragment',59],['noctharSmith','night','onyxScale',71]]){
  const buy={potion:12,manaPotion:20};for(const suffix of ['Blade','Armor','Bow','Staff','Scepter','Daggers','Great','Twin'])buy[prefix+suffix]=Math.round(level*level*(suffix==='Twin'?15:7));SHOP[id]={buy,sell:{[material]:level*3}};
 }
 for(const npc of ['merchant','herbalist','luminaTrader','solarTrader','vesperSmith'])SHOP[npc].buy.manaPotion=20;
 function npcNear(id,x,z){
  if(typeof id!=='string'||!Object.prototype.hasOwnProperty.call(NPCS,id)||!Number.isFinite(x)||!Number.isFinite(z))return false;
  const n=NPCS[id],station=CITY.stations[id];
  if(WORLD.floor(x,z)!==station.floor||Math.hypot(x-n.x,z-n.z)>3)return false;
  if(station.hall){const h=CITY.halls.find(h=>h.id===station.hall),dx=x-h.x,dz=z-h.z,c=Math.cos(h.turn),s=Math.sin(h.turn);
   if(Math.abs(dx*c-dz*s)>h.w/2-.20||Math.abs(dx*s+dz*c)>h.d/2-.20)return false;}
  return true;
 }
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const int=(v,min,max,def)=>Number.isSafeInteger(v)?Math.min(max,Math.max(min,v)):def;
 const required=levelXP;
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
  if(r.quests&&typeof r.quests==='object')for(const id of Object.keys(QUESTS)){const saved=r.quests[id],def=QUESTS[id];if(saved&&typeof saved==='object'){const count=int(saved.count,0,def.target,0);quests[id]={count,state:saved.state==='claimed'?'claimed':count>=def.target?'ready':'active',completed:int(saved.completed,0,999999,saved.state==='claimed'?1:0)};}}
  const upgrades={};if(r.upgrades&&typeof r.upgrades==='object')for(const id of Object.keys(inv)){if(ITEMS[id].slot&&own(r.upgrades,id)){const rank=int(r.upgrades[id],0,5,0);if(rank)upgrades[id]=rank;}}
  const mastery={};for(const style of Object.keys(STYLES)){const xp=int(r.mastery?.[style],0,900,0);if(xp)mastery[style]=xp;}
  const talents=restoreTalents({level},r.talents);const secretUnlocked=r.secretUnlocked===true;const homes=Array.isArray(r.homes)?[...new Set(r.homes.filter(id=>WORLD.homeAt(id)))]:[];const home=homes.includes(r.home)&&WORLD.homeAt(r.home)?.safe?r.home:null;const homeRestUntil=Number.isFinite(r.homeRestUntil)?Math.max(0,Math.min(r.homeRestUntil,Date.now()+60000)):0;const result={homes,home,homeRestUntil,secretUnlocked,talents,mastery,upgrades,level,xp:level===MAX_LEVEL?0:int(r.xp,0,required(level)-1,0),gold:int(r.gold,0,99999999,0),kills:int(r.kills,0,99999999,0),inventory:inv,equipment,quests,appearance:appearance(r.appearance,secretUnlocked)};refreshQuestItems(result);return result;
 }
 function houseAction(p,id,action,ctx={}){
  const fail=message=>({ok:false,message}),h=WORLD.homeAt(id);
  if(!h||!WORLD.homeNear(id,ctx.x,ctx.z)||h.floor>unlockValue(ctx.unlocked))return fail('Aproxime-se da porta do imóvel.');
  const mine=p.homes.includes(id);
  if(action==='buy'){
   if(mine||ctx.occupied)return fail('Este imóvel já tem proprietário.');
   if(p.gold<h.price)return fail('Ouro insuficiente.');
   p.gold-=h.price;p.homes.push(id);return {ok:true,message:'Casa comprada! A propriedade foi registrada.'};
  }
  if(!mine)return fail('Esta casa não pertence a você.');
  if(action==='bind'){if(!h.safe)return fail('Apenas moradias em zonas seguras podem ser pontos de renascimento.');p.home=id;return {ok:true,message:'Ponto de renascimento definido.'};}
  if(action==='rest'){
   if(ctx.danger)return fail('Afaste as ameaças antes de descansar.');
   if(!Number.isFinite(ctx.now)||ctx.now<p.homeRestUntil)return fail('Aguarde o intervalo de descanso.');
   p.homeRestUntil=ctx.now+60000;return {ok:true,message:'Descanso concluído. Vida, stamina e mana restauradas.'};
  }
  return fail('Ação inválida.');
 }
 function homeSpawn(p,unlocked){const h=WORLD.homeAt(p.home);return h&&p.homes.includes(h.id)&&h.safe&&h.floor<=unlockValue(unlocked)&&WORLD.free(h.doorX,h.doorZ)?[h.doorX,h.doorZ]:[0,0];}
 const FORGE_NPCS=Object.freeze({smith:1,luminaTrader:2,solarSmith:3,vesperSmith:4,thalorSmith:5,nharisSmith:6,noctharSmith:7});
 const forgeTier=level=>level<18?1:level<26?2:level<34?3:level<48?4:level<59?5:level<71?6:7;
 const forgeMaterial=level=>level<6?'gel':level<18?'shard':level<26?'crystal':level<34?'sunstone':level<48?'ember':level<59?'amberSap':level<71?'soulFragment':'onyxScale';
 const upgradeRank=(p,id)=>own(ITEMS,id)&&ITEMS[id].slot&&p.inventory?.[id]&&p.upgrades&&own(p.upgrades,id)?int(p.upgrades[id],0,5,0):0;
 function upgradeBonus(id,rank){const item=own(ITEMS,id)?ITEMS[id]:null;if(!item?.slot)return 0;return Math.round(Math.max(1,(item.power??item.armor)*.045)*int(rank,0,5,0));}
 function itemName(p,id){return ITEMS[id].name+(upgradeRank(p,id)?' +'+upgradeRank(p,id):'');}
 function forgeQuote(p,npc,id){
  if(typeof npc!=='string'||!own(FORGE_NPCS,npc)||typeof id!=='string'||!own(ITEMS,id)||!ITEMS[id].slot||!p.inventory[id])return null;
  const item=ITEMS[id],rank=upgradeRank(p,id),next=rank+1,tier=forgeTier(item.level),material=forgeMaterial(item.level);
  const cost=Math.round((45+item.level*12)*next*(1+(next-1)*.22)),count=next+1,level=Math.min(MAX_LEVEL,item.level+next-1);
  const bonus=upgradeBonus(id,rank),nextBonus=upgradeBonus(id,next);
  let reason=rank>=5?'Aprimoramento máximo.':FORGE_NPCS[npc]<tier?'Procure o armeiro do andar '+tier+'.':p.level<level?'Requer nível '+level+'.':p.gold<cost?'Ouro insuficiente.':(p.inventory[material]||0)<count?'Materiais insuficientes.':'';
  return {rank,next,material,count,cost,level,bonus,nextBonus,ok:!reason,reason};
 }
 function upgradeEquipment(p,npc,id,expectedRank){
  const q=forgeQuote(p,npc,id);
  if(!q)return {ok:false,message:'Aprimoramento inválido.'};
  if(expectedRank!==q.rank)return {ok:false,message:'A forja foi atualizada. Confira o novo custo.'};
  if(!q.ok)return {ok:false,message:q.reason};
  p.gold-=q.cost;p.inventory[q.material]-=q.count;p.upgrades??={};p.upgrades[id]=q.next;
  refreshQuestItems(p);return {ok:true,message:itemName(p,id)+' aprimorado com sucesso.'};
 }
 function stats(p){const w=p.equipment.weapon,a=p.equipment.armor;return {maxHp:100+12*(p.level-1)+12*talentRank(p,'bulwark'),maxStamina:100+5*(p.level-1)+6*talentRank(p,'spirit'),maxMana:maxMana(p),power:(p.level-1)*2+ITEMS[w].power+upgradeBonus(w,upgradeRank(p,w))+3*talentRank(p,'valor'),armor:(p.level-1)+ITEMS[a].armor+upgradeBonus(a,upgradeRank(p,a))+2*talentRank(p,'bulwark')};}
 function equip(p,id){if(typeof id!=='string'||!own(ITEMS,id)||!p.inventory[id])return false;const item=ITEMS[id];if(!item.slot||p.level<item.level)return false;p.equipment[item.slot]=id;return true;}
 // Level-up preserves existing depletion while filling the newly earned capacity.
 function resizeResource(current,before,after){return Math.max(0,Math.min(after,(Number.isFinite(current)?current:before)+Math.max(0,after-before)));}
 const potionHeal=p=>Math.max(ITEMS.potion.heal,Math.round(stats(p).maxHp*.25));
 const manaPotionHeal=p=>Math.round(maxMana(p)*.38);
 const restoreManaPotionUntil=(value,stamp=Date.now())=>Number.isFinite(value)?Math.max(0,Math.min(stamp+12000,value)):0;
 function consumeMana(p,mana){if(!magicStyle(styleOf(p))||!p.inventory.manaPotion||!Number.isFinite(mana)||mana<0||mana>=maxMana(p))return null;p.inventory.manaPotion--;return Math.min(maxMana(p),mana+manaPotionHeal(p));}
 function consume(p,id,hp){if(id!=='potion'||!p.inventory.potion||hp<=0||hp>=stats(p).maxHp)return null;p.inventory.potion--;return Math.min(stats(p).maxHp,hp+potionHeal(p));}
 function gain(p,xp,gold){
  const before=p.level;p.gold=Math.min(99999999,p.gold+gold);
  if(p.level<MAX_LEVEL){p.xp+=xp;while(p.level<MAX_LEVEL&&p.xp>=required(p.level)){p.xp-=required(p.level);p.level++;}if(p.level===MAX_LEVEL)p.xp=0;}
  return p.level-before;
 }
 function questStatus(p,id){
  if(!own(QUESTS,id))return 'locked';const d=QUESTS[id];if(d.secret&&!p.secretUnlocked)return 'locked';const q=p.quests[id];
  if(q)return q.state;
  return p.level>=d.level&&(!d.prereq||(p.quests[d.prereq]?.completed>0||p.quests[d.prereq]?.state==='claimed'))?'available':'locked';
 }
 function refreshQuestItems(p){let changed=false;for(const [id,q] of Object.entries(p.quests)){const d=QUESTS[id];if(d.kind!=='gather'||q.state==='claimed')continue;const n=Math.min(d.target,p.inventory[d.item]||0),st=n>=d.target?'ready':'active';if(n!==q.count||st!==q.state){q.count=n;q.state=st;changed=true;}}return changed}
 function visitQuests(p,x,z){const ready=[];let changed=false;for(const [id,q] of Object.entries(p.quests)){const d=QUESTS[id];if(d.kind!=='explore'||q.state!=='active')continue;const t=poi(d.points[q.count]);if(!t||WORLD.floor(x,z)!==t.floor||Math.hypot(x-t.x,z-t.z)>7)continue;q.count++;changed=true;if(q.count>=d.target){q.state='ready';ready.push(d.name);}}return {changed,ready}}
 function questTarget(p,id,x,z){const d=QUESTS[id],q=p.quests[id];if(!d||!q||!['active','ready'].includes(q.state))return null;const n=NPCS[d.giver];if(q.state==='ready')return {x:n.x,z:n.z,floor:d.floor,name:n.name,kind:'return'};if(d.kind==='explore'){const a=poi(d.points[q.count]);return {...a,kind:'explore'}}
  if(d.kind==='hunt'){const matches=SPAWN_LAYOUT.filter(a=>a[0]===d.type);const t=poi(d.where);if(matches.length){const src=matches.slice().sort((a,b)=>Math.hypot(a[1]-(WORLD.floor(x,z)===d.floor?x:t.x),a[2]-(WORLD.floor(x,z)===d.floor?z:t.z))-Math.hypot(b[1]-(WORLD.floor(x,z)===d.floor?x:t.x),b[2]-(WORLD.floor(x,z)===d.floor?z:t.z)))[0];return {x:src[1],z:src[2],floor:d.floor,name:MONSTERS[d.type].name,kind:'hunt'}}}
  return {...poi(d.where),kind:d.kind};
 }
 function questReward(p,id){const d=QUESTS[id],repeat=!!p.quests[id]?.completed,k=repeat?.65:1;return {xp:Math.round(d.xp*k),gold:Math.round(d.gold*k),potions:repeat?Math.max(1,Math.floor(d.potions/2)):d.potions};}
 function questAction(p,id,action){
  if(typeof id!=='string'||!own(QUESTS,id))return {ok:false,message:'Missão desconhecida.'};
  refreshQuestItems(p);const q=QUESTS[id],state=questStatus(p,id);
  if((action==='accept'&&state==='available')||(action==='repeat'&&state==='claimed'&&q.repeatable)){
   p.quests[id]={count:0,state:'active',completed:p.quests[id]?.completed||0};refreshQuestItems(p);return {ok:true,message:'Missão aceita: '+q.name};}
  if(action==='claim'&&state==='ready'){
   const r=questReward(p,id);if(q.kind==='gather'){if((p.inventory[q.item]||0)<q.target)return {ok:false,message:'Materiais insuficientes.'};p.inventory[q.item]-=q.target;}
   p.quests[id].state='claimed';p.quests[id].completed=Math.min(999999,(p.quests[id].completed||0)+1);const levels=gain(p,r.xp,r.gold);p.inventory.potion=Math.min(999,(p.inventory.potion||0)+r.potions);refreshQuestItems(p);
   const drops=[];if(q.rewardItem&&!p.inventory[q.rewardItem]){p.inventory[q.rewardItem]=1;drops.push(q.rewardItem);}return {ok:true,message:'Missão concluída: '+q.name,reward:{monster:q.name,xp:r.xp,gold:r.gold,drops,levels}};
  }
  return {ok:false,message:'A missão ainda não pode ser realizada.'};
 }
 function interact(p,npc,id,action,expectedRank){if(npc==='secret'&&action==='discover'){if(p.secretUnlocked)return {ok:false,message:'Você já conheceu o Forasteiro.'};p.secretUnlocked=true;return {ok:true,message:'Aparência secreta desbloqueada!'};}if(action==='upgrade')return upgradeEquipment(p,npc,id,expectedRank);if(['accept','repeat','claim'].includes(action)){if(typeof id!=='string'||!own(QUESTS,id)||QUESTS[id].giver!==npc)return {ok:false,message:'Procure o responsável por esta missão.'};return questAction(p,id,action);}return trade(p,npc,id,action)}
 function trade(p,npc,id,action){
  if(typeof npc!=='string'||!own(SHOP,npc)||typeof id!=='string'||!own(ITEMS,id)||!['buy','sell'].includes(action))return {ok:false,message:'Negociação inválida.'};
  const catalog=SHOP[npc][action];if(!own(catalog,id))return {ok:false,message:'Item indisponível.'};
  const price=catalog[id],item=ITEMS[id],count=p.inventory[id]||0;
  if(action==='buy'){
   if(p.gold<price)return {ok:false,message:'Ouro insuficiente.'};
   if(item.slot&&(count||p.level<item.level))return {ok:false,message:count?'Você já tem esse equipamento.':'Nível insuficiente.'};
   if(count>=999)return {ok:false,message:'Limite de itens atingido.'};
   p.gold-=price;p.inventory[id]=count+1;refreshQuestItems(p);return {ok:true,message:item.name+' comprado por '+price+' ouro.'};
  }
  if(count<1)return {ok:false,message:'Você não tem esse material.'};
  if(p.gold>99999999-price)return {ok:false,message:'Limite de ouro atingido.'};
  p.inventory[id]=count-1;p.gold+=price;refreshQuestItems(p);return {ok:true,message:item.name+' vendido por '+price+' ouro.'};
 }
 function reward(p,type,random=Math.random){
  if(!own(MONSTERS,type))return null;
  const m=MONSTERS[type], xp=Math.max(1,Math.round(m.xp*Math.max(.20,1-Math.max(0,p.level-m.level-6)*.055))), gold=m.gold, drops=[],levels=gain(p,xp,gold),completed=[];
  p.kills=Math.min(99999999,p.kills+1);
  for(const id of Object.keys(QUESTS)){const q=p.quests[id],def=QUESTS[id];if(q?.state==='active'&&def.kind==='hunt'&&def.type===type){q.count=Math.min(def.target,q.count+1);if(q.count===def.target){q.state='ready';completed.push(def.name);}}}
  for(const [id,chance] of m.loot) if(random()<chance){if(ITEMS[id].slot&&p.inventory[id])continue;if((p.inventory[id]||0)>=999)continue;p.inventory[id]=(p.inventory[id]||0)+1;drops.push(id);}
  refreshQuestItems(p);return {xp,gold,drops,levels,monster:m.name,completed};
 }
 function spawnPoint(x,z,r,cir,box){
  const f=WORLD.floor(x,z);const clear=(a,b)=>WORLD.floor(a,b)===f&&!WORLD.safe(a,b)&&WORLD.free(a,b,r+.15);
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
  e.kx=e.def.boss?0:kx;e.kz=e.def.boss?0:kz;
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
  e.contributors?.clear();e.combatStyles?.clear();e.epoch=(e.epoch||0)+1;e.slow=0;e.hs?.clear();e.targetId=null;e.spawnGrace=2+Math.abs(Math.sin(e.hx*.13+e.hz*.71));e.did=false;e.pattern=null;e.turns=0;e.defeated=false;e.rewarded=false;
 }
 // Patrolling uses a reproducible home-relative route and never crosses the
 // safe-zone boundary. Idle mobs outside a player's vicinity do no path work.
 function enemyWindup(e,dist=0){e.turns=(e.turns||0)+1;
  const set=e.def.patternSet;
  e.pattern=set?set[(e.turns-1)%set.length]:e.def.pulse&&e.turns%3===0?'pulse':'charge';
  if(set&&dist>0&&!enemyAttackShape(e).travel&&dist>enemyAttackShape(e).range+.3)e.pattern=e.def.patternSet.includes('breath')?'breath':'charge';
  e.state='windup';e.t=0;
 }
 // Every visible attack shape is the same mathematical area tested by the server.
 const ATTACK_PATTERNS=Object.freeze({
  charge:{name:'Investida',tip:'Esquive para o lado',color:0xffb66a},
  pulse:{name:'Onda de choque',tip:'Afaste-se do círculo',color:0xff7657},
  sweep:{name:'Golpe amplo',tip:'Saia do cone frontal',color:0xffa454},
  breath:{name:'Sopro de Vhaldrak',tip:'Corra para os flancos',color:0xff613f},
  ring:{name:'Ruptura arcana',tip:'Entre no centro ou saia do anel',color:0xd9a4ff}
 });
 function enemyAttackShape(e){
  const pattern=e.pattern||'charge',def=e.def;
  if(pattern==='charge')return {pattern,range:def.range,inner:0,arc:1,travel:true,damage:1,active:def.active};
  if(pattern==='breath')return {pattern,range:13,inner:0,arc:Math.PI*.24,travel:false,damage:1.22,active:.45};
  if(pattern==='sweep')return {pattern,range:Math.max(5.2,def.r+3),inner:0,arc:Math.PI*.43,travel:false,damage:1.05,active:.32};
  if(pattern==='ring')return {pattern,range:8.5,inner:3.2,arc:Math.PI,travel:false,damage:.95,active:.35};
  return {pattern:'pulse',range:pulseRadius(e),inner:0,arc:Math.PI,travel:false,damage:.8,active:.35};
 }
 function enemyAttackHits(e,x,z,playerRadius=.45){
  const shape=enemyAttackShape(e),dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz);
  if(shape.travel)return d<e.r+playerRadius;
  if(d>shape.range+playerRadius||d<shape.inner-playerRadius)return false;
  if(shape.arc>=Math.PI||d<playerRadius)return true;
  const aim=(dx*Math.sin(e.yaw)+dz*Math.cos(e.yaw))/d;
  return aim>=Math.cos(shape.arc+Math.asin(Math.min(1,playerRadius/d)));
 }
 function enemyWindupTime(e,def){const base=def.windup;if(!def.boss)return base;return Math.max(e.pattern==='breath'?1.35:e.pattern==='ring'?1.18:.65,base*(e.pattern==='breath'?1.23:e.pattern==='ring'?1.15:1));}

 function pulseRadius(e){return e.def.pulse?Math.min(6.5,4.6+e.def.r*.7):0;}
 function enemyPatrol(e,dt,dist){
  if(e.def.boss||dist>45||e.state!=='idle')return 0;
  const cycle=12+Math.abs(Math.sin(e.hx*.29+e.hz*.13))*5,phase=e.t%cycle;
  if(phase<3||phase>cycle-2)return 0;
  const ang=Math.floor(e.t/cycle)*2.399963+e.hx*.183+e.hz*.227,r=2.5+Math.abs(Math.sin(e.hz*.23))*2.5,tx=e.hx+Math.sin(ang)*r,tz=e.hz+Math.cos(ang)*r,dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);
  if(d<.2)return 0;const speed=e.def.speed*.36,step=Math.min(d,dt*speed),ax=e.x,az=e.z;
  if(enemyDetour(e,ax,az,dx/d*step,dz/d*step)){e.yaw=Math.atan2(e.x-ax,e.z-az);return speed;}
  return 0;
 }
 const engaged=e=>['chase','windup','charge','recover','hurt','stun'].includes(e.state);
 // Two ordinary enemies at most per target; only one is telegraphing/charging
 // at once. Bosses always get an attack slot, and discourage incidental adds.
 function canEngage(e,ens,targetId,level=1){
  if(e.spawnGrace>0)return false;if(e.def.boss)return true;
  let n=0;for(const q of ens){if(q===e||q.targetId!==targetId||!engaged(q))continue;if(q.def.boss)return false;++n;}
  return n<(level<=3?1:2);
 }
 function canWindup(e,ens,targetId){
  if(e.spawnGrace>0)return false;if(e.def.boss)return true;
  return !ens.some(q=>q!==e&&q.targetId===targetId&&engaged(q)&&(q.def.boss||q.state==='windup'||q.state==='charge'));
 }
 // Small separating forces; never push through structures or into a safe zone.
 // Only close pairs use swept collision tests, and bosses/charging mobs are anchors.
 function separateEnemies(ens){
  const cells=new Map(),cell=4;
  for(const e of ens){if(e.hp<=0||e.state==='dead'||e.state==='return')continue;
   const cx=Math.floor(e.x/cell),cz=Math.floor(e.z/cell);
   for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++)for(const q of cells.get(x+','+z)||[]){
    const dx=e.x-q.x,dz=e.z-q.z,d=Math.hypot(dx,dz),want=e.r+q.r+.28;if(d>=want)continue;
    const nx=d>.001?dx/d:1,nz=d>.001?dz/d:0;
    const movable=a=>!a.def.boss&&a.state!=='charge';
    const amount=Math.min(.38,(want-d)*.55),move=(a,xx,zz)=>{if(movable(a)&&enemyPath(a,a.x,a.z,a.x+xx,a.z+zz)){a.x+=xx;a.z+=zz;}};
    move(e,nx*amount,nz*amount);move(q,-nx*amount,-nz*amount);
   }
   const key=cx+','+cz;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(e);
  }
 }
 function canAggro(e,x,z){return WORLD.floor(x,z)===WORLD.floor(e.x,e.z)&&!WORLD.safe(x,z)&&WORLD.clearSegment(e.x,e.z,x,z,.12);}
 function enemyReturn(e){
  if(e.hp<=0||e.state==='dead'||e.defeated||e.state==='return')return;
  e.state='return';e.targetId=null;e.t=0;e.kx=e.kz=0;e.stuck=0;e.returnStuck=0;e.contributors?.clear();e.combatStyles?.clear();e.epoch=(e.epoch||0)+1;e.slow=0;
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
 function enemyLifecycle(e,dt,players=[]){
  if(e.slow>0)e.slow=Math.max(0,e.slow-dt);
  if(e.spawnGrace>0)e.spawnGrace=Math.max(0,e.spawnGrace-dt);
  if(e.state==='dead'||e.hp<=0||e.defeated){
   if(e.state!=='dead'){e.state='dead';e.t=0;}
   e.hp=0;e.kx=e.kz=0;e.t+=dt;
   // Never bring a creature to life under a nearby player. The timer
   // remains expired so it respawns as soon as the encounter area clears.
   if(e.t>=e.def.respawn&&!Array.from(players).some(p=>!p.dead&&Math.hypot(p.x-e.hx,p.z-e.hz)<(e.def.boss?18:10)+e.r))enemyReset(e);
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
 function region(x,z){const f=WORLD.floor(x,z);if(f>1){if(WORLD.safe(x,z))return WORLD.FLOORS[f].refuge;const p=WORLD.pointsOfInterest.filter(a=>a.floor===f).sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z))[0];return p?.name||WORLD.FLOORS[f].name;}return CITY.safe(x,z)?'Cidadela de Aetheria':z<-95&&x<0?'Terras de Nivara':x>100&&z>0?'Terras de Âmbar':x>40&&z>38?'Ruínas do Eclipse':x< -43?'Floresta de Eldryn':x>15&&z< -10?'Brejo de Lúmen':'Campos de Valen';}
 return {VERSION,houseAction,homeSpawn,MAX_FLOORS,FINAL_BOSS,TALENTS,talentRank,talentBudget,talentPoints,talentAction,ATTACK_PATTERNS,enemyAttackShape,enemyAttackHits,enemyWindupTime,STYLES,SKILL_KEYS,MAX_COOLDOWN,SKILLS,magicStyle,sameParty,masteryRank,masteryAward,healAmount,supportTargets,wardCapacity,absorbWard,slowFactor,applySlow,castKind,skillInfo,maxMana,manaRate,restoreMana,restoreCooldowns,cooldownLeft,isProjectile,rangedAttack,singleStrike,styleOf,attack,bowShot,guardFacing,blockDamage,attackTargets,attackDamage,guardFactor,dodgeCost,damageTaken,pvpDamage,pvpTargets,JUMP,jumpState,jumpStart,jumpStep,CITY,WORLD,MAX_LEVEL,WORLD_RADIUS,SAFE_RADIUS,APPEARANCE,appearance,ITEMS,MONSTERS,tempo,SPAWNS,FLOOR_SPAWNS,EXPANSION_SPAWNS,ALL_SPAWNS,SPAWN_LAYOUT,BOSS_UNLOCK,unlockValue,portalInfo,portalAt,travel,restorePosition,NPCS,VILLAGE_BOXES,LANDMARKS,QUESTS,SHOP,required,profile,stats,FORGE_NPCS,forgeQuote,upgradeRank,upgradeBonus,itemName,resizeResource,equip,consume,potionHeal,consumeMana,manaPotionHeal,restoreManaPotionUntil,reward,questStatus,questAction,questReward,questTarget,refreshQuestItems,visitQuests,interact,trade,npcNear,spawnPoint,enemyCanBeHit,enemyHit,claimEnemyReward,enemyLifecycle,enemyMove,enemyReturn,enemyWindup,pulseRadius,enemyPatrol,canAggro,canEngage,canWindup,separateEnemies,region};
});
