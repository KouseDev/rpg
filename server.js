'use strict';
/* Aetherion Online — servidor 0.11.3 Beta Moradas dos Reinos.
   Autoritativo: vida, stamina, dano, postura, IA dos inimigos, parry/bloqueio/esquiva.
   Posição dos jogadores: enviada pelo cliente e VALIDADA (limite de velocidade e de mapa). */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { browserAsset }=require('./web-assets');
const RPG = require('./public/rpg'), MEDIA_FILES=require('./public/media-manifest');
let sea;try{sea=require('node:sea')}catch(e){}
const PORT = +process.env.PORT || 3000, MAXP = 20;
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'chars.json');
const now = () => performance.now() / 1000;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const r2 = v => Math.round(v * 100) / 100, wrapA = a => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;

/* ---- terreno e colisões compartilhados com o cliente ---- */
const W=RPG.WORLD,{walkHeight:H,cir:CIR,box:BOX}=W;
function wallBetween(ax,az,bx,bz){return !W.clearSegment(ax,az,bx,bz,.12);}

/* ---- dados de combate (iguais ao cliente) ---- */
const PARRY = .25; // janela de parry (0,18 s do cliente + tolerância de latência)
const ANIMS = new Set(['idle', 'walk', 'run', 'jump', 'fall', 'land', 'attack', 'attack0','attack1','attack2','heavy','guard', 'draw', 'dodge', 'hit', 'dead']);

/* ---- persistência (arquivo JSON, escrita atômica; senhas com scrypt + salt) ---- */
const {cloudStore,SaveConflict}=require('./cloud-store');
const cloud=cloudStore();
let DB = {}, dirty = false, saveFlight=null, cloudUnavailable=false, cloudConflict=false;
if(!cloud){try { DB = JSON.parse(fs.readFileSync(DATA, 'utf8')); if (!DB || typeof DB !== 'object' || Array.isArray(DB)) throw new Error('Formato inválido'); } catch (e) { if (e.code !== 'ENOENT') throw new Error('Não foi possível ler o save; arquivo preservado: ' + e.message); }}
function save() {
 if(cloud){
  if(saveFlight)return saveFlight;
  if(!dirty||cloudConflict)return Promise.resolve(!cloudConflict);
  saveFlight=(async()=>{try{
   while(dirty){const snapshot=JSON.parse(JSON.stringify(DB));dirty=false;await cloud.write(snapshot);}
   cloudUnavailable=false;return true;
  }catch(e){dirty=true;cloudUnavailable=true;cloudConflict=e instanceof SaveConflict;console.error('Falha no save cloud:',e.message);return false;}
  finally{saveFlight=null;}})();
  return saveFlight;
 }
 if (!dirty) return true; try { fs.mkdirSync(path.dirname(DATA), { recursive: true }); const tmp = DATA + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(DB), { mode: 0o600 }); fs.renameSync(tmp, DATA); dirty = false;return true; } catch (e) { console.error('Falha ao salvar; haverá nova tentativa:', e.message);return false; }
}

/* ---- mundos ---- */
const worlds = new Map(); let nextId = 0;
const mkE = (type, sx, sz) => { const def = RPG.MONSTERS[type], [x,z] = RPG.spawnPoint(sx,sz,def.r,CIR,BOX); return { type, def, x, z, hx:x, hz:z, hp:def.hp, mhp:def.hp, pst:def.posture, state:'idle', t:0, yaw:Math.PI, r:def.r, kx:0, kz:0, dx:0, dz:1, hs:new Set(), contributors:new Set() }; };
function getWorld(code) { let w = worlds.get(code); if (!w) { w = { code, players: new Map(), unlocked:RPG.unlockValue(DB['#world/'+code]?.unlocked),completed:DB['#world/'+code]?.completed===true, ens: RPG.SPAWN_LAYOUT.map(h => mkE(...h)) }; worlds.set(code, w); } return w; }
const send = (ws, m) => { if (ws.readyState === 1 && (m.t!=='s'||ws.bufferedAmount<256*1024)) ws.send(JSON.stringify(m)); };
const bc = (w, m, except) => { const s = JSON.stringify(m); for (const p of w.players.values()) if (p !== except && p.ws.readyState === 1) p.ws.send(s); };
const pub = p => ({ id:p.id, name:p.name, hue:p.hue, level:p.rpg.level, weapon:p.rpg.equipment.weapon, armor:p.rpg.equipment.armor, appearance:p.rpg.appearance });
const safe = W.safe;
function staminaForClient(p){return ['0.8.0','0.8.1'].includes(p.clientVersion)?Math.min(100,p.stm):p.stm;}
const remainingArts=p=>RPG.SKILL_KEYS.map(k=>RPG.cooldownLeft(p.cooldowns,k));
function castResult(p,m,ok,message=''){
 if(!Number.isSafeInteger(m.req)&&!RPG.SKILL_KEYS.includes(m.k)&&!RPG.magicStyle(RPG.styleOf(p.rpg)))return;
 send(p.ws,{t:'castResult',req:Number.isSafeInteger(m.req)?m.req:null,ok,message,mana:RPG.restoreMana(p.rpg,p.mana),stamina:p.stm,cooldowns:remainingArts(p)});
}
const PARTY_LIMIT=5;
function groupMembers(p){return p.partyId?[...p.w.players.values()].filter(q=>q.partyId===p.partyId):[p];}
function groupState(p){
 const invite=p.invite&&p.invite.until>now()?p.w.players.get(p.invite.from):null;
 send(p.ws,{t:'partyState',members:p.partyId?groupMembers(p).map(q=>q.id):[],leader:p.partyId?groupMembers(p).find(q=>q.id===p.partyId)?.id||0:0,invite:invite?{id:invite.id,name:invite.name}:null});
}
function groupRefresh(w){for(const p of w.players.values())groupState(p);}
function groupLeave(p){
 const id=p.partyId;p.partyId=null;p.invite=null;p.ward=null;
 // No leader migration with a stale invite: a leader leaving dissolves the group.
 if(id){const left=[...p.w.players.values()].filter(q=>q.partyId===id);
  if(id===p.id||left.length<2)for(const q of left){q.partyId=null;q.ward=null;}
  for(const q of p.w.players.values())if(q.invite?.from===p.id||q.invite?.partyId===id&&id===p.id)q.invite=null;
 }
}
function partyAction(p,m,t){
 const w=p.w,notice=message=>send(p.ws,{t:'notice',message});
 if(t-(p.lastPartyAction??-10)<.4)return;p.lastPartyAction=t;
 if(m.action==='leave'){groupLeave(p);groupRefresh(w);return;}
 if(m.action==='decline'){p.invite=null;groupState(p);return;}
 if(m.action==='invite'){
  if(!Number.isSafeInteger(m.id)||m.id===p.id)return;
  const q=w.players.get(m.id);if(!q||q.partyId||p.partyId&&p.partyId!==p.id||groupMembers(p).length>=PARTY_LIMIT||q.invite?.until>t)return notice('Convite indisponível. O grupo aceita até cinco membros.');
  q.invite={from:p.id,partyId:p.partyId||p.id,until:t+30};groupState(q);notice('Convite enviado a '+q.name+'.');return;
 }
 if(m.action==='accept'){
  const i=p.invite;p.invite=null;const leader=i&&w.players.get(i.from);
  if(!i||i.until<=t||p.partyId||!leader||leader.partyId&&leader.partyId!==leader.id||groupMembers(leader).length>=PARTY_LIMIT){groupState(p);return notice('Convite expirado ou grupo cheio.');}
  leader.partyId=leader.id;p.partyId=leader.id;p.ward=null;groupRefresh(w);notice('Você entrou no grupo de '+leader.name+'.');
 }
}
function syncProfile(p, reward) { send(p.ws,{t:'profile',profile:p.rpg,hp:p.hp,stamina:staminaForClient(p),mana:RPG.restoreMana(p.rpg,p.mana),cooldowns:remainingArts(p),manaPotionCooldown:Math.max(0,((p.manaPotionUntil||0)-Date.now())/1000),reward}); }
function houseOwner(w,id){
 // Each record is authenticated and persisted per character/world. Offline owners count.
 const prefix=w.code+'/';
 for(const [key,record] of Object.entries(DB))if(key.startsWith(prefix)&&Array.isArray(record?.rpg?.homes)&&record.rpg.homes.includes(id))return key;
 return null;
}
function housingAction(p,m,t){
 const h=W.homeAt(m.id);
 if(p.dead||!h||!W.homeNear(h.id,p.x,p.z)||h.floor>p.unlocked)return;
 const status=(message='')=>{const owner=houseOwner(p.w,h.id);send(p.ws,{t:'housing',id:h.id,state:owner===p.key?'mine':owner?'taken':'available',message});};
 if(m.action==='view'){status();return;}
 if(!['buy','rest','bind'].includes(m.action))return;
 if(t-(p.lastHousing??-10)<.25){status('Aguarde um instante.');return;}p.lastHousing=t;
 if(cloudUnavailable||cloudConflict){status('Salvamento indisponível. Tente novamente.');return;}
 const owner=houseOwner(p.w,h.id),danger=!safe(p.x,p.z)&&(t-(p.lastHurt??-100)<12||p.w.ens.some(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<15)||[...p.w.players.values()].some(q=>q!==p&&!q.dead&&!RPG.sameParty(p,q)&&Math.hypot(q.x-p.x,q.z-p.z)<8));
 const result=RPG.houseAction(p.rpg,h.id,m.action,{x:p.x,z:p.z,unlocked:p.unlocked,occupied:!!owner,now:Date.now(),danger});
 if(result.ok){if(m.action==='rest'){const v=RPG.stats(p.rpg);p.hp=v.maxHp;p.stm=v.maxStamina;p.mana=v.maxMana;p.wound=null;}persist(p);syncProfile(p);Promise.resolve(save()).then(ok=>status(ok?result.message:'Registro pendente: o armazenamento está indisponível.'));return;}
 status(result.message);
}
function resizeVitals(p,before){const after=RPG.stats(p.rpg);if(!p.dead){p.hp=clamp(RPG.resizeResource(p.hp,before.maxHp,after.maxHp),1,after.maxHp);p.stm=RPG.resizeResource(p.stm,before.maxStamina,after.maxStamina);p.mana=RPG.resizeResource(p.mana,before.maxMana,after.maxMana);}}
function persist(p) { const r=DB[p.key]; if (!r) return; r.rpg=p.rpg;r.unlocked=p.unlocked;r.completed=p.completed===true; r.x=p.dead?0:p.x; r.z=p.dead?0:p.z; r.hp=p.dead?RPG.stats(p.rpg).maxHp:p.hp;r.mana=RPG.restoreMana(p.rpg,p.mana);r.cooldowns=RPG.restoreCooldowns(p.cooldowns);r.manaPotionUntil=RPG.restoreManaPotionUntil(p.manaPotionUntil); dirty=true; }
function award(w,e,killer) {
 if(!RPG.claimEnemyReward(e))return;
 for(const id of e.contributors) {
  const p=w.players.get(id);
  // A participant must have landed a real hit or successfully defended
  // against this boss, and remain in the encounter area at the kill.
  if(!p||W.floor(p.x,p.z)!==W.floor(e.x,e.z)||(p!==killer&&Math.hypot(p.x-e.x,p.z-e.z)>35))continue;
  const next=RPG.BOSS_UNLOCK[e.type];
  if(next===p.unlocked+1||(e.type===RPG.FINAL_BOSS&&p.unlocked===RPG.MAX_FLOORS&&!p.completed)){
   if(next)p.unlocked=next;else p.completed=true;
   persist(p);send(p.ws,{t:'conquest',unlocked:p.unlocked,completed:p.completed});
  }
  // A fallen participant can earn access if still at the fight; normal
  // XP and loot still require a living contributor, as before.
  if(p.dead)continue;
  const before=RPG.stats(p.rpg),reward=RPG.reward(p.rpg,e.type);const style=e.combatStyles?.get(p.id);if(style){const old=RPG.masteryRank(p.rpg,style),xp=RPG.masteryAward(p.rpg,style,e.type);reward.mastery={style,xp,rank:RPG.masteryRank(p.rpg,style),leveled:RPG.masteryRank(p.rpg,style)>old};}
  if(reward.levels)resizeVitals(p,before);
  persist(p);syncProfile(p,reward);
 }
 e.contributors.clear();e.combatStyles?.clear();save();
}

function hurt(w, p, dmg, ex, ez, attacker=null,enemy=null) { const t = now(); if (p.dead || t < p.inv || safe(p.x,p.z)||attacker&&RPG.sameParty(attacker,p)) return 'miss';
  dmg = attacker?RPG.pvpDamage(attacker.rpg,p.rpg,dmg):RPG.damageTaken(p.rpg,dmg);
  const dx = ex - p.x, dz = ez - p.z, l = Math.hypot(dx, dz) || 1; let r = 'hit';
  if (p.guard && RPG.guardFacing(p.rpg,p.x,p.z,p.yaw,ex,ez)) {
    if (t - p.gAt < PARRY) { r = 'parry'; dmg = 0; p.stm = Math.min(RPG.stats(p.rpg).maxStamina, p.stm + 20); }
    else { const c = dmg * 1.2 * RPG.guardFactor(p.rpg); if (p.stm >= c) { p.stm -= c; p.stT = t + .9; dmg = RPG.blockDamage(p.rpg,dmg); r = 'block'; } else { p.stm = 0; r = 'gbreak'; } } }
  if(!attacker&&enemy&&dmg>0){
   const shield=RPG.absorbWard(p,dmg,t);dmg=shield.dmg;
   if(shield.absorbed){const supporter=w.players.get(p.ward?.by);if(supporter&&!supporter.dead&&supporter!==p&&RPG.sameParty(supporter,p)&&W.floor(supporter.x,supporter.z)===W.floor(enemy.x,enemy.z)&&enemy.contributors.has(p.id)&&Math.hypot(supporter.x-enemy.x,supporter.z-enemy.z)<=35){enemy.contributors.add(supporter.id);enemy.combatStyles??=new Map();enemy.combatStyles.set(supporter.id,'healer');}}
  }
  const loss=Math.min(p.hp,dmg);if(enemy&&loss>0){const old=p.wound,epoch=enemy.epoch||0;p.wound={enemy,epoch,until:t+18,amount:loss+(old?.enemy===enemy&&old.epoch===epoch&&old.until>t?old.amount:0)};}
  if(dmg>0)p.lastHurt=t;p.hp = Math.max(0, p.hp - dmg); if (r === 'hit' || r === 'gbreak') {p.inv=t+.4;p.atk=null;p.draw=null;p.guard=false;}
  bc(w, { t: 'hurt', id: p.id, r, dmg, x: ex, z: ez, ...(attacker?{by:attacker.id,pvp:true}:{}) });
  if (p.hp <= 0) { p.dead = true; p.wound=null;p.ward=null;p.guard = false; p.atk = null;p.draw=null;p.jump=RPG.jumpState();p.y=H(p.x,p.z); bc(w, { t: 'died', id: p.id });if(attacker){send(attacker.ws,{t:'notice',message:'PvP: você derrotou '+p.name+'. Sem XP ou ouro.'});send(p.ws,{t:'notice',message:'PvP: você foi derrotado por '+attacker.name+'.'});} persist(p); save(); }
  return r; }

function supportCast(w,p,d){
 const t=now(),targets=RPG.supportTargets(p,w.players.values(),d,t);
 if(!targets.length){send(p.ws,{t:'notice',message:d.support==='heal'?'Nenhum aliado ferido ao alcance.':'Nenhum aliado precisa de nova proteção.'});return;}
 bc(w,{t:'castFx',id:p.id,x:r2(p.x),z:r2(p.z),yaw:p.atk.yaw,range:d.rg,arc:-1,color:d.color,kind:RPG.castKind(d)});
 for(const q of targets){
  if(d.support==='heal'){
   const amount=Math.min(RPG.stats(q.rpg).maxHp-q.hp,RPG.healAmount(p.rpg,q.rpg,d));
   if(amount<=0)continue;q.hp+=amount;
   const injury=q.wound,e=injury?.enemy;
   if(injury){
    const credited=Math.min(amount,injury.amount);injury.amount-=credited;
    if(credited>0&&q!==p&&injury.until>t&&injury.epoch===(e.epoch||0)&&RPG.enemyCanBeHit(e)&&e.contributors.has(q.id)&&W.floor(e.x,e.z)===W.floor(p.x,p.z)&&Math.hypot(p.x-e.x,p.z-e.z)<=35){e.contributors.add(p.id);e.combatStyles??=new Map();e.combatStyles.set(p.id,'healer');}
   }
   bc(w,{t:'supportFx',by:p.id,id:q.id,x:r2(q.x),z:r2(q.z),kind:'heal',amount:Math.round(amount),color:d.color});
   persist(q);
  }else{
   q.ward={capacity:RPG.wardCapacity(q.rpg,d),until:t+d.wardTime,by:p.id};
   bc(w,{t:'supportFx',by:p.id,id:q.id,x:r2(q.x),z:r2(q.z),kind:'ward',amount:q.ward.capacity,color:d.color});
  }
 }
 if(d.support==='heal')save();
}
function hitE(w, p, d) {
  const atk=p.atk;if(!atk||p.dead)return;
  if(d.support){if(!atk.did)supportCast(w,p,d);return;}
  if(safe(p.x,p.z))return;
  atk.pvpHit??=new Set();
  let targets=RPG.attackTargets(w.ens,p.x,p.z,atk.yaw,d,atk.hit),allies=RPG.pvpTargets(p,w.players.values(),d,atk.pvpHit);
  // Skills strike once, with a shared target cap across monsters and players.
  // A narrow projectile hits the first body in its path, including friends.
  if(RPG.isProjectile(d)||Number.isFinite(d.targets)){
   const cap=Math.max(0,(d.targets??1)-atk.hit.size-atk.pvpHit.size);
   if(!cap)return;
   const chosen=[...targets.map(t=>({kind:'enemy',t})),...allies.map(t=>({kind:'player',t}))].sort((a,b)=>a.t.dist-b.t.dist).slice(0,cap);
   targets=chosen.filter(a=>a.kind==='enemy').map(a=>a.t);
   allies=chosen.filter(a=>a.kind==='player').map(a=>a.t);
  }
  if(!atk.did){
   const target=targets[0]?.e||allies[0]?.p;
   if(d.style==='archer'&&RPG.isProjectile(d))bc(w,{t:'arrow',id:p.id,x:r2(p.x),z:r2(p.z),yaw:atk.yaw,range:d.rg,target:target?[r2(target.x),r2(target.z)]:null});
   if(d.skill||RPG.magicStyle(d.style))bc(w,{t:'castFx',id:p.id,x:r2(p.x),z:r2(p.z),yaw:atk.yaw,range:d.rg,arc:d.arc,color:d.color??0xb3dfff,kind:RPG.castKind(d),target:target?[r2(target.x),r2(target.z)]:null,targets:[...targets.map(a=>[r2(a.e.x),r2(a.e.z)]),...allies.map(a=>[r2(a.p.x),r2(a.p.z)])]});
  }
  for(const {e,i,dx,dz,dist} of targets){
    atk.hit.add(i);const {crit,dmg}=RPG.attackDamage(p.rpg,d),kb=RPG.rangedAttack(d)?.5:d.hv?6:3;
    const k=RPG.enemyHit(e,dmg,d.p,dx/dist*kb,dz/dist*kb);if(!k)continue;
    e.contributors.add(p.id);e.combatStyles??=new Map();e.combatStyles.set(p.id,d.style);RPG.applySlow(e,d);if(k!=='dead'&&e.targetId==null)e.targetId=p.id;if(k==='dead')award(w,e,p);
    bc(w,{t:'hit',by:p.id,e:i,dmg,crit,k,x:r2(e.x),z:r2(e.z)});
  }
  for(const {p:target} of allies){atk.pvpHit.add(target.id);const {dmg}=RPG.attackDamage(p.rpg,d);hurt(w,target,dmg,p.x,p.z,p);}
}

function ai(w, e, dt, t) {if(RPG.enemyLifecycle(e,dt,w.players.values()))return;const prevX=e.x,prevZ=e.z,def=RPG.tempo(e.type,e.hp); let tp = null, dist = 1e9;
  for (const p of w.players.values()) { if (p.dead || W.floor(p.x,p.z)!==W.floor(e.x,e.z) || safe(p.x,p.z)) continue; const d = Math.hypot(p.x - e.x, p.z - e.z); if (d < dist) { dist = d; tp = p; } }
  // Keep a valid target while it is in the encounter, avoiding erratic swaps.
  const locked=w.players.get(e.targetId);if(locked&&!locked.dead&&!safe(locked.x,locked.z)&&W.floor(locked.x,locked.z)===W.floor(e.x,e.z)&&Math.hypot(locked.x-e.x,locked.z-e.z)<(def.boss?44:32)){tp=locked;dist=Math.hypot(tp.x-e.x,tp.z-e.z);}
  const home = Math.hypot(e.x - e.hx, e.z - e.hz) || .01; let sp = 0, charged=false; e.t += dt;
  const tx = tp ? (tp.x - e.x) / Math.max(dist,.01) : 0, tz = tp ? (tp.z - e.z) / Math.max(dist,.01) : 1, face = (a, b, r = 8) => { e.yaw += wrapA(Math.atan2(a, b) - e.yaw) * (1 - Math.exp(-dt * r)); };
  switch (e.state) {
    case 'idle': if (tp && dist < def.aggro && RPG.canAggro(e,tp.x,tp.z)&&RPG.canEngage(e,w.ens,tp.id,tp.rpg?.level||1)) { e.state = 'chase';e.targetId=tp.id; e.t = 0; } else {RPG.enemyPatrol(e,dt,dist);return;} break;
    case 'chase': if (!tp || dist > (def.boss?44:32) || home > (def.boss?47:38)) { RPG.enemyReturn(e); break; } e.targetId=tp.id;face(tx, tz);sp=dist<Math.max(e.r+.8,def.range*.68)?0:def.speed*RPG.slowFactor(e); if (dist < def.range && e.t > .4 && RPG.canWindup(e,w.ens,tp.id)&&!wallBetween(e.x,e.z,tp.x,tp.z)) { RPG.enemyWindup(e,dist);sp=0; } break;
    case 'windup': if (!tp||dist>def.range+5){e.state='recover';e.t=0;break;} const windup=RPG.enemyWindupTime(e,def);if (tp&&e.t<windup*.58) face(tx, tz, 12); if (e.t > windup) { e.state = 'charge'; e.t = 0; e.dx = Math.sin(e.yaw); e.dz = Math.cos(e.yaw); e.hs = new Set(); } break;
    case 'charge': {charged=true;const shape=RPG.enemyAttackShape(e);sp=shape.travel?def.charge:0;e.x += e.dx * sp * dt; e.z += e.dz * sp * dt;
      for (const p of w.players.values()) { if (p.dead || e.hs.has(p.id) || e.state !== 'charge'||W.floor(p.x,p.z)!==W.floor(e.x,e.z)) continue;
        if (RPG.enemyAttackHits(e,p.x,p.z,.45) && W.clearSegment(prevX,prevZ,e.x,e.z,e.r) && !wallBetween(e.x,e.z,p.x,p.z)) { e.hs.add(p.id); const r = hurt(w, p, Math.round(def.damage*shape.damage), shape.travel?prevX:e.x, shape.travel?prevZ:e.z,null,e);
          if(e.def.boss&&(r==='parry'||r==='block'))e.contributors.add(p.id); if (shape.travel&&r === 'parry') { e.state = 'stun'; e.t = 0; e.pst = def.posture; } else if (shape.travel&&r === 'block') { e.state = 'recover'; e.t = 0; } } }
      if (e.t > shape.active && e.state === 'charge') { e.state = 'recover'; e.t = 0; } break;}
    case 'recover': if (e.t > def.recover) { e.state = 'chase'; e.t = 0; } break;
    case 'hurt': if (e.t > .25) { e.state = 'chase'; e.t = 0; } break;
    case 'stun': if (e.t > 1.5) { e.state = 'chase'; e.t = 0; } break;
  }
  if(e.state==='return')return;
  if (sp && !charged && e.state !== 'charge') { e.x += Math.sin(e.yaw) * sp * dt; e.z += Math.cos(e.yaw) * sp * dt; }
  e.x += e.kx * dt; e.z += e.kz * dt; e.kx *= Math.exp(-dt * 6); e.kz *= Math.exp(-dt * 6);
  RPG.enemyMove(e,prevX,prevZ,dt,charged); }


function stepWorld(w, dt) { const t = now();
  for (const p of w.players.values()) { if(!p.dead){p.jump??=RPG.jumpState();RPG.jumpStep(p.jump,dt);p.y=H(p.x,p.z)+p.jump.height;} if(!p.dead&&safe(p.x,p.z))p.hp=Math.min(RPG.stats(p.rpg).maxHp,p.hp+6*dt); if(safe(p.x,p.z))p.wound=null;if(p.invite&&p.invite.until<=t){p.invite=null;groupState(p);} if (t > p.stT && !p.guard && !p.draw && !p.dead) p.stm = Math.min(RPG.stats(p.rpg).maxStamina, p.stm + 25 * dt);
    if(!p.dead&&!p.atk&&!p.draw&&t>(p.manaT||0))p.mana=Math.min(RPG.maxMana(p.rpg),RPG.restoreMana(p.rpg,p.mana)+RPG.manaRate(safe(p.x,p.z))*dt);
    if(p.draw&&(safe(p.x,p.z)||p.dead||RPG.styleOf(p.rpg)!=='archer'))p.draw=null;
    if (p.atk) {const d=p.atk.d,elapsed=t-p.atk.t0;
      // Process the first strike even if a slow server skipped the active interval.
      if(elapsed>=d.w&&(!p.atk.did||(!RPG.singleStrike(d)&&elapsed<d.w+d.a))){hitE(w,p,d);if(p.atk)p.atk.did=true;}
      if(elapsed>=d.w+d.a+d.r)p.atk=null;
    } }
  for (const e of w.ens) ai(w, e, dt, t); w.spaceClock=(w.spaceClock||0)+dt;if(w.spaceClock>=.10){RPG.separateEnemies(w.ens);w.spaceClock=0;} }
function snapshot(w) { const ps = [...w.players.values()].map(p => [p.id, r2(p.x), r2(p.y), r2(p.z), r2(p.yaw), p.dead?'dead':p.draw?'draw':p.atk?(p.atk.d.hv?'heavy':'attack'+(Number(p.atk.d.key?.[1])||0)):p.anim, p.sp, p.hp, p.rpg.level, p.rpg.equipment.weapon,p.rpg.equipment.armor,p.rpg.appearance,p.draw?Math.min(1,(now()-p.draw.t0)/RPG.attack(p.rpg,p.draw.key).w):0,p.atk?clamp((now()-p.atk.t0)/(p.atk.d.w+p.atk.d.a+p.atk.d.r),0,1):null,p.jump?.count||0,p.rpg.talents||{}]);
  const es = w.ens.map(e => [r2(e.x), r2(e.z), r2(e.yaw), e.state, e.hp, e.mhp,e.type,e.pattern||'charge']);
  for (const p of w.players.values()) {send(p.ws, { t: 's', p: ps, e: es, unlocked:p.unlocked, completed:p.completed, me: [p.hp, Math.round(staminaForClient(p)),RPG.stats(p.rpg).maxHp,r2(p.jump?.height||0),p.jump?.count||0,r2(p.jump?.vy||0),r2(p.jump?.air||0),r2(RPG.restoreMana(p.rpg,p.mana)),...remainingArts(p),p.ward?.until>now()?Math.max(0,p.ward.capacity):0] });if(p.ownerUnlocked&&now()-(p.lastRoster??-10)>1){p.lastRoster=now();ownerRoster(p);}} }

/* ---- entrada de jogadores ---- */
const NAME = /^[\p{L}\p{N}_ -]{2,16}$/u, WCODE = /^[A-Za-z0-9_-]{1,24}$/;
// Owner privileges are disabled unless an authenticated character name AND
// a separate high-entropy secret are configured on the server. No defaults.
const ownerName=(process.env.AETHERION_OWNER_NAME||'').trim().toLowerCase();
const ownerWorld=(process.env.AETHERION_OWNER_WORLD||'').trim();
const ownerSecret=process.env.AETHERION_OWNER_KEY||'';
const ownerDigest=NAME.test(ownerName)&&(!ownerWorld||WCODE.test(ownerWorld))&&ownerSecret.length>=32&&ownerSecret.length<=256?crypto.createHash('sha256').update(ownerSecret).digest():null;
const ownerCandidate=p=>!!ownerDigest&&p.name.toLowerCase()===ownerName&&(!ownerWorld||p.w.code===ownerWorld);
const ownerAttempts=[];
const ownerState=(p,message)=>send(p.ws,{t:'ownerState',unlocked:p.ownerUnlocked===true,message});
const ownerResult=(p,ok,message)=>send(p.ws,{t:'ownerResult',ok,message});
function ownerRoster(p){
 if(!ownerCandidate(p)||!p.ownerUnlocked)return;
 send(p.ws,{t:'ownerRoster',players:[...p.w.players.values()].map(q=>({id:q.id,name:q.name,level:q.rpg.level,gold:q.rpg.gold,weapon:q.rpg.equipment.weapon,armor:q.rpg.equipment.armor,dead:q.dead}))});
}
function ownerAuth(p,m,t){
 p.ownerUnlocked=false;
 if(!ownerCandidate(p))return ownerState(p,'Acesso não autorizado.');
 if(t-(p.ownerLastAuth??-100)<2)return ownerState(p,'Aguarde alguns segundos para tentar novamente.');
 p.ownerLastAuth=t;
 while(ownerAttempts.length&&ownerAttempts[0]<t-60)ownerAttempts.shift();
 if(ownerAttempts.length>=10)return ownerState(p,'Muitas tentativas. Aguarde um minuto.');
 ownerAttempts.push(t);
 if(typeof m.key!=='string'||m.key.length<32||m.key.length>256)return ownerState(p,'Chave inválida.');
 const digest=crypto.createHash('sha256').update(m.key).digest();
 if(!crypto.timingSafeEqual(digest,ownerDigest))return ownerState(p,'Chave inválida.');
 p.ownerUnlocked=true;ownerState(p,'Acesso confirmado. Selecione um jogador deste mundo.');ownerRoster(p);
}
function ownerAction(p,m,t){
 // Authorization is session-local. The server resolves the selected ID
 // exclusively in this connected world; no arbitrary profiles or remote worlds.
 if(!ownerCandidate(p)||p.ownerUnlocked!==true)return ownerResult(p,false,'Acesso não autorizado.');
 if(p.ownerBusy||t-(p.ownerLastAction??-100)<.35)return ownerResult(p,false,'Aguarde o comando anterior.');
 p.ownerLastAction=t;
 if(p.dead||!safe(p.x,p.z))return ownerResult(p,false,'Entre em uma zona segura para alterar o personagem.');
 if(cloudUnavailable||cloudConflict)return ownerResult(p,false,'Salvamento indisponível. Tente novamente.');
 if(Object.hasOwn(m,'player')||Object.hasOwn(m,'profile')||Object.hasOwn(m,'world'))return ownerResult(p,false,'Comando inválido.');
 const target=m.target===undefined?p:(Number.isSafeInteger(m.target)?p.w.players.get(m.target):null);
 if(!target)return ownerResult(p,false,'Jogador não está mais neste mundo.');
 const next=RPG.profile(target.rpg);let message;
 if(m.action==='gold'){
  if(!Number.isSafeInteger(m.amount)||m.amount<1||m.amount>99999999)return ownerResult(p,false,'Quantidade inválida.');
  const amount=Math.min(99999999-next.gold,m.amount);if(!amount)return ownerResult(p,false,'Seu ouro já está no máximo.');
  next.gold+=amount;message='Ouro adicionado: '+amount.toLocaleString('pt-BR')+'.';
 }else if(m.action==='level'){
  if(!Number.isSafeInteger(m.level)||m.level<1||m.level>RPG.MAX_LEVEL)return ownerResult(p,false,'Nível inválido (1–'+RPG.MAX_LEVEL+').');
  if(next.level!==m.level){next.level=m.level;next.xp=0;}message='Nível definido: '+m.level+'.';
 }else if(m.action==='item'){
  const id=m.item;if(typeof id!=='string'||!Object.hasOwn(RPG.ITEMS,id)||!RPG.ITEMS[id].slot)return ownerResult(p,false,'Equipamento inválido.');
  if(RPG.ITEMS[id].devOnly&&target!==p)return ownerResult(p,false,'Equipamento exclusivo do mestre.');
  if(RPG.ITEMS[id].secret)return ownerResult(p,false,'Este item pertence à missão secreta.');
  next.inventory[id]=1;message=RPG.ITEMS[id].name+' adicionada ao inventário.';
  if(m.equip===true)message=RPG.equip(next,id)?RPG.ITEMS[id].name+' equipada.':message+' Equipe ao atingir o nível exigido.';
 }else return ownerResult(p,false,'Comando inválido.');
 const before=RPG.stats(target.rpg);target.rpg=RPG.profile(next);resizeVitals(target,before);
 target.atk=null;target.draw=null;target.guard=false;target.anim='idle';
 persist(target);syncProfile(target);p.ownerBusy=true;ownerRoster(p);
 if(target!==p)send(target.ws,{t:'notice',message:'Mestre de jogo: '+message});
 // Acknowledge durability only after the real save succeeds. On a transient
 // failure the regular retry path retains the pending dirty snapshot.
 Promise.resolve(save()).then(ok=>ownerResult(p,ok,ok?target.name+': '+message+' Salvo.':message+' Salvamento pendente; não repita o comando.')).finally(()=>{p.ownerBusy=false});
 console.log('[Mestre de jogo]',p.key,'->',target.key,m.action);
}

const err = (c, msg) => { send(c.ws, { t: 'err', msg }); };
function join(c, m) { if(cloudUnavailable)return err(c,'Salvamento temporariamente indisponível. Tente novamente em instantes.');if(m.version&&m.version!==RPG.VERSION)return err(c,'Versão incompatível. Use Aetherion '+RPG.VERSION+'.'); const name = String(m.name || '').trim(), code = String(m.world || 'publico').trim() || 'publico', pass = String(m.pass || '');
  if (!NAME.test(name)) return err(c, 'Nome inválido (2 a 16 letras, números, espaço, _ ou -).');
  if (!WCODE.test(code)) return err(c, 'Código de mundo inválido (letras, números, _ ou -).');
  if (pass.length < 4 || pass.length > 64) return err(c, 'A senha deve ter de 4 a 64 caracteres.');
  const existing=worlds.get(code);if(existing?.players.size>=MAXP)return err(c,'Mundo cheio (20 jogadores).');
  if(!existing&&worlds.size>=100)return err(c,'Servidor cheio.');
  const key = code + '/' + name.toLowerCase(); let rec = DB[key];
  if (rec) { const h = crypto.scryptSync(pass, Buffer.from(rec.salt, 'hex'), 32); if (!crypto.timingSafeEqual(h, Buffer.from(rec.hash, 'hex'))) return err(c, 'Senha incorreta para este personagem.'); }
  else { const salt = crypto.randomBytes(16); rec = DB[key] = { salt: salt.toString('hex'), hash: crypto.scryptSync(pass, salt, 32).toString('hex'), x: 0, z: 0,unlocked:1,completed:false }; dirty = true; }
  const w = getWorld(code); if (w.players.size >= MAXP) return err(c, 'Mundo cheio (20 jogadores).');
  for (const q of w.players.values()) if (q.name.toLowerCase() === name.toLowerCase()) return err(c, 'Este personagem já está conectado.');
  // Preserve old accounts' already-earned world access once, but never
  // grant it to new characters; all future conquests are individual.
  rec.unlocked=RPG.unlockValue(rec.unlocked??w.unlocked);
  rec.completed=rec.unlocked===RPG.MAX_FLOORS&&(rec.completed??w.completed)===true;
  rec.rpg=RPG.profile(rec.rpg); [rec.x,rec.z]=RPG.restorePosition(rec.x,rec.z,rec.unlocked);
  // Avoid overlapping friends at the shared spawn/refuge without relocating
  // a saved character in dangerous territory. Candidate must be reachable.
  const occupied=(x,z)=>[...w.players.values()].some(q=>!q.dead&&Math.hypot(q.x-x,q.z-z)<1.10);
  if(safe(rec.x,rec.z)&&occupied(rec.x,rec.z)){const ox=rec.x,oz=rec.z;outer:for(const r of [1.45,2.6,3.8,5.0])for(let i=0;i<12;i++){
   const a=i*Math.PI/6,x=ox+Math.cos(a)*r,z=oz+Math.sin(a)*r;
   if(safe(x,z)&&!occupied(x,z)&&W.clearSegment(ox,oz,x,z)){rec.x=x;rec.z=z;break outer;}
  }} dirty=true;
  let hv = 0; for (const ch of name) hv = (hv * 31 + ch.codePointAt(0)) % 360;
  const p = { id: ++nextId, ws: c.ws, w, key, name, hue: hv / 360, x: rec.x, y: H(rec.x,rec.z), z: rec.z, yaw: 0, anim: 'idle', sp: 0, rpg:rec.rpg,unlocked:rec.unlocked,completed:rec.completed,hp:Number.isFinite(rec.hp)?clamp(rec.hp,1,RPG.stats(rec.rpg).maxHp):RPG.stats(rec.rpg).maxHp, stm: RPG.stats(rec.rpg).maxStamina,mana:RPG.restoreMana(rec.rpg,rec.mana),cooldowns:RPG.restoreCooldowns(rec.cooldowns),manaPotionUntil:RPG.restoreManaPotionUntil(rec.manaPotionUntil),manaT:0, clientVersion:m.version||RPG.VERSION, stT: 0, inv: 0, guard: false, gAt: 0, atk: null, dead: false, lastMv: now(), lastAtk: 0, lastChat: 0, lastPotion:-10 };
  c.p = p; w.players.set(p.id, p);
  send(c.ws, { t: 'welcome', id: p.id, x: p.x, z: p.z, players: [...w.players.values()].filter(q => q !== p).map(pub), profile:p.rpg, hp:p.hp, stamina:staminaForClient(p),mana:p.mana,cooldowns:remainingArts(p),manaPotionCooldown:Math.max(0,((p.manaPotionUntil||0)-Date.now())/1000), unlocked:p.unlocked,completed:p.completed, version:p.clientVersion,ownerAvailable:ownerCandidate(p) });
  bc(w, { t: 'join', p: pub(p) }, p);groupState(p);if(cloud)save(); }
function leave(c) { const p = c.p; if (!p) return; c.p = null; persist(p);
  groupLeave(p);p.w.players.delete(p.id);for(const q of p.w.players.values())if(q.invite?.from===p.id)q.invite=null;groupRefresh(p.w); bc(p.w, { t: 'leave', id: p.id }); if(!p.w.players.size){const w=p.w;setTimeout(()=>{if(!w.players.size&&worlds.get(w.code)===w)worlds.delete(w.code);},120000).unref();} save(); }
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
function handle(p, m) { const t = now(), w = p.w;
  switch (m.t) {
    case 'ownerAuth': ownerAuth(p,m,t);break;
    case 'ownerLock': p.ownerUnlocked=false;ownerState(p,'Painel bloqueado.');break;
    case 'ownerAction': ownerAction(p,m,t);break;
    case 'ownerRoster': ownerRoster(p);break;
    case 'party': partyAction(p,m,t);break;
    case 'jump': {
      if(p.dead)return; p.jump??=RPG.jumpState();
      if(RPG.jumpStart(p.jump))send(p.ws,{t:'jumpAck',count:p.jump.count});
      else send(p.ws,{t:'jumpAck',count:p.jump.count,denied:true,jump:p.jump});
      break;
    }
    case 'mv': { if (!num(m.x, -RPG.WORLD_RADIUS-5, W.F7.x+W.F7.r+5) || !num(m.z, -RPG.WORLD_RADIUS-5, RPG.WORLD_RADIUS+5) || !num(m.y, -10, 100) || !num(m.yaw, -10, 10) || !num(m.sp, 0, 30)) return;
      const dt = Math.max(t - p.lastMv, .05); p.lastMv = t;
      if (p.dead) return;
      if (Math.hypot(m.x - p.x, m.z - p.z) > 13 * dt + 1.5 || (!W.floor(m.x,m.z)||W.floor(m.x,m.z)!==W.floor(p.x,p.z)) || !W.movementSegment(p.x,p.z,m.x,m.z)) { send(p.ws, { t: 'tp', x: p.x, z: p.z,jump:p.jump||RPG.jumpState() }); return; }
      p.x = m.x; p.z = m.z; p.y = H(p.x,p.z)+(p.jump?.height||0); p.yaw = m.yaw; p.sp = m.sp; p.anim = ANIMS.has(m.a) ? m.a : 'idle';const q=RPG.visitQuests(p.rpg,p.x,p.z);if(q.changed){persist(p);syncProfile(p);for(const name of q.ready)send(p.ws,{t:'notice',message:'Objetivo concluído: '+name});save();} break; }
    case 'draw': {if(p.dead||p.draw||p.guard||safe(p.x,p.z)||t<p.inv-.15||RPG.styleOf(p.rpg)!=='archer'||!['l0','hv'].includes(m.k)||!num(m.yaw,-10,10))return;
      const d=RPG.attack(p.rpg,m.k);if(p.stm<d.c||t-p.lastAtk<.1||(p.atk&&t<p.atk.t0+p.atk.d.w+p.atk.d.a+p.atk.d.r))return;
      p.atk=null;p.draw={key:m.k,t0:t};p.yaw=m.yaw;break;}
    case 'cancelDraw': p.draw=null;break;
    case 'release': {if(!p.draw)return;const draw=p.draw;p.draw=null;
      if(p.dead||safe(p.x,p.z)||!num(m.yaw,-10,10))return;
      const d=RPG.bowShot(p.rpg,draw.key,t-draw.t0);if(!d||p.stm<d.c)return;
      p.lastAtk=t;p.stm-=d.c;p.stT=t+.9;p.guard=false;p.yaw=m.yaw;p.atk={d,t0:t,hit:new Set(),yaw:m.yaw};break;}
    case 'atk': {
      const d=RPG.attack(p.rpg,m.k),deny=msg=>castResult(p,m,false,msg);
      if(!d||p.dead||p.draw||(d.style==='archer'&&!d.skill)||!num(m.yaw,-10,10)){deny('Habilidade indisponível.');return;}
      const prev=p.atk,chain=m.k==='l1'||m.k==='l2';
      if(chain&&(!prev||prev.d.style!==d.style||prev.d.key!=='l'+(Number(m.k[1])-1)||t<prev.t0+prev.d.w+prev.d.a-.035)){deny('Aguarde a sequência anterior.');return;}
      if(!chain&&prev&&t<prev.t0+prev.d.w+prev.d.a+prev.d.r-.06){deny('Aguarde a recuperação do golpe.');return;}
      if(t-p.lastAtk<.1||(!d.support&&safe(p.x,p.z))||((d.skill||RPG.magicStyle(d.style))&&t<p.inv-.15)){deny('Não é possível conjurar agora.');return;}
      if(d.skill&&RPG.cooldownLeft(p.cooldowns,d.key)>0){deny('Habilidade em recarga.');return;}
      if(p.stm<d.c||RPG.restoreMana(p.rpg,p.mana)<(d.mana||0)){deny('Stamina ou mana insuficiente.');return;}
      p.lastAtk=t;p.stm=Math.max(0,p.stm-d.c);p.stT=t+.9;p.guard=false;p.yaw=m.yaw;
      if(d.mana){p.mana=RPG.restoreMana(p.rpg,p.mana)-d.mana;p.manaT=t+1;}
      if(d.skill){p.cooldowns??=RPG.restoreCooldowns();p.cooldowns[d.key]=Date.now()+d.cooldown*1000;}
      p.atk={d,t0:t,hit:new Set(),yaw:m.yaw};
      if(d.skill||d.mana){persist(p);if(d.skill)save();castResult(p,m,true);}
      break;}
    case 'guard': {
      if(!m.on){p.guard=false;break;}
      if(p.dead||p.draw||(p.atk&&t<p.atk.t0+p.atk.d.w+p.atk.d.a+p.atk.d.r-.04))return;
      p.atk=null;if(!p.guard)p.gAt=t;p.guard=true;if(num(m.yaw,-10,10))p.yaw=m.yaw;break;}
    case 'dodge': if (p.dead || p.stm < RPG.dodgeCost(p.rpg) || t < p.inv - .1 || (p.atk&&t<p.atk.t0+p.atk.d.w+p.atk.d.a-.03)) return; p.stm -= RPG.dodgeCost(p.rpg); p.stT = t + .9; p.inv = t + .24; p.guard = false;p.draw=null;p.atk=null; break;
    case 'chat': { const text = String(m.text || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 200); if (!text || t - p.lastChat < .6) return; p.lastChat = t; bc(w, { t: 'chat', from: p.name, text }); break; }
    case 'portal': {if(p.dead||t-(p.lastPortal||-10)<1.25)return;const a=RPG.travel(p.x,p.z,p.unlocked);if(!a.ok){send(p.ws,{t:'notice',message:a.message});return;}
      p.lastPortal=t;p.ward=null;p.wound=null;[p.x,p.z]=a.position;p.jump=RPG.jumpState();p.y=H(p.x,p.z);p.atk=null;p.draw=null;p.guard=false;p.anim='idle';p.sp=0;p.inv=t+1;p.lastMv=t;persist(p);save();
      send(p.ws,{t:'travel',x:p.x,z:p.z,unlocked:p.unlocked,completed:p.completed,floor:a.to});break;}
    case 'housing':housingAction(p,m,t);break;
    case 'npc': {
      if(p.dead||!RPG.npcNear(m.npc,p.x,p.z)){send(p.ws,{t:'notice',message:'Aproxime-se do NPC para interagir.'});break;}
      const before=RPG.stats(p.rpg);
      const result=RPG.interact(p.rpg,m.npc,m.id,m.action,m.rank);
      if(result.ok){if(result.reward?.levels)resizeVitals(p,before);persist(p);syncProfile(p,result.reward);save();}
      send(p.ws,{t:'notice',message:result.message});break;
    }
    case 'talent':{
      if(p.dead||!safe(p.x,p.z)||t-(p.lastTalent||-10)<.25)return;
      p.lastTalent=t;const before=RPG.stats(p.rpg),result=RPG.talentAction(p.rpg,m.id,m.action);
      if(result.ok){resizeVitals(p,before);persist(p);syncProfile(p);save();}
      send(p.ws,{t:'notice',message:result.message});break;}
    case 'appearance': if(!p.dead&&t-(p.lastAppearance||-10)>.25){p.lastAppearance=t;p.rpg.appearance=RPG.appearance(m.appearance,p.rpg.secretUnlocked);persist(p);syncProfile(p);save();send(p.ws,{t:'notice',message:'Aparência atualizada.'});}break;
    case 'equip': if(!p.dead&&!p.draw&&(!p.atk||(!p.atk.d.skill&&!RPG.magicStyle(p.atk.d.style))||RPG.ITEMS[m.id]?.slot==='armor')&&RPG.equip(p.rpg,m.id)){persist(p);syncProfile(p);save();} break;
    case 'manaPotion': {if(p.dead||Date.now()<(p.manaPotionUntil||0))return;const mp=RPG.consumeMana(p.rpg,RPG.restoreMana(p.rpg,p.mana));if(mp===null)return;p.mana=mp;p.manaPotionUntil=Date.now()+12000;persist(p);syncProfile(p);save();send(p.ws,{t:'notice',message:'Elixir de mana utilizado.'});break;}
    case 'potion': { if(p.dead||t-p.lastPotion<8)return; const hp=RPG.consume(p.rpg,'potion',p.hp); if(hp===null)return; p.lastPotion=t;if(p.wound)p.wound.amount=Math.max(0,p.wound.amount-(hp-p.hp));p.hp=hp;persist(p);syncProfile(p);save();break; }
    case 'rez': if (!p.dead) return; p.dead = false;p.wound=null;p.ward=null; p.hp = RPG.stats(p.rpg).maxHp; p.stm = RPG.stats(p.rpg).maxStamina;p.mana=RPG.maxMana(p.rpg); [p.x,p.z]=RPG.homeSpawn(p.rpg,p.unlocked); p.jump=RPG.jumpState();p.y=H(p.x,p.z); p.inv = t + 1; p.anim = 'idle'; bc(w, { t: 'rez', id: p.id, x: p.x, z: p.z }); persist(p);save();break; } }

const ASSETS={
 ...Object.fromEntries(['cover','beast-boar','beast-slime','beast-forest','beast-sentinel','beast-centipede','beast-centaur','beast-noxariel','beast-dragon','beast-black-dragon'].map(n=>['/bestiary/'+n+'.webp',['bestiary/'+n+'.webp','public/bestiary/'+n+'.webp','image/webp']])),
 '/media-manifest.js':['media-manifest.js','public/media-manifest.js','application/javascript; charset=utf-8'],
 '/polish.js':['polish.js','public/polish.js','application/javascript; charset=utf-8'],
 '/polish.css':['polish.css','public/polish.css','text/css; charset=utf-8'],
 ...Object.fromEntries(MEDIA_FILES.map(n=>['/media/'+n,['media/'+n,'public/assets/media/'+n,n.endsWith('.webp')?'image/webp':'audio/mpeg']])),
  '/': ['index.html','public/index.html','text/html; charset=utf-8'],
  '/index.html':['index.html','public/index.html','text/html; charset=utf-8'],
  '/city.js':['city.js','public/city.js','application/javascript; charset=utf-8'],
 '/world.js':['world.js','public/world.js','application/javascript; charset=utf-8'],
 '/gait.js':['gait.js','public/gait.js','application/javascript; charset=utf-8'],
 '/atmosphere.js':['atmosphere.js','public/atmosphere.js','application/javascript; charset=utf-8'],
 '/performance.js':['performance.js','public/performance.js','application/javascript; charset=utf-8'],
 '/cloud-client.js':['cloud-client.js','public/cloud-client.js','application/javascript; charset=utf-8'],
 '/living-world.js':['living-world.js','public/living-world.js','application/javascript; charset=utf-8'],
 '/motion.json':['motion.json','public/assets/motion.json','application/json'],
  '/rpg.js':['rpg.js','public/rpg.js','application/javascript; charset=utf-8'],
  '/weapons.js':['weapons.js','public/weapons.js','application/javascript; charset=utf-8'],
  '/creatures.js':['creatures.js','public/creatures.js','application/javascript; charset=utf-8'],
  '/gltf-loader.js':['gltf-loader.js','node_modules/three/examples/js/loaders/GLTFLoader.js','application/javascript; charset=utf-8'],
  ...Object.fromEntries(['city-houses','city-houses-lod','forest-elf','ghoul','wendigo','orc-weapons','medieval-kit','adventurer','pure3d-house','living-props','living-people','living-outfits','avatar-outfits','twin-weapon-models','beast-boar','beast-slime','beast-forest','beast-sentinel','beast-centipede','beast-centaur','beast-noxariel','beast-dragon','beast-black-dragon','secret-forasteiro','village-furniture'].map(n=>['/'+n+'.glb',[n+'.glb','public/assets/'+n+'.glb','model/gltf-binary']])),
  '/three.min.js':['three.min.js','node_modules/three/build/three.min.js','application/javascript; charset=utf-8']
};
const srv=http.createServer((req,res)=>{
 const u=req.url.split('?')[0];
 if(u==='/invite'&&req.method==='GET'){
 const token=process.env.AETHERION_EXIT_TOKEN,supplied=req.headers['x-aetherion-exit'];
 if(!token||typeof supplied!=='string'||Buffer.byteLength(supplied)!==Buffer.byteLength(token)||!crypto.timingSafeEqual(Buffer.from(supplied),Buffer.from(token))||!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)){res.writeHead(403);return res.end();}
 res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({url:process.env.AETHERION_INVITE_URL||'',status:process.env.AETHERION_TUNNEL_STATUS||'local'}));
 }
 if(u==='/shutdown'&&req.method==='POST'){
  const token=process.env.AETHERION_EXIT_TOKEN, supplied=req.headers['x-aetherion-exit'],loopback=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  if(!token||!loopback||typeof supplied!=='string'||Buffer.byteLength(supplied)!==Buffer.byteLength(token)||!crypto.timingSafeEqual(Buffer.from(supplied),Buffer.from(token))){res.writeHead(403);return res.end('Proibido');}
  res.writeHead(200,{'Content-Type':'text/plain','Cache-Control':'no-store'});res.end('ok');setTimeout(stopServer,180);return;
 }
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}
 if(u==='/health'){res.writeHead(cloudConflict?503:200,{'Content-Type':'text/plain','Cache-Control':'no-store'});return res.end(cloudConflict?'save conflict':'ok')}
 if(u==='/version'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-cache'});return res.end(JSON.stringify({name:'Aetherion Online',version:RPG.VERSION}))}
 if(!Object.prototype.hasOwnProperty.call(ASSETS,u)){res.writeHead(404);return res.end()}
 const [asset,file,type]=ASSETS[u],done=(err,bin)=>{if(err){res.writeHead((asset.endsWith('.glb')||asset==='motion.json'||asset.startsWith('media/')||asset.startsWith('bestiary/'))?404:500);return res.end('erro')}const tag='"'+RPG.VERSION+'-'+asset+'-'+bin.length+'"';
 if(req.headers['if-none-match']===tag){res.writeHead(304,{'ETag':tag,'Cache-Control':'no-cache'});return res.end();}
 res.writeHead(200,{'Content-Type':type,'Content-Length':bin.length,'ETag':tag,'Cache-Control':asset==='three.min.js'||asset.startsWith('media/')||asset.startsWith('bestiary/')?'public, max-age=3600':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:bin)};
 if(sea?.isSea()){try{done(null,Buffer.from(sea.getAsset(asset)))}catch(err){done(err)}}else if(process.env.AETHERION_WEB_ASSETS==='1'&&(asset.endsWith('.glb')||asset==='motion.json'))browserAsset(asset).then(bin=>done(null,bin),done);else fs.readFile(path.join(__dirname,file),(err,bin)=>{if(err&&(asset.endsWith('.glb')||asset==='motion.json'))browserAsset(asset).then(v=>done(null,v),()=>done(err));else done(err,bin)});
});
const wss = new WebSocketServer({ server: srv, maxPayload: 2048 });
const loginWindow=[];
wss.on('connection', ws => {
 if(wss.clients.size>180){ws.close(1013,'Servidor ocupado');return;}
 const c = { ws, p: null, tok: 40, last: Date.now(), lastJoin:0 };
 ws.alive=true;ws.on('pong',()=>ws.alive=true);
 const authTimeout=setTimeout(()=>{if(!c.p)ws.close(1008,'Tempo de entrada esgotado');},20000);

  ws.on('message', buf => { if(shuttingDown||cloudConflict)return;const n = Date.now(); c.tok = Math.min(60, c.tok + (n - c.last) / 1000 * 40); c.last = n; if (--c.tok < 0) return;
    let m; try { m = JSON.parse(buf); } catch (e) { return; } if (!m || typeof m.t !== 'string') return;
    if (!c.p) { if (m.t === 'join'&&n-c.lastJoin>1000){c.lastJoin=n;while(loginWindow.length&&loginWindow[0]<n-60000)loginWindow.shift();if(loginWindow.length>=100){err(c,'Servidor ocupado. Aguarde um minuto.');return;}loginWindow.push(n);join(c,m);} return; }
    if(m.t==='ping'){send(ws,{t:'pong',stamp:typeof m.stamp==='number'?m.stamp:0});return;} handle(c.p, m); });
  ws.on('close', () => {clearTimeout(authTimeout);leave(c);}); ws.on('error', () => {}); });
setInterval(()=>{for(const ws of wss.clients){if(!ws.alive){ws.terminate();continue;}ws.alive=false;ws.ping();}},10000).unref();
let tick = 0;
setInterval(() => { if(shuttingDown||cloudConflict)return;tick++; for (const w of worlds.values()) { if (!w.players.size) continue; stepWorld(w, 1 / 30); if (tick % 2 === 0) snapshot(w); } }, 1000 / 30);
setInterval(() => { if(shuttingDown)return;for (const w of worlds.values()) for (const p of w.players.values()) { persist(p); } save(); }, 20000);
async function startServer(port=PORT,host='0.0.0.0'){
 if(cloud){DB=await cloud.load();console.log('Save cloud carregado.');}
 return new Promise((resolve,reject)=>{srv.once('error',reject);srv.listen(port,host,()=>{srv.removeListener('error',reject);console.log('Aetherion Online em http://localhost:'+srv.address().port);resolve(srv.address().port)});});
}
let shuttingDown=false;async function stopServer(){if(shuttingDown)return;shuttingDown=true;for(const w of worlds.values()){for(const p of w.players.values())persist(p);bc(w,{t:'shutdown'});}let ok=await save();if(cloud&&!ok&&!cloudConflict)ok=await save();setTimeout(()=>process.exit(ok?0:1),250);}
if(require.main===module){startServer().catch(e=>{console.error(e.message);process.exit(1)});process.on('SIGINT',stopServer);process.on('SIGTERM',stopServer);}
module.exports = { CIR, BOX, H, srv, startServer, stopServer };
