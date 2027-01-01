import * as T from 'three'
// Twenty bombs to throw. Each flies as a real ball: gravity, air drag, the speed
// of the throw and of the runner. It goes off on whatever it meets first.
const V=T.Vector3,{min,max,hypot,random}=Math
export const BOMBS=20
const G=9.81,DRAG=.0055,H=1/90,DOTS=26,SLOW=9,FAST=25
export function bombs({scene,arms,ray,ground,rubble,marks,pond,foes}){
 const shell=new T.Group(),iron=new T.MeshPhongMaterial({color:0x191b20,specular:0x8a93a0,shininess:60}),band=new T.MeshPhongMaterial({color:0xd6401a,specular:0x553322,shininess:30}),brass=new T.MeshPhongMaterial({color:0xa8843c,specular:0xffe9a8,shininess:70})
 const part=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);shell.add(o);return o}
 part(new T.SphereGeometry(.075,24,16),iron);part(new T.TorusGeometry(.0755,.007,8,32),band).rotation.x=Math.PI/2;part(new T.CylinderGeometry(.022,.026,.03,16),brass,0,.083);part(new T.TorusGeometry(.03,.005,6,18,4.2),brass,.02,.1)
 const live=Array.from({length:BOMBS},()=>{const o=shell.clone();o.visible=false;o.scale.setScalar(1.35);o.traverse(e=>{if(e.isMesh)e.castShadow=true});scene.add(o);return {o,on:false,p:new V(),v:new V(),spin:new V(),left:0}})
 // The one in the hand, drawn with the gun.
 const hand=new T.Group(),glove=new T.MeshPhongMaterial({color:0x4a4f47,specular:0x22241f,shininess:8}),sleeve=new T.MeshPhongMaterial({color:0x39424c,specular:0x111418,shininess:6})
 {const held=shell.clone();held.scale.setScalar(.8);hand.add(held)
  const limb=(m,r,from,to)=>{const d=new V().subVectors(to,from),o=new T.Mesh(new T.CapsuleGeometry(r,d.length(),5,12),m);o.position.copy(from).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());hand.add(o)}
  const palm=new V(-.03,-.075,.02)
  limb(glove,.032,new V(-.045,-.065,.03),new V(.02,-.07,.005));limb(glove,.03,palm,new V(-.05,-.13,.09));limb(sleeve,.042,new V(-.055,-.15,.11),new V(-.13,-.36,.4))
  for(let k=0;k<4;k++){const x=-.036+k*.024;limb(glove,.0125,new V(x,-.07,-.025),new V(x*1.05,-.04,-.063));limb(glove,.0115,new V(x*1.05,-.04,-.063),new V(x,.002,-.066))}
  limb(glove,.014,new V(-.055,-.05,.03),new V(-.066,-.008,.018));limb(glove,.0125,new V(-.066,-.008,.018),new V(-.05,.03,.01))}
 hand.visible=false;arms.add(hand)
 const dots=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffc35a,transparent:true,opacity:.9,depthWrite:false,fog:false}),DOTS),ring=new T.Mesh(new T.RingGeometry(.78,1,40),new T.MeshBasicMaterial({color:0xff5a24,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide,fog:false}))
 dots.frustumCulled=false;dots.visible=false;ring.visible=false;dots.renderOrder=ring.renderOrder=5;scene.add(dots,ring)
 const m=new T.Matrix4(),q=new T.Quaternion(),a=new V(),b=new V(),dir=new V(),front=new V(0,0,1),up=new V(0,1,0)
 const s={left:BOMBS,charge:-1,sent:0}
 const wet=(x,z)=>((x-pond.x)/pond.rx)**2+((z-pond.z)/pond.rz)**2<.97
 function fly(p,v){const k=DRAG*v.length();v.x-=v.x*k*H;v.y-=(G+v.y*k)*H;v.z-=v.z*k*H;p.addScaledVector(v,H)}
 // The first thing between two points of the flight.
 function meet(p,to){
  dir.subVectors(to,p);const far=dir.length();if(far<1e-5)return null;dir.divideScalar(far)
  let hit=ray.solidHit(p,dir,far+.06),best=hit?{point:hit.point,normal:hit.normal,h:hit,distance:hit.distance}:null
  const on=rubble.sweep(p,dir,far+.06);if(on&&(!best||on.distance<best.distance))best=on
  for(const f of foes())if(!f.dead&&!f.gone){a.set(f.x,min(f.y+1.6,max(f.y+.2,to.y)),f.z);if(a.distanceTo(to)<.45&&(!best||far<best.distance))best={point:to.clone(),normal:dir.clone().negate(),distance:far}}
  const low=ground(to.x,to.z)+.05
  if(to.y<low&&!(best&&best.distance<far)){const k=min(1,max(0,(p.y-low)/max(1e-4,p.y-to.y)));best={point:new V(p.x+(to.x-p.x)*k,low,p.z+(to.z-p.z)*k),normal:up.clone(),distance:far*k,ground:true,water:low<.2&&wet(to.x,to.z)}}
  return best
 }
 const speed=()=>SLOW+(FAST-SLOW)*min(1,max(0,s.charge)/1.05)
 // From the hand, a little to the left of the eye, slightly above the gaze.
 function launch(camera,drift,p,v){
  const turn=camera.quaternion;v.set(0,.13,-1).applyQuaternion(turn).normalize()
  p.set(-.2,-.08,-.45).applyQuaternion(turn).add(camera.position)
  a.copy(camera.position);b.subVectors(p,a);const far=b.length(),h=ray.solidHit(a,b.divideScalar(far),far+.1);if(h)p.copy(a)
  v.multiplyScalar(speed());v.x+=drift[0];v.z+=drift[1]
 }
 const p0=new V(),v0=new V(),was=new V()
 let waited=0,path=[],end=null
 function preview(camera,drift,dt){
  launch(camera,drift,p0,v0);path.length=0;end=null;was.copy(p0)
  // The same steps as the real flight, looked at every tenth of a second.
  for(let k=1;k<=460;k++){fly(p0,v0);if(k%4===0)path.push(p0.clone());if(k%9===0){const h=meet(was,p0);if(h){end=h;while(path.length&&path.at(-1).distanceTo(was)>h.distance)path.pop();break}was.copy(p0)}}
  const n=min(DOTS,path.length)
  for(let i=0;i<DOTS;i++){const at=i<n&&path[Math.floor((i+1)*path.length/n)-1];at?m.compose(at,q.identity(),a.setScalar(.018+.0032*at.distanceTo(camera.position))):m.makeScale(0,0,0);dots.setMatrixAt(i,m)}
  dots.instanceMatrix.needsUpdate=true;dots.visible=true;ring.visible=!!end
  if(end){ring.position.copy(end.point).addScaledVector(end.normal,.04);ring.quaternion.setFromUnitVectors(front,end.normal);ring.scale.setScalar(.5+.012*end.point.distanceTo(camera.position))}
 }
 function calm(){s.charge=-1;dots.visible=ring.visible=hand.visible=false}
 return {state:s,live,meet,
  hold(){if(s.left>0&&s.charge<0){s.charge=0;return true}return false},
  cancel:calm,
  release(camera,drift){
   if(s.charge<0)return false
   const e=live.find(e=>!e.on);if(!e||s.left<1){calm();return false}
   launch(camera,drift,e.p,e.v);e.spin.set(random()*9-12,random()*6-3,random()*6-3);e.on=e.o.visible=true;e.left=0;e.age=0;e.o.position.copy(e.p);s.left--;s.sent++;calm();return true
  },
  get end(){return end},
  update(dt,camera,drift){
   if(s.charge>=0){s.charge+=dt;hand.visible=true;const k=min(1,s.charge/1.05);hand.position.set(-.27-.03*k,-.21+.06*k+.002*Math.sin(s.charge*40)*k,-.64+.08*k);hand.rotation.set(.1+.35*k,-.3,.1);preview(camera,drift,dt)}
   for(const e of live)if(e.on){
    e.left+=min(dt,.08);e.age+=dt;was.copy(e.p);let hit=null
    while(e.left>=H&&!hit){fly(e.p,e.v);e.left-=H;if(e.p.distanceToSquared(was)>.12){hit=meet(was,e.p);if(!hit)was.copy(e.p)}}
    if(!hit&&(hit=meet(was,e.p),0));
    if(hit||e.age>12||e.p.y<-3){
     e.on=e.o.visible=false
     if(hit){if(hit.ground)hit.point.y=max(ground(hit.point.x,hit.point.z),hit.point.y-.05);rubble.bomb(hit.point,hit.normal,hit)}
     continue
    }
    e.o.position.copy(e.p).addScaledVector(e.v,e.left);const w=e.spin.length();e.o.quaternion.premultiply(q.setFromAxisAngle(a.copy(e.spin).divideScalar(w),w*dt))
    marks.puff(e.p,a.set(0,.3,0),.03,.35,.4,.35,0xcfcac2)
   }
  },
  // Shown once while the shaders are made ready.
  warm(on){dots.visible=ring.visible=hand.visible=on;live[0].o.visible=on;if(on){ring.position.set(0,-50,0);for(let i=0;i<DOTS;i++)dots.setMatrixAt(i,m.makeScale(0,0,0))}},
  reset(){s.left=BOMBS;s.sent=0;calm();for(const e of live)e.on=e.o.visible=false}}
}
