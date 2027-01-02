import * as T from 'three'
import {props,shape,pens,grainCode} from './props.js'
import {roomlight,lightCode,lightUniforms,HIGH} from './roomlight.js'
import {glassLight} from './glazing.js'
// Everything that stands, lies or hangs in the rooms, and how it gives way.
// Each thing knows its weight, the corners it can rest on and what it is made
// of. A bullet or a bomb gives it a push at the point where it is met; from
// there on it tips, slides, falls and breaks by the laws of a rigid body.
const V=T.Vector3,Q=T.Quaternion,M=T.Matrix4,{random,min,max,abs,exp,hypot,sqrt,PI,sin,cos,floor,sign}=Math
const jitter=k=>new V((random()-.5)*k,(random()-.5)*k,(random()-.5)*k),pick=l=>l[random()*l.length|0],none=new M().makeScale(0,0,0)
export const FLOOR=.07,CEIL=3.02
// What has a cable: it sparks when it is hit, and how many hits it takes.
const wired={monitor:2,laptop:2,tower:4,tower2:4,printer3d:4,psu:3,siggen:3,scope:2,multimeter:2,rack:9,copier:6,projector:2,powerbox:3,panel:4,smartboard:4,acunit:4,cooler:4,fridge:6,motor:8,motor2:7,lathe:12,drillpress:10,compressor:9,camera:1,fan:4,tube:1}
const screens=new Set(['monitor','laptop','smartboard']),light=new Set(['schoolchair','plasticchair','stool','carton','trash','officechair','armchair','kettle'])
// Hits until something comes apart or comes off the wall.
const strong={wood:5,plastic:4,metal:7,cloth:6,paper:3,screen:4,glass:1}
const dustOf={wood:0xb08a5c,plastic:0xc9c9c4,metal:0x8f959a,cloth:0xd8d4c8,paper:0xe9e3d2,screen:0x22252a,glass:0xdfe9ea},chipOf={wood:0x8a6238,plastic:0xb9b9b4,metal:0x6c7378,cloth:0xcfcabc,paper:0xe6dfca,screen:0x17191c,glass:0xcfe2e4}
export function rooms(houses,{scene,lite,blockers,solid,yards=[]}){
 const group=new T.Group();group.name='Rooms';group.matrixAutoUpdate=false;scene.add(group)
 // What stands in the open is drawn apart, in the light of the sun.
 const outside=new T.Group(),casts=new T.Group(),all=[...houses,...yards],kept=[];outside.name='Yards';outside.matrixAutoUpdate=false;outside.userData.moves=true;scene.add(outside)
 const draw=pens(group,lite),drawYard=pens(outside,lite,'yard'),drawShade=pens(casts,lite,'shadow'),sun=roomlight(),items=[],awake=new Set(),touched=new Set(),faulty=new Set(),dead=new Set(),removed=[],todo=[]
 let within=false,marks=null,sounds=()=>{},ground=()=>0,home=null,time=0,flash=0,hurt=null
 const a=new V(),b=new V(),c=new V(),d=new V(),e=new V(),q=new Q(),m=new M(),n=new M(),inv=new M(),one=new V(1,1,1)
 for(const h of all){
  h.items=[];h.bounds=h.cuts.reduce((r,[x0,z0,x1,z1])=>[min(r[0],x0),min(r[1],z0),max(r[2],x1),max(r[3],z1)],[1e9,1e9,-1e9,-1e9])
  h.rooms=h.rooms.map((r,i)=>r.rect?r:{rect:r.slice(0,4),kind:r[4],items:[],lamps:[],windows:[],ways:[],house:h,i})
  const doors=h.cuts.slice(h.rooms.length)
  h.doors=doors.map(([x0,z0,x1,z1])=>{const way={rect:[x0,z0,x1,z1],at:new V((x0+x1)/2,1.2,(z0+z1)/2),r:hypot(x1-x0,z1-z0)/2+1.1,rooms:[]};for(const r of h.rooms){const [a,b,c,d]=r.rect;if(x1>a-.06&&x0<c+.06&&z1>b-.06&&z0<d+.06){way.rooms.push(r);r.ways.push(way)}}return way})
 }
 // ---- putting things in place
 function put(room,id,x,y,z,turn=0,o={}){
  const s=shape(id),k=o.k||[1,1,1],it={s,id,room,p:new V(x,y,z),q:new Q().setFromAxisAngle(a.set(0,1,0),turn),k:new V(...k),tint:o.tint||[1,1,1],state:new Float32Array([o.power??1,o.screen||0,0,random()]),power:o.power??1,first:o.power??1,holes:null,hits:0,on:o.on||null,block:o.block||null,hang:!!s.hold,bodies:null,reach:s.reach*max(...k),m:new M(),lamp:null,wear:{},born:items.length}
  it.m.compose(it.p,it.q,it.k);it.centre=new V((s.box[0]+s.box[3])/2,(s.box[1]+s.box[4])/2,(s.box[2]+s.box[5])/2).multiply(it.k).applyQuaternion(it.q).add(it.p);it.span=hypot(s.box[3]-s.box[0],s.box[4]-s.box[1],s.box[5]-s.box[2])/2*max(...k)
  if(id==='tube'){it.lamp={x,z,long:abs(cos(turn))>.5,power:1,item:it};room.lamps.push(it.lamp)}
  if(id==='fan')it.spin=random()*6,it.speed=5.5+random()*2
  items.push(it);room.items.push(it);room.house.items.push(it);return it
 }
 const boxesOf=it=>it.boxes??=it.s.parts.map(p=>({c:new V((p.box[0]+p.box[3])/2,(p.box[1]+p.box[4])/2,(p.box[2]+p.box[5])/2).multiply(it.k),h:new V((p.box[3]-p.box[0])/2,(p.box[4]-p.box[1])/2,(p.box[5]-p.box[2])/2).multiply(it.k)}))
 // ---- bodies. `parts` move as one; `cuts` bound a broken piece.
 function body(it,parts,from,cuts=null){
  const s=it.s,k=it.k,pts=[],o={it,parts,cuts,holes:from?from.holes:it.holes,state:from?new Float32Array(from.state):it.state,v:new V(),w:new V(),rest:0,contacts:0,loud:0,age:0,near:from?.near||[]}
  let mass=0;for(const i of parts){mass+=s.parts[i].mass;const h=s.parts[i].hull;for(let j=0;j<h.length;j+=3)pts.push(new V(h[j],h[j+1],h[j+2]))}
  if(cuts){
   // Only what lies on this side of the break, and the corners of the break.
   const box=s.parts[parts[0]].box,all=[];for(const x of [0,3])for(const y of [1,4])for(const z of [2,5])all.push(new V(box[x],box[y],box[z]))
   const whole=(box[3]-box[0])*(box[4]-box[1])*(box[5]-box[2]);let set=all.map(v=>v.clone()),edges=[];for(let i=0;i<8;i++)for(const j of [1,2,4])if(!(i&j))edges.push([all[i],all[i|j]])
   for(const c of cuts){const side=v=>c[0]*v.x+c[1]*v.y+c[2]*v.z-c[3],more=[];for(const [u,w] of edges){const A=side(u),B=side(w);if(A*B<0)more.push(u.clone().lerp(w,A/(A-B)))}set=[...set.filter(v=>side(v)>=-1e-4),...more.filter(v=>cuts.every(c=>c[0]*v.x+c[1]*v.y+c[2]*v.z-c[3]>=-.02))]}
   if(set.length<4)return null
   pts.length=0;pts.push(...set);const lo=new V(9,9,9),hi=new V(-9,-9,-9);for(const v of set){lo.min(v);hi.max(v)}mass*=max(.06,min(1,(hi.x-lo.x)*(hi.y-lo.y)*(hi.z-lo.z)/whole))
  }
  for(const v of pts)v.multiply(k)
  const lo=new V(9,9,9),hi=new V(-9,-9,-9);for(const v of pts){lo.min(v);hi.max(v)}
  o.c=lo.clone().add(hi).multiplyScalar(.5)
  // The weight of a chair or a machine sits low, that of a slab in its middle.
  if(!cuts&&parts.length>1){o.c.set(0,0,0);let w=0;for(const i of parts){const p=s.parts[i],u=p.mass;o.c.addScaledVector(a.set((p.box[0]+p.box[3])/2,(p.box[1]+p.box[4])/2,(p.box[2]+p.box[5])/2).multiply(k),u);w+=u}o.c.divideScalar(w)}
  o.hull=pts.map(v=>v.sub(o.c));const h=hi.sub(lo).multiplyScalar(.5);o.half=h;o.size=h.length();o.m=mass
  const f=mass/3*1.1;o.I=new V(1/(f*(h.y*h.y+h.z*h.z)+1e-4),1/(f*(h.x*h.x+h.z*h.z)+1e-4),1/(f*(h.x*h.x+h.y*h.y)+1e-4))
  o.boxes=cuts?[{c:lo.add(h).sub(o.c),h}]:parts.map(i=>{const x=boxesOf(it)[i];return {c:x.c.clone().sub(o.c),h:x.h}})
  o.p=o.c.clone();o.q=new Q()
  if(from){o.q.copy(from.q);o.p.sub(from.c).applyQuaternion(from.q).add(from.p);o.v.copy(from.v).add(a.crossVectors(from.w,b.copy(o.p).sub(from.p)));o.w.copy(from.w)}
  else{o.q.copy(it.q);o.p.applyQuaternion(it.q).add(it.p)}
  return o
 }
 const turnI=(o,t)=>t.applyQuaternion(q.copy(o.q).invert()).multiply(o.I).applyQuaternion(o.q)
 function push(o,at,j){o.v.addScaledVector(j,1/o.m);o.w.add(turnI(o,c.copy(at).sub(o.p).cross(j)));const w=o.w.length();if(w>22)o.w.multiplyScalar(22/w);const v=o.v.length();if(v>24)o.v.multiplyScalar(24/v)}
 function stir(o){o.rest=0;const h=o.it.room.house;if(h.yard&&!awake.size)h.walls=null;awake.add(o)}
 const levelAt=(h,x,z)=>h.level(x,z)+ground(x,z)
 // Walls, pillars and trunks round a yard, without the things in it.
 const wallsOf=h=>{if(!h.walls){const own=new Set(h.items.map(i=>i.stop)),[x0,z0,x1,z1]=h.bounds;h.walls=solid.filter(b=>!own.has(b)&&b.max.x>x0&&b.min.x<x1&&b.max.z>z0&&b.min.z<z1&&b.max.y>.6&&b.min.y<2.2)}return h.walls}
 // A thing that stood still becomes a body. What stands on it comes along.
 function wake(it){
  touch(it);if(!it.bodies){it.bodies=[body(it,it.s.parts.map((_,i)=>i))];it.hang=false}
  for(const o of it.bodies)stir(o)
  if(!it.freed){it.freed=true;for(const other of it.room.items)if(other!==it&&!other.hang&&other.on===it&&!other.freed)wake(other)}
  return it.bodies[0]
 }
 function touch(it){if(touched.has(it))return;touched.add(it);it.was={p:it.p.clone(),q:it.q.clone()}}
 function clearWay(it){if(!it.block)return;for(const list of [solid,blockers]){const i=list.indexOf(it.block);if(i>=0){list.splice(i,1);removed.push([list,it.block])}}it.block=null}
 // ---- contact
 const away={n:new V(),pen:0,other:null}
 function inside(P,boxes,p,turn,vel){
  // How deep a corner sits in a box, and the shortest way out.
  a.copy(P).sub(p).applyQuaternion(q.copy(turn).invert());let hit=false
  for(const x of boxes){
   const dx=a.x-x.c.x,dy=a.y-x.c.y,dz=a.z-x.c.z,px=x.h.x-abs(dx),py=x.h.y-abs(dy),pz=x.h.z-abs(dz);if(px<0||pz<0||py<-.0||px<.002&&pz<.002)continue
   let best=py,ax=1;const thin=x.h.y<.06&&dy>-x.h.y;if(!thin){if(px<best-.012){best=px;ax=0}if(pz<best-.012){best=pz;ax=2}}
   if(best>.16&&!thin)continue
   b.set(0,0,0).setComponent(ax,sign([dx,thin?1:dy,dz][ax])||1).applyQuaternion(turn);if(!hit||best>away.pen){away.pen=best;away.n.copy(b);hit=true}
  }
  return hit
 }
 function bounds(o,P,out){
  const yard=o.it.room.house;if(yard.yard){
   const low=levelAt(yard,P.x,P.z);if(P.y<low)out(0,1,0,min(.2,low-P.y))
   for(const w of wallsOf(yard)){if(P.x<w.min.x||P.x>w.max.x||P.z<w.min.z||P.z>w.max.z||P.y<w.min.y||P.y>w.max.y)continue;const l=P.x-w.min.x,r=w.max.x-P.x,n=P.z-w.min.z,s=w.max.z-P.z,k=min(l,r,n,s);if(k<.4)k===l?out(-1,0,0,k):k===r?out(1,0,0,k):k===n?out(0,0,-1,k):out(0,0,1,k)}
   return
  }
  const [x0,z0,x1,z1]=o.it.room.rect;let low=FLOOR
  if(o.out||P.x<x0-.5||P.x>x1+.5||P.z<z0-.5||P.z>z1+.5){const g=o.it.room.house.cuts.some(([a,b,c,d])=>P.x>a&&P.x<c&&P.z>b&&P.z<d);low=g?FLOOR:ground(P.x,P.z)+.02}
  if(P.y<low)out(0,1,0,low-P.y)
  if(P.y>CEIL)out(0,-1,0,P.y-CEIL)
  // Through an open door a thing may slide on, otherwise the wall holds it.
  const open=(x,z)=>P.y<2.3&&o.it.room.ways.some(w=>x>w.rect[0]-.1&&x<w.rect[2]+.1&&z>w.rect[1]-.1&&z<w.rect[3]+.1)
  if(P.x<x0+.05&&P.x>x0-.6&&!open(P.x,P.z))out(1,0,0,x0+.05-P.x);else if(P.x>x1-.05&&P.x<x1+.6&&!open(P.x,P.z))out(-1,0,0,P.x-x1+.05)
  if(P.z<z0+.05&&P.z>z0-.6&&!open(P.x,P.z))out(0,0,1,z0+.05-P.z);else if(P.z>z1-.05&&P.z<z1+.6&&!open(P.x,P.z))out(0,0,-1,P.z-z1+.05)
 }
 const r=new V(),u=new V(),j=new V(),t=new V(),P=new V(),contacts=Array.from({length:40},()=>({r:new V(),n:new V(),pen:0,o:null}))
 function step(o,dt){
  o.v.y-=9.81*dt;const drag=exp(-dt*.25);o.v.multiplyScalar(drag);o.w.multiplyScalar(exp(-dt*(o.contacts>2?3.4:.5)))
  o.p.addScaledVector(o.v,dt);const w=o.w.length();if(w>1e-4)o.q.premultiply(q.setFromAxisAngle(a.copy(o.w).divideScalar(w),w*dt)).normalize()
  let count=0;const add=(x,y,z,pen,other=null)=>{if(count>=40)return;const k=contacts[count++];k.r.copy(r);k.n.set(x,y,z);k.pen=pen;k.o=other}
  for(const h of o.hull){
   r.copy(h).applyQuaternion(o.q);P.copy(r).add(o.p);bounds(o,P,add)
   for(const x of o.near){const bodies=x.bodies;if(!bodies){if(inside(P,boxesOf(x),x.p,x.q))add(away.n.x,away.n.y,away.n.z,away.pen,x)}
    else for(const y of bodies)if(y!==o&&!y.gone&&y.it!==o.it&&inside(P,y.boxes,y.p,y.q))add(away.n.x,away.n.y,away.n.z,away.pen,y)}
  }
  // Edges of a table under a flat thing: its own middle is a corner too.
  o.contacts=count;let hard=0,deep=0
  for(let round=0;round<3;round++)for(let i=0;i<count;i++){
   const k=contacts[i];u.crossVectors(o.w,k.r).add(o.v);const vn=u.dot(k.n);if(vn>=0)continue
   const other=k.o&&k.o.v?k.o:null;t.crossVectors(k.r,k.n);const spin=turnI(o,c.copy(t)).cross(k.r).dot(k.n),bounce=round===0&&vn<-.9?.22:0,jn=-(1+bounce)*vn/(1/o.m+spin)
   if(round===0&&-vn>hard){hard=-vn;o.at=P.copy(o.p).add(k.r).clone();o.met=k.o}
   push2(o,k.r,j.copy(k.n).multiplyScalar(jn))
   u.crossVectors(o.w,k.r).add(o.v).addScaledVector(k.n,-u.dot(k.n));const vt=u.length();if(vt>1e-4){u.divideScalar(vt);t.crossVectors(k.r,u);const spin2=turnI(o,c.copy(t)).cross(k.r).dot(u);push2(o,k.r,j.copy(u).multiplyScalar(-min(.55*jn,vt/(1/o.m+spin2))))}
   if(other&&awake.has(other))other.v.addScaledVector(k.n,-min(.5,jn/other.m*.5))
  }
  for(let i=0;i<count;i++)deep=max(deep,contacts[i].pen)
  if(count)for(let i=0;i<count;i++){const k=contacts[i];o.p.addScaledVector(k.n,max(0,k.pen-.002)*(k.pen===deep?.5:.5/count))}
  if(o.pin){
   // Still held at one end, it swings from there.
   r.copy(o.pin.local).applyQuaternion(o.q);u.crossVectors(o.w,r).add(o.v);j.copy(u).multiplyScalar(-1/(1/o.m+r.lengthSq()*(o.I.x+o.I.y+o.I.z)/3));push2(o,r,j);o.p.add(P.copy(o.pin.at).sub(r).sub(o.p).multiplyScalar(.6))
  }
  return hard
 }
 function push2(o,r,j){o.v.addScaledVector(j,1/o.m);o.w.add(turnI(o,c.copy(r).cross(j)))}
 const noiseOf={wood:'wood',metal:'tin',plastic:'wood',cloth:'earth',paper:'earth',screen:'wood',glass:'tinkle'}
 const madeOf=o=>o.it.s.parts[o.parts[0]].made
 // What happens when something lands hard.
 function land(o,hard){
  const made=madeOf(o),it=o.it;if(o.loud<=0&&hard>.8){sounds(noiseOf[made],o.p,min(1.1,(hard-.3)/4.5)*min(1,.3+o.m*.05),.8+random()*.3);o.loud=.16;if(hard>2.4&&o.m>3&&marks)marks.dust(o.at,a.set(0,1,0),0xb9b1a2,min(1.6,.3+o.m*.03))}
  const other=o.met;if(other&&hard>1&&!other.v&&!other.hang&&other.s.mass<o.m*4){const x=wake(other);if(x)push(x,o.at,j.copy(o.v).multiplyScalar(o.m*.35))}
  if(made==='glass'&&hard>2.2&&it.id!=='tube'){shatter(o,o.v);return}
  if(screens.has(it.id)&&hard>2.6&&!it.cracked){it.cracked=true;crack(it,o,1);fail(it)}
  if(hard>4.4&&o.it.hits+hard*.5>4&&!o.tried){o.tried=true;const s=o.parts.length>1;if(s)part(o,o.at,o.v,.5);else if((made==='wood'||made==='plastic')&&o.size>.35&&hard>5)split(o,o.at,o.v)}
 }
 // ---- coming apart
 function swap(o,list){const it=o.it,i=it.bodies.indexOf(o);awake.delete(o);o.gone=true;it.bodies.splice(i,1,...list);for(const x of list)stir(x);if(it.id==='fan')it.speed=0;clearWay(it);for(const other of it.room.items)if(other.on===it&&!other.freed)wake(other)}
 function part(o,at,dir,force=1){
  if(o.parts.length<2)return false
  const list=o.parts.map(i=>body(o.it,[i],o));for(const x of list){x.holes=null;x.v.addScaledVector(a.copy(x.p).sub(at).setY(.3).normalize(),force*(.5+random()*.9)*min(1.6,6/x.m+.3)).addScaledVector(dir,force*.15);x.w.add(jitter(4.5*force))}
  swap(o,list);return true
 }
 // A board or a plate breaks across, at a slant and with a ragged edge.
 function split(o,at,dir){
  if(o.parts.length>1)return part(o,at,dir);if((o.cuts?.length||0)>=2||o.size<.13)return false
  const it=o.it,k=it.k,local=a.copy(at).sub(o.p).applyQuaternion(q.copy(o.q).invert()).add(o.c).divide(k).clone(),h=o.half,ax=h.x>=h.y&&h.x>=h.z?0:h.y>=h.z?1:2,N=jitter(.9).setComponent(ax,1).normalize()
  const mid=o.c.clone().divide(k),lim=h.getComponent(ax)/k.getComponent(ax)*.55;local.setComponent(ax,mid.getComponent(ax)+max(-lim,min(lim,local.getComponent(ax)-mid.getComponent(ax))))
  const w=N.dot(local),two=[[N.x,N.y,N.z,w],[-N.x,-N.y,-N.z,-w]].map(c=>body(it,o.parts,o,[...(o.cuts||[]),c]));if(two.some(x=>!x))return false
  two.forEach((x,i)=>{x.v.addScaledVector(b.copy(x.p).sub(o.p).normalize(),.5+random()*.8).addScaledVector(dir,.12);x.w.add(jitter(3.5))})
  swap(o,two);const made=madeOf(o);chipsAt(at,dir,made,10,made==='wood'?.09:.05);sounds(made==='wood'?'snap':made==='metal'?'tin':'crack',at,.8);return true
 }
 // Glass and china go to pieces altogether.
 function shatter(o,dir){
  const it=o.it;if(o.gone)return;it.power=0
  swap(o,[]);const big=min(34,8+o.size*60|0),tone=it.id==='plant'?0xa8674a:it.id==='cup'?0xf0efe8:0xbfdcdf;for(let i=0;i<big;i++)bit(a.copy(o.p).add(jitter(o.size*1.1)),b.copy(o.v).multiplyScalar(.5).addScaledVector(dir,.1).add(jitter(2.6)),.012+random()*min(.05,o.size*.3),tone,1)
  sounds('shatter',o.p,.5+min(.5,o.size),1.1+random()*.3);if(it.id==='glassware'&&marks)marks.puff(o.p,a.set(0,.3,0),.08,.5,1.6,.3,pick([0x9fd6a0,0xd6c98a,0xb9a6dd]))
 }
 // ---- small pieces that fly and stay lying
 const BITS=lite?160:420,bits=new T.InstancedMesh(new T.BufferGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide,name:'Room bits'}),BITS),crumbs=Array.from({length:BITS},()=>({p:new V(),v:new V(),q:new Q(),w:new V(),s:0,life:0,rest:true,flat:false})),free={i:0}
 {bits.geometry.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.35, .42,0,-.5, .5,.06,.2, -.1,0,.5, 0,.16,0, 0,-.12,.05],3));bits.geometry.setIndex([0,4,1,1,4,2,2,4,3,3,4,0,1,5,0,2,5,1,3,5,2,0,5,3]);bits.geometry.computeVertexNormals();bits.frustumCulled=false;bits.name='Room bits';bits.count=0
  bits.material.onBeforeCompile=s=>{Object.assign(s.uniforms,lightUniforms);s.vertexShader='varying vec3 vAt,vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mat4 w=modelMatrix*instanceMatrix;vAt=(w*vec4(position,1.)).xyz;vFace=mat3(w)*normal;');s.fragmentShader='varying vec3 vAt,vFace;\n'+grainCode+lightCode+s.fragmentShader.replace('#include <color_fragment>','vec3 N=normalize(vFace);if(!gl_FrontFacing)N=-N;vec3 R=reflect(normalize(vAt-cameraPosition),N);diffuseColor.rgb=vColor*(roomLight(vAt,N)+lampGlare(vAt,R,.8)*.5);')}
  for(let i=0;i<BITS;i++){bits.setMatrixAt(i,none);bits.setColorAt(i,new T.Color(1,1,1))}group.add(bits)}
 const tint=new T.Color(),moving=()=>bits.count>0;let moved=false
 function bit(p,v,s,color,flat=0){const i=free.i++%BITS,x=crumbs[i];x.p.copy(p);x.v.copy(v);x.q.set(random()-.5,random()-.5,random()-.5,random()-.5).normalize();x.w.copy(jitter(26));x.s=s;x.rest=false;x.flat=flat?.25:.8;x.hits=0;bits.setColorAt(i,tint.set(color).multiplyScalar(.8+random()*.35));bits.instanceColor.needsUpdate=true;bits.count=max(bits.count,i+1);moved=true}
 function chipsAt(p,dir,made,n,size=.03){for(let i=0;i<(lite?n/2:n);i++)bit(a.copy(p).add(jitter(.05)),b.copy(dir).multiplyScalar(-.6-random()*1.4).add(jitter(3)).setY(random()*2.2),size*(.3+random()*.9),chipOf[made],made==='glass'||made==='screen')}
 const lowAt=(x,z)=>{for(const h of yards){const [a,b,c,d]=h.bounds;if(x>a&&x<c&&z>b&&z<d)return levelAt(h,x,z)}return ground(x,z)}
 function fly(dt){
  for(let i=0;i<bits.count;i++){const x=crumbs[i];if(x.rest||!x.s)continue;moved=true;x.v.y-=9.81*dt;x.p.addScaledVector(x.v,dt);const w=x.w.length();if(w>.01)x.q.premultiply(q.setFromAxisAngle(a.copy(x.w).divideScalar(w),w*dt))
   const low=(home?.cuts.some(([a,b,c,d])=>x.p.x>a&&x.p.x<c&&x.p.z>b&&x.p.z<d)?FLOOR:lowAt(x.p.x,x.p.z))+x.s*.1
   if(x.p.y<low){x.p.y=low;if(x.v.y<-1&&x.hits++<4){x.v.y*=-.28;x.v.x*=.6;x.v.z*=.6;x.w.multiplyScalar(.55)}else{x.v.set(0,0,0);x.rest=true;const turn=new T.Euler().setFromQuaternion(x.q,'YXZ');x.q.setFromEuler(turn.set((random()-.5)*.2,turn.y,(random()-.5)*.2,'YXZ'))}}
   bits.setMatrixAt(i,m.compose(x.p,x.q,c.set(x.s,x.s*x.flat,x.s)))}
  if(moved){bits.instanceMatrix.needsUpdate=true;moved=false}
 }
 // ---- electricity
 function spark(p,n,k=8){if(marks){marks.sparks(p,n,k);flashAt(p,.5+k*.03)}sounds('crack',p,.5,1.2)}
 function flashAt(p,k){const f=lightUniforms.flashAt.value;if(k>=flash){f.set(p.x,p.y,p.z,k);flash=k}}
 // A light flickers, goes out, and its broken end glows and spits now and then.
 function fail(it){if(it.fault||!wired[it.id])return;it.fault={t:0,next:.05,left:it.id==='tube'?26+random()*16:7+random()*7};faulty.add(it);touch(it)}
 function spot(it,out=e){const o=it.bodies?.[0];if(o)return out.copy(o.p);return out.copy(it.centre)}
 function fault(it,dt){
  const f=it.fault;f.t+=dt;f.next-=dt;const tube=it.id==='tube'
  if(tube){
   const going=f.t<f.die;it.power=going?(random()<dt*26?random()<.45?0:1:it.power):f.glow>0?-min(1,f.glow*2)*(.5+.5*random()):0;if(f.glow>0)f.glow-=dt
   if(!going&&!f.dark){f.dark=true;it.power=0}
  }else it.power=f.t<f.die?(random()<dt*22?random()*.9:it.power):0
  if(f.next<0&&f.left>0&&it.bodies?.length!==0){
   const at=spot(it).clone();if(tube){const end=a.set(f.side*.55,-.03,0).multiply(it.k);at.copy(it.bodies?.[0]?end.sub(it.bodies[0].c).applyQuaternion(it.bodies[0].q).add(it.bodies[0].p):end.applyQuaternion(it.q).add(it.p))}
   spark(at,a.set(random()-.5,tube?-.6:.7,random()-.5).normalize().clone(),tube?4+random()*8|0:3+random()*6|0)
   if(tube){f.glow=.25+random()*.8;if(marks&&random()<.6)for(let k=0;k<2;k++)marks.puff(at,a.set((random()-.5)*.2,.25,(random()-.5)*.2),.03,.16,.28+random()*.2,.8,0xff9a3a)}
   if(marks&&random()<(tube?.5:.85))marks.puff(at,a.set((random()-.5)*.25,.45+random()*.3,(random()-.5)*.25),.06,.55,1.5+random(),.34,tube?0x8d8d8d:0x3b3b3d)
   f.next=(f.t<2?.12+random()*.4:.7+random()*(tube?3.4:1.9));f.left-=tube?f.next:1
  }
  if(f.left<=0&&f.t>f.die){if(tube&&f.glow>0)return;it.power=0;faulty.delete(it)}
 }
 function crack(it,o,n){const holes=(o.holes??=it.holes??=[]);for(let i=0;i<n&&holes.length<3;i++){const b2=it.s.parts[0].box,z=it.id==='laptop'?0:b2[5];holes.push([b2[0]+(b2[3]-b2[0])*(.25+random()*.5),b2[1]+(b2[4]-b2[1])*(.3+random()*.5),z,-.008])}it.holes=holes}
 function burst(it,at,dir){
  // The tube bursts over the room, the fitting stays up at first.
  if(!it.burst){
   it.burst=true;touch(it);it.hide=1;fail(it);it.fault.die=.35+random()*1.1;it.fault.side=random()<.5?-1:1
   const long=it.lamp.long;for(let i=0;i<(lite?12:30);i++){const f=(random()-.5)*1.15;bit(a.set(it.p.x+(long?f:0),it.p.y-.05,it.p.z+(long?0:f)),b.copy(dir).multiplyScalar(.5).add(jitter(1.9)).setY(-random()*.8),.01+random()*.032,0xf1f5f2,1)}
   sounds('shatter',it.p,1,1.25);spark(at,a.set(0,-1,0).clone(),16);return
  }
  it.hits++;spark(at,a.set(0,-1,0).clone(),9);sounds('metal',at,.9)
  if(it.hits===1){const o=wake(it),side=sign(a.copy(at).sub(it.p).dot(b.set(1,0,0).applyQuaternion(it.q)))||1;o.pin={local:new V(-side*.6,0,0).multiply(it.k).sub(o.c),at:new V(-side*.6,0,0).multiply(it.k).applyQuaternion(it.q).add(it.p)};push(o,at,j.copy(dir).multiplyScalar(1.2));it.long=0}
  else if(it.bodies?.[0]){it.bodies[0].pin=null;stir(it.bodies[0]);push(it.bodies[0],at,j.copy(dir).multiplyScalar(2))}
 }
 // ---- bullets
 const ray=new T.Ray(),far=new V()
 function meetBoxes(boxes,o,d,lim){let best=lim,which=-1;for(let i=0;i<boxes.length;i++){const x=boxes[i];let lo=0,hi=best;for(let k=0;k<3&&lo<=hi;k++){const p=o.getComponent(k)-x.c.getComponent(k),v=d.getComponent(k),h=x.h.getComponent(k)+.004;if(abs(v)<1e-7){if(abs(p)>h)lo=9e9;continue}let A=(-h-p)/v,B=(h-p)/v;if(A>B)[A,B]=[B,A];lo=max(lo,A);hi=min(hi,B)}if(lo<=hi&&lo<best){best=lo;which=i}}return which<0?null:{t:best,which}}
 // The triangles of the finer shape, so that a shot between the legs of a
 // chair goes through.
 const A=new V(),B=new V(),C=new V(),hitAt=new V(),nA=new V()
 function meetShape(it,parts,cuts,o,d,lim){
  const at=it.s.attributes;if(!at||!props.ready)return null
  const pos=at.position.array,ix=it.s.index.array;let best=lim,which=-1;const n=new V();ray.set(o,d)
  for(const i of parts){
   const p=it.s.parts[i],box=p.box;let lo=0,hi=best;for(let k=0;k<3;k++){const q0=o.getComponent(k),v=d.getComponent(k);if(abs(v)<1e-7){if(q0<box[k]-.01||q0>box[k+3]+.01)lo=9e9;continue}let s=(box[k]-.01-q0)/v,t=(box[k+3]+.01-q0)/v;if(s>t)[s,t]=[t,s];lo=max(lo,s);hi=min(hi,t)}if(lo>hi)continue
   const from=p.at[2],to=from+p.at[3]
   for(let k=from;k<to;k+=3){A.fromArray(pos,ix[k]*3);B.fromArray(pos,ix[k+1]*3);C.fromArray(pos,ix[k+2]*3)
    if(!ray.intersectTriangle(A,B,C,false,hitAt))continue;const t=hitAt.sub(o).dot(d);if(t<=1e-4||t>=best)continue;hitAt.copy(o).addScaledVector(d,t);if(cuts&&cuts.some(c=>c[0]*hitAt.x+c[1]*hitAt.y+c[2]*hitAt.z<c[3]))continue
    best=t;which=i;n.copy(B.sub(A).cross(C.sub(A)).normalize())}
  }
  return which<0?null:{t:best,part:which,n}
 }
 const O=new V(),D=new V()
 function meet(origin,dir,range,{skip=null,loose=false}={}){
  let best=null
  for(const h of all){const [x0,z0,x1,z1]=h.bounds;if(origin.x<x0-range||origin.x>x1+range||origin.z<z0-range||origin.z>z1+range)continue
   for(const it of h.items){
    if(loose&&light.has(it.id))continue
    const test=(centre,span,matrix,parts,cuts,o,boxes,p,turn)=>{
     if(skip?.has(o||it))return;far.copy(centre).sub(origin);const along=far.dot(dir);if(along<-span||along>range+span||far.lengthSq()-along*along>span*span)return
     const lim=best?best.distance:range;inv.copy(matrix).invert();O.copy(origin).applyMatrix4(inv);D.copy(dir).transformDirection(inv);const scale=D.copy(dir).applyMatrix3(new T.Matrix3().setFromMatrix4(inv)).length();D.divideScalar(scale)
     let r=meetShape(it,parts,cuts,O,D,lim*scale)
     if(!r&&!props.ready){const list=boxes.map(x=>({c:x.c.clone(),h:x.h}));O.copy(origin).sub(p).applyQuaternion(q.copy(turn).invert());D.copy(dir).applyQuaternion(q);const g=meetBoxes(list,O,D,lim);if(g)r={t:g.t*scale,part:parts[min(g.which,parts.length-1)],n:D.clone().negate()};else return}
     if(!r)return
     const point=origin.clone().addScaledVector(dir,r.t/scale),normal=r.n.transformDirection(matrix);if(normal.dot(dir)>0)normal.negate();best={it,o,part:r.part,point,normal,distance:r.t/scale}
    }
    if(!it.bodies)test(it.centre,it.span,it.m,it.hide?[0]:it.s.parts.map((_,i)=>i),null,null,boxesOf(it),it.p,it.q)
    else for(const o of it.bodies)test(o.p,o.size*1.5+.05,matrixOf(o,n),o.parts,o.cuts,o,o.boxes,o.p,o.q)
   }
  }
  return best
 }
 function matrixOf(o,out=new M()){return out.compose(a.copy(o.c).applyQuaternion(o.q).negate().add(o.p),o.q,o.it.k)}
 // One bullet. Soft things let it through, heavy ones stop it. Returns how
 // far it came, or 0 when nothing was in the way.
 function shot(origin,dir,range,power=1){
  const skip=new Set();let stop=0
  for(let i=0;i<4;i++){
   const h=meet(origin,dir,range,{skip});if(!h)break
   skip.add(h.o||h.it);const made=hit(h,dir,power);if(made==='metal'||made==='wood'&&i>0||h.it.s.mass>60){stop=h.distance;break}
   power*=.6
  }
  return stop
 }
 function hit({it,o,part:k,point,normal},dir,power){
  touch(it);const made=it.s.parts[k].made,id=it.id;if(it.lamp){burst(it,point,dir);return 'glass'}
  it.hits++;it.wear[k]=(it.wear[k]||0)+1
  // The mark stays on the thing, wherever it goes.
  inv.copy(o?matrixOf(o,n):it.m).invert();const local=point.clone().applyMatrix4(inv),glass=screens.has(id)&&made==='screen'&&normal.dot(a.set(0,0,1).applyQuaternion(o?o.q:it.q))>.6||id==='clock',holes=o&&o.cuts?(o.holes=o.holes?[...o.holes]:[]):o&&it.bodies.length>1?(o.holes??=[]):(it.holes??=[]);if(o)o.holes=holes
  const at=[local.x,local.y,local.z,glass?-.0075:made==='cloth'?.006:.0085+.002*random()];if(holes.length<3)holes.push(at);else holes[(it.hits+1)%3]=at
  // What comes out of it.
  if(made==='metal'){marks?.sparks(point,normal,7);sounds(it.s.mass>25?'tin':'metal',point,.9)}
  else if(made==='wood'){marks?.dust(point,normal,dustOf.wood,.7);chipsAt(point,dir,'wood',6,.04);sounds('wood',point,1)}
  else if(made==='paper'){marks?.dust(point,normal,dustOf.paper,.7);marks?.leaves(point,lite?2:5,0xf2eee0,true,.12);sounds('earth',point,.6)}
  else if(made==='cloth'){marks?.dust(point,normal,dustOf.cloth,.8);for(let i=0;i<3;i++)marks?.puff(point,jitter(.8),.04,.25,1.1,.5,0xe9e6dc);sounds('earth',point,.8)}
  else if(made==='screen'){chipsAt(point,dir,'glass',glass?14:3,.02);chipsAt(point,dir,'screen',4,.03);sounds(glass?'crackle':'wood',point,1)}
  else if(made==='plastic'){marks?.dust(point,normal,dustOf.plastic,.4);chipsAt(point,dir,'plastic',5,.03);sounds('wood',point,.8,1.4)}
  // China, pots and flasks burst.
  if(made==='glass'&&id!=='clock'){const x=o||wake(it);if(x.parts.length>1){part(x,point,dir,.15);const g=it.bodies.find(y=>y.parts[0]===k);if(g)shatter(g,dir)}else shatter(x,dir);return made}
  if(wired[id]){
   spark(point,normal,glass?12:8);if(it.hits>=wired[id]){fail(it);it.fault.die??=.15+random()*.5}else if(id==='monitor'||id==='laptop'||id==='smartboard'){fail(it);it.fault.die??=1.2+random()}
   if(id==='fan')it.speed*=.55
  }
  if(id==='extinguisher'||id==='gas'){if(marks)for(let i=0;i<(id==='gas'?4:16);i++)marks.puff(point,a.copy(normal).multiplyScalar(2+random()*2).add(jitter(1.2)),.07,1.6,1.3+random()*1.4,.7,0xf0f2f0);sounds('hiss',point,1);const x=o||wake(it);push(x,point,j.copy(normal).multiplyScalar(-it.s.mass*(1.4+random())))}
  if(id==='cooler'&&made==='plastic'&&marks)for(let i=0;i<7;i++)marks.puff(point,a.copy(normal).multiplyScalar(.9).add(jitter(.5)),.02,.14,.5,.5,0xcfe8f2)
  // Things on the wall or ceiling hold until they have had enough.
  const limit=strong[made]
  if(it.hang){if(it.hits>=limit+(id==='fan'?-1:0)||id==='clock'||id==='camera'||id==='poster'||id==='chart'){const x=wake(it);push(x,point,j.copy(dir).multiplyScalar(2));clearWay(it)}return made}
  // Nobody is shot off a chair.
  if(it.kept)return made
  const x=o||wake(it);if(!x||x.gone)return made
  push(x,point,j.copy(dir).multiplyScalar(min((made==='paper'?3:7.6)*power,x.m*3.4)).addScaledVector(normal,-.2));stir(x)
  if(it.wear[k]>=limit&&x.m<90){it.wear[k]=limit>>1;if(x.parts.length>1)part(x,point,dir);else if(made==='wood'||made==='plastic'||made==='paper'&&x.size>.2)split(x,point,dir)}
  return made
 }
 // ---- bombs
 function blast(p,reach=6.5){
  for(const h of all){const [x0,z0,x1,z1]=h.bounds;if(p.x<x0-reach||p.x>x1+reach||p.z<z0-reach||p.z>z1+reach)continue
   const inRoom=h.rooms.find(r=>p.x>r.rect[0]-.3&&p.x<r.rect[2]+.3&&p.z>r.rect[1]-.3&&p.z<r.rect[3]+.3)
   for(const it of [...h.items]){
    const list=it.bodies||[null];for(const o of [...list]){
     const at=o?o.p:it.centre,gap=at.distanceTo(p),wall=it.room===inRoom?1:.35,k=(1-gap/reach)*wall;if(k<=0||p.y>3.6&&gap>2.5)continue
     touch(it);if(it.lamp){if(k>.18)burst(it,it.p.clone(),a.copy(at).sub(p).normalize().clone());if(k>.55){burst(it,it.p.clone(),b.set(0,-1,0).clone());if(k>.7)burst(it,it.p.clone(),b.set(0,-1,0).clone())}continue}
     if(it.hang&&k<.3)continue
     const out=at.clone().sub(p);out.y=max(out.y,.25)+.35;out.normalize();if(wired[it.id]&&k>.25){fail(it);it.fault.die??=.1+random()*.8}
     if(screens.has(it.id)&&k>.2&&!it.cracked){it.cracked=true;const y=o||wake(it);crack(it,y,2)}
     let y=o||wake(it);if(!y||y.gone)continue;if(madeOf(y)==='glass'&&k>.3){shatter(y,out);continue}
     clearWay(it);push(y,y.p.clone().add(jitter(y.size*.7)),j.copy(out).multiplyScalar(y.m*min(9,26*k*k/(.5+y.m*.05)+2.5*k)))
     if(k>.52){for(const s of it.state.length?[it.state]:[])s[2]=max(s[2],min(.85,(k-.45)*1.5));y.state[2]=it.state[2]}
     if(k>.42&&y.parts.length>1){part(y,p,out,1+2*k);if(k>.62)for(const z of [...it.bodies])if((madeOf(z)==='wood'||madeOf(z)==='plastic'||madeOf(z)==='metal'&&z.size>.5)&&random()<.8)split(z,z.p.clone().add(jitter(z.size*.5)),out)}
     else if(k>.5&&y.size>.2)split(y,y.p.clone().add(jitter(y.size*.5)),out)
    }
   }
   if(inRoom)for(let i=0;i<(lite?16:60);i++)bit(a.copy(p).add(jitter(.6)).setY(max(.2,p.y+.3)),jitter(13).setY(random()*6),.015+random()*.05,pick([0x8a6238,0x3a3c40,0xc9c4b8,0x6c7378]))
   if(inRoom&&marks)marks.leaves(p.clone().setY(1.2),lite?4:16,0xf2eee0,true,1.2)
  }
  flashAt(p,6)
 }
 // ---- seeing
 const view=new T.Frustum(),sphere=new T.Sphere(),seen=new Set()
 function visible(eye){
  seen.clear();const at=home.rooms.find(r=>eye.x>r.rect[0]-.25&&eye.x<r.rect[2]+.25&&eye.z>r.rect[1]-.25&&eye.z<r.rect[3]+.25)
  const go=(r,depth)=>{seen.add(r);if(depth)for(const w of r.ways){sphere.center.copy(w.at);sphere.radius=w.r;if(w.at.distanceTo(eye)<2.4||view.intersectsSphere(sphere))for(const x of w.rooms)if(!seen.has(x))go(x,depth-1)}}
  if(at)go(at,3);else for(const w of home.doors){sphere.center.copy(w.at);sphere.radius=w.r;const close=w.at.distanceTo(eye);if(close<2.6||close<34&&(w.rooms.length<2||w.broken)&&view.intersectsSphere(sphere))for(const r of w.rooms)if(!seen.has(r))go(r,1)}
  // A bomb may have opened a wall anywhere.
  if(home.open)for(const r of home.rooms)seen.add(r)
 }
 const level=f=>f<(lite?2.2:3.6)?0:f<(lite?6:9.5)?1:f<(lite?13:22)?2:3
 function shades(room){
  const list=[];for(const it of room.items){if(it.hang)continue;const from=it.bodies?it.bodies.map(o=>[o.boxes,o.p,o.q]):[[boxesOf(it),it.p,it.q]]
   for(const [boxes,p,turn] of from)for(const x of boxes){if(x.h.x*x.h.z<.008&&x.h.y<.3)continue;a.copy(x.c).applyQuaternion(turn).add(p);b.set(1,0,0).applyQuaternion(turn);c.set(0,1,0).applyQuaternion(turn);d.set(0,0,1).applyQuaternion(turn);const w=abs(b.x)*x.h.x+abs(c.x)*x.h.y+abs(d.x)*x.h.z,l=abs(b.z)*x.h.x+abs(c.z)*x.h.y+abs(d.z)*x.h.z,h=abs(b.y)*x.h.x+abs(c.y)*x.h.y+abs(d.y)*x.h.z,low=max(0,a.y-h-FLOOR);if(low<1.3)list.push([a.x-w,a.z-l,a.x+w,a.z+l,low,.78*exp(-low*.85)])}}
  sun.shade(room,list)
 }
 function enter(h){home=h;todo.length=0;sun.enter({bounds:h.bounds,rooms:[],cuts:h.cuts.map(c=>c)});for(const r of h.rooms){const k=()=>{sun.part(r);shades(r)};todo.push(k)}todo.push(()=>sun.doors(h))}
 const stateOf=new Float32Array(4)
 function show(eye){
  const night=glassLight.night.value
  for(const r of seen){
  // Near things first.
  if(!(r.sorted>time-.4)){r.sorted=time;for(const it of r.items)it.away=(it.bodies?.[0]?.p||it.centre).distanceToSquared(eye);r.items.sort((a,b)=>a.away-b.away)}
  for(const it of r.items){
   const s=it.s;stateOf.set(it.state);stateOf[0]=it.id==='tube'?it.power:it.power
   if(!it.bodies){
    sphere.center.copy(it.centre);sphere.radius=it.span;const gap=it.centre.distanceTo(eye)-it.span*.6;if(gap>1&&!view.intersectsSphere(sphere))continue
    const l=level(gap*(it.span<.3?1.7:it.span<.5?1.25:1));if(l===3&&it.span<.2)continue
    if(it.id==='fan'){draw.put(s,l,1,it.m,it.tint,stateOf,it.holes,null);draw.put(s,l,0,m.copy(it.m).multiply(n.makeRotationY(it.spin)),it.tint,stateOf,it.holes,null)}
    else if(it.hide)draw.put(s,l,0,it.m,it.tint,stateOf,it.holes,null,gap)
    else draw.put(s,l,-1,it.m,it.tint,stateOf,it.holes,null,gap)
   }else for(const o of it.bodies){
    sphere.center.copy(o.p);sphere.radius=o.size*1.2;const gap=o.p.distanceTo(eye)-o.size*.6;if(gap>1&&!view.intersectsSphere(sphere))continue
    const l=level(gap);stateOf[2]=max(it.state[2],o.state[2]);matrixOf(o,m);const whole=o.parts.length===s.parts.length&&!it.hide&&!o.cuts
    if(whole)draw.put(s,l,-1,m,it.tint,stateOf,o.holes,null,gap);else for(const i of o.parts)if(!(it.hide&&i===1))draw.put(s,l,i,m,it.tint,stateOf,o.holes,o.cuts,gap)
   }
  }}
 }
 // The yards near by, whole, with the shadows of what stands there.
 const close=[]
 function yardsShown(camera,eye){
  close.length=0;for(const h of yards){const [a,b,c,d]=h.bounds;if(hypot(max(a-camera.x,0,camera.x-c),max(b-camera.z,0,camera.z-d))<(lite?42:78))close.push(h)}
  outside.visible=close.length>0&&props.ready;drawYard.clear();drawShade.clear();if(!outside.visible){drawShade.commit();return}
  if(eye){eye.updateMatrixWorld();view.setFromProjectionMatrix(m.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))}
  const draw=(it,s,part,matrix,centre,span,holes,cuts)=>{
   const gap=max(0,centre.distanceTo(camera)-span*.6);if(gap>(span<.2?16:span<.4?34:90))return
   const l=level(gap*(span<.3?1.5:1));if(!lite&&gap<33&&span>.1)drawShade.put(s,max(1,min(2,l+1)),part,matrix,it.tint,stateOf,null,null)
   sphere.center.copy(centre);sphere.radius=span*1.2;if(gap<1||view.intersectsSphere(sphere))drawYard.put(s,l,part,matrix,it.tint,stateOf,holes,cuts,gap)
  }
  for(const h of close)if(!(h.sorted>time-.5)){h.sorted=time;for(const it of h.items)it.away=(it.bodies?.[0]?.p||it.centre).distanceToSquared(camera);h.items.sort((a,b)=>a.away-b.away)}
  for(const h of close)for(const it of h.items){
   const s=it.s;stateOf.set(it.state);stateOf[0]=it.power
   if(!it.bodies)draw(it,s,-1,it.m,it.centre,it.span,it.holes,null)
   else for(const o of it.bodies){stateOf[2]=max(it.state[2],o.state[2]);matrixOf(o,m);const whole=o.parts.length===s.parts.length&&!o.cuts;if(whole)draw(it,s,-1,m,o.p,o.size,o.holes,null);else for(const i of o.parts)draw(it,s,i,m,o.p,o.size,o.holes,o.cuts)}
  }
  drawYard.commit();drawShade.commit()
 }
 const walker=new V(),was=new V()
 return {get within(){return within},houses,yards,kept,casts,items,group,put,shot,meet,blast,wake,light:sun,awake,
  hear(o){marks=o.marks;sounds=o.sounds;ground=o.ground},
  // The flash of the player's own gun lights the room for a moment.
  glow(p,k){flashAt(p,k)},
  opened(p){for(const h of houses){const [a,b,c,d]=h.bounds;if(p.x>a-3&&p.x<c+3&&p.z>b-3&&p.z<d+3)h.open=true}},
  update(dt,camera,eye,feet=null){
   time+=dt;dt=min(dt,.05)
   // One sees into a building through its outer doors, so the nearest of those counts.
   let best=null,near=46;for(const h of houses){const [a,b,c,d]=h.bounds;if(camera.x<a-46||camera.x>c+46||camera.z<b-46||camera.z>d+46)continue;let g=99;for(const w of h.doors)if(w.rooms.length<2)g=min(g,hypot(w.at.x-camera.x,w.at.z-camera.z));if(h.cuts.some(([a,b,c,d])=>camera.x>a-.2&&camera.x<c+.2&&camera.z>b-.2&&camera.z<d+.2))g=-9;if(g-(h===home?2:0)<near){near=g-(h===home?2:0);best=h}}
   within=near<-5;group.renderOrder=within?-3:0;if(best&&best!==home)enter(best)
   if(todo.length){const t0=performance.now();while(todo.length&&performance.now()-t0<4)todo.shift()()}
   // Loose light things are pushed aside by whoever walks into them.
   if(feet&&(home||close.length)&&dt>0){walker.copy(feet).sub(was).divideScalar(dt);was.copy(feet);walker.y=0;const fast=walker.length();if(fast<14)for(const r of [...(home?seen:[]),...close.map(h=>h.rooms[0])])for(const it of r.items){if(!light.has(it.id)||it.hang||it.on||it.kept)continue;for(const o of it.bodies||[null]){const at=o?o.p:it.centre;a.copy(at).sub(feet);if(a.y>.4)continue;a.y=0;const gap=a.length(),lim=.24+min(.3,o?max(o.half.x,o.half.z):it.span*.55);if(gap<lim){const x=o||wake(it);if(!x)continue;a.normalize();const want=max(.5,fast*1.15*max(0,a.dot(walker)/(fast||1))),have=x.v.dot(a);if(have<want)push(x,b.copy(x.p).setY(max(FLOOR+.1,x.p.y-.05)),j.copy(a).multiplyScalar((want-have)*x.m*.6));x.p.addScaledVector(a,min(.03,lim-gap));stir(x)}}}}
   // Rigid bodies, in short steps.
   if(dt>0&&awake.size){
    for(const o of awake){o.near=o.it.room.items.filter(x=>x!==o.it&&!x.hang&&(x.bodies?x.bodies.some(y=>!y.gone&&y.p.distanceTo(o.p)<y.size*1.5+o.size+.25):x.centre.distanceTo(o.p)<x.span+o.size+.25));o.loud-=dt;o.age+=dt}
    const n=max(1,Math.ceil(dt/.0085)),h=dt/n
    for(let i=0;i<n;i++)for(const o of [...awake]){if(o.gone)continue;const hard=step(o,h);if(hard>.8)land(o,hard)
     if(!o.gone&&!o.pin&&o.contacts&&o.v.lengthSq()<.012&&o.w.lengthSq()<.09){o.rest+=h;if(o.rest>.35){awake.delete(o);o.v.set(0,0,0);o.w.set(0,0,0);o.still=true;if(o.it.room.house===home&&!todo.length)todo.push(()=>shades(o.it.room))}}else o.rest=0
     if(o.age>14&&!o.pin&&o.contacts){awake.delete(o);o.v.set(0,0,0);o.w.set(0,0,0)}
     if(o.p.y<-6){awake.delete(o);o.gone=true;o.it.bodies=o.it.bodies.filter(x=>x!==o)}
    }
    for(const o of awake)if(o.it.block&&hypot(o.p.x-o.it.centre.x,o.p.z-o.it.centre.z)>.25)clearWay(o.it)
   }
   for(const it of faulty)fault(it,dt)
   flash*=exp(-dt*22);lightUniforms.flashAt.value.w=flash<.01?0:flash
   fly(dt)
   yardsShown(camera,eye)
   if(!home||!best){group.visible=close.length>0&&moving();if(group.visible){draw.clear();draw.commit()}return}
   // Tubes that changed: work out their rooms again.
   for(const r of home.rooms){let change=false;for(const l of r.lamps){const k=max(0,l.item.power)*(l.item.burst&&l.item.fault.t>=l.item.fault.die?0:1);if(abs(k-l.power)>.02){l.power=k;change=true}}if(change)sun.room(r)}
   for(const it of home.items)if(it.spin!==undefined&&!it.bodies){it.spin+=dt*it.speed;if(it.fault)it.speed*=exp(-dt*.5)}
   group.visible=true;if(eye){eye.updateMatrixWorld();view.setFromProjectionMatrix(m.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))}
   visible(camera);draw.clear();if(props.ready&&near<40)show(camera);draw.commit();sun.glare(home.rooms.flatMap(r=>seen.has(r)?r.lamps:[]),camera);sun.send()
  },
  reset(){
   awake.clear();faulty.clear();flash=0;for(const x of crumbs){x.s=0;x.rest=true}for(let i=0;i<BITS;i++)bits.setMatrixAt(i,none);bits.instanceMatrix.needsUpdate=true;bits.count=0
   while(removed.length){const [list,box]=removed.pop();list.push(box)}
   const again=new Set();for(const it of touched){it.bodies=null;it.holes=null;it.hits=0;it.wear={};it.cracked=it.burst=it.freed=false;it.hide=0;it.fault=null;it.hang=!!it.s.hold;it.power=it.first??1;it.state[2]=0;it.block=it.stop||null;if(it.id==='fan')it.speed=6;again.add(it.room)}
   touched.clear();for(const h of houses)h.open=false;if(home)for(const r of again)if(r.house===home)todo.push(()=>{for(const l of r.lamps)l.power=1;sun.room(r);shades(r)})
  },
  state:()=>({...draw.state(),awake:awake.size,touched:touched.size,home:home?.id,rooms:seen.size,faulty:faulty.size,items:items.length,bits:bits.count})}
}
