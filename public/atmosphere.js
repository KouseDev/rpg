/* Presentation only: shared wall-clock cycle, never a combat modifier. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AetherionAtmosphere=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const PERIOD=30*60*1000,TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 // Existing biome hues are retained. Night never makes a realm unplayably dark.
 const THEMES=Object.freeze({
  1:{fog:0xd1e0f2,nightFog:0x54677d,warmFog:0xe7b28d,hemi:0xc8dfff,ground:0x697659,sun:0xffefcf,cloud:0xf5f7fb,nightCloud:0x8391ad,daySun:1.17,dayHemi:.92,nightBias:0},
  2:{fog:0xb5cddc,nightFog:0x767fa9,warmFog:0xb5abbf,hemi:0xc7d9fc,ground:0x6e6f89,sun:0xdde6ff,cloud:0xd2d9f7,nightCloud:0x8493c0,daySun:.89,dayHemi:1.04,nightBias:.42},
  3:{fog:0xe9d4b3,nightFog:0x716886,warmFog:0xf5b67c,hemi:0xffe8ca,ground:0x847055,sun:0xffd29b,cloud:0xffe1ab,nightCloud:0x9b8ca1,daySun:1.21,dayHemi:.95,nightBias:0},
  4:{fog:0x9d7580,nightFog:0x715d85,warmFog:0xc28b79,hemi:0xcfc0ff,ground:0x864a4b,sun:0xfeb27c,cloud:0x98738b,nightCloud:0x6b526b,daySun:.75,dayHemi:.99,nightBias:.50},
  5:{fog:0xa9c8ad,nightFog:0x415e53,warmFog:0xc6b982,hemi:0xcce8c7,ground:0x405c3d,sun:0xf2eab3,cloud:0xdce8cd,nightCloud:0x637c73,daySun:1.03,dayHemi:.99,nightBias:.16},
  6:{fog:0x8798ae,nightFog:0x48536b,warmFog:0xaca1ad,hemi:0xc8d7ed,ground:0x556071,sun:0xe3d9c7,cloud:0xc9d0dc,nightCloud:0x65748c,daySun:.86,dayHemi:1.07,nightBias:.50},
  7:{fog:0x96b7d3,nightFog:0x546a99,warmFog:0xc4b6d8,hemi:0xd5eeff,ground:0x617d9e,sun:0xe8edff,cloud:0xe2f0fa,nightCloud:0x8296bc,daySun:1.16,dayHemi:1.08,nightBias:.10}
 });
 function sample(epoch,floor=1){
  const theme=THEMES[floor]||THEMES[1],ms=Number.isFinite(epoch)?epoch:0;
  const phase=((ms%PERIOD)+PERIOD)%PERIOD/PERIOD,hour=phase*24,elevation=Math.sin((phase-.25)*TAU),day=smooth(-.15,.28,elevation);
  const night=theme.nightBias+(1-theme.nightBias)*(1-day),twilight=Math.exp(-Math.abs(elevation)*4.2)*(1-theme.nightBias*.55);
  // Smooth continuous solar and lunar key direction; no discontinuity at midnight.
  const az=phase*TAU,dir=[-.78*Math.sin(az),.55+.28*day,.48*Math.cos(az)+.38],length=Math.hypot(...dir);
  const h=Math.floor(hour),minute=Math.floor((hour-h)*60),clock=String(h).padStart(2,'0')+':'+String(minute).padStart(2,'0');
  const label=h>=5&&h<8?'Amanhecer':h>=8&&h<17?'Dia':h>=17&&h<20?'Entardecer':'Noite';
  return {theme,night,twilight,dir:dir.map(n=>n/length),sun:theme.daySun*(1-night*.63),hemi:theme.dayHemi*(1-night*.18),clock,label};
 }
 return {PERIOD,THEMES,sample};
});
