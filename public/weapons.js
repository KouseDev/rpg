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
  vesperBlade:['Weapon_Greatsword_Claymore','OrcSwords_Sword_03'],
  thornBlade:['Weapon_Knight_Longsword'],soulBlade:['Weapon_Greatsword_Claymore'],nightBlade:['OrcSwords_Sword_03','Weapon_Greatsword_Claymore'],
  thornBow:[],thornStaff:[],thornScepter:[],thornDaggers:[],thornGreat:[],thornTwin:[],soulBow:[],soulStaff:[],soulScepter:[],soulDaggers:[],soulGreat:[],soulTwin:[],nightBow:[],nightStaff:[],nightScepter:[],nightDaggers:[],nightGreat:[],nightTwin:[],secretBlade:['Weapon_Knight_Longsword'],masterBlade:['Weapon_Greatsword_Claymore'],masterStaff:[],masterScepter:[],masterTwin:[],
  hunterBow:[],frostBow:[],lunarBow:[],dawnBow:[],duskBow:[],
  thiefDaggers:[],frostDaggers:[],lunarDaggers:[],dawnDaggers:[],duskDaggers:[],
  guardSword:['Weapon_Knight_Longsword'],royalShield:['Weapon_Knight_Longsword'],
  heavyIron:[],heavyMoon:[],heavyDusk:[],twinDawn:[],twinDusk:[],oakStaff:[],frostStaff:[],lunarStaff:[],dawnStaff:[],duskStaff:[],willowScepter:[],frostScepter:[],lunarScepter:[],dawnScepter:[],duskScepter:[]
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
  p.add(mesh);p.name=source.name;return p;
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
  const colors={luminaBlade:0x81e5f1,bronze:0xd4ad7e,frostBlade:0xa3dfff,moonBlade:0xb6a5ff,solarBlade:0xffcf73,royalBlade:0xffb754,emberBlade:0xf98052,vesperBlade:0xb396ff,thornBlade:0x94e798,soulBlade:0x97b6ff,nightBlade:0xc8f2ff,secretBlade:0xffb96c,masterBlade:0xffe5a5};if(colors[weapon]){w.traverse(o=>{if(o.isMesh&&o.material){const tint=m=>{const n=m.clone();if(n.color)n.color.multiply(new T.Color(colors[weapon]));if(n.emissive){n.emissive.setHex(colors[weapon]);n.emissiveIntensity=.16;}return n;};o.material=Array.isArray(o.material)?o.material.map(tint):tint(o.material);}});}w.name='importedWeapon';w.userData.weapon=weapon;w.userData.template=tpl.name;w.visible=true;holder.add(w);
  return w;
 }
 // Original class-specific meshes, centered on the grip. No named anime asset
 // is reproduced here. Each offhand is independent and transforms with its wrist.
 function classWeapon(style,id,offhand=false){
  const g=new T.Group(),tier=/^master/.test(id)?3:/^night/.test(id)?1:/^soul/.test(id)?2:/^thorn/.test(id)?0:/Dusk|dusk/.test(id)?4:/Dawn|dawn|royal/.test(id)?3:/Moon|lunar/.test(id)?2:/frost/.test(id)?1:0;
  const col=[0xa79b83,0x8cccd7,0xa995e5,0xe5bf71,0xe181ab][tier],
   metal=new T.MeshStandardMaterial({color:0xb9c4cd,metalness:.78,roughness:.28}),
   inset=new T.MeshStandardMaterial({color:col,metalness:.52,roughness:.28,emissive:col,emissiveIntensity:tier*.10}),
   grip=new T.MeshStandardMaterial({color:0x352923,roughness:.88}),
   dark=new T.MeshStandardMaterial({color:0x253441,metalness:.53,roughness:.35});
  function mesh(geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;}
  function cyl(r,h,m,y){return mesh(new T.CylinderGeometry(r,r*.94,h,12),m,0,y,0)}
  function blade(length,width,heavy=false){const sh=new T.Shape();sh.moveTo(-width*.44,.12);sh.lineTo(-width*.57,length*.58);sh.lineTo(-width*.31,length*.88);sh.lineTo(0,length);sh.lineTo(width*.37,length*.85);sh.lineTo(width*.55,length*.55);sh.lineTo(width*.43,.12);sh.closePath();
   const b=mesh(new T.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:true,bevelSegments:2,bevelSize:.009,bevelThickness:.008,steps:1}),metal,0,0,-.0125);
   const q=new T.Shape();q.moveTo(-width*.19,.15);q.lineTo(-width*.15,length*.73);q.lineTo(0,length*.90);q.lineTo(width*.15,length*.73);q.lineTo(width*.17,.15);q.closePath();
   mesh(new T.ExtrudeGeometry(q,{depth:.004,bevelEnabled:false}),inset,0,0,.022);
   mesh(new T.ExtrudeGeometry(q,{depth:.004,bevelEnabled:false}),inset,0,0,-.026);
   cyl(.021,heavy?.29:.18,grip,heavy?-.095:-.035);cyl(.030,.040,inset,heavy?-.26:-.14);
   for(const side of [-1,1]){const o=mesh(new T.BoxGeometry(.15,.033,.045),inset,side*(width*.55+.031),.104,0);o.rotation.z=side*.48;}
   const gem=mesh(new T.OctahedronGeometry(.041),inset,0,.107,.03);gem.scale.y=.85;
  }
  if(style==='dual'){blade(offhand?.90:1.08,offhand?.096:.115);}
  else if(style==='assassin'){blade(.48,.078);}
  else if(style==='great'){if(offhand)return null;blade(1.42,.16,true);}
  else if(style==='healer'){
   if(offhand)return null;
   const ivory=new T.MeshStandardMaterial({color:0xdbcaa3,roughness:.55}),gold=new T.MeshStandardMaterial({color:0xd2b36e,metalness:.62,roughness:.35}),gem=new T.MeshStandardMaterial({color:[0x89e6ad,0x7ce8c9,0xb0c9ff,0xffde96,0xd2fff0][tier],emissive:0x3c9b73,emissiveIntensity:.75,roughness:.24});
   cyl(.026,1.26,ivory,-.17);cyl(.032,.22,grip,0);cyl(.036,.06,gold,-.27);cyl(.036,.06,gold,.15);cyl(.048,.12,gold,-.78);cyl(.040,.15,gold,.45);
   for(const sign of [-1,1]){const wing=mesh(new T.TorusGeometry(.16,.022,7,20,Math.PI*.92),gold,sign*.095,.68,0);wing.rotation.z=sign>0?-Math.PI*.43:Math.PI*.57;}
   const crystal=mesh(new T.OctahedronGeometry(.14),gem,0,.69,0);crystal.scale.set(.86,1.25,.86);
   const crown=mesh(new T.TorusGeometry(.19,.014,6,24),gold,0,.69,0);crown.rotation.x=Math.PI/2;
   mesh(new T.SphereGeometry(.044,9,6),gem,0,.88,0);const glow=mesh(new T.SphereGeometry(.22,10,7),new T.MeshBasicMaterial({color:0x94ffc1,transparent:true,opacity:.27,depthWrite:false,blending:T.AdditiveBlending}),0,.69,0);glow.name='conjureGlow';glow.visible=false;glow.castShadow=false;
  }
  else if(style==='mage'){
   if(offhand)return null;
   const wood=new T.MeshStandardMaterial({color:0x5e493c,roughness:.78}),gold=new T.MeshStandardMaterial({color:0xcaa567,metalness:.6,roughness:.34});
   const magic=new T.MeshStandardMaterial({color:[0x94ddff,0xc2edff,0xc4afff,0xffd78e,0xe5a3ff][tier],emissive:[0x457a9c,0x589eaf,0x6751a2,0xa47a2e,0x863b91][tier],emissiveIntensity:.8,roughness:.24});
   cyl(.022,1.35,wood,-.13);cyl(.027,.21,grip,0);
   cyl(.032,.05,gold,-.25);cyl(.032,.05,gold,.18);cyl(.04,.1,gold,-.79);cyl(.032,.16,gold,.52);
   for(const side of [-1,1]){const hook=mesh(new T.CylinderGeometry(.018,.027,.28,8),gold,side*.08,.68,0);hook.rotation.z=-side*.5;}
   const crystal=mesh(new T.OctahedronGeometry(.132),magic,0,.82,0);crystal.scale.set(.65,1.7,.65);
   const ring=mesh(new T.TorusGeometry(.131,.013,7,18),gold,0,.82,0);ring.rotation.y=Math.PI/2;const glow=mesh(new T.SphereGeometry(.22,10,7),new T.MeshBasicMaterial({color:[0x91dfff,0xb1edff,0xc4afff,0xffd78e,0xe5a3ff][tier],transparent:true,opacity:.26,depthWrite:false,blending:T.AdditiveBlending}),0,.82,0);glow.name='conjureGlow';glow.visible=false;glow.castShadow=false;
  }
  else if(style==='archer'){
   if(!offhand)return null;
   const ps=[new T.Vector3(0,-.67,-.10),new T.Vector3(0,-.49,.075),new T.Vector3(0,-.23,.105),new T.Vector3(0,0,0),new T.Vector3(0,.23,.105),new T.Vector3(0,.49,.075),new T.Vector3(0,.67,-.10)];
   const curve=new T.CatmullRomCurve3(ps);mesh(new T.TubeGeometry(curve,32,.028,9,false),tier?inset:grip);mesh(new T.CylinderGeometry(.035,.035,.19,12),dark);
   const string=new T.Line(new T.BufferGeometry().setFromPoints([ps[0],new T.Vector3(0,0,-.10),ps[6]]),new T.LineBasicMaterial({color:0xf6ead8}));string.name='bowString';g.add(string);
   const arrow=new T.Group();arrow.name='nockedArrow';arrow.visible=false;
   const shaft=new T.Mesh(new T.CylinderGeometry(.011,.011,.61,6),grip),tip=new T.Mesh(new T.ConeGeometry(.030,.11,8),metal);
   shaft.rotation.x=Math.PI/2;shaft.position.z=.305;tip.rotation.x=Math.PI/2;tip.position.z=.66;arrow.add(shaft,tip);g.add(arrow);
   for(const sign of [-1,1]){const ring=mesh(new T.SphereGeometry(.038,10,8),inset,0,.49*sign,.075);ring.scale.set(.7,1.4,.8)}
  }else if(style==='shield'&&offhand){
   const sh=new T.Shape();sh.moveTo(-.25,.24);sh.quadraticCurveTo(0,.38,.25,.24);sh.lineTo(.19,-.06);sh.quadraticCurveTo(.12,-.25,0,-.36);sh.quadraticCurveTo(-.12,-.25,-.19,-.06);sh.closePath();
   mesh(new T.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelSegments:2,bevelThickness:.015,bevelSize:.018}),metal,0,0,-.012);
   const mark=mesh(new T.OctahedronGeometry(.105),inset,0,.02,.06);mark.scale.set(.8,1.5,.28);
   mesh(new T.BoxGeometry(.06,.32,.028),dark,0,.025,.035);mesh(new T.BoxGeometry(.28,.06,.029),dark,0,.025,.036);
  }else return null;
  g.name='classWeapon';return g;
 }
 // The hand/socket defines the grip, not the cutting edge. Roll the sword
 // visual 90 degrees around its actual centered shaft, not the wrist.
 const BLADE_ROLL=Math.PI/2;
 function rollBladeVisual(holder,style){
  if(!holder)return;
  for(const child of holder.children){
   if(!['fallbackWeapon','importedWeapon','classWeapon'].includes(child.name))continue;
   const blade=child.name==='fallbackWeapon'||child.name==='importedWeapon'||['dual','assassin','great','knight'].includes(style);
   child.rotation.y=blade?BLADE_ROLL:0;
  }
 }
 // Weapon IK is a transient render overlay, never the next animation's input.
 const poseOverlays=new WeakMap();
 function restorePose(root){
  const state=poseOverlays.get(root);if(!state)return;
  for(const [joint,q] of state)joint.quaternion.copy(q);
  poseOverlays.delete(root);
 }
 function capturePose(root,joints){
  restorePose(root);
  poseOverlays.set(root,joints.filter(Boolean).map(joint=>[joint,joint.quaternion.clone()]));
 }
 // Two-bone solver using real wrist and elbow offsets in world space.
 // Two small refinements account for the offset between wrist and fist.
 function gripIK(sh,el,socket,target,pole){
  const wrist=socket.parent,down=new T.Vector3(0,-1,0);
  for(let pass=0;pass<2;pass++){
   sh.updateWorldMatrix(true,true);
   const shoulder=sh.getWorldPosition(new T.Vector3()),mid=el.getWorldPosition(new T.Vector3()),hand=wrist.getWorldPosition(new T.Vector3());
   const a=shoulder.distanceTo(mid),b=mid.distanceTo(hand);if(a<.01||b<.01)return false;
   const offset=socket.getWorldPosition(new T.Vector3()).sub(hand),v=target.clone().sub(offset).sub(shoulder);
   const raw=v.length();if(raw<.0001)v.set(0,-1,0);else v.divideScalar(raw);
   const length=Math.min(a+b-.003,Math.max(Math.abs(a-b)+.003,raw));
   const along=(a*a-b*b+length*length)/(2*length),bend=Math.sqrt(Math.max(0,a*a-along*along));
   const guide=pole.clone().addScaledVector(v,-pole.dot(v));if(guide.lengthSq()<.0001){guide.set(1,0,0).addScaledVector(v,-v.x);if(guide.lengthSq()<.0001)guide.set(0,0,1)}guide.normalize();
   const elbow=shoulder.clone().addScaledVector(v,along).addScaledVector(guide,bend),end=shoulder.clone().addScaledVector(v,length);
   sh.quaternion.setFromUnitVectors(down,elbow.clone().sub(shoulder).normalize().applyQuaternion(sh.parent.getWorldQuaternion(new T.Quaternion()).invert()));
   sh.updateWorldMatrix(true,true);
   el.quaternion.setFromUnitVectors(down,end.sub(elbow).normalize().applyQuaternion(el.parent.getWorldQuaternion(new T.Quaternion()).invert()));
   el.updateWorldMatrix(true,true);
  }
  return true;
 }
 // Transform the actual closed hand, not its child socket. This keeps grip,
 // thumb, blade and shield handles in the same coordinate frame in every pose.
 function orientGrip(socket,direction,rollReference){
  const hand=socket?.parent;if(!hand?.parent)return false;
  const axis=direction.clone().normalize(),edge=rollReference.clone().addScaledVector(axis,-rollReference.dot(axis));
  if(edge.lengthSq()<.0001){const u=Math.abs(axis.z)<.85?new T.Vector3(0,0,1):new T.Vector3(0,1,0);edge.copy(u).addScaledVector(axis,-u.dot(axis));}
  edge.normalize();const face=edge.clone().cross(axis).normalize();
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(edge,axis,face));
  return orientGripQuaternion(socket,q);
 }
 function orientGripQuaternion(socket,q){
  const hand=socket?.parent;if(!hand?.parent)return false;
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q).multiply(socket.quaternion.clone().invert()));
  hand.updateWorldMatrix(true,true);return true;
 }
 function solveGrip(sh,el,socket,target,pole,direction,rollReference){
  // Recompute after orienting the wrist: the fist is offset from its pivot.
  for(let i=0;i<3;i++){orientGrip(socket,direction,rollReference);gripIK(sh,el,socket,target,pole);}
  orientGrip(socket,direction,rollReference);
  return socket.getWorldPosition(new T.Vector3()).distanceTo(target);
 }
 return {CALIBRATION,LOADOUT,SOCKET,BLADE_ROLL,rollBladeVisual,swordFrame,makeTemplate,equip,classWeapon,gripIK,orientGrip,orientGripQuaternion,solveGrip,capturePose,restorePose};
});
