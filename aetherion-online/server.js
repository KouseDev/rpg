'use strict';
/* Aetherion Online — servidor 0.5.2.
   Autoritativo: vida, stamina, dano, postura, IA dos inimigos, parry/bloqueio/esquiva.
   Posição dos jogadores: enviada pelo cliente e VALIDADA (limite de velocidade e de mapa). */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const RPG = require('./public/rpg');
let sea;try{sea=require('node:sea')}catch(e){}
const PORT = +process.env.PORT || 3000, MAXP = 20;
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'chars.json');
const now = () => performance.now() / 1000;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const r2 = v => Math.round(v * 100) / 100, wrapA = a => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;

/* ---- mundo idêntico ao do cliente (seed 20260101): mesmas árvores, rochas e casa ---- */
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y) { let s = 0, a = .5, f = 1; for (let i = 0; i < 4; i++) { s += a * vn(x * f, y * f); f *= 2; a *= .5; } return s; }
const PATHX = z => Math.sin(z * .03) * 12 + Math.sin(z * .011) * 8, pathDist = (x, z) => Math.abs(x - PATHX(z));
function H0(x, z) { const r = Math.hypot(x, z);
  let h = (fbm(x * .011 + 3.1, z * .011 - 7.7) - .45) * 24 + (fbm(x * .07, z * .07) - .5) * 1.4;
  h *= .2 + .8 * sstep(2.5, 10, pathDist(x, z)); return h + sstep(208, 250, r) * (30 + fbm(x * .03, z * .03) * 34); }
const HX = 58, HZ = 36, FL = [[0, 0, 9, 16], [HX, HZ, 8, 16]].map(f => [...f, H0(f[0], f[1])]);
function H(x, z) { let h = H0(x, z); for (const f of FL) h = lerp(f[4], h, sstep(f[2], f[3], Math.hypot(x - f[0], z - f[1]))); return lerp(H0(0,0),h,sstep(0,18,RPG.CITY.terrainDistance(x,z)))+RPG.CITY.channel(x,z); }
const CIR = [], BOX = [], nearHouse = (x, z, r) => Math.hypot(x - HX, z - HZ) < r;
{ const R = rng(20260101); for (let i = 0; i < 324; i++) R(); // consome o RNG usado pelas nuvens no cliente
  const trees = [];
  for (let t = 0; t < 5000 && trees.length < 330; t++) { const x = (R() - .5) * 270, z = (R() - .5) * 270, r = Math.hypot(x, z);
    if (r > 135 || RPG.CITY.terrainDistance(x,z)<3 || r < 10 || pathDist(x, z) < 5 || nearHouse(x, z, 11)) continue;
    if (fbm(x * .022 + 11, z * .022 - 4) < .46 && R() > .08) continue;
    if (Math.hypot(H(x + 1.5, z) - H(x - 1.5, z), H(x, z + 1.5) - H(x, z - 1.5)) > 1.6) continue;
    if (trees.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 6)) continue;
    trees.push([x, z, .8 + R() * .9, R() * 6.28, R()]); }

{const rr=rng(60121);for(let i=0,n=0;i<8000&&n<370;i++){const x=(rr()-.5)*470,z=(rr()-.5)*470,r=Math.hypot(x,z);if(r<136||r>232||pathDist(x,z)<5)continue;if(fbm(x*.022+11,z*.022-4)<.44&&rr()>.1)continue;if(Math.hypot(H(x+1.5,z)-H(x-1.5,z),H(x,z+1.5)-H(x,z-1.5))>1.6)continue;if(trees.some(q=>(q[0]-x)**2+(q[1]-z)**2<9))continue;trees.push([x,z,.9+rr()*1.05,rr()*6.28,rr()]);n++;}}
  trees.forEach(t => CIR.push([t[0], t[1], .38 * t[2] + .1, 99]));
  const rocks = [];
  for (let t = 0; t < 70; t++) { const cx = (R() - .5) * 250, cz = (R() - .5) * 250; if (RPG.CITY.terrainDistance(cx,cz)<5 || Math.hypot(cx, cz) < 9 || nearHouse(cx, cz, 12)) continue;
    for (let j = 0, n = 1 + (R() * 3 | 0); j < n; j++) { const x = cx + (R() - .5) * 5, z = cz + (R() - .5) * 5; if (pathDist(x, z) < 2.4) continue; rocks.push([x, z, .6 + R() * 1.5, R() * 6.28, R()]); } }
  rocks.forEach(r => CIR.push([r[0], r[1], r[2] * .95, r[2] * .8]));
  for (const [x, z] of [[HX + 3.6, HZ + 3.2], [HX + 4.5, HZ + 2.7], [HX - 3.8, HZ + 3.4]]) CIR.push([x, z, .5, 1]);
  BOX.push([HX - 3.25, HZ - 2.75, HX + 3.25, HZ + 2.75, 6]); }
BOX.push(...RPG.VILLAGE_BOXES);
for(const [x,z,kind] of RPG.LANDMARKS)CIR.push([x,z,1.35,kind==='crystal'?3.5:4.2]);
function wallBetween(ax, az, bx, bz) { if(!RPG.CITY.clearSegment(ax,az,bx,bz,.12))return true;for (let i = 1; i < 6; i++) { const x = lerp(ax, bx, i / 6), z = lerp(az, bz, i / 6);
  for (const c of CIR) if (c[3] >= 50 && (x - c[0]) ** 2 + (z - c[1]) ** 2 < c[2] * c[2]) return true;
  for (const b of BOX) if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) return true; } return false; }

/* ---- dados de combate (iguais ao cliente) ---- */
const AT = { l0: { w: .16, a: .14, r: .24, d: 12, rg: 2.1, c: 10, p: 10 }, l1: { w: .14, a: .14, r: .24, d: 14, rg: 2.2, c: 10, p: 10 },
  l2: { w: .2, a: .16, r: .38, d: 22, rg: 2.3, c: 14, p: 18 }, hv: { w: .45, a: .16, r: .5, d: 34, rg: 2.5, c: 25, p: 35, hv: true } };
const PARRY = .25; // janela de parry (0,18 s do cliente + tolerância de latência)
const ANIMS = new Set(['idle', 'walk', 'run', 'jump', 'fall', 'land', 'attack', 'guard', 'dodge', 'hit', 'dead']);

/* ---- persistência (arquivo JSON, escrita atômica; senhas com scrypt + salt) ---- */
let DB = {}, dirty = false;
try { DB = JSON.parse(fs.readFileSync(DATA, 'utf8')); if (!DB || typeof DB !== 'object' || Array.isArray(DB)) throw new Error('Formato inválido'); } catch (e) { if (e.code !== 'ENOENT') throw new Error('Não foi possível ler o save; arquivo preservado: ' + e.message); }
function save() { if (!dirty) return; try { fs.mkdirSync(path.dirname(DATA), { recursive: true }); const tmp = DATA + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(DB), { mode: 0o600 }); fs.renameSync(tmp, DATA); dirty = false; } catch (e) { console.error('Falha ao salvar; haverá nova tentativa:', e.message); } }

/* ---- mundos ---- */
const worlds = new Map(); let nextId = 0;
const mkE = (type, sx, sz) => { const def = RPG.MONSTERS[type], [x,z] = RPG.spawnPoint(sx,sz,def.r,CIR,BOX); return { type, def, x, z, hx:x, hz:z, hp:def.hp, mhp:def.hp, pst:def.posture, state:'idle', t:0, yaw:Math.PI, r:def.r, kx:0, kz:0, dx:0, dz:1, hs:new Set(), contributors:new Set() }; };
function getWorld(code) { let w = worlds.get(code); if (!w) { w = { code, players: new Map(), ens: RPG.SPAWNS.map(h => mkE(...h)) }; worlds.set(code, w); } return w; }
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
const bc = (w, m, except) => { const s = JSON.stringify(m); for (const p of w.players.values()) if (p !== except && p.ws.readyState === 1) p.ws.send(s); };
const pub = p => ({ id:p.id, name:p.name, hue:p.hue, level:p.rpg.level, weapon:p.rpg.equipment.weapon, armor:p.rpg.equipment.armor, appearance:p.rpg.appearance });
const safe = RPG.CITY.safe;
function syncProfile(p, reward) { send(p.ws,{t:'profile',profile:p.rpg,hp:p.hp,reward}); }
function persist(p) { const r=DB[p.key]; if (!r) return; r.rpg=p.rpg; r.x=p.dead?0:p.x; r.z=p.dead?0:p.z; r.hp=p.dead?RPG.stats(p.rpg).maxHp:p.hp; dirty=true; }
function award(w,e,killer) { for(const id of e.contributors) { const p=w.players.get(id); if(!p||p.dead||(p!==killer&&Math.hypot(p.x-e.x,p.z-e.z)>35))continue; const before=RPG.stats(p.rpg).maxHp, reward=RPG.reward(p.rpg,e.type); if(reward.levels)p.hp=Math.min(RPG.stats(p.rpg).maxHp,p.hp+RPG.stats(p.rpg).maxHp-before); persist(p); syncProfile(p,reward); } e.contributors.clear(); save(); }

function hurt(w, p, dmg, ex, ez) { const t = now(); if (p.dead || t < p.inv || safe(p.x,p.z)) return 'miss';
  dmg = Math.max(1,dmg-RPG.stats(p.rpg).armor);
  const dx = ex - p.x, dz = ez - p.z, l = Math.hypot(dx, dz) || 1; let r = 'hit';
  if (p.guard && (dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)) / l > .34) {
    if (t - p.gAt < PARRY) { r = 'parry'; dmg = 0; p.stm = Math.min(100, p.stm + 20); }
    else { const c = dmg * 1.2; if (p.stm >= c) { p.stm -= c; p.stT = t + .9; dmg = Math.round(dmg * .1); r = 'block'; } else { p.stm = 0; r = 'gbreak'; } } }
  p.hp = Math.max(0, p.hp - dmg); if (r === 'hit' || r === 'gbreak') p.inv = t + .4;
  bc(w, { t: 'hurt', id: p.id, r, dmg, x: ex, z: ez });
  if (p.hp <= 0) { p.dead = true; p.guard = false; p.atk = null; bc(w, { t: 'died', id: p.id }); persist(p); save(); }
  return r; }

function hitE(w, p, d) { const fx = Math.sin(p.atk.yaw), fz = Math.cos(p.atk.yaw); if(safe(p.x,p.z))return;
  w.ens.forEach((e, i) => { if (e.state === 'dead' || p.atk.hit.has(i)) return;
    const dx = e.x - p.x, dz = e.z - p.z, dist = Math.hypot(dx, dz) || .01;
    if (dist > d.rg + e.r + .3 || (dx * fx + dz * fz) / dist < .3 || wallBetween(p.x, p.z, e.x, e.z)) return;
    p.atk.hit.add(i); const crit = Math.random() < .12, dmg = Math.round((d.d + RPG.stats(p.rpg).power) * (crit ? 1.8 : 1) * (.9 + Math.random() * .2)), kb = d.hv ? 6 : 3;
    e.contributors.add(p.id); e.hp -= dmg; e.pst -= d.p; e.kx = dx / dist * kb; e.kz = dz / dist * kb; let k = 'dmg';
    if (e.hp <= 0) { e.hp = 0; e.state = 'dead'; e.t = 0; k = 'dead'; award(w,e,p); }
    else if (e.pst <= 0) { e.pst = e.def.posture; e.state = 'stun'; e.t = 0; k = 'stun'; }
    else if (e.state !== 'charge' && e.state !== 'windup') { e.state = 'hurt'; e.t = 0; }
    bc(w, { t: 'hit', by: p.id, e: i, dmg, crit, k, x: r2(e.x), z: r2(e.z) }); }); }

function ai(w, e, dt, t) {const prevX=e.x,prevZ=e.z; let tp = null, dist = 1e9;
  for (const p of w.players.values()) { if (p.dead || safe(p.x,p.z)) continue; const d = Math.hypot(p.x - e.x, p.z - e.z); if (d < dist) { dist = d; tp = p; } }
  const home = Math.hypot(e.x - e.hx, e.z - e.hz) || .01; let sp = 0; e.t += dt;
  const tx = tp ? (tp.x - e.x) / Math.max(dist,.01) : 0, tz = tp ? (tp.z - e.z) / Math.max(dist,.01) : 1, face = (a, b, r = 8) => { e.yaw += wrapA(Math.atan2(a, b) - e.yaw) * (1 - Math.exp(-dt * r)); };
  switch (e.state) {
    case 'idle': if (tp && dist < e.def.aggro) { e.state = 'chase'; e.t = 0; } break;
    case 'chase': if (!tp || dist > 32 || home > 38) { e.state = 'return'; break; } face(tx, tz); sp = e.def.speed; if (dist < e.def.range && e.t > .4) { e.state = 'windup'; e.t = 0; } break;
    case 'windup': if (tp) face(tx, tz, 12); if (e.t > e.def.windup) { e.state = 'charge'; e.t = 0; e.dx = Math.sin(e.yaw); e.dz = Math.cos(e.yaw); e.hs = new Set(); } break;
    case 'charge': sp = e.def.charge; e.x += e.dx * sp * dt; e.z += e.dz * sp * dt;
      for (const p of w.players.values()) { if (p.dead || e.hs.has(p.id) || e.state !== 'charge') continue;
        if (Math.hypot(p.x - e.x, p.z - e.z) < e.r + .6) { e.hs.add(p.id); const r = hurt(w, p, e.def.damage, e.x, e.z);
          if (r === 'parry') { e.state = 'stun'; e.t = 0; e.pst = e.def.posture; } else if (r === 'block') { e.state = 'recover'; e.t = 0; } } }
      if (e.t > e.def.active && e.state === 'charge') { e.state = 'recover'; e.t = 0; } break;
    case 'recover': if (e.t > e.def.recover) { e.state = 'chase'; e.t = 0; } break;
    case 'hurt': if (e.t > .25) { e.state = 'chase'; e.t = 0; } break;
    case 'stun': if (e.t > 1.5) { e.state = 'chase'; e.t = 0; } break;
    case 'return': face(e.hx - e.x, e.hz - e.z); sp = e.def.speed; e.hp = Math.min(e.mhp, e.hp + dt * 20); if (home < 1) { e.state = 'idle'; e.t=0; e.hp=e.mhp; e.pst=e.def.posture; e.contributors.clear(); } break;
    case 'dead': if (e.t > e.def.respawn) { e.hp = e.mhp; e.pst = e.def.posture; e.x = e.hx; e.z = e.hz; e.state = 'idle'; e.t = 0; e.contributors.clear(); } }
  if (sp && e.state !== 'charge') { e.x += Math.sin(e.yaw) * sp * dt; e.z += Math.cos(e.yaw) * sp * dt; }
  e.x += e.kx * dt; e.z += e.kz * dt; e.kx *= Math.exp(-dt * 6); e.kz *= Math.exp(-dt * 6);
  for (const c of CIR) { const ox = e.x - c[0], oz = e.z - c[1], rr = c[2] + e.r, d2 = ox * ox + oz * oz; if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2); e.x = c[0] + ox / d * rr; e.z = c[1] + oz / d * rr; } }
  for (const b of BOX) { const cx = clamp(e.x, b[0], b[2]), cz = clamp(e.z, b[1], b[3]), ox = e.x - cx, oz = e.z - cz, d2 = ox * ox + oz * oz; if (d2 < e.r * e.r && d2 > 1e-6) { const d = Math.sqrt(d2); e.x = cx + ox / d * e.r; e.z = cz + oz / d * e.r; } } if(RPG.CITY.safe(e.x,e.z)||!RPG.CITY.clearSegment(prevX,prevZ,e.x,e.z,e.r)){e.x=prevX;e.z=prevZ;e.state='return';e.kx=e.kz=0;} }

function stepWorld(w, dt) { const t = now();
  for (const p of w.players.values()) { if(!p.dead&&safe(p.x,p.z))p.hp=Math.min(RPG.stats(p.rpg).maxHp,p.hp+6*dt); if (t > p.stT && !p.guard && !p.dead) p.stm = Math.min(100, p.stm + 25 * dt);
    if (p.atk) { const d = p.atk.d; if (t >= p.atk.t0 + d.w && t < p.atk.t0 + d.w + d.a) hitE(w, p, d); else if (t >= p.atk.t0 + d.w + d.a + d.r) p.atk = null; } }
  for (const e of w.ens) ai(w, e, dt, t); }
function snapshot(w) { const ps = [...w.players.values()].map(p => [p.id, r2(p.x), r2(p.y), r2(p.z), r2(p.yaw), p.dead?'dead':p.anim, p.sp, p.hp, p.rpg.level, p.rpg.equipment.weapon,p.rpg.equipment.armor,p.rpg.appearance]);
  const es = w.ens.map(e => [r2(e.x), r2(e.z), r2(e.yaw), e.state, e.hp, e.mhp,e.type]);
  for (const p of w.players.values()) send(p.ws, { t: 's', p: ps, e: es, me: [p.hp, Math.round(p.stm),RPG.stats(p.rpg).maxHp] }); }

/* ---- entrada de jogadores ---- */
const NAME = /^[\p{L}\p{N}_ -]{2,16}$/u, WCODE = /^[A-Za-z0-9_-]{1,24}$/;
const err = (c, msg) => { send(c.ws, { t: 'err', msg }); };
function join(c, m) { if(m.version&&m.version!==RPG.VERSION)return err(c,'Versão incompatível. Use Aetherion '+RPG.VERSION+'.'); const name = String(m.name || '').trim(), code = String(m.world || 'publico').trim() || 'publico', pass = String(m.pass || '');
  if (!NAME.test(name)) return err(c, 'Nome inválido (2 a 16 letras, números, espaço, _ ou -).');
  if (!WCODE.test(code)) return err(c, 'Código de mundo inválido (letras, números, _ ou -).');
  if (pass.length < 4 || pass.length > 64) return err(c, 'A senha deve ter de 4 a 64 caracteres.');
  const key = code + '/' + name.toLowerCase(); let rec = DB[key];
  if (rec) { const h = crypto.scryptSync(pass, Buffer.from(rec.salt, 'hex'), 32); if (!crypto.timingSafeEqual(h, Buffer.from(rec.hash, 'hex'))) return err(c, 'Senha incorreta para este personagem.'); }
  else { const salt = crypto.randomBytes(16); rec = DB[key] = { salt: salt.toString('hex'), hash: crypto.scryptSync(pass, salt, 32).toString('hex'), x: 0, z: 0 }; dirty = true; }
  const w = getWorld(code); if (w.players.size >= MAXP) return err(c, 'Mundo cheio (20 jogadores).');
  for (const q of w.players.values()) if (q.name.toLowerCase() === name.toLowerCase()) return err(c, 'Este personagem já está conectado.');
  rec.rpg=RPG.profile(rec.rpg); if(!Number.isFinite(rec.x)||!Number.isFinite(rec.z)||RPG.CITY.blocked(rec.x,rec.z)||Math.hypot(rec.x,rec.z)>RPG.WORLD_RADIUS){rec.x=0;rec.z=0;} dirty=true;
  let hv = 0; for (const ch of name) hv = (hv * 31 + ch.codePointAt(0)) % 360;
  const p = { id: ++nextId, ws: c.ws, w, key, name, hue: hv / 360, x: rec.x, y: 0, z: rec.z, yaw: 0, anim: 'idle', sp: 0, rpg:rec.rpg,hp:Number.isFinite(rec.hp)?clamp(rec.hp,1,RPG.stats(rec.rpg).maxHp):RPG.stats(rec.rpg).maxHp, stm: 100, stT: 0, inv: 0, guard: false, gAt: 0, atk: null, dead: false, lastMv: now(), lastAtk: 0, lastChat: 0, lastPotion:-10 };
  c.p = p; w.players.set(p.id, p);
  send(c.ws, { t: 'welcome', id: p.id, x: p.x, z: p.z, players: [...w.players.values()].filter(q => q !== p).map(pub), profile:p.rpg, hp:p.hp, version:RPG.VERSION });
  bc(w, { t: 'join', p: pub(p) }, p); }
function leave(c) { const p = c.p; if (!p) return; c.p = null; persist(p);
  p.w.players.delete(p.id); bc(p.w, { t: 'leave', id: p.id }); save(); }
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
function handle(p, m) { const t = now(), w = p.w;
  switch (m.t) {
    case 'mv': { if (!num(m.x, -RPG.WORLD_RADIUS-5, RPG.WORLD_RADIUS+5) || !num(m.z, -RPG.WORLD_RADIUS-5, RPG.WORLD_RADIUS+5) || !num(m.y, -10, 100) || !num(m.yaw, -10, 10) || !num(m.sp, 0, 30)) return;
      const dt = Math.max(t - p.lastMv, .05); p.lastMv = t;
      if (p.dead) return;
      if (Math.hypot(m.x - p.x, m.z - p.z) > 13 * dt + 1.5 || Math.hypot(m.x, m.z) > RPG.WORLD_RADIUS+5 || !RPG.CITY.clearSegment(p.x,p.z,m.x,m.z)) { send(p.ws, { t: 'tp', x: r2(p.x), z: r2(p.z) }); return; }
      p.x = m.x; p.y = m.y; p.z = m.z; p.yaw = m.yaw; p.sp = m.sp; p.anim = ANIMS.has(m.a) ? m.a : 'idle'; break; }
    case 'atk': { const d = Object.prototype.hasOwnProperty.call(AT, m.k) ? AT[m.k] : null; if (!d || p.dead || !num(m.yaw, -10, 10)) return;
      if (p.atk && t < p.atk.t0 + p.atk.d.w + p.atk.d.a) return; if (t - p.lastAtk < .1) return; if (p.stm < d.c) return;
      p.lastAtk = t; p.stm = Math.max(0, p.stm - d.c); p.stT = t + .9; p.guard = false; p.yaw = m.yaw; p.atk = { d, t0: t, hit: new Set(),yaw:m.yaw }; break; }
    case 'guard': if (p.dead) return; if (m.on && !p.guard) p.gAt = t; p.guard = !!m.on; break;
    case 'dodge': if (p.dead || p.stm < 18 || t < p.inv - .1) return; p.stm -= 18; p.stT = t + .9; p.inv = t + .24; p.guard = false; break;
    case 'chat': { const text = String(m.text || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 200); if (!text || t - p.lastChat < .6) return; p.lastChat = t; bc(w, { t: 'chat', from: p.name, text }); break; }
    case 'npc': {
      if(p.dead||!RPG.npcNear(m.npc,p.x,p.z)){send(p.ws,{t:'notice',message:'Aproxime-se do NPC para interagir.'});break;}
      const before=RPG.stats(p.rpg).maxHp;
      const result=m.npc==='captain'?RPG.questAction(p.rpg,m.id,m.action):RPG.trade(p.rpg,m.npc,m.id,m.action);
      if(result.ok){if(result.reward?.levels)p.hp=Math.min(RPG.stats(p.rpg).maxHp,p.hp+RPG.stats(p.rpg).maxHp-before);persist(p);syncProfile(p,result.reward);save();}
      send(p.ws,{t:'notice',message:result.message});break;
    }
    case 'appearance': if(!p.dead&&t-(p.lastAppearance||-10)>.25){p.lastAppearance=t;p.rpg.appearance=RPG.appearance(m.appearance);persist(p);syncProfile(p);save();send(p.ws,{t:'notice',message:'Aparência atualizada.'});}break;
    case 'equip': if(!p.dead&&RPG.equip(p.rpg,m.id)){persist(p);syncProfile(p);save();} break;
    case 'potion': { if(p.dead||t-p.lastPotion<8)return; const hp=RPG.consume(p.rpg,'potion',p.hp); if(hp===null)return; p.lastPotion=t;p.hp=hp;persist(p);syncProfile(p);save();break; }
    case 'rez': if (!p.dead) return; p.dead = false; p.hp = RPG.stats(p.rpg).maxHp; p.stm = 100; p.x = 0; p.z = 0; p.inv = t + 1; p.anim = 'idle'; bc(w, { t: 'rez', id: p.id, x: 0, z: 0 }); persist(p);save();break; } }

const ASSETS={
  '/': ['index.html','public/index.html','text/html; charset=utf-8'],
  '/index.html':['index.html','public/index.html','text/html; charset=utf-8'],
  '/city.js':['city.js','public/city.js','application/javascript; charset=utf-8'],
  '/rpg.js':['rpg.js','public/rpg.js','application/javascript; charset=utf-8'],
  '/gltf-loader.js':['gltf-loader.js','node_modules/three/examples/js/loaders/GLTFLoader.js','application/javascript; charset=utf-8'],
  ...Object.fromEntries(['aetheria-city','forest-elf','ghoul','wendigo','orc-weapons'].map(n=>['/'+n+'.glb',[n+'.glb','public/assets/'+n+'.glb','model/gltf-binary']])),
  '/three.min.js':['three.min.js','node_modules/three/build/three.min.js','application/javascript; charset=utf-8']
};
const srv=http.createServer((req,res)=>{
 const u=req.url.split('?')[0];
 if(u==='/shutdown'&&req.method==='POST'){
  const token=process.env.AETHERION_EXIT_TOKEN, supplied=req.headers['x-aetherion-exit'],loopback=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  if(!token||!loopback||typeof supplied!=='string'||Buffer.byteLength(supplied)!==Buffer.byteLength(token)||!crypto.timingSafeEqual(Buffer.from(supplied),Buffer.from(token))){res.writeHead(403);return res.end('Proibido');}
  res.writeHead(200,{'Content-Type':'text/plain','Cache-Control':'no-store'});res.end('ok');setTimeout(stopServer,180);return;
 }
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}
 if(u==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});return res.end('ok')}
 if(u==='/version'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-cache'});return res.end(JSON.stringify({name:'Aetherion Online',version:RPG.VERSION}))}
 if(!Object.prototype.hasOwnProperty.call(ASSETS,u)){res.writeHead(404);return res.end()}
 const [asset,file,type]=ASSETS[u],done=(err,bin)=>{if(err){res.writeHead(asset.endsWith('.glb')?404:500);return res.end('erro')}res.writeHead(200,{'Content-Type':type,'Cache-Control':asset==='three.min.js'?'public, max-age=3600':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:bin)};
 if(sea?.isSea()){try{done(null,Buffer.from(sea.getAsset(asset)))}catch(err){done(err)}}else fs.readFile(path.join(__dirname,file),done);
});
const wss = new WebSocketServer({ server: srv, maxPayload: 2048 });
wss.on('connection', ws => { const c = { ws, p: null, tok: 40, last: Date.now() };
  ws.on('message', buf => { const n = Date.now(); c.tok = Math.min(60, c.tok + (n - c.last) / 1000 * 40); c.last = n; if (--c.tok < 0) return;
    let m; try { m = JSON.parse(buf); } catch (e) { return; } if (!m || typeof m.t !== 'string') return;
    if (!c.p) { if (m.t === 'join') join(c, m); return; } handle(c.p, m); });
  ws.on('close', () => leave(c)); ws.on('error', () => {}); });
let tick = 0;
setInterval(() => { tick++; for (const w of worlds.values()) { if (!w.players.size) continue; stepWorld(w, 1 / 30); if (tick % 2 === 0) snapshot(w); } }, 1000 / 30);
setInterval(() => { for (const w of worlds.values()) for (const p of w.players.values()) { persist(p); } save(); }, 20000);
function startServer(port=PORT,host='0.0.0.0'){
 return new Promise((resolve,reject)=>{srv.once('error',reject);srv.listen(port,host,()=>{srv.removeListener('error',reject);console.log('Aetherion Online em http://localhost:'+srv.address().port);resolve(srv.address().port)});});
}
let shuttingDown=false;function stopServer(){if(shuttingDown)return;shuttingDown=true;for(const w of worlds.values()){for(const p of w.players.values())persist(p);bc(w,{t:'shutdown'});}save();setTimeout(()=>process.exit(),250);}
if(require.main===module){startServer().catch(e=>{console.error(e.message);process.exit(1)});process.on('SIGINT',stopServer);process.on('SIGTERM',stopServer);}
module.exports = { CIR, BOX, H, srv, startServer, stopServer };
