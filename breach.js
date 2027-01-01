import * as T from 'three'
// What a bomb does to the campus. A wall is opened course by course: the part
// inside the blast goes, the rest of the wall is put back around the hole, and
// the broken edge shows its bricks. On open ground the turf is thrown out and
// a real pit is left in the earth. A restart puts everything back.
const V=T.Vector3,{random,min,max,abs,sqrt,hypot,sign,exp,cos,sin,PI}=Math
const up=new V(0,1,0),REACH=1.5,PITS=20
const CLAY=[0xa9583f,0x98472f,0xb96a4c,0x8a3f2a,0xc07a5c],EARTH=[0x5a3b22,0x6d492b,0x49301c,0x7d5734]
export function breaches({world,scene,marks,sounds,keep,hide,detach,paint,size,changed,blast,boards,glassy,tagOf,scraps,tin,leaf,lean,quake,ground,shard,sheet,splinter,panels,hidden,removed,movers}){
 const {finish,solid,blockers}=world,ray=world.ballistics
 const m=new T.Matrix4(),q=new T.Quaternion(),back=new T.Quaternion(),a=new V(),b=new V(),c3=new V(),color=new T.Color()
 const brick=scraps(new T.BoxGeometry(),new T.MeshLambertMaterial(),330),lump=scraps(new T.DodecahedronGeometry(.5,0),new T.MeshLambertMaterial(),240)
 const shake=k=>new V((random()-.5)*k,(random()-.5)*k,(random()-.5)*k)
 const pick=l=>l[random()*l.length|0]

 // Spare parts of each surface, which stand in for the cut wall.
 const spares=new Map(),EACH=8000
 function spare(g,mat){
  const key=g.uuid+mat.uuid;let mesh=spares.get(key);if(mesh)return mesh
  mesh=new T.InstancedMesh(g,mat,EACH);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.name='Broken walls';mesh.userData.spare=true
  mesh.setColorAt(0,color.set(0xffffff));mesh.boundingSphere=new T.Sphere(new V(0,0,-180),900);scene.add(mesh);ray.add(mesh)
  mesh.count=0;spares.set(key,mesh);return mesh
 }
 const of=new Map();for(const [mesh] of world.tiles)if(!of.has(mesh.geometry))of.set(mesh.geometry,mesh.material)
 // Made in advance, so their shaders are ready before the first bomb.
 for(const [mesh] of world.tiles)if(/Box|Cylinder/.test(mesh.geometry.type)&&!mesh.material.transparent&&!mesh.material.alphaTest)spare(mesh.geometry,mesh.material)
 function build(g,mat,centre,turn,w,h,d,tint){
  const mesh=spare(g,mat);if(mesh.count>=EACH)return -1
  const i=mesh.count++;mesh.visible=true;mesh.setMatrixAt(i,m.compose(centre,turn,c3.set(w,h,d)));mesh.instanceMatrix.addUpdateRange(i*16,16);mesh.instanceMatrix.needsUpdate=true
  mesh.setColorAt(i,color.set(tint));mesh.instanceColor.addUpdateRange(i*3,3);mesh.instanceColor.needsUpdate=true;ray.moved(mesh,i);return i
 }
 const dim=(hex,k)=>color.set(hex).multiplyScalar(k).getHex()

 // Cut the sphere (c, R) out of one box. Returns the volume that was lost.
 function cut(mesh,i,c,R,n,loose){
  const P=new V(),turn=new T.Quaternion(),Z=new V();mesh.getMatrixAt(i,m);m.decompose(P,turn,Z)
  const s=[abs(Z.x),abs(Z.y),abs(Z.z)];if(!s[0]||!s[1]||!s[2])return 0
  back.copy(turn).invert();const l=a.copy(c).sub(P).applyQuaternion(back).toArray()
  const d=hypot(...[0,1,2].map(k=>max(0,abs(l[k])-s[k]/2)));if(d>=R)return 0
  const r=sqrt(R*R-d*d);if(r<.2)return 0
  const axes=[new V(1,0,0),new V(0,1,0),new V(0,0,1)].map(x=>x.applyQuaternion(turn)),long=max(...s),tint=paint(mesh,i).getHex(),g=mesh.geometry
  // Small things are not cut, they fly.
  if(long<=1.3){
   if(P.distanceTo(c)>R*1.05)return 0
   if(loose.left-->0&&min(...s)>.01&&long>.06)fling(mesh,i,c,R,n,long)
   else hide(mesh,i)
   return 0
  }
  let t=s.indexOf(min(...s));const deep=s[t]>1.05
  if(deep)t=[0,1,2].sort((x,y)=>abs(axes[y].dot(n))-abs(axes[x].dot(n)))[0]
  const flat=abs(axes[t].y)>.7,rest=[0,1,2].filter(k=>k!==t).sort((x,y)=>abs(axes[x].y)-abs(axes[y].y)),[u,v]=rest
  const A=s[u]/2,B=s[v]/2,F=s[t]/2,side=sign(l[t])||1,D=deep?min(.85,r*.62):2*F
  const t0=deep?(side>0?F-D:-F):-F,t1=deep?(side>0?F:-F+D):F
  const piece=(g,mat,tint,u0,u1,v0,v1,w0,w1)=>{
   if(u1-u0<.012||v1-v0<.012||w1-w0<.004)return
   const at=[],e=[];at[u]=(u0+u1)/2;at[v]=(v0+v1)/2;at[t]=(w0+w1)/2;e[u]=u1-u0;e[v]=v1-v0;e[t]=w1-w0
   build(g,mat,b.fromArray(at).applyQuaternion(turn).add(P).clone(),turn,...e,tint)
  }
  const own=(...e)=>piece(g,mesh.material,tint,...e),sooty=(k,...e)=>piece(g,mesh.material,dim(tint,k),...e)
  // A wall is made of brick, a slab of concrete. Sheets and bars have no core.
  const core=s[t]>.085&&min(s[u],s[v])>.35&&(mesh.castShadow||mesh.name==='Broken walls'),inner=flat?finish.slabs:finish.masonry,stuff=of.get(inner)
  const wide=r+.75,U0=max(-A,l[u]-wide),U1=min(A,l[u]+wide),V0=max(-B,l[v]-wide),V1=min(B,l[v]+wide)
  own(-A,U0,-B,B,-F,F);own(U1,A,-B,B,-F,F);own(U0,U1,-B,V0,-F,F);own(U0,U1,V1,B,-F,F)
  if(deep)side>0?own(U0,U1,V0,V1,-F,t0):own(U0,U1,V0,V1,t1,F)
  const H=flat?.24:.198,rows=max(1,Math.round((V1-V0)/H)),h=(V1-V0)/rows,bite=deep?0:min(.03,s[t]*.16)
  let lost=0
  for(let j=0;j<rows;j++){
   const v0=V0+j*h,v1=v0+h,off=abs((v0+v1)/2-l[v]),span=off<r?sqrt(r*r-off*off):0
   if(off>=r+.55||!core&&!span){own(U0,U1,v0,v1,t0,t1);continue}
   const half=()=>span?max(.06,span*(.84+random()*.26)):0
   let from=max(U0,l[u]-half()),to=min(U1,l[u]+half())
   if(!core){own(U0,from,v0,v1,t0,t1);own(to,U1,v0,v1,t0,t1);lost+=(to-from)*h*D;continue}
   // Away from the hole: painted wall, soot, bare brick, then nothing.
   const bare=()=>span?.1+random()*.3:r*(.3+random()*.45)*max(0,1-(off-r)/.45),x0=max(U0,from-bare()),x1=min(U1,to+bare()),y0=max(U0,x0-.16-random()*.3),y1=min(U1,x1+.16+random()*.3)
   own(U0,y0,v0,v1,t0,t1);sooty(.5+random()*.22,y0,x0,v0,v1,t0,t1);sooty(.5+random()*.22,x1,y1,v0,v1,t0,t1);own(y1,U1,v0,v1,t0,t1)
   const w0=deep&&side<0?t0+.03:t0+bite,w1=deep&&side>0?t1-.03:t1-bite,tone=()=>dim(0xffffff,.5+random()*.5)
   if(span){piece(inner,stuff,tone(),x0,from,v0,v1,w0,w1);piece(inner,stuff,tone(),to,x1,v0,v1,w0,w1);lost+=(to-from)*h*D}
   else piece(inner,stuff,tone(),x0,x1,v0,v1,w0,w1)
   // Half bricks left sticking out of the edge.
   if(span&&!flat&&random()<.75){const e=.07+random()*.11,y=v0+(random()*3|0)*h/3;random()<.5?piece(inner,stuff,tone(),from,min(to,from+e),y,y+h/3,w0+.02,w1-.02-random()*.3*(w1-w0)):piece(inner,stuff,tone(),max(from,to-e),to,y,y+h/3,w0+.02+random()*.3*(w1-w0),w1-.02)}
  }
  if(deep&&core){
   // A thick wall is not pierced: its brick core lies open.
   const e=.05,w0=side>0?t0:t1-e,u0=max(-A,l[u]-r*1.1),u1=min(A,l[u]+r*1.1),v0=max(-B,l[v]-r*1.1),v1=min(B,l[v]+r*1.1);piece(inner,stuff,dim(0xffffff,.55),u0,u1,v0,v1,w0,w0+e)
   for(let j=0;j<46;j++){const k=random()*6.283,o=r*sqrt(random()),x=l[u]+o*cos(k),y=l[v]+Math.round(o*sin(k)/.066)*.066,w=.1+random()*.16,z=(.05+random()*.3)*(.25+.75*o/r);if(abs(x)<A-w&&abs(y)<B-.07)side>0?piece(inner,stuff,dim(0xffffff,.45+random()*.5),x-w/2,x+w/2,y,y+.066,t0,t0+e+z):piece(inner,stuff,dim(0xffffff,.45+random()*.5),x-w/2,x+w/2,y,y+.066,t1-e-z,t1)}
  }
  if(flat&&core&&!deep&&P.y>.3)for(let j=-3;j<=3;j++){
   // Reinforcing bars stay behind in a pierced slab.
   const x=l[u]+j*r*.28+random()*.05,e=sqrt(max(0,r*r-(x-l[u])**2)),k=random();if(abs(x)<A){const bar=(y0,y1)=>piece(finish.generic,of.get(finish.generic),0x4d3024,x-.009,x+.009,max(-B,y0),min(B,y1),-.009,.009);bar(l[v]-e,l[v]-e*k*.7);bar(l[v]+e*(1-k)*.7,l[v]+e)}
  }
  hide(mesh,i)
  return core?lost:lost*.3
 }
 // Posts and rails: what the blast reaches goes, both ends stay.
 function snap(mesh,i,c,R,n,loose){
  const P=new V(),turn=new T.Quaternion(),Z=new V(),s=size(mesh,i),long=max(s.x,s.y,s.z),g=mesh.geometry;mesh.getMatrixAt(i,m);m.decompose(P,turn,Z)
  if(!Z.x||!Z.y)return
  if(long<=1.4||g.type!=='CylinderGeometry'||s.y<max(s.x,s.z)*1.5){if(P.distanceTo(c)<R+min(.4,long*.2))loose.left-->0&&long>.05&&long<2.2?fling(mesh,i,c,R,n,long):hide(mesh,i);return}
  const axis=up.clone().applyQuaternion(turn),at=a.copy(c).sub(P).dot(axis),d=a.copy(c).sub(P).addScaledVector(axis,-at).length()-s.x/2;if(d>=R)return
  const e=sqrt(R*R-max(0,d)**2)*.8,L=s.y/2;if(at-e>L||at+e<-L)return
  const tint=paint(mesh,i).getHex(),k=s.y/Z.y,end=(y0,y1)=>{if(y1-y0<.05)return -1;return build(g,mesh.material,P.clone().addScaledVector(axis,(y0+y1)/2),turn,Z.x,(y1-y0)/k,Z.z,tint)}
  hide(mesh,i);const low=end(-L,at-e-random()*.2),high=end(at+e+random()*.2,L)
  // A free-standing post that has lost its foot topples with all it carries.
  if(high>=0&&abs(axis.y)>.95&&P.y-L<.6&&s.x<.5&&s.y>1.8){
   const pool=spare(g,mesh.material),parts=[{mesh:pool,i:high}],foot=new V(P.x,max(.05,P.y+at),P.z),seen=new Set(),queue=[new V(P.x,P.y+L,P.z),new V(P.x,P.y+L*.3,P.z)]
   let held=false
   for(let k=0;k<queue.length&&k<26&&!held;k++)for(const o of ray.touching(queue[k],.18)){
    const id=o.mesh.id+' '+o.index;if(seen.has(id)||o.mesh===pool&&o.index===high||tagOf(o.mesh,o.index))continue
    const z=size(o.mesh,o.index),e=o.mesh.instanceMatrix.array,y=e[o.index*16+13];if(y<1)continue
    seen.add(id);const centre=new V(e[o.index*16+12],y,e[o.index*16+14])
    if(max(z.x,z.y,z.z)>3.4||hypot(centre.x-P.x,centre.z-P.z)>2.4){held=max(z.x,z.y,z.z)<9;continue}
    parts.push({mesh:o.mesh,i:o.index});queue.push(centre)
   }
   if(parts.length>24)return
   for(const p of parts)keep(p.mesh,p.i)
   const away=a.copy(P).sub(c).setY(0);if(away.length()<.05)away.copy(n).setY(0);if(away.length()<.05)away.set(1,0,0);away.normalize()
   for(const p of panels)if(p.visible&&hypot(p.position.x-P.x,p.position.z-P.z)<2.2&&p.position.y>1){p.visible=false;hidden.push(p)}
   lean({parts,at:P.clone().setY(1),blocks:[],kind:'post'},new V().crossVectors(up,away),foot,1.5-min(.2,foot.y*.1),.25)
  }
 }
 // Blast speed falls off with distance and with the size of the piece.
 function throwing(at,c,R,n,long){
  const v=a.copy(at).sub(c).addScaledVector(n,.25),d=v.length();v.divideScalar(d||1)
  return v.clone().multiplyScalar((4+random()*6.5)/(1+d/R*.6)/(1+long*.55)).addScaledVector(n,1+random()*2).add(new V(0,1.2+random()*2.4,0)).add(shake(1.6))
 }
 let decks=[]
 function fling(mesh,i,c,R,n,long){
  mesh.getMatrixAt(i,m);const at=new V().setFromMatrixPosition(m),o=detach(mesh,i,throwing(at,c,R,n,long));o.kind='stone';o.decks=decks
 }
 function masonry(c,R,n,volume,skin,flat){
  const total=min(125,10+volume*60|0),across=abs(n.y)>.9?new V(1,0,0):new V(n.z,0,-n.x).normalize(),high=new V().crossVectors(n,across)
  for(let j=0;j<total;j++){
   const k=random()*6.283,r=R*.9*sqrt(random()),at=c.clone().addScaledVector(across,r*cos(k)).addScaledVector(high,r*sin(k)).addScaledVector(n,(random()-.6)*.25)
   const v=throwing(at,c.clone().addScaledVector(n,-.35),R,n,.15);if(random()<.3)v.addScaledVector(n,-2*v.dot(n)*(.4+random()*.4))
   let o
   if(random()<(flat?.15:.68)){const e=random()<.4?.24:.07+random()*.12;o=brick(at,new V(e,.07,.11),v,pick(CLAY),0,'stone')}
   else{const e=.05+random()**2*.24;o=lump(at,new V(e,e*(.45+random()*.5),e*(.7+random()*.5)),v,flat?pick([0x9c968c,0x857f77,0xb0aaa0]):random()<.5?skin:0xb9ada0,0,'stone')}
   o.decks=decks
  }
 }
 // Walls that are thin enough can be walked through where they are open.
 const added=[]
 function open(c,R){
  for(const list of [blockers,solid])for(const o of [...list]){
   const w=o.max.x-o.min.x,d=o.max.z-o.min.z,k=w<d?'x':'z',e=k==='x'?'z':'x';if(min(w,d)>.9||o.distanceToPoint(c)>R*.6)continue
   const low=c.y-R*.85,top=c.y+R*.85;if(low>o.min.y+.5||top<min(1.5,o.max.y-.1))continue
   const half=R*.86,parts=[];if(c[e]-half>o.min[e]+.05){const p=o.clone();p.max[e]=c[e]-half;parts.push(p)}if(c[e]+half<o.max[e]-.05){const p=o.clone();p.min[e]=c[e]+half;parts.push(p)}
   if(list===solid&&top<o.max.y-.1){const p=o.clone();p.min.y=top;p.min[e]=max(o.min[e],c[e]-half);p.max[e]=min(o.max[e],c[e]+half);parts.push(p)}
   list.splice(list.indexOf(o),1);removed.push([list,o]);for(const p of parts){list.push(p);added.push([list,p])}
  }
 }

 // Pits in the earth. The turf and the road are left out over them (see
 // `pitted` in finishes.js) and a bowl of bare soil lies underneath.
 const pits=[],earth=new T.MeshLambertMaterial({map:finish.stoneMap,vertexColors:true,side:T.DoubleSide}),RINGS=17,TURNS=44
 const ragged=(p,k)=>1+.09*sin(k*3+p.seed)+.07*sin(k*7+p.seed*2.3)+.05*sin(k*13+p.seed*5)
 const level=(p,x,z)=>{const d=hypot(x-p.x,z-p.z);if(d>p.r*1.9)return 0;const o=d/p.r;return o<1?-p.depth*(1-o*o)+p.rim*exp(-(((o-1.08)/.2)**2)):p.rim*exp(-(((o-1.08)/.3)**2))}
 function pitAt(x,z){let low=0,high=0;for(const p of pits){const y=level(p,x,z);if(y<low)low=y;if(y>high)high=y}return low<-.02?low:high}
 const bowls=Array.from({length:PITS},()=>{
  const g=new T.BufferGeometry(),n=RINGS*(TURNS+1),index=[];for(const k of ['position','color','normal'])g.setAttribute(k,new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
  for(let j=0;j<RINGS-1;j++)for(let k=0;k<TURNS;k++){const i=j*(TURNS+1)+k,o=i+TURNS+1;index.push(i,i+1,o,i+1,o+1,o)}
  g.setIndex(index);const mesh=new T.Mesh(g,earth);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.name='Bomb pit';mesh.position.y=-9;scene.add(mesh);return mesh
 })
 function shape(p,mesh){
  const {position:P,color:C,uv}=mesh.geometry.attributes;let i=0
  for(let j=0;j<RINGS;j++)for(let k=0;k<=TURNS;k++,i++){
   const t=k%TURNS/TURNS*6.283,o=1.72*(j/(RINGS-1))**.9,r=o*p.r*(o>.9?1+(ragged(p,t)-1)*min(1,(o-.9)*3):1),x=p.x+r*cos(t),z=p.z+r*sin(t),rough=.5+.5*sin(x*9.1+p.seed)*sin(z*8.3+p.seed*3)
   const y=p.base+pitAt(x,z)+(rough-.5)*.05*min(1,o*2)+(o>1.35?-(o-1.35)*.24-.02*rough:0)
   P.setXYZ(i,x,y,z);uv.setXY(i,x*.9,z*.9)
   color.set(EARTH[2]).lerp(new T.Color(p.hard?0x77706a:EARTH[3]),min(1,o*.85+(rough-.5)*.3)).multiplyScalar((.42+.75*min(1,o*.9))*(.85+.3*rough));C.setXYZ(i,color.r,color.g,color.b)
  }
  P.needsUpdate=C.needsUpdate=uv.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.position.y=0
 }
 function dig(c,hard){
  const k=pits.length%PITS;if(pits.length>=PITS)return
  const p={x:c.x,z:c.z,r:hard?1.15+random()*.15:1.35+random()*.2,depth:hard?.34:.52,rim:hard?.07:.12,base:hard?.012:-.05,hard,seed:random()*9};pits.push(p)
  finish.pits.value[k].set(p.x,p.z,p.r*.96,1)
  pits.forEach((o,j)=>{if(o===p||hypot(o.x-p.x,o.z-p.z)<(o.r+p.r)*1.8)shape(o,bowls[j])})
  return p
 }
 function turf(c,hard,pit){
  const R=pit?.r||1.3
  for(const e of ray.near(c,R+1.2)){
   const s=e.mesh.instanceMatrix.array,x=s[e.index*16+12]-c.x,z=s[e.index*16+14]-c.z,z1=size(e.mesh,e.index);if(z1.y>1.6)continue
   if(hypot(x,z)<R*1.12)hide(e.mesh,e.index)
  }
  // The soil goes up in a cone and comes down around the pit.
  for(let j=0;j<(hard?34:62);j++){
   const k=random()*6.283,o=random()**.7,v=new V(cos(k)*(1+3.6*o),4.2+random()*6.2*(1-.45*o),sin(k)*(1+3.6*o)),e=.04+random()**2*.22
   lump(c.clone().add(new V(cos(k)*R*.5*o,.12,sin(k)*R*.5*o)),new V(e,e*.7,e*(.7+random()*.5)),v,hard?pick([0x4a4845,0x5d5a56,0x6b5a48]):pick(EARTH),0,'stone').decks=null
  }
  if(!hard)for(let j=0;j<5;j++)marks.leaves(c.clone().add(new V((random()-.5)*1.6,.5+random()*1.6,(random()-.5)*1.6)),12,0x7c9a45)
 }

 // Moving traffic: the live model is taken off the road and its burnt shell
 // rolls on, drops and burns out.
 const lost=[],charred=new T.MeshLambertMaterial({color:0x24201d,side:T.DoubleSide})
 function wreck(o,c){
  const w=o.clone(true),parent=o.parent;w.traverse(e=>{if(e.isMesh)glassy(e)||e.material.transparent?e.visible=false:e.material=charred});w.visible=true;parent.remove(o);parent.add(w)
  const box=new T.Box3().setFromObject(w),at=box.getCenter(new V()),v=(o.userData.speed||new V()).clone().multiplyScalar(.7);v.y=2.6
  const tag={kind:'bus',hits:99,wrecked:true,burn:{at:at.clone(),next:0,age:0,dead:true}};blast.burn(tag)
  const long=max(box.max.x-box.min.x,box.max.z-box.min.z),k=min(1.5,.6+long*.11)
  blast.boom(at.clone().setY(box.min.y+.9),up,k);for(let j=0;j<46;j++){const e=.1+random()*.4,p=new V(T.MathUtils.lerp(box.min.x,box.max.x,random()),box.min.y+.4+random()*(box.max.y-box.min.y),T.MathUtils.lerp(box.min.z,box.max.z,random()));sheet(p,new V(e,e*(.6+random()*.7),e),p.clone().sub(at).normalize().multiplyScalar(2+random()*5).add(new V(v.x,2+random()*4,v.z)),pick([0x2b2927,0x57524c,0x8f8b82]),0,'metal');if(j<26)shard(p,new V(.1,.1,.1),p.clone().sub(at).normalize().multiplyScalar(4).add(new V(v.x,2,v.z)),0xffffff,18,'glass')}
  lost.push({o,w,parent,v,floor:w.position.y,tag,off:at.sub(w.position),axis:shake(1).setY(0).normalize(),tilt:0,home:w.quaternion.clone()})
 }
 function roll(e,dt){
  const {w,v}=e;if(e.rest)return
  v.y-=9.81*dt;w.position.addScaledVector(v,dt)
  if(w.position.y<e.floor-.16){w.position.y=e.floor-.16;if(v.y<-1){sounds('fall',w.position,min(1,-v.y/4));v.y*=-.24}else v.y=0;v.x*=exp(-dt*9);v.z*=exp(-dt*9);if(hypot(...v.toArray())<.05)e.rest=true}
  v.x*=exp(-dt*1.4);v.z*=exp(-dt*1.4);e.tilt+=((w.position.y-e.floor)*.09+.02-e.tilt)*min(1,dt*6);w.quaternion.setFromAxisAngle(e.axis,e.tilt).multiply(e.home);e.tag.burn.at.copy(w.position).add(e.off)
 }

 const later=[]
 // A bomb goes off at `p` on a surface facing `n`. `h` is the part it met,
 // `on` the moving vehicle, `water` the pond.
 function bomb(p,n,{h=null,on=null,water=false}={}){
  const hard=p.hard;p=p.clone();p.hard=hard;n=n.clone().normalize()
  sounds('blast',p,1);quake(p,.8)
  if(water){blast.splash(p);return}
  if(on){wreck(on,p);return}
  // Level paving close to the lawn counts as ground.
  const low=p.y<.32&&ground(p.x,p.z)-pitAt(p.x,p.z)<.12,floor=low&&n.y>.7
  const found=ray.touching(p,REACH+.15),tags=new Set(),loose={left:46};let volume=0,skin=0xd8cdb8,hitWall=false,flat=abs(n.y)>.7
  decks=[]
  if(h&&!tagOf(h.mesh,h.index)){const t=paint(h.mesh,h.index).getHex();skin=t===0xffffff?0xcfc2ae:t}
  // First the pressure wave through the windows, then the walls themselves.
  blast.crack(p.clone().addScaledVector(n,.2),6.5)
  const c=p.clone().addScaledVector(n,-.12)
  for(const {mesh,index:i} of found){
   const tag=tagOf(mesh,i);if(tag){tags.add(tag);continue}
   if(mesh.geometry===finish.trunk||mesh.material.map===finish.bark){bark(mesh,i,p);continue}
   if(glassy(mesh)){
    mesh.getMatrixAt(i,m);const at=new V().setFromMatrixPosition(m),s=size(mesh,i);if(at.distanceTo(p)>REACH+.4*min(3,max(s.x,s.y,s.z)))continue
    hide(mesh,i);for(let j=0;j<7;j++){const e=.08+random()*.2;shard(at.clone().add(shake(.9)),new V(e,e,e),throwing(at,c,REACH,n,.1),0xffffff,20,'glass')}continue
   }
   if(mesh.geometry.type==='BoxGeometry'){const was=volume;volume+=cut(mesh,i,c,floor?REACH*.92:REACH,n,loose);if(volume>was+.02&&!floor)hitWall=true}
   else snap(mesh,i,c,REACH,n,loose)
  }
  for(const o of panels)if(o.visible&&o.position.distanceTo(p)<REACH+min(1.2,(o.geometry.parameters?.width||1)*.3)){o.visible=false;hidden.push(o)}
  boards.smash(new T.Box3().setFromCenterAndSize(p,new V(3,3,3)))
  // Where the pieces can come to rest, apart from the open ground.
  for(const s of [1.3,-1.3]){
   const from=p.clone().addScaledVector(n,s),d=ray.solidHit(from.setY(from.y+(flat?.6:0)),new V(0,-1,0),14)
   if(d&&d.normal.y>.7&&d.point.y>.3&&d.mesh.geometry.type==='BoxGeometry'){d.mesh.getMatrixAt(d.index,m);decks.push({y:d.point.y+.02,box:new T.Box3(new V(-.5,-.5,-.5),new V(.5,.5,.5)).applyMatrix4(m)})}
  }
  if(volume>.01)masonry(c,REACH,n,volume,skin,flat)
  if(hitWall&&!flat)open(p,REACH)
  let pit=null
  if(floor){pit=dig(p,p.hard);turf(p,p.hard,pit)}
  // Vehicles and machines within reach.
  for(const g of world.groups)if(!g.wrecked&&!tags.has(g)&&(g.kind==='car'||g.kind==='bus'||g.kind==='bike')&&hypot(g.at.x-p.x,g.at.z-p.z)<7&&blast.bounds(g).distanceToPoint(p)<1.7)tags.add(g)
  for(const g of world.groups)if(g.kind==='ac'&&!g.wrecked&&g.centre.distanceTo(p)<2.5)tags.add(g)
  let sheets=0,order=0
  for(const g of tags){
   if(g.wrecked)continue
   if(g.pedal)scatter(g,c)
   else if(g.kind==='car'||g.kind==='bus'||g.kind==='bike'){if(order++)later.push({g,time:.12*order});else blast.explode(g)}
   else if(g.kind==='ac'){g.hits=99;blast.hit(g,{point:g.centre})}
   else if(g.kind==='tin'&&!g.parts.every(o=>o.gone)&&sheets++<4){g.hits=5;const o=g.parts.find(o=>!o.gone),away=new V(g.at.x-p.x,0,g.at.z-p.z);if(away.length()<.1)away.copy(n).negate();tin(g,{point:p.clone(),normal:n,mesh:o.mesh,index:o.i},away.normalize())}
  }
  // Leaves are torn off by the blast, the closest sprigs completely.
  let cuts=0;for(const e of ray.near(p,3.4)){if(cuts++>26)break;const s=e.mesh.instanceMatrix.array;leaf(e,new V(s[e.index*16+12],s[e.index*16+13],s[e.index*16+14]),cuts<12)}
  blast.boom(p.clone().addScaledVector(n,.3),n,tags.size&&order?.6:.85,pit?(p.hard?'road':'earth'):hitWall||volume>.05?'wall':'')
  // Smoke goes on rising out of the hole.
  if(hitWall||volume>.05)blast.burn({kind:'hole',hits:0,front:n,burn:{at:p.clone().addScaledVector(n,-.25).add(new V(0,.35,0)),next:0,age:0,dead:true}})
  else if(pit)blast.burn({kind:'pit',hits:0,front:up,burn:{at:p.clone().setY(pitAt(p.x,p.z)+.1),next:0,age:0,dead:true}})
  changed()
 }
 function bark(mesh,i,p){
  const s=size(mesh,i),thick=min(s.x,s.z);mesh.getMatrixAt(i,m);const at=new V().setFromMatrixPosition(m)
  for(let j=0;j<7;j++)splinter(p.clone().add(shake(.3)),new V(.02,.08+random()*.22,.02),shake(7).add(new V(0,2.5,0)),0xd2ab78,0,'wood')
  if(thick<.24&&at.distanceTo(p)<REACH+.5)detach(mesh,i,at.clone().sub(p).normalize().multiplyScalar(3).add(new V(0,1.5,0))).kind='wood'
  else{const side=a.set(p.x-at.x,0,p.z-at.z).normalize().clone(),h=ray.solidHit(p.clone().addScaledVector(side,.7),side.negate(),2.5,(o,k)=>o!==mesh||k!==i);if(h)marks.mark(h.point,h.normal,min(1.1,thick*1.1),'scorch',mesh,i)}
  sounds('snap',p,.8)
 }
 // A bicycle has nothing to burn: its frame and wheels are thrown about.
 function scatter(g,c){
  g.wrecked=true;for(const o of g.parts){if(o.gone)continue;o.gone=true;const s=size(o.mesh,o.i),long=max(s.x,s.y,s.z);if(long<.05||random()<.25){hide(o.mesh,o.i);continue}o.mesh.getMatrixAt(o.i,m);detach(o.mesh,o.i,throwing(new V().setFromMatrixPosition(m),c,REACH,up,long)).kind='metal'}
  for(const box of g.blocks)for(const list of [solid,blockers]){const k=list.indexOf(box);if(k>=0){list.splice(k,1);removed.push([list,box])}}
 }
 return {bomb,pitAt,pits,
  state:()=>({pits:pits.length,pieces:[...spares.values()].reduce((n,s)=>n+s.count,0),lost:lost.length}),
  update(dt){
   for(let k=later.length-1;k>=0;k--)if((later[k].time-=dt)<=0){const {g}=later.splice(k,1)[0];if(!g.wrecked)blast.explode(g)}
   for(const e of lost)roll(e,dt)
  },
  // Called after the original parts are back in their places.
  reset(){
   for(const mesh of spares.values()){for(let i=0;i<mesh.count;i++)ray.moved(mesh,i,true);mesh.count=0;mesh.visible=false}
   brick.clear();lump.clear();later.length=0;decks=[]
   while(added.length){const [list,box]=added.pop(),k=list.indexOf(box);if(k>=0)list.splice(k,1);else{const j=removed.findIndex(r=>r[0]===list&&r[1]===box);if(j>=0)removed.splice(j,1)}}
   pits.length=0;for(const p of finish.pits.value)p.set(0,0,0,0);for(const o of bowls)o.position.y=-9
   for(const {o,w,parent} of lost){parent.remove(w);parent.add(o)}lost.length=0
   for(const g of world.groups)if(g.pedal)g.wrecked=false
  }}
}
