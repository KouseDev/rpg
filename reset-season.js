'use strict';
const RPG=require('./public/rpg');
const MARK='#season/0.11.0-seven-realms-reset';
function resetSeason(payload){
 if(Object.hasOwn(payload,MARK))return {changed:false,payload};
 const next={...payload},backup={},worlds={};let characters=0;
 for(const [key,r] of Object.entries(payload)){
  if(!r||typeof r!=='object'||Array.isArray(r))continue;
  if(/^[A-Za-z0-9_-]{1,24}\/[^/]+$/.test(key)&&typeof r.hash==='string'&&typeof r.salt==='string'){
   const {rpg,unlocked,completed,x,z,hp,mana,cooldowns,manaPotionUntil}=r;
   backup[key]={rpg,unlocked,completed,x,z,hp,mana,cooldowns,manaPotionUntil};
   next[key]={...r,rpg:RPG.profile(),unlocked:1,completed:false,x:0,z:0,hp:100,mana:RPG.maxMana(RPG.profile()),cooldowns:RPG.restoreCooldowns(),manaPotionUntil:0};characters++;
  }else if(key.startsWith('#world/')){worlds[key]=r;next[key]={...r,unlocked:1,completed:false};}
 }
 next[MARK]={at:new Date().toISOString(),characters,backup,worlds};
 return {changed:true,payload:next,characters};
}
function shouldReset(env){
 if(env.AETHERION_RESET_SEASON==='off')return false;
 if(env.AETHERION_RESET_SEASON==='0.11.0')return true;
 let host;try{host=new URL(env.SUPABASE_URL).hostname}catch{return false}
 return env.RENDER==='true'&&host==='wlowcnajdxuwzapnadzq.supabase.co';
}
module.exports={MARK,resetSeason,shouldReset};
