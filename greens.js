import * as T from 'three'
import {boundary} from './hall-district.js'
// Photographs of the road, turf, bark, sand and leaves (see credits.txt),
// loaded after the start. They are kept as light and dark around one, so each
// place keeps its own colour. Until they arrive the painted ones are shown.
const V=T.Vector3,{min,max,floor,ceil,random}=Math
const blank=()=>{const t=new T.DataTexture(new Uint8Array([137,137,137,255]),1,1);t.needsUpdate=true;return t}
export const photo={real:{value:0},road:{value:blank()},roadN:{value:blank()},turf:{value:blank()},bark:{value:blank()},sand:{value:blank()},sandN:{value:blank()},straw:{value:blank()}}
// What changes its picture when the photographs are there.
const waiting=[];export const onPhoto=f=>waiting.push(f)
export async function fetchGreens(url,{small=false,renderer=null}={}){
 try{
  let r;for(let i=0;i<3&&!r;i++)try{r=await fetch(url);if(!r.ok)r=null}catch{await new Promise(f=>setTimeout(f,700))}
  if(!r)throw Error('ground')
  const buf=await r.arrayBuffer(),len=new DataView(buf).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len))),got={}
  for(const [name,[o,l]] of Object.entries(head)){
   if(small&&/N$/.test(name))continue
   const image=await createImageBitmap(new Blob([new Uint8Array(buf,4+len+o,l)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'flipY',...(small?{resizeWidth:512,resizeHeight:512,resizeQuality:'medium'}:{})})
   const t=new T.Texture(image);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=small?2:8;if(!/N$/.test(name))t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;got[name]=t
   renderer?.initTexture(t);await new Promise(f=>setTimeout(f))
  }
  for(const k in photo)if(got[k])photo[k].value=got[k]
  photo.real.value=1;for(const f of waiting)f(got);return true
 }catch(e){console.warn(e);return false}
}
// Two sizes of the same picture, one turned, so that no repeat is seen. The
// plain colour of the painted picture is its smallest copy.
export const photoCode=`
 uniform float real;
 vec3 photo2(sampler2D m,vec2 g,float size,float pick){vec3 a=texture2D(m,g/size).rgb,b=texture2D(m,mat2(.8,.6,-.6,.8)*g/(size*1.37)+.37).rgb;return mix(a,b,pick)*4.;}
 // The soil between the blades lies in their shade.
 float under(vec2 g){return mix(.66,1.,smoothstep(2.5,15.,distance(g,cameraPosition.xz)));}
 vec2 bump2(sampler2D m,vec2 g,float size,float pick){vec2 a=texture2D(m,g/size).xy*2.-1.,b=(texture2D(m,mat2(.8,.6,-.6,.8)*g/(size*1.37)+.37).xy*2.-1.)*mat2(.8,.6,-.6,.8);return mix(a,b,pick);}
 float chance(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}
 float wander(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(chance(i),chance(i+vec2(1.,0.)),f.x),mix(chance(i+vec2(0.,1.)),chance(i+1.),f.x),f.y);}
`
// Colour of the grass at a place; the blades use the same as the ground below.
export const turfCode=`
 float soft(sampler2D m,vec2 p){return texture2D(m,p).r;}
 vec3 turfTone(sampler2D stone,vec2 g,float field){
  float a=soft(stone,g*.042),b=soft(stone,g.yx*.084);
  vec3 lawn=vec3(.168,.3,.038)*clamp(a*1.75-.28,.59,1.23)*(.37+.87*b);
  float patches=soft(stone,g*.021+.3),dry=smoothstep(.72,.9,soft(stone,g.yx*.0137+.61)),band=step(.5,fract(g.y/11.));
  vec3 mown=mix(vec3(.17,.285,.042),vec3(.235,.33,.062),clamp(patches*1.9-.75,0.,1.))*(.72+.42*b)*(band>.5?1.05:.95);
  mown=mix(mown,vec3(.33,.3,.115),dry*.55);
  return mix(lawn,mown,field);
 }
`

// Where the campus is lawn: seen once from just above the ground, straight
// down. Red is grass, green marks the mown field.
function lawnMap(renderer,scene,world){
 const area={x:boundary.residential-4,z:boundary.north-6,w:104-boundary.residential,d:38-boundary.north},H=2048,W=Math.round(H*area.w/area.d/2)*2
 const target=new T.WebGLRenderTarget(W,H,{depthBuffer:true}),eye=new T.OrthographicCamera(-area.w/2,area.w/2,area.d/2,-area.d/2,0,.75),paint=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false,toneMapped:false}),black=paint(0),red=paint(0xff0000),both=paint(0xffff00)
 eye.position.set(area.x+area.w/2,.36,area.z+area.d/2);eye.rotation.x=-Math.PI/2;eye.updateMatrixWorld()
 const was=[],box=new T.InstancedMesh(new T.BoxGeometry(),black,world.blockers.length),m=new T.Matrix4(),hide=o=>{was.push([o,o.visible,null]);o.visible=false}
 world.blockers.forEach((b,i)=>box.setMatrixAt(i,m.makeScale(b.max.x-b.min.x+.12,.5,b.max.z-b.min.z+.12).setPosition((b.max.x+b.min.x)/2,.05,(b.max.z+b.min.z)/2)));box.frustumCulled=false
 const visit=o=>{
  if(o.isLight)return;if(/^(Rooms|Yards|People|On the road|Rescue mission|Campus life|Vehicles|Vehicle shadows|Lamp light)$/.test(o.name)||o.userData.moves||o.isPoints||o.isSprite||o.isLine)return hide(o)
  if(o.isMesh){const q=o.material;if(Array.isArray(q)||q.transparent||q.alphaTest>0||!q.depthWrite||q.isShaderMaterial)return hide(o);was.push([o,o.visible,q,o.receiveShadow]);o.visible=true;o.material=q===world.finish.lawn?red:q.name==='Field turf'?both:black}
  for(const c of [...o.children])visit(c)
 }
 const shown=scene.visible,back=scene.background,env=scene.environment,fog=scene.fog,old=renderer.getRenderTarget(),clear=new T.Color(),alpha=renderer.getClearAlpha(),shadows=renderer.shadowMap.enabled,tone=renderer.toneMapping;renderer.getClearColor(clear)
 for(const c of [...scene.children])visit(c)
 scene.add(box);scene.background=null;scene.fog=null;renderer.shadowMap.enabled=false;renderer.toneMapping=T.NoToneMapping;renderer.setClearColor(0,1);renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,eye)
 renderer.setRenderTarget(old);renderer.setClearColor(clear,alpha);renderer.toneMapping=tone;renderer.shadowMap.enabled=shadows;scene.background=back;scene.fog=fog;scene.environment=env;scene.visible=shown;scene.remove(box);box.geometry.dispose();box.dispose()
 for(const [o,v,q] of was){o.visible=v;if(q)o.material=q}
 for(const q of [black,red,both])q.dispose()
 return {map:target.texture,area}
}

// Blades of grass that stand round the player. Every clump keeps its place on
// the ground; the ones left behind turn up again in front.
export function meadow(renderer,scene,world,{lite=false}={}){
 const {map,area}=lawnMap(renderer,scene,world),{finish,clock}=world,group=new T.Group();group.name='Grass';group.matrixAutoUpdate=false;scene.add(group)
 let seed=5407;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const shared={lawn:{value:map},area:{value:new T.Vector4(area.x,area.z,area.w,area.d)},eye:{value:new V()},stone:{value:finish.stoneMap},time:clock,pits:finish.pits,sunView:{value:new V()},ahead:{value:new V(0,0,-1)}}
 function ring({span,count,blades,steps,wide,tall,from}){
  const g=new T.InstancedBufferGeometry(),pos=[],leaf=[],index=[]
  for(let b=0;b<blades;b++){
   const r=Math.sqrt(rand())*.5,a=rand()*6.283,base=pos.length/3,one=[r*Math.cos(a),r*Math.sin(a),rand()*6.283,.62+rand()*.6],lean=rand()
   for(let k=0;k<steps;k++)for(const s of [-1,1]){pos.push(s,k/steps,lean);leaf.push(...one)}
   pos.push(0,1,lean);leaf.push(...one)
   for(let k=0;k<steps-1;k++){const q=base+k*2;index.push(q,q+1,q+2,q+1,q+3,q+2)}
   const q=base+steps*2-2;index.push(q,q+1,q+2)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('leaf',new T.Float32BufferAttribute(leaf,4));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setIndex(index)
  const seat=new Float32Array(count*4),n=ceil(Math.sqrt(count));for(let i=0;i<count;i++){seat[i*4]=(i%n+rand())/n;seat[i*4+1]=(floor(i/n)+rand())/ceil(count/n);seat[i*4+2]=rand();seat[i*4+3]=rand()}
  // Mixed up, so that fewer of them still cover the whole square.
  for(let i=count-1;i>0;i--){const j=floor(rand()*(i+1));for(let k=0;k<4;k++){const t=seat[i*4+k];seat[i*4+k]=seat[j*4+k];seat[j*4+k]=t}}
  g.setAttribute('seat',new T.InstancedBufferAttribute(seat,4));g.instanceCount=count
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,name:'Grass blades'});mat.customProgramCacheKey=()=>'meadow'
  const own={span:{value:span},size:{value:new T.Vector4(wide,tall,from,n)}}
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,shared,own)
   s.vertexShader=`attribute vec4 leaf,seat;uniform sampler2D lawn,stone;uniform vec4 area,size,pits[20];uniform vec3 eye,ahead;uniform float span,time;varying vec3 vBlade;varying float vUp,vFar;\n${turfCode}`+s.vertexShader.replace('#include <beginnormal_vertex>',`
    vec2 base=seat.xy*span,clump=base+span*floor((eye.xz-base)/span+.5);float turn=seat.z*6.283,ct=cos(turn),st=sin(turn);
    vec2 g=clump+mat2(ct,st,-st,ct)*leaf.xy*span/size.w*2.2;float away=distance(g,eye.xz);
    // Blades behind the back or far to the side are not worked out.
    vec3 blade=vec3(0.),objectNormal=vec3(0.,1.,0.);float alive=0.;vBlade=vec3(0.);vUp=vFar=0.;
    if(dot(normalize(g-eye.xz+1e-4),normalize(ahead.xz+1e-5))>mix(-1.1,.3,smoothstep(.8,2.2,away)*step(abs(ahead.y),.55))){
    vec2 uvl=vec2((g.x-area.x)/area.z,1.-(g.y-area.y)/area.w);vec4 here=texture2D(lawn,uvl);vec2 px=vec2(.34/area.z,.34/area.w);
    float inside=.25*(texture2D(lawn,uvl+vec2(px.x,0.)).r+texture2D(lawn,uvl-vec2(px.x,0.)).r+texture2D(lawn,uvl+vec2(0.,px.y)).r+texture2D(lawn,uvl-vec2(0.,px.y)).r);
    alive=step(.55,here.r)*step(0.,uvl.x)*step(uvl.x,1.)*step(0.,uvl.y)*step(uvl.y,1.);float field=step(.5,here.g);
    for(int i=0;i<20;i++){if(pits[i].w<=0.)break;alive*=step(pits[i].z*1.06,distance(g,pits[i].xy));}
    float patches=texture2D(stone,g*.11).r,bare=texture2D(stone,g.yx*.0137+.61).r;
    float fade=(1.-smoothstep(span*.3,span*.49,away))*smoothstep(size.z*.35,size.z,away+.001);
    alive*=smoothstep(0.,.2,fade-seat.w*.8);
    // The verge along the eastern road is trodden earth.
    float lane=abs(g.x-58.-clamp((g.y+211.)/42.,-1.,0.)*4.),east=smoothstep(-254.,-248.,g.y)*(1.-smoothstep(-88.,-80.,g.y));
    alive*=1.-east*(1.-smoothstep(3.6,5.6,lane))*step(.2,seat.z);
    float t=position.y,h=size.y*leaf.w*(.55+.75*patches)*(.45+.55*inside)*mix(1.,1.14,field)*(1.-.35*smoothstep(.76,.9,bare)*field)*alive;
    float a=leaf.z+turn,ca=cos(a),sa=sin(a);vec2 dir=vec2(ca,sa),side=vec2(-sa,ca);
    float bend=h*(.25+.85*position.z)*t*t,gust=sin(time*1.7+g.x*.55+g.y*.38)+.45*sin(time*3.9+g.x*1.3-g.y*.9);
    vec2 step1=g-eye.xz;float press=(1.-smoothstep(.16,.5,away))*step(eye.y,2.6);
    vec2 off=dir*bend+vec2(.8,.6)*gust*h*t*t*.16+normalize(step1+1e-4)*press*h*t*1.1;
    float w=size.x*(1.-.25*t)*(1.+away*.07)*(1.-step(.99,t));
    blade=vec3(g.x+off.x+side.x*position.x*w,mix(-.052,.018,field)+h*t*(1.-.22*position.z*t)*(1.-.75*press),g.y+off.y+side.y*position.x*w);
    objectNormal=normalize(vec3(-dir.x*.55+side.x*position.x*.35,1.15,-dir.y*.55+side.y*position.x*.35));
    vec3 tone=turfTone(stone,g,field)*(.82+.4*seat.w);tone=mix(tone,tone*vec3(1.5,1.14,.72),step(.86,fract(seat.z*17.+leaf.w*3.)));
    vBlade=tone;vUp=t;vFar=smoothstep(3.,16.,away);}`).replace('#include <begin_vertex>','vec3 transformed=alive>.02?blade:vec3(0.,-9.,0.);')
   s.fragmentShader='varying vec3 vBlade;varying float vUp,vFar;uniform vec3 sunView;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vBlade*mix(mix(.46,1.62,vUp),mix(.9,1.16,vUp),vFar);').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
    .replace('#include <opaque_fragment>',`
     // Against the sun the blades light up from behind.
     float glow=pow(max(0.,dot(normalize(vViewPosition),-sunView)),3.);outgoingLight+=reflectedLight.directDiffuse*glow*vUp*vec3(1.1,1.,.35);
     #include <opaque_fragment>`)
  }
  const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.name='Grass blades';mesh.raycast=()=>{};group.add(mesh);return {mesh,count}
 }
 const rings=lite?[ring({span:9,count:2600,blades:6,steps:2,wide:.0042,tall:.085,from:0}),ring({span:26,count:2600,blades:5,steps:1,wide:.009,tall:.085,from:3})]
  :[ring({span:13,count:21000,blades:7,steps:3,wide:.0026,tall:.085,from:0}),ring({span:46,count:22000,blades:6,steps:1,wide:.0062,tall:.088,from:5})]
 return {group,map,area,rings,update(camera,view,inside=false){
  shared.eye.value.copy(camera);view.getWorldDirection(shared.ahead.value);shared.sunView.value.copy(world.sunFrom).transformDirection(view.matrixWorldInverse)
  group.visible=camera.y<9&&!inside;const k=min(1,max(.25,(world.range-.35)/.65));for(const r of rings)r.mesh.geometry.instanceCount=floor(r.count*k)
 }}
}
