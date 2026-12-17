// Visual calibration only. Combat ranges, ownership and damage stay in RPG.
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('three'));
 else root.AetherionWeapons=factory(root.THREE);
})(typeof globalThis!=='undefined'?globalThis:this,function(T){
 'use strict';
 // Source anchors measured inside each leather/wood grip, in GLB mesh-local metres.
 // The Orc pack's tips point toward -X, unlike the medieval pack (+Y).
 const CALIBRATION=Object.freeze({
  OrcSwords_Sword_01:{grip:[.418,0,-.013],tip:[-.58656,0,-.15444],axis:'-x',scale:.80},
  OrcSwords_Sword_02:{grip:[.390,0,-.009],tip:[-.60743,0,-.10988],axis:'-x',scale:.80},
  OrcSwords_Sword_03:{grip:[.395,0,0],tip:[-.60572,0,-.006],axis:'-x',scale:.84},
  Weapon_Knight_Longsword:{grip:[0,0,0],tip:[0,.97,0],axis:'+y',scale:.94},
  // A one-hand animation uses the upper part of the main grip, below its crossguard.
  Weapon_Greatsword_Claymore:{grip:[0,.075,0],tip:[0,1.225,0],axis:'+y',scale:.84}
 });
 const LOADOUT=Object.freeze({
  training:['OrcSwords_Sword_01'],
  iron:['Weapon_Knight_Longsword','OrcSwords_Sword_02'],
  fang:['OrcSwords_Sword_03','OrcSwords_Sword_02'],
  eclipse:['Weapon_Greatsword_Claymore','OrcSwords_Sword_03'],
  luminaBlade:['Weapon_Knight_Longsword','OrcSwords_Sword_02'],
  bronze:['OrcSwords_Sword_02','Weapon_Knight_Longsword'],
  frostBlade:['Weapon_Greatsword_Claymore','OrcSwords_Sword_03'],
  moonBlade:['Weapon_Knight_Longsword','OrcSwords_Sword_03'],
  solarBlade:['Weapon_Knight_Longsword','OrcSwords_Sword_03'],
  royalBlade:['Weapon_Greatsword_Claymore','OrcSwords_Sword_03'],
  emberBlade:['OrcSwords_Sword_03','Weapon_Greatsword_Claymore'],
  vesperBlade:['Weapon_Greatsword_Claymore','OrcSwords_Sword_03']
 });
 const SOCKET=Object.freeze({position:[.014,-.029,.005],angle:Math.PI*.46});
 function swordFrame(name){
  const d=CALIBRATION[name];if(!d)return null;
  const q=new T.Quaternion();
  // Roll the broad face into XY, with the basket guard on the outside of the right fist.
  if(d.axis==='-x')q.setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-Math.PI/2));
  const origin=new T.Vector3(...d.grip).applyQuaternion(q).multiplyScalar(-d.scale);
  return {rotation:q,position:origin,scale:d.scale};
 }
 function makeTemplate(source){
  const f=swordFrame(source.name);if(!f)return null;
  const p=new T.Group(),mesh=source.clone(true);p.name=source.name;
  mesh.position.copy(f.position);mesh.quaternion.copy(f.rotation);mesh.scale.setScalar(f.scale);
  mesh.traverse(o=>{if(o.isMesh)o.castShadow=true});
  p.add(mesh);return p;
 }
 function equip(holder,id,templates){
  const weapon=Object.prototype.hasOwnProperty.call(LOADOUT,id)?id:'training';
  holder.userData.weapon=weapon;
  const fallback=holder.getObjectByName('fallbackWeapon');
  const tpl=LOADOUT[weapon].map(n=>templates[n]).find(Boolean);
  const old=holder.getObjectByName('importedWeapon');
  if(!tpl){
   if(old)holder.remove(old);if(fallback){fallback.visible=true;fallback.scale.y={training:.91,iron:1,fang:1.07,eclipse:1.23,luminaBlade:1.10}[weapon]||1.15}
   return null;
  }
  if(fallback)fallback.visible=false;
  if(old&&old.userData.weapon===weapon&&old.userData.template===tpl.name){old.visible=true;return old}
  if(old)holder.remove(old);
  const w=tpl.clone(true);
  const colors={luminaBlade:0x81e5f1,bronze:0xd4ad7e,frostBlade:0xa3dfff,moonBlade:0xb6a5ff,solarBlade:0xffcf73,royalBlade:0xffb754,emberBlade:0xf98052,vesperBlade:0xb396ff};if(colors[weapon]){w.traverse(o=>{if(o.isMesh&&o.material){const tint=m=>{const n=m.clone();if(n.color)n.color.multiply(new T.Color(colors[weapon]));if(n.emissive){n.emissive.setHex(colors[weapon]);n.emissiveIntensity=.16;}return n;};o.material=Array.isArray(o.material)?o.material.map(tint):tint(o.material);}});}w.name='importedWeapon';w.userData.weapon=weapon;w.userData.template=tpl.name;w.visible=true;holder.add(w);
  return w;
 }
 return {CALIBRATION,LOADOUT,SOCKET,swordFrame,makeTemplate,equip};
});
