import * as T from 'three'
import data from './rides-data.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {glassLight,breakCode} from './glazing.js'
import {mirrorCode,mirrorUniforms} from './mirror.js'
// The cars, motorcycles, three-wheelers, bicycles and buses. Their shapes come
// in one file, rides.bin, behind the menu. Until then every part is a plain
// box of the right size, so that the campus can be put together at once.
// The makers of the models are named in credits.txt.
const V=T.Vector3,{min,max,abs,hypot,sin,cos,PI}=Math
const shapes=new Map(),atlas=new T.Texture()
export const rides={ready:false,failed:false,data,atlas}
atlas.colorSpace=T.SRGBColorSpace;atlas.flipY=false;atlas.anisotropy=8;atlas.premultiplyAlpha=false
export const roleOf=n=>/^(wheel|crank)/.test(n)?'wheel':/glass|screen/.test(n)?'glass':/^lamp/.test(n)?'lamp':/^mirror/.test(n)?'small':/^bumper/.test(n)?'bumper':/^(door|hood|trunk)/.test(n)?'panel':/^(bars|tank)/.test(n)?'fitting':'hull'
// What the logical parts are made of. They are never drawn themselves.
const solid=new T.MeshLambertMaterial({name:'Ride'}),pane=new T.MeshLambertMaterial({name:'Ride glazing'});solid.userData.ride=pane.userData.ride=true
function crate(box){
 const [a,b,c,d,e,f]=box,g=new T.BufferGeometry(),p=[a,b,c,d,b,c,d,e,c,a,e,c,a,b,f,d,b,f,d,e,f,a,e,f]
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,3,6,2,3,7,6,0,4,7,0,7,3,1,2,6,1,6,5]);g.computeVertexNormals()
 g.boundingBox=new T.Box3(new V(a,b,c),new V(d,e,f));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());return g
}
export function shape(id){
 let s=shapes.get(id);if(s)return s
 const d=data[id];s={id,...d,parts:d.parts.map((p,k)=>{const geometry=crate(p.box),role=roleOf(p.name);geometry.userData={ride:id,part:k,role,name:p.name,pane:p.pane};return {...p,role,geometry}})}
 shapes.set(id,s);return s
}
// One vehicle on the campus: every part sits at the same place, in the
// vehicle's own frame, so a part only moves by itself once it is broken off.
export function park(kit,id,x,y,z,turn,paint,size=1,lean=0){
 const s=shape(id),q=new T.Quaternion().setFromEuler(new T.Euler(0,turn,lean,'YXZ'))
 for(const p of s.parts){kit.special.set(p.geometry,p.role==='glass'?pane:solid);kit.add(p.geometry,paint,x,y,z,size,size,size,q)}
 return s
}
const srgb=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
export async function fetchRides(url,{small=false}={}){
 try{
  let r;for(let i=0;i<3&&!r;i++)try{r=await fetch(url);if(!r.ok)r=null}catch{await new Promise(f=>setTimeout(f,700))}
  if(!r)throw Error('rides')
  const buf=await r.arrayBuffer(),len=new DataView(buf).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len))),at=4+len,pause=()=>new Promise(f=>setTimeout(f))
  await MeshoptDecoder.ready
  for(const [id,h] of Object.entries(head.models)){
   const s=shape(id),n=h.verts,raw=new Uint8Array(n*16),ix=new Uint8Array(h.index*4)
   MeshoptDecoder.decodeVertexBuffer(raw,n,16,new Uint8Array(buf,at+h.v[0],h.v[1]));MeshoptDecoder.decodeIndexBuffer(ix,h.index,4,new Uint8Array(buf,at+h.i[0],h.i[1]))
   const u=new Uint16Array(raw.buffer),b=new Int8Array(raw.buffer),pos=new Float32Array(n*3),nor=new Int8Array(n*4),uv=new Uint16Array(n*2),tone=new Uint8Array(n*4),surf=new Uint8Array(n*4),k=2*h.half/65535
   const pal=h.palette.map(([r,g,b,paint,rough,metal,glow])=>[r,g,b,paint,rough*17,metal*17,glow*60])
   for(let i=0;i<n;i++){
    pos[i*3]=u[i*8]*k-h.half;pos[i*3+1]=u[i*8+1]*k-h.half;pos[i*3+2]=u[i*8+2]*k-h.half;nor[i*4]=b[i*16+8];nor[i*4+1]=b[i*16+9];nor[i*4+2]=b[i*16+10];uv[i*2]=u[i*8+6];uv[i*2+1]=u[i*8+7]
    const m=u[i*8+3];if(m===65535)continue;const p=pal[m];tone[i*4]=p[0];tone[i*4+1]=p[1];tone[i*4+2]=p[2];tone[i*4+3]=p[3];surf[i*4]=p[4];surf[i*4+1]=p[5];surf[i*4+2]=p[6];surf[i*4+3]=uv[i*2]+uv[i*2+1]?255:0
   }
   const index=new T.BufferAttribute(n<65536?new Uint16Array(new Uint32Array(ix.buffer)):new Uint32Array(ix.buffer),1)
   s.attributes={position:new T.BufferAttribute(pos,3),normal:new T.BufferAttribute(nor,4,true),uv:new T.BufferAttribute(uv,2,true),tone:new T.BufferAttribute(tone,4,true),surf:new T.BufferAttribute(surf,4,true)};s.index=index
   s.parts.forEach((p,i)=>{
    p.at=h.parts[i].at;const g=p.geometry;g.dispose();g.deleteAttribute('normal');for(const a of ['position','normal','uv'])g.setAttribute(a,s.attributes[a]);g.setIndex(index);g.setDrawRange(p.at[4],p.at[5])
   })
   // Runs of parts that are drawn together while a vehicle is whole.
   const run=(f,l)=>{const list=s.parts.filter(f);return list.length?[list[0].at[l*2],list.reduce((n,p)=>n+p.at[l*2+1],0)]:[0,0]}
   s.runs=[0,1,2,3].map(l=>({all:run(p=>p.role!=='glass',l),hull:run(p=>p.role!=='glass'&&p.role!=='wheel',l),glass:run(p=>p.role==='glass',l)}))
   await pause()
  }
  const [o,l]=head.atlas;let image=await createImageBitmap(new Blob([new Uint8Array(buf,at+o,l)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',...(small?{resizeWidth:2048,resizeHeight:1024,resizeQuality:'medium'}:{})})
  atlas.image=image;atlas.generateMipmaps=true;atlas.minFilter=T.LinearMipmapLinearFilter;atlas.needsUpdate=true
  rides.ready=true;return true
 }catch(e){console.warn(e);rides.failed=true;return false}
}
const night=glassLight.night
// Painted metal under clear lacquer, chrome, rubber, plastic and cloth, all
// from the numbers kept with each corner.
function paintwork(lite){
 const m=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,name:'Ride paint'})
 m.customProgramCacheKey=()=>'ride-paint'+lite
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,mirrorUniforms,{sunFrom:glassLight.sunFrom,sunTone:glassLight.sunTone,shade:glassLight.shade})
  const vary='varying vec4 vTone,vSurf,vState;varying vec3 vAt,vOwn;varying vec2 vPart;\n'
  s.vertexShader='attribute vec4 tone,surf,state;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vTone=tone;vSurf=surf;vState=state;vOwn=position;vPart=uv;vAt=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`)
  s.fragmentShader='uniform vec3 sunFrom,sunTone,shade;\n'+vary+mirrorCode+`
   float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.)),b=a+113.;a=fract(sin(a)*43758.5453);b=fract(sin(b)*43758.5453);vec4 c=mix(a,b,f.z);vec2 d=mix(c.xz,c.yw,f.x);return mix(d.x,d.y,f.y);}
  `+s.fragmentShader.replace('#include <map_fragment>',`
    vec3 own=vTone.rgb*vTone.rgb*(vTone.rgb*.305+.695);float paint=vTone.a,rough=vSurf.x,metal=vSurf.y;
    if(vSurf.w>.5){vec4 c=texture2D(map,vPart);own*=c.rgb;paint=c.a;if(paint>.02)own*=mix(1.,1.42,paint);rough=mix(rough,.2,paint);metal*=1.-paint;}
    float dull=grain(vOwn*9.)*.6+grain(vOwn*31.)*.4,low=smoothstep(.95,.05,vOwn.y),dust=low*low*(.1+.42*dull)*(1.-.5*metal)+.05*dull;
   `).replace('#include <color_fragment>',`
    own=mix(own,own*vColor.rgb,paint);
    own=mix(own,vec3(.27,.235,.185),dust*.62);rough=mix(rough,.95,dust);
    // Burnt out: soot, and bare metal that rusts where the paint has gone.
    float burnt=vState.x;own=mix(own,mix(vec3(.014),vec3(.075,.045,.03),smoothstep(.45,.8,dull)),burnt*.94);rough=mix(rough,1.,burnt);metal*=1.-burnt;
    diffuseColor.rgb=own;
   `).replace('#include <opaque_fragment>',`
    {
     vec3 N=inverseTransformDirection(normal,viewMatrix),E=normalize(cameraPosition-vAt),R=reflect(-E,N);float c=clamp(dot(N,E),0.,1.),gloss=(1.-rough)*(1.-rough);
     vec3 around=surroundings(vAt,R),lit=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.004));
     float edge=pow(1.-c,5.),f=mix(.045,1.,edge)*mix(.25,1.,gloss)*(1.-metal)*(1.-.6*rough);
     // Lacquer lies over the paint and mirrors the sky more at a flat angle.
     vec3 steel=diffuseColor.rgb*mix(lit*.8,around*1.15,gloss);
     outgoingLight=mix(outgoingLight*(1.-f),steel,metal*.92)+around*f*(1.+paint*.9);
     float sun=max(0.,dot(R,sunFrom)),open=smoothstep(.12,.45,dot(around,vec3(.3,.5,.2)));
     float shine=exp2(mix(3.,10.5,gloss));outgoingLight+=sunTone*pow(sun,shine)*mix(.05,2.4,gloss)*open*mix(1.,.9,metal)*mix(vec3(1.),diffuseColor.rgb,metal);
     // Lamps: 1 head, 2 tail, 3 side. They only burn on what is driven.
     float kind=floor(vSurf.z*4.25+.5);
     if(kind>.5){vec3 lamp=kind<1.5?vec3(1.,.93,.78)*1.9:kind<2.5?vec3(1.,.05,.03)*(.55+1.5*vState.w):vec3(1.,.42,.03)*.5;outgoingLight+=lamp*(kind<2.5&&kind>1.5?max(vState.y,vState.w):vState.y)*(vSurf.w>.5?smoothstep(.1,.5,max(diffuseColor.r,diffuseColor.g)):1.);}
    }
    #include <opaque_fragment>`)
 }
 return m
}
// Tinted safety glass that one can look through. Holes and cracks come from
// shards.js in the same numbers as for the windows of the halls.
function windowpane(){
 const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,name:'Ride window'})
 m.customProgramCacheKey=()=>'ride-window'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,mirrorUniforms,{sunFrom:glassLight.sunFrom,sunTone:glassLight.sunTone,shade:glassLight.shade})
  const vary='varying vec3 vAt,vFace,vUp,vAcross;varying vec2 vPane;varying float vSeed;flat varying vec4 brokeA,brokeB,brokeC;flat varying vec2 vWide;\n'
  s.vertexShader='attribute vec4 breakA,breakB,breakC;attribute vec2 wide;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   mat4 whole=modelMatrix*instanceMatrix;vAt=(whole*vec4(position,1.)).xyz;vFace=mat3(whole)*normal;vPane=uv;vWide=wide;brokeA=breakA;brokeB=breakB;brokeC=breakC;vSeed=fract(sin(dot(instanceMatrix[3].xz,vec2(12.3,71.7)))*517.);`)
  s.fragmentShader='uniform vec3 sunFrom,sunTone,shade;\n'+vary+mirrorCode+breakCode+s.fragmentShader.replace('#include <color_fragment>',`
   vec3 E=normalize(cameraPosition-vAt),N=normalize(vFace);if(dot(N,E)<0.)N=-N;
   vec3 broken=vec3(0.);vec2 lean=vec2(0.),p=vPane*vWide;float aa=max(.0008,.6*(fwidth(p.x)+fwidth(p.y)));
   if(brokeC.w>.5)discard;
   if(brokeC.z>.5){
    bool split=brokeC.x>.5;float hits=brokeC.z;
    for(int k=0;k<8;k++){float e=k<4?brokeA[k]:brokeB[k-4];if(e<.5)continue;fracture(p-unpackHole(e)*vWide,fract(e*.0137),split&&mod(e,2.)>.5?9.:.05+.05*hits,aa,broken,lean);}
    if(split){vec2 g=p*62.,c=floor(g),f=fract(g);float near=9.,next=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y)),j=c+o;float d=length(o+vec2(hash2(j),hash2(j+71.))*.8+.1-f);if(d<near){next=near;near=d;}else next=min(next,d);}broken.x=max(broken.x,mix(.4,(1.-smoothstep(.03,.16,next-near))*.85,min(1.,.006/aa)));}
   }
   N=normalize(N+vec3(lean.x,lean.y*.5,lean.y));
   float c=clamp(dot(N,E),0.,1.),f=.07+.93*pow(1.-c,5.);vec3 R=reflect(-E,N),around=surroundings(vAt,R);
   float sun=max(0.,dot(R,sunFrom)),open=smoothstep(.16,.5,dot(around,vec3(.3,.5,.2)));
   vec3 glare=sunTone*(5.*pow(sun,1800.)+.35*pow(sun,120.))*open,white=(.5*shade+.5*around)*vec3(.92,1.,.97);
   float tint=.42,crush=max(broken.x*.9,broken.y*.85),through=(1.-tint)*(1.-f);
   vec3 shown=vec3(.012,.018,.018)*shade+around*f+glare;shown=mix(shown,white*.9,crush);through*=1.-crush;
   through=mix(through,1.,broken.z*.7);shown*=1.-broken.z*.7;
   float a=clamp(1.-through+dot(glare,vec3(.3)),0.,1.);diffuseColor=vec4(shown/max(a,.02),a);`)
 }
 return m
}
// A set of instanced drawings that is filled anew whenever it is needed.
function pen(group,body,glass,{cast=false}={}){
 const draws=new Map()
 function take(id,key,range,pane){
  let d=draws.get(key);if(d)return d
  const s=shape(id),g=new T.BufferGeometry();for(const a in s.attributes)if(cast?a==='position':pane?a!=='tone'&&a!=='surf':true)g.setAttribute(a,s.attributes[a]);g.setIndex(s.index);g.setDrawRange(...range);g.boundingSphere=new T.Sphere(new V(),1e6)
  draws.set(key,d={g,n:0,size:0,glass:pane,extra:[]});return d
 }
 function grow(d){
  const size=max(8,d.size*2),old=d.mesh,mesh=new T.InstancedMesh(d.g,d.glass?glass:body,size);mesh.frustumCulled=false;mesh.receiveShadow=!d.glass&&!cast;mesh.castShadow=cast;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.matrixAutoUpdate=false
  if(!cast){mesh.setColorAt(0,new T.Color(0xffffff));mesh.instanceColor.setUsage(T.DynamicDrawUsage)}
  if(old){mesh.instanceMatrix.array.set(old.instanceMatrix.array);if(!cast)mesh.instanceColor.array.set(old.instanceColor.array);group.remove(old);old.dispose()}
  const names=cast?[]:d.glass?['breakA','breakB','breakC','wide']:['state'],was=d.extra;d.g.dispose()
  d.extra=names.map((name,i)=>{const w=name==='wide'?2:4,a=new T.InstancedBufferAttribute(new Float32Array(size*w),w);a.setUsage(T.DynamicDrawUsage);if(was[i])a.array.set(was[i].array);d.g.setAttribute(name,a);return a})
  if(d.glass)mesh.renderOrder=2;d.mesh=mesh;d.size=size;group.add(mesh);return d
 }
 return {draws,take,
  clear(){for(const d of draws.values())d.n=0},
  put(d,matrix,color,state){if(d.n>=d.size)grow(d);const i=d.n++;matrix.toArray(d.mesh.instanceMatrix.array,i*16);if(!cast){if(color)d.mesh.instanceColor.array.set(color,i*3);if(!d.glass)d.extra[0].array.set(state,i*4);else{for(const a of d.extra)a.array.fill(0,i*a.itemSize,(i+1)*a.itemSize);d.extra[3].array[i*2]=d.extra[3].array[i*2+1]=1}}return i},
  shard(d,i,mesh,at,wide){mesh.userData.panes.forEach((a,k)=>d.extra[k].array.set(a.array.subarray(at*4,at*4+4),i*4));d.extra[3].array[i*2]=wide[0];d.extra[3].array[i*2+1]=wide[1]},
  commit(){for(const d of draws.values()){if(!d.mesh)continue;d.mesh.count=d.n;d.mesh.visible=d.n>0;if(!d.n)continue;d.mesh.instanceMatrix.needsUpdate=true;if(!cast)d.mesh.instanceColor.needsUpdate=true;for(const a of d.extra)a.needsUpdate=true}}
 }
}
// Draws every vehicle near the player, each at the level of detail its
// distance asks for. A whole one is a single instance; a damaged one is drawn
// part by part from where its parts have gone.
export function garage(scene,world,{lite=false}={}){
 const group=new T.Group(),casts=new T.Group(),statics=new T.Group();group.name='Vehicles';group.matrixAutoUpdate=false;statics.visible=false;statics.name='Vehicle shadows';scene.add(group,statics)
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,blending:T.NoBlending}),plain=new T.MeshBasicMaterial({side:T.DoubleSide})
 const main=pen(group,paintwork(lite),windowpane()),moving=pen(casts,depth,null,{cast:true}),still=pen(statics,plain,null,{cast:true})
 const movers=[],m=new T.Matrix4(),n=new T.Matrix4(),c=new T.Color(),sphere=new T.Sphere(),view=new T.Frustum()
 const logical=world.tiles.map(t=>t[0]).filter(o=>o.material.userData.ride),parked=world.groups.filter(g=>g.parts[0]?.mesh.geometry.userData.ride)
 // Windows that are struck keep their holes here; nothing is cloned.
 const prepare=mesh=>{if(mesh.material===pane)mesh.userData.panes=[0,1,2].map(()=>new T.InstancedBufferAttribute(new Float32Array(mesh.count*4),4))}
 for(const o of logical)prepare(o)
 for(const g of parked){g.ride=g.parts[0].mesh.geometry.userData.ride;g.size=new V().setFromMatrixScale(n.fromArray(g.parts[0].mesh.instanceMatrix.array,g.parts[0].i*16)).x;g.reach=hypot(...data[g.ride].size)/2*g.size;g.parts.sort((a,b)=>a.mesh.geometry.userData.part-b.mesh.geometry.userData.part)}
 const under=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:(()=>{const e=document.createElement('canvas');e.width=e.height=64;const x=e.getContext('2d');x.filter='blur(7px)';x.fillStyle='rgba(9,11,15,.72)';x.fillRect(13,13,38,38);return new T.CanvasTexture(e)})()}),24);under.frustumCulled=false;under.count=0;under.instanceMatrix.setUsage(T.DynamicDrawUsage);under.name='Vehicle shade';group.add(under)
 const state=new Float32Array(4),level=f=>f<(lite?6:13)?0:f<(lite?20:34)?1:f<(lite?60:95)?2:3
 const empty=e=>abs(e[0])+abs(e[1])+abs(e[2])<1e-6,tint=(o,i)=>o.instanceColor.array.subarray(i*3,i*3+3)
 function show(id,s,parts,mode,far,box,cracked){
  const l=level(far),key=id+l,at=(p,k=parts[p])=>{k.mesh.getMatrixAt(k.i,m);if(empty(m.elements))return null;if(box)m.premultiply(box);return k}
  const one=(k,pane)=>main.take(id,key+s.parts[k].name,[s.parts[k].at[l*2],s.parts[k].at[l*2+1]],pane)
  if(mode!=='parts'){
   const k=at(0);main.put(main.take(id,key+(mode==='wheels'?'h':''),mode==='wheels'?s.runs[l].hull:s.runs[l].all),m,tint(k.mesh,k.i),state)
   if(mode==='wheels')for(let p=0;p<parts.length;p++)if(s.parts[p].role==='wheel'){const k=at(p);if(k)main.put(one(p),m,tint(k.mesh,k.i),state)}
   if(!cracked){if(s.runs[l].glass[1]){at(0);main.put(main.take(id,key+'g',s.runs[l].glass,true),m)}return}
  }else for(let p=0;p<parts.length;p++){if(s.parts[p].role==='glass')continue;const k=at(p);if(k)main.put(one(p),m,tint(k.mesh,k.i),state)}
  for(let p=0;p<parts.length;p++){
   if(s.parts[p].role!=='glass')continue;const k=at(p);if(!k)continue
   const d=one(p,true);main.shard(d,main.put(d,m),k.mesh,k.i,s.parts[p].pane.s)
  }
 }
 // The plain shape for the sun's shadow.
 function shadow(to,id,s,parts,mode,box){
  if(mode!=='parts'){const k=parts[0];k.mesh.getMatrixAt(k.i,m);if(box)m.premultiply(box);to.put(to.take(id,id,s.runs[2].all),m);return}
  for(let p=0;p<parts.length;p++){const q=s.parts[p];if(q.role==='glass')continue;const k=parts[p];k.mesh.getMatrixAt(k.i,m);if(empty(m.elements))continue;if(box)m.premultiply(box);to.put(to.take(id,id+q.name,[q.at[4],q.at[5]]),m)}
 }
 const modeOf=g=>g.touched||g.wrecked?'parts':'whole',spot=new V()
 return {group,casts,logical,parked,movers,
  // The shadows of what is parked are drawn with the campus, when that is.
  shadows(renderer,sun){
   const map=renderer.shadowMap,base=map.render.bind(map)
   map.render=(lights,stage,camera)=>{
    const on=rides.ready&&map.enabled&&(map.needsUpdate||map.autoUpdate)&&lights.includes(sun)
    if(on){still.clear();for(const g of parked)if(hypot(g.at.x-sun.target.position.x,g.at.z-sun.target.position.z)<84)shadow(still,g.ride,shape(g.ride),g.parts,modeOf(g));still.commit();statics.visible=true}
    base(lights,stage,camera);statics.visible=false
   }
  },
  // A vehicle that is driven: the parts hang on a group of their own, which
  // is what bullets and bombs meet.
  mover(id,name,paint=0xffffff,size=1){
   const s=shape(id),o=new T.Group();o.name=name;c.set(paint)
   const parts=s.parts.map(p=>{const mesh=new T.InstancedMesh(p.geometry,p.role==='glass'?pane:solid,1);mesh.setMatrixAt(0,n.makeScale(size,size,size));mesh.setColorAt(0,c);mesh.visible=false;mesh.frustumCulled=false;prepare(mesh);o.add(mesh);return {mesh,i:0}})
   const e={id,s,name,paint,group:o,parts,size,spin:0,steer:0,lamp:1,brake:0,soot:0,cracked:false,broken:false,reach:hypot(...s.size)/2*size};o.userData.mover=e;scene.add(o);movers.push(e)
   return e
  },
  // The burnt shell of one that was hit by a bomb, standing where it was.
  husk(e){
   const w=this.mover(e.id,e.name+' wreck',e.paint,e.size);w.group.position.copy(e.group.position);w.group.quaternion.copy(e.group.quaternion);w.soot=1;w.broken=true;w.lamp=0
   for(const [k,p] of w.parts.entries()){const r=e.s.parts[k].role;if(r==='glass'||r==='lamp'||r==='small'||r==='bumper'&&Math.random()<.6||r==='panel'&&Math.random()<.5)p.mesh.setMatrixAt(0,n.makeScale(0,0,0))}
   return w
  },
  drop(e){const k=movers.indexOf(e);if(k>=0)movers.splice(k,1);scene.remove(e.group)},
  update(camera,dt,eye){
   if(!rides.ready){if(rides.failed&&!logical[0]?.parent)for(const o of logical)scene.add(o);return}
   main.clear();moving.clear();under.count=0
   if(eye){eye.updateMatrixWorld();view.setFromProjectionMatrix(n.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))}
   const dark=night.value,seen=(x,z,r,y=1)=>{if(!eye)return true;sphere.center.set(x,y,z);sphere.radius=r;return view.intersectsSphere(sphere)}
   for(const g of parked){
    const far=hypot(g.at.x-camera.x,g.at.z-camera.z)-g.reach*.5;if(far>(lite?120:260)*world.range)continue
    if(!g.wrecked&&!g.touched&&!seen(g.at.x,g.at.z,g.reach+.5))continue
    state[0]=g.wrecked?1:0;state[1]=state[2]=state[3]=0;show(g.ride,shape(g.ride),g.parts,modeOf(g),max(0,far),null,g.touched)
   }
   for(const e of movers){
    const o=e.group;if(!o.visible||!o.parent)continue
    const far=hypot(o.position.x-camera.x,o.position.z-camera.z)-e.reach*.5;if(far>(lite?110:230))continue
    // Wheels turn about their own axles, the front ones also to the side.
    for(let k=0;k<e.parts.length;k++){
     const q=e.s.parts[k];if(q.role!=='wheel'||e.broken)continue;const b=q.box,y=(b[1]+b[4])/2,z=(b[2]+b[5])/2,x=(b[0]+b[3])/2
     m.makeTranslation(x,y,z);if(/^wheelF/.test(q.name))m.multiply(n.makeRotationY(e.steer));m.multiply(n.makeRotationX(q.name==='crank'?e.crank||0:e.spin/((b[4]-b[1])/2*e.size))).multiply(n.makeTranslation(-x,-y,-z));if(e.size!==1)m.premultiply(n.makeScale(e.size,e.size,e.size));e.parts[k].mesh.setMatrixAt(0,m)
    }
    // The bar of a motorcycle turns with its front wheel.
    const bars=far<26&&/commuter|tourer/.test(e.id)&&e.parts.findIndex((p,k)=>e.s.parts[k].name==='bars');if(bars>0){const b=e.s.parts[bars].box,z=(b[2]+b[5])/2+.04;m.makeTranslation(0,0,z).multiply(n.makeRotationY(e.steer)).multiply(n.makeTranslation(0,0,-z));e.parts[bars].mesh.setMatrixAt(0,m)}
    o.updateWorldMatrix(true,false);const mode=e.broken||bars>0&&abs(e.steer)>.015?'parts':'wheels'
    if(far<40&&!lite)shadow(moving,e.id,e.s,e.parts,e.broken?'parts':'whole',o.matrixWorld)
    if(under.count<24&&far<90){const [w,,l]=e.s.size;under.setMatrixAt(under.count++,m.copy(o.matrixWorld).multiply(n.makeScale(w*1.55*e.size,1,l*1.32*e.size).setPosition(0,.045,0)))}
    if(!seen(o.position.x,o.position.z,e.reach+.5,o.position.y+1))continue
    state[0]=e.soot;state[1]=e.lamp*dark;state[2]=0;state[3]=e.brake;show(e.id,e.s,e.parts,mode,max(0,far),o.matrixWorld,e.cracked)
   }
   main.commit();moving.commit();if(under.count)under.instanceMatrix.needsUpdate=true
  },
  state:()=>({draws:[...main.draws.values()].filter(d=>d.n).length,triangles:[...main.draws.values()].reduce((s,d)=>s+d.n*d.g.drawRange.count/3,0)})}
}
