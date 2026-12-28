import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rickshaw} from './street.js'
import {pond} from './layout.js'
const {PI,sin,cos}=Math

// The breeze is shared by the roadside leaves, the water and the canopy shadows.
export function pondSurface({scene,clock,finish}){
 const water=new T.MeshLambertMaterial({color:0x467563})
 water.onBeforeCompile=s=>{
  s.uniforms.t=clock
  s.uniforms.bank={value:finish.panorama}
  s.uniforms.noiseMap={value:finish.stoneMap}
  s.vertexShader='varying vec3 pos;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   pos=(modelMatrix*vec4(position,1.)).xyz;
  `)
  s.fragmentShader='uniform float t; uniform sampler2D bank,noiseMap; varying vec3 pos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=pos.xz;
   float swell=texture2D(noiseMap,p*vec2(.066,.45)+vec2(.018,.095)*t).r-.72;
   float ripple=texture2D(noiseMap,p*vec2(.24,1.41)-vec2(.031,.081)*t).r-.70;
   vec3 N=normalize(vec3(.27*swell,1.,.55*swell+.34*ripple));
   vec3 V=normalize(cameraPosition-pos);
   vec3 dir=reflect(-V,N);
   float rim=length((p-vec2(${pond.x.toFixed(1)},${pond.z.toFixed(1)}))/vec2(${pond.rx.toFixed(1)},${pond.rz.toFixed(1)}));
   vec2 horizon=vec2(atan(dir.x,dir.z)*.159155+.5+pos.z*.011,.36+dir.y*.6-.084*rim);
   vec3 reflection=texture2D(bank,horizon).rgb;
   float fresnel=pow(clamp(1.-dot(V,N),0.,1.),2.);
   vec3 bed=mix(vec3(.037,.136,.108),vec3(.16,.209,.085),smoothstep(.84,1.,rim));
   diffuseColor.rgb=mix(bed,reflection*vec3(.51,.71,.73),.29+.63*fresnel);
   diffuseColor.rgb+=vec3(.025,.04,.034)*sin(16.*p.y+swell*8.+t*1.8)*.32*(1.-smoothstep(.04,.27,fwidth(p.y)));
   diffuseColor.rgb+=vec3(.59,.62,.56)*smoothstep(.112,.22,swell+ripple)*fresnel;
  `)
 }
 const mesh=new T.Mesh(new T.CircleGeometry(1,96),water)
 mesh.position.set(pond.x,.067,pond.z)
 mesh.rotation.x=-PI/2;mesh.scale.set(pond.rx,pond.rz,1)
 mesh.receiveShadow=true;scene.add(mesh)
}

function fallingLeaves({scene,lite,rand,pick}){
 const shape=new T.Shape()
 shape.moveTo(-.58,0);shape.quadraticCurveTo(0,.51,.58,0);shape.quadraticCurveTo(0,-.47,-.58,0)
 const leaves=new T.InstancedMesh(new T.ShapeGeometry(shape,4),new T.MeshLambertMaterial({side:T.DoubleSide}),lite?85:175)
 leaves.name='Falling leaves';leaves.frustumCulled=false
 leaves.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const origins=[]
 for(let i=0;i<leaves.count;i++){
  const [x,z,w]=pick([[0,-6,9],[0,-18,9],[0,-29,9],[0,-39,9],[0,-114,4],[58,-149,5],[58,-199,5],[0,-169,4],[9,-384,4],[36,-12,10]])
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

// A campus shuttle passing on the far lane of the highway, outside the playable
// bounds. Merge the chassis into a single draw and rotate the wheels separately.
function shuttle({scene,texture},mini=false){
 const bus=new T.Group(),parts=[],wheels=[]
 const paint=mini?0xe2e5e4:0xffeac9,belt=mini?0xafb3b1:0x922824,trim=0x373f46,rubber=0x191f25
 function piece(g,c,x,y,z){
  g.translate(x,y,z)
  const count=g.attributes.position.count
  const colors=new T.BufferAttribute(new Float32Array(count*3),3)
  const tint=new T.Color(c)
  for(let j=0;j<count;j++)colors.setXYZ(j,tint.r,tint.g,tint.b)
  g.setAttribute('color',colors)
  parts.push(g)
 }
 function body(c,x,y,z,w,h,d){piece(new T.BoxGeometry(w,h,d),c,x,y,z)}
 body(paint,0,1.72,0,9.42,2.51,2.49)
 body(belt,0,.83,0,9.48,.56,2.54)
 body(belt,0,1.21,0,9.46,.105,2.52)
 body(0xebd5b5,0,3,0,9.23,.13,2.31)
 body(0xb0a38a,0,3.16,0,2.12,.28,1.64)
 for(let s of [-1,1]){
  for(let j=-4;j<=4;j++){
   body(trim,j,2.33,s*1.266,.945,1.06,.065)
   body(0x416377,j,2.34,s*1.305,.86,.96,.032)
   body(0x8f9c9d,j,2.51,s*1.327,.88,.046,.045)
  }
  body(0x294354,s*4.73,2.22,0,.102,1.3,2.27)
  body(trim,s*4.73,.63,0,.238,.22,2.59)
  body(trim,s*4.74,1.23,0,.13,.44,1.41)
  for(let a of [-1,1]){
   body(s>0?0xffec9c:0xff5536,s*4.77,1.12,a*.96,.069,.32,.34)
   body(trim,4.58,2.24,a*1.52,.12,.46,.14)
   body(trim,4.53,2.43,a*1.33,.12,.074,.53)
   const wheel=new T.Group()
   for(let [r,d,c] of [[.54,.38,rubber],[.31,.408,0x899294],[.14,.43,trim]]){
    const tire=new T.Mesh(new T.CylinderGeometry(r,r,d,20),new T.MeshLambertMaterial({color:c}))
    tire.rotation.x=PI/2;wheel.add(tire)
   }
   for(let i=0;i<6;i++){
    const lug=new T.Mesh(new T.BoxGeometry(.078,.078,.446),new T.MeshLambertMaterial({color:trim}))
    lug.position.set(.221*cos(i*PI/3),.221*sin(i*PI/3),0);wheel.add(lug)
   }
   wheel.position.set(3.11*a,.558,s*1.185);bus.add(wheel);wheels.push(wheel)
  }
 }
 const shell=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}))
 shell.receiveShadow=true;bus.add(shell)
 const logo=texture(640,48,(c,w,h)=>{
  c.fillStyle='#923027';c.font='36px Bangla';c.textAlign='center';c.textBaseline='middle'
  c.fillText('রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়',w*.5,h*.5,w-8)
 })
 for(let side of [-1,1]){
  const sign=new T.Mesh(new T.PlaneGeometry(6,.45),new T.MeshBasicMaterial({map:logo,transparent:true}))
  sign.position.set(0,1.51,side*1.26);sign.rotation.y=side<0?PI:0;bus.add(sign)
 }
 const occlusion=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,20,64,64,64)
  g.addColorStop(0,'#071119df');g.addColorStop(1,'#07111900');c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const shadow=new T.Mesh(new T.PlaneGeometry(14,5.3),new T.MeshBasicMaterial({map:occlusion,transparent:true,depthWrite:false}))
 shadow.rotation.x=-PI/2;shadow.position.y=.057;bus.add(shadow)
 scene.add(bus)
 if(mini){
  const windshield=new T.Mesh(new T.PlaneGeometry(2.25,1.053),
   new T.MeshLambertMaterial({map:kitGlass(),color:0x617a80}))
  function kitGlass(){return texture(512,256,(c,w,h)=>{
   const tint=c.createLinearGradient(0,0,0,h)
   tint.addColorStop(0,'#9bb5bd');tint.addColorStop(1,'#46515f')
   c.fillStyle=tint;c.fillRect(0,0,w,h)
   c.strokeStyle='#212c39';c.lineWidth=5
   for(let x of [9,258]){c.beginPath();c.moveTo(x,245);c.lineTo(x+202,213);c.stroke()}
  })}
  windshield.rotation.y=PI/2;windshield.position.set(4.79,2.268,0);bus.add(windshield)
  const plate=texture(256,64,c=>{
   c.fillStyle='#293843';c.font='58px UI';c.textAlign='center';c.fillText('RUET',128,54)
  })
  const sign=new T.Mesh(new T.PlaneGeometry(1.03,.255),new T.MeshBasicMaterial({map:plate,transparent:true}))
  sign.rotation.y=PI/2;sign.position.set(4.798,1.525,0);bus.add(sign)
  bus.name='Library minibus'
  bus.scale.set(.8,.91,.92);bus.rotation.y=-PI/2;bus.visible=false
  return seconds=>{
   bus.visible=seconds!==null&&seconds<8
   if(!bus.visible)return
   bus.position.set(1.65,0,-157+5.03*seconds)
   for(let wheel of wheels)wheel.rotation.z=-seconds*5.03/.49
  }
 }
 bus.name='Highway shuttle'
 return (t,camera)=>{
  const x=((t*9.4+132)%364)-184
  bus.visible=Math.abs(camera.x-x)<170&&camera.z>-150
  bus.position.set(x,0,30.04)
  for(let wheel of wheels)wheel.rotation.z=-x/.54
 }
}

// Bake the same local model used for parking into one mobile mesh. Only
// guided walks have timed traffic, so free flight and combat stay clear.
function autoRickshaw(kit){
 const geometry=[],dummy=new T.Object3D(),up=new T.Vector3(0,1,0)
 function add(g,c,x,y,z,w,h,d,q){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.quaternion.copy(q);dummy.updateMatrix()
  const part=g.index?g.toNonIndexed():g.clone()
  part.applyMatrix4(dummy.matrix)
  const count=part.attributes.position.count,colors=new T.BufferAttribute(new Float32Array(count*3),3)
  const col=new T.Color(c)
  for(let j=0;j<count;j++)colors.setXYZ(j,col.r,col.g,col.b)
  part.setAttribute('color',colors)
  geometry.push(part)
 }
 const cube=new T.BoxGeometry()
 function rod(c,a,b,r){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u)
  add(kit.cyl,c,...u.lerp(v,.5),r,dir.length(),r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
 }
 rickshaw({...kit,add,rod,box:(...args)=>add(cube,...args),block:()=>{},shadeSpots:[]},0,0,0,0x218765,true)
 const auto=new T.Mesh(mergeGeometries(geometry),new T.MeshLambertMaterial({vertexColors:true}))
 auto.receiveShadow=true;auto.visible=false;auto.name='Passing auto'
 const shadow=kit.texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,6,32,32,32)
  g.addColorStop(0,'#110e0bcd');g.addColorStop(1,'#110e0b00');c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const patch=new T.Mesh(new T.PlaneGeometry(2.7,4.1),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
 patch.rotation.x=-PI/2;patch.position.y=.069;auto.add(patch);kit.scene.add(auto)
 return (id,t)=>{
  auto.visible=false
  if(t===null)return
  if(id===1&&t>=25&&t<43)auto.position.set(11.39,0,-352-4.04*(t-25))
  else if(id===21&&t>=17&&t<32)auto.position.set(8.23,0,-287-3.75*(t-17))
  else if(id===22&&t>=26&&t<39)auto.position.set(12.56,0,-254-2.95*(t-26))
  else if(id===4&&t<5)auto.position.set(1.23,0,-73+2.96*t)
  else if(id===3&&t>=4.75&&t<29)auto.position.set(1.38,0,-124-9.6*Math.min(t-4.75,2.7)-4.79*Math.max(0,t-7.45))
  else if(id===5&&t<23)auto.position.set(1.65,0,-57+2.29*t)
  else return
  auto.visible=true;auto.rotation.y=id===5||id===4?0:PI
 }
}
export function ambience(kit){
 const updateLeaves=fallingLeaves(kit),updateBus=shuttle(kit)
 const mini=shuttle(kit,true),auto=autoRickshaw(kit)
 return (t,camera,id,seconds)=>{
  updateLeaves(t,camera);updateBus(t,camera)
  mini(id===3?seconds:null);auto(id,seconds)
 }
}
