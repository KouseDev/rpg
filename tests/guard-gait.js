'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),T=require('three'),GAIT=require('../public/gait'),RPG=require('../public/rpg');
const src=fs.readFileSync(require.resolve('../public/index.html'),'utf8'),piece=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
test('guarda: pés acompanham deslocamento para frente, atrás, lados e diagonais, sem perder contato ou girar o escudo',()=>{
 for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1]])for(const speed of [1.5,3]){
  const dir=GAIT.localDirection(dx,dz,0),s=GAIT.state(),d=speed/120;
  let p;for(let i=0;i<1000;i++)p=GAIT.advanceGuard(s,d,speed,dir);
  let planted=0,lifted=0;for(let i=0;i<300;i++){
   const q=GAIT.advanceGuard(s,d,speed,dir);
   for(const side of ['left','right']){
    const prev=p[side],next=q[side],l=q[side+'Leg'];
    if(prev.stance&&next.stance){assert.ok(Math.abs(next.x-prev.x+d*dir.x)<.002);assert.ok(Math.abs(next.z-prev.z+d*dir.z)<.002);planted++;}
    if(next.y>.025)lifted++;
    const thigh=new T.Quaternion().setFromEuler(new T.Euler(l.thigh,0,l.roll,'ZXY')),knee=new T.Quaternion().setFromEuler(new T.Euler(l.knee,0,0)),ankle=new T.Quaternion().setFromEuler(new T.Euler(l.ankle,0,-l.roll));
    const foot=new T.Vector3(0,-.43,0).applyQuaternion(thigh).add(new T.Vector3(0,-.43,0).applyQuaternion(thigh.clone().multiply(knee)));
    assert.ok(Math.abs(foot.x-next.x)<.004&&Math.abs(foot.z-next.z)<.004&&Math.abs(foot.y+q.hip-.06-next.y)<.004);
    assert.ok(thigh.clone().multiply(knee).multiply(ankle).angleTo(new T.Quaternion())<1e-6);
   }
   assert.ok(.2+q.left.x-q.right.x>0,'pernas não cruzam');p=q;
  }
  assert.ok(planted>150&&lifted>100);
  assert.equal(GAIT.advanceGuard(s,0,speed,null).phase,p.phase);
 }
 const d=GAIT.localDirection(0,-1,Math.PI);assert.ok(Math.abs(d.x)<1e-7&&d.z>.9999);
});
function rig(){
 const model=new T.Group(),hip=new T.Group();hip.name='motion_hips';model.add(hip);const torso=new T.Group();torso.name='motion_torso';model.add(torso);
 for(const name of ['aL','aR','eL','eR','tL','tR','kL','kR','fL','fR','head']){const o=new T.Group();o.name='motion_'+name;model.add(o);}
 model.userData.hasShield=true;model.userData.combatStyle='knight';
 const J=[['tL','x','tL'],['tR','x','tR'],['kL','x','kL'],['kR','x','kR'],['aL','x','aL'],['aR','x','aR'],['aL','z','zL'],['aR','z','zR'],['eL','x','eL'],['eR','x','eR'],['torso','x','tx'],['torso','y','ty'],['head','x','hx']].map(([n,a,k])=>[model.getObjectByName('motion_'+n),a,k]);
 return {model,hip,J};
}
test('animadores reais local e remoto: camada das pernas avança durante guarda mantendo pose e direção; para ao ficar parado ou no ar',()=>{
 const {model,hip,J}=rig(),other=rig(),dt=1/60,ctx={T,window:{AetherionGait:GAIT},GAIT,model,hips:hip,J,rot:Object.fromEntries(J.map(j=>[j[2],0])),hyv:0,tAnim:0,phase:0,P:{spd:1.5,animDistance:1.5*dt,animDX:0,animDZ:-1.5*dt,gr:true,land:0,vy:0,jump:{count:0},x:0,z:0},C:{state:'guard'},RPG,progress:RPG.profile(),motionData:null,WEAP:{restorePose(){}},motionApply:()=>false,archerCarry(){},safe:()=>true,qualityBudget:{enemyRange:100},W:{floor:()=>1,safe:()=>true},NET:{rem:new Map()},weaponPose(g,a){g.userData.pose=a;},lerp:(a,b,f)=>a+(b-a)*f,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),poseMode:new WeakMap()};
 vm.createContext(ctx);vm.runInContext(piece('function wrapA(a)','let motionData=null;')+piece('function animate(dt)','/* ---------- combate (Fase 2)')+piece('function resetProceduralAxes(','function weaponPose(')+piece('function combatPose(z)','/* efeitos:')+piece('function remUpdate(dt)','function netEnemies(dt)')+'\nthis.animate=animate;this.remUpdate=remUpdate;',ctx);
 const remote={g:other.model,grp:new T.Group(),jm:other.J,hipN:other.hip,x:0,y:0,z:0,tx:0,ty:0,tz:0,yaw:0,tyaw:0,anim:'guard',jumpCount:0,init:true,rot:{},ph:0};ctx.NET.rem.set(1,remote);
 let sample;const variations=new Set();
 for(let i=0;i<120;i++){assert.equal(ctx.animate(dt),'guard');remote.tz-=1.5*dt;ctx.remUpdate(dt);if(i>40){variations.add(model.getObjectByName('motion_tL').rotation.x.toFixed(3));assert.ok(Math.abs(model.getObjectByName('motion_aR').rotation.x+1.3)<.001);assert.ok(Math.abs(remote.g.getObjectByName('motion_aR').rotation.x+1.3)<.001);assert.equal(remote.g.userData.pose,'guard');assert.ok(Math.abs(remote.g.rotation.y)<.0001);}}
 assert.ok(variations.size>30);assert.ok(model.userData.gaitDistance>2.5);assert.ok(remote.g.userData.gaitDistance>2.5);assert.equal(model.userData.gaitSwing,0);assert.equal(remote.g.userData.gaitSwing,0);
 const localDist=model.userData.gaitDistance;ctx.P.spd=0;ctx.P.animDistance=ctx.P.animDX=ctx.P.animDZ=0;
 for(let i=0;i<90;i++){ctx.animate(dt);ctx.remUpdate(dt);}
 assert.equal(model.userData.gaitDistance,localDist);assert.ok(Math.abs(model.getObjectByName('motion_tL').rotation.x+.25)<.001);
 const stopped=remote.g.userData.gaitDistance;for(let i=0;i<15;i++)ctx.remUpdate(dt);assert.equal(remote.g.userData.gaitDistance,stopped);
 ctx.P.spd=1.5;ctx.P.animDistance=.025;ctx.P.gr=false;const prev=model.userData.gaitDistance;ctx.animate(dt);assert.equal(model.userData.gaitDistance,prev);
 remote.jumpCount=1;remote.tz-=1;ctx.remUpdate(dt);assert.equal(remote.g.userData.gaitDistance,stopped);
});
