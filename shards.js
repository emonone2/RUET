import * as T from 'three'
// Panes of glass. A bullet drills a small hole with short cracks; the sixth
// cracks the pane from edge to edge, and the next one brings it down. The
// falling pieces fit together exactly like the pane they came from.
const V=T.Vector3,{random,min,max,abs,ceil,floor,hypot,PI,sqrt}=Math
const up=new V(0,1,0),none=new T.Matrix4().makeScale(0,0,0),CELLS=4,EACH=110
export const CRACK=6
// Very wide glazing is one mesh over several sheets, which fall one by one.
// The shader in glazing.js divides the pane in the same way.
const sheets=(w,h)=>[min(6,max(1,ceil(w/2.6))),min(2,max(1,ceil(h/3.4)))]

export function shards({scene,ground,ray,sounds,size}){
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,shininess:160,specular:0xffffff,emissive:0x04090a})
 // Sixteen shapes that tile a square of 4 by 4 cells, and tile onwards.
 const corner=[];for(let j=0;j<CELLS;j++)for(let i=0;i<CELLS;i++)corner.push([sin(i*3.7+j*8.1)*.36,sin(i*6.3+j*2.9+1.7)*.36])
 function sin(x){const s=Math.sin(x*12.9898)*43758.5453;return (s-floor(s))*2-1}
 const at=(i,j)=>{const c=corner[(j%CELLS)*CELLS+i%CELLS];return [i+c[0],j+c[1]]}
 const pools=[]
 for(let j=0;j<CELLS;j++)for(let i=0;i<CELLS;i++){
  const p=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)].map(([x,y])=>[x-i-.5,y-j-.5]),v=[]
  // Both faces and the bright cut edge between them.
  const quad=z=>{for(const k of z>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])v.push(p[k][0],p[k][1],z)}
  quad(.5);quad(-.5)
  for(let k=0;k<4;k++){const a=p[k],b=p[(k+1)%4];v.push(...a,-.5,...b,-.5,...b,.5,...a,-.5,...b,.5,...a,.5)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals()
  // Clear faces, with the greenish light that gathers in a cut edge.
  g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:v.length/3},(_,k)=>k<12?[.3,.47,.5,.36]:[.6,.95,.86,.95]).flat(),4))
  const mesh=new T.InstancedMesh(g,mat,EACH);mesh.frustumCulled=false;mesh.visible=false;mesh.name='Broken glass'
  for(let k=0;k<EACH;k++)mesh.setMatrixAt(k,none)
  scene.add(mesh);pools.push({mesh,next:0,list:new Array(EACH).fill(null)})
 }
 const m=new T.Matrix4(),inv=new T.Matrix4(),q=new T.Quaternion(),a=new V(),b=new V(),c=new V(),s=new V()
 let tinkles=0,live=0
 function spawn(k,p,r,w,h,v,wait=0,turn=null,face=null){
  const pool=pools[k];let i=pool.next++%EACH
  // Take a free place first, then a piece that already lies on the ground.
  for(let t=0;t<EACH&&pool.list[i]&&!pool.list[i].rest;t++)i=pool.next++%EACH
  const o=pool.list[i]={p:p.clone(),r:r.clone(),w,h,v:v.clone(),t:turn||new V((random()-.5)*9,(random()-.5)*9,(random()-.5)*9),wait,face,rest:false,age:0,life:26+random()*10,floor:null,knocks:0,fresh:true}
  pool.mesh.visible=true;live++;return o
 }
 // Where the piece will land: a sill, a canopy, a car roof or the ground.
 const beneath=new V(0,-1,0)
 function landing(o){
  const low=ground(o.p.x,o.p.z)+.02,t=(o.v.y+sqrt(max(0,o.v.y*o.v.y+19.6*max(0,o.p.y-low))))/9.81
  a.set(o.p.x+o.v.x*t*.9,o.p.y,o.p.z+o.v.z*t*.9)
  const hit=ray.solidHit(a,beneath,max(.1,o.p.y-low))
  o.floor=max(ground(a.x,a.z)+.03,hit&&hit.normal.y>.7&&hit.point.y<o.p.y-.15?hit.point.y+.012:-9)
 }
 const crumb=(p,out,power)=>{const e=.012+random()*.03;spawn(floor(random()*16),p,q.setFromEuler(new T.Euler(random()*6,random()*6,random()*6)),e,e*(.7+random()*.6),b.copy(out).multiplyScalar(power*(.4+random())).add(c.set((random()-.5)*power,random()*power*.7,(random()-.5)*power)))}

 // The struck face in world space: its centre, two edges and the way out.
 function facing({mesh,index:i,normal,face},dir){
  let origin,u,v,out
  if(mesh.isInstancedMesh){
   mesh.getMatrixAt(i,m);m.premultiply(mesh.matrixWorld);const e=m.elements,axes=[0,4,8].map(k=>new V(e[k],e[k+1],e[k+2])),long=axes.map(x=>x.length())
   const area=[long[1]*long[2],long[0]*long[2],long[0]*long[1]],amount=axes.map((x,k)=>abs(x.dot(normal))/long[k]*area[k]),k=amount.indexOf(max(...amount)),sign=axes[k].dot(normal)<0?-1:1
   // The same directions as the texture coordinates of a box.
   u=(k===0?axes[2].clone().multiplyScalar(-sign):k===1?axes[0].clone():axes[0].clone().multiplyScalar(sign));v=k===1?axes[2].clone().multiplyScalar(-sign):axes[1].clone()
   out=axes[k].clone().multiplyScalar(sign);origin=new V(e[12],e[13],e[14]).addScaledVector(out,.5);out.normalize()
  }else{
   const g=mesh.geometry.attributes,f=floor(face.a/4)*4,corner=k=>new V().fromBufferAttribute(g.position,f+k).applyMatrix4(mesh.matrixWorld),p=[0,1,2,3].map(corner)
   u=p[1].clone().sub(p[0]);v=p[0].clone().sub(p[2]);origin=p[0].clone().add(p[3]).multiplyScalar(.5);out=new V().crossVectors(u,v).normalize()
  }
  if(out.dot(normal)<0&&!mesh.isInstancedMesh)out.negate()
  return {origin,u,v,out,w:u.length(),h:v.length()}
 }
 // Per-pane damage lives in three attributes read by the glass shader:
 // five holes, then the number of hits and the sheets that are gone.
 function record(h){
  const {mesh}=h,single=!mesh.isInstancedMesh,quad=single?floor(h.face.a/4)*4:0
  if(!mesh.userData.panes){
   mesh.geometry=mesh.geometry.clone()
   const n=single?mesh.geometry.attributes.position.count:mesh.count
   mesh.userData.panes=['breakA','breakB','breakC'].map(name=>{const data=new Float32Array(n*4),e=single?new T.BufferAttribute(data,4):new T.InstancedBufferAttribute(data,4);e.setUsage(T.DynamicDrawUsage);mesh.geometry.setAttribute(name,e);return e})
   marked.add(mesh)
  }
  const e=mesh.userData.panes,first=single?quad:h.index
  return {get:k=>e[k>>2].array[first*4+k%4],set(k,x){for(let j=0;j<(single?4:1);j++)e[k>>2].array[(first+j)*4+k%4]=x;e[k>>2].needsUpdate=true}}
 }
 const marked=new Set()
 function collapse(f,cell,nx,ny,at,dir,vehicle,drive){
  const w=f.w/nx,h=f.h/ny,x0=(cell%nx)*w,y0=floor(cell/nx)*h,area=w*h
  // Car windows are toughened and crumble; window panes fall in long blades.
  const grid=max(vehicle?.085:.2,sqrt(area/(vehicle?150:78))),cols=max(2,ceil(w/grid)),rows=max(2,ceil(h/(grid*(vehicle?1:1.35)))),cw=w/cols,ch=h/rows
  const x=f.u.clone().divideScalar(f.w),y=f.v.clone().divideScalar(f.h),r=new T.Quaternion().setFromRotationMatrix(inv.makeBasis(x,y,new V().crossVectors(x,y))),shift=floor(random()*4)
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const px=x0+(i+.5)*cw,py=y0+(j+.5)*ch,far=hypot(px-at.x,py-at.y)
   const p=f.origin.clone().addScaledVector(x,px-f.w/2).addScaledVector(y,py-f.h/2).addScaledVector(f.out,.012)
   // The bullet throws the pieces around it; the rest lose their hold as the
   // break runs outwards, tip off the frame and drop.
   const near=max(0,1-far/.55),v=f.out.clone().multiplyScalar(.35+random()*.75+near*(1+random()*2.2)).addScaledVector(x,(random()-.5)*.5+(px-at.x)*near*4).addScaledVector(y,(py-at.y)*near*4+near*random()*1.4)
   if(drive)v.add(drive)
   const tip=x.clone().multiplyScalar((random()-.25)*(1.2+2.5*near)).add(new V((random()-.5)*2.2,(random()-.5)*2.2,(random()-.5)*2.2).multiplyScalar(.35+near*2))
   spawn(((j+shift)%4)*4+i%4,p,r,cw,ch,v,far<.3?0:far*.075+random()*random()*(vehicle?.12:.42)+(random()<.05&&!drive?.5+random():0),tip,f.out)
  }
 }
 function hit(h,dir,drive){
  const f=facing(h,dir),e=record(h),uv=h.uv||new T.Vector2(.5,.5),[nx,ny]=sheets(f.w,f.h),cell=min(ny-1,floor(uv.y*ny))*nx+min(nx-1,floor(uv.x*nx)),gone=e.get(11)
  // Through a gap that is already open.
  if(gone>>cell&1)return true
  const k=min(99,e.get(10)+1),vehicle=h.mesh.material.name==='Vehicle glazing',at=new T.Vector2(uv.x*f.w,uv.y*f.h);e.set(10,k)
  if(k<=5||k===CRACK){const slot=min(k,5)-1;e.set(slot*2,max(.001,uv.x));e.set(slot*2+1,uv.y)}
  if(k<=CRACK){
   const p=h.point.clone().addScaledVector(f.out,.03)
   for(let j=0;j<(k<CRACK?4:16);j++)crumb(k<CRACK?p:p.clone().addScaledVector(f.u,(random()-.5)*min(1,.7/f.w)).addScaledVector(f.v,(random()-.5)*min(1,.7/f.h)),f.out,1.5)
   sounds('crack',h.point,k<CRACK?.6:1);if(k===CRACK)sounds('snap',h.point,.35)
   return false
  }
  e.set(11,gone|1<<cell);collapse(f,cell,nx,ny,at,dir,vehicle,drive);sounds('shatter',h.point,1)
  return true
 }
 function step(o,dt){
  if(o.wait>0){o.wait-=dt;return}
  if(o.floor===null)landing(o)
  o.age+=dt
  s.set(0,0,1).applyQuaternion(o.r)
  // Gravity, and air that resists a flat blade far more than one on edge.
  const across=o.v.dot(s);o.v.addScaledVector(s,-min(.5,.08*abs(across)*dt)*across);o.v.y-=9.81*dt;o.p.addScaledVector(o.v,dt)
  const spin=o.t.length();if(spin>.01)o.r.premultiply(q.setFromAxisAngle(a.copy(o.t).divideScalar(spin),spin*dt)).normalize()
  const reach=.42*hypot(o.w,o.h)*sqrt(max(0,1-s.y*s.y))+.003
  if(o.p.y-reach>o.floor)return
  o.p.y=o.floor+reach;const speed=-o.v.y
  if(speed>.9){
   if(tinkles<1&&o.knocks<2){tinkles=1;sounds(speed>3.5&&o.w>.12?'shatter':'drop',o.p,min(.5,speed*.06)*(.5+min(1,o.w*2)),'glass')}
   // A big piece that lands hard breaks again.
   if(speed>2.4&&max(o.w,o.h)>.1&&!o.knocks){
    const parts=max(o.w,o.h)>.3?4:2,ow=o.w,oh=o.h;o.w*=.55;o.h*=.55
    for(let j=0;j<parts;j++){const e=.22+random()*.3,n=spawn(floor(random()*16),a.set(o.p.x+(random()-.5)*ow,o.floor+.03,o.p.z+(random()-.5)*oh).clone(),o.r,ow*e,oh*e,b.set(o.v.x*.6+(random()-.5)*speed*.5,speed*(.12+random()*.22),o.v.z*.6+(random()-.5)*speed*.5));n.floor=o.floor;n.knocks=1}
   }
   o.knocks++;o.v.y=speed*(.12+random()*.16);o.v.x=o.v.x*.6+(random()-.5)*speed*.22;o.v.z=o.v.z*.6+(random()-.5)*speed*.22
   o.t.multiplyScalar(.5).add(a.set((random()-.5)*speed*2,(random()-.5)*speed,(random()-.5)*speed*2))
  }else{
   // Slide to a stop while the piece topples on to its broad side.
   o.v.y=0;const drag=Math.exp(-dt*7);o.v.x*=drag;o.v.z*=drag;o.t.multiplyScalar(Math.exp(-dt*12))
   b.copy(up).multiplyScalar(s.y<0?-1:1);const angle=s.angleTo(b)
   if(angle>.02){inv.identity();q.setFromUnitVectors(s,b);o.r.premultiply(new T.Quaternion().slerp(q,min(1,dt*(4+4*(1-angle/PI))/max(.3,angle)))).normalize()}
   else if(hypot(o.v.x,o.v.z)<.04)o.rest=true
  }
 }
 function draw(pool,i,o,k=1){pool.mesh.setMatrixAt(i,m.compose(o.p,o.r,s.set(o.w*k,o.h*k,.006*k)));pool.moved=true}
 return {hit,
  get active(){return live},
  list:()=>pools.flatMap(p=>p.list.filter(Boolean)),
  hits:(mesh,i)=>mesh.userData.panes?.[2].array[i*4+2]||0,
  gone:(mesh,i)=>mesh.userData.panes?.[2].array[i*4+3]||0,
  update(dt){
   if(!live)return
   dt=min(dt,.034);tinkles=max(0,tinkles-dt*14);live=0
   for(const pool of pools){
    let any=false
    for(let i=0;i<EACH;i++){
     const o=pool.list[i];if(!o)continue
     any=true;live++
     if(o.rest){
      o.life-=dt
      if(o.life<=0){pool.list[i]=null;pool.mesh.setMatrixAt(i,none);pool.moved=true}else if(o.life<1)draw(pool,i,o,o.life)
      continue
     }
     // Two short steps keep fast, spinning blades steady.
     if(o.wait>0&&!o.fresh){o.wait-=dt;continue}
     o.fresh=false;step(o,dt/2);if(!o.rest)step(o,dt/2);draw(pool,i,o)
    }
    pool.mesh.visible=any
    if(pool.moved){pool.mesh.instanceMatrix.needsUpdate=true;pool.moved=false}
   }
  },
  reset(){
   for(const mesh of marked)for(const e of mesh.userData.panes){e.array.fill(0);e.needsUpdate=true}
   for(const pool of pools){pool.list.fill(null);pool.next=0;pool.mesh.visible=false;for(let i=0;i<EACH;i++)pool.mesh.setMatrixAt(i,none);pool.mesh.instanceMatrix.needsUpdate=true}
   live=0
  }}
}
