import * as T from 'three'
import {life,stage} from './life.js'
import {embody,stand,lie} from './stance.js'
// The figures of the rescue mission: masked armed captors in black combat
// gear, and the students they hold. Every figure is drawn from fourteen
// joints, posed while it stands and moved as a jointed body once it falls.
const V=T.Vector3,{sin,cos,PI,hypot,max,min,sqrt,abs}=Math
export const HEAD=0,SL=1,SR=2,EL=3,ER=4,HL=5,HR=6,PL=7,PR=8,KL=9,KR=10,FL=11,FR=12,JOINTS=13
const thigh=.44,shin=.45,upper=.29,fore=.28
export const newBody=()=>Array.from({length:JOINTS},()=>new V())

// Two bones between fixed ends; the middle joint bends towards `pole`.
const ik=(()=>{const d=new V(),p=new V();return (a,c,l1,l2,pole,out)=>{
 d.subVectors(c,a);let l=d.length();const reach=(l1+l2)*.999
 if(l>reach){c.copy(a).addScaledVector(d,reach/l);l=reach;d.subVectors(c,a)}
 d.divideScalar(l||1);const x=(l1*l1-l2*l2+l*l)/(2*l||1),h=sqrt(max(0,l1*l1-x*x))
 p.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();out.copy(a).addScaledVector(d,x).addScaledVector(p,h)
}})()
const fwd=new V(0,0,1),back=new V(0,-.25,-1),side=new V()
// Fill the joints in the figure's own frame: +z ahead, y up from the ground.
// speed in m/s, crouch and aim from 0 to 1, pitch of the rifle in radians.
export function pose(b,o){
 const {phase=0,speed=0,crouch=0,aim=0,pitch=0,kneel=0,cheer=0,bound=0,lean=0,time=0}=o
 const go=min(1,speed/1.3),wide=min(.46,.17*speed),breath=.006*sin(time*2.1)
 const hip=.93-.37*crouch-.03*go*cos(phase*2)-.05*min(1,speed/4),tilt=.05+.035*speed+.13*crouch+lean
 for(const s of [-1,1]){
  const i=s<0?0:1,a=phase+(s<0?0:PI),H=b[PL+i].set(s*.1,hip,-.02),F=b[FL+i]
  F.set(s*(.12+.04*crouch),.09+max(0,cos(a))*.19*go,sin(a)*wide+(crouch>.01?(s<0?.3:-.3)*crouch*(1-go):s*.05))
  if(kneel>.01){
   H.lerp(side.set(s*.1,.5,-.13),kneel);F.lerp(side.set(s*.13,.07,-.36),kneel)
  }
  ik(H,F,thigh,shin,fwd,b[KL+i])
  if(kneel>.9)b[KL+i].set(s*.14,.08,.12)
 }
 const base=kneel>.01?hip*(1-kneel)+.5*kneel:hip,z0=-.02-.11*kneel,sy=base+.5*cos(tilt)+breath,sz=z0+.5*sin(tilt)
 // The shoulders swing against the hips, and turn side on behind a rifle.
 const twist=.09*go*sin(phase)*(1-aim)-.38*aim
 for(const s of [-1,1])b[s<0?SL:SR].set(s*.195*cos(twist),sy,sz-s*.195*sin(twist))
 b[HEAD].set(.02*aim,sy+.25-.04*aim-.05*kneel*(1-cheer),sz+.045+.05*aim+.05*kneel*(1-cheer))
 for(const s of [-1,1]){
  const i=s<0?0:1,S=b[SL+i],H=b[HL+i],a=phase+(s<0?PI:0)
  H.set(s*.27,base-.02+.05*go,.05+sin(a)*.2*go)
  if(o.armed){
   // Carried low across the chest, then brought up to the cheek.
   const lx=s<0?-.13:.15,ly=base+(s<0?.27:.12),lz=sz+(s<0?.33:.17)
   const ax=s<0?-.03:.1,ay=sy+(s<0?.02:-.05),az=sz+(s<0?.44:.17)
   H.set(lx+(ax-lx)*aim,ly+(ay-ly)*aim+(s<0?.44:.17)*sin(pitch)*aim,lz+(az-lz)*aim)
  }
  if(bound)H.lerp(side.set(s*.045,base+.06,z0-.2),bound)
  if(cheer)H.lerp(side.set(s*(.27+.05*sin(time*9+s)),sy+.46+.05*sin(time*11+s),sz+.05),cheer)
  ik(S,H,upper,fore,side.set(s*(cheer?1:.45),-.8+cheer,-.75),b[EL+i])
 }
 return b
}

// Bones of the falling body with their lengths taken from the last pose.
const bones=[[SL,SR],[PL,PR],[SL,PL],[SR,PR],[SL,PR],[SR,PL],[HEAD,SL],[HEAD,SR],[HEAD,PL],[HEAD,PR],[SL,EL],[EL,HL],[SR,ER],[ER,HR],[PL,KL],[KL,FL],[PR,KR],[KR,FR]]
const thick=[.13,.12,.12,.06,.06,.05,.05,.12,.12,.08,.08,.07,.07]
export function fall(body,push,at,speed){
 const d={p:body,old:body.map(v=>v.clone()),len:bones.map(([a,b])=>body[a].distanceTo(body[b])),still:0,age:0,left:0}
 // The struck joint takes most of the blow and the rest follow.
 body.forEach((v,i)=>{const k=1/(1+6*v.distanceTo(at));d.old[i].addScaledVector(push,-k/60).addScaledVector(speed,-1/60)})
 return d
}
const w=new V()
export function flop(d,dt,ground,free){
 d.age+=dt;if(d.still>.7)return
 d.left=min(.1,d.left+dt)
 while(d.left>=1/60){
  d.left-=1/60;let move=0
  for(let i=0;i<JOINTS;i++){
   const p=d.p[i],o=d.old[i];w.subVectors(p,o).multiplyScalar(.992);o.copy(p);p.add(w);p.y-=9.81/3600
  }
  for(let n=0;n<7;n++){
   bones.forEach(([a,b],k)=>{const p=d.p[a],q=d.p[b];w.subVectors(q,p);const l=w.length()||1e-4;w.multiplyScalar((l-d.len[k])/l*.5);p.add(w);q.sub(w)})
   // Knees and elbows cannot fold flat, legs do not pass through each other.
   for(const [a,b,l] of [[PL,FL,.4],[PR,FR,.4],[SL,HL,.2],[SR,HR,.2],[KL,KR,.15],[FL,FR,.14],[HEAD,KL,.5],[HEAD,KR,.5]]){const p=d.p[a],q=d.p[b];w.subVectors(q,p);const e=w.length()||1e-4;if(e<l){w.multiplyScalar((e-l)/e*.5);p.add(w);q.sub(w)}}
   for(let i=0;i<JOINTS;i++){const p=d.p[i],y=ground(p.x,p.z)+thick[i];if(p.y<y){p.y=y;const o=d.old[i];o.x+=(p.x-o.x)*.3;o.z+=(p.z-o.z)*.3;if(o.y<y-.02)o.y=y}}
  }
  for(let i=0;i<JOINTS;i++){const p=d.p[i],o=d.old[i];if(!free(p)){p.x=o.x;p.z=o.z}move=max(move,p.distanceTo(o))}
  d.still=move<.0016||d.age>6?d.still+1/60:0
 }
}

export function crew(scene,lite=false){
 const group=new T.Group();group.name='Rescue mission';group.visible=false;scene.add(group)
 const cloth=new T.MeshLambertMaterial(),glow=new T.MeshBasicMaterial({toneMapped:false}),pools=[]
 const pool=(g,n,mat=cloth)=>{const m=new T.InstancedMesh(g,mat,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.receiveShadow=true;m.setColorAt(0,new T.Color(1,1,1));m.count=0;group.add(m);pools.push(m);return m}
 function rings(list,n=14){
  const p=[],t=[];list.forEach(([y,x,z,o=0],j)=>{for(let i=0;i<n;i++){const a=2*PI*i/n;p.push(sin(a)*x,y,cos(a)*z+o);if(j){const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n;t.push(k,l,l+n,k,l+n,k+n)}}})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(t);g.computeVertexNormals();return g
 }
 const ball=pool(new T.SphereGeometry(1,12,9),620),rod=pool(new T.CylinderGeometry(.86,1,1,9),420),box=pool(new T.BoxGeometry(),620),lamp=pool(new T.BoxGeometry(),40,glow)
 const trunk=pool(rings([[-.09,0,0],[-.08,.15,.105],[0,.168,.118],[.12,.16,.112],[.28,.182,.12],[.42,.2,.122],[.5,.165,.095],[.55,.075,.07],[.57,0,0]]),24)
 const vest=pool(rings([[.05,0,0],[.06,.172,.13],[.2,.182,.142],[.36,.196,.148],[.46,.16,.126],[.47,0,0]]),14)
 const skull=pool(rings([[-.139,0,0,.055],[-.128,.047,.06,.05],[-.09,.083,.096,.024],[-.023,.104,.119,.009],[.056,.102,.117],[.107,.086,.098],[.138,.052,.072],[.15,0,0]],16),24)
 const helmet=pool(rings([[-.015,.128,.142,-.012],[.05,.13,.146,-.01],[.11,.112,.126,-.008],[.155,.07,.08,-.006],[.17,0,0]],16),14)
 // Moving figures carry a soft patch of shade, like everyone else on campus.
 const shade=pool(new T.CircleGeometry(.5,18).rotateX(-PI/2),24,new T.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}))
 const m=new T.Matrix4(),f=new T.Matrix4(),q=new T.Quaternion(),s=new V(),c=new T.Color(),x=new V(),y=new V(),z=new V(),a=new V(),e=new V(),hipM=new V(),up=new V(0,1,0),frame=new T.Matrix4()
 function put(mesh,color){if(mesh.count>=mesh.instanceMatrix.count)return;mesh.setMatrixAt(mesh.count,m);mesh.setColorAt(mesh.count++,c.setHex(color))}
 const bone=(color,p,t,r,r2=r)=>{y.subVectors(t,p);const l=y.length()||1e-4;q.setFromUnitVectors(up,y.divideScalar(l));m.compose(a.addVectors(p,t).multiplyScalar(.5),q,s.set(r,l,r2));put(rod,color)}
 const blob=(color,p,r)=>{m.makeScale(r,r,r).setPosition(p);put(ball,color)}
 // A part placed inside a frame, for what is worn on the chest or the head.
 const worn=(mesh,color,X,Y,Z,w,h,d,rx=0,ry=0,rz=0)=>{f.compose(a.set(X,Y,Z),q.setFromEuler(turn.set(rx,ry,rz)),s.set(w,h,d));m.multiplyMatrices(frame,f);put(mesh,color)}
 const turn=new T.Euler(),soft=[]
 function basis(origin,X,Y){x.copy(X).normalize();z.crossVectors(x,Y).normalize();y.crossVectors(z,x);frame.makeBasis(x,y,z).setPosition(origin)}
 function draw(o){
  // In slow motion a fall is drawn between its steps.
  const b=o.blend&&o.dead?o.world.map((p,i)=>(soft[i]??=new V()).lerpVectors(o.dead.old[i],p,Math.min(1,o.dead.left*60))):o.world,foe=o.foe,[top,leg]=o.colors
  hipM.addVectors(b[PL],b[PR]).multiplyScalar(.5);e.addVectors(b[SL],b[SR]).multiplyScalar(.5)
  m.makeScale(o.dead?1.3:1,1,o.dead?1.3:1).setPosition(hipM.x,o.y+.028,hipM.z);put(shade,0xffffff)
  // Legs, then arms.
  for(const i of [0,1]){
   bone(leg,b[PL+i],b[KL+i],.085);blob(leg,b[KL+i],.075);bone(leg,b[KL+i],b[FL+i],.062)
   bone(top,b[SL+i],b[EL+i],.062);blob(top,b[SL+i],.078);blob(o.short?o.skin:top,b[EL+i],.052);bone(o.short?o.skin:top,b[EL+i],b[HL+i],.045);blob(foe?0x17181b:o.skin,b[HL+i],.05)
   if(foe){blob(0x22252a,b[KL+i],.086)}
  }
  basis(hipM,w.subVectors(b[SR],b[SL]).negate(),new V().subVectors(e,hipM))
  worn(trunk,top,0,0,0,1,1,1);worn(ball,leg,0,-.02,0,.165,.12,.125)
  if(foe){
   worn(vest,0x1b1d21,0,.02,0,1,1,1);worn(box,0x0f1012,0,.0,0,.35,.05,.262)
   for(const k of [-1,0,1])worn(box,0x2b2d31,k*.1,.14,.135,.082,.13,.05)
   worn(box,0x25272b,.0,.3,-.16,.24,.3,.08)
   // A red band on each arm tells a captor from anyone else at a distance.
   for(const i of [0,1]){y.subVectors(b[EL+i],b[SL+i]);const l=y.length();q.setFromUnitVectors(up,y.divideScalar(l));m.compose(a.copy(b[SL+i]).lerp(b[EL+i],.5),q,s.set(.071,.075,.071));put(rod,0xc41f1a)}
  }else if(o.badge){worn(box,0xf0efe4,0,.2,.13,.075,.1,.01);worn(box,0x2b7fa8,0,.235,.137,.074,.022,.004)}
  // Shoes point where the shin allows, along the figure's own front.
  const ahead=o.dead?z.clone():o.front
  for(const i of [0,1]){a.copy(b[FL+i]).addScaledVector(ahead,.055);a.y-=.03;q.setFromUnitVectors(fwd,w.copy(ahead).setY(o.dead?ahead.y:0).normalize());m.compose(a,q,s.set(.07,.055,.14));put(ball,foe?0x121315:0x2a2a30)}
  // Head: neck, face and hair, or balaclava, goggles and helmet.
  bone(foe?0x17181b:o.skin,e,b[HEAD],.055)
  basis(b[HEAD],w.subVectors(b[SR],b[SL]).negate(),new V().subVectors(b[HEAD],e))
  if(!o.dead&&o.look){frame.makeBasis(x.set(o.look.z,0,-o.look.x).normalize(),new V().crossVectors(o.look,x),o.look).setPosition(b[HEAD])}
  worn(skull,foe?0x1c1d21:o.skin,0,0,0,1,1,1)
  if(foe){
   worn(helmet,0x2a2d30,0,.02,0,1,1,1);worn(box,0x101113,0,.015,.1,.17,.062,.05)
   worn(lamp,o.dead?0x2a0606:0xff2a16,0,.016,.127,.145,.032,.008)
   worn(box,0x33363a,0,-.07,.1,.09,.06,.04)
  }else{
   const h=o.hair
   worn(ball,h,0,.075,-.02,.115,.1,.13);worn(ball,h,0,.01,-.07,.108,.1,.07)
   if(o.long){worn(ball,h,0,-.1,-.075,.125,.17,.085)}else worn(ball,h,.02,.118,.06,.1,.05,.066)
   for(const k of [-1,1]){worn(ball,o.skin,k*.103,-.005,.004,.018,.03,.018);worn(ball,0x1d1715,k*.042,.012,.112,.011,.012,.008);worn(box,h,k*.043,.037,.113,.045,.009,.008)}
   worn(ball,o.skin,0,-.018,.126,.016,.028,.018);worn(box,0x8a4a40,0,-.066,.113,.045,.008,.008)
   if(o.bound){for(const i of [0,1]){a.copy(b[HL+i]);m.makeScale(.062,.03,.062).setPosition(a.x,a.y+.03,a.z);put(ball,0xe0d9c4)}}
  }
  if(foe)rifle(o)
 }
 function rifle(o){
  const g=o.gun
  if(g.free){frame.compose(g.p,g.q,s.set(1,1,1))}
  else{
   const b=o.world;z.subVectors(b[HL],b[HR]).normalize();x.crossVectors(up,z).normalize();y.crossVectors(z,x);frame.makeBasis(x,y,z).setPosition(a.copy(b[HR]).addScaledVector(y,.05).addScaledVector(z,.04))
   g.p.setFromMatrixPosition(frame);g.q.setFromRotationMatrix(frame);g.dir.copy(z)
  }
  worn(box,0x131416,0,0,.06,.045,.085,.36);worn(box,0x202226,0,.005,.35,.04,.055,.24);worn(rod,0x0c0d0e,0,.008,.55,.012,.2,.012,PI/2)
  worn(box,0x1a1b1e,0,-.12,.11,.03,.17,.06,.22);worn(box,0x131416,0,-.075,-.05,.032,.1,.045,-.3);worn(box,0x17181b,0,-.015,-.24,.036,.095,.24);worn(box,0x26282c,0,.065,.05,.028,.045,.1)
 }
 const root=new T.Matrix4();let troupe=null,arms=null
 return {group,get casts(){return troupe&&[troupe.casts,...arms.map(a=>a.userData.cast)]},
  // Turn the local pose into world space, unless physics has taken over.
  set(o,dt=0){if(o.dead)return
   if(life.ready&&(o.body||embody(o,o.foe?'foe':GUESTS[(o.seed||0)%GUESTS.length]))){if(o.foe)o.body.tint=TONES[o.tone??=Math.floor(Math.random()*TONES.length)];return stand(o,dt)}
   root.makeRotationY(o.yaw).setPosition(o.x,o.y,o.z);o.local.forEach((v,i)=>o.world[i].copy(v).applyMatrix4(root));o.front.set(sin(o.yaw),0,cos(o.yaw))},
  render(list,camera,range=130){
   for(const p of pools)p.count=0
   if(life.ready){troupe??=stage(group,{lite});troupe.clear();arms??=weapon(group,lite);for(const a of arms)a.count=0}
   for(const o of list){
    const far=hypot(o.world[HEAD].x-camera.x,o.world[HEAD].z-camera.z);if(o.gone||far>range)continue
    if(!o.body){draw(o);continue}
    if(o.dead)lie(o);troupe.show(o.body,o.blend?0:far)
    if(o.foe){const a=arms[!lite&&(far<11||o.blend)?0:1];if(a.count<24){frame.compose(o.gun.p,o.gun.q,s.set(1,1,1));a.setMatrixAt(a.count++,frame)}}
    hipM.addVectors(o.world[PL],o.world[PR]).multiplyScalar(.5);m.makeScale(o.dead?1.35:1.05,1,o.dead?1.35:1.05).setPosition(hipM.x,o.y+.028,hipM.z);put(shade,0xffffff)
   }
   if(troupe){troupe.commit();for(const a of arms){a.visible=a.count>0;const c=a.userData.cast;c.count=a.count;c.visible=a.visible;if(a.count)a.instanceMatrix.needsUpdate=true}}
   for(const p of pools){p.visible=p.count>0;if(p.count){p.instanceMatrix.needsUpdate=true;p.instanceColor.needsUpdate=true}}
  }}
}
// The students that are held, and the shades of the captors' clothes.
const GUESTS=['m08','f06','m10','f14','m02'],TONES=[[1.9,1.9,1.95],[2.9,2.7,2.05],[2.1,2.3,2.7],[3.5,2.95,2.2]]
const weapon=(group,lite)=>life.gun.lods.map(index=>{
 const g=new T.BufferGeometry();for(const a in life.gun.attributes)g.setAttribute(a,life.gun.attributes[a]);g.setIndex(index)
 const m=new T.InstancedMesh(g,lite?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.25}),24);m.frustumCulled=false;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m)
 const c=m.userData.cast=new T.InstancedMesh(g,new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,blending:T.NoBlending}),1);c.instanceMatrix=m.instanceMatrix;c.count=0;c.frustumCulled=false;return m})
// Nearest hit of a bullet on a figure: returns distance and struck part.
const parts=[[HEAD,HEAD,.145,'head'],[SL,PR,.17,'body'],[SR,PL,.17,'body'],[PL,KL,.1,'leg'],[KL,FL,.085,'leg'],[PR,KR,.1,'leg'],[KR,FR,.085,'leg'],[SL,EL,.075,'arm'],[SR,ER,.075,'arm'],[EL,HL,.07,'arm'],[ER,HR,.07,'arm']]
const u=new V(),v=new V(),r0=new V()
export function struck(o,origin,dir,far){
 const mid=o.world[PL];u.subVectors(mid,origin);const along=u.dot(dir);if(along<-1.5||along-1.5>far||u.lengthSq()-along*along>2.6)return null
 let best=null
 for(const [i,j,r,part] of parts){
  // Closest approach of the bullet's line to the bone.
  const A=o.world[i],B=o.world[j];u.subVectors(B,A);r0.subVectors(A,origin);const uu=u.dot(u),ud=u.dot(dir),ur=u.dot(r0),dr=dir.dot(r0),den=uu-ud*ud
  const k=uu<1e-6?0:min(1,max(0,den<1e-6?0:(ud*dr-ur)/den)),t=dr+ud*k
  v.copy(r0).addScaledVector(u,k).addScaledVector(dir,-t);const gap=v.length()
  if(gap<r&&t>0){const d=t-sqrt(r*r-gap*gap);if(d<far&&(!best||d<best.distance))best={distance:max(0,d),part,joint:k<.5?i:j}}
 }
 return best
}
