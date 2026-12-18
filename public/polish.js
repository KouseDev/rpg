(() => {
'use strict';
const $=id=>document.getElementById(id),path=n=>'/media/'+n,files=window.AETHERION_MEDIA||[];
const store=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},get=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}};
const audio={volume:Math.max(0,Math.min(1,Number(get('aeth-sfx','.55'))||0)),ctx:null,pool:new Set(),last:0,stepAt:0};
function soundUnlock(){if(!audio.ctx){try{audio.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch{}}audio.ctx?.resume().catch(()=>{});}
function sample(regex,vol){
 if(!audio.volume||vol<.025||audio.pool.size>=7)return;
 const choices=files.filter(n=>regex.test(n));if(!choices.length)return;
 const a=new Audio(path(choices[Math.floor(Math.random()*choices.length)]));
 a.volume=Math.min(1,vol*audio.volume*.7);audio.pool.add(a);
 const done=()=>audio.pool.delete(a);a.onended=done;a.onerror=done;a.play().catch(done);
}
function synth(kind,vol=.5){
 const c=audio.ctx;if(!audio.volume||!c||c.state!=='running')return;
 const t=c.currentTime, dur=kind==='slash'?.18:kind==='step'?.09:kind==='reward'?.5:.15,
 gain=c.createGain();gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.001,audio.volume*vol*.18),t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+dur);gain.connect(c.destination);
 if(kind==='reward'){for(const [i,f] of [523.25,659.25,783.99].entries()){const o=c.createOscillator();o.type='sine';o.frequency.value=f;o.connect(gain);o.start(t+i*.075);o.stop(t+dur)}return;}
 const count=Math.floor(c.sampleRate*dur),buf=c.createBuffer(1,count,c.sampleRate),data=buf.getChannelData(0);
 for(let i=0;i<count;i++)data[i]=(Math.random()*2-1)*(1-i/count);
 const src=c.createBufferSource(),f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=kind==='slash'?1500:kind==='step'?270:770;f.Q.value=.8;
 f.frequency.exponentialRampToValueAtTime(kind==='slash'?240:kind==='step'?110:160,t+dur);src.buffer=buf;src.connect(f);f.connect(gain);src.start();
}
const groups={
 boar:[/dinosaur_growl|monster_grunt/,/monster_grunt|monster_thud/],
 slime:[/monster_frothy|monster_hiss|scifi_monster/,/monster_grunt|scifi_monster/],
 wolf:[/monster_growl|monster_softgrowl/,/monster_grunt/],
 direwolf:[/dinosaur_shriek|monster_growl/,/monster_groan/],
 guardian:[/monster_longgrowl|monster_roar/,/monster_groan|monster_rumble/],
 warden:[/dragon_firebreath|monster_roar|leviathan/,/monster_rumble|monster_thud/],
 golem:[/monster_rumble|monster_groan/,/monster_thud|monster_grunt/],
 lumina:[/scifi_monster|monster_hiss/,/monster_grunt/],
 luminaWolf:[/monster_growl|dinosaur_shriek/,/monster_grunt|monster_groan/],
 luminaSentinel:[/leviathan|monster_rumble|monster_longgrowl/,/monster_thud|monster_rumble/]
};
function enemy(e,d){
 const prev=e.audioState;e.audioState=e.state;if(prev===undefined||prev===e.state||d>28||document.hidden)return;
 if(!['windup','dead','hurt','stun'].includes(e.state))return;
 const now=performance.now();if(now-audio.last<210)return;audio.last=now;
 const group=groups[e.type]||groups.boar;
 sample(e.state==='windup'?group[0]:group[1],Math.max(0,1-d/28)*(e.state==='hurt'?.44:.72));
}
function foot(speed,safe,ground){if(!ground||speed<1||document.hidden)return;const n=performance.now();if(n-audio.stepAt>Math.max(225,560-speed*43)){audio.stepAt=n;synth('step',safe?.38:.25)}}
const atlasNames=['Guardião solar','Serpe de jade','Sapo do pântano','Centauro lanceiro','Arqueira das estepes','Corcel lunar','Licantropo','Serpe ígnea','Bárbaro do norte','Centípede negra','Caracol titânico','Feiticeira rubra','Dragão de gelo','Cavaleiro espectral','Anjo caído','Peixe abissal','Dragão violeta','Serpe elétrica','Aranha arcana','Mímico silvestre','Sombra errante','Olho vigia','Viajante do inverno','Espírito esmeralda','Quelônio espinhoso','Cervo glacial','Urna encantada','Naja sombria','Caranguejo sentinela','Fada sombria'];
function initAtlas(RPG){
 let tab='field';const tabs=$('atlasTabs'),grid=$('atlasGrid'),panel=$('atlasPanel');
 function render(){
  grid.replaceChildren();for(const b of tabs.querySelectorAll('button'))b.classList.toggle('selected',b.dataset.tab===tab);
  $('atlasIntro').textContent=tab==='field'?'Criaturas que já habitam Aetherion. Estude os níveis e as recompensas antes da próxima caça.':'Ilustrações do arquivo de criaturas: inspirações para futuras regiões, ainda não são inimigos jogáveis.';
  panel.classList.toggle('concept',tab==='archive');
  function card(name,detail,img,bg){const c=document.createElement('article');c.className='atlasCard';const pic=document.createElement('div');pic.className='atlasPic';if(bg)pic.style.backgroundImage='linear-gradient(0deg,#09121dec,#101b2240),url("'+path('bg-'+bg+'.webp')+'")';if(img){const i=new Image();i.loading='lazy';i.src=img.startsWith('bestiary/')?'/'+img:path(img);i.alt='';i.onerror=()=>i.remove();pic.append(i)}else{const icon=document.createElement('span');icon.textContent='✦';pic.append(icon);}const body=document.createElement('div');const h=document.createElement('strong');h.textContent=name;const p=document.createElement('small');p.textContent=detail;body.append(h,p);c.append(pic,body);grid.append(c)}
  if(tab==='field')for(const [id,m] of Object.entries(RPG.MONSTERS)){const entry=window.AetherionCreatures?.CATALOG[id];const sprite=entry?'bestiary/'+entry.file+'.webp':['golem','luminaSentinel'].includes(id)?'ice-idle.webp':null;
   card(m.name,(m.boss?'CHEFE · ':'')+'Nv. '+m.level+'  •  '+m.hp+' PV  •  '+m.xp+' XP  •  '+m.gold+' ouro',sprite,id.startsWith('lumina')?'beach':m.level>=12?'grave':'ranch');}
  else atlasNames.forEach((name,i)=>card(name,'Arquivo de criaturas', 'creature-'+(i+1)+'.webp',['ranch','grave','beach','throne'][Math.floor(i/8)]));
 }
 tabs.onclick=e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;render()}};render();
}
let lastPortrait='';
function target(e){
 const type=e?.type,entry=window.AetherionCreatures?.CATALOG[type];if(entry){const img='bestiary/'+entry.file+'.webp';if(lastPortrait!==img){lastPortrait=img;$('enemyArt').src='/'+img;$('enemyArt').hidden=false;}return;}if(!type||!['golem','luminaSentinel'].includes(type)){if(lastPortrait){$('enemyArt').hidden=true;$('enemyArt').removeAttribute('src');lastPortrait='';}return;}
 const clip={windup:'battlecry',charge:'attack_01',hurt:'hit',stun:'hit',chase:'run',return:'walk_forward',dead:'death'}[e.state]||'idle';
 if(clip!==lastPortrait){lastPortrait=clip;$('enemyArt').src=path('ice-'+clip+'.webp');$('enemyArt').hidden=false;}
}
function setVolume(v){audio.volume=Number(v);store('aeth-sfx',v);for(const a of audio.pool)if(!audio.volume){a.pause();audio.pool.delete(a)}}
function init(){const v=$('sfxVolume');v.value=String(audio.volume);v.oninput=()=>setVolume(v.value);
 document.addEventListener('pointerdown',soundUnlock,{passive:true});document.addEventListener('keydown',soundUnlock,{passive:true});
 $('enemyArt').onerror=()=>{$('enemyArt').hidden=true};}
window.AetherionPolish={init,enemy,synth,foot,target,initAtlas,get,store,soundUnlock};
})();
