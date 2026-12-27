import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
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
   diffuseColor.rgb+=vec3(.025,.04,.034)*sin(46.*p.y+swell*8.+t*1.8)*.45;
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
  const [x,z,w]=pick([[0,-6,9],[0,-18,9],[0,-29,9],[0,-39,9],[0,-114,4],[58,-149,5],[58,-199,5],[0,-169,4],[9,-344,4],[36,-12,10]])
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
function shuttle({scene,texture}){
 const bus=new T.Group(),parts=[],wheels=[]
 const paint=0xffeac9,belt=0x922824,trim=0x373f46,rubber=0x191f25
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
 bus.name='Highway shuttle';scene.add(bus)
 return (t,camera)=>{
  const x=((t*9.4+132)%364)-184
  bus.visible=Math.abs(camera.x-x)<170&&camera.z>-150
  bus.position.set(x,0,30.04)
  for(let wheel of wheels)wheel.rotation.z=-x/.54
 }
}
export function ambience(kit){
 const updateLeaves=fallingLeaves(kit),updateBus=shuttle(kit)
 return (t,camera)=>{updateLeaves(t,camera);updateBus(t,camera)}
}
