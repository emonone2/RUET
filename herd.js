import * as T from 'three'
import {life,newFrame,calm,bend,pose} from './life.js'
// Cows, goats and dogs. Each leg is set by where its hoof must be: it stands
// still on the ground while the body passes over it, then folds and swings
// forward. They graze, look up, cross the road when they please, give way to
// a horn and run from gunfire. They have no hit boxes.
const {sin,cos,PI,min,max,abs,hypot,atan2,floor,sqrt,acos,random}=Math
const clamp=(x,a,b)=>min(b,max(a,x)),ramp=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},near=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d}
// Pace, stride and lift of the walk and of the trot or canter.
const ways={
 cow:{walk:.85,stride:1.5,run:3.6,leap:2.3,lift:.13,wide:.42,long:1.15,graze:[1.42,.55,.0],count:.62},
 goat:{walk:.9,stride:.86,run:4.4,leap:1.5,lift:.09,wide:.22,long:.65,graze:[1.4,.6,.05],count:.62},
 beagle:{walk:1,stride:.56,run:4.6,leap:1.15,lift:.05,wide:.16,long:.35,graze:[1.15,.5,.1],count:.6},
 shepherd:{walk:1.15,stride:.95,run:5.6,leap:1.8,lift:.08,wide:.2,long:.6,graze:[.95,.5,.1],count:.6}
}
// Which bones are legs, neck and tail, found by their names.
const plans=new Map()
function plan(kind){
 let p=plans.get(kind);if(p)return p
 const {names,parents,rp}=kind,find=t=>names.findIndex(n=>n.endsWith(t)),leg=(side,front)=>{const a=find(front?side+'_UpperArm':side+'_Thigh'),c=[a];for(let k=0;k<4;k++){const n=parents.indexOf(c.at(-1));if(n<0)break;c.push(n)}return c}
 const at=k=>[rp[k*3+1],rp[k*3+2]]
 p={legs:[['L',false,0],['L',true,.25],['R',false,.5],['R',true,.75]].map(([s,front,phase])=>{
  const c=leg(s,front),J=c.slice(0,4).map(at),l=(i,j)=>hypot(J[j][0]-J[i][0],J[j][1]-J[i][1]),phi=(i,j)=>atan2(J[j][1]-J[i][1],J[j][0]-J[i][0]),cross=(J[1][0]-J[0][0])*(J[2][1]-J[0][1])-(J[1][1]-J[0][1])*(J[2][0]-J[0][0])
  return {c,front,phase,J,l1:l(0,1),l2:l(1,2),a1:phi(0,1),a2:phi(1,2),side:Math.sign(cross)||1}
 }),neck:[find('_Neck1'),find('_Neck2'),find('_Head')],spine:[find('_Spine1'),find('_Spine2')],tail:names.map((n,i)=>/Tail/.test(n)?i:-1).filter(i=>i>=0)}
 plans.set(kind,p);return p
}
// One leg with its hoof moved by dy, dz and the cannon bone folded by `fold`.
function setLeg(f,g,hip,dz,dy,fold,tip){
 const {c,J,l1,l2}=g,[h0,h1]=[J[0][0]+hip,J[0][1]],y3=J[3][0]+dy,z3=J[3][1]+dz,ry=J[2][0]-J[3][0],rz=J[2][1]-J[3][1],s=sin(fold),k=cos(fold)
 // The upper end of the cannon bone, then the two bones above it.
 const y2=y3+ry*k-rz*s,z2=z3+ry*s+rz*k;let y=y2-h0,z=z2-h1,d=hypot(y,z);const most=(l1+l2)*.999,least=abs(l1-l2)+.01;if(d>most||d<least){const q=clamp(d,least,most)/d;y*=q;z*=q;d*=q}
 const base=atan2(z,y),open=acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),a1=base-open*g.side,ky=cos(a1)*l1,kz=sin(a1)*l1,a2=atan2(z-kz,y-ky),d1=near(g.a1,a1),d2=near(g.a2,a2)
 bend(f,c[0],1,0,0,d1);bend(f,c[1],1,0,0,d2-d1);bend(f,c[2],1,0,0,fold-d2);if(c[3])bend(f,c[3],1,0,0,tip-fold)
}
export function gait(f,o,dt){
 const P=plan(f.kind),w=ways[f.kind.id],v=o.v,run=ramp(w.walk*1.5,w.walk*2.4,v),go=ramp(.02,.25*w.walk,v),stride=(w.stride+(w.leap-w.stride)*ramp(w.walk*1.2,w.run,v))*f.size
 f.step=(f.step+v*dt/stride)%1;f.at+=dt;calm(f);f.root[2]=f.kind.rp[2]
 const duty=w.count-run*.24,S=stride/f.size*duty,t=f.step*2*PI,bob=(go*(1-run)*.012*sin(t*2)+run*.045*sin(t*2+.6))*w.long
 f.root[1]=f.kind.hip+bob;f.root[0]=go*(1-run)*.012*sin(t)
 for(const g of P.legs){
  // A walk sets one foot after the other; in a run they meet in pairs.
  const off=g.phase+(run>0?(g.front===(g.phase>.5)?0:.5)*0:0),trot=g.front?(g.phase<.5?.5:0):(g.phase<.5?0:.5),u=(f.step+off*(1-run)+trot*run)%1
  let dz,dy=0,fold=0,tip=0
  if(u<duty){const k=u/duty;dz=S*(.5-k);const push=ramp(.78,1,k);tip=-.1*push;fold=(g.front?.0:-.1)*push*go}
  else{const k=(u-duty)/(1-duty),e=k-sin(2*PI*k)/(2*PI);dz=S*(e-.5);const up=sin(PI*min(1,k*1.05));dy=w.lift*(1+run*1.3)*up;fold=(g.front?1.05:.55)*sin(PI*k**.8)*(1+.3*run);tip=(g.front?1.25:.95)*sin(PI*k**.65)}
  setLeg(f,g,bob,dz*go,dy*go,fold*go,tip*go)
 }
 // Breath, the nod of the walk, and the head down in the grass.
 const graze=o.graze,chew=graze*(.05*sin(f.at*5.2)+.06*sin(f.at*.9)),[n1,n2,n3]=w.graze,nod=go*.05*sin(t*2+1),look=(o.look||0)*(1-graze)
 bend(f,P.neck[0],1,0,0,n1*graze+nod+.1*run+chew);bend(f,P.neck[1],1,0,0,n2*graze);bend(f,P.neck[2],1,0,0,n3*graze-nod*.6)
 bend(f,P.neck[0],0,1,0,look*.35+graze*.22*sin(f.at*.37+o.n));bend(f,P.neck[1],0,1,0,look*.35);bend(f,P.neck[2],0,1,0,look*.4)
 bend(f,P.spine[0],0,1,0,clamp((o.spin||0)*.18,-.2,.2));bend(f,P.spine[1],0,1,0,clamp((o.spin||0)*.18,-.2,.2))
 const flick=max(0,sin(f.at*.83+o.n*2))**6,wag=f.kind.id==='cow'?.16+.5*flick:f.kind.id==='goat'?.1+.6*flick:.35
 P.tail.forEach((k,i)=>bend(f,k,0,0,1,wag*sin(f.at*(f.kind.id==='cow'?2.1:f.kind.id==='goat'?9:7)-i*.5)*(i?.6:.45)));if(f.kind.id==='shepherd'&&run>.1)bend(f,P.tail[0],1,0,0,-.5*run)
 pose(f)
}
// Who lives where: kind, size, coat, and the middle and reach of its ground.
const beasts=[['cow',.94,[1,.86,.72]],['cow',.86,[.62,.5,.42]],['cow',.72,[1.05,.96,.9]],['goat',1,[.42,.36,.34]],['goat',.86,[1.05,1,.95]],['goat',.74,[.75,.55,.42]],['shepherd',.9,[1.1,.86,.6]],['beagle',1,[1,.95,.9]],['shepherd',.78,[1.35,1.2,1]]]
export function herd({homes,open,height,blocks=()=>false,road=()=>false}){
 let list=null
 const gather=()=>{list=[];homes.forEach(([x,z,r,...who],h)=>who.forEach((b,j)=>{const [id,size,coat]=beasts[b],f=newFrame(life.kinds.get(id));let px=x,pz=z;for(let i=0;i<60;i++){const a=(i*2.4+j*2+h)%6.28,q=r*(.2+.8*((i*.618+j*.37)%1)),u=x+q*sin(a),v=z+q*cos(a);if(open(u,v,.7)&&!road(u,v)){px=u;pz=v;break}}
  f.size=size;f.tint=coat;f.x=px;f.z=pz;f.yaw=(h*1.7+j*2.1)%6.28;f.at=h*3+j;f.step=j*.3;list.push({f,x,z,r,n:list.length,v:0,graze:0,look:0,spin:0,mode:'graze',wait:2+j*3+h,goal:null,way:ways[id],id})}))}
 const clear=(x,z,u,v,r)=>{const l=hypot(u-x,v-z),n=Math.ceil(l/.6);for(let i=1;i<=n;i++)if(!open(x+(u-x)*i/n,z+(v-z)*i/n,r))return false;return true}
 function aim(o,far,away){
  const {f}=o;for(let i=0;i<14;i++){let a,d;if(away){a=atan2(f.x-away.x,f.z-away.z)+(random()-.5)*(1+i*.3);d=far*(.6+.5*random());const u=f.x+sin(a)*d,v=f.z+cos(a)*d;if((i>9||!road(u,v))&&clear(f.x,f.z,u,v,o.way.wide+.12)){o.goal=[u,v];return true}}
   else{a=random()*6.28;d=o.r*sqrt(random());const u=o.x+sin(a)*d,v=o.z+cos(a)*d;if(hypot(u-f.x,v-f.z)>3&&!road(u,v)&&clear(f.x,f.z,u,v,o.way.wide+.12)){o.goal=[u,v];return true}}}
  return false
 }
 let alarm=null
 return {
  get list(){return list},
  startle(x,z,r){if(!alarm||r>alarm.r)alarm={x,z,r}},
  // A horn: whoever stands on the road moves on.
  horn(x,z,hx,hz){if(!list)return;for(const o of list){const dx=o.f.x-x,dz=o.f.z-z,a=dx*hx+dz*hz;if(a<0||a>13||abs(dx*hz-dz*hx)>3.2||o.mode==='flee'||o.hurry>0)continue;if(random()<(o.id==='cow'?.5:.85)){const side=dx*hz-dz*hx>0?1:-1;if(aim(o,6,{x:o.f.x-hz*side*4,z:o.f.z+hx*side*4})){o.mode='walk';o.hurry=4}}else o.look=clamp(near(o.f.yaw,atan2(-dx,-dz)),-1.4,1.4)}},
  update(dt,cam,show){
   if(!life.ready)return;if(!list)gather()
   for(const o of list){
    const {f,way}=o,far=hypot(cam.x-f.x,cam.z-f.z);if(far>130){continue}
    if(alarm){const d=hypot(f.x-alarm.x,f.z-alarm.z);if(d<alarm.r&&o.mode!=='flee'&&aim(o,18,alarm)){o.mode='flee';o.wait=5+random()*4}}
    if(far<1.5&&o.mode!=='flee'&&abs(cam.y-1.7)<1.3&&!(o.hurry>0)&&aim(o,4,cam)){o.mode='walk';o.hurry=2.5}
    o.hurry=max(0,(o.hurry||0)-dt);let goal=0,face=f.yaw,g=0
    if(o.mode==='graze'){g=o.id==='cow'||o.id==='goat'?1:.0;if((o.wait-=dt)<0){if(random()<.4){o.mode='look';o.wait=2+random()*4;o.turn=(random()-.5)*1.6}else if(aim(o)){o.mode='walk'}else o.wait=2}}
    else if(o.mode==='look'){o.look+=(o.turn-o.look)*min(1,dt*2);if((o.wait-=dt)<0){o.mode='graze';o.wait=5+random()*12}}
    else if(o.goal){
     const dx=o.goal[0]-f.x,dz=o.goal[1]-f.z,d=hypot(dx,dz);face=atan2(dx,dz)
     goal=o.mode==='flee'?way.run*.8:o.hurry>0?way.walk*1.9:way.walk*(.85+.15*sin(o.n));goal=min(goal,sqrt(2*way.walk*d)+.05)
     if(o.mode==='flee')o.wait-=dt
     if(d<.35){if(o.mode==='flee'&&o.wait>0&&alarm===null&&aim(o,14,{x:f.x-sin(f.yaw),z:f.z-cos(f.yaw)})){}else{o.mode=random()<.3?'look':'graze';o.turn=(random()-.5)*1.5;o.wait=6+random()*16;o.goal=null}}
    }else{o.mode='graze';o.wait=3}
    if(o.mode!=='look')o.look*=max(0,1-dt*2)
    const a=near(f.yaw,face),rate=o.mode==='flee'?4:1.5;o.spin+=(clamp(a*2.4,-rate,rate)*ramp(0,.3,o.v+.1)-o.spin)*min(1,dt*6);f.yaw+=o.spin*dt;goal*=max(.16,ramp(1.9,.5,abs(a)))
    o.v+=clamp(goal-o.v,-dt*3.5,dt*(o.mode==='flee'?5:1.4));const nx=f.x+sin(f.yaw)*o.v*dt,nz=f.z+cos(f.yaw)*o.v*dt
    const u=nx+sin(f.yaw)*way.long*.5,w=nz+cos(f.yaw)*way.long*.5,hit=o.v>.02&&blocks(u,w,way.wide*.6)&&!blocks(f.x+sin(f.yaw)*way.long*.5,f.z+cos(f.yaw)*way.long*.5,way.wide*.6)&&!blocks(f.x,f.z,way.wide*.6)
    if(!hit&&(open(nx,nz,way.wide)||!open(f.x,f.z,way.wide))){f.x=nx;f.z=nz}else{o.v=0;o.goal=null;o.mode='graze';o.wait=1+random()*2}
    f.y+=(height(f.x,f.z)+.02-f.y)*min(1,dt*8);o.graze+=(g*(o.v<.08?1:0)-o.graze)*min(1,dt*1.7)
    if(far<100&&far>.4){gait(f,o,dt);show(f,far*.8)}
   }
   alarm=null
  }
 }
}
