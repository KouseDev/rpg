// Distance-driven foot planting for the shared 0.86 m humanoid leg.
// No world movement or combat values are controlled by this visual module.
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AetherionGait=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
function state(){return {phase:0,stride:.96}}
function foot(phase,stride,lift){
 const p=((phase%1)+1)%1;
 if(p<.5)return {z:(.25-p)*stride,y:0,stance:true};
 const t=(p-.5)*2,e=t*t*(3-2*t);
 return {z:stride*(-.25+.5*e),y:lift*Math.sin(Math.PI*t),stance:false};
}
function leg(z,y,hip,L=.43){
 // Positive knee flexion and negative forward thigh rotation.
 const down=hip-.018-.042-y,d=clamp(Math.hypot(down,z),.01,2*L-.001);
 const knee=Math.acos(clamp((d*d-2*L*L)/(2*L*L),-1,1)),thigh=Math.atan2(-z,down)-knee/2;
 return {thigh,knee,ankle:-thigh-knee};
}
function advance(s,distance,speed){
 if(!Number.isFinite(distance)||distance<0||distance>2)distance=0;
 const fast=clamp((speed-.8)/5,0,1),wanted=.84+.76*fast;
 // Change stride slowly, so contact transitions do not jump at walk/run boundaries.
 s.stride+=(wanted-s.stride)*Math.min(1,distance*1.5);
 s.phase=(s.phase+distance/s.stride)%1;
 const left=foot(s.phase,s.stride,.085+.16*fast),right=foot(s.phase+.5,s.stride,.085+.16*fast);
 const stance=left.stance?left:right,hip=.06+Math.sqrt(Math.max(.1,.859*.859-stance.z*stance.z))-.009;
 return {phase:s.phase,hip,left,right,leftLeg:leg(left.z,left.y,hip),rightLeg:leg(right.z,right.y,hip),swing:Math.sin(s.phase*TAU)};
}
return {state,advance,foot,leg};
});
