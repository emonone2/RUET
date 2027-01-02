import * as T from 'three'
import {interiors,indoors} from './interior.js'
import {crew,pose,fall,flop,newBody,struck,HEAD} from './crew.js'
// Rescue mission. Masked gunmen have seized one building after another and
// hold students there. Clear the guards, untie the students, move on.
const V=T.Vector3,{sin,cos,PI,hypot,random,min,max,abs,floor,ceil,atan2,exp,sign}=Math
// start: where the player is dropped. hold: where the students kneel.
// posts: where the guards stand, moved to the nearest free ground.
// `k` marks the ones who stand with the students until the alarm.
export const missions=[
 {id:'cse',name:'CSE',bn:'সিএসই ভবন',start:[30,-42],hold:[86,-107],posts:[[73,-87.5],[85,-80],[79,-96.5],[73,-101],[83,-105,'k'],[89,-109,'k']]},
 {id:'eee',name:'EEE',bn:'ত্রিপল ই ভবন',start:[58.5,-102],hold:[70.5,-159.5],posts:[[60,-147],[76,-141.5],[86,-153],[91.5,-146.5],[95,-147],[80,-159.5,'k'],[74,-159.5,'k']]},
 {id:'architecture',name:'ARCHITECTURE',bn:'আর্কিটেকচার ভবন',start:[-88,-108],hold:[-116,-172],posts:[[-101,-164],[-104,-152],[-93,-150],[-108,-172],[-101,-172],[-117.5,-158],[-113,-172.5,'k']]},
 {id:'civil',name:'CIVIL',bn:'সিভিল ভবন',start:[-45,-101],hold:[-69.5,-136],posts:[[-57,-145],[-56,-133],[-47,-146],[-69.5,-144.5],[-69.5,-152],[-69.5,-128],[-69.5,-139,'k'],[-70.5,-133,'k']]},
 {id:'mechanical',name:'MECHANICAL',bn:'মেকানিক্যাল ভবন',start:[57,-60],hold:[44,-99],posts:[[14,-80],[27,-80.5],[42,-81],[20.5,-89],[31,-88],[14,-94],[45,-88],[38,-97,'k'],[49,-97,'k']]},
 {id:'library',name:'CENTRAL LIBRARY',bn:'কেন্দ্রীয় লাইব্রেরি',start:[0,-214],hold:[-18.5,-281],posts:[[-11,-267],[1,-266],[-3,-256],[9,-271],[-4.5,-278.5],[-10,-287],[3,-284],[-18.5,-286.5,'k'],[-16.5,-279,'k']]},
 {id:'zia',name:'ZIA HALL',bn:'জিয়া হল',start:[-88,-222],hold:[-113,-286],posts:[[-100,-266],[-86,-258],[-110,-267],[-93.5,-276],[-85.5,-276],[-101.5,-276],[-80,-281],[-93.5,-286],[-117.5,-284,'k'],[-109,-287,'k']]},
 {id:'admin',name:'ADMINISTRATION',bn:'প্রশাসনিক ভবন',start:[-34,-24],hold:[-58,-82],posts:[[-18,-75],[-6,-78],[-20,-65],[-9,-85],[-32.5,-82],[-42.5,-80],[-35.5,-68],[-46.5,-70],[-58.5,-69],[-62,-79,'k'],[-53,-84,'k']]}
]
// Full health counts as 200%. What is lost stays lost until the next building.
export const HEALTH=2
const key='ruet-skyguard-rescue'
const load=()=>{try{const n=JSON.parse(localStorage.getItem(key));return Number.isInteger(n)&&n>=0&&n<missions.length?n:0}catch{return 0}}
const store=n=>{try{localStorage.setItem(key,JSON.stringify(n))}catch{}}
// The ways are looked up on a grid of half metres, fine enough to pass
// between the tables of a room.
const N=224,GRID=2,GUARD=34,coats=[0x2f6f8f,0x9a3f4a,0x3f7a55,0xc08a3a,0x5d4c8f],skins=[0xb87856,0xcd9068,0xa96440,0xc58960],hairs=[0x251e22,0x1b1b22,0x362722]
const bearing=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d}

export function rescue({scene,world,ground,free,marks,noise,shot,camera,lite=false,pierce=()=>false,whiz}){
 const team=crew(scene,lite),aim=()=>world.ballistics
 const quest={active:false,index:load(),phase:'idle',health:HEALTH,hurt:0,hurtFrom:0,progress:0,foes:[],held:[],kills:0,heads:0,hit:0,kill:0,time:0,events:[]}
 let here=missions[0],cells=new Uint8Array(N*N),toPlayer=new Int16Array(N*N),leave=new Int16Array(N*N),flowAt=0,x0=0,z0=0,clock=0,tokens=0,noiseAt=-9
 const from=new V(),to=new V(),tmp=new V(),down=new V(0,-1,0)
 const cell=(x,z)=>{const i=floor((x-x0)*GRID),j=floor((z-z0)*GRID);return i<0||j<0||i>=N||j>=N?-1:j*N+i}
 const open=(x,z)=>{const k=cell(x,z);return k>=0&&cells[k]===1}
 // The visible floor: slabs and steps lie a little above the flat ground.
 function floorAt(x,z){
  const g=ground(x,z);from.set(x,g+.75,z);const h=aim().solidHit(from,down,.8);return h&&h.normal.y>.8?max(g,h.point.y):g+.03
 }
 function survey(){
  x0=floor((here.hold[0]+here.start[0]-N/GRID)/2);z0=floor((here.hold[1]+here.start[1]-N/GRID)/2)
  // Only what can be reached on foot from the students counts as open.
  const seen=new Uint8Array(N*N),list=[];tmp.y=1.72
  // What stands in the way, sorted into squares of eight metres.
  const S=16,W=ceil(N/S),near=Array.from({length:W*W},()=>[])
  for(const b of world.blockers){
   const a=max(0,floor((b.min.x-.4-x0)*GRID/S)),c=min(W-1,floor((b.max.x+.4-x0)*GRID/S)),d=max(0,floor((b.min.z-.4-z0)*GRID/S)),e=min(W-1,floor((b.max.z+.4-z0)*GRID/S))
   for(let j=d;j<=e;j++)for(let i=a;i<=c;i++)near[j*W+i].push(b)
  }
  const ok=k=>{const i=k%N,j=floor(k/N);tmp.x=x0+(i+.5)/GRID;tmp.z=z0+(j+.5)/GRID;return free(tmp,.36,false,near[floor(j/S)*W+floor(i/S)])}
  let k=cell(...here.hold);if(k>=0&&!ok(k))for(let r=1;r<12&&!seen[k];r++)for(const [i,j] of [[r,0],[-r,0],[0,r],[0,-r]])if(ok(k+i+j*N)){k+=i+j*N;r=99;break}
  cells.fill(0);seen[k]=1;list.push(k)
  while(list.length){const c=list.pop();if(!ok(c))continue;cells[c]=1;const i=c%N,j=floor(c/N);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=c+a+b*N;if(i+a>=0&&i+a<N&&j+b>=0&&j+b<N&&!seen[n]){seen[n]=1;list.push(n)}}}
 }
 // Steps to the player from every open cell, followed downhill by the guards.
 function field(px,pz,flow=toPlayer){
  flow.fill(-1);let k=cell(px,pz)
  if(k<0||!cells[k]){
   // Off the walkable ground, or off the grid: the nearest cell that is open.
   let least=1e9;const u=(px-x0)*GRID-.5,v=(pz-z0)*GRID-.5;k=-1;for(let c=0;c<N*N;c++)if(cells[c]){const d=(c%N-u)**2+(floor(c/N)-v)**2;if(d<least){least=d;k=c}}
   if(k<0)return false
  }
  const q=[k];flow[k]=0
  for(let h=0;h<q.length;h++){const c=q[h],i=c%N;for(const a of [1,-1,N,-N]){const n=c+a;if(n<0||n>=N*N||(a===1&&i===N-1)||(a===-1&&i===0)||!cells[n]||flow[n]>=0)continue;flow[n]=flow[c]+1;q.push(n)}}
  return true
 }
 function spot(x,z,taken,gap=1.3){
  let best=null,score=1e9;const R=14*GRID
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){
   const a=(floor(x*GRID)+i+.5)/GRID,b=(floor(z*GRID)+j+.5)/GRID;if(!open(a,b))continue
   const d=hypot(a-x,b-z);if(d>=score||taken.some(t=>hypot(t[0]-a,t[1]-b)<gap))continue
   score=d;best=[a,b]
  }
  if(best)taken.push(best);return best
 }
 const figure=(x,z,yaw,more)=>({x,z,y:floorAt(x,z),yaw,phase:random()*6,speed:0,crouch:0,aim:0,pitch:0,local:newBody(),world:newBody(),front:new V(),gone:false,dead:null,...more})
 function deploy(index){
  quest.index=index;here=missions[index];survey();quest.foes=[];quest.held=[];quest.phase='assault';quest.progress=0;quest.health=HEALTH;tokens=0;quest.alert=false;surveyed=clock;quest.waves=0
  const taken=[]
  for(const [i,[a,b]] of [[0,0],[1.4,.2],[-1.4,.2],[.7,1.2],[-.7,1.2]].entries()){
   const p=spot(here.hold[0]+a,here.hold[1]+b,taken,.95);if(!p)continue
   quest.held.push(figure(p[0],p[1],atan2(here.start[0]-p[0],here.start[1]-p[1])+(random()-.5)*.6,{foe:false,kneel:1,bound:1,cheer:0,seed:i,badge:i%2===0,long:i===1||i===4,short:i===2,skin:skins[i%4],hair:hairs[i%3],colors:[coats[(i+index)%5],[0x324055,0x343439,0x293039][i%3]],look:new V(0,0,1)}))
  }
  for(const [a,b,stay] of here.posts){
   const p=spot(a,b,taken,1.8);if(!p)continue
   const second=beat(p,[...taken])
   quest.foes.push(figure(p[0],p[1],atan2(here.start[0]-p[0],here.start[1]-p[1]),{foe:true,armed:true,hp:100,post:p,beat:[p,second],leg:0,wait:random()*4,state:'guard',keep:!!stay,inside:!!indoors(...p),see:random()*.2,seen:false,react:0,burst:0,next:0,rest:0,goal:null,flinch:0,colors:[0x24262b,0x1d1f24],look:new V(0,0,1),gun:{p:new V(),q:new T.Quaternion(),dir:new V(0,0,1),free:false}}))
  }
  quest.total=quest.foes.length;for(const b of flight)b.live=false;seenAt.copy(camera);pace.set(0,0,0);const {entrance,doors:[[dx,dz]]}=interiors.find(o=>o.id===here.id),[gx,gz]=here.gate=entrance,g=spot(gx+sign(gx-dx)*4,gz+sign(gz-dz)*4,[])||entrance;field(g[0],g[1],leave)
 }
 // The far end of a beat lies on a straight, open line from the post.
 function beat(p){
  for(let n=0;n<14;n++){
   const a=random()*6.28,r=2+random()*4,q=[floor(p[0]+cos(a)*r)+.5,floor(p[1]+sin(a)*r)+.5];let ok=true
   for(let k=0;k<=8&&ok;k++){tmp.set(p[0]+(q[0]-p[0])*k/8,1.72,p[1]+(q[1]-p[1])*k/8);ok=open(tmp.x,tmp.z)&&free(tmp,.32)}
   if(ok)return q
  }
  return p
 }
 const eye=new V()
 function sees(o){
  eye.set(o.x,o.y+1.6-.4*o.crouch,o.z);to.subVectors(camera,eye);const d=to.length();if(d>75)return false
  to.divideScalar(d);return !aim().solidHit(eye,to,d-.35)
 }
 function rouse(o,after=.2+random()*.5){if(o.dead||o.state!=='guard')return;o.state='fight';o.react=after;o.rest=0
  // One who knows is enough: word goes round the whole building.
  if(!quest.alert){quest.alert=true;alarm(o.x,o.z)}}
 function alarm(x,z,r=1e9){for(const o of quest.foes)if(hypot(o.x-x,o.z-z)<r)rouse(o,.3+random()*.9)}
 // A guard who cannot get through any more, with a wreck or rubble in the way,
 // comes back into the fight from a place that the player does not see.
 function regroup(o){
  let best=null,score=1e9
  for(let n=0;n<160;n++){
   const c=floor(random()*N*N),far=toPlayer[c]/GRID;if(far<12||!cells[c])continue
   const [x,z]=mid(c),s=abs(far-20);if(s>=score||hypot(x-camera.x,z-camera.z)<9||quest.foes.some(e=>e!==o&&!e.dead&&hypot(e.x-x,e.z-z)<1)||!free({x,y:1.72,z},.34))continue
   if(sees({x,z,y:floorAt(x,z),crouch:0}))continue
   best=[x,z];score=s
  }
  if(!best)return
  [o.x,o.z]=best;o.y=o.level=floorAt(...best);o.vx=o.vz=0;o.way=o.goal=o.side=null;o.wayFor=0;quest.moved=(quest.moved||0)+1
 }
 // Every few seconds: has whoever is on the way to the player come closer?
 let surveyed=-99
 function progress(o,k,dt){
  const far=k>=0&&toPlayer[k]>=0?toPlayer[k]/GRID:99
  if(o.seen||far<4){o.mark=null;return}
  o.mark??={t:0,x:o.x,z:o.z,far,px:camera.x,pz:camera.z,tries:0}
  const w=o.mark;if((w.t+=dt)<2.5)return
  const held=hypot(o.x-w.x,o.z-w.z)<1||hypot(camera.x-w.px,camera.z-w.pz)<2&&w.far-far<1
  w.tries=held?w.tries+1:0;w.t=0;w.x=o.x;w.z=o.z;w.far=far;w.px=camera.x;w.pz=camera.z
  // Look at the ground again first: something may have fallen or burnt out.
  if(w.tries===1&&clock-surveyed>4){surveyed=clock;survey();flowAt=0;o.wayFor=0}
  else if(w.tries>1){w.tries=0;regroup(o)}
 }
 function kill(o,push,at){
  if(o.dead)return
  o.hp=0;if(o.token){o.token=false;tokens--}
  o.dead=fall(o.world,push,at,tmp.copy(o.front).multiplyScalar(o.speed));o.dead.v=0
  const g=o.gun;g.free=true;g.v=new V(push.x*.25+random()-.5,1.4+random(),push.z*.25+random()-.5);g.w=new V(random()*6-3,random()*6-3,random()*6-3);g.rest=false
  quest.kills++;quest.kill=.5;quest.last={who:o,at:at.clone()};alarm(o.x,o.z)
  // Each loss outside brings help out of the building, two at a time.
  if(!indoors(camera.x,camera.z)){const help=quest.foes.filter(f=>!f.dead&&f.inside&&!f.keep&&!f.rush).sort((a,b)=>hypot(a.x-camera.x,a.z-camera.z)-hypot(b.x-camera.x,b.z-camera.z)).slice(0,2);for(const f of help){f.rush=true;rouse(f,.2);f.lost=2}quest.rushed=help.length}else quest.rushed=0
  if(!quest.foes.some(f=>!f.dead)){quest.phase='free';quest.events.push('clear')}else quest.events.push('kill')
 }
 // The player's bullet. Returns how far it flew when it met a guard.
 function shoot(origin,dir,far,hush){
  noiseAt=clock
  let best=null,who=null
  for(const o of quest.foes)if(!o.gone){const h=struck(o,origin,dir,best?best.distance:far);if(h){best=h;who=o}}
  // A loud rifle wakes the post, and so does a bullet that passes close by.
  alarm(origin.x,origin.z,hush?13:GUARD);if(!best)for(const o of quest.foes){tmp.set(o.x-origin.x,o.y+1.2-origin.y,o.z-origin.z);const t=tmp.dot(dir);if(t>0&&tmp.addScaledVector(dir,-t).length()<4)rouse(o)}
  return best&&{...best,who}
 }
 const harm=(part,power)=>part==='head'?100:part==='body'?36*power:22*power
 // Whether this blow would bring down the last guard.
 const lethal=({who,part},power=1)=>!who.dead&&who.hp<=harm(part,power)&&!quest.foes.some(o=>o!==who&&!o.dead)
 function wound({who:o,part,joint},point,dir,power=1){
  marks.dust(point,tmp.copy(dir).negate(),part==='head'?0x55585e:0x3c3e44,.8);noise(part==='head'?'metal':'earth',point,.8)
  if(o.dead){o.dead.still=0;o.dead.age=min(o.dead.age,3);o.dead.old[joint].addScaledVector(dir,-.05);return}
  quest.hit=.22;o.hp-=harm(part,power);o.flinch=1;o.push={x:dir.x*power,z:dir.z*power};o.slow=.45;rouse(o,.25);alarm(o.x,o.z)
  if(part==='head')marks.sparks(point,tmp.copy(dir).negate(),5)
  if(o.hp<=0){if(part==='head')quest.heads++;kill(o,tmp.copy(dir).multiplyScalar(part==='head'?6:4.6).add(new V(0,.9,0)).clone(),point.clone())}
 }
 // Exploding vehicles and air conditioners throw the guards near them.
 function blast(p,power){
  if(quest.phase!=='assault')return
  for(const o of quest.foes)if(!o.dead){const d=hypot(o.x-p.x,o.z-p.z),reach=2.2+5*power;if(d<reach&&abs(o.y+1-p.y)<4){kill(o,new V(o.x-p.x,0,o.z-p.z).normalize().multiplyScalar(9*(1-d/reach)+3).add(new V(0,4,0)),new V(p.x,o.y+.6,p.z))}else if(d<35)rouse(o)}
 }
 // A shot leaves along the barrel, flies at its own speed, drops with gravity
 // and is stopped by whatever it meets: a wall, a car, a pane, or the player.
 const SPEED=330,flight=Array.from({length:40},()=>({live:false,p:new V(),v:new V(),far:0,who:null,near:9})),stride=new V(),heart=new V(),pace=new V(),seenAt=new V()
 function fireAt(o,moving){
  const g=o.gun,muzzle=g.p.clone().addScaledVector(g.dir,.46),d=muzzle.distanceTo(camera)
  shot(muzzle);marks.sparks(muzzle,g.dir,3);marks.puff(muzzle,g.dir.clone().multiplyScalar(1.5),.05,.8,.4,.2,0xc9c4b8)
  // The empty case is thrown out to the right of the gun.
  tmp.set(0,.03,-.02).applyQuaternion(g.q).add(g.p);marks.shell(tmp.clone(),new V(-1,.75,-.1).applyQuaternion(g.q).multiplyScalar(1.7+random()).add(new V(0,.6,0)),1)
  // The first rounds of an exchange go wide, and running makes a hard target.
  const chance=min(.42,max(.07,.5-d*.0085))*(1-.5*moving)*(o.shots++<2?.25:1)*(o.flinch>.2?.4:1),good=random()<chance
  to.copy(camera);to.y-=.25
  if(good){const a=random()*6.28,r=random()*.13;to.x+=cos(a)*r;to.z+=sin(a)*r;to.y-=random()*.35}
  else{const a=random()*6.28,r=.45+random()*(.4+d*.03);to.x+=cos(a)*r;to.z+=sin(a)*r;to.y+=(random()-.35)*r}
  // Aim ahead of a runner, and above a far one for the drop.
  const time=d/SPEED;to.addScaledVector(pace,time*(good?1:.6));to.y+=4.9*time*time
  const b=flight.find(b=>!b.live)||flight[0];b.live=true;b.p.copy(muzzle);b.v.subVectors(to,muzzle).normalize().multiplyScalar(SPEED);b.far=0;b.who=o;b.near=9;b.through=0
  const h=aim().solidHit(muzzle,stride.copy(b.v).normalize(),90);marks.fly(muzzle,h?h.point:muzzle.clone().addScaledVector(stride,90))
 }
 function bullets(dt){
  for(const b of flight){
   if(!b.live)continue
   let left=dt;b.v.y-=9.81*dt;b.v.multiplyScalar(1-.35*dt)
   while(left>0&&b.live){
    const speed=b.v.length(),step=min(left,6/speed),far=speed*step,dir=stride.copy(b.v).divideScalar(speed);left-=step
    // The player stands as a post from the feet to the crown.
    heart.copy(camera);const dx=heart.x-b.p.x,dz=heart.z-b.p.z,flat=hypot(dir.x,dir.z)||1e-4,t=(dx*dir.x+dz*dir.z)/(flat*flat),gap=abs(dx*dir.z-dz*dir.x)/flat,y=b.p.y+dir.y*t
    const body=t>0&&t<=far&&gap<.27&&y<camera.y+.16&&y>camera.y-1.62?t:-1
    const wall=aim().solidHit(b.p,dir,body>0?body:far)
    if(world.rooms.shot(b.p,dir,wall?wall.distance:body>0?body:far,.8)){b.live=false;continue}
    if(wall){
     if(b.through++<2&&pierce(wall,dir)){b.p.copy(wall.point).addScaledVector(dir,.05);b.v.multiplyScalar(.82);continue}
     b.live=false;marks.dust(wall.point,wall.normal,0xb9b0a0,.8);marks.chips(wall.point,wall.normal,3,0x9a9184);marks.sparks(wall.point,wall.normal,1);noise('stone',wall.point,.6)
    }else if(body>0){b.live=false;damage((y>camera.y-.18?.03:y<camera.y-.85?.012:.019)*(speed/SPEED)**2,b.who)}
    else{
     if(t>0&&t<=far&&gap<1.6&&abs(y-camera.y)<1.6)whiz?.(tmp.copy(b.p).addScaledVector(dir,t),gap)
     b.p.addScaledVector(b.v,step);b.far+=far;const g=ground(b.p.x,b.p.z)
     if(b.p.y<g){b.live=false;const u=(g-b.p.y)/min(-.001,dir.y);b.p.addScaledVector(dir,u);marks.dust(b.p.clone(),new V(0,1,0),0x8d8474,.8);noise('earth',b.p,.5)}
     else if(b.far>140)b.live=false
    }
   }
  }
 }
 function damage(n,o){
  if(quest.health<=0||!quest.active||o.blend)return
  quest.health=max(0,quest.health-n);quest.hurt=1;quest.hurtFrom=atan2(o.x-camera.x,o.z-camera.z);quest.events.push(quest.health?'hurt':'down')
 }
 // A body has weight: it gathers speed, swings round a corner and needs a
 // step or two to come to rest. vx and vz are its velocity over the ground.
 const PUSH=7.5,STOP=10
 function steer(o,tx,tz,dt){
  const dx=tx-(o.vx||0),dz=tz-(o.vz||0),d=hypot(dx,dz),most=(hypot(tx,tz)<.01?STOP:PUSH)*dt,k=d>most?most/d:1;o.vx=(o.vx||0)+dx*k;o.vz=(o.vz||0)+dz*k
 }
 function shift(o,dt){
  const v=hypot(o.vx||0,o.vz||0);if(v<.02){o.vx=o.vz=0;return true}
  tmp.set(o.x+o.vx*dt,1.72,o.z+o.vz*dt)
  if(!free(tmp,.3)&&free({x:o.x,y:1.72,z:o.z},.3)){
   // Slide along what is in the way.
   if(free({x:tmp.x,y:1.72,z:o.z},.3)){tmp.z=o.z;o.vz=0}else if(free({x:o.x,y:1.72,z:tmp.z},.3)){tmp.x=o.x;o.vx=0}else{o.vx=o.vz=0;return false}
  }
  for(const e of quest.foes)if(e!==o&&!e.dead&&hypot(e.x-tmp.x,e.z-tmp.z)<.6&&hypot(e.x-o.x,e.z-o.z)>hypot(e.x-tmp.x,e.z-tmp.z)){if((o.jam=(o.jam||0)+dt)>.5&&o.jam<1.6)continue;if(o.jam>1.6)o.jam=0;o.vx*=.5;o.vz*=.5;return true}
  o.x=tmp.x;o.z=tmp.z;if(v>.15)o.heading=atan2(o.vx,o.vz);return true
 }
 function walk(o,x,z,speed,dt,stay=true){
  const dx=x-o.x,dz=z-o.z,d=hypot(dx,dz);if(d<(stay?.12:.3)){if(stay)o.want=0;return true}
  // Slow down in time to come to rest on the spot.
  const s=stay?min(speed,Math.sqrt(2*STOP*.6*d)+.15):speed;o.want=s;steer(o,dx/d*s,dz/d*s,dt);if(!shift(o,dt)){o.want=0;return true}return false
 }
 // Down a field of distances, straight to the furthest cell that is in reach.
 const clearWay=(o,x,z)=>{const d=hypot(x-o.x,z-o.z),n=ceil(d/.35);for(let i=1;i<=n;i++){tmp.set(o.x+(x-o.x)*i/n,1.72,o.z+(z-o.z)*i/n);if(!free(tmp,.34))return false}return true}
 // Where somebody stands on the grid. Close to a table or a wall the middle of
 // their square may not be free: then the nearest one that is.
 function on(o,flow){
  const k=cell(o.x,o.z);if(k<0||flow[k]>=0)return k
  let best=k,least=1.6;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const n=k+i+j*N;if(n<0||n>=N*N||!(flow[n]>=0))continue;const [x,z]=mid(n),d=hypot(x-o.x,z-o.z);if(d<least){least=d;best=n}}
  return best
 }
 const mid=c=>[x0+(c%N+.5)/GRID,z0+(floor(c/N)+.5)/GRID]
 function follow(o,k,flow,speed,dt){
  if((o.wayFor-=dt)>0&&o.wayFlow===flow&&hypot(o.way[0]-o.x,o.way[1]-o.z)>.45)walk(o,o.way[0],o.way[1],speed,dt,false)
  else{
   let n=k,best=null
   for(let i=0;i<9;i++){let m=n;for(const a of [1,-1,N,-N])if(flow[n+a]>=0&&flow[n+a]<flow[m])m=n+a;if(m===n)break;n=m;const p=mid(n);if(i&&!clearWay(o,...p))break;best=p}
   best??=mid(k);o.way=best;o.wayFor=.3+random()*.15;o.wayFlow=flow;walk(o,best[0],best[1],speed,dt,false)
  }
  if(!o.want||hypot(o.vx||0,o.vz||0)<.05){o.wayFor=0;walk(o,...mid(k),speed*.7,dt)}
 }
 function think(o,dt,moving){
  const dx=camera.x-o.x,dz=camera.z-o.z,d=hypot(dx,dz),toward=atan2(dx,dz);let face=o.yaw,goal=null
  o.want=0;o.flinch*=exp(-dt*6)
  if((o.see-=dt)<=0){o.see=.16+random()*.1;const ahead=cos(bearing(o.yaw,toward));o.seen=d<75&&(o.state==='fight'||d<9||d<30&&ahead>.2)&&sees(o);if(o.seen){o.last=[camera.x,camera.z];o.lost=0;if(o.state==='guard'){rouse(o,.55+random()*.5+d*.008);alarm(o.x,o.z)}}}
  if(o.state==='guard'){
   // Walk the beat: a pause at each end, a slow look around.
   if((o.wait-=dt)>0)face=o.yaw+sin(clock*.6+o.post[0])*.25*dt
   else{const [x,z]=o.beat[o.leg];if(walk(o,x,z,1.15,dt)){o.leg^=1;o.wait=2+random()*4}else face=o.heading??face}
   o.aimTo=0;o.crouchTo=0
  }else{
   o.react-=dt;o.lost=(o.lost||0)+dt
   // Whoever is called outside runs clear of the doorway before fighting.
   const k=on(o,toPlayer),way=k>=0?toPlayer[k]/GRID:-1;progress(o,k,dt)
   if(o.inside&&!sheltered){if(indoors(o.x,o.z))o.clear=.5+random()*1.6;else o.clear-=dt}
   if(o.seen&&!(o.inside&&!sheltered&&o.clear>0&&d>7&&way>3)){
    face=toward;o.aimTo=1
    if(o.goal){if(walk(o,o.goal[0],o.goal[1],2.6,dt)||(o.goal[2]-=dt)<0)o.goal=null}
    // Close in on the player with the rifle up, each to a distance of their own.
    else if(d>(o.stand??=4.5+random()*4)+(o.closing?0:1.5)&&way>2){o.closing=true;follow(o,k,toPlayer,d>16?3.6:2.5,dt)}else o.closing=false
    if(o.react<=0&&abs(bearing(o.yaw,toward))<.3&&o.aim>.85){
     if(o.burst>0){if((o.next-=dt)<=0){o.next=.12+random()*.04;o.burst--;fireAt(o,moving);o.kick=1;if(!o.burst){tokens--;o.token=false;o.rest=.9+random()*1.3;
      // Shift position between bursts so that nobody stands still for long.
      if(random()<.55){const r=o.keep?2.5:4.5,a=random()*6.28,x=o.x+cos(a)*r,z=o.z+sin(a)*r;if(open(x,z)&&open((x+o.x)/2,(z+o.z)/2))o.goal=[x,z,2.5]}
      o.crouchTo=random()<.4?1:0}}}
     else if((o.rest-=dt)<=0&&tokens<3&&d<62){tokens++;o.token=true;o.burst=3+floor(random()*3);o.next=0;o.shots??=0}
    }
   }else{
    if(o.token){tokens--;o.token=false;o.burst=0}
    o.crouchTo=0;o.aimTo=o.lost<2?1:.35
    // Everyone comes for the player along the shortest way.
    if((o.lost>.5||o.inside&&o.clear>0)&&way>1){
     follow(o,k,toPlayer,way>25?5:way>12?3.9:3.1,dt);face=o.want?o.heading:face
    }else if(o.lost>2&&way>=0&&way<=1){
     // Next to the player but behind a post, or off the walkable cells: step round.
     if(!o.side||(o.side[2]-=dt)<0){const a=random()*6.28,x=o.x+cos(a)*2.2,z=o.z+sin(a)*2.2;o.side=open(x,z)?[x,z,1.2]:null}
     if(o.side){walk(o,o.side[0],o.side[1],2.4,dt);face=o.want?o.heading:face}
    }else if(o.last)face=atan2(o.last[0]-o.x,o.last[1]-o.z)
   }
  }
  // Nobody spins on the spot: the turn has a speed of its own.
  const swing=bearing(o.yaw,face),most=o.state==='guard'?2.6:6.5;o.spin=(o.spin||0)+(max(-most,min(most,swing*(o.state==='guard'?3:9)))-(o.spin||0))*min(1,dt*14);o.yaw+=max(-abs(swing),min(abs(swing),o.spin*dt))
  if(!o.want&&(o.vx||o.vz)){steer(o,0,0,dt);shift(o,dt)}
  if((o.slow=(o.slow||0)-dt)>0){o.vx*=1-3*dt;o.vz*=1-3*dt}
  o.speed=hypot(o.vx||0,o.vz||0)
  o.crouch+=((o.want?0:o.crouchTo||0)-o.crouch)*min(1,dt*6);o.aim+=((o.aimTo||0)-o.aim)*min(1,dt*6);o.kick=(o.kick||0)*exp(-dt*18)
  o.pitch=atan2(camera.y-.25-(o.y+1.4),max(1,d))*o.aim+.07*o.kick
  o.look.set(sin(o.yaw+(o.state==='guard'?.5*sin(clock*.8+o.post[1]):0)),sin(o.pitch*.6),0);o.look.z=cos(o.yaw+(o.state==='guard'?.5*sin(clock*.8+o.post[1]):0));o.look.normalize()
 }
 let sheltered=false
 function stand(o,dt){if((o.probe=(o.probe||0)-dt)<=0&&o.speed>.1){o.probe=.22;o.level=floorAt(o.x,o.z)}if(o.level!==undefined)o.y+=(o.level-o.y)*min(1,dt*9)}
 function update(dt,moving,holding){
  if(!quest.active)return
  if(dt>0){tmp.subVectors(camera,seenAt).divideScalar(dt);if(tmp.length()<12)pace.lerp(tmp.setY(0),min(1,dt*10));seenAt.copy(camera)}bullets(dt)
  clock+=dt;quest.time+=dt;quest.hurt*=exp(-dt*1.9);quest.hit-=dt;quest.kill-=dt
  if((flowAt-=dt)<=0){flowAt=.45;if(!field(camera.x,camera.z))toPlayer.set(leave)}
  sheltered=!!indoors(camera.x,camera.z)
  const near=quest.distance=hypot(camera.x-here.hold[0],camera.z-here.hold[1])
  for(const o of quest.foes){
   if(o.gone)continue
   if(o.dead){
    flop(o.dead,dt,(x,z)=>o.y-.02,p=>free({x:p.x,y:1.72,z:p.z},.05))
    const g=o.gun;if(!g.rest){g.v.y-=9.81*dt;g.p.addScaledVector(g.v,dt);g.q.premultiply(new T.Quaternion(g.w.x*dt/2,g.w.y*dt/2,g.w.z*dt/2,1)).normalize()
     if(g.p.y<o.y+.05){g.p.y=o.y+.05;if(g.v.y<-1){noise('metal',g.p,.4);g.v.y*=-.25;g.v.x*=.5;g.v.z*=.5;g.w.multiplyScalar(.4)}else{g.rest=true;g.q.setFromEuler(new T.Euler(0,random()*6,PI/2))}}}
    if((o.dead.v+=dt)>24){for(const v of o.world)v.y-=dt*.25;g.p.y-=dt*.25;if(o.dead.v>26)o.gone=true;o.dead.still=9}
    continue
   }
   if(near<130||o.state!=='guard')think(o,dt,moving);stand(o,dt);o.phase+=o.speed*dt*2.75
   if(!o.body)pose(o.local,{...o,time:clock+o.post[0],lean:-.16*o.flinch});team.set(o,dt)
  }
  // Untie the students: hold the key close to them once the guards are down.
  const reach=quest.held.length?min(...quest.held.map(o=>hypot(o.x-camera.x,o.z-camera.z))):99
  quest.near=quest.phase==='free'&&reach<3.4
  if(quest.phase==='free'){quest.progress=quest.near&&holding?min(1,quest.progress+dt/2.2):max(0,quest.progress-dt*.7);if(quest.progress>=1){quest.phase='freed';quest.freedAt=clock;quest.events.push('freed')}}
  for(const o of quest.held){
   if(o.gone)continue
   const toward=atan2(camera.x-o.x,camera.z-o.z),since=quest.phase==='freed'?clock-quest.freedAt-o.seed*.22:-1
   if(since>0){
    o.bound=max(0,o.bound-dt*3);if(o.bound<=.2)o.kneel=max(0,o.kneel-dt*1.7)
    o.cheer=min(1,max(0,since<5?min(1,(since-1)*2):1-(since-5)*2));o.want=0
    if(since>5.2){
     // Out through the door by the shortest way, then clear of the building.
     const k=on(o,leave);o.run=(o.run||0)+dt
     if(k>=0&&leave[k]>2*GRID&&!o.out){follow(o,k,leave,3.6-.15*o.seed,dt);if(o.want)o.yaw+=bearing(o.yaw,o.heading)*min(1,dt*8)}
     else{o.out=true;o.bearing??=away(o);if(!walk(o,o.x+sin(o.bearing)*2,o.z+cos(o.bearing)*2,3.4,dt)&&o.want)o.yaw+=bearing(o.yaw,o.bearing)*min(1,dt*7);else o.bearing=away(o);if((o.gap=(o.gap||0)+dt)>5)o.gone=true}
     if(o.run>40)o.gone=true
    }
    else o.yaw+=bearing(o.yaw,toward)*min(1,dt*4)
    if(!o.want&&(o.vx||o.vz)){steer(o,0,0,dt);shift(o,dt)}o.speed=hypot(o.vx||0,o.vz||0)
   }
   stand(o,dt);o.phase+=o.speed*dt*2.75;o.look.set(sin(o.yaw+.25*sin(clock*.9+o.seed*2)),since>0?0:-.25+.2*sin(clock*.5+o.seed),0);o.look.z=cos(o.yaw+.25*sin(clock*.9+o.seed*2));o.look.normalize()
   if(!o.body||o.kneel>0||o.bound>0)pose(o.local,{...o,time:clock+o.seed*1.7});team.set(o,dt)
  }
  team.render([...quest.foes,...quest.held],camera)
 }
 // A direction with open ground ahead, away from the building if possible.
 function away(o){let best=0,score=-1;for(let k=0;k<16;k++){const a=k*PI/8;let r=0;while(r<24&&open(o.x+sin(a)*r,o.z+cos(a)*r)&&!indoors(o.x+sin(a)*r,o.z+cos(a)*r))r++;const s=r+4*cos(bearing(a,atan2(here.start[0]-o.x,here.start[1]-o.z)))+random();if(s>score){score=s;best=a}}return best}
 Object.defineProperty(quest,'here',{get:()=>here})
 Object.defineProperty(quest,'casts',{get:()=>quest.active?team.casts:null})
 return Object.assign(quest,{
  missions,lethal,wound,shoot,blast,
  begin(index=quest.index){quest.active=true;team.group.visible=true;quest.hurt=0;quest.kills=quest.index===index&&quest.phase!=='idle'?quest.kills:0;quest.events.length=0;deploy(index);flowAt=0;update(.001,0,false)},
  // The next building, or null once the whole campus is free.
  advance(){const n=quest.index+1;if(n>=missions.length){store(0);quest.index=0;quest.phase='won';return null}store(n);deploy(n);return here},
  stop(){quest.active=false;quest.phase='idle';team.group.visible=false},
  restart(){store(0);quest.index=0},
  update,open,floorAt
 })
}
