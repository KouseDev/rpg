// Distance-driven foot planting for the shared 0.86 m humanoid leg.
// No world movement or combat values are controlled by this visual module.
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AetherionGait=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
function state(){return {phase:0,stride:1.08,duty:.55}}
function foot(phase,stride,lift,duty=.5){
 const p=((phase%1)+1)%1,half=duty*stride*.5;
 if(p<duty)return {z:half-p*stride,y:0,stance:true};
 const t=(p-duty)/(1-duty),e=t*t*(3-2*t);
 // Match the planted foot velocity at both boundaries of the swing.
 // Squared sine gives a gradual takeoff and landing rather than a hard snap.
 const z=-half+2*half*e-stride*(1-duty)*t*(1-t)*(1-2*t);
 return {z,y:lift*Math.sin(Math.PI*t)**2,stance:false};
}
function leg(z,y,hip,L=.43){
 const down=hip-.018-.042-y,d=clamp(Math.hypot(down,z),.01,2*L-.001);
 const knee=Math.acos(clamp((d*d-2*L*L)/(2*L*L),-1,1)),thigh=Math.atan2(-z,down)-knee/2;
 return {thigh,knee,ankle:-thigh-knee};
}
function advance(s,distance,speed){
 if(!Number.isFinite(distance)||distance<0||distance>2)distance=0;
 const fast=clamp((speed-.8)/5.2,0,1),wanted=.88+1.58*fast,duty=.56-.13*fast;
 // Longer strides at speed, rather than accelerating the same short step.
 const f=Math.min(1,distance*1.3);s.stride+=(wanted-s.stride)*f;s.duty+=(duty-s.duty)*f;
 s.phase=(s.phase+distance/s.stride)%1;
 const left=foot(s.phase,s.stride,.105+.17*fast,s.duty),right=foot(s.phase+.5,s.stride,.105+.17*fast,s.duty);
 // Respect the reach of both legs, including the flight phase of a run.
 const reach=p=>.06+p.y+Math.sqrt(Math.max(.05,.859*.859-p.z*p.z))-.009;
 const hip=Math.min(.915,reach(left),reach(right))-.004*(1+Math.cos(s.phase*TAU*2));
 return {phase:s.phase,hip,left,right,leftLeg:leg(left.z,left.y,hip),rightLeg:leg(right.z,right.y,hip),swing:Math.cos(s.phase*TAU),fast};
}
// Defensive movement uses the player's actual direction relative to the shield.
function localDirection(dx,dz,yaw){
 const d=Math.hypot(dx,dz);if(d<1e-8)return null;
 const c=Math.cos(yaw),s=Math.sin(yaw);return {x:(dx*c-dz*s)/d,z:(dx*s+dz*c)/d};
}
function guardLeg(x,z,y,hip,L=.43){
 const down=hip-.018-.042-y,roll=Math.atan2(x,down);
 const p=leg(z,y,.018+.042+y+Math.hypot(x,down),L);
 return {...p,roll};
}
function advanceGuard(s,distance,speed,direction){
 if(!Number.isFinite(distance)||distance<0||distance>2)distance=0;
 if(direction)s.guardDirection=direction;
 const dir=s.guardDirection||{x:0,z:1},side=Math.abs(dir.x),fast=clamp((speed-.35)/2.65,0,1);
 // Short, stable steps for a raised shield, with a wider sideways stance.
 const wanted=(.65+.43*fast)*(1-.49*side),duty=.59,f=Math.min(1,distance*3);
 // Clamp stride when entering defense so the feet never cross on a quick turn.
 s.stride=Math.min(s.stride+(wanted-s.stride)*f,1.1-.53*side);
 s.duty+=(duty-s.duty)*f;s.phase=(s.phase+distance/s.stride)%1;
 const project=(p,sign)=>({...p,x:p.z*dir.x+sign*.085*side,z:p.z*dir.z});
 const left=project(foot(s.phase,s.stride,.085+.055*fast,s.duty),1),right=project(foot(s.phase+.5,s.stride,.085+.055*fast,s.duty),-1);
 const reach=p=>.06+p.y+Math.sqrt(Math.max(.05,.859*.859-p.z*p.z-p.x*p.x))-.009;
 const hip=Math.min(.88,reach(left),reach(right))-.005*(1+Math.cos(s.phase*TAU*2));
 return {phase:s.phase,hip,left,right,leftLeg:guardLeg(left.x,left.z,left.y,hip),rightLeg:guardLeg(right.x,right.z,right.y,hip),swing:Math.cos(s.phase*TAU),fast};
}
return {state,advance,advanceGuard,localDirection,foot,leg};
});
