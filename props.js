import * as T from 'three'
import data from './rooms-data.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {mirrorCode,mirrorUniforms} from './mirror.js'
import {glassLight} from './glazing.js'
import {lightCode,lightUniforms} from './roomlight.js'
// Furniture, computers and machines of the rooms. Their shapes come in one
// file, rooms.bin, behind the menu, like the vehicles. The makers of the
// models are named in credits.txt.
const V=T.Vector3,{max,min,hypot}=Math
const shapes=new Map(),atlas=new T.Texture()
export const props={ready:false,failed:false,data,atlas}
atlas.colorSpace=T.SRGBColorSpace;atlas.flipY=false;atlas.anisotropy=8
export function shape(id){
 let s=shapes.get(id);if(s)return s
 const d=data[id];if(!d)throw Error('no prop '+id)
 const box=d.box,mass=d.parts.reduce((n,p)=>n+p.mass,0)
 shapes.set(id,s={id,box,hold:d.hold,mass,parts:d.parts,reach:hypot(max(-box[0],box[3]),max(-box[1],box[4]),max(-box[2],box[5]))});return s
}
export async function fetchProps(url,{small=false}={}){
 try{
  let r;for(let i=0;i<3&&!r;i++)try{r=await fetch(url);if(!r.ok)r=null}catch{await new Promise(f=>setTimeout(f,700))}
  if(!r)throw Error('rooms')
  const buf=await r.arrayBuffer(),len=new DataView(buf).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len))),at=4+len
  await MeshoptDecoder.ready;let n0=0
  for(const [id,h] of Object.entries(head.models)){
   const s=shape(id),n=h.verts,raw=new Uint8Array(n*16),ix=new Uint8Array(h.index*4)
   MeshoptDecoder.decodeVertexBuffer(raw,n,16,new Uint8Array(buf,at+h.v[0],h.v[1]));MeshoptDecoder.decodeIndexBuffer(ix,h.index,4,new Uint8Array(buf,at+h.i[0],h.i[1]))
   const u=new Uint16Array(raw.buffer),b=new Int8Array(raw.buffer),pos=new Float32Array(n*3),nor=new Int8Array(n*4),uv=new Uint16Array(n*2),tone=new Uint8Array(n*4),surf=new Uint8Array(n*4),k=2*h.half/65535
   for(let i=0;i<n;i++){
    pos[i*3]=u[i*8]*k-h.half;pos[i*3+1]=u[i*8+1]*k-h.half;pos[i*3+2]=u[i*8+2]*k-h.half;nor[i*4]=b[i*16+8];nor[i*4+1]=b[i*16+9];nor[i*4+2]=b[i*16+10];uv[i*2]=u[i*8+6];uv[i*2+1]=u[i*8+7]
    const p=h.palette[u[i*8+3]];tone[i*4]=p[0];tone[i*4+1]=p[1];tone[i*4+2]=p[2];tone[i*4+3]=p[3]*255;surf[i*4]=p[4]*17;surf[i*4+1]=p[5]*17;surf[i*4+2]=p[6]*60;surf[i*4+3]=b[i*16+11]?255:0
   }
   s.attributes={position:new T.BufferAttribute(pos,3),normal:new T.BufferAttribute(nor,4,true),uv:new T.BufferAttribute(uv,2,true),tone:new T.BufferAttribute(tone,4,true),surf:new T.BufferAttribute(surf,4,true)}
   s.index=new T.BufferAttribute(n<65536?new Uint16Array(new Uint32Array(ix.buffer)):new Uint32Array(ix.buffer),1)
   h.parts.forEach((p,i)=>s.parts[i].at=p.at);s.runs=[0,1,2,3].map(l=>[h.parts[0].at[l*2],h.parts.reduce((c,p)=>c+p.at[l*2+1],0)])
   if(++n0%8===0)await new Promise(f=>setTimeout(f))
  }
  const [o,l]=head.atlas;atlas.image=await createImageBitmap(new Blob([new Uint8Array(buf,at+o,l)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',...(small?{resizeWidth:2048,resizeHeight:1280,resizeQuality:'medium'}:{})})
  atlas.generateMipmaps=true;atlas.minFilter=T.LinearMipmapLinearFilter;atlas.needsUpdate=true
  props.ready=true;return true
 }catch(e){console.warn(e);props.failed=true;return false}
}
export const grainCode='float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.)),b=a+113.;a=fract(sin(a)*43758.5453);b=fract(sin(b)*43758.5453);vec4 c=mix(a,b,f.z);vec2 d=mix(c.xz,c.yw,f.x);return mix(d.x,d.y,f.y);}\n'
// state: power of its light or screen, which picture it shows, soot, seed.
// holeA to holeC: where bullets went in, with the size; below zero in glass.
// cutA, cutB: planes along which a broken piece ends.
const extra=[['state',4],['holeA',4],['holeB',4],['holeC',4],['cutA',4],['cutB',4]]
const wounds=`
   float split2(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}
   // A bullet hole: dark inside, a torn bright rim; in glass a star of cracks.
   void pierce(vec4 h,inout vec3 own,inout float rough,inout float metal,inout float dead,float live){
    if(h.w==0.)return;float r=abs(h.w);vec3 d=vOwn-h.xyz;float l=length(d);
    if(h.w<0.){
     float a=atan(d.y,d.x),reach=r*(14.+9.*split2(vec2(floor(a*2.3),r)));
     if(l<reach){float n=floor(a*1.9+grain(vec3(l*9.,a,1.))*.9),e=abs(fract(a*1.9+grain(vec3(l*9.,a,1.))*.9)-.5)*l,w=.0011+.0006*split2(vec2(n,3.)),ray=1.-smoothstep(w*.5,w*1.6,e);
      float ring=1.-smoothstep(.0006,.0022,abs(fract(l/r*.42+.25*split2(vec2(n,1.)))-.5)*r*2.4);float c=max(ray,ring*step(split2(vec2(n,floor(l/r*.42))),.55))*(1.-l/reach);
      own=mix(own,vec3(.82,.88,.9),c*.85);dead=max(dead,(1.-smoothstep(r*1.6,r*5.,l))*.96);}
     if(l<r*.8){own=vec3(.01);rough=1.;metal=0.;}
     return;
    }
    float e=r*(1.+.5*(grain(vOwn*230.)-.5));
    if(l<e*2.6){float rim=smoothstep(e*2.6,e*1.15,l);own=mix(own,mix(own*1.5+.06,vec3(.62,.63,.64),metal),rim*.75);if(l<e){own=vec3(.012);rough=1.;metal=0.;}}
   }
   void outside(vec4 c,inout float torn){if(dot(c.xyz,c.xyz)<.01)return;float d=dot(c.xyz,vOwn)-c.w+(grain(vOwn*vec3(38.,38.,38.))-.5)*.05+(grain(vOwn*130.)-.5)*.014;if(d<0.)discard;torn=max(torn,1.-smoothstep(.002,.016,d));}
`
// The colour of the spot, before light.
const ownTone=`
    float torn=0.;outside(cA,torn);outside(cB,torn);
    vec3 own=vTone.rgb*vTone.rgb*(vTone.rgb*.305+.695);float rough=vSurf.x,metal=vSurf.y,kind=floor(vSurf.z*4.25+.5),live=vState.x;vec2 at=vPart;
    // Each screen shows one of four pictures.
    if(kind>.5&&kind<1.5&&vState.y>.5)at+=vec2(mod(vState.y,2.)*.125,floor(vState.y*.5)*.1125);
    if(vSurf.w>.5)own*=texture2D(map,at).rgb;
    own=mix(own,own*vColor.rgb*vColor.rgb,vTone.a);
`
function finish(lite){
 const m=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,name:'Room prop'})
 m.customProgramCacheKey=()=>'room-prop'+lite
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,mirrorUniforms,lightUniforms,{shade:glassLight.shade})
  const vary='varying vec4 vTone,vSurf;varying vec3 vAt,vOwn,vFace;varying vec2 vPart;flat varying vec4 vState,hA,hB,hC,cA,cB;\n'
  s.vertexShader='attribute vec4 tone,surf,state,holeA,holeB,holeC,cutA,cutB;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   mat4 whole=modelMatrix*instanceMatrix;vTone=tone;vSurf=surf;vState=state;vOwn=position;vPart=uv;vAt=(whole*vec4(position,1.)).xyz;vFace=mat3(whole)*normal;hA=holeA;hB=holeB;hC=holeC;cA=cutA;cB=cutB;`)
  s.fragmentShader='uniform vec3 shade;\n'+vary+mirrorCode+grainCode+lightCode+`
${wounds}
  `+s.fragmentShader.replace('#include <map_fragment>',`
${ownTone}
   `).replace('#include <color_fragment>',`
    vec3 N=normalize(vFace),E=normalize(cameraPosition-vAt);if(!gl_FrontFacing)N=-N;
    float dull=grain(vOwn*11.)*.6+grain(vOwn*41.)*.4,dead=0.,lamp=kind>.5?1.:0.;
    own*=.9+.2*dull;rough=clamp(rough+.16*(dull-.5),.03,1.);
    if(kind<1.5||kind>2.5){pierce(hA,own,rough,metal,dead,live);pierce(hB,own,rough,metal,dead,live);pierce(hC,own,rough,metal,dead,live);}
    // Where it broke the raw material shows.
    if(torn>0.||!gl_FrontFacing&&dot(cA.xyz,cA.xyz)>.01)own=mix(own,mix(own*1.5+vec3(.16,.11,.065),vec3(.5),metal),.35+.5*torn);
    own=mix(own,vec3(.016),vState.z*smoothstep(.2,.62,dull+vState.z*.35));
    vec3 lit=roomLight(vAt,N);
    float gloss=(1.-rough)*(1.-rough);
    vec3 shown;
    if(kind>.5&&kind<1.5){
     // A screen: what it shows while it runs, black glass when it does not.
     vec3 picture=own;float lines=.94+.06*sin(vOwn.y*2400.);
     float tear=live>0.&&live<.98?step(.55,grain(vec3(floor(vOwn.y*70.),live*91.,2.))):0.;picture=mix(picture,picture.brg*1.5+.1,tear);
     shown=mix(vec3(.012,.014,.017)*lit*3.+own*lit*.02,picture*1.25*lines,clamp(live,0.,1.)*(1.-dead));
     if(hA.w<0.){vec3 c=vec3(0.);float r0=0.,m0=0.,d0=0.;pierce(hA,c,r0,m0,d0,live);pierce(hB,c,r0,m0,d0,live);pierce(hC,c,r0,m0,d0,live);shown+=c*.5*(lit+.25*live);}
    }else if(kind>1.5&&kind<2.5){
     // A tube: white while it burns, a dull glow at its end once it is broken.
     shown=live>=0.?mix(vec3(.5,.52,.5)*lit,vec3(1.,.97,.88)*1.5,clamp(live,0.,1.)):mix(vec3(.02),vec3(1.5,.5,.1),-live*smoothstep(.16,.0,abs(abs(vOwn.x)-.55)));
    }else{
     shown=own*lit*(1.-.55*metal);if(vState.y<-.5)shown+=own*max(0.,live)*(N.y<.3?1.15:.1);
     if(kind>2.5)shown=mix(own*lit,own*1.3,max(0.,live));
    }
    ${lite?'':`{
     vec3 R=reflect(-E,N);float c=clamp(dot(N,E),0.,1.),edge=pow(1.-c,5.),f=mix(mix(.04,.3,edge)*mix(.15,1.,gloss),1.,metal*.9)*(1.-vState.z);
     // Dull things mirror next to nothing.
     if(f>.011){vec3 around=surroundings(vAt,R);around=mix(vec3(dot(lit,vec3(.33))*.6),around,gloss);
     shown+=(around*f+lampGlare(vAt,R,gloss)*f)*mix(vec3(1.),own*1.15+.05,metal);}
    }`}
    diffuseColor.rgb=shown;
   `)
 }
 return m
}
// The same things out of doors, where the sun, the sky and the shadows of the
// campus fall on them.
function openAir(lite){
 const m=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,name:'Yard prop'})
 m.customProgramCacheKey=()=>'yard-prop'+lite
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,mirrorUniforms)
  const vary='varying vec4 vTone,vSurf;varying vec3 vAt,vOwn,vFace;varying vec2 vPart;flat varying vec4 vState,hA,hB,hC,cA,cB;\n'
  s.vertexShader='attribute vec4 tone,surf,state,holeA,holeB,holeC,cutA,cutB;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   mat4 whole=modelMatrix*instanceMatrix;vTone=tone;vSurf=surf;vState=state;vOwn=position;vPart=uv;vAt=(whole*vec4(position,1.)).xyz;vFace=mat3(whole)*normal;hA=holeA;hB=holeB;hC=holeC;cA=cutA;cB=cutB;`)
  s.fragmentShader=vary+mirrorCode+grainCode+`vec3 glowing;float smoothness,metalness;
  ${wounds}
  `+s.fragmentShader.replace('#include <map_fragment>',`${ownTone.replace('vTone.a);','1.);')}`).replace('#include <color_fragment>',`
    float dull=grain(vOwn*11.)*.6+grain(vOwn*41.)*.4,dead=0.,lamp=kind>.5?1.:0.;
    own*=.9+.2*dull;rough=clamp(rough+.16*(dull-.5),.03,1.);
    if(kind<1.5||kind>2.5){pierce(hA,own,rough,metal,dead,live);pierce(hB,own,rough,metal,dead,live);pierce(hC,own,rough,metal,dead,live);}
    if(torn>0.||!gl_FrontFacing&&dot(cA.xyz,cA.xyz)>.01)own=mix(own,mix(own*1.5+vec3(.16,.11,.065),vec3(.5),metal),.35+.5*torn);
    own=mix(own,vec3(.016),vState.z*smoothstep(.2,.62,dull+vState.z*.35));
    // Dust gathers on what stands outside.
    own=mix(own,vec3(.42,.35,.26),.1*smoothstep(.2,.9,normalize(vFace).y)+.12*(1.-smoothstep(.0,.25,vOwn.y))*dull);
    glowing=kind>.5&&kind<1.5?own*1.1*clamp(live,0.,1.)*(1.-dead):vec3(0.);smoothness=(1.-rough)*(1.-rough);metalness=metal;
    diffuseColor.rgb=(kind>.5&&kind<1.5?vec3(.02):own)*(1.-.55*metal);
   `).replace('#include <opaque_fragment>',`
    outgoingLight+=glowing;
    ${lite?'':`{vec3 N=normalize(vFace),E=normalize(cameraPosition-vAt);if(dot(N,E)<0.)N=-N;
     vec3 R=reflect(-E,N);float c=clamp(dot(N,E),0.,1.),edge=pow(1.-c,5.),f=mix(mix(.04,.3,edge)*mix(.15,1.,smoothness),1.,metalness*.9)*(1.-vState.z);
     if(f>.011){vec3 lit=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,around=mix(vec3(dot(lit,vec3(.5))),surroundings(vAt,R),smoothness);
     outgoingLight+=around*f*mix(vec3(1.),diffuseColor.rgb*2.4+.05,metalness);}}`}
    #include <opaque_fragment>`)
 }
 return m
}
// Instanced drawings that are filled anew in every frame.
export function pens(group,lite,kind='room'){
 const mat=kind==='yard'?openAir(lite):kind==='shadow'?new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,blending:T.NoBlending}):finish(lite),draws=new Map()
 function grow(d){
  const size=max(8,d.size*2),old=d.mesh,mesh=new T.InstancedMesh(d.g,mat,size);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.name='Room things';mesh.receiveShadow=kind==='yard';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.setColorAt(0,new T.Color(1,1,1));mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  const was=d.extra;d.g.dispose()
  if(old){mesh.instanceMatrix.array.set(old.instanceMatrix.array);mesh.instanceColor.array.set(old.instanceColor.array);group.remove(old);old.dispose()}
  d.extra=extra.map(([name,w],i)=>{const a=new T.InstancedBufferAttribute(new Float32Array(size*w),w);a.setUsage(T.DynamicDrawUsage);if(was)a.array.set(was[i].array);d.g.setAttribute(name,a);return a})
  d.mesh=mesh;d.size=size;group.add(mesh)
 }
 return {mat,draws,
  clear(){for(const d of draws.values())d.n=d.marked=0},
  // part below zero: the whole thing in one piece.
  // `far`: what is near is painted first, so that little is painted twice.
  put(s,l,part,matrix,tint,state,holes,cuts,far=0){
   const key=s.id+l+'/'+part;let d=draws.get(key)
   if(!d){const g=new T.BufferGeometry();for(const a in s.attributes)g.setAttribute(a,s.attributes[a]);g.setIndex(s.index);const r=part<0?s.runs[l]:[s.parts[part].at[l*2],s.parts[part].at[l*2+1]];g.setDrawRange(r[0],r[1]);g.boundingSphere=new T.Sphere(new V(),1e6);draws.set(key,d={g,n:0,size:0,tris:r[1]/3})}
   if(d.n>=d.size)grow(d)
   const i=d.n++;if(!i||far<d.far)d.far=far;matrix.toArray(d.mesh.instanceMatrix.array,i*16);d.mesh.instanceColor.array.set(tint,i*3);d.extra[0].array.set(state,i*4)
   // Most things are whole; their empty numbers need not be sent again.
   const odd=holes||cuts;if(odd||d.dirty>i){d.marked=1;for(let k=0;k<5;k++)d.extra[k+1].array.fill(0,i*4,i*4+4);if(holes)for(let k=0;k<holes.length;k++)d.extra[1+k].array.set(holes[k],i*4);if(cuts)for(let k=0;k<cuts.length;k++)d.extra[4+k].array.set(cuts[k],i*4);if(odd)d.dirty=max(d.dirty||0,i+1)}
  },
  commit(){for(const d of draws.values()){if(!d.mesh)continue;d.mesh.count=d.n;d.mesh.visible=d.n>0;if(!d.n)continue;d.mesh.renderOrder=-1+min(30,Math.round(d.far*2))/100;d.mesh.instanceMatrix.needsUpdate=d.mesh.instanceColor.needsUpdate=d.extra[0].needsUpdate=true;if(d.marked)for(let k=1;k<6;k++)d.extra[k].needsUpdate=true}},
  state:()=>({draws:[...draws.values()].filter(d=>d.n).length,triangles:[...draws.values()].reduce((s,d)=>s+d.n*d.tris,0)})
 }
}
