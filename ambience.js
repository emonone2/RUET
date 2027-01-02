import {hallX} from './hall-district.js'
import * as T from 'three'
const {PI,sin,cos}=Math

function fallingLeaves({scene,lite,rand,pick}){
 const shape=new T.Shape()
 shape.moveTo(-.58,0);shape.quadraticCurveTo(0,.51,.58,0);shape.quadraticCurveTo(0,-.47,-.58,0)
 const leaves=new T.InstancedMesh(new T.ShapeGeometry(shape,4),new T.MeshLambertMaterial({side:T.DoubleSide}),lite?85:175)
 leaves.name='Falling leaves';leaves.frustumCulled=false
 leaves.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const origins=[]
 for(let i=0;i<leaves.count;i++){
  const [x,z,w]=pick([[0,-6,9],[0,-18,9],[0,-29,9],[0,-39,9],[0,-114,4],[58,-149,5],[58,-199,5],[0,-169,4],[hallX(9),-384,4],[36,-12,10]])
  const side=rand()<.5?-1:1
  origins.push([x+side*w,z+rand()*11-5,rand()*12,7+rand()*7,rand()*.118+.097,side])
  leaves.setColorAt(i,new T.Color(pick([0xffc748,0xd1ab4a,0x9c9025,0xce7136,0xa28644])))
 }
 scene.add(leaves)
 const dummy=new T.Object3D()
 return (t,camera)=>{
  leaves.visible=camera.y<25
  if(!leaves.visible)return
  for(let i=0;i<origins.length;i++){
   const [x,z,phase,period,size,side]=origins[i]
   const f=((t+phase)%period)/period,w=t*2.55+phase
   dummy.position.set(x-side*(5.3*f+.52*sin(w)),7.3*(1-f)+.107*sin(w*2),z+f*1.85+.31*cos(w))
   dummy.rotation.set(w,.93*w,sin(w)*1.08)
   dummy.scale.setScalar(size*Math.min(1,(1-f)*10,f*14))
   dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix)
  }
  leaves.instanceMatrix.needsUpdate=true
 }
}

// What drives past in a guided walk, at the moments of the recording.
// traffic.js lends each its model and its driver.
// Slope of the lane change below, so the wheels follow the curve.
const k0=z=>{const u=Math.min(1,Math.max(0,(z+49)/12.5));return u*(1-u)}
function autoRickshaw(play){
 const auto={id:'auto',x:0,z:0,yaw:0,who:'m08'},set=(x,y,z)=>{auto.x=x;auto.z=z;play.set('Passing auto',auto)}
 return (id,t)=>{
  if(t===null)return
  if(id===1&&t>=25&&t<43)set(hallX(11.39),0,-352-4.04*(t-25))
  else if(id===21&&t>=17&&t<32)set(hallX(9),0,-287-3.75*(t-17))
  else if(id===22&&t>=26&&t<39)set(hallX(12.56),0,-254-2.95*(t-26))
  else if(id===4&&t>49&&t<60)set(1.36,0,-128.5+5.87*(t-56.8))
  else if(id===4&&t<5)set(1.23,0,-73+2.96*t)
  else if(id===3&&t>=4.75&&t<29)set(1.38,0,-124-9.6*Math.min(t-4.75,2.7)-4.79*Math.max(0,t-7.45))
  else if(id===71&&t>=17&&t<33)set(56.13,0,-110.07-.25*(t-20))
  else if(id===71&&t>=33&&t<45)set(59.52,0,-116.8+4.49*(t-38.9))
  else if(id===72&&t>45){set(11+4.52*(t-46),0,-251.51);auto.yaw=PI/2;return}
  else if(id===5&&t<23){
   // Keep left of the new divided gate, which starts at z=-34.
   const z=-57+2.29*t,k=T.MathUtils.smoothstep(z,-49,-36.5)
   set(1.65+2.5*k,0,z);auto.yaw=Math.atan(2.5*6*k0(z)/12.5);return
  }
  else return
  auto.yaw=id===5||id===4||id===71&&t>=33?0:PI
 }
}
export function ambience(kit){
 const play=kit.actors,updateLeaves=fallingLeaves(kit),auto=autoRickshaw(play)
 const ride=(name,x,z,speed,who)=>play.set(name,{id:'commuter',x,z,yaw:speed<0?PI:0,who})
 return (t,camera,id,seconds)=>{
  updateLeaves(t,camera);play.clear();if(seconds===null)return
  // The same bus approaches in the distance at the end of Tower Walk.
  const s=id===4&&seconds>=99?seconds-121:id===3?seconds:null
  if(s!==null&&s<8)play.set('Library minibus',{id:'bus',size:.84,x:1.65,z:-157+5.03*s,yaw:0,who:'m07'})
  // Frame 960, then the red bikes crossing at the CME fork (3270–3310).
  if(id===4){
   if(seconds>25&&seconds<36)ride('Bike 1',1.29,-101+6.5*(seconds-32),6.5,'m10')
   if(seconds>106)ride('Bike 2',-.94,-163-6.55*(seconds-108.99),-6.55,'m02')
   if(seconds>103)ride('Bike 3',1.54,-164+7.54*(seconds-110.24),7.54,'m17')
  }
  auto(id,seconds)
 }
}
