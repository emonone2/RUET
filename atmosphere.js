import {nearAdda} from './charu-adda.js'
import * as T from 'three'
import {indoors} from './interior.js'
import {glassLight} from './glazing.js'
// Time of day and weather. `day` is the light the campus was matched to in the
// footage; the other times move the same few values. Changes are blended.
const V=T.Vector3,C=c=>new T.Color(c)
const rgb=(r,g,b)=>new V(r/255,g/255,b/255)
const looks={
 morning:{from:new V(96,40,34),sun:C(0xffc790),power:2.45,above:C(0xc9dbff),below:C(0xf0c5a0),fill:1.36,fog:C(0xf0dac6),haze:1.3,
  zenith:rgb(82,137,196),horizon:rgb(255,214,170),cloud:rgb(255,226,202),glow:.75,rays:.62,night:0,warm:new V(1.035,1,.955)},
 day:{from:new V(59,91,64),sun:C(0xfff0d9),power:2.57,above:C(0xd9e8ff),below:C(0xffdfbc),fill:1.72,fog:C(0xd3e0ef),haze:1,
  zenith:rgb(58,134,208),horizon:rgb(247,241,244),cloud:rgb(255,253,249),glow:.28,rays:.3,night:0,warm:new V(1,1,1)},
 evening:{from:new V(-98,38,52),sun:C(0xff9b55),power:2.7,above:C(0xb2b2e4),below:C(0xd79d7b),fill:1.28,fog:C(0xe2a988),haze:1.25,
  zenith:rgb(58,78,142),horizon:rgb(255,164,96),cloud:rgb(255,176,134),glow:1,rays:.8,night:.32,warm:new V(1.05,.985,.93)},
 night:{from:new V(-44,82,-58),sun:C(0x93b2ff),power:.95,above:C(0x4d6cb4),below:C(0x2f3850),fill:.86,fog:C(0x18263f),haze:1.15,
  zenith:rgb(5,10,26),horizon:rgb(27,43,76),cloud:rgb(36,48,76),glow:.16,rays:.12,night:1,warm:new V(.94,1,1.09)}
}
const skies={clear:{gloom:0,rain:0,haze:1},mist:{gloom:.3,rain:0,haze:3.1},rain:{gloom:.82,rain:1,haze:1.9}}
const order=['morning','day','evening','night']
const copy=l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,v.clone?v.clone():v]))

export function atmosphere(scene,world,clock){
 const {sun,hemi,sky,lamps}=world
 const now={...copy(looks.day),...skies.clear},start=copy(now),goal={...now}
 let blend=1,amount=1,mode='day',phase=1,shadowDirection=now.from.clone()
 // The photographed cloud banks stay. The gradient behind them is replaced, and
 // the seam of the texture is hidden by a second sample from elsewhere.
 const map=sky.material.map;map.wrapS=T.RepeatWrapping;map.needsUpdate=true
 const u={map:{value:map},time:clock,zenith:{value:now.zenith},horizon:{value:now.horizon},cloud:{value:now.cloud},
  sunDir:{value:new V()},sunColor:{value:new V()},glow:{value:0},night:{value:0},gloom:{value:0}}
 sky.material=new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec2 at; varying vec3 dir;void main(){at=uv;dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 at; varying vec3 dir;
   uniform sampler2D map; uniform float time,glow,night,gloom; uniform vec3 zenith,horizon,cloud,sunDir,sunColor;
   float hash(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
   vec3 bank(vec2 p){return pow(texture2D(map,p).rgb,vec3(.4545));}
   void main(){
    vec3 d=normalize(dir);
    float t=max(0.,((1.-at.y)-.22)/.78),p=pow(t,2.4);
    float x=fract(at.x+time*.00035);
    float edge=smoothstep(0.,.06,min(x,1.-x));
    float red=mix(bank(vec2(x+.37,at.y)).r,bank(vec2(x,at.y)).r,edge);
    float base=(58.+189.*p)/255.;
    float a=clamp((red-base)/max(.03,1.-base),0.,1.);
    vec3 c=mix(zenith,horizon,p);
    float s=max(0.,dot(d,sunDir));
    c+=sunColor*glow*(.55*pow(s,7.)+.5*pow(s,60.))*(1.-gloom);
    // Stars twinkle slowly and stay behind the clouds.
    vec3 cell=floor(d*150.),f=fract(d*150.)-.5;
    float h=hash(cell);
    float star=step(.985,h)*(1.-smoothstep(0.,.34,length(f)))*(.55+.45*sin(time*1.7+h*900.));
    c+=vec3(.86,.92,1.)*star*smoothstep(.45,1.,night)*smoothstep(.02,.3,d.y);
    vec3 lit=cloud*(1.+.35*glow*pow(s,5.)*sunColor);
    c=mix(c,lit,a);
    float disc=mix(smoothstep(.99955,.9998,s),smoothstep(.9993,.9995,s),step(.6,night));
    c=mix(c,mix(vec3(1.,.96,.86),vec3(.93,.95,1.)*(.8+.2*hash(floor(d*90.))),step(.6,night)),disc*(1.-.85*a)*(1.-gloom));
    vec3 grey=mix(vec3(.62,.67,.72),vec3(.07,.09,.13),night)*(.82+.3*a+.12*p);
    c=mix(c,grey,gloom);
    gl_FragColor=vec4(pow(max(c,0.),vec3(2.2)),1.);
    #include <colorspace_fragment>
   }`})
 // Printed signs use unlit colours and would shine in the dark.
 const signs=new Set(),glowing=new Set(['Vehicle glazing','Architectural glazing'])
 scene.traverse(m=>{const s=m.material;if(s?.isMeshBasicMaterial&&s.map&&!glowing.has(s.name))signs.add(s)})
 const pond=scene.getObjectByName('Campus pond')?.material.uniforms.light

 // Lamp heads found while the campus was built: a halo and a pool of light.
 const paint=document.createElement('canvas');paint.width=paint.height=64
 {const c=paint.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#ffffff');g.addColorStop(.22,'#ffffff88');g.addColorStop(.55,'#ffffff1e');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64)}
 const soft=new T.CanvasTexture(paint),light=new T.Group();light.name='Lamp light';light.visible=false;scene.add(light)
 const additive={map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}
 const halo=new T.PointsMaterial({...additive,color:0xffd79a,size:3.4}),pool=new T.MeshBasicMaterial({...additive,color:0xffc684})
 const heads=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lamps.flat(),3))
 light.add(new T.Points(heads,halo))
 const pools=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),pool,lamps.length),m4=new T.Matrix4()
 // Under the canopy of Charu Adda the lamps hang close together over a raised
 // floor: small, faint pools there, and none below the lights of its shops.
 const faint=new T.Color(.42,.45,.5),full=new T.Color(1,1,1)
 lamps.forEach(([x,y,z],i)=>{
  const adda=nearAdda(x,z)&&z<-278.7&&x>-37.2,r=adda?y>4?7.5:.01:y>5?15:7.5
  pools.setMatrixAt(i,m4.makeScale(r,1,r).setPosition(x,adda?.325:.135,z));pools.setColorAt(i,adda?faint:full)
 })
 const canteen=scene.getObjectByName('Canteen light')
 pools.frustumCulled=false;light.add(pools)
 const bulb=new T.MeshBasicMaterial({fog:false}),bulbs=new T.InstancedMesh(new T.SphereGeometry(1,10,6),bulb,lamps.length)
 lamps.forEach(([x,y,z],i)=>bulbs.setMatrixAt(i,m4.makeScale(.3,.1,.3).setPosition(x,y,z)))
 bulbs.frustumCulled=false;light.add(bulbs)

 // Particles wrap around the camera, so a few hundred fill the whole campus.
 let seed=811
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const eye={value:new V()},tone={value:C(0xffffff)},strength={value:0},wet={value:0}
 const dots=560,spots=new Float32Array(dots*3).map(rand)
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(spots,3)),new T.ShaderMaterial({
  uniforms:{time:clock,eye,tone,strength,map:{value:soft},night:u.night},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float time,night; uniform vec3 eye; varying float glow;
   void main(){
    vec3 box=vec3(26.,9.,26.),drift=vec3(.21,.05,.13)*time+.5*vec3(sin(time*.5+position.y*40.),sin(time*.37+position.x*50.),cos(time*.43+position.z*30.));
    vec3 p=mod(position*box+drift-eye,box)-box*.5;
    glow=smoothstep(.6,2.5,length(p))*(1.-smoothstep(8.,13.,length(p)))*mix(.6+.4*sin(time*.9+position.x*70.),pow(max(0.,sin(time*1.1+position.x*90.)),3.)*3.,night);
    vec4 v=viewMatrix*vec4(p+eye,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp((.6+position.y)*46./-v.z,1.,26.);
   }`,
  fragmentShader:`uniform sampler2D map; uniform vec3 tone; uniform float strength; varying float glow;
   void main(){gl_FragColor=vec4(tone*texture2D(map,gl_PointCoord).a*glow*strength,1.);
    #include <colorspace_fragment>
   }`}))
 dust.name='Dust in the light';dust.frustumCulled=false;scene.add(dust)
 const drops=2600,streaks=new Float32Array(drops*6),ends=new Float32Array(drops*2)
 for(let i=0;i<drops;i++){const p=[rand(),rand(),rand()];streaks.set([...p,...p],i*6);ends[i*2+1]=1}
 const fall=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(streaks,3)).setAttribute('end',new T.BufferAttribute(ends,1)),new T.ShaderMaterial({
  uniforms:{time:clock,eye,wet,night:u.night},transparent:true,depthWrite:false,
  vertexShader:`uniform float time; uniform vec3 eye; attribute float end; varying float fade;
   void main(){
    vec3 box=vec3(24.,15.,24.),p=mod(position*box+vec3(-1.6,-17.-5.*position.x,.7)*time-eye,box)-box*.5;
    p+=end*vec3(-.035,-.42,.016);
    fade=(1.-smoothstep(5.,12.,length(p.xz)))*(.35+.65*end);
    gl_Position=projectionMatrix*viewMatrix*vec4(p+eye,1.);
   }`,
  fragmentShader:`uniform float wet,night; varying float fade;
   void main(){gl_FragColor=vec4(mix(vec3(.62,.7,.78),vec3(.3,.37,.5),night),fade*.4*wet);
    #include <colorspace_fragment>
   }`}))
 fall.name='Rain';fall.frustumCulled=false;fall.visible=false;scene.add(fall)
 // Two loose flocks circle over the trees by day.
 const wings=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,.32, 0,0,-.3, 1,0,-.12, 0,0,.32, -1,0,-.12, 0,0,-.3],3))
 const flock=new T.InstancedBufferGeometry();flock.setAttribute('position',wings.attributes.position)
 const birds=34,traits=new Float32Array(birds*4).map(rand);flock.instanceCount=birds
 flock.setAttribute('trait',new T.InstancedBufferAttribute(traits,4))
 const flying=new T.Mesh(flock,new T.ShaderMaterial({uniforms:{time:clock,air:{value:now.fog}},side:T.DoubleSide,
  vertexShader:`uniform float time; attribute vec4 trait; varying float far;
   void main(){
    float side=step(.5,trait.w)*2.-1.,a=side*(time*.115+trait.x*1.3)+trait.w*.4,r=34.+22.*trait.y;
    vec3 p=vec3(cos(a)*r+side*18.,30.+12.*trait.z+1.5*sin(time*.6+trait.x*20.),sin(a)*r-90.-side*46.);
    float beat=sin(time*(9.+3.*trait.y)+trait.x*30.)*smoothstep(-.35,.5,sin(time*.5+trait.z*9.)),c=cos(a),s=sin(a);
    vec3 q=position*.62;q.y+=abs(position.x)*beat*.36;
    vec3 ahead=vec3(-s,0.,c)*side,out1=vec3(c,0.,s);
    vec4 v=viewMatrix*vec4(p+out1*q.x+vec3(0.,q.y,0.)+ahead*q.z,1.);far=-v.z;gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`uniform vec3 air; varying float far;
   void main(){gl_FragColor=vec4(mix(vec3(.025,.028,.035),air,smoothstep(30.,210.,far)*.8),1.);
    #include <colorspace_fragment>
   }`}))
 flying.name='Birds';flying.frustumCulled=false;scene.add(flying)

 const look={haze:1,direction:new V(),color:new V(),rays:0,night:0,warm:now.warm,gloom:0}
 function between(a,b,k,to){
  for(const [name,v] of Object.entries(a)){
   if(v.isColor)to[name].lerpColors(v,b[name],k)
   else if(v.isVector3)to[name].lerpVectors(v,b[name],k)
   else to[name]=v+(b[name]-v)*k
  }
 }
 function apply(){
  const {gloom,rain}=now,dim=1-gloom*.74
  sun.color.copy(now.sun);sun.intensity=now.power*dim
  hemi.color.copy(now.above);hemi.groundColor.copy(now.below);hemi.intensity=now.fill*(1-.22*gloom)
  const grey=C(0xaab4bf).multiplyScalar(1-.86*now.night)
  scene.fog.color.copy(now.fog).lerp(grey,gloom*.8);scene.background.copy(scene.fog.color)
  if(blend===1&&mode==='day'&&!gloom)scene.background.set(0xdbeaff)
  u.sunDir.value.copy(now.from).normalize();u.sunColor.value.set(now.sun.r,now.sun.g,now.sun.b)
  u.glow.value=now.glow;u.night.value=now.night;u.gloom.value=gloom
  glassLight.night.value=now.night
  const shade=1-.72*now.night
  glassLight.shade.value.set(shade,shade*(1+.04*now.night),shade*(1+.13*now.night)).multiplyScalar(1-.3*gloom)
  glassLight.sunFrom.value.copy(u.sunDir.value);glassLight.sunTone.value.copy(u.sunColor.value).multiplyScalar((1-gloom)*(1-.93*now.night)*Math.min(1,now.power/2.5))
  for(const s of signs)s.color.setScalar(shade)
  if(pond){const k=(1-.84*now.night)*(1-.35*gloom);pond.value.set(k*now.warm.x,k*now.warm.y,k*now.warm.z)}
  const lampOn=T.MathUtils.smoothstep(now.night,.15,.75)
  if(canteen)canteen.intensity=lampOn*9
  light.visible=lampOn>0;bulb.color.setRGB(1,.86,.6).multiplyScalar(lampOn);halo.color.setRGB(1,.79,.5).multiplyScalar(lampOn*.95);pool.color.setRGB(1,.7,.36).multiplyScalar(lampOn*.95)
  tone.value.setRGB(1,.86,.62).lerp(C(0xb8ff72),now.night)
  strength.value=amount?(.32+.5*now.rays)*(1-rain)*Math.min(1.3,amount):0;wet.value=rain*Math.min(1.6,amount)
  dust.visible=strength.value>0;dust.geometry.setDrawRange(0,Math.round(dots*Math.min(1,amount/2+.15)))
  fall.visible=wet.value>.01&&!indoors(eye.value.x,eye.value.z);fall.geometry.setDrawRange(0,2*Math.round(drops*Math.min(1,amount/2+.2)))
  flying.visible=amount>0&&now.night<.8&&rain<.5
  look.direction.copy(u.sunDir.value);look.color.copy(u.sunColor.value);look.rays=now.rays*(1-gloom);look.night=now.night;look.gloom=gloom;look.haze=now.haze
  world.sunFrom.copy(now.from)
 }
 function choose(time,weather,instant=false){
  const cycle=time==='cycle';if(cycle&&mode!=='cycle')phase=Math.max(0,order.indexOf(mode))
  mode=time
  between(now,now,0,start)
  Object.assign(goal,cycle?copy(now):looks[time],skies[weather]);blend=instant?1:0
  if(instant){between(goal,goal,0,now);apply();shadowDirection.copy(now.from)}
 }
 apply()
 return {look,choose,
  particles(n){amount=n;apply()},
  // True when the sun has moved far enough to need new shadows.
  update(dt,camera){
   eye.value.copy(camera)
   if(mode==='cycle'){
    // One full day lasts about six minutes. Most of it is spent near a look.
    phase=(phase+dt/90)%4
    const i=Math.floor(phase),k=T.MathUtils.smoothstep(phase-i,.35,1)
    const mid=copy(now);between(looks[order[i]],looks[order[(i+1)%4]],k,mid)
    Object.assign(goal,mid)
   }
   if(blend<1||mode==='cycle'){
    if(blend<1){blend=Math.min(1,blend+dt/2.4);between(start,goal,T.MathUtils.smootherstep(blend,0,1),now)}
    else between(goal,goal,0,now)
    apply()
   }
   if(shadowDirection.angleTo(now.from)>.012||blend===1&&!shadowDirection.equals(now.from)&&mode!=='cycle'){
    shadowDirection.copy(now.from);return true
   }
   return false
  }}
}
