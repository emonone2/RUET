import {filmDetails} from "./film-buildings.js"
import {studio} from './layout.js'
import {boundary,hallX} from './hall-district.js'
import {archKit,archPoint} from './arch-site.js'
import {labRoad} from './lab-road.js'
import {towerRoad} from './tower-road.js'
import {gateWalk} from './gate-walk.js'
import {roadside} from './walk-landmarks.js'
import {campusLife} from './campus-life.js'
import {streetscape} from "./streetscape.js"
import {ambience} from './ambience.js'
import {finishes} from './finishes.js'
import {plant} from './planting.js'
import {architecture} from './architecture.js'
import {grounds} from './grounds.js'
import * as T from 'three'
const PI=Math.PI, {sin,cos}=Math, V=T.Vector3
let seed=173
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function pick(a){return a[Math.floor(rand()*a.length)]}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d',{willReadFrequently:true}),w,h)
 const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function campus(scene,lite){
 seed=173
 const special=new Map(),tiles=[]
 const shadeSpots=[],blockers=[],solid=[], batches=new Map(),mat=new T.MeshLambertMaterial(),dummy=new T.Object3D()
 const cyl=new T.CylinderGeometry(1,1,1,12),round=new T.CylinderGeometry(1,1,1,48),leaf=new T.DodecahedronGeometry(1),stone=new T.IcosahedronGeometry(1,0)
 const up=new V(0,1,0)
 const clock={value:0},finish=finishes(texture,special,lite,clock)
 function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  if(rx.isQuaternion)dummy.quaternion.copy(rx);else dummy.rotation.set(rx,ry,rz)
  dummy.updateMatrix()
  // Thin mesh and hardware disappear below pixel size long before the
  // masonry or structural columns. Keep those in separate, near-only tiles.
  if(g===finish.generic&&Math.max(w*h,w*d,h*d)<.16&&Math.min(w,h,d)<.08)g=finish.fittings
  let key=g.id+' '+Math.floor(x/48)+' '+Math.floor((z+24)/48)
  if(!batches.has(key)) batches.set(key,{g,list:[]})
  batches.get(key).list.push([dummy.matrix.clone(),new T.Color(c)])
 }
 function box(c,x,y,z,w,h,d,...rot){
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
 }
 function panel(x,y,z,w,h,paint,angle=0){
   const width=Math.min(768,Math.round(1536*w/h))
   let tex=texture(width,Math.round(width*h/w),paint)
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.2}))
   m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
 }
 function label(x,y,z,w,h,str,color='#142b43',angle=0){
  panel(x,y,z,w,h,(ctx,W,H)=>{
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=H*.78+'px UI,Bangla';ctx.fillText(str,W/2,H*.51,W*.98)
  },angle)
 }
 const {road,lawn}=finish
 function land(material,x,y,z,w,d){
   const g=new T.PlaneGeometry(w,d);let uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/9,uv.getY(i)*d/9)
   const m=new T.Mesh(g,material);m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m)
 }
 land(lawn,0,-.05,-180,1400,1400)
 const white=0xf2f1e8,grey=0xd7d9d4,brick=0xae4931,glass=0x284757,metal=0x526475
 const vehicleWindow=(...args)=>add(finish.busWindow,0xffffff,...args)
 const kit={finish,vehicleWindow,clock,box,block,add,cyl,round,rod,label,panel,shadeSpots,rand,pick,leaf,stone,texture,scene,road,special,lite}
 kit.reseed=value=>{seed=value}
 grounds(kit)
 // Gate, elliptical island and guard house
 for(let [r,y,h,c] of [[7.45,.09,.2,0xd4a78c],[6.9,.19,.14,0xe18866],[6.05,.42,.5,brick],[6.08,.68,.065,0xe6a281],[6,.74,.12,0x476d2e]]){
   add(round,c,0,y,1.45,r,h,r*.57)
 }
 for(let i=0;i<28;i++){
  let a=i*PI/14
  rod(grey,[6*cos(a),.68,1.45+3.42*sin(a)],[6*cos(a),1.36,1.45+3.42*sin(a)],.026)
  for(let j=0;j<4;j++)rod(white,[6*cos(a),.85+j*.17,1.45+3.42*sin(a)],[6*cos(a+PI/14),.85+j*.17,1.45+3.42*sin(a+PI/14)],.018)
 }
 for(let i=0;i<125;i++){
  let a=rand()*PI*2,r=4.15+rand()*1.08
  add(leaf,pick([0x73942a,0x639626,0x88aa34,0x407a33]),r*cos(a),1.3+rand()*.22,1.45+.57*r*sin(a),.82,.71,.67,a,a)
 }
 block(0,1.4,11,5.9,1.75)
 box(grey,0,2,-.5,7.55,4,3.3);block(0,-.5,7.55,4,4.3)
 for(let s of [-1,1]){
   box(glass,s*2.65,2.24,1.18,1.62,1.85,.075)
   box(white,s*2.65,2.2,1.25,.06,1.9,.08);box(white,s*2.65,2.3,1.25,1.66,.07,.08)
   box(glass,s*3.8,2.24,-.5,.08,1.85,2.66)
 }
 // Curved concrete return at the guard room, with a rising outer lip.
 for(let j=0;j<21;j++){
   const a=(j+.5)*PI/21,x=3.39+1.17*sin(a),z=-.49+1.89*cos(a)
   const h=1.81+2.07*j/20
   box(white,x,h/2,z,.37,h,.294,0,Math.atan2(1.89*sin(a),1.17*cos(a)))
 }
 for(let s of [-1,1]){
   box(white,s*2.65,1.28,1.26,1.91,.101,.25)
   box(white,s*3.85,2.25,-.5,.091,1.98,.079)
   box(white,s*3.85,2.38,-.51,.091,.073,2.71)
   for(let j=0;j<7;j++)box(metal,s*2.62,2.73+j*.083,1.237,1.47,.019,.034)
 }
 box(white,0,3.34,-.42,8.4,.16,4.4)
 box(0xe3e2dd,0,3.96,1.8,2.92,7.92,1.62)
 block(0,1.8,2.92,1.62,8)
 box(0xb1b5ae,0,7.22,1.79,3.12,.14,1.72)
 label(0,6.72,2.62,2.57,.26,'প্রভু হে জ্ঞান দাও')
 panel(0,6,2.63,.73,.73,(ctx,w)=>{
  for(let [r,c] of [[380,'#b67a32'],[347,'#fff6cf'],[300,'#1a527e'],[214,'#86cdeb'],[140,'#eb7c47']]){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(w/2,w/2,r,0,7);ctx.fill()
  }
  ctx.fillStyle='white';ctx.font='154px UI';ctx.textAlign='center';ctx.fillText('RUET',384,451)
 })
 ;['রাজশাহী','প্রকৌশল ও প্রযুক্তি','বিশ্ববিদ্যালয়'].forEach((a,i)=>label(0,5.13-i*.56,2.63,[1.6,2.66,2.32][i],.53,a))
 label(0,3.2,2.63,1.52,.4,'RUET','#9b582a')
 // Tapered sweeping arch
 let shape=new T.Shape()
 const arc=(t,r)=>[r*sin(t),1.55+r*.392*cos(t)]
 for(let j=0;j<=64;j++){let a=-.18+1.99*j/64;let p=arc(a,15.55);j?shape.lineTo(...p):shape.moveTo(...p)}
 for(let j=64;j>=0;j--)shape.lineTo(...arc(-.18+1.99*j/64,14.52))
 shape.closePath()
 let arch=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:1.97,bevelEnabled:false}),new T.MeshLambertMaterial({color:0xf8fbff,map:finish.stoneMap}))
 const bandUV=arch.geometry.attributes.uv
 for(let i=0;i<bandUV.count;i++)bandUV.setXY(i,bandUV.getX(i)/3,bandUV.getY(i)/3)
 arch.position.z=.82;arch.castShadow=arch.receiveShadow=true;scene.add(arch)
 for(let j=0;j<32;j++){let [x,y]=arc(j*1.75/32,15);block(x,1.8,.95,2,1.05,y-.54)}
 box(white,-13.2,3,1.7,1.62,6,2.74);block(-13.2,1.7,1.62,2.74,6)
 for(let s of [-1,1]){
   box(grey,s*11.95,1.25,1.6,2.16,2.5,2.5);block(s*11.95,1.6,2.16,2.5,2.5)
   label(s*11.75,2,2.87,1.22,.46,s===1?'OUT':'IN')
   for(let j=0;j<17;j++){
    let x=s*(16+j*4.4)
    box(brick,x,1,.3,4.4,2,.42);box(grey,x,2.54,.3,4.45,.16,.55)
    box(white,x,1.33,.31,.34,2.66,.6)
    for(let y=1.98;y<2.5;y+=.14)box(metal,x,y,.32,4.4,.04,.09)
   }
   block(51*s,.3,74,.57,2.6)
 }
 for(let z of [1,2.34]){
  for(let y of [6.12,6.83])box(grey,-7,y,z,12.7,.09,.09)
  for(let i=0;i<36;i++){
   let x=-13.33+i*.35
   rod(white,[x,6.12+(i%2)*.71,z],[x+.35,6.83-(i%2)*.71,z],.035)
   if(i%2===0)rod(grey,[x,6.12,1],[x,6.83,2.34],.045)
  }
 }
 architecture(kit,bus)
 streetscape(kit)
 labRoad(kit)
 towerRoad(kit)
 gateWalk(kit)
 roadside(kit)
 plant(kit)
 filmDetails(kit)
 function bus(x,z){
  busBody(kit,x,z,false)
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
 busBody(studioBus(archKit(kit)),0,0,true)
 shadeSpots.push([...archPoint(...studio.bus),11.8,6.07])
 for(const x of [15.85,26.63]){
  const z=-44.1
  bus(x,z)
  shadeSpots.push([x,z,13.4,5.61])
  box(0x762635,x,.846,z,9.71,.661,2.83)
  for(const s of [-1,1])box(0x762635,x,1.252,z+1.392*s,9.71,.13,.035)
  vehicleWindow(x-4.91,2.34,z,.08,1.4,2.52)
  box(0xd0ae6f,x-4.927,1.443,z,.08,.408,2.44)
  label(x-4.98,1.47,z,.91,.23,'RUET','#453b35',-PI/2)
 }
 for(let s of [-1,1])for(let z of [-4.85,-36,-93,-140,-210,-235]){
  if(s<0&&z>-60||z===-235||z===-140)continue
  let x=s*(z>-60?9.5:4.7);rod(metal,[x,0,z],[x,6.5,z],.082);rod(metal,[x,6,z],[x-s*1.66,6.78,z],.08)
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
 for(let [x,z,name] of [[-5,-125,'← POND'],[5,-213,'↑ LIBRARY'],[hallX(14.87),-323,'FIELD →']]){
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
 for(const {g,list} of batches.values()){
  const m=new T.InstancedMesh(g,special.get(g)||mat,list.length)
  list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
  m.castShadow=!!m.material.userData.canopy||(!m.material.alphaTest&&!m.material.userData.range);m.receiveShadow=true;scene.add(m)
  m.computeBoundingSphere()
  tiles.push([m,m.material.userData.range??(lite?193:253)])
 }
 // Sky dome with fractal cloud banks
 const skyTexture=texture(2048,512,(ctx,w,h)=>{
  const data=ctx.createImageData(w,h),n=Float32Array.from({length:65536},rand)
  function noise(x,y){
   const a=Math.floor(x),b=Math.floor(y),dx=x-a,dy=y-b
   const u=dx*dx*(3-2*dx),v=dy*dy*(3-2*dy),f=(i,j)=>n[(i&255)+(j&255)*256]
   return ((1-u)*f(a,b)+u*f(a+1,b))*(1-v)+((1-u)*f(a,b+1)+u*f(a+1,b+1))*v
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let t=Math.max(0,(y/h-.22)/.78),p=t**2.4,c=0
   for(let i=1;i<=64;i*=2)c+=noise(x/99*i,y/58*i)/i
   let a=Math.min(1,Math.max(0,(c-1.03)*2.4))*.91
   let l=(x+w*y)*4
   data.data[l]=(58+189*p)*(1-a)+255*a
   data.data[l+1]=(134+107*p)*(1-a)+253*a
   data.data[l+2]=(208+36*p)*(1-a)+249*a
   data.data[l+3]=255
  }
  ctx.putImageData(data,0,0)
 })
 const animate=ambience(kit)
 const sky=new T.Mesh(new T.SphereGeometry(340,56,28,0,PI*2,0,PI*.55),new T.MeshBasicMaterial({map:skyTexture,side:T.BackSide,fog:false,depthWrite:false}))
 sky.renderOrder=-2;scene.add(sky)
 scene.background=new T.Color(0xdbeaff);scene.fog=new T.FogExp2(0xd3e0ef,.0083)
 scene.add(new T.HemisphereLight(0xd9e8ff,0xffdfbc,1.72))
 const sun=new T.DirectionalLight(0xfff0d9,2.57)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(lite?1536:3072)
 Object.assign(sun.shadow.camera,{near:1,far:265,left:-56,right:56,top:56,bottom:-56})
 sun.shadow.radius=1.75;sun.shadow.normalBias=.028;sun.shadow.bias=-.00015
 scene.add(sun,sun.target)
 function sunlight(x,z){
  sun.position.set(x+59,91,z+64);sun.target.position.set(x,0,z)
 }
 sunlight(0,-24)
 const students=campusLife(kit)
 function cull(camera,time,explore=false,id,seconds=null){
  students(seconds??time,camera,explore,seconds!==null&&id===4)
  clock.value=time;animate(time,camera,explore?id:null,seconds)
  for(const [m,max] of tiles){
   const {center,radius}=m.boundingSphere
   m.visible=center.distanceTo(camera)<radius+max+(max>120?camera.y*1.6:0)
  }
 }
 return {blockers,solid,sky,sunlight,cull}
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
