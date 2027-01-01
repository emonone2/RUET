import {officeDrive} from './office-drive.js'
import {filmDetails} from "./film-buildings.js"
import {studio} from './layout.js'
import {boundary,hallX} from './hall-district.js'
import {archKit,archPoint} from './arch-site.js'
import {labRoad} from './lab-road.js'
import {towerRoad} from './tower-road.js'
import {mainGate} from './main-gate.js'
import {gateWalk} from './gate-walk.js'
import {roadside} from './walk-landmarks.js'
import {campusLife} from './campus-life.js'
import {carve,furnish} from './interior.js'
import {streetscape} from "./streetscape.js"
import {ambience} from './ambience.js'
import {finishes} from './finishes.js'
import {plant} from './planting.js'
import {architecture} from './architecture.js'
import {grounds} from './grounds.js'
import * as T from 'three'
import {print} from './prints.js'
const PI=Math.PI, {sin,cos,hypot,min}=Math, V=T.Vector3
let seed=173
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function pick(a){return a[Math.floor(rand()*a.length)]}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d',{willReadFrequently:true}),w,h)
 const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
// Lettering is drawn in quiet moments after the start (see `leftover`), what
// is in view first. Until then it is clear. Whoever reads the picture calls
// `draw`.
export const leftover=[]
function later(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.version=0
 let done=false
 const draw=()=>{if(done)return;done=true;paint(c.getContext('2d',{willReadFrequently:true}),w,h);tex.needsUpdate=true;return tex}
 tex.draw=draw;leftover.push(draw);return {tex,draw}
}
// Built in steps: the caller lets the page breathe at every yield.
// The surfaces go to `early` before anything is made of them.
export function* campus(scene,lite,early){
 seed=173
 const special=new Map(),tiles=[]
 const shadeSpots=[],blockers=[],solid=[], batches=new Map(),mat=new T.MeshLambertMaterial(),dummy=new T.Object3D()
 const cyl=new T.CylinderGeometry(1,1,1,12),round=new T.CylinderGeometry(1,1,1,48),leaf=new T.DodecahedronGeometry(1),stone=new T.IcosahedronGeometry(1,0)
 const up=new V(0,1,0)
 const clock={value:0},finish=finishes(special,lite,clock)
 // Parts made inside a group belong to one object: a car, a bike or a sheet.
 const groups=[];let tag=null
 function group(kind,make,turn=0,pedal=false){
  if(tag)return make()
  tag={kind,turn,pedal,parts:[],blocks:[]};groups.push(tag)
  try{return make()}finally{tag=null}
 }
 // A few hundred colours serve all the parts; each part gets its own copy.
 const tones=new Map(),tone=c=>{let t=tones.get(c);if(!t)tones.set(c,t=new T.Color(c));return t.clone()}
 function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  if(rx.isQuaternion)dummy.quaternion.copy(rx);else dummy.rotation.set(rx,ry,rz)
  dummy.updateMatrix()
  // Thin mesh and hardware disappear below pixel size long before the
  // masonry or structural columns. Keep those in separate, near-only tiles.
  if(g===finish.generic&&Math.max(w*h,w*d,h*d)<.16&&Math.min(w,h,d)<.08)g=finish.fittings
  let key=g.id+' '+Math.floor(x/48)+' '+Math.floor((z+24)/48)
  if(!batches.has(key)) batches.set(key,{g,list:[]})
  batches.get(key).list.push([dummy.matrix.clone(),tone(c),tag])
 }
 // Lamp heads and ceiling lights are the only parts in these colours.
 const lamps=[],lampColors=new Set([0xfff2b8,0xfff4d3,0xfdf6dc,0xfff5cf])
 function box(c,x,y,z,w,h,d,...rot){
  if(lampColors.has(c))lamps.push([x,y-.06,z])
  const g=finish.surface(c,w,h,d)
  add(g,finish.textured(g)?0xffffff:c,x,y,z,w,h,d,...rot)
 }
 function rod(c,a,b,r,g=cyl){
   const u=new V(...a),v=new V(...b),m=u.clone().lerp(v,.5)
   add(g,c,...m,r,u.distanceTo(v),r,new T.Quaternion().setFromUnitVectors(up,v.sub(u).normalize()))
 }
 function block(x,z,w,d,h=20,y=0){
  let bounds=new T.Box3(new V(x-w/2,y,z-d/2),new V(x+w/2,h+y,z+d/2))
  solid.push(bounds);if(y<1.8)blockers.push(bounds)
  tag?.blocks.push(bounds)
 }
 function panel(x,y,z,w,h,paint,angle=0){
   const width=Math.min(768,Math.round(1536*w/h))
   const {tex,draw}=later(width,Math.round(width*h/w),paint)
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.2}))
   m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
   m.onBeforeRender=()=>{draw.seen=true;delete m.onBeforeRender}
 }
 function label(x,y,z,w,h,str,color='#142b43',angle=0){
  panel(x,y,z,w,h,(ctx,W,H)=>{
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=H*.78+'px UI,Bangla';ctx.fillText(str,W/2,H*.51,W*.98)
  },angle)
 }
 const {road,lawn}=finish
 early?.(special);yield
 function land(material,x,y,z,w,d){
   const g=new T.PlaneGeometry(w,d);let uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/9,uv.getY(i)*d/9)
   const m=new T.Mesh(g,material);m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m)
 }
 land(lawn,0,-.05,-180,1400,1400)
 const white=0xf2f1e8,grey=0xd7d9d4,brick=0xae4931,glass=0x284757,metal=0x526475
 const vehicleWindow=(...args)=>add(finish.busWindow,0xffffff,...args)
 const kit={group,finish,vehicleWindow,clock,box,block,add,cyl,round,rod,label,panel,shadeSpots,rand,pick,leaf,stone,texture,scene,road,special,lite}
 kit.quaternion=(...q)=>new T.Quaternion(...q)
 kit.reseed=value=>{seed=value}
 grounds(kit);yield
 mainGate(kit);yield
 // The former hedge drew 500 numbers here. Everything planted later counts on it.
 for(let i=0;i<500;i++)rand()
 architecture(kit,bus)
 // The blocks replaced on Hall Road drew more numbers. Everything planted
 // later counts on the state they left.
 kit.reseed(1217694641);yield
 streetscape(kit);yield
 labRoad(kit)
 towerRoad(kit);yield
 gateWalk(kit)
 roadside(kit);yield
 plant(kit);yield
 filmDetails(kit)
 officeDrive(kit);yield
 function bus(x,z,to=kit){
  group('bus',()=>busBody(to,x,z,false))
 }
 function busBody({box,block,add,rod,label,vehicleWindow},x,z,old){
   block(x,z,9.6,2.7,3.15)
   box(old?0xd9d4bd:0xffedd1,x,1.79,z,9.6,2.7,2.7)
   box(old?0x3e8c82:0xa73229,x,.74,z,9.68,.55,2.79)
   box(old?0x487065:0xda482d,x,1.16,z,9.68,.14,2.79)
   for(let s of [-1,1]){
    box(0x26282a,x,2.37,z+s*1.354,9.31,1.12,.024)
    for(let i=0;i<9;i++)vehicleWindow(x-4+i,2.37,z+s*1.36,.91,1.01,.04)
    vehicleWindow(x+s*4.81,2.29,z,.055,1.28,2.42)
    box(0xc5b7a5,x,2.989,z+s*1.37,9.43,.061,.081)
    for(let j=-4;j<=4;j++){
     box(0x343533,x+j+.165,2.17,z+s*1.394,.024,.612,.02)
     box(0x9ea5a2,x+j+.187,2.21,z+s*1.4,.014,.59,.016)
    }
    for(let j=-2;j<=2;j++){
     box(0x512733,x+j*1.63,.864,z+s*1.421,.021,.643,.019)
     box(0xbab6aa,x+j*1.63+.68,1.051,z+s*1.424,.192,.035,.026)
    }
    for(let a of [-3.1,3.1]){
     add(cyl,0x222730,x+a,.56,z+s*1.28,.56,.37,.56,PI/2)
     add(round,0x9b9b93,x+a,.56,z+s*1.28,.326,.4,.326,PI/2)
     add(cyl,metal,x+a,.56,z+s*1.482,.261,.023,.261,PI/2)
     for(let j=0;j<8;j++){
      const angle=j*PI/4
      add(cyl,0xb8bcc0,x+a+.196*Math.cos(angle),.56+.196*Math.sin(angle),z+s*1.5,.032,.036,.032,PI/2)
     }
    }
   }
   for(let s of [-1,1]){
    for(let j=-4;j<=4;j++)box(metal,x+j,2.52,z+s*1.389,.91,.041,.035)
    box(0x433d3a,x,1.819,z+s*1.377,9.51,.076,.058)
    if(s===1&&!old)box(0xd1bba1,x,3.18,z,9.48,.15,2.54)
    box(metal,x+4.41,2.53,z+s*1.57,.137,.48,.16)
    box(metal,x+4.41,2.69,z+s*1.43,.11,.103,.36)
    box(0x253139,x+s*4.86,.572,z,.17,.22,2.74)
    for(let i of [-1,1]){
     const xx=x+s*4.96
     box(0x282830,xx,1.09,z+i*1.017,.074,.452,.497)
     box(0xffefcd,xx+s*.046,1.077,z+i*1.017,.057,.217,.409)
     box(0xe49340,xx+s*.051,1.238,z+i*1.017,.046,.067,.409)
     rod(0x20242a,[xx,1.735,z+i*.57-.45],[xx,1.926,z+i*.57+.39],.024)
     rod(0x313438,[xx,1.64,z+i*.57+.34],[xx,1.821,z+i*.57-.05],.017)
     box(0xe28332,x+s*4.901,1.215,z+i*1.05,.099,.079,.354)
     box(0xffedc5,x+s*4.87,1.01,z+i*1.04,.13,.32,.38)
     add(cyl,0xbab8af,x+3.1*i,.56,z+s*1.5,.13,.064,.13,PI/2)
    }
    for(let y of [.85,1,1.15,1.3])box(metal,x+s*4.865,y,z,.15,.086,1.36)
    box(metal,x+s*4.85,2.29,z,.068,1.26,.074)
   }
   // Split boarding door at the end of the saloon, beyond the sign.
   for(let s of [-1,1]){
    for(let i of [-.479,0,.479])box(0x3c3532,x+4+i,1.63,z+s*1.453,.043,2.41,.046)
    box(0x312c2c,x+4,.502,z+s*1.432,1.03,.093,.19)
    for(let i of [-1,1])vehicleWindow(x+4+.236*i,1.267,z+s*1.44,.364,.89,.037)
   }
   if(old){
    // The weathered campus bus is visible from both the porch and the lawn.
    add(round,0xbfb8a5,x,3.1,z,.288,9.56,1.32,0,0,PI/2)
    for(let s of [-1,1]){
     for(let j=0;j<30;j++){
      const a=x+4.47*Math.sin(j*4.04),h=.03+.27*(.5+.5*Math.cos(5*j))
      box(0x87472f,a,.66+h,z+s*1.401,.023+j%4*.031,h,.018)
      box(0x92705c,a,3.07,z+s*1.353,.046,h*.46,.011)
     }
     box(0x308b81,x,1.808,z+s*1.406,9.58,.24,.048)
     box(0x308b81,x+s*4.86,1.766,z,.07,.24,2.71)
    }
    for(let j=-4;j<=4;j++)add(round,0x81766c,x+j,3.1,z,.299,.038,1.332,0,0,PI/2)
    label(x,1.464,z-1.411,5.94,.38,'রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়','#5a362a',PI)
   }
   label(x,1.54,z+1.39,6,.42,'রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়')
 }
 bus(74,-265);bus(89,-265)
 group('bus',()=>busBody(studioBus(archKit(kit)),0,0,true))
 shadeSpots.push([...archPoint(...studio.bus),11.8,6.07])
 for(let s of [-1,1])for(let z of [-4.85,-36,-93,-140,-210,-235]){
  if(s<0&&z>-60||z===-235||z===-140)continue
  // One lamp stands behind the fence at the paved corner by the tower.
  if(s<0&&z===-93)z=-96
  let x=z===-96?-8.7:s*(z>-60?9.5:4.7);rod(metal,[x,0,z],[x,6.5,z],.082);rod(metal,[x,6,z],[x-s*1.66,6.78,z],.08)
  box(0x293745,x-1.8*s,6.74,z,.93,.14,.43)
  box(0xfff2b8,x-1.8*s,6.65,z,.78,.05,.34)
  box(0x135065,x+s*.61,4.1,z,1.16,2.73,.057)
  box(0xed5929,x+s*.61,2.82,z,1.16,.16,.067)
  label(x+s*.61,4.12,z+.04,1,.39,'RUET','white')
 }
 // Context beyond the campus walls
 for(let j=0;j<270;j++){
   let x=(j%2?-1:1)*(131+rand()*92),z=rand()*500-415
   if(j<60){x=rand()*365-170;z=60+rand()*78}
   if(z<-300&&x>0)x+=46
   if(z<boundary.turn&&x<0)x=hallX(x)
   const h=5+rand()*19,w=9+rand()*8
   // Neighbouring blocks stay outside the western boundary wall.
   // Nor do they stand on the highway, where the shuttle runs.
   if(Math.abs(z-30)<11)z=z<30?19:41
   if(x<0&&z>boundary.turn-7&&z<7)x=Math.min(x,boundary.residential-w/2-3)
   box(pick([0xffefd9,0xcfab97,0xb0cfda,0xd8d4cd]),x,h/2,z,w,h,12)
   for(let f=3;f<h;f+=3)box(0x638090,x,f,z,w+.12,1.35,12.1)
 }
 for(let side of [-1,1])for(let i=0;i<4;i++){
    const x=side*(21+22*i)
    rod(0x827974,[x,0,3],[x,9,3],.1);block(x,3,.24,.24,9)
    box(metal,x,8.48,3,.15,.12,1.52)
    if(i<3)for(let j=0;j<3;j++){
     const v=3+(j-1)*.57
     rod(0x464746,[x,8.5,v],[x+side*11,8.14,v],.021)
     rod(0x464746,[x+side*11,8.14,v],[x+side*22,8.5,v],.021)
    }
 }
 for(let [x,z,name] of [[-5,-125,'← POND'],[5,-213,'↑ LIBRARY']]){
   for(let a of [-1,1])rod(metal,[x+a,0,z],[x+a,2,z],.056)
   box(0x16688b,x,1.65,z,3.5,1.13,.15)
   label(x,1.65,z+.082,3.2,.38,name,'white')
 }
 // Soft contact under canopies and the buildings
 shadeSpots.push([0,1,20,14],[68,-52,37,32],[-33,-16,15,7],[44,-119,15,7])
 const shadow=texture(128,128,ctx=>{
  const gradient=ctx.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'#15170fa8');gradient.addColorStop(.42,'#171c165d');gradient.addColorStop(1,'#162b3900')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 })
 const ao=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),shadeSpots.length)
 shadeSpots.forEach(([x,z,w,d,y=.039],i)=>{
   dummy.position.set(x,y,z);dummy.rotation.set(-PI/2,0,0);dummy.scale.set(w,d,1);dummy.updateMatrix();ao.setMatrixAt(i,dummy.matrix)
 })
 scene.add(ao)
 yield;settle();yield;coolers();yield
 // Rooms are cut out last, so nothing planted or parked before is moved.
 const walled=[...blockers],outside=(x,z)=>!walled.some(b=>b.min.x<x&&b.max.x>x&&b.min.z<z&&b.max.z>z)
 carve({batches,blockers,solid});const rooms=furnish({...kit,batches,blockers},outside);yield
 for(const {g,list} of batches.values()){
  const m=new T.InstancedMesh(g,special.get(g)||mat,list.length)
  list.forEach(([matrix,color,owner],i)=>{
   m.setMatrixAt(i,matrix);m.setColorAt(i,color)
   if(owner){(m.userData.tags??=[])[i]=owner;owner.parts.push({mesh:m,i})}
  })
  m.castShadow=!!m.material.userData.canopy||(!m.material.alphaTest&&!m.material.userData.range);m.receiveShadow=true;scene.add(m)
  m.computeBoundingSphere()
  tiles.push([m,m.material.userData.range??253])
 }
 yield
 // Sky dome with fractal cloud banks
 // Whatever follows counts on the numbers the clouds once drew here.
 const skyTexture=print('sky');for(let i=0;i<65536;i++)rand()
 yield
 const animate=ambience(kit);yield
 const sky=new T.Mesh(new T.SphereGeometry(340,56,28,0,PI*2,0,PI*.55),new T.MeshBasicMaterial({map:skyTexture,side:T.BackSide,fog:false,depthWrite:false}))
 sky.renderOrder=-2;scene.add(sky)
 scene.background=new T.Color(0xdbeaff);scene.fog=new T.FogExp2(0xd3e0ef,.0083)
 const hemi=new T.HemisphereLight(0xd9e8ff,0xffdfbc,1.72)
 scene.add(hemi)
 const sun=new T.DirectionalLight(0xfff0d9,2.57)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(lite?1536:3072)
 Object.assign(sun.shadow.camera,{near:1,far:265,left:-56,right:56,top:56,bottom:-56})
 sun.shadow.radius=1.75;sun.shadow.normalBias=.028;sun.shadow.bias=-.00015
 scene.add(sun,sun.target)
 const sunFrom=new V(59,91,64)
 // Air conditioners are built in many places from a box, a round fan and
 // slats. Find each by its fan, so that a unit can be shot to pieces whole.
 function coolers(){
  const items=[],cells=new Map(),fans=[],key=(x,z)=>Math.floor(x/3)+' '+Math.floor(z/3)
  for(const {g,list} of batches.values()){
   if(!g.boundingBox)g.computeBoundingBox()
   const half=g.boundingBox.getSize(new V()).multiplyScalar(.5),tube=g===cyl||g===round
   if(!tube&&g.type!=='BoxGeometry')continue
   for(const entry of list){
    if(entry[2])continue
    const e=entry[0].elements,l=k=>Math.sqrt(e[k]*e[k]+e[k+1]*e[k+1]+e[k+2]*e[k+2]),s0=l(0)*half.x,s1=l(4)*half.y,s2=l(8)*half.z;if(s0>.75||s1>.75||s2>.75)continue
    const s=[s0,s1,s2]
    const o={entry,tube,s,c:new V(e[12],e[13],e[14]),reach:axis=>[0,4,8].reduce((t,k,j)=>t+Math.abs(e[k]*axis.x+e[k+1]*axis.y+e[k+2]*axis.z)*half.getComponent(j),0)}
    const k=key(e[12],e[14]);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o);items.push(o)
    if(tube&&Math.abs(s[0]-s[2])<.01&&s[0]>.17&&s[0]<.32&&s[1]<.034&&Math.abs(e[5])<.02&&e[13]>.9)fans.push({o,axis:new V(e[4],e[5],e[6]).normalize()})
   }
  }
  // A window unit has no round fan, only a stack of slats across its face.
  for(const list of [...cells.values()])for(const o of list){
   if(o.tube||o.entry[2]||o.c.y<1.4)continue
   const e=o.entry[0].elements,flat=[0,8].map((k,j)=>({k,half:o.s[j?2:0]})).sort((a,b)=>a.half-b.half)
   if(Math.abs(e[1])+Math.abs(e[9])>.02||flat[0].half<.1||flat[0].half>.36||flat[1].half<.36||flat[1].half>.7||o.s[1]<.24||o.s[1]>.46)continue
   const axis=new V(e[flat[0].k],0,e[flat[0].k+2]).normalize(),across=new V(axis.z,0,-axis.x),i=Math.floor(o.c.x/3),j=Math.floor(o.c.z/3);let slats=0,front=0
   for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of cells.get((i+a)+' '+(j+b))||[]){
    const d=q.c.clone().sub(o.c),out=d.dot(axis);if(q.tube||q.entry[2]||q.s[1]>.03||q.reach(across)<.2||q.reach(across)>flat[1].half||Math.abs(d.y)>o.s[1]||Math.abs(d.dot(across))>.25||Math.abs(Math.abs(out)-flat[0].half)>.08)continue
    slats++;front+=out
   }
   if(slats>3&&!fans.some(f=>f.o.c.distanceTo(o.c)<.8))fans.push({o:{c:o.c.clone().addScaledVector(axis,Math.sign(front)*flat[0].half),entry:[]},axis})
  }
  for(const {o:fan,axis} of fans){
   if(fan.entry[2])continue
   const near=[],i=Math.floor(fan.c.x/3),j=Math.floor(fan.c.z/3);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)near.push(...cells.get((i+a)+' '+(j+b))||[])
   const across=new V(axis.z,0,-axis.x)
   const body=near.find(o=>{
    if(o.tube||o.entry[2])return false
    const d=fan.c.clone().sub(o.c),depth=o.reach(axis),wide=o.reach(across),tall=o.reach(up)
    return depth>.13&&depth<.36&&wide>.36&&wide<.7&&tall>.24&&tall<.46&&Math.abs(Math.abs(d.dot(axis))-depth)<.09&&Math.abs(d.dot(across))<wide&&Math.abs(d.y)<.12
   });if(!body)continue
   const front=axis.clone().multiplyScalar(Math.sign(fan.c.clone().sub(body.c).dot(axis))||1)
   const unit={kind:'ac',turn:0,parts:[],blocks:[],front,centre:body.c.clone(),half:new V(body.reach(across),body.reach(up),body.reach(axis))};groups.push(unit)
   for(const o of near){
    if(o.entry[2])continue
    const d=o.c.clone().sub(body.c)
    if(Math.abs(d.dot(across))+o.reach(across)<unit.half.x+.08&&Math.abs(d.y)+o.reach(up)<unit.half.y+.1&&d.dot(front)>-unit.half.z-.02&&d.dot(front)<unit.half.z+.14)o.entry[2]=unit
   }
  }
 }
 // Stand every parked car and motorcycle on the slab or paving beneath it.
 function settle(){
  const e=new T.Matrix4(),p=new V(),size=new V(),floors=[],parked=new Map()
  for(const {g,list} of batches.values()){
   if(!g.boundingBox)g.computeBoundingBox()
   const box=g.type==='BoxGeometry'
   for(const [matrix,,owner] of list){
    if(owner){
     if(owner.kind!=='car'&&owner.kind!=='bike')continue
     if(!parked.has(owner))parked.set(owner,{list:[],box:new T.Box3()})
     const o=parked.get(owner);o.list.push(matrix);o.box.union(new T.Box3().copy(g.boundingBox).applyMatrix4(matrix));continue
    }
    const a=matrix.elements
    if(!box||a[13]>.6||Math.abs(a[5])<.01||a[4]*a[4]+a[6]*a[6]>.0004)continue
    size.setFromMatrixScale(matrix)
    const top=a[13]+size.y/2;if(top>0&&top<.6&&min(size.x,size.z)>.5)floors.push([top,matrix,hypot(size.x,size.z)/2])
   }
  }
  for(const {list,box} of parked.values()){
   // Two of five spots decide: a joint does not matter, nor one corner of a kerb.
   const spots=[[.5,.5],[.3,.3],[.7,.7],[.3,.7],[.7,.3]].map(([a,b])=>[box.min.x+(box.max.x-box.min.x)*a,box.min.z+(box.max.z-box.min.z)*b,0])
   box.getCenter(p)
   const reach=hypot(box.max.x-box.min.x,box.max.z-box.min.z)/2
   for(const [top,matrix,half] of floors){
    const u=matrix.elements[12]-p.x,v=matrix.elements[14]-p.z,r=half+reach+.01;if(u*u+v*v>r*r)continue
    e.copy(matrix).invert()
    for(const s of spots)if(top>s[2]){
     size.set(s[0],top,s[1]).applyMatrix4(e)
     if(Math.abs(size.x)<.5&&Math.abs(size.z)<.5)s[2]=top
    }
   }
   const y=spots.map(s=>s[2]).sort((a,b)=>b-a)[1],rise=y+.004-box.min.y
   for(const matrix of list)matrix.elements[13]+=rise
  }
 }
 function sunlight(x,z){
  sun.position.set(x,0,z).add(sunFrom);sun.target.position.set(x,0,z)
 }
 sunlight(0,-24);yield
 const students=campusLife(kit)
 function cull(camera,time,explore=false,id,seconds=null){
  students(seconds??time,camera,explore,seconds!==null&&id===4)
  clock.value=time;animate(time,camera,explore?id:null,seconds)
  for(const [m,max] of tiles){
   const {center,radius}=m.boundingSphere
   m.visible=center.distanceTo(camera)<radius+max*world.range+(max>120?camera.y*1.6:0)
  }
 }
 // The middle of each object on the ground, found from its parts.
 for(const o of groups){
  o.at=new V()
  for(const {mesh,i} of o.parts){const e=mesh.instanceMatrix.array,k=i*16;o.at.x+=e[k+12]/o.parts.length;o.at.z+=e[k+14]/o.parts.length}
 }
 const world={rooms,finish,groups,blockers,solid,sky,sunlight,cull,sun,hemi,lamps,sunFrom,clock,tiles,range:1}
 return world
}

// The older bus is shorter and parked at an angle. Keep the fleet's glass,
// lettering, fittings and collision volumes in the same local frame.
function studioBus(kit){
 const {bus:[x,z],busScale:s,busYaw:yaw}=studio
 const q=new T.Quaternion().setFromAxisAngle(new V(0,1,0),yaw)
 const point=(a,b,c)=>[x+s*(a*cos(yaw)+c*sin(yaw)),b*s-.05,z+s*(c*cos(yaw)-a*sin(yaw))]
 for(let side of [-1,1])for(let end of [-1,1]){
  const [u,,v]=point(3.1*end,0,1.28*side)
  kit.shadeSpots.push([u,v,1.67,1.36,.008])
 }
 const mesh=fn=>(a,b,c,w,h,d,rx=0,ry=0,rz=0)=>fn(...point(a,b,c),s*w,s*h,s*d,
  q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))))
 return {
  add:(g,color,...args)=>mesh(kit.add.bind(null,g,color))(...args),
  box:(color,...args)=>mesh(kit.box.bind(null,color))(...args),
  vehicleWindow:mesh(kit.vehicleWindow),
  rod:(color,a,b,r)=>kit.rod(color,point(...a),point(...b),s*r),
  label:(a,b,c,w,h,text,color,angle=0)=>kit.label(...point(a,b,c),s*w,s*h,text,color,yaw+angle),
  block(a,c,w,d,h){
   // Slice the rotated footprint to leave room to walk past both ends.
   for(let i=0;i<12;i++){
    const [u,,v]=point(a+w*((i+.5)/12-.5),0,c)
    kit.block(u,v,s*(w/12*Math.abs(cos(yaw))+d*Math.abs(sin(yaw))),
     s*(d*Math.abs(cos(yaw))+w/12*Math.abs(sin(yaw))),s*h)
   }
  }
 }
}
