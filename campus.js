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
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function grain(grass){
 const tex=texture(512,512,(ctx,w,h)=>{
 ctx.fillStyle=grass?'#7e9e47':'#988e83';ctx.fillRect(0,0,w,h)
 for(let i=0;i<68000;i++){
   ctx.fillStyle=grass?pick(['#395b252e','#fee65b33','#547d2e55']):pick(['#37364839','#faf3e938','#64514124'])
   let s=rand()*1.8+.4;ctx.fillRect(rand()*w,rand()*h,s,grass?3*s:s)
 }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return new T.MeshLambertMaterial({map:tex})
}
export function campus(scene,lite){
 seed=173
 const special=new Map(),tiles=[]
 const shadeSpots=[],blockers=[],solid=[], batches=new Map(),mat=new T.MeshLambertMaterial(),dummy=new T.Object3D()
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,12),round=new T.CylinderGeometry(1,1,1,48),leaf=new T.DodecahedronGeometry(1),stone=new T.IcosahedronGeometry(1,0)
 const up=new V(0,1,0)
 // World-aligned brick courses keep the masonry scale independent of wing size.
 const masonry=new T.BoxGeometry()
 const brickTexture=texture(512,512,(c,w,h)=>{
  c.fillStyle='#c0a293';c.fillRect(0,0,w,h)
  for(let i=0;i<32;i++)for(let j=-1;j<16;j++){
   const shade=174+Math.floor(65*rand())
   c.fillStyle='rgb('+shade+','+(shade-9)+','+(shade-16)+')'
   c.fillRect(j*32+(i%2)*16,i*16,31,15)
  }
  for(let j=0;j<14000;j++){c.fillStyle=rand()<.5?'#00000015':'#ffffff21';c.fillRect(rand()*w,rand()*h,2,2)}
 })
 brickTexture.wrapS=brickTexture.wrapT=T.RepeatWrapping
 const brickMat=new T.MeshLambertMaterial({map:brickTexture})
 brickMat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
   vMapUv=vec2(p.x+p.z,p.y)/4.0;
  `)
 }
 special.set(masonry,brickMat)
 const burntClay=new Set([0xad543b,0xae4931,0xba5a48,0xa45b45,0xa64532])
 function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  if(rx.isQuaternion)dummy.quaternion.copy(rx);else dummy.rotation.set(rx,ry,rz)
  dummy.updateMatrix()
  let key=g.id+' '+Math.floor(x/48)+' '+Math.floor((z+24)/48)
  if(!batches.has(key)) batches.set(key,{g,list:[]})
  batches.get(key).list.push([dummy.matrix.clone(),new T.Color(c)])
 }
 const box=(c,...a)=>add(burntClay.has(c)?masonry:cube,c,...a)
 function rod(c,a,b,r){
   const u=new V(...a),v=new V(...b),m=u.clone().lerp(v,.5)
   add(cyl,c,...m,r,u.distanceTo(v),r,new T.Quaternion().setFromUnitVectors(up,v.sub(u).normalize()))
 }
 function block(x,z,w,d,h=20,y=0){
  let bounds=new T.Box3(new V(x-w/2,y,z-d/2),new V(x+w/2,h+y,z+d/2))
  solid.push(bounds);if(y<1.8)blockers.push(bounds)
 }
 function panel(x,y,z,w,h,paint,angle=0){
   let tex=texture(768,Math.round(768*h/w),paint)
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.2}))
   m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
 }
 function label(x,y,z,w,h,str,color='#142b43',angle=0){
  panel(x,y,z,w,h,(ctx,W,H)=>{
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=H*.78+'px UI,Bangla';ctx.fillText(str,W/2,H*.51,W*.98)
  },angle)
 }
 const road=grain(false),lawn=grain(true);if(lite)road.map.anisotropy=lawn.map.anisotropy=1
 function land(material,x,y,z,w,d){
   const g=new T.PlaneGeometry(w,d);let uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/9,uv.getY(i)*d/9)
   const m=new T.Mesh(g,material);m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m)
 }
 land(lawn,0,-.05,-180,1400,1400)
 const white=0xf2f1e8,grey=0xd7d9d4,brick=0xae4931,glass=0x284757,metal=0x526475
 const kit={box,block,add,cyl,round,rod,label,shadeSpots,rand,pick,leaf,stone,texture,scene,road,special,lite}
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
 let arch=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:1.97,bevelEnabled:false}),new T.MeshLambertMaterial({color:grey}))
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
 architecture(kit)
 plant(kit)
 function bus(x,z,old=false){
   block(x,z,9.6,2.7,3.15)
   box(old?0xd9d4bd:0xffedd1,x,1.79,z,9.6,2.7,2.7)
   box(old?0x3e8c82:0xa73229,x,.74,z,9.68,.55,2.79)
   box(old?0x487065:0xda482d,x,1.16,z,9.68,.14,2.79)
   for(let s of [-1,1]){
    for(let i=0;i<9;i++)box(glass,x-4+i,2.37,z+s*1.36,.91,1.01,.04)
    box(glass,x+s*4.81,2.29,z,.055,1.28,2.42)
    for(let a of [-3.1,3.1]){
     add(cyl,0x222730,x+a,.56,z+s*1.28,.56,.37,.56,PI/2)
     add(cyl,metal,x+a,.56,z+s*1.28,.3,.4,.3,PI/2)
    }
   }
   label(x,1.54,z+1.37,6,.42,'রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়')
 }
 bus(-57,-18);bus(-28,-23);bus(45,-106,true);bus(-22,-37,true)
 for(let s of [-1,1])for(let z of [-9,-36,-93,-140,-210,-235]){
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
   const h=5+rand()*19,w=9+rand()*8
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
 for(let [x,z,name] of [[-11,-48,'← CE    |    ME →'],[11,-48,'AUDITORIUM →'],[-5,-125,'← POND'],[5,-213,'↑ LIBRARY'],[14,-307,'FIELD →']]){
   for(let a of [-1,1])rod(metal,[x+a,0,z],[x+a,2,z],.056)
   box(0x16688b,x,1.65,z,3.5,1.13,.15)
   label(x,1.65,z+.082,3.2,.38,name,'white')
 }
 // Soft contact under canopies and the buildings
 shadeSpots.push([0,1,20,14],[68,-52,37,32],[-28,-23,15,7],[45,-106,15,7])
 const shadow=texture(128,128,ctx=>{
  const gradient=ctx.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'#101e2ae0');gradient.addColorStop(.42,'#15283170');gradient.addColorStop(1,'#162b3900')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 })
 const ao=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),shadeSpots.length)
 shadeSpots.forEach(([x,z,w,d],i)=>{
   dummy.position.set(x,.039,z);dummy.rotation.set(-PI/2,0,0);dummy.scale.set(w,d,1);dummy.updateMatrix();ao.setMatrixAt(i,dummy.matrix)
 })
 scene.add(ao)
 for(const {g,list} of batches.values()){
  const m=new T.InstancedMesh(g,special.get(g)||mat,list.length)
  list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
  m.castShadow=!m.material.alphaTest;m.receiveShadow=true;scene.add(m)
  m.computeBoundingSphere()
  tiles.push([m,m.material.alphaTest?(lite?68:107):260])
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
   let t=Math.max(0,(y/h-.22)/.78),p=t**3.6,c=0
   for(let i=1;i<=32;i*=2)c+=noise(x/118*i,y/36*i)/i
   let a=Math.min(1,Math.max(0,(c-1.06)*3.6))*.91
   let l=(x+w*y)*4
   data.data[l]=(39+192*p)*(1-a)+255*a
   data.data[l+1]=(131+114*p)*(1-a)+253*a
   data.data[l+2]=(215+39*p)*(1-a)+249*a
   data.data[l+3]=255
  }
  ctx.putImageData(data,0,0)
 })
 const sky=new T.Mesh(new T.SphereGeometry(340,56,28,0,PI*2,0,PI*.55),new T.MeshBasicMaterial({map:skyTexture,side:T.BackSide,fog:false,depthWrite:false}))
 sky.renderOrder=-2;scene.add(sky)
 scene.background=new T.Color(0xdbeaff);scene.fog=new T.FogExp2(0xc4e5fc,.0083)
 scene.add(new T.HemisphereLight(0xe2eeff,0xf4d3ba,1.49))
 const sun=new T.DirectionalLight(0xffebc8,2.24)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(lite?1024:2048)
 Object.assign(sun.shadow.camera,{near:1,far:265,left:-75,right:75,top:75,bottom:-75})
 sun.shadow.normalBias=.048;sun.shadow.bias=-.00032
 scene.add(sun,sun.target)
 function sunlight(x,z){
  sun.position.set(x+48,104,z+55);sun.target.position.set(x,0,z)
 }
 sunlight(0,-24)
 function cull(camera){
  for(const [m,max] of tiles){
   const {center,radius}=m.boundingSphere
   m.visible=center.distanceTo(camera)<radius+max+(max>120?camera.y:0)
  }
 }
 return {blockers,solid,sky,sunlight,cull}
}
