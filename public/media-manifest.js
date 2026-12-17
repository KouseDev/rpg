'use strict';
// Shared explicit whitelist. Only compact, prepared assets are served.
const MEDIA_FILES=[
 ...Array.from({length:30},(_,i)=>'creature-'+(i+1)+'.webp'),
 ...['beach','grave','ranch','throne'].map(n=>'bg-'+n+'.webp'),
 ...['idle','walk_forward','run','battlecry','attack_01','hit','death'].map(n=>'ice-'+n+'.webp'),
 ...['dinosaur_growl','dinosaur_growl2','dinosaur_growl2a','dinosaur_growl2b',
 ...Array.from({length:11},(_,i)=>'dinosaur_shriek'+(i+1)), 'dragon_firebreath',
 ...Array.from({length:3},(_,i)=>'dragon_firebreath'+(i+2)), 'leviathan_growl1','leviathan_growl2','monster_frothygrowl','monster_groan1a',
 ...Array.from({length:4},(_,i)=>'monster_groan'+(i+1)), ...Array.from({length:29},(_,i)=>'monster_growl'+(i+1)), 'monster_growl18a',
 ...Array.from({length:8},(_,i)=>'monster_grunt'+(i+1)), 'monster_hiss1','monster_hiss2',
 ...Array.from({length:4},(_,i)=>'monster_longgrowl'+(i+1)), 'monster_longgrowl3a','monster_longgrowl3b',
 ...Array.from({length:22},(_,i)=>'monster_roar'+(i+1)), ...Array.from({length:4},(_,i)=>'monster_rumble'+(i+1)),
 'monster_shortroar1','monster_softgrowl1','monster_softgrowl2','monster_thud',
 ...Array.from({length:4},(_,i)=>'scifi_monster'+(i+1))].map(n=>'sfx-'+n+'.mp3'),
  "ruin-stone.webp", "ruin-normal.webp"
];
if(typeof module==='object')module.exports=MEDIA_FILES;
else window.AETHERION_MEDIA=MEDIA_FILES;
