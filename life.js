import * as T from 'three'
// People and animals with real proportions. Their bodies, skins and motion
// capture come from the Microsoft Rocketbox library (MIT, see credits.txt),
// packed into life.bin and fetched while the menu is on the screen. Each body
// has 22 bones, is posed on the processor and drawn in groups of its kind.
const {sin,cos,PI,hypot,max,min,sqrt,abs,floor,acos,atan2}=Math
export const PEL=0,SPI=1,SP1=2,SP2=3,NEC=4,HED=5,LCL=6,LUA=7,LFA=8,LHA=9,RCL=10,RUA=11,RFA=12,RHA=13,LTH=14,LCA=15,LFO=16,LTO=17,RTH=18,RCA=19,RFO=20,RTO=21
const B=22,COLS=40*3+2,ROWS=192
// Quaternions in flat arrays: o[i] = a[j] * b[k].
export function mul(o,i,a,j,b,k){
 const ax=a[j],ay=a[j+1],az=a[j+2],aw=a[j+3],bx=b[k],by=b[k+1],bz=b[k+2],bw=b[k+3]
 o[i]=aw*bx+ax*bw+ay*bz-az*by;o[i+1]=aw*by-ax*bz+ay*bw+az*bx;o[i+2]=aw*bz+ax*by-ay*bx+az*bw;o[i+3]=aw*bw-ax*bx-ay*by-az*bz
}
const mulc=(o,i,a,j,b,k)=>{const t=[-b[k],-b[k+1],-b[k+2],b[k+3]];mul(o,i,a,j,t,0)}
function turned(o,i,q,j,x,y,z){
 const a=q[j],b=q[j+1],c=q[j+2],w=q[j+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x)
 o[i]=x+w*tx+b*tz-c*ty;o[i+1]=y+w*ty+c*tx-a*tz;o[i+2]=z+w*tz+a*ty-b*tx
}
// Turn a[i] towards b[j] by t, the short way round.
function lean(a,i,b,j,t){
 const s=a[i]*b[j]+a[i+1]*b[j+1]+a[i+2]*b[j+2]+a[i+3]*b[j+3]<0?-t:t,u=1-t
 let x=a[i]*u+b[j]*s,y=a[i+1]*u+b[j+1]*s,z=a[i+2]*u+b[j+2]*s,w=a[i+3]*u+b[j+3]*s;const l=1/(sqrt(x*x+y*y+z*z+w*w)||1)
 a[i]=x*l;a[i+1]=y*l;a[i+2]=z*l;a[i+3]=w*l
}
// The turn that carries the axes x (unit) and z (unit, square to x).
function frame(o,i,x0,x1,x2,z0,z1,z2){
 const y0=z1*x2-z2*x1,y1=z2*x0-z0*x2,y2=z0*x1-z1*x0,t=x0+y1+z2;let s
 if(t>0){s=.5/sqrt(t+1);o[i+3]=.25/s;o[i]=(y2-z1)*s;o[i+1]=(z0-x2)*s;o[i+2]=(x1-y0)*s}
 else if(x0>y1&&x0>z2){s=2*sqrt(1+x0-y1-z2);o[i+3]=(y2-z1)/s;o[i]=.25*s;o[i+1]=(y0+x1)/s;o[i+2]=(z0+x2)/s}
 else if(y1>z2){s=2*sqrt(1+y1-x0-z2);o[i+3]=(z0-x2)/s;o[i]=(y0+x1)/s;o[i+1]=.25*s;o[i+2]=(z1+y2)/s}
 else{s=2*sqrt(1+z2-x0-y1);o[i+3]=(x1-y0)/s;o[i]=(z0+x2)/s;o[i+1]=(z1+y2)/s;o[i+2]=.25*s}
}
const axis=(x,y,z,a)=>{const s=sin(a/2);return [x*s,y*s,z*s,cos(a/2)]}

const kinds=new Map(),loops=new Map()
export const life={ready:false,failed:false,kinds,loops}
function grow(data,{at,n,w}){
 const o=new Int32Array(n);let k=0
 for(let j=0;j<w;j++){let v=0;for(let i=j;i<n;i+=w){const z=data[at+k]|data[at+n+k]<<8;v=(v+((z>>>1)^-(z&1)))<<16>>16;o[i]=v;k++}}
 return o
}
// Fetch and unpack. Resolves to false where that is not possible, and the
// simpler figures stay.
export async function awaken(url,{small=false,plain=false}={}){
 try{
  if(typeof DecompressionStream==='undefined')throw Error('no streams')
  const r=await fetch(url);if(!r.ok)throw Error(r.status)
  const all=await r.arrayBuffer(),size=new DataView(all).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,size)))
  const geo=new Uint8Array(await new Response(new Blob([new Uint8Array(all,4+size,head.geo)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),pics=4+size+head.geo
  for(const c of head.clips)loops.set(c.id,{...c,q:grow(geo,c.q),x:grow(geo,c.x)})
  const skin=async ([at,n],srgb,half)=>{
   const blob=new Blob([new Uint8Array(all,pics+at,n)],{type:'image/webp'});let b=await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'})
   if(half){const s=await createImageBitmap(b,{resizeWidth:b.width>>1,resizeHeight:b.height>>1,resizeQuality:'high',premultiplyAlpha:'none'});b.close();b=s}
   const t=new T.Texture(b);t.flipY=false;t.premultiplyAlpha=false;t.anisotropy=srgb?4:1;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t
  }
  for(const p of head.people){
   const P=grow(geo,p.p),pos=new Float32Array(P.length);for(let i=0;i<P.length;i++)pos[i]=P[i]*p.scale
   const attributes={position:new T.BufferAttribute(pos,3),normal:new T.BufferAttribute(Int8Array.from(grow(geo,p.n)),3,true),uv:new T.BufferAttribute(Uint16Array.from(grow(geo,p.u)),2,true),joints:new T.BufferAttribute(Uint8Array.from(grow(geo,p.j)),4),weights:new T.BufferAttribute(Uint8Array.from(grow(geo,p.w)),4,true)}
   const n=p.parents.length,rq=new Float32Array(n*4),rp=new Float32Array(n*3),lp=new Float32Array(n*3),lq=new Float32Array(n*4)
   p.rest.forEach((r,i)=>{rp.set(r.slice(0,3),i*3);rq.set(r.slice(3),i*4)})
   const back=[0,0,0,1]
   p.parents.forEach((k,i)=>{if(k<0){lq.set(rq.slice(0,4),0);lp.set(rp.slice(0,3),0);return}for(let j=0;j<3;j++)back[j]=-rq[k*4+j];back[3]=rq[k*4+3];turned(lp,i*3,back,0,rp[i*3]-rp[k*3],rp[i*3+1]-rp[k*3+1],rp[i*3+2]-rp[k*3+2]);mul(lq,i*4,back,0,rq,i*4)})
   kinds.set(p.id,{id:p.id,beast:p.beast,names:p.names,parents:p.parents,n,rq,rp,lp,lq,hip:rp[1],attributes,lods:p.lods.map(l=>{const a=Uint16Array.from(grow(geo,l),v=>v&65535);return new T.BufferAttribute(a,1)}),map:await skin(p.c,true,small),bump:!plain&&p.b?await skin(p.b,false,false):null})
  }
  const G=head.gun,gp=grow(geo,G.p),gc=grow(geo,G.c);life.gun={attributes:{position:new T.BufferAttribute(Float32Array.from(gp,v=>v/40000),3),normal:new T.BufferAttribute(Int8Array.from(grow(geo,G.n)),3,true),color:new T.BufferAttribute(Float32Array.from(gc,v=>(v/255)**2),3)},lods:G.lods.map(x=>new T.BufferAttribute(Uint16Array.from(grow(geo,x),v=>v&65535),1))}
  life.ready=true
 }catch(e){life.failed=true;console.warn('People stay simple: '+e.message)}
 return life.ready
}

// One body: turns of the bones in the frame of the figure, +z ahead.
export function newFrame(kind){
 const n=kind.n;return {kind,n,q:new Float32Array(n*4),p:new Float32Array(n*3),l:new Float32Array(n*4),add:new Map(),root:[0,kind.hip,0],old:new Float32Array(n*4),oldp:[0,0,0],fade:0,x:0,y:0,z:0,yaw:0,tint:[1,1,1],veil:[1,1,1],size:1}
}
const A=new Float32Array(4),C=new Float32Array(4),xA=[0,0,0]
// Read a loop at `phase` from 0 to 1; weight 1 replaces what was there.
export function read(f,clip,phase,weight=1){
 const c=loops.get(clip);if(!c||weight<=0)return c
 const s=((phase%1)+1)%1*c.n,a=floor(s)%c.n,b=(a+1)%c.n,t=s-floor(s),q=c.q,l=f.l
 for(let k=0;k<B;k++){
  const i=(a*B+k)*4,j=(b*B+k)*4;let d=q[i]*q[j]+q[i+1]*q[j+1]+q[i+2]*q[j+2]+q[i+3]*q[j+3]<0?-t:t,u=1-t
  for(let h=0;h<4;h++)A[h]=q[i+h]*u+q[j+h]*d
  const m=1/hypot(A[0],A[1],A[2],A[3]);for(let h=0;h<4;h++)A[h]*=m
  if(weight>=1)l.set(A,k*4);else lean(l,k*4,A,0,weight)
 }
 // The hips ride at the height this body's legs give them.
 const k=f.kind.hip/(clip[0]==='f'?.917:.895)/8192
 for(let h=0;h<3;h++){const v=(c.x[a*3+h]*(1-t)+c.x[b*3+h]*t)*k;f.root[h]=weight>=1?v:f.root[h]+(v-f.root[h])*weight}
 return c
}
export const calm=f=>{f.l.set(f.kind.lq);f.root[0]=f.root[2]=0;f.root[1]=f.kind.hip}
// Turn bone k, and all it carries, in the frame of the figure.
export const bend=(f,k,x,y,z,a)=>{if(abs(a)<.0005)return;const q=axis(x,y,z,a),o=f.add.get(k);if(o)mul(o,0,q,0,o.slice(),0);else f.add.set(k,q)}
const xy=[0,0,0]
export function pose(f){
 const {kind,q,p,l,n}=f,{parents,lp}=kind
 for(let k=0;k<n;k++){
  const u=parents[k];if(u<0){q.set(l.subarray(k*4,k*4+4),k*4);p[k*3]=f.root[0];p[k*3+1]=f.root[1];p[k*3+2]=f.root[2]}
  else{mul(q,k*4,q,u*4,l,k*4);turned(xy,0,q,u*4,lp[k*3],lp[k*3+1],lp[k*3+2]);p[k*3]=p[u*3]+xy[0];p[k*3+1]=p[u*3+1]+xy[1];p[k*3+2]=p[u*3+2]+xy[2]}
  const e=f.add.get(k);if(e){C.set(q.subarray(k*4,k*4+4));mul(q,k*4,e,0,C,0)}
 }
 f.add.clear()
}
// Places of the bones again from their turns, after some were changed.
function settle(f,from=1){
 const {kind,q,p,n}=f,{parents,lp}=kind
 for(let k=from;k<n;k++){const u=parents[k];turned(xy,0,q,u*4,lp[k*3],lp[k*3+1],lp[k*3+2]);p[k*3]=p[u*3]+xy[0];p[k*3+1]=p[u*3+1]+xy[1];p[k*3+2]=p[u*3+2]+xy[2]}
}
// Two-bone reach: shoulder or hip `a`, its end at x,y,z, the joint between
// them pushed towards the pole. Bones point along their own +x and fold
// about their own z.
export function reach(f,a,x,y,z,px,py,pz,weight=1){
 const {q,p,kind}=f,b=a+1,c=a+2,i=a*3,l1=hypot(kind.lp[b*3],kind.lp[b*3+1],kind.lp[b*3+2]),l2=hypot(kind.lp[c*3],kind.lp[c*3+1],kind.lp[c*3+2])
 let dx=x-p[i],dy=y-p[i+1],dz=z-p[i+2],l=hypot(dx,dy,dz)||1e-4;dx/=l;dy/=l;dz/=l;l=min(l,(l1+l2)*.998);l=max(l,abs(l1-l2)+.02)
 const u=(l1*l1-l2*l2+l*l)/(2*l),h=sqrt(max(0,l1*l1-u*u));let k=px*dx+py*dy+pz*dz;px-=k*dx;py-=k*dy;pz-=k*dz;k=1/(hypot(px,py,pz)||1);px*=k;py*=k;pz*=k
 const ax=(dx*u+px*h)/l1,ay=(dy*u+py*h)/l1,az=(dz*u+pz*h)/l1,bx=(dx*l-ax*l1)/l2,by=(dy*l-ay*l1)/l2,bz=(dz*l-az*l1)/l2
 // The fold runs about d x pole.
 const nx=dy*pz-dz*py,ny=dz*px-dx*pz,nz=dx*py-dy*px
 frame(A,0,ax,ay,az,nx,ny,nz);lean(q,a*4,A,0,weight);frame(A,0,bx,by,bz,nx,ny,nz);lean(q,b*4,A,0,weight)
 settleLimb(f,a)
}
function settleLimb(f,a){
 const {kind,q,p}=f,{lp}=kind
 for(let k=a+1;k<a+4&&k<f.n;k++){const u=kind.parents[k];if(u<a)break;turned(xy,0,q,u*4,lp[k*3],lp[k*3+1],lp[k*3+2]);for(let h=0;h<3;h++)p[k*3+h]=p[u*3+h]+xy[h]}
}
// Hand or foot k held at a fixed turn from its rest pose.
export function hold(f,k,turn,weight=1){const rq=f.kind.rq;mul(A,0,turn,0,rq,k*4);lean(f.q,k*4,A,0,weight);settleLimb(f,k-2)}
// Hand or foot k as it sat on its limb in the loop.
export function follow(f,k){const u=f.kind.parents[k];mul(f.q,k*4,f.q,u*4,f.l,k*4);settleLimb(f,k-2)}
// A joint, or a point fixed to bone k, in the world.
export function point(f,k,out,x=0,y=0,z=0){
 const {q,p}=f;let X=p[k*3],Y=p[k*3+1],Z=p[k*3+2];if(x||y||z){mulc(A,0,q,k*4,f.kind.rq,k*4);turned(xy,0,A,0,x,y,z);X+=xy[0];Y+=xy[1];Z+=xy[2]}
 const s=sin(f.yaw),c=cos(f.yaw),m=f.size;return out.set(f.x+(X*c+Z*s)*m,f.y+Y*m,f.z+(Z*c-X*s)*m)
}
// Remember the present pose and slip out of it over the next moments.
export const ease=(f,t=.3)=>{f.old.set(f.q);f.oldp=[f.p[0],f.p[1],f.p[2]];f.fade=1;f.pace=1/t}
export function soften(f,dt){
 if(f.fade<=0)return;const w=f.fade*f.fade*(3-2*f.fade);for(let k=0;k<f.n;k++)lean(f.q,k*4,f.old,k*4,w);for(let h=0;h<3;h++)f.p[h]+=(f.oldp[h]-f.p[h])*w
 settle(f);f.fade-=dt*f.pace
}

const V=T.Vector3,v1=new V(),v2=new V(),v3=new V(),v4=new V()
// The thirteen joints the mission aims at and lets fall (see crew.js). The
// figure's left hand lies at +x, where that list has its second of each pair.
const JB=[HED,RUA,LUA,RFA,LFA,RHA,LHA,RTH,LTH,RCA,LCA,RFO,LFO]
export function joints(f,out){JB.forEach((k,i)=>i?point(f,k,out[i]):point(f,HED,out[0],0,.085,.02));return out}
const basis=(o,i,left,up)=>{ // turn from +x left, +y up
 v3.copy(left).normalize();v4.crossVectors(v3,up).normalize();frame(o,i,v3.x,v3.y,v3.z,v4.x,v4.y,v4.z)
}
const Rp=new Float32Array(4),Rc=new Float32Array(4),Rh=new Float32Array(4),swing=new T.Quaternion(),rest=new V(),now=new V()
// The whole body from those joints, in the world. Joint chains keep the side
// they folded to, so that nothing spins in a fall.
export function drape(f,J,ground=-1e9){
 const {q,kind}=f,{rq,rp}=kind,at=(k,o)=>o.set(rp[k*3],rp[k*3+1],rp[k*3+2])
 f.x=f.y=f.z=f.yaw=0
 const hip=v1.addVectors(J[7],J[8]).multiplyScalar(.5).clone(),top=v2.addVectors(J[1],J[2]).multiplyScalar(.5).clone(),up=top.clone().sub(hip)
 const turn=(R,l,r,a,b)=>{ // from the rest pose
  const left0=at(l,new V()).sub(at(r,new V())),up0=at(LUA,new V()).add(at(RUA,new V())).sub(at(LTH,new V())).sub(at(RTH,new V()))
  basis(A,0,left0,up0);basis(C,0,v1.subVectors(J[a],J[b]),up);mulc(R,0,C,0,A,0)
 }
 turn(Rp,LTH,RTH,8,7);turn(Rc,LUA,RUA,2,1)
 const put=(k,R)=>mul(q,k*4,R,0,rq,k*4),mix=t=>{Rh.set(Rp);lean(Rh,0,Rc,0,t);return Rh}
 put(PEL,Rp);put(SPI,mix(.25));put(SP1,mix(.6));put(SP2,Rc);put(LCL,Rc);put(RCL,Rc)
 f.p[0]=hip.x+(rp[0]-(rp[LTH*3]+rp[RTH*3])/2);f.p[1]=hip.y+rp[1]-rp[LTH*3+1];f.p[2]=hip.z;settle(f)
 // Neck and head lean towards where the head has gone.
 rest.set(0,rp[HED*3+1]+.085-rp[NEC*3+1],rp[HED*3+2]+.02-rp[NEC*3+2]).normalize();now.set(J[0].x-f.p[NEC*3],J[0].y-f.p[NEC*3+1],J[0].z-f.p[NEC*3+2]).normalize()
 turned(xy,0,Rc,0,rest.x,rest.y,rest.z);swing.setFromUnitVectors(rest.set(xy[0],xy[1],xy[2]),now);const sw=[swing.x,swing.y,swing.z,swing.w];mul(Rh,0,sw,0,Rc,0);C.set(Rc);lean(C,0,Rh,0,.55);put(NEC,C);put(HED,Rh)
 f.hinge??=[]
 for(const [a,i,R] of [[LUA,2,Rc],[RUA,1,Rc],[LTH,8,Rp],[RTH,7,Rp]]){
  const S=J[i],E=J[i+2],H=J[i+4],x1=v1.subVectors(E,S).normalize(),x2=v2.subVectors(H,E).normalize(),z=new V().crossVectors(x2,x1)
  let h=f.hinge[a];if(!h){turned(xy,0,R,0,1,0,0);mul(A,0,R,0,rq,a*4);turned(xy,0,A,0,0,0,1);h=f.hinge[a]=new V(xy[0],xy[1],xy[2])}
  if(z.dot(h)<0)z.negate();z.addScaledVector(h,.12).addScaledVector(x1,-z.dot(x1)).normalize();h.copy(z)
  const e=z.dot(x1);z.addScaledVector(x1,-e).normalize();frame(q,a*4,x1.x,x1.y,x1.z,z.x,z.y,z.z);z.addScaledVector(x2,-z.dot(x2)).normalize();frame(q,a*4+4,x2.x,x2.y,x2.z,z.x,z.y,z.z)
  mul(q,a*4+8,q,a*4+4,f.l,a*4+8);if(a>=LTH)mul(q,a*4+12,q,a*4+8,f.l,a*4+12)
 }
 settle(f)
 // Nothing sinks into the floor.
 if(ground>-1e8){let low=9;for(const [k,r] of [[HED,.06],[SP2,.1],[PEL,.1],[LFA,.04],[RFA,.04],[LHA,.03],[RHA,.03],[LCA,.055],[RCA,.055],[LFO,.05],[RFO,.05]])low=min(low,f.p[k*3+1]-r-ground);if(low<0||low<.08&&low>0)for(let k=0;k<f.n;k++)f.p[k*3+1]-=low}
}

// Every body of one kind is one drawing per level of detail. The bones go
// into a texture with a row for each body.
export function stage(scene,{lite=false}={}){
 const group=new T.Group();group.name='People';scene.add(group)
 const data=new Float32Array(COLS*ROWS*4),bones=new T.DataTexture(data,COLS,ROWS,T.RGBAFormat,T.FloatType);bones.needsUpdate=true
 const casts=new T.Group(),uniform={value:bones},meshes=new Map();let rows=0
 const head=`attribute float slot;attribute vec4 joints,weights;uniform highp sampler2D bones;
  mat4 bone(float j){int x=int(j+.5)*3,y=int(slot+.5);vec4 a=texelFetch(bones,ivec2(x,y),0),b=texelFetch(bones,ivec2(x+1,y),0),c=texelFetch(bones,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
  `,skin='mat4 skin=weights.x*bone(joints.x)+weights.y*bone(joints.y)+weights.z*bone(joints.z)+weights.w*bone(joints.w);'
 function material(k){
  const foe=k.id==='foe',hair=/^(m08|m02|m07|m10|f|foe)/.test(k.id),plain=lite||!k.bump
  const m=lite?new T.MeshLambertMaterial({map:k.map}):new T.MeshStandardMaterial({map:k.map,normalMap:k.bump,roughness:foe?.62:.86,metalness:0});if(k.bump&&!lite)m.normalScale.set(.9,.9)
  if(hair&&!foe){m.alphaTest=.42;m.side=T.DoubleSide}
  m.onBeforeCompile=s=>{
   s.uniforms.bones=uniform
   s.vertexShader=head+'varying vec3 dye,veil;varying vec2 sleeve,sheet;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',skin+'vec3 objectNormal=mat3(skin)*normal;\n')
    .replace('#include <begin_vertex>',`vec3 transformed=(skin*vec4(position,1.)).xyz;{int y=int(slot+.5);dye=texelFetch(bones,ivec2(${COLS-2},y),0).rgb;veil=texelFetch(bones,ivec2(${COLS-1},y),0).rgb;}
     sheet=uv;vec2 arm=vec2(abs(position.x)-.21,position.y-1.428);sleeve=vec2(dot(arm,vec2(.721,-.693))/.286,dot(weights,vec4(equal(joints,vec4(7.)))+vec4(equal(joints,vec4(11.)))));`)
   s.fragmentShader='varying vec3 dye,veil;varying vec2 sleeve,sheet;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {vec3 c=diffuseColor.rgb*=1.16;${k.beast?'diffuseColor.rgb*=dye;':foe?`
     float band=smoothstep(.55,.75,sleeve.y)*smoothstep(.3,.33,sleeve.x)*(1.-smoothstep(.56,.59,sleeve.x));float l=dot(c,vec3(.3,.6,.1));
     diffuseColor.rgb=mix(c*dye,vec3(.42,.022,.018)*(.55+l*22.),band);`:`
     // Dye the cloth, not the hands: skin keeps one ratio of red to green.
     float g=c.g/max(c.r,.001),b=c.b/max(c.r,.001),flesh=smoothstep(.2,.3,g)*(1.-smoothstep(.62,.7,g))*(1.-smoothstep(.42,.55,b))*smoothstep(.06,.14,c.r);
     if(sheet.x<.5&&sheet.y<.6667)diffuseColor.rgb*=mix(dye,vec3(1.),flesh);
     else if(sheet.y<.6667){float white=smoothstep(.28,.42,c.b)*(1.-smoothstep(.1,.2,c.r-c.b));if(sheet.y<.56||sheet.x>.68)diffuseColor.rgb*=mix(vec3(1.),veil,white);}
     else if(c.b>.3)diffuseColor.rgb*=veil;`}}`)
  }
  m.customProgramCacheKey=()=>'life'+(k.beast?'b':foe?'f':'p')
  return m
 }
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,blending:T.NoBlending})
 depth.onBeforeCompile=s=>{s.uniforms.bones=uniform;s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',skin+'vec3 transformed=(skin*vec4(position,1.)).xyz;')};depth.customProgramCacheKey=()=>'life-depth'
 function kindMesh(k){
  const mat=material(k),list=k.lods.map((index,i)=>{
   const g=new T.InstancedBufferGeometry();for(const a in k.attributes)g.setAttribute(a,k.attributes[a]);g.setIndex(index);const slot=new T.InstancedBufferAttribute(new Float32Array(ROWS),1);slot.setUsage(T.DynamicDrawUsage);g.setAttribute('slot',slot);g.instanceCount=0
   const m=new T.Mesh(g,mat);m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;group.add(m);const c=new T.Mesh(g,depth);c.frustumCulled=false;c.matrixAutoUpdate=false;casts.add(c);return {g,slot,m,c,n:0}
  });meshes.set(k.id,list);return list
 }
 const Y=new Float32Array(4),R=new Float32Array(4)
 return {group,casts,bones,meshes,material,
  clear(){rows=0;for(const l of meshes.values())for(const o of l)o.n=0},
  // Hand the card one body; `far` picks the level of detail.
  show(f,far){
   if(rows>=ROWS)return;const {kind,q,p}=f,{rq,rp}=kind,list=meshes.get(kind.id)||kindMesh(kind),d=lite?far*1.8:far,o=list[min(list.length-1,d<9?0:d<24?1:d<55?2:3)],row=rows++,at=row*COLS*4,m=f.size
   o.slot.array[o.n++]=row;{const a=sin(f.yaw/2),b=cos(f.yaw/2),c=sin((f.nod||0)/2),d=cos((f.nod||0)/2),e=sin((f.turn||0)/2),g=cos((f.turn||0)/2);Y[0]=b*c*g+a*d*e;Y[1]=a*d*g-b*c*e;Y[2]=b*d*e-a*c*g;Y[3]=b*d*g+a*c*e}
   for(let k=0;k<f.n;k++){
    const i=k*4,j=k*3;mulc(A,0,q,i,rq,i);turned(xy,0,A,0,rp[j],rp[j+1],rp[j+2]);const X=p[j]-xy[0],U=p[j+1]-xy[1],Z=p[j+2]-xy[2];mul(R,0,Y,0,A,0);turned(xy,0,Y,0,X,U,Z)
    const [a,b,c,w]=R,e=at+k*12
    data[e]=(1-2*(b*b+c*c))*m;data[e+1]=2*(a*b-c*w)*m;data[e+2]=2*(a*c+b*w)*m;data[e+3]=f.x+xy[0]*m
    data[e+4]=2*(a*b+c*w)*m;data[e+5]=(1-2*(a*a+c*c))*m;data[e+6]=2*(b*c-a*w)*m;data[e+7]=f.y+xy[1]*m
    data[e+8]=2*(a*c-b*w)*m;data[e+9]=2*(b*c+a*w)*m;data[e+10]=(1-2*(a*a+b*b))*m;data[e+11]=f.z+xy[2]*m
   }
   data.set(f.tint,at+(COLS-2)*4);data.set(f.veil,at+(COLS-1)*4)
  },
  commit(){for(const l of meshes.values())for(const o of l){o.g.instanceCount=o.n;o.m.visible=o.c.visible=o.n>0;if(o.n)o.slot.needsUpdate=true}if(rows)bones.needsUpdate=true;return rows}
 }
}
