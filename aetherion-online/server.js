'use strict';
/* Aetherion Online — servidor da Fase 3.
   Autoritativo: vida, stamina, dano, postura, IA dos inimigos, parry/bloqueio/esquiva.
   Posição dos jogadores: enviada pelo cliente e VALIDADA (limite de velocidade e de mapa). */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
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
  h *= .2 + .8 * sstep(2.5, 10, pathDist(x, z)); return h + sstep(105, 150, r) * (30 + fbm(x * .03, z * .03) * 34); }
const HX = 18, HZ = 20, FL = [[0, 0, 6, 14], [HX, HZ, 8, 16]].map(f => [...f, H0(f[0], f[1])]);
function H(x, z) { let h = H0(x, z); for (const f of FL) h = lerp(f[4], h, sstep(f[2], f[3], Math.hypot(x - f[0], z - f[1]))); return h; }
const CIR = [], BOX = [], nearHouse = (x, z, r) => Math.hypot(x - HX, z - HZ) < r;
{ const R = rng(20260101); for (let i = 0; i < 324; i++) R(); // consome o RNG usado pelas nuvens no cliente
  const trees = [];
  for (let t = 0; t < 5000 && trees.length < 330; t++) { const x = (R() - .5) * 270, z = (R() - .5) * 270, r = Math.hypot(x, z);
    if (r > 135 || r < 8 || pathDist(x, z) < 5 || nearHouse(x, z, 11)) continue;
    if (fbm(x * .022 + 11, z * .022 - 4) < .46 && R() > .08) continue;
    if (Math.hypot(H(x + 1.5, z) - H(x - 1.5, z), H(x, z + 1.5) - H(x, z - 1.5)) > 1.6) continue;
    if (trees.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 6)) continue;
    trees.push([x, z, .8 + R() * .9, R() * 6.28, R()]); }
  trees.forEach(t => CIR.push([t[0], t[1], .38 * t[2] + .1, 99]));
  const rocks = [];
  for (let t = 0; t < 70; t++) { const cx = (R() - .5) * 250, cz = (R() - .5) * 250; if (Math.hypot(cx, cz) < 9 || nearHouse(cx, cz, 12)) continue;
    for (let j = 0, n = 1 + (R() * 3 | 0); j < n; j++) { const x = cx + (R() - .5) * 5, z = cz + (R() - .5) * 5; if (pathDist(x, z) < 2.4) continue; rocks.push([x, z, .6 + R() * 1.5, R() * 6.28, R()]); } }
  rocks.forEach(r => CIR.push([r[0], r[1], r[2] * .95, r[2] * .8]));
  for (const [x, z] of [[HX + 3.6, HZ + 3.2], [HX + 4.5, HZ + 2.7], [HX - 3.8, HZ + 3.4]]) CIR.push([x, z, .5, 1]);
  BOX.push([HX - 3.25, HZ - 2.75, HX + 3.25, HZ + 2.75, 6]); }
function wallBetween(ax, az, bx, bz) { for (let i = 1; i < 6; i++) { const x = lerp(ax, bx, i / 6), z = lerp(az, bz, i / 6);
  for (const c of CIR) if (c[3] >= 50 && (x - c[0]) ** 2 + (z - c[1]) ** 2 < c[2] * c[2]) return true;
  for (const b of BOX) if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) return true; } return false; }

/* ---- dados de combate (iguais ao cliente) ---- */
const AT = { l0: { w: .16, a: .14, r: .24, d: 12, rg: 2.1, c: 10, p: 10 }, l1: { w: .14, a: .14, r: .24, d: 14, rg: 2.2, c: 10, p: 10 },
  l2: { w: .2, a: .16, r: .38, d: 22, rg: 2.3, c: 14, p: 18 }, hv: { w: .45, a: .16, r: .5, d: 34, rg: 2.5, c: 25, p: 35, hv: true } };
const PARRY = .25; // janela de parry (0,18 s do cliente + tolerância de latência)
const ANIMS = new Set(['idle', 'walk', 'run', 'jump', 'fall', 'land', 'attack', 'guard', 'dodge', 'hit', 'dead']);

/* ---- persistência (arquivo JSON, escrita atômica; senhas com scrypt + salt) ---- */
let DB = {}, dirty = false;
try { DB = JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch (e) { DB = {}; }
function save() { if (!dirty) return; dirty = false; fs.mkdirSync(path.dirname(DATA), { recursive: true }); const tmp = DATA + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(DB)); fs.renameSync(tmp, DATA); }

/* ---- mundos ---- */
const HOMES = [[-10, 12], [-24, -8]], worlds = new Map(); let nextId = 0;
const mkE = (x, z) => ({ x, z, hx: x, hz: z, hp: 60, mhp: 60, pst: 40, state: 'idle', t: 0, yaw: Math.PI, r: .6, kx: 0, kz: 0, dx: 0, dz: 1, hs: new Set() });
function getWorld(code) { let w = worlds.get(code); if (!w) { w = { code, players: new Map(), ens: HOMES.map(h => mkE(h[0], h[1])) }; worlds.set(code, w); } return w; }
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
const bc = (w, m, except) => { const s = JSON.stringify(m); for (const p of w.players.values()) if (p !== except && p.ws.readyState === 1) p.ws.send(s); };
const pub = p => ({ id: p.id, name: p.name, hue: p.hue });

function hurt(w, p, dmg, ex, ez) { const t = now(); if (p.dead || t < p.inv) return 'miss';
  const dx = ex - p.x, dz = ez - p.z, l = Math.hypot(dx, dz) || 1; let r = 'hit';
  if (p.guard && (dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)) / l > .34) {
    if (t - p.gAt < PARRY) { r = 'parry'; dmg = 0; p.stm = Math.min(100, p.stm + 20); }
    else { const c = dmg * 1.2; if (p.stm >= c) { p.stm -= c; p.stT = t + .9; dmg = Math.round(dmg * .1); r = 'block'; } else { p.stm = 0; r = 'gbreak'; } } }
  p.hp = Math.max(0, p.hp - dmg); if (r === 'hit' || r === 'gbreak') p.inv = t + .4;
  bc(w, { t: 'hurt', id: p.id, r, dmg, x: ex, z: ez });
  if (p.hp <= 0) { p.dead = true; p.guard = false; p.atk = null; bc(w, { t: 'died', id: p.id }); }
  return r; }

function hitE(w, p, d) { const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  w.ens.forEach((e, i) => { if (e.state === 'dead' || p.atk.hit.has(i)) return;
    const dx = e.x - p.x, dz = e.z - p.z, dist = Math.hypot(dx, dz) || .01;
    if (dist > d.rg + e.r + .3 || (dx * fx + dz * fz) / dist < .3 || wallBetween(p.x, p.z, e.x, e.z)) return;
    p.atk.hit.add(i); const crit = Math.random() < .12, dmg = Math.round(d.d * (crit ? 1.8 : 1) * (.9 + Math.random() * .2)), kb = d.hv ? 6 : 3;
    e.hp -= dmg; e.pst -= d.p; e.kx = dx / dist * kb; e.kz = dz / dist * kb; let k = 'dmg';
    if (e.hp <= 0) { e.hp = 0; e.state = 'dead'; e.t = 0; k = 'dead'; }
    else if (e.pst <= 0) { e.pst = 40; e.state = 'stun'; e.t = 0; k = 'stun'; }
    else if (e.state !== 'charge' && e.state !== 'windup') { e.state = 'hurt'; e.t = 0; }
    bc(w, { t: 'hit', by: p.id, e: i, dmg, crit, k, x: r2(e.x), z: r2(e.z) }); }); }

function ai(w, e, dt, t) { let tp = null, dist = 1e9;
  for (const p of w.players.values()) { if (p.dead) continue; const d = Math.hypot(p.x - e.x, p.z - e.z); if (d < dist) { dist = d; tp = p; } }
  const home = Math.hypot(e.x - e.hx, e.z - e.hz) || .01; let sp = 0; e.t += dt;
  const tx = tp ? (tp.x - e.x) / dist : 0, tz = tp ? (tp.z - e.z) / dist : 1, face = (a, b, r = 8) => { e.yaw += wrapA(Math.atan2(a, b) - e.yaw) * (1 - Math.exp(-dt * r)); };
  switch (e.state) {
    case 'idle': if (tp && dist < 14) { e.state = 'chase'; e.t = 0; } break;
    case 'chase': if (!tp || dist > 32 || home > 38) { e.state = 'return'; break; } face(tx, tz); sp = 5; if (dist < 7.5 && e.t > .4) { e.state = 'windup'; e.t = 0; } break;
    case 'windup': if (tp) face(tx, tz, 12); if (e.t > .75) { e.state = 'charge'; e.t = 0; e.dx = Math.sin(e.yaw); e.dz = Math.cos(e.yaw); e.hs = new Set(); } break;
    case 'charge': sp = 11; e.x += e.dx * sp * dt; e.z += e.dz * sp * dt;
      for (const p of w.players.values()) { if (p.dead || e.hs.has(p.id) || e.state !== 'charge') continue;
        if (Math.hypot(p.x - e.x, p.z - e.z) < e.r + .6) { e.hs.add(p.id); const r = hurt(w, p, 22, e.x, e.z);
          if (r === 'parry') { e.state = 'stun'; e.t = 0; e.pst = 40; } else if (r === 'block') { e.state = 'recover'; e.t = 0; } } }
      if (e.t > .65 && e.state === 'charge') { e.state = 'recover'; e.t = 0; } break;
    case 'recover': if (e.t > 1.1) { e.state = 'chase'; e.t = 0; } break;
    case 'hurt': if (e.t > .25) { e.state = 'chase'; e.t = 0; } break;
    case 'stun': if (e.t > 1.5) { e.state = 'chase'; e.t = 0; } break;
    case 'return': face(e.hx - e.x, e.hz - e.z); sp = 5; e.hp = Math.min(e.mhp, e.hp + dt * 20); if (home < 1) e.state = 'idle'; break;
    case 'dead': if (e.t > 25) { e.hp = e.mhp; e.pst = 40; e.x = e.hx; e.z = e.hz; e.state = 'idle'; e.t = 0; } }
  if (sp && e.state !== 'charge') { e.x += Math.sin(e.yaw) * sp * dt; e.z += Math.cos(e.yaw) * sp * dt; }
  e.x += e.kx * dt; e.z += e.kz * dt; e.kx *= Math.exp(-dt * 6); e.kz *= Math.exp(-dt * 6);
  for (const c of CIR) { const ox = e.x - c[0], oz = e.z - c[1], rr = c[2] + e.r, d2 = ox * ox + oz * oz; if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2); e.x = c[0] + ox / d * rr; e.z = c[1] + oz / d * rr; } }
  for (const b of BOX) { const cx = clamp(e.x, b[0], b[2]), cz = clamp(e.z, b[1], b[3]), ox = e.x - cx, oz = e.z - cz, d2 = ox * ox + oz * oz; if (d2 < e.r * e.r && d2 > 1e-6) { const d = Math.sqrt(d2); e.x = cx + ox / d * e.r; e.z = cz + oz / d * e.r; } } }

function stepWorld(w, dt) { const t = now();
  for (const p of w.players.values()) { if (t > p.stT && !p.guard && !p.dead) p.stm = Math.min(100, p.stm + 25 * dt);
    if (p.atk) { const d = p.atk.d; if (t >= p.atk.t0 + d.w && t < p.atk.t0 + d.w + d.a) hitE(w, p, d); else if (t >= p.atk.t0 + d.w + d.a + d.r) p.atk = null; } }
  for (const e of w.ens) ai(w, e, dt, t); }
function snapshot(w) { const ps = [...w.players.values()].map(p => [p.id, r2(p.x), r2(p.y), r2(p.z), r2(p.yaw), p.anim, p.sp, p.hp]);
  const es = w.ens.map(e => [r2(e.x), r2(e.z), r2(e.yaw), e.state, e.hp, e.mhp]);
  for (const p of w.players.values()) send(p.ws, { t: 's', p: ps, e: es, me: [p.hp, Math.round(p.stm)] }); }

/* ---- entrada de jogadores ---- */
const NAME = /^[\p{L}\p{N}_ -]{2,16}$/u, WCODE = /^[A-Za-z0-9_-]{1,24}$/;
const err = (c, msg) => { send(c.ws, { t: 'err', msg }); };
function join(c, m) { const name = String(m.name || '').trim(), code = String(m.world || 'publico').trim() || 'publico', pass = String(m.pass || '');
  if (!NAME.test(name)) return err(c, 'Nome inválido (2 a 16 letras, números, espaço, _ ou -).');
  if (!WCODE.test(code)) return err(c, 'Código de mundo inválido (letras, números, _ ou -).');
  if (pass.length < 4 || pass.length > 64) return err(c, 'A senha deve ter de 4 a 64 caracteres.');
  const key = code + '/' + name.toLowerCase(); let rec = DB[key];
  if (rec) { const h = crypto.scryptSync(pass, Buffer.from(rec.salt, 'hex'), 32); if (!crypto.timingSafeEqual(h, Buffer.from(rec.hash, 'hex'))) return err(c, 'Senha incorreta para este personagem.'); }
  else { const salt = crypto.randomBytes(16); rec = DB[key] = { salt: salt.toString('hex'), hash: crypto.scryptSync(pass, salt, 32).toString('hex'), x: 0, z: 0 }; dirty = true; }
  const w = getWorld(code); if (w.players.size >= MAXP) return err(c, 'Mundo cheio (20 jogadores).');
  for (const q of w.players.values()) if (q.name.toLowerCase() === name.toLowerCase()) return err(c, 'Este personagem já está conectado.');
  let hv = 0; for (const ch of name) hv = (hv * 31 + ch.codePointAt(0)) % 360;
  const p = { id: ++nextId, ws: c.ws, w, key, name, hue: hv / 360, x: rec.x, y: 0, z: rec.z, yaw: 0, anim: 'idle', sp: 0, hp: 100, stm: 100, stT: 0, inv: 0, guard: false, gAt: 0, atk: null, dead: false, lastMv: now(), lastAtk: 0, lastChat: 0 };
  c.p = p; w.players.set(p.id, p);
  send(c.ws, { t: 'welcome', id: p.id, x: p.x, z: p.z, players: [...w.players.values()].filter(q => q !== p).map(pub) });
  bc(w, { t: 'join', p: pub(p) }, p); }
function leave(c) { const p = c.p; if (!p) return; c.p = null; const r = DB[p.key]; if (r && !p.dead) { r.x = p.x; r.z = p.z; dirty = true; }
  p.w.players.delete(p.id); bc(p.w, { t: 'leave', id: p.id }); save(); }
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
function handle(p, m) { const t = now(), w = p.w;
  switch (m.t) {
    case 'mv': { if (!num(m.x, -200, 200) || !num(m.z, -200, 200) || !num(m.y, -10, 100) || !num(m.yaw, -10, 10) || !num(m.sp, 0, 30)) return;
      const dt = Math.max(t - p.lastMv, .05); p.lastMv = t;
      if (p.dead) return;
      if (Math.hypot(m.x - p.x, m.z - p.z) > 13 * dt + 1.5 || Math.hypot(m.x, m.z) > 145) { send(p.ws, { t: 'tp', x: r2(p.x), z: r2(p.z) }); return; }
      p.x = m.x; p.y = m.y; p.z = m.z; p.yaw = m.yaw; p.sp = m.sp; p.anim = ANIMS.has(m.a) ? m.a : 'idle'; break; }
    case 'atk': { const d = Object.prototype.hasOwnProperty.call(AT, m.k) ? AT[m.k] : null; if (!d || p.dead || !num(m.yaw, -10, 10)) return;
      if (p.atk && t < p.atk.t0 + p.atk.d.w + p.atk.d.a) return; if (t - p.lastAtk < .1) return; if (p.stm < d.c * .5) return;
      p.lastAtk = t; p.stm = Math.max(0, p.stm - d.c); p.stT = t + .9; p.guard = false; p.yaw = m.yaw; p.atk = { d, t0: t, hit: new Set() }; break; }
    case 'guard': if (p.dead) return; if (m.on && !p.guard) p.gAt = t; p.guard = !!m.on; break;
    case 'dodge': if (p.dead || p.stm < 18 || t < p.inv - .1) return; p.stm -= 18; p.stT = t + .9; p.inv = t + .24; p.guard = false; break;
    case 'chat': { const text = String(m.text || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 200); if (!text || t - p.lastChat < .6) return; p.lastChat = t; bc(w, { t: 'chat', from: p.name, text }); break; }
    case 'rez': if (!p.dead) return; p.dead = false; p.hp = 100; p.stm = 100; p.x = 0; p.z = 0; p.inv = t + 1; p.anim = 'idle'; bc(w, { t: 'rez', id: p.id, x: 0, z: 0 }); break; } }

const srv = http.createServer((req, res) => { const u = req.url.split('?')[0];
  if (u === '/' || u === '/index.html') fs.readFile(path.join(__dirname, 'public', 'index.html'), (e, b) => { if (e) { res.writeHead(500); return res.end('erro'); } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }); res.end(b); });
  else if (u === '/health') { res.writeHead(200); res.end('ok'); } else { res.writeHead(404); res.end(); } });
const wss = new WebSocketServer({ server: srv, maxPayload: 2048 });
wss.on('connection', ws => { const c = { ws, p: null, tok: 40, last: Date.now() };
  ws.on('message', buf => { const n = Date.now(); c.tok = Math.min(60, c.tok + (n - c.last) / 1000 * 40); c.last = n; if (--c.tok < 0) return;
    let m; try { m = JSON.parse(buf); } catch (e) { return; } if (!m || typeof m.t !== 'string') return;
    if (!c.p) { if (m.t === 'join') join(c, m); return; } handle(c.p, m); });
  ws.on('close', () => leave(c)); ws.on('error', () => {}); });
let tick = 0;
setInterval(() => { tick++; for (const w of worlds.values()) { if (!w.players.size) continue; stepWorld(w, 1 / 30); if (tick % 2 === 0) snapshot(w); } }, 1000 / 30);
setInterval(() => { for (const w of worlds.values()) for (const p of w.players.values()) { const r = DB[p.key]; if (r && !p.dead) { r.x = p.x; r.z = p.z; dirty = true; } } save(); }, 20000);
if (require.main === module) { srv.listen(PORT, '0.0.0.0', () => console.log('Aetherion Online em http://localhost:' + PORT)); process.on('SIGINT', () => { save(); process.exit(); }); process.on('SIGTERM', () => { save(); process.exit(); }); }
module.exports = { CIR, BOX, H, srv };
