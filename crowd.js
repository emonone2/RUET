import * as T from 'three'
import {life,newFrame,read,calm,bend,pose,reach,follow,ease,soften,stage,PEL,SPI,SP1,SP2,NEC,HED,LUA,RUA,LHA,RHA,LTH,RTH,LFO,RFO} from './life.js'
import {paths} from './campus-life.js'
import {addaSeats} from './charu-adda.js'
import {hallSeats} from './hall-north.js'
// The people of the campus. Each has a pace of their own and a reason to
// stop, makes room for others and for the player, and runs from gunfire.
// They have no hit boxes, and shots pass them by.
const {sin,cos,PI,min,max,abs,hypot,atan2,exp,floor,sign}=Math,V=T.Vector3
const near=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d},clamp=(x,a,b)=>min(b,max(a,x)),ramp=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
// The colour each body's clothes have, so that a wanted colour can be dyed on.
const cloth={m08:[.34,.5,.72],m02:[.52,.41,.3],f06:[.19,.15,.05],f14:[.38,.33,.27],f09:[.1,.08,.06],m07:[.06,.07,.07]}
const men=['m08','m02','m17','m08','m07','m10','m02','m15','m08','m07'],women=['f06','f14','f06','f09','f06','f10','fb4','f06']
const hash=n=>{let t=(n+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const tone=new T.Color()
function dress(f,coat,r){
 const base=cloth[f.kind.id];tone.setHex(coat)
 if(base)f.tint=[tone.r,tone.g,tone.b].map((v,i)=>clamp(v/base[i],.12,i===2?5:2.4))
 else if(f.kind.id==='m15')f.tint=[[1,1,1],[.72,.84,1],[.95,.9,.74],[.66,.72,.7],[.5,.62,.86]][floor(r*5)]
 else{const k=.82+.36*r;f.tint=[k,k,k]}
 // Scarves in the colours of a winter morning.
 f.veil=[[1,1,1],[.82,.42,.47],[.36,.5,.62],[.95,.84,.6],[.24,.25,.3],[.7,.82,.72],[.62,.4,.62]][floor(r*7*3.7)%7]
}
function person(id,coat,seed){
 const f=newFrame(life.kinds.get(id)),r=hash(seed*71+9);f.girl=id[0]==='f';f.size=.965+.06*hash(seed*13+5);f.at=r*20;f.step=r;dress(f,coat,r);f.lean=f.tilt=f.was=0;f.seed=seed;return f
}
const walks={m:['mw1','mw2','mwc','mw3','mwf','mw2'],f:['fw1','fw2','fw3','fws','fw1','fw2']},rests={m:['mi1','mi2','mi3','mtext','mcall','mi1','mtext'],f:['fi1','fi2','ftext','fi1','ftext']}

export function crowd({scene,lite,blockers}){
 let st=null,walkers=null,sitters,talkers,last=null,clock=0,cars=()=>[],chairs=[]
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(12,14,18,.62)');q.addColorStop(.5,'rgba(12,14,18,.3)');q.addColorStop(1,'rgba(12,14,18,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()}),200)
 shade.frustumCulled=false;shade.count=0;shade.instanceMatrix.setUsage(T.DynamicDrawUsage);shade.name='Foot shade';shade.visible=false;scene.add(shade)
 const m=new T.Matrix4(),open=(x,z)=>!blockers.some(b=>b.min.x<x+.25&&b.max.x>x-.25&&b.min.z<z+.25&&b.max.z>z-.25&&b.min.y<1.5)
 const spot=(x,y,z,w,d)=>{if(shade.count>=200)return;m.makeScale(w,1,d).setPosition(x,y,z);shade.setMatrixAt(shade.count++,m)}
 function gather(){
  st=stage(scene,{lite});walkers=[];let n=0
  for(const [pi,[x,z,u,v,coats,ride]] of paths.entries()){
   if(ride)continue
   const length=hypot(u-x,v-z),ax=(u-x)/length,az=(v-z)/length
   coats.forEach((coat,i)=>{
    const seed=pi*17+i*5+1,r=hash(seed),girl=coat===0x884c6b||coat===0x563584||r<.36,list=girl?women:men,f=person(list[floor(hash(seed+300)*list.length)],coat,seed)
    const set=walks[f.girl?'f':'m'],clip=set[floor(hash(seed+40)*set.length)],c=life.loops.get(clip),k=f.kind.hip/(f.girl?.917:.895)*f.size
    walkers.push({f,x,z,ax,az,length,clip,stride:c.stride*k,pace:c.stride/c.len*k*(.95+.13*hash(seed+8)),s:hash(seed+77)*length,dir:i%2?1:-1,lane:(i%2?1:-1)*(.3+.25*hash(seed+3)),off:0,want:0,v:0,mode:'walk',wait:0,path:pi,rest:'',n:n++})
   })
  }
  for(const w of walkers)w.f.yaw=atan2(w.ax*w.dir,w.az*w.dir)
  // Friends who have stopped for a word, off to the side of the busy walks.
  talkers=[];for(const [i,[pi,t]] of [[3,.25],[7,.5],[12,.2],[13,.7],[16,.45],[22,.55],[26,.4],[27,.6],[29,.3],[39,.6],[17,.35],[36,.5]].entries()){
   const [x,z,u,v]=paths[pi],l=hypot(u-x,v-z);let place=null
   for(const d of [1.15,-1.15,1.5,-1.5,.9,-.9]){const a=x+(u-x)*t-d*(v-z)/l,b=z+(v-z)*t+d*(u-x)/l;if(open(a,b)&&open(a+.6,b)&&open(a-.6,b)&&open(a,b+.6)&&open(a,b-.6)){place=[a,b];break}}
   if(!place)continue
   const count=2+(i%3===0),base=hash(i+900)*6
   for(let j=0;j<count;j++){const a=base+j*2*PI/count,seed=2000+i*9+j,girl=hash(seed)<.4,list=girl?women:men,f=person(list[floor(hash(seed+1)*list.length)],[0x2f6f8f,0x9a3f4a,0x6e7f5a,0xc08a3a,0x5d4c8f,0x39434a][floor(hash(seed+4)*6)],seed);f.x=place[0]+sin(a)*.58;f.z=place[1]+cos(a)*.58;f.y=.03;f.yaw=a+PI+.2*(hash(seed+6)-.5);talkers.push({f,j,i,clip:''})}
  }
  // At the tables of Charu Adda and the food court.
  sitters=[...addaSeats,...hallSeats].map(([x,y,z,a,coat],i)=>{const seed=3000+i*7,girl=hash(seed)<.3,list=girl?women.filter(w=>w!=='f10'):men,f=person(list[floor(hash(seed+2)*list.length)],coat,seed);f.x=x;f.z=z;f.y=y;f.yaw=a;return {f,clip:f.girl?'fsit':i%3?'msit':'msitg'}})
 }
 const glance=(f,x,y,z,share)=>{const a=near(f.yaw,atan2(x-f.x,z-f.z)),d=hypot(x-f.x,z-f.z);if(abs(a)>1.5)return;const t=clamp(a,-1,1)*share,e=clamp(atan2(y-f.y-1.6*f.size,d),-.5,.5)*share;bend(f,NEC,0,1,0,t*.4);bend(f,HED,0,1,0,t*.6);bend(f,HED,1,0,0,-e)}
 function stepOn(w,dt,cam,alarm){
  const f=w.f;let goal=0
  if(alarm&&w.mode!=='flee'&&w.mode!=='cower'){const d=hypot(f.x-alarm.x,f.z-alarm.z);if(d<alarm.r){w.mode='flee';w.fear=7+hash(w.n)*6;w.hold=.15+hash(w.n+5)*.45+d*.006;const along=(alarm.x-w.x)*w.ax+(alarm.z-w.z)*w.az;w.dir=w.s>along?1:-1;if(w.dir>0?w.length-w.s<5:w.s<5)if(d>9)w.dir*=-1;ease(f,.35)}}
  const ahead=w.dir>0?w.length-w.s:w.s
  if(w.mode==='walk'){
   goal=min(w.pace,Math.sqrt(2*1.1*max(0,ahead))+.05)
   if(ahead<.12){w.mode='rest';w.wait=3+hash(floor(clock*7)+w.n)*13;const r=rests[f.girl?'f':'m'];w.rest=r[floor(hash(floor(clock)+w.n*3)*r.length)];ease(f,.6)}
   // Room for whoever stands or comes ahead on the same walk.
   let side=0
   const room=(x,z,wide,d0)=>{const dx=x-f.x,dz=z-f.z,a=(dx*w.ax+dz*w.az)*w.dir,b=dx*-w.az+dz*w.ax;if(a>-.2&&a<d0&&abs(b)<wide){const s=b>0?-1:1;side+=s*(wide-abs(b)+.15)*ramp(d0,d0*.35,a);if(a<.75&&a>.05&&abs(b)<.38)goal*=ramp(.35,.75,a)}}
   if(abs(cam.y-1.7)<1.2)room(cam.x,cam.z,.8,2.8)
   // Traffic: wait at the edge while something comes, walk round what stands.
   let wide=.85,shut=false
   for(const c of cars()){
    if(c.gone||c.hidden)continue;const dx=f.x-c.x,dz=f.z-c.z;if(dx*dx+dz*dz>(c.l/2+13)**2)continue
    const s=sin(c.yaw),k=cos(c.yaw),a=dx*s+dz*k-c.l/2,b=dx*k-dz*s,half=c.w/2+.35,toward=(w.ax*k-w.az*s)*w.dir*-sign(b)
    if(c.v>1.1&&a>-c.l&&a/c.v<2.4){if(abs(b)>half&&abs(b)-toward*w.pace*max(.7,a/c.v+.5)<half&&toward>.2)goal*=ramp(.05,1.1,abs(b)-half);else if(abs(b)<half&&a>0)goal*=1.3}
    for(const q of [-.36,-.12,.12,.36]){const x=c.x+s*c.l*q,z=c.z+k*c.l*q;if(hypot(x-f.x,z-f.z)<c.w/2+3.4){room(x,z,c.w/2+.5,c.w/2+2.6);wide=max(wide,c.w/2+.9)}}
    const u=f.x+w.ax*w.dir*.45-c.x,v=f.z+w.az*w.dir*.45-c.z;if(abs(u*s+v*k)<c.l/2+.22&&abs(u*k-v*s)<c.w/2+.22&&max(abs(u*s+v*k)/c.l,abs(u*k-v*s)/c.w)<max(abs(dx*s+dz*k)/c.l,abs(b)/c.w))shut=true
   }
   if(w.quick>0){w.quick-=dt;goal*=1.45}
   if(shut){goal=0;if((w.shut=(w.shut||0)+dt)>5){w.shut=0;w.dir*=-1}}else w.shut=0
   for(const o of walkers)if(o!==w&&o.path===w.path&&abs(o.s-w.s)<2.6)room(o.f.x,o.f.z,.62,2.2)
   w.want=clamp(side,-wide,wide);if(w.want&&abs(w.want-w.tried)>.2){w.tried=w.want;const q=w.lane+w.want;if(!open(f.x-w.az*(q-w.lane-w.off),f.z+w.ax*(q-w.lane-w.off)))w.want=0}else if(!w.want)w.tried=0
  }else if(w.mode==='rest'){if((w.wait-=dt)<0){w.mode='walk';w.dir*=-1;ease(f,.5)}}
  else if(w.mode==='flee'){
   if((w.hold-=dt)<0)goal=3.1+hash(w.n)*.7;w.fear-=dt;if(ahead<.5||w.fear<0){w.mode='cower';w.wait=ahead<.5?6+hash(w.n+1)*7:0;ease(f,.5)}
  }else if((w.wait-=dt)<0){w.mode='walk';if(ahead<2)w.dir*=-1;ease(f,.7)}
  // Turn towards the way ahead first, then set off.
  const face=atan2(w.ax*w.dir,w.az*w.dir)+clamp((w.want-w.off)*.9,-.5,.5)*-w.dir,a=w.mode==='rest'||w.mode==='cower'?0:near(f.yaw,face),rate=w.mode==='flee'?6:2.6
  const spin=clamp(a*4,-rate,rate);w.spin=(w.spin||0)+(spin-(w.spin||0))*min(1,dt*9);f.yaw+=w.spin*dt;goal*=ramp(1.5,.5,abs(a))
  const most=(goal>w.v?(w.mode==='flee'?5:1.5):2.6)*dt;w.v+=clamp(goal-w.v,-most,most);w.s=clamp(w.s+w.v*w.dir*dt,0,w.length);w.off+=clamp(w.want-w.off,-.75*dt,.75*dt)*min(1,w.v*2)
  const q=w.lane+w.off;f.x=w.x+w.ax*w.s-w.az*q;f.z=w.z+w.az*w.s+w.ax*q;f.y=.038
 }
 function carry(w,dt,cam,far){
  const f=w.f,v=w.v,g=f.girl?'f':'m',run=g+'r1',R=life.loops.get(run),fast=ramp(1.9,2.7,v),turning=min(.55,abs(w.spin||0)*.3),go=max(ramp(.03,.5,v),turning)
  f.at+=dt;f.step+=(v+turning*.5)*dt/(w.stride+(R.stride*f.size-w.stride)*fast)
  const still=w.mode==='rest'?w.rest:w.mode==='cower'?'mcr':g+'i1',S=life.loops.get(still);read(f,still,f.at/S.len)
  if(go>0){if(fast<1)read(f,w.clip,f.step,go);if(fast>0)read(f,run,f.step,fast<1?fast*go:go)}
  const a=clamp((v-f.was)/max(dt,.008),-5,5);f.was=v;f.lean+=(a*.02+.05*fast-f.lean)*min(1,dt*7);f.tilt+=(-(w.spin||0)*v*.035-f.tilt)*min(1,dt*6)
  bend(f,SP1,1,0,0,f.lean);bend(f,PEL,0,0,1,f.tilt);if(w.mode==='cower'){bend(f,SP2,1,0,0,.35);bend(f,HED,1,0,0,.3)}
  if(far<5&&w.mode!=='flee'&&w.mode!=='cower'&&hash(w.n+floor(f.at/4))<.7)glance(f,cam.x,cam.y,cam.z,ramp(5,3,far))
  pose(f);soften(f,dt)
 }
 let alarm=null
 return {
  get casts(){return st&&st.casts},get group(){return st&&st.group},get walkers(){return walkers},
  // A shot or a blast at x,z that is heard up to r metres away.
  startle(x,z,r){if(!alarm||r>alarm.r)alarm={x,z,r}},
  // The chairs people sit on. They come free when somebody takes cover.
  seats(list){chairs=list},
  // The vehicles everybody keeps clear of.
  roads(f){cars=f},
  // A horn: whoever stands on the road moves on, whoever walks there hurries.
  horn(x,z,hx,hz,wide){for(const w of walkers||[]){const dx=w.f.x-x,dz=w.f.z-z,a=dx*hx+dz*hz;if(a<0||a>14||abs(dx*hz-dz*hx)>wide/2+1)continue;if(w.mode==='rest')w.wait=min(w.wait,.3+.5*hash(w.n+floor(clock)));else w.quick=3.5}},
  update(time,cam,on){
   if(!life.ready)return false
   if(!walkers)gather()
   st.group.visible=shade.visible=on;if(!on){last=null;alarm=null;return true}
   const dt=last===null?0:clamp(time-last,0,.1);last=time;clock+=dt;st.clear();shade.count=0
   for(const w of walkers){stepOn(w,dt,cam,alarm);const far=hypot(cam.x-w.f.x,cam.z-w.f.z);if(far<(lite?60:105)&&far>.5){if(far<45||(floor(clock*30)+w.n)%2||!w.seen){carry(w,far<45?dt:dt*2,cam,far);w.seen=true}st.show(w.f,far);spot(w.f.x,.05,w.f.z,1,1)}else w.seen=false}
   const turn=floor(clock/5.5)
   for(const t of talkers){const f=t.f,far=hypot(cam.x-f.x,cam.z-f.z);if(far>70)continue;f.at+=dt
    const speaks=(turn+t.i)%(2+(t.i%3===0))===t.j,clip=(f.girl?'f':'m')+(speaks?'talk':'list');if(clip!==t.clip){t.clip=clip;ease(f,.8)}read(f,clip,f.at/life.loops.get(clip).len);if(far<3)glance(f,cam.x,cam.y,cam.z,.6);pose(f);soften(f,dt);st.show(f,far);spot(f.x,.05,f.z,1,1)}
   for(const s of sitters){const f=s.f,far=hypot(cam.x-f.x,cam.z-f.z)
    // At a shot or a blast they get down beside the chair, and sit again later if it still stands.
    if(alarm&&hypot(f.x-alarm.x,f.z-alarm.z)<alarm.r){
     if(!s.seat){s.seat=[f.x,f.y,f.z];s.chair=chairs.find(c=>hypot(c.p.x-f.x,c.p.z-f.z)<1)||null;s.low=s.chair?s.chair.p.y:f.y-.46
      let best=-1;for(const k of [-1,1]){const x=f.x+k*.68*cos(f.yaw),z=f.z-k*.68*sin(f.yaw),room=s.chair?s.chair.room.items.reduce((n,i)=>i===s.chair||i.on||i.hang?n:min(n,hypot(i.p.x-x,i.p.z-z)-i.span*.6),9):1;if(room>best){best=room;s.side=[x,z]}}}
     if(!s.down)ease(f,.45);s.down=true;s.wait=7+hash(s.seat[0])*8;if(s.chair)s.chair.kept=false
    }
    if(s.seat&&(s.down||s.off>0)){
     if(s.down&&(s.wait-=dt)<0&&!s.chair?.bodies){s.down=false;ease(f,.7)}
     s.off=clamp((s.off||0)+(s.down?dt/.5:-dt/.8),0,1);const k=s.off*s.off*(3-2*s.off);f.x=s.seat[0]+(s.side[0]-s.seat[0])*k;f.z=s.seat[2]+(s.side[1]-s.seat[2])*k;f.y=s.seat[1]+(s.low-s.seat[1])*k
     if(!s.off&&s.chair)s.chair.kept=true
     if(s.off>.35){if(far>65)continue;f.at+=dt;const over=s.down&&s.wait<0,clip=over?(f.girl?'fi1':'mi1'):'mcr';if(over&&!s.up){s.up=true;ease(f,.8)}else if(!over)s.up=false;read(f,clip,f.at/life.loops.get(clip).len);if(!over){bend(f,SP2,1,0,0,.35);bend(f,HED,1,0,0,.3)}pose(f);soften(f,dt);st.show(f,far);spot(f.x,s.low+.02,f.z,1,1);continue}
    }
    if(far>65)continue;f.at+=dt;read(f,s.clip,f.at/life.loops.get(s.clip).len);f.root[1]=.1;f.root[2]=-.06;if(far<4)glance(f,cam.x,cam.y,cam.z,.5);pose(f)
    st.show(f,far)}
   alarm=null;st.commit();shade.instanceMatrix.needsUpdate=true;return true
  }
 }
}
