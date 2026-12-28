import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {pond,treads} from './layout.js'
const {cos,sin,PI}=Math
const {x,z,rx,rz,level}=pond

// Project a low-resolution mirror of the actual opposite bank onto the
// water. Waves perturb the reflected UVs, not the shoreline or the map.
function surface({scene,clock,lite,finish}){
 const shader={
  name:'Pond ripples',
  uniforms:{...Reflector.ReflectorShader.uniforms,time:{value:0},grain:{value:null},mirror:{value:0}},
  vertexShader:`
   uniform mat4 textureMatrix;
   varying vec4 projected;
   varying vec3 world;
   varying vec2 local;
   void main(){
    local=position.xy;
    world=(modelMatrix*vec4(position,1.)).xyz;
    projected=textureMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }
  `,
  fragmentShader:`
   uniform float time,mirror;
   uniform sampler2D tDiffuse,grain;
   varying vec4 projected;
   varying vec3 world;
   varying vec2 local;
   void main(){
    vec2 p=world.xz;
    vec3 view=normalize(cameraPosition-world);
    float distanceToEye=length(cameraPosition-world);
    float shoal=smoothstep(.81,1.,length(local));
    float noise=texture2D(grain,p*.091+time*vec2(.011,.015)).r;
    float gust=texture2D(grain,p*vec2(.74,.19)+time*vec2(.071,-.024)).r-.73;
    float a=sin(17.*p.x+4.2*p.y+time*2.1+noise*9.);
    float b=sin(8.*p.x-7.3*p.y-time*1.4+sin(p.y*1.8+time));
    float c=sin(dot(p,vec2(34.,12.))-time*3.2+gust*24.);
    float chop=(.45*a+.28*b+.21*c+gust*1.9)*(.73+noise*.49);
    float fresnel=pow(1.-max(0.,view.y),2.);
    vec3 depth=mix(vec3(.038,.162,.172),vec3(.102,.235,.168),noise);
    depth=mix(depth,vec3(.147,.206,.09),shoal);
    vec3 sky=vec3(.26,.57,.81);
    if(mirror>0.){
     vec2 uv=projected.xy/projected.w;
     vec2 wave=vec2(.006*b+.024*gust,.032*chop);
     wave*=mix(.54,1.,fresnel)*(1.-smoothstep(19.,55.,distanceToEye)*.61);
     vec3 bank=texture2D(tDiffuse,clamp(uv+wave,.003,.997)).rgb;
     sky=mix(sky,bank*vec3(.83,.97,.98),mirror);
    }
    vec3 water=mix(depth,sky,.26+.46*fresnel);
    water+=vec3(.025,.051,.051)*chop;
    water+=vec3(.54,.63,.64)*smoothstep(.98,1.29,chop)*(.19+fresnel*.48);
    water*=1.-shoal*.38;
    gl_FragColor=vec4(water,1.);
    #include <colorspace_fragment>
   }
  `
 }
 const mesh=new Reflector(new T.CircleGeometry(1,144),{
  shader,multisample:0,textureWidth:lite?384:768,textureHeight:lite?216:432
 })
 mesh.getRenderTarget().texture.type=T.UnsignedByteType
 mesh.name='Campus pond'
 mesh.position.set(x,level,z)
 mesh.rotation.x=-PI/2;mesh.scale.set(rx,rz,1)
 const uniforms=mesh.material.uniforms
 uniforms.time=clock;uniforms.grain.value=finish.stoneMap
 const reflect=mesh.onBeforeRender
 const frustum=new T.Frustum(),vp=new T.Matrix4(),previous=new T.Matrix4()
 const bank=new T.Box3(new T.Vector3(x-rx,0,z-rz),new T.Vector3(x+rx,.1,z+rz))
 let last=-1
 mesh.onBeforeRender=(renderer,scene,camera)=>{
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  // Avoid a second scene pass elsewhere on campus or when facing CME.
  const amount=1-T.MathUtils.smoothstep(bank.distanceToPoint(camera.position),32,58)
  uniforms.mirror.value=amount
  if(!amount||!frustum.setFromProjectionMatrix(vp).intersectsBox(bank))return
  if(previous.equals(vp)&&clock.value-last<.1)return
  previous.copy(vp);last=clock.value
  reflect(renderer,scene,camera)
 }
 scene.add(mesh)
}

// The low brick landing crosses the open drain and drops to the near shore.
// Its centre is left clear so the water is visible even at walking height.
export function pondBank(kit){
 const {add,box,stone,finish,rod,special}=kit
 const edge=x+rx
 surface(kit)
 const bank=new T.CylinderGeometry(1,1.05,1,144,1,true)
 special.set(bank,new T.MeshLambertMaterial({map:finish.stoneMap}))
 add(bank,0x927557,x,.013,z,rx+.05,.124,rz+.08)
 for(let j=0;j<treads.length;j++){
  const u=edge+.19+.48*j,y=treads[j]
  box(0xa45b45,u,y/2,z,.48,y,5.62)
  box(0xb3a99a,u,y+.008,z,.48,.035,5.65)
  for(let k=-3;k<=3;k++)box(0x827d6a,u,y+.026,z+(k+.5*(j%2))*.765,.478,.005,.012)
 }
 for(const s of [-1,1]){
  box(0xae4931,edge+1.53,.187,z+s*2.84,2.79,.405,.21)
  box(0xb3a99a,edge+1.53,.406,z+s*2.84,2.85,.069,.27)
 }
 // Rushes and wet stones follow the ellipse, with uneven pockets of pads.
 let seed=417
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pad=new T.CircleGeometry(1,13,.16,5.97)
 const blade=new T.CylinderGeometry(.04,1,1,4)
 for(let j=0;j<136;j++){
  const a=j*PI/68
  if(cos(a)>.986)continue
  const u=x+rx*cos(a),v=z+rz*sin(a)
  const r=.12+rand()*.26
  add(stone,j%3?0x8e8060:0x716f54,u,.047,v,r,.52*r,1.09*r,0,rand()*6)
  if(j%7<4)for(let k=0;k<17;k++){
   const xx=u+(rand()-.5)*.71,zz=v+(rand()-.5)*.77,h=.24+rand()*.51
   rod(k%3?0x7c913e:0x9d9e53,[xx,.029,zz],[xx+.22*cos(k),h,zz+.23*sin(k)],.034,blade)
  }
  if(j%13<2||j===6||j===130){
   for(let k=0;k<17;k++){
    const dist=rand()*1.53+.34,ang=a+.057*(rand()-.5)
    const xx=x+(rx-dist)*cos(ang),zz=z+(rz-dist)*sin(ang)
    const radius=.079+rand()*.145
    add(pad,k%4?0x6a9044:0x91ab53,xx,level+.005+k*.00071,zz,radius,radius,1,-PI/2,0,k*2.3)
   }
  }
 }
}
