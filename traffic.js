import * as T from 'three'
import {life,stage,read,pose,soften,bend,SP1} from './life.js'
import {rides} from './rides.js'
import {ride,sit,rider,seats,benches} from './riders.js'
import {herd} from './herd.js'
import {hallX} from './hall-district.js'
import {roads} from './layout.js'
// What drives on the campus and on the highway. Everybody keeps to the left,
// slows down for bends, and brakes in good time for whoever is on the road:
// the player, students, guards, a cow. They sound the horn, steer round what
// does not move, and go on when the road is clear.
const {sin,cos,PI,min,max,abs,hypot,atan2,sqrt,floor,sign,exp}=Math
const clamp=(x,a,b)=>min(b,max(a,x)),ramp=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},near=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d}
const hash=n=>{const t=sin(n*127.1+11.7)*43758.5453;return t-floor(t)}
// A line along the road: its corners are rounded, and it lies `off` metres to
// the left of the middle. Every half metre keeps its place and direction.
const STEP=.5
export function lane(points,off,closed,round=6){
 const fine=[],n=points.length
 for(let i=0;i<n;i++){
  const p=points[i],a=closed?points[(i+n-1)%n]:points[i-1],b=closed?points[(i+1)%n]:points[i+1];if(!a||!b){fine.push(p);continue}
  const la=hypot(a[0]-p[0],a[1]-p[1]),lb=hypot(b[0]-p[0],b[1]-p[1]),r=min(round,la*.48,lb*.48),A=[p[0]+(a[0]-p[0])*r/la,p[1]+(a[1]-p[1])*r/la],B=[p[0]+(b[0]-p[0])*r/lb,p[1]+(b[1]-p[1])*r/lb]
  for(let k=0;k<=10;k++){const t=k/10,u=1-t;fine.push([u*u*A[0]+2*u*t*p[0]+t*t*B[0],u*u*A[1]+2*u*t*p[1]+t*t*B[1]])}
 }
 if(closed)fine.push(fine[0])
 const shifted=fine.map((p,i)=>{const a=fine[max(0,i-1)],b=fine[min(fine.length-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];if(closed&&(i===0||i===fine.length-1)){dx=fine[1][0]-fine[fine.length-2][0];dz=fine[1][1]-fine[fine.length-2][1]}const l=hypot(dx,dz)||1;return [p[0]+dz/l*off,p[1]-dx/l*off]})
 return track(shifted,closed)
}
function track(shifted,closed){
 const at=[];let rest=0;for(let i=1;i<shifted.length;i++){const [x,z]=shifted[i-1],[u,v]=shifted[i],l=hypot(u-x,v-z);if(l<1e-6)continue;let d=rest;for(;d<l;d+=STEP)at.push([x+(u-x)*d/l,z+(v-z)*d/l]);rest=d-l}
 const N=at.length,yaw=at.map((p,i)=>{const a=at[closed?(i+N-1)%N:max(0,i-1)],b=at[closed?(i+1)%N:min(N-1,i+1)];return atan2(b[0]-a[0],b[1]-a[1])}),bend=yaw.map((y,i)=>{const a=yaw[closed?(i+N-3)%N:max(0,i-3)],b=yaw[closed?(i+3)%N:min(N-1,i+3)];return near(a,b)/(6*STEP)})
 return {at,yaw,bend,length:N*STEP,closed,
  // Place at s metres, `side` metres to the left of the line.
  place(s,side,out){const q=closed?((s/STEP)%N+N)%N:clamp(s/STEP,0,N-1.001),i=floor(q),j=closed?(i+1)%N:min(N-1,i+1),t=q-i,[x,z]=at[i],[u,v]=at[j],y=yaw[i]+near(yaw[i],yaw[j])*t;out.x=x+(u-x)*t+cos(y)*side;out.z=z+(v-z)*t-sin(y)*side;out.yaw=y;out.bend=bend[i];return out}}
}
// The round through the middle of the campus, and the one past the halls.
const south=[[0,-253],[54,-253],[58,-211],[58,-84],[56.5,-70],[43,-66.5],[31,-54],[18,-41.5],[0,-41.5]]
const north=[[hallX(14),-253],[hallX(14),-283],[hallX(9),-299],[hallX(9),-452],[84,-452],[84,-353],[61,-302],[61,-253]]
export const lanes={
 // The way round each loop that keeps its own side of the road.
 inner:lane([...south].reverse(),1.35,true),outer:lane(south,1.35,true),
 hallIn:lane([...north].reverse(),1.2,true,4),hallOut:lane(north,1.2,true,4),
 east:lane([[-186,11.2],[176,11.2]],0,false),east2:lane([[-186,14.9],[176,14.9]],0,false),west:lane([[176,22.1],[-186,22.1]],0,false),west2:lane([[176,26],[-186,26]],0,false)
}
// Trees, poles and fences stand close to some bends. The line is moved over
// just enough to clear them: among all gentle ways round, the one that stays
// on the asphalt, off the walls, apart from the other direction, and nearest
// to where it was.
const WAYS=45,GAP=.1,ROOM=1.05
export function refine(L,blockers,others=[]){
 const N=L.at.length,low=blockers.filter(b=>b.min.y<1.4&&b.max.y>.3),cost=new Float32Array(N*WAYS),off=k=>(k-33)*GAP
 for(let i=0;i<N;i++){
  const [x,z]=L.at[i],u=cos(L.yaw[i]),v=-sin(L.yaw[i]),by=low.filter(b=>b.min.x<x+5&&b.max.x>x-5&&b.min.z<z+5&&b.max.z>z-5),near=others.flatMap(o=>o.at.filter(p=>abs(p[0]-x)<6&&abs(p[1]-z)<6))
  for(let k=0;k<WAYS;k++){
   const d=off(k),a=x+u*d,b=z+v*d;let c=d*d*.05,room=9,apart=9
   for(const q of by)room=min(room,hypot(max(q.min.x-a,0,a-q.max.x),max(q.min.z-b,0,b-q.max.z)))
   for(const p of near)apart=min(apart,hypot(p[0]-a,p[1]-b))
   if(room<ROOM)c+=60+200*(ROOM-room);if(!paved(a+u*.95,b+v*.95)||!paved(a-u*.95,b-v*.95))c+=30;if(apart<2.2)c+=(2.2-apart)*6
   cost[i*WAYS+k]=c
  }
 }
 // Twice round, so that the end meets the beginning.
 const R=2*N,from=new Int8Array(R*WAYS);let best=new Float64Array(WAYS)
 for(let i=0;i<R;i++){
  const next=new Float64Array(WAYS)
  for(let k=0;k<WAYS;k++){let m=Infinity;for(const j of [-1,0,1]){const q=k+j;if(q<0||q>=WAYS)continue;const c=best[q]+(j?.12:0);if(c<m){m=c;from[i*WAYS+k]=j}}next[k]=m+cost[(i%N)*WAYS+k]}
  best=next
 }
 let k=best.indexOf(min(...best));const move=new Float32Array(N);for(let i=R-1;i>=0;i--){if(i<N+N/2&&i>=N/2)move[i%N]=off(k);k+=from[i*WAYS+k]}
 // Without corners in it.
 const soft=i=>{let t=0;for(let j=-4;j<=4;j++)t+=move[(i+j+N)%N];return t/9}
 const pts=L.at.map(([x,z],i)=>{const d=soft(i);return [x+cos(L.yaw[i])*d,z-sin(L.yaw[i])*d]});pts.push(pts[0]);return Object.assign(L,track(pts,true))
}
// How far the asphalt reaches to the left and the right of each half metre.
const paved=(x,z)=>roads.some(([a,b,c,d,w])=>{const l=(c-a)**2+(d-b)**2,t=l?clamp(((x-a)*(c-a)+(z-b)*(d-b))/l,0,1):0;return hypot(x-a-(c-a)*t,z-b-(d-b)*t)<=w/2})
export function verge(L){
 if(L.left)return L
 const reach=k=>L.at.map(([x,z],i)=>{const u=cos(L.yaw[i])*k,v=-sin(L.yaw[i])*k;let d=0;while(d<5&&paved(x+u*(d+.2),z+v*(d+.2)))d+=.2;return d})
 L.left=reach(1);L.right=reach(-1);return L
}
// kind, line, where on it (0 to 1), speed, paint, who rides, passengers
const fleet=[
 ['auto','outer',.06,6,0x1f7a4d,['m08'],['f06','m02']],['commuter','outer',.2,7.5,0x8c1b1b,['m10'],['m02']],['rickshaw','outer',.34,2.7,0xffffff,['m15'],['f14','f09']],['sedan','outer',.52,7.2,0xd9dcd8,['m17']],['cycle','outer',.66,3.6,0x1d3f6e,['m02']],['auto','outer',.82,5.8,0x2156a5,['m07'],['m10']],
 ['saloon','inner',.1,7,0x6e757c,['m08']],['cycle','inner',.26,3.8,0x7a1f22,['m08']],['auto','inner',.42,6.1,0x1f7a4d,['m02'],['f09','f06']],['tourer','inner',.58,8,0x1b3d7a,['m17']],['rickshaw','inner',.78,2.6,0xffffff,['m07'],['m08']],
 ['auto','hallOut',.08,6,0x1f7a4d,['m15'],['m08','m17']],['hatch','hallOut',.4,7,0x8a2a2c,['m10']],['cycle','hallOut',.62,3.7,0x20262b,['m07']],['commuter','hallOut',.85,7.6,0x23313f,['m08'],['f09']],
 ['rickshaw','hallIn',.12,2.7,0xffffff,['m08'],['f06','m10']],['commuter','hallIn',.38,7.4,0x8c1b1b,['m02']],['auto','hallIn',.68,5.9,0x2156a5,['m07'],['f14']],
 ['coach','west2',.3,13,0xe9ebe8,['m08']],['auto','west',.55,9,0x1f7a4d,['m02'],['m07']],['commuter','west',.9,13,0x16181b,['m10']],['saloon','east2',.2,15,0xb9bec4,['m17']],['bus','east',.62,11,0x2b6c8f,['m07']],['auto','east',.25,8.6,0x1f7a4d,['m15'],['m02','m08']],['sedan','east2',.75,14.4,0x3a4350,['m08']],['coach','east',.05,12.4,0xdfe4ea,['m02']]
]
const shirts=[[1,1,1],[.7,.85,1.1],[1.15,.8,.75],[.8,1,.8],[1.2,1.1,.8]]
export function traffic({scene,world,lite,height}){
 const {garage,people,blockers}=world,list=[],hulks=[],solid=[],look={x:0,z:0,yaw:0,bend:0},q={x:0,z:0,yaw:0,bend:0},runners=[]
 const extras=new Map();let st=null,clock=0,voice=null,others=()=>[],player=null
 const open=(x,z,r)=>!blockers.some(b=>b.min.x<x+r&&b.max.x>x-r&&b.min.z<z+r&&b.max.z>z-r&&b.min.y<1.4)
 const beasts=herd({homes:[[hallX(38),-400,20,0,1,2],[3,-146,15,3,4],[24,-27,13,5,7],[0,-240,17,6],[hallX(10),-345,16,8]],open:(x,z,r)=>open(x,z,r)&&((x+23)/13.5)**2+((z+155)/31)**2>1,height,blocks:(x,z,r)=>api.blocks(x,z,r),road:(x,z)=>roads.some(([a,b,c,d,w])=>{const l=(c-a)**2+(d-b)**2,t=l?clamp(((x-a)*(c-a)+(z-b)*(d-b))/l,0,1):0;return hypot(x-a-(c-a)*t,z-b-(d-b)*t)<w/2+.5})})
 function gather(){
  st=stage(scene,{lite});st.group.name='On the road'
  if(!lanes.ready){const {inner,outer,hallIn,hallOut}=lanes;refine(outer,blockers,[inner]);refine(inner,blockers,[outer]);refine(hallOut,blockers,[hallIn]);refine(hallIn,blockers,[hallOut]);Object.defineProperty(lanes,'ready',{value:true})}
  for(const [n,[id,line,s,pace,paint,who,more]] of fleet.entries()){
   if(lite&&n%2&&id!=='auto')continue
   const e=garage.mover(id,id==='auto'?'Auto':id,paint),p=lanes[line],[w,,l]=rides.data[id].size,two=!!seats[id].ground
   const driver=rider(who[0],shirts[floor(hash(n)*5)],.95+.04*hash(n+3)),folk=(more||[]).map((m,j)=>rider(m,shirts[floor(hash(n*3+j+7)*5)],.94+.04*hash(n+j)))
   list.push({n,id,e,p,line,s:s*p.length,pace,v:pace*.7,side:0,want:0,w,l,two,driver,folk,acc:0,wait:0,horn:0,blocked:0,fear:0,think:hash(n)*.3,crank:0,steer:0,still:0,x:0,z:0,yaw:0,heavy:/bus|coach/.test(id),high:/^(east|west)/.test(line)})
  }
  for(const c of list){settle(c);if(!c.high)verge(c.p)}
  solid.push(...list)
 }
 // The furthest it may go to either side without a wheel on the grass.
 function bound(c,s,side){
  const L=c.p,N=L.at.length,i=((floor(s/STEP)%N)+N)%N;return clamp(side,min(0,c.w/2+.05-L.right[i]),max(0,L.left[i]-c.w/2-.05))
 }
 // Both axles stay on the line, so a long body cuts the corner as it should.
 const P0={x:0,z:0,yaw:0,bend:0}
 function pose2(c,s,side,out){const half=c.l*.31;c.p.place(s+half,side,P0);const fx=P0.x,fz=P0.z;c.p.place(s-half,side,P0);out.x=(fx+P0.x)/2;out.z=(fz+P0.z)/2;out.yaw=atan2(fx-P0.x,fz-P0.z);return out}
 function settle(c){
  pose2(c,c.s,c.side,c)
  const o=c.e.group;o.position.set(c.x,height(c.x,c.z)+(c.high?.0:.035),c.z);o.rotation.set(c.pitch||0,c.yaw,c.roll||0,'YXZ')
 }
 // How far two bodies are apart; less than nothing when they overlap.
 function apart(a,al,aw,b,bl,bw){
  const dx=b.x-a.x,dz=b.z-a.z,s=sin(a.yaw),k=cos(a.yaw),u=sin(b.yaw),v=cos(b.yaw),C=abs(s*u+k*v),D=abs(s*v-k*u)
  return max(abs(dx*s+dz*k)-al/2-(bl*C+bw*D)/2,abs(dx*k-dz*s)-aw/2-(bl*D+bw*C)/2,abs(dx*u+dz*v)-bl/2-(al*C+aw*D)/2,abs(dx*v-dz*u)-bw/2-(al*D+aw*C)/2)
 }
 const N1={x:0,z:0,yaw:0}
 // Would it touch another vehicle there, nearer than it is now?
 function clash(c,s,side,gap){
  pose2(c,s,side,N1)
  for(const o of solid){if(o===c||o.gone||o.high!==c.high)continue;const dx=o.x-N1.x,dz=o.z-N1.z,r=(o.l+c.l)/2+1;if(dx*dx+dz*dz>r*r)continue;const d=apart(N1,c.l,c.w,o,o.l,o.w);if(d<gap&&d<apart(c,c.l,c.w,o,o.l,o.w)-1e-4)return o}
  return null
 }
 // How far the body would be from the player there.
 function beside(c,s,side){
  if(!player)return 9;pose2(c,s,side,N1);const dx=player.x-N1.x,dz=player.z-N1.z,u=sin(N1.yaw),v=cos(N1.yaw);return hypot(max(0,abs(dx*u+dz*v)-c.l/2),max(0,abs(dx*v-dz*u)-c.w/2))
 }
 // The nearest thing in the way within `far` metres on the way over to
 // `side`: how far off it is and how fast it moves along.
 function ahead(c,side,far,out){
  out.gap=far;out.v=c.pace;out.who=null;out.o=null;out.slow=99;const half=c.w/2,lean=c.two?.5:.3,shift=side-c.side,slow=c.v<1.3&&c.wait>1
  const meet=(x,z,r,v,who,o)=>{
   const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>(far+c.l+6)**2)return;const f=dx*sin(c.yaw)+dz*cos(c.yaw);if(f<-.3)return
   for(let d=0;d<=out.gap;d+=.9){c.p.place(c.s+c.l/2+d,c.side+clamp(shift,-d*lean,d*lean),q);const k=hypot(x-q.x,z-q.z);if(k<half+(slow&&!o&&who!=='player'?.02:r+.34)){const g=max(0,d-.3);if(g<out.gap){out.gap=g;out.v=v;out.who=who;out.o=o}return}
    // Slowly past whoever stands close to the line.
    if(!o&&d<9&&k<half+r+.95)out.slow=min(out.slow,1.9+d*.5)}
  }
  if(player)meet(player.x,player.z,.38,0,'player')
  for(const o of others())meet(o.x,o.z,.32,0,'person')
  if(!c.high){
   for(const w of people.walkers||[])meet(w.f.x,w.f.z,.3,max(0,cos(near(c.yaw,w.f.yaw))*w.v),'person')
   for(const b of beasts.list||[])for(const k of [-.33,.33])meet(b.f.x+sin(b.f.yaw)*b.way.long*k,b.f.z+cos(b.f.yaw)*b.way.long*k,b.way.wide+.1,0,'beast')
  }
  for(const o of solid){
   if(o===c||o.gone||o.high!==c.high||abs(o.x-c.x)>far+14||abs(o.z-c.z)>far+14)continue
   const turn=cos(near(c.yaw,o.yaw)),along=turn>0?o.v*turn:0
   // The body of another vehicle as three circles along its length. One
   // that comes along its own side of the road is no obstacle.
   for(const k of [-.33,0,.33]){const x=o.x+sin(o.yaw)*o.l*k,z=o.z+cos(o.yaw)*o.l*k;if(turn<-.5&&side>-.45&&c.side>-.45&&o.side>-.45)break;meet(x,z,o.w*.5,along,turn>.3?'leader':'other',o)}
  }
  return out
 }
 // Is the other side of the road free as far as it takes to get past?
 function oncoming(c,far){
  for(const o of list){
   if(o===c||o.gone||o.high!==c.high||hypot(o.x-c.x,o.z-c.z)>far+6)continue
   for(let d=-2;d<far;d+=4){c.p.place(c.s+d,-1.35,q);if(hypot(o.x-q.x,o.z-q.z)<3.6&&cos(near(q.yaw,o.yaw))<-.3)return true}
  }
  return false
 }
 // Out of sight, whoever is stuck for good starts afresh further on.
 function afresh(c,cam){
  for(let d=24;d<c.p.length-10;d+=9){
   const s=c.p.closed?(c.s+d)%c.p.length:c.s+d;if(!c.p.closed&&s>c.p.length-12)break;pose2(c,s,0,N1)
   if(hypot(N1.x-cam.x,N1.z-cam.z)<48||list.some(o=>o!==c&&!o.gone&&hypot(o.x-N1.x,o.z-N1.z)<13)||(people.walkers||[]).some(w=>hypot(w.f.x-N1.x,w.f.z-N1.z)<4)||(beasts.list||[]).some(b=>hypot(b.f.x-N1.x,b.f.z-N1.z)<5))continue
   c.s=s;c.side=c.want=0;c.v=c.pace*.5;c.wait=c.back=0;settle(c);return
  }
  c.wait=8
 }
 const A={},B={},D={}
 function drive(c,dt,far,cam){
  let cap=c.pace*(c.fear>0?1.5:1);c.fear=max(0,c.fear-dt)
  // Slow down in time for the bend ahead.
  for(let d=0;d<22;d+=2){c.p.place(c.s+d,0,look);const k=abs(look.bend);if(k>.01)cap=min(cap,sqrt((c.two?2.6:1.9)/k+2*1.3*d))}
  const seen=max(9,c.v*c.v/5+c.v*1.1+5)
  // Is there a better line past whatever stands or crawls in the way?
  if((c.think-=dt)<0){
   c.think=.25;let want=0
   if(!c.high){
    const clear=(s,d)=>{for(let k=0;k<d;k+=1.5){if(abs(bound(c,c.s+k,s)-s)>.02)return false;c.p.place(c.s+k,s,q);if(!open(q.x,q.z,c.w/2+.12))return false}return true}
    ahead(c,0,26,B)
    if(B.who&&B.gap<20&&B.v<cap*.72){
     const ways=c.w<1?[.35,-.5,-.9,.6,-1.4,-2]:[.35,-.5,-1,-1.6,-2.3,-2.7];let best=null,free=null
     const need=min(95,(B.gap+c.l+(B.o?B.o.l:0)+5)/max(.8,c.pace*.9-B.v)*(c.pace+6)+8)
     for(const s of ways){
      if(s<-.45){if(free===null)free=need<95&&!oncoming(c,need);if(!free&&c.side>-.45)break}
      ahead(c,s,26,D);if(D.gap>B.gap+7&&clear(s,min(26,B.gap+c.l+8))){best=s;break}
     }
     if(best!==null)want=best
    }
    // Nobody swerves into whoever is alongside.
    if(clash(c,c.s,want,.3)||clash(c,c.s+min(3,c.v*.7),want,.3))want=c.side
   }
   c.want=want
  }
  ahead(c,c.want,seen,A);if(!c.high)cap=min(cap,A.slow)
  let side=c.side+clamp(c.want-c.side,-1,1)*min(1,dt*1.5)*min(1,abs(c.v)*.5)*1.1
  if(!c.high)side=c.side+clamp(bound(c,c.s,side)-c.side,-dt*1.6,dt*1.6)
  const space=A.who==='beast'||A.who==='player'||A.who==='person'?2:A.v<.2?(c.two?2.4:4):1.3,room=max(0,A.gap-space)
  let goal=A.who?min(cap,sqrt(A.v*A.v*(A.gap>space*.6?1:.3)+2*2.1*room)*(room>0?1:0)):cap
  // Two that wait for each other: the one on the wrong side backs off.
  const o=A.o;c.block=c.v<.3?o:null;c.who=A.who;c.gap=A.gap;c.wait=c.v<.2&&A.who?c.wait+dt:c.v>1.5?0:c.wait
  if(o&&c.wait>2.2&&!(c.back>0)&&!(o.back>0)&&o.v<.3&&(o.block===c||c.wait>9)){const a=c.side<-.5,b=o.side<-.5;if(a!==b?a:c.n>o.n||c.wait>9)c.back=2.8}
  if(c.back>0){c.back-=dt;goal=c.back>.5&&!clash(c,c.s-1.6,c.side,.5)&&!(people.walkers||[]).some(w=>{const dx=w.f.x-c.x,dz=w.f.z-c.z,f=dx*sin(c.yaw)+dz*cos(c.yaw);return f<0&&f>-c.l/2-2&&abs(dx*cos(c.yaw)-dz*sin(c.yaw))<c.w/2+.4})?-1.3:0}
  if(c.wait>(c.high?6:14)&&far>46)return afresh(c,cam)
  const hard=A.who&&room<c.v*c.v/7,acc=clamp((goal-c.v)*2.2,hard?-7.5:-3.4,c.two?2.3:c.heavy?.9:1.5)
  c.v=c.v+acc*dt;if(goal>=0)c.v=max(0,c.v);if(abs(c.v)<.04&&abs(goal)<.05)c.v=0
  // Steel never goes through steel.
  const next=c.s+c.v*dt
  // Nor does it brush against the player: first it keeps its line, then it stops.
  if(c.v&&player){const now=beside(c,c.s,c.side),bad=e=>{const d=beside(c,next,e);return d<.6&&d<now-1e-5||d<=0&&now<=0&&c.v>0};if(bad(side)){if(!bad(c.side))side=c.side;else{c.v=0;side=c.side}}}
  if(c.v&&clash(c,next,side,.12)){c.v=0;c.wait+=dt}else{c.s=next;c.side=side}
  c.acc+=(acc*(c.v?1:0)-c.acc)*min(1,dt*6)
  if(c.p.closed)c.s=(c.s%c.p.length+c.p.length)%c.p.length;else if(c.s>c.p.length-1)c.s=1
  // Somebody in the way: the horn or the bell, again and again.
  c.horn=max(0,c.horn-dt);if(A.who&&A.who!=='leader'&&A.who!=='other'&&goal<cap*.6&&A.gap<13){c.blocked+=dt;if(!c.horn&&far<110){c.horn=2.2+hash(c.n+floor(clock))*3.4;voice?.(c.two&&c.id!=='cycle'?'beep':/cycle|rickshaw/.test(c.id)?'bell':c.heavy?'air':c.id==='auto'?'toot':'horn',c.e.group.position);beasts.horn(c.x,c.z,sin(c.yaw),cos(c.yaw));people.horn(c.x,c.z,sin(c.yaw),cos(c.yaw),c.w)}}else c.blocked=0
  c.p.place(c.s,0,look);const base=c.l*.62,turn=atan2(base*look.bend,1)+(c.want-c.side)*.1*clamp(c.v,-1,1);c.steer+=(clamp(turn,-.6,.6)-c.steer)*min(1,dt*7)
  // Weight on the springs; two wheels lean into the bend instead.
  const swing=c.v*c.v*look.bend;c.pitch=clamp(-c.acc*(c.two?.004:.0065),-.03,.045);const roll=c.two?clamp(-atan2(swing,9.81),-.5,.5):clamp(swing*.008,-.035,.035);c.roll=(c.roll||0)+(roll-(c.roll||0))*min(1,dt*5)
  c.still+=((c.two&&abs(c.v)<.5?1:0)-c.still)*min(1,dt*5);if(c.two&&c.still>.01)c.roll-=.07*c.still*min(1,dt*5)
  settle(c)
  const e=c.e;e.spin+=c.v*dt;e.steer=c.steer;e.brake=c.acc<-.7||abs(c.v)<.1?1:0
  // The pedals stop when the rider lets the bicycle roll.
  if(/cycle|rickshaw/.test(c.id)){c.ease=(c.ease||0)+((c.acc>-.3&&c.v>.3?1:0)-(c.ease||0))*min(1,dt*3);c.crank+=c.v*dt/(.34*2.5)*c.ease;e.crank=c.crank}
 }
 const follow=(f,c)=>{const o=c.e.group;f.x=o.position.x;f.y=o.position.y;f.z=o.position.z;f.yaw=c.yaw;f.turn=c.roll;f.nod=c.pitch}
 const api={beasts,list,runners,lanes,hulks,paved,
  get casts(){return st&&st.casts},get group(){return st&&st.group},
  // The voice of the horns, and who else is about.
  hear(f){voice=f},company(f){others=f},
  // A shot or a blast close by: step on it.
  startle(x,z,r){beasts.startle(x,z,r);for(const c of list)if(!c.high&&hypot(c.x-x,c.z-z)<r*.7)c.fear=6},
  struck(e){const c=list.find(c=>c.e===e);if(c)c.fear=9},
  // Before a vehicle goes up, everybody on it has jumped off and run.
  bail(e){
   const c=list.find(c=>c.e===e);if(!c)return;c.gone=true
   for(const [j,f] of [c.driver,...c.folk].entries()){const a=c.yaw+PI*.5*(j%2?1:-1)+(hash(c.n+j)-.5);f.x=c.x+sin(a)*(c.w/2+1.3);f.z=c.z+cos(a)*(c.w/2+1.3);f.y=.03;f.yaw=a;f.turn=f.nod=0;f.fade=0;f.step=hash(j);runners.push({f,a,left:16})}
  },
  // The burnt shell stays on the road, and the others have to get past it.
  hulk(e,o){const c=list.find(c=>c.e===e);if(!c)return;const h={n:99+c.n,o,w:c.w,l:c.l,high:c.high,side:-9,v:0,x:c.x,z:c.z,yaw:c.yaw};hulks.push(h);solid.push(h)},
  // Is this spot taken by a vehicle?
  blocks(x,z,r){for(const c of solid){if(c.gone||c.hidden)continue;const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>(c.l/2+r+1)**2)continue;const s=sin(c.yaw),k=cos(c.yaw),a=dx*s+dz*k,b=dx*k-dz*s;if(abs(a)<c.l/2+r*.7&&abs(b)<c.w/2+r*.7)return true}return false},
  // `where` is the player on foot, or null while only the camera moves.
  update(dt,cam,where,on=true){
   if(!life.ready||!rides.ready)return
   if(!st)gather()
   for(const h of hulks){h.x=h.o.position.x;h.z=h.o.position.z}
   dt=min(dt,.1);clock+=dt;player=where;st.clear();st.group.visible=on
   for(const c of list){
    const o=c.e.group,far=hypot(cam.x-c.x,cam.z-c.z);c.hidden=!on&&!c.high;o.visible=!c.hidden&&!c.gone;if(c.hidden){continue}
    if(c.gone)continue
    drive(c,dt,far,cam)
    if(far>(lite?45:85))continue
    const f=c.driver,s=seats[c.id],glassy=!c.two&&!/cycle|rickshaw|auto/.test(c.id);if(glassy&&far>32)continue
    follow(f,c);ride(f,c.id,{v:c.v,crank:c.crank,steer:c.steer,still:c.still,acc:c.acc,roll:c.two?-c.roll:0},dt);st.show(f,far)
    c.folk.forEach((p,j)=>{follow(p,c);if(c.two)sit(p,s.pillion,dt,true);else sit(p,benches[c.id][c.folk.length>1?j:0],dt);st.show(p,far)})
   }
   for(let k=runners.length-1;k>=0;k--){const r=runners[k],f=r.f,far=hypot(cam.x-f.x,cam.z-f.z);if((r.left-=dt)<0||far>90){runners.splice(k,1);continue}
    const v=4.6,x=f.x+sin(r.a)*v*dt,z=f.z+cos(r.a)*v*dt;if(open(x,z,.35)){f.x=x;f.z=z}else r.a+=dt*4*(k%2?1:-1);f.yaw+=near(f.yaw,r.a)*min(1,dt*6);const L=life.loops.get(f.girl?'fr1':'mr1');f.step+=v*dt/(L.stride*f.size);f.y=height(f.x,f.z)+.03;read(f,f.girl?'fr1':'mr1',f.step);bend(f,SP1,1,0,0,.08);pose(f);st.show(f,far)}
   // The cast of a guided walk.
   for(const [name,a] of extras)if(!world.actors.has(name))a.e.group.visible=false
   for(const [name,g] of world.actors){
    let a=extras.get(name);if(!a){a={e:garage.mover(g.id,name,g.id==='auto'?0x1f7a4d:g.id==='bus'?0xa73229:0x8c1b1b,g.size||1),f:rider(g.who,null,.97),x:g.x,z:g.z,v:0};extras.set(name,a)}
    const o=a.e.group,d=hypot(g.x-a.x,g.z-a.z);a.v=dt>.001?min(14,d/dt):a.v;a.e.spin+=min(d,2);a.x=g.x;a.z=g.z;o.visible=!!o.parent;o.position.set(g.x,height(g.x,g.z)+.035,g.z);o.rotation.set(0,g.yaw,0)
    if(g.size||hypot(cam.x-g.x,cam.z-g.z)>60)continue;const f=a.f;f.x=g.x;f.y=o.position.y;f.z=g.z;f.yaw=g.yaw;ride(f,g.id,{v:a.v},dt);st.show(f,hypot(cam.x-g.x,cam.z-g.z))
   }
   if(on)beasts.update(dt,cam,(f,far)=>st.show(f,far))
   st.commit()
  },
  // The engines that are heard from here: kind, speed, pull and distance.
  loud(cam,n=3){return list.filter(c=>!c.gone&&!c.hidden&&!/cycle|rickshaw/.test(c.id)).map(c=>({c,kind:c.two?'bike':c.heavy?'bus':c.id==='auto'?'auto':'car',v:c.v,pull:max(0,c.acc),d:hypot(c.x-cam.x,c.z-cam.z,cam.y-1)})).filter(e=>e.d<46).sort((a,b)=>a.d-b.d).slice(0,n)},
  // Everyone is back on the road after a restart.
  reset(){runners.length=hulks.length=0;solid.length=min(solid.length,list.length);for(const c of list){c.gone=false;c.fear=0}}
 }
 return api
}
