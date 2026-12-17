'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AetherionCloud=factory();})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 const DEFAULT='https://aetherion-online-a3vf.onrender.com',WORLD=/^[-_A-Za-z0-9]{1,24}$/;
 const renderHost=h=>h.endsWith('.onrender.com');
 function target(raw,origin,room){
  const s=String(raw||'').trim();const current=new URL(origin);const u=s?new URL(s.includes('://')?s:(/\.onrender\.com(?:[/?]|$)/i.test(s)?'https://':'http://')+s):current;
  if(renderHost(u.hostname)&&['http:','ws:'].includes(u.protocol))u.protocol=u.protocol==='ws:'?'wss:':'https:';
  if(!['http:','https:','ws:','wss:'].includes(u.protocol)||u.username||u.password||u.hash||u.pathname!=='/'||[...u.searchParams.keys()].some(k=>k!=='world'))throw Error('Endereço inválido');
  if(current.protocol==='https:'&&['http:','ws:'].includes(u.protocol))throw Error('Use HTTPS');
  const world=u.searchParams.has('world')?u.searchParams.get('world'):room;
  const secure=['https:','wss:'].includes(u.protocol);return {url:(secure?'wss://':'ws://')+u.host,world,secure,origin:(secure?'https://':'http://')+u.host};
 }
 function initialAddress(search,origin,saved=''){
  const q=new URLSearchParams(search);let h;try{h=new URL(origin).hostname;}catch{return saved;}const loopback=['127.0.0.1','localhost','[::1]'].includes(h);
  if(q.has('world')||renderHost(h))return '';
  if(loopback&&q.get('local')==='1')return '';
  if(loopback&&q.get('cloud')==='1')return DEFAULT;
  return saved;
 }
 function invite(raw,origin,base,room){
  try{const t=raw?target(raw,origin,room):base?target(base,origin,room):null;if(t?.secure&&WORLD.test(t.world))return t.origin+'/?world='+encodeURIComponent(t.world);}catch{}return '';
 }
 return {DEFAULT,WORLD,target,initialAddress,invite};
});
