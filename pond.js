import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {pond,treads} from './layout.js'
const {cos,sin,PI}=Math
const {x,z,rx,rz,level}=pond

// A tile of surface slopes in linear RG. Integer wave vectors guarantee a
// continuous seam. Two drifting samples carry the swell and small capillaries.
function slopes(){
 const size=256,field=new Float32Array(size*size*2)
 for(let k=0;k<31;k++){
  const a=k*2.4,frequency=3+k*.94
  const u=Math.round(frequency*cos(a)),v=Math.round(frequency*.58*sin(a))
  for(let i=0;i<size*size;i++){
   const s=sin(2*PI*(u*(i%size)+v*Math.floor(i/size))/size+a)/(frequency*(3+.1*k))
   field[i*2]+=s*u;field[i*2+1]+=s*v
  }
 }
 const bytes=Uint8Array.from(field,v=>T.MathUtils.clamp(128+v*73,0,255))
 const texture=new T.DataTexture(bytes,size,size,T.RGFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipMapLinearFilter
 texture.needsUpdate=true
 return texture
}

// Project a low-resolution mirror of the actual opposite bank onto the
// water. Waves perturb the reflected UVs, not the shoreline or the map.
function surface({scene,clock,lite,finish}){
 const shader={
  name:'Pond ripples',
  uniforms:{...Reflector.ReflectorShader.uniforms,time:{value:0},grain:{value:null},slopeMap:{value:null},mirror:{value:0}},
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
   uniform sampler2D tDiffuse,grain,slopeMap;
   varying vec4 projected;
   varying vec3 world;
   varying vec2 local;
   void main(){
    vec2 p=world.xz;
    vec3 view=normalize(cameraPosition-world);
    float distanceToEye=length(cameraPosition-world);
    float shoal=smoothstep(.74,1.,length(local));
    float noise=texture2D(grain,p*.091+time*vec2(.011,.015)).r;
    vec2 swell=texture2D(slopeMap,p*.125+vec2(.037,-.021)*time).rg-.5;
    vec2 ripple=texture2D(slopeMap,mat2(.82,.57,-.57,.82)*p*.37+vec2(-.082,.052)*time+.039*swell).gr-.5;
    vec2 slope=(swell+.55*ripple)*(.58+.61*noise);
    // Small, occasional rings centred on fixed points in the pond.
    vec2 cell=(fract(p/7.3)-.5)*7.3;
    float t=fract(.21*time+dot(floor(p/7.3),vec2(.47,.29)));
    float delta=length(cell)-2.63*t;
    slope+=cell/max(.08,length(cell))*sin(delta*28.)*.21*(1.-t)*exp(-delta*delta*9.);
    vec3 n=normalize(vec3(slope.x*.19,1.,slope.y*.24));
    float grazing=pow(1.-clamp(dot(n,view),0.,1.),3.);
    float pebble=texture2D(grain,p*1.62+.21*slope).r;
    vec3 depth=mix(vec3(.012,.071,.086),vec3(.024,.193,.165),noise);
    depth=mix(depth,vec3(.174,.206,.096)*(.32+.73*pebble),shoal);
    vec3 sky=vec3(.225,.513,.744);
    if(mirror>0.){
     vec2 uv=projected.xy/projected.w;
     vec2 wave=vec2(.035,.074)*slope;
     wave*=mix(.82,1.32,grazing)*(1.-smoothstep(19.,55.,distanceToEye)*.48);
     vec3 bank=texture2D(tDiffuse,clamp(uv+wave,.003,.997)).rgb;
     sky=mix(sky,bank*vec3(.79,.94,.95),mirror);
    }
    vec3 water=mix(depth,sky,.19+.59*grazing);
    float glint=dot(reflect(-view,n),normalize(vec3(59.,91.,64.)));
    water+=vec3(1.,.94,.78)*pow(max(.0,glint),170.);
    water+=vec3(.25,.32,.34)*smoothstep(.43,.69,abs(slope.x+slope.y))*(.17+grazing);
    water*=1.-shoal*.43;
    gl_FragColor=vec4(water,1.);
    #include <colorspace_fragment>
   }
  `
 }
 const mesh=new Reflector(new T.CircleGeometry(1,144),{
  shader,multisample:0,textureWidth:lite?512:1024,textureHeight:lite?288:576
 })
 mesh.getRenderTarget().texture.type=T.UnsignedByteType
 mesh.name='Campus pond'
 mesh.position.set(x,level,z)
 mesh.rotation.x=-PI/2;mesh.scale.set(rx,rz,1)
 const uniforms=mesh.material.uniforms
 uniforms.slopeMap.value=slopes();uniforms.time=clock;uniforms.grain.value=finish.stoneMap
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
 const pad=new T.CircleGeometry(1,23,.16,5.97)
 const veins=kit.texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64)
  g.addColorStop(0,'#a5a582');g.addColorStop(.71,'#e3efc7');g.addColorStop(1,'#fafbe5')
  c.fillStyle=g;c.fillRect(0,0,128,128)
  for(let i=0;i<18;i++){
   c.save();c.translate(64,64);c.rotate(i*.349)
   c.strokeStyle='#616a437a';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(36,3,62,0);c.stroke()
   c.restore()
  }
 })
 const leaf=new T.MeshLambertMaterial({map:veins})
 leaf.userData.range=44;special.set(pad,leaf)
 const petal=new T.SphereGeometry(1,7,4)
 const flower=new T.MeshLambertMaterial()
 flower.userData.range=32;special.set(petal,flower)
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
    if(k===7&&j%2===0){
     for(let m=0;m<12;m++){
      const theta=m*PI/6
      add(petal,m%2?0xffeee7:0xf3a2b8,xx+.058*cos(theta),level+.071,zz+.058*sin(theta),
       .033,.022,.084,.45+.27*(m%2),PI/2-theta,0)
     }
     add(stone,0xffc13f,xx,level+.104,zz,.049,.039,.049)
    }
    add(pad,k%4?0x6a9044:0x91ab53,xx,level+.005+k*.00071,zz,radius,radius,1,-PI/2,0,k*2.3)
   }
  }
 }
}
