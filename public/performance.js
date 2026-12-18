/* Presentation budgets only. Never feed these into shared combat or physics. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.AetherionPerformance=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const PRESETS=Object.freeze({
  potato:Object.freeze({scale:.50,shadows:false,shadowSize:512,range:48,enemyRange:42,npcRange:42,peopleRange:0,grass:0,localRange:0,particleCount:0,clouds:false,sky:false,lights:false,cap:30,hudInterval:.5}),
  low:Object.freeze({scale:.72,shadows:false,shadowSize:1024,range:80,enemyRange:57,npcRange:65,peopleRange:18,grass:1000,localRange:18,particleCount:65,clouds:true,sky:true,lights:false,cap:60,hudInterval:.35}),
  balanced:Object.freeze({scale:1,shadows:true,shadowSize:1024,range:145,enemyRange:84,npcRange:90,peopleRange:40,grass:5000,localRange:31,particleCount:160,clouds:true,sky:true,lights:true,cap:60,hudInterval:.25}),
  high:Object.freeze({scale:1.5,shadows:true,shadowSize:2048,range:265,enemyRange:108,npcRange:90,peopleRange:52,grass:8500,localRange:43,particleCount:220,clouds:true,sky:true,lights:true,cap:0,hudInterval:.25})
 });
 const profile=q=>PRESETS[q]||PRESETS.balanced;
 const recommend=(memory,cores)=>((memory>0&&memory<=2)||(cores>0&&cores<=2))?'potato':((memory>0&&memory<=4)||(cores>0&&cores<=4))?'low':'balanced';
 function resolution(q,dpr=1,override='auto'){const scale=['.35','.50','.70','1'].includes(String(override))?Number(override):profile(q).scale;return Math.max(.35,Math.min(Number(dpr)||1,scale));}
 // Hidden subtrees stay out of matrix updates. Explicit updateWorldMatrix
 // remains untouched for raycasts, bounds, attachments and editor queries.
 function pruneHidden(o){if(!o||o.userData.perfPruned)return o;o.userData.perfPruned=true;const base=o.updateMatrixWorld;o.updateMatrixWorld=function(force){if(this.visible)base.call(this,force)};return o;}
 function freezeStatic(o){o.traverse(n=>{if(n.matrixAutoUpdate)n.updateMatrix();n.matrixAutoUpdate=false;});return o;}
 function instanceBounds(T,mesh){
  const geo=mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();const result=new T.Box3(),box=new T.Box3(),mx=new T.Matrix4();
  for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,mx);box.copy(geo.boundingBox).applyMatrix4(mx);result.union(box);}
  return result;
 }
 // Preserve exact vertex heights, normals, UVs, colors and winding of the
 // original plane; rendering tiles allows native frustum culling without
 // altering the shared terrain/collision or exposing an LOD seam.
 function tileTerrain(T,source,material,segments,tileCells=30){
  const group=new T.Group(),stride=segments+1;
  for(let z=0;z<segments;z+=tileCells)for(let x=0;x<segments;x+=tileCells){
   const w=Math.min(tileCells,segments-x),h=Math.min(tileCells,segments-z),cols=w+1,geo=new T.BufferGeometry(),indices=[];
   for(const [key,attr] of Object.entries(source.attributes)){
    const a=new attr.array.constructor(cols*(h+1)*attr.itemSize);let at=0;
    for(let j=0;j<=h;j++){const start=((z+j)*stride+x)*attr.itemSize,stop=start+cols*attr.itemSize;a.set(attr.array.subarray(start,stop),at);at+=cols*attr.itemSize;}
    geo.setAttribute(key,new T.BufferAttribute(a,attr.itemSize,attr.normalized));
   }
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=i+cols*j,b=i+cols*(j+1),c=i+1+cols*(j+1),d=i+1+cols*j;indices.push(a,b,d,b,c,d);}
   geo.setIndex(indices);geo.computeBoundingBox();geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;group.add(mesh);
  }
  return group;
 }
 // Low-end static batches: preserve world-space geometry, use a flat
 // tinted material for opaque architectural meshes, retain transparent
 // and sign meshes verbatim. Batches are spatial cells, never colliders.
 function bakeStatic(T,source,cell=28){
  source.updateWorldMatrix(true,true);
  const out=new T.Group(),buckets=new Map(),nm=new T.Matrix3(),pt=new T.Vector3(),normal=new T.Vector3(),colors=new Map();
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const colorFor=m=>{
   if(colors.has(m))return colors.get(m);
   const c=m.color?.clone()||new T.Color(0xffffff);
   // Approximate procedural texture's average tint, without retaining a
   // texture sample per fragment in the low-end batch.
   if(m.map?.image?.getContext){try{const cv=m.map.image,ctx=cv.getContext('2d'),x=ctx.getImageData(0,0,cv.width,cv.height).data;let r=0,g=0,b=0,n=0;for(let i=0;i<x.length;i+=Math.max(4,4*Math.floor(x.length/256/4))){r+=x[i];g+=x[i+1];b+=x[i+2];n++;}c.multiply(new T.Color(r/n/255,g/n/255,b/n/255).convertSRGBToLinear());}catch{}}
   colors.set(m,c);return c;
  };
  source.traverseVisible(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh)return;
   const a=o.geometry.attributes,p=a.position,n=a.normal,m=o.material;
   if(!p||!n)return;
   if(Array.isArray(m)||m.transparent||m.alphaTest>0||m.isMeshBasicMaterial&&m.map||m.isShaderMaterial){
    const clone=o.clone(false);clone.matrixAutoUpdate=false;clone.matrix.copy(o.matrixWorld);out.add(clone);return;
   }
   const cx=Math.floor(o.matrixWorld.elements[12]/cell),cz=Math.floor(o.matrixWorld.elements[14]/cell),key=cx+','+cz;
   if(!buckets.has(key))buckets.set(key,{p:[],n:[],c:[],i:[],cx,cz});
   const b=buckets.get(key),base=b.p.length/3,c=colorFor(m);nm.getNormalMatrix(o.matrixWorld);
   for(let i=0;i<p.count;i++){
    pt.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);normal.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();
    b.p.push(pt.x,pt.y,pt.z);b.n.push(normal.x,normal.y,normal.z);b.c.push(c.r*(a.color?a.color.getX(i):1),c.g*(a.color?a.color.getY(i):1),c.b*(a.color?a.color.getZ(i):1));
   }
   const idx=o.geometry.index;for(let i=0;i<(idx?idx.count:p.count);i++)b.i.push(base+(idx?idx.getX(i):i));
  });
  for(const b of buckets.values()){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));geo.setIndex(b.i);geo.computeBoundingSphere();
   const m=new T.Mesh(geo,material);m.userData.perfBaked=true;m.userData.cx=(b.cx+.5)*cell;m.userData.cz=(b.cz+.5)*cell;out.add(m);
  }
  return pruneHidden(out);
 }
 // Retain nearby models through short camera/position changes; release only
 // the heavy visual representation after a sustained absence.
 function enemyVisibility(e,visible,now,release,delay=20){
  e.g.visible=visible;
  if(visible||e.deferredVisual){e.hiddenSince=null;return;}
  if(e.hiddenSince==null)e.hiddenSince=now;
  if(now-e.hiddenSince>=delay){release(e);e.hiddenSince=null;}
 }
 function renderDue(now,last,cap,paused){const rate=paused?2:cap;return !rate||now-last>=1000/rate-1;}
 return {PRESETS,profile,recommend,resolution,pruneHidden,freezeStatic,instanceBounds,tileTerrain,bakeStatic,enemyVisibility,renderDue};
});
