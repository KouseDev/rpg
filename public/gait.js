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
return {state,advance,foot,leg};
});
