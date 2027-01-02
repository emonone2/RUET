import * as T from 'three'
import {life,newFrame,read,calm,bend,pose,reach,follow,joints,drape,ease,soften,PEL,SP1,SP2,NEC,HED,RUA,RHA,LUA,LHA,LTH,RTH,LFO,RFO,LCA,RCA,LTO,RTO} from './life.js'
// How the people of the mission carry themselves: steps that match the ground
// they cover, a torso with weight, a rifle held in both hands.
const V=T.Vector3,{sin,cos,PI,min,max,abs,hypot,atan2,exp}=Math
const ramp=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},clamp=(x,a,b)=>min(b,max(a,x))
const near=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d}
const up=new V(0,1,0),D=new V(),X=new V(),Y=new V(),Z=new V(),G=new V(),W=new V(),low=new V(),butt=new V(),m=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),turn=new T.Quaternion()
const set=(f,k,Q)=>{f.q[k*4]=Q.x;f.q[k*4+1]=Q.y;f.q[k*4+2]=Q.z;f.q[k*4+3]=Q.w}
const has=(f,k,o)=>o.set(f.p[k*3],f.p[k*3+1],f.p[k*3+2]),turnOf=(f,k,o)=>o.set(f.q[k*4],f.q[k*4+1],f.q[k*4+2],f.q[k*4+3]),restOf=(f,k,o)=>o.set(f.kind.rq[k*4],f.kind.rq[k*4+1],f.kind.rq[k*4+2],f.kind.rq[k*4+3])
// The gun's own frame: barrel along +z. Hands close round these two places.
const GRIP=new V(0,-.1,-.15),FORE=new V(0,-.045,.15),STOCK=new V(0,-.035,-.43)
// A hand from the line of its knuckles and the way its palm looks.
function clasp(f,k,knuckle,palm,at,pole,Q){
 X.copy(knuckle).applyQuaternion(Q).normalize();Y.copy(palm).applyQuaternion(Q).multiplyScalar(-1);Y.addScaledVector(X,-Y.dot(X)).normalize();Z.crossVectors(X,Y);q2.setFromRotationMatrix(m.makeBasis(X,Y,Z))
 // The wrist lies behind the knuckles and off the palm.
 W.copy(at).addScaledVector(X,-.088).addScaledVector(Y,.026);reach(f,k-2,W.x,W.y,W.z,pole[0],pole[1],pole[2]);set(f,k,q2)
}
const rk=new V(.12,-.42,.9),rp=new V(1,.05,.1),lk=new V(-.42,.3,.85),lp=new V(-.35,.93,-.1)
function look(f,o,share){
 if(!o.look)return
 // Look in the figure's own frame, within what a neck can do.
 const s=sin(o.yaw),c=cos(o.yaw);let x=o.look.x*c-o.look.z*s,z=o.look.x*s+o.look.z*c;const side=clamp(atan2(x,z),-1.1,1.1),tip=clamp(Math.asin(clamp(o.look.y,-1,1)),-.7,.7)
 turn.setFromEuler(new T.Euler(-tip,side,0,'YXZ'));restOf(f,HED,q);q.premultiply(turn);turnOf(f,HED,q2);q2.slerp(q,share);set(f,HED,q2)
}
export const ready=()=>life.ready
export function embody(o,id){if(!life.ready)return null;const f=newFrame(life.kinds.get(id));f.at=Math.random()*9;f.step=Math.random();f.legs=0;f.lx=f.lz=f.ux=f.uz=f.was=0;f.girl=id[0]==='f'&&id!=='foe';return o.body=f}
export function stand(o,dt=0){
 const f=o.body;dt=min(.05,dt);f.at+=dt
 if(o.dead)return
 const k=f.kind.hip/.895,kneels=o.kneel>.001||o.bound>.25
 if(kneels!==f.down){if(f.down!==undefined)ease(f,.55);f.down=kneels}
 const v=o.speed,w=f.girl?'f':'m',walk=w+'w2',run=w+'r1',A=life.loops.get(walk),B=life.loops.get(run),fast=ramp(1.55,2.5,v),go=ramp(.05,.6,v)
 // The legs go where the body goes; the trunk keeps facing its aim.
 let rel=v>.2&&o.heading!==undefined?near(o.yaw,o.heading):0,back=1;if(abs(rel)>1.95){rel-=Math.sign(rel)*PI;back=-1}
 f.legs+=(clamp(rel,-1.2,1.2)-f.legs)*min(1,dt*9);f.step+=back*v*dt/((A.stride+(B.stride-A.stride)*fast)*k)
 // Weight: the trunk leans into a start, hangs over a stop, gives to a hit.
 const ax=clamp((v-f.was)/max(dt,.008),-9,9);f.was=v;const tx=.02*go+.055*fast+.018*ax*(dt?1:0),s=sin(o.yaw),c=cos(o.yaw)
 if(o.push){f.ux+=(o.push.x*s+o.push.z*c)*5.2;f.uz-=(o.push.x*c-o.push.z*s)*5.2;o.push=null}
 for(let n=0;n<2;n++){const h=dt/2;f.ux+=((tx-f.lx)*130-f.ux*13)*h;f.uz+=(-f.lz*130-f.uz*13)*h;f.lx=clamp(f.lx+f.ux*h,-.5,.55);f.lz=clamp(f.lz+f.uz*h,-.4,.4)}
 f.x=o.x;f.y=o.y;f.z=o.z;f.yaw=o.yaw
 if(kneels&&o.local){calm(f);for(const i of [LFO,RFO]){q.setFromAxisAngle(Z.set(0,0,1),-1.1);q2.set(f.l[i*4],f.l[i*4+1],f.l[i*4+2],f.l[i*4+3]).multiply(q);f.l[i*4]=q2.x;f.l[i*4+1]=q2.y;f.l[i*4+2]=q2.z;f.l[i*4+3]=q2.w}
  drape(f,o.local,0);f.x=o.x;f.y=o.y;f.z=o.z;f.yaw=o.yaw;look(f,o,.7);soften(f,dt)}
 else{
  const idle=f.girl?'fi1':o.seed%2?'mi2':'mi1',I=life.loops.get(idle);read(f,idle,f.at/I.len)
  if(go>0){if(fast<1)read(f,walk,f.step,go);if(fast>0)read(f,run,f.step,go*(fast<1?fast:1))}
  // A braced stand with a rifle borrows from the crouch.
  const c0=life.loops.get('mcr'),brace=max(o.crouch||0,.2*(o.aim||0)*(1-go));if(brace>.01)read(f,'mcr',f.at/c0.len,brace)
  if(o.cheer>.01){const h=life.loops.get('mcheer');read(f,'mcheer',f.at/h.len,o.cheer)}
  const aim=o.aim||0,tw=-.34*aim
  bend(f,PEL,0,1,0,f.legs);bend(f,PEL,1,0,0,f.lx*.3)
  bend(f,SP1,0,1,0,tw-f.legs*.5);bend(f,SP2,0,1,0,tw-f.legs*.5);bend(f,SP1,1,0,0,f.lx*.45+.05*aim);bend(f,SP1,0,0,1,f.lz*.6)
  bend(f,SP2,1,0,0,f.lx*.35-(o.pitch||0)*.35*aim-.05*(o.kick||0));bend(f,SP2,0,0,1,f.lz*.4)
  pose(f);f.p[0]+=0
  look(f,o,o.armed?.55+.4*aim:o.cheer>.3?.2:.45)
  if(o.armed)rifle(f,o,go,fast)
  soften(f,dt)
 }
 joints(f,o.world);o.front.set(s,0,c)
}
function rifle(f,o,go,fast){
 const aim=ramp(0,1,o.aim||0),g=o.gun,kick=o.kick||0
 // Chest turn against its rest pose carries the gun while it is low.
 turnOf(f,SP2,q);restOf(f,SP2,q2);turn.copy(q).multiply(q2.invert())
 D.set(0,sin(o.pitch||0),cos(o.pitch||0));D.x+=.004*sin(f.at*1.7);D.y+=.004*sin(f.at*2.3)
 const port=fast*go*(1-aim);low.set(.62+.12*port,-.5+.72*port,.62-.1*port).normalize().applyQuaternion(turn);butt.set(-.16,-.02-.16*port,.13).applyQuaternion(turn).add(has(f,SP2,W))
 Z.copy(low).lerp(D,aim).normalize();G.copy(has(f,RUA,W));G.x+=.05;G.y+=.035;G.z+=.075;butt.lerp(G,aim).addScaledVector(Z,-.028*kick)
 // The top of the gun stays up; carried low it lies over towards the chest.
 X.crossVectors(up,Z).normalize();Y.crossVectors(Z,X);q.setFromRotationMatrix(m.makeBasis(X,Y,Z));q.multiply(q2.setFromAxisAngle(W.set(0,0,1),.5*(1-aim)))
 const Q=q.clone();G.copy(STOCK).applyQuaternion(Q).negate().add(butt)
 // Arms too short for the hold draw the gun in.
 clasp(f,RHA,rk,rp,W.copy(GRIP).applyQuaternion(Q).add(G).clone(),[-.55,-.85,-.15],Q);clasp(f,LHA,lk,lp,W.copy(FORE).applyQuaternion(Q).add(G).clone(),[.3,-.95,.05],Q)
 turn.setFromAxisAngle(up,o.yaw);g.p.copy(G).applyQuaternion(turn);g.p.x+=f.x;g.p.y+=f.y;g.p.z+=f.z;g.q.copy(turn).multiply(Q);g.dir.set(0,0,1).applyQuaternion(g.q)
}
// A body that physics has taken over. In slow motion it is drawn between steps.
const soft=Array.from({length:13},()=>new V())
export function lie(o){
 const f=o.body,d=o.dead,b=o.blend?o.world.map((p,i)=>soft[i].lerpVectors(d.old[i],p,min(1,d.left*60))):o.world
 if(!f.fallen){f.fallen=true;f.hinge=[];for(const k of [LUA,RUA,LTH,RTH]){q.set(f.q[k*4],f.q[k*4+1],f.q[k*4+2],f.q[k*4+3]).premultiply(turn.setFromAxisAngle(up,o.yaw));f.hinge[k]=new V(0,0,1).applyQuaternion(q)}calm(f)}
 drape(f,b,o.y+.01)
}
