import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {creased} from './crease.js'
// Two guns built part by part: turned barrels, milled plates with real
// cut-outs, rails, screws and cartridges. The muzzle points along -Z, the
// barrel lies on the axis and one unit is a metre.
const {PI,sin,cos,min,max,abs,hypot,floor,round}=Math,V=T.Vector3
// The first rifle in its four colours. They differ in finish only.
const classic=(finish,id,name,kind,bn,color,core)=>({id,finish,name,kind,bn,size:30,gap:.098,auto:true,power:1,kick:1,wide:1,sight:.1005,hip:[.168,-.158,-.45],aim:-.37,muzzle:-.442,flash:1.05,
 trail:{color,core,width:.03,length:17,speed:240,smoke:.12}})
export const guns=[
 classic(0,'classic','RESCUE','ORIGINAL','আগের বন্দুক',0xffc04a,0xfff3c8),
 classic(1,'red','RESCUE RED','RED','লাল বন্দুক',0xff4a3a,0xffe0d0),
 classic(2,'green','RESCUE GREEN','GREEN','সবুজ বন্দুক',0x6dff5a,0xecffe4),
 classic(3,'blue','RESCUE BLUE','BLUE','নীল বন্দুক',0x4aa8ff,0xe4f4ff),
 {id:'carbon',name:'CARBON-9',kind:'SMG',bn:'কার্বন SMG',size:30,gap:.098,auto:true,power:1,kick:1,wide:1,sight:.0915,hip:[.165,-.142,-.47],aim:-.36,muzzle:-.375,flash:1,
  trail:{color:0xffc04a,core:0xfff3c8,width:.03,length:17,speed:240,smoke:.12}},
 {id:'pistol',name:'STEEL-17',kind:'PISTOL',bn:'পিস্তল',size:17,gap:.17,auto:false,power:1.45,kick:1.5,wide:.9,sight:.037,hip:[.115,-.098,-.44],aim:-.47,muzzle:-.205,flash:.8,
  trail:{color:0xff6a35,core:0xffe2c4,width:.036,length:13,speed:200,smoke:.12}}
]
// ---- Surfaces ----------------------------------------------------------
let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
function sheet(size,paint){const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d',{willReadFrequently:true}),size);return c}
function tiled(c,color){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace;return t}
// Turns a grey height picture into a normal map that repeats.
function relief(c,force){
 const n=c.width,src=c.getContext('2d').getImageData(0,0,n,n).data,out=sheet(n,()=>{}),g=out.getContext('2d'),img=g.createImageData(n,n),h=new Float32Array(n*n)
 for(let i=0;i<n*n;i++)h[i]=src[4*i]/255*force
 for(let y=0;y<n;y++)for(let x=0,up=(y+n-1)%n*n,row=y*n,down=(y+1)%n*n;x<n;x++){
  const dx=h[row+(x+n-1)%n]-h[row+(x+1)%n],dy=h[down+x]-h[up+x],l=Math.sqrt(dx*dx+dy*dy+1),i=(row+x)*4
  img.data[i]=127.5+127.5*dx/l;img.data[i+1]=127.5+127.5*dy/l;img.data[i+2]=127.5+127.5/l;img.data[i+3]=255
 }
 g.putImageData(img,0,0);return tiled(out)
}
function surfaces(){
 const fill=(c,s,v)=>{c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(0,0,s,s)}
 const speck=(c,s,n,lo,hi,r)=>{for(let i=0;i<n;i++){const v=floor(lo+rnd()*(hi-lo));c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(rnd()*s,rnd()*s,r,r)}}
 // Bead-blasted metal with handling marks.
 const grain=sheet(256,(c,s)=>{fill(c,s,128);speck(c,s,26000,96,160,1)})
 const wear=sheet(512,(c,s)=>{
  fill(c,s,176);speck(c,s,30000,150,200,1)
  for(let i=0;i<26;i++){const x=rnd()*s,y=rnd()*s,r=20+rnd()*70,g=c.createRadialGradient(x,y,0,x,y,r),v=rnd()<.5?'120,120,120':'215,215,215';g.addColorStop(0,'rgba('+v+',.35)');g.addColorStop(1,'rgba('+v+',0)');c.fillStyle=g;c.fillRect(0,0,s,s)}
  for(let i=0;i<70;i++){const x=rnd()*s,y=rnd()*s,a=rnd()*6.28,l=6+rnd()*46;c.strokeStyle='rgba(95,95,95,'+(.15+rnd()*.4)+')';c.lineWidth=.6+rnd();c.beginPath();c.moveTo(x,y);c.lineTo(x+l*cos(a),y+l*sin(a));c.stroke()}
 })
 const tint=sheet(512,(c,s)=>{fill(c,s,236);speck(c,s,16000,220,252,1);for(let i=0;i<34;i++){const x=rnd()*s,y=rnd()*s,a=rnd()*6.28,l=5+rnd()*24;c.strokeStyle='rgba(255,255,255,'+(.1+rnd()*.5)+')';c.lineWidth=.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+l*cos(a),y+l*sin(a));c.stroke()}for(let i=0;i<14;i++){const x=rnd()*s,y=rnd()*s,r=20+rnd()*60,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(150,145,138,.3)');g.addColorStop(1,'rgba(150,145,138,0)');c.fillStyle=g;c.fillRect(0,0,s,s)}})
 // Moulded grip texture: small pebbles packed closely together.
 const pebble=sheet(256,(c,s)=>{fill(c,s,40);for(let i=0;i<1500;i++){const x=rnd()*s,y=rnd()*s,r=3+rnd()*4;for(const u of [-s,0,s])for(const v of [-s,0,s]){const g=c.createRadialGradient(x+u,y+v,0,x+u,y+v,r);g.addColorStop(0,'rgba(225,225,225,.95)');g.addColorStop(1,'rgba(120,120,120,0)');c.fillStyle=g;c.fillRect(x+u-r,y+v-r,2*r,2*r)}}})
 // Two by two twill.
 const twill=(a,b)=>sheet(128,(c,s)=>{const q=s/8;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const warp=(i+j)%4<2,g=warp?c.createLinearGradient(i*q,0,i*q+q,0):c.createLinearGradient(0,j*q,0,j*q+q);const [lo,hi]=warp?a:b;g.addColorStop(0,lo);g.addColorStop(.5,hi);g.addColorStop(1,lo);c.fillStyle=g;c.fillRect(i*q,j*q,q,q)}})
 const weave=sheet(128,(c,s)=>{fill(c,s,70);for(let i=0;i<16;i++)for(let j=0;j<16;j++){const v=(i+j)%2?190:130;c.fillStyle='rgb('+v+','+v+','+v+')';(i+j)%2?c.fillRect(i*8+1,j*8,6,8):c.fillRect(i*8,j*8+1,8,6)}})
 const knurl=sheet(128,(c,s)=>{fill(c,s,40);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=i*16+8,y=j*16+8,g=c.createRadialGradient(x,y,0,x,y,9);g.addColorStop(0,'#fff');g.addColorStop(1,'#222');c.fillStyle=g;c.beginPath();c.moveTo(x-8,y);c.lineTo(x,y-8);c.lineTo(x+8,y);c.lineTo(x,y+8);c.fill()}})
 const fine=relief(grain,.55),rough=tiled(wear),shade=tiled(tint,true),pebbles=relief(pebble,2.2),cloth=relief(weave,1.6),diamonds=relief(knurl,2)
 const std=o=>new T.MeshStandardMaterial({vertexColors:true,...o})
 return {
  metal:std({metalness:.72,roughness:.66,roughnessMap:rough,map:shade,normalMap:fine}),
  steel:std({metalness:.95,roughness:.46,roughnessMap:rough,map:shade,normalMap:fine,normalScale:new T.Vector2(.5,.5)}),
  paint:std({metalness:.18,roughness:.82,roughnessMap:rough,map:shade,normalMap:fine}),
  polymer:std({metalness:.03,roughness:.8,roughnessMap:rough,normalMap:fine}),
  grip:std({metalness:0,roughness:.84,normalMap:pebbles}),
  carbon:new T.MeshPhysicalMaterial({vertexColors:true,metalness:.35,roughness:.5,map:tiled(twill(['#4a4c50','#9b9ea4'],['#26272a','#55575c']),true),clearcoat:.55,clearcoatRoughness:.34}),
  knurl:std({metalness:.9,roughness:.45,normalMap:diamonds}),
  brass:std({metalness:1,roughness:.24}),
  fabric:std({metalness:0,roughness:.95,normalMap:cloth}),
  glove:std({metalness:0,roughness:.72,normalMap:pebbles,normalScale:new T.Vector2(.35,.35)}),
  smoke:new T.MeshPhysicalMaterial({vertexColors:true,metalness:0,roughness:.16,transparent:true,opacity:.42,clearcoat:1,clearcoatRoughness:.12,depthWrite:false}),
  lens:new T.MeshPhysicalMaterial({vertexColors:true,metalness:.9,roughness:.04,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}),
  mirror:std({metalness:1,roughness:.08}),
  glow:new T.MeshBasicMaterial({vertexColors:true})
 }
}
const grain={metal:.09,steel:.09,paint:.09,polymer:.05,grip:.022,carbon:.015,knurl:.012,fabric:.016,glove:.03,smoke:.1,lens:.1,mirror:.1,glow:.1,brass:.1}
// ---- Building kit ------------------------------------------------------
function bench(mats,twin,recolor){
 const root=new T.Group(),groups={body:new T.Group()},bins=new Map();root.add(groups.body);let at='body',shift=[0,0,0]
 const normal=new V(),col=new T.Color(),e1=new V(),e2=new V()
 // `wear` lightens faces that lie across an edge, where a finish rubs off.
 function put(mat,color,g,wear=0){
  if(twin)return
  if(g.index)g=g.toNonIndexed()
  const p=g.attributes.position,n=p.count,colors=new Float32Array(n*3),uv=new Float32Array(n*2),s=1/grain[mat],a=new V(),b=new V(),c=new V()
  for(let i=0;i<n;i+=3){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2)
   normal.crossVectors(e1.subVectors(b,a),e2.subVectors(c,a)).normalize()
   const x=abs(normal.x),y=abs(normal.y),z=abs(normal.z),edge=wear&&g.userData.edge?.[i/3]?1+wear*(.65+.35*sin(a.z*170+a.y*230)):1
   col.set(color).multiplyScalar(edge)
   for(let k=0;k<3;k++){
    const q=k===0?a:k===1?b:c;col.toArray(colors,(i+k)*3)
    uv[(i+k)*2]=(x>=y&&x>=z?q.z:q.x)*s;uv[(i+k)*2+1]=(y>x&&y>=z?q.z:q.y)*s
   }
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
  if(shift.some(Boolean))g.translate(...shift)
  const key=at+'/'+mat;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(g)
 }
 // Marks the triangles that are neither flat side nor straight end.
 function edges(g){
  if(g.index)g=g.toNonIndexed();const p=g.attributes.position,list=[],a=new V(),b=new V(),c=new V()
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);normal.crossVectors(b.sub(a),c.sub(a)).normalize();const m=max(abs(normal.x),abs(normal.y),abs(normal.z));list.push(abs(normal.z)>.1&&abs(normal.z)<.94&&m<.99)}
  g.userData.edge=list;return g
 }
 const turn=(g,rx=0,ry=0,rz=0,x=0,y=0,z=0)=>{const d=g.userData;if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);g.userData=d;return g}
 const shape=(points,holes=[])=>{const s=new T.Shape(points.map(p=>new T.Vector2(...p)));for(const h of holes)s.holes.push(new T.Path(h.map(p=>new T.Vector2(...p))));return s}
 function slab(points,depth,bevel,holes){
  bevel=min(bevel,depth*.45)
  let g=new T.ExtrudeGeometry(shape(points,holes),{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:1,curveSegments:8})
  g.translate(0,0,-depth/2+bevel);g=edges(g);const e=g.userData;g=creased(g,.5);g.userData=e;return g
 }
 // A profile seen from the side, given as [z,y], with a thickness across X.
 const plate=(mat,color,points,width,{x=0,bevel=.0012,holes=[],wear=.5,roll=0,y=0}={})=>twin||put(mat,color,turn(turn(slab(points,width,bevel,holes),0,-PI/2,0,roll?0:x),0,0,roll,roll?x:0,y),wear)
 // A cross-section, given as [x,y], drawn along the barrel.
 const beam=(mat,color,points,z0,z1,{bevel=.0012,holes=[],wear=.5}={})=>twin||put(mat,color,turn(slab(points,z1-z0,bevel,holes),0,0,0,0,0,(z0+z1)/2),wear)
 const box=(mat,color,x,y,z,w,h,d,{r=.0012,rx=0,ry=0,rz=0,wear=.35}={})=>{if(twin)return;r=min(r,w*.45,h*.45,d*.45);const g=edges(r>0?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d));put(mat,color,turn(g,rx,ry,rz,x,y,z),wear)}
 // Turned parts: a list of [z,r] along the axis.
 const lathe=(mat,color,points,{x=0,y=0,seg=36,rx=0,ry=0,rz=0,z=0,crease=.5}={})=>{if(twin)return;let g=new T.LatheGeometry(points.map(([z,r])=>new T.Vector2(max(r,.00001),z)),seg);g=creased(g.toNonIndexed(),crease);g.rotateX(PI/2);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);put(mat,color,g)}
 const rod=(mat,color,x,y,z,r,l,{rx=0,ry=0,seg=20}={})=>{const c=min(r*.18,l*.2);lathe(mat,color,[[-l/2,0],[-l/2,r-c],[-l/2+c,r],[l/2-c,r],[l/2,r-c],[l/2,0]],{x,y,z,rx,ry,seg})}
 const tube=(mat,color,points,r,{seg=20,radial=10,closed=false}={})=>twin||put(mat,color,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:new V(...p)),closed),seg,r,radial,closed))
 // A socket-head screw on a side: s is -1 on the left, 1 on the right.
 function screw(x,y,z,r=.0032,color=0x1d1e20){
  if(twin)return
  const s=x<0?-1:1;rod('steel',color,x,y,z,r,.0026,{ry:PI/2,seg:16})
  put('polymer',0x050505,turn(new T.CylinderGeometry(r*.5,r*.5,.0006,6),0,0,PI/2,x+s*.0013,y,z))
 }
 const decal=(w,h,x,y,z,side,paint,size=512)=>{
  const c=document.createElement('canvas');c.width=size;c.height=round(size*h/w);paint(c.getContext('2d'),c.width,c.height)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true,roughness:.7,metalness:.1,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}))
  m.position.set(x,y,z);m.rotation.y=side*PI/2;groups[at].add(m);return m
 }
 function part(name,build,parent='body'){const old=at;if(!groups[name]){groups[name]=new T.Group();groups[parent].add(groups[name])}at=name;build();at=old;return groups[name]}
 function finish(){
  // A second finish shares every shape with the first and only changes colours.
  if(twin)for(const [name,group] of Object.entries(twin))for(const o of group.children)if(o.userData.made){
   const g=new T.BufferGeometry();for(const k of ['position','normal','uv'])g.setAttribute(k,o.geometry.attributes[k]);g.setAttribute('color',recolor(o.geometry.attributes.color))
   const m=new T.Mesh(g,o.material);m.userData.made=true;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;groups[name].add(m)
  }
  for(const [key,list] of bins){
   const [name,mat]=key.split('/');for(const g of list)for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k)
   const m=new T.Mesh(mergeGeometries(list),mats[mat]);m.userData.made=true;m.castShadow=!['smoke','lens','glow'].includes(mat);m.receiveShadow=mat!=='glow';if(mat==='smoke')m.renderOrder=1;if(mat==='lens')m.renderOrder=2;groups[name].add(m)
  }
  return root
 }
 return {root,groups,put,plate,beam,box,lathe,rod,tube,screw,decal,part,finish,turn}
}
// Outline of a rounded slot from (a,y) to (b,y), leaning by k.
const slot=(a,b,y,h,k=0,n=5)=>{const r=h/2,p=[];for(let i=0;i<=n;i++){const t=PI/2+PI*i/n;p.push([a+r+r*cos(t)+k*r*sin(t),y+r*sin(t)])}for(let i=0;i<=n;i++){const t=-PI/2+PI*i/n;p.push([b-r+r*cos(t)+k*r*sin(t),y+r*sin(t)])}return p}
const ring=(x,y,r,n=20)=>Array.from({length:n},(_,i)=>[x+r*cos(i*2*PI/n),y+r*sin(i*2*PI/n)])
const oct=(w,h,c,y=0)=>[[-w/2+c,y-h/2],[w/2-c,y-h/2],[w/2,y-h/2+c],[w/2,y+h/2-c],[w/2-c,y+h/2],[-w/2+c,y+h/2],[-w/2,y+h/2-c],[-w/2,y-h/2+c]]
// Corners of a profile rounded by r, so that plates look milled.
function soft(points,r=.004,n=4){
 const out=[];points.forEach((p,i)=>{
  const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length],q=p[2]??r,la=hypot(a[0]-p[0],a[1]-p[1]),lb=hypot(b[0]-p[0],b[1]-p[1]),d=min(q,la*.45,lb*.45)
  if(d<.0002){out.push([p[0],p[1]]);return}
  const s=[p[0]+(a[0]-p[0])*d/la,p[1]+(a[1]-p[1])*d/la],e=[p[0]+(b[0]-p[0])*d/lb,p[1]+(b[1]-p[1])*d/lb]
  for(let k=0;k<=n;k++){const t=k/n,u=1-t;out.push([u*u*s[0]+2*u*t*p[0]+t*t*e[0],u*u*s[1]+2*u*t*p[1]+t*t*e[1]])}
 });return out
}
// ---- Shared parts ------------------------------------------------------
const black=0x222427,coal=0x17181a,gun=0x3a3c3f,tan=0xa07c50
function rail(b,mat,color,z0,z1,y,{w=.021,x=0,roll=0}={}){
 const wall=[[-w/2+.003,-.004],[w/2-.003,-.004],[w/2-.003,-.0012],[w/2,.0012],[w/2-.0025,.0036],[-w/2+.0025,.0036],[-w/2,.0012],[-w/2+.003,-.0012]],lay=p=>p.map(([u,v])=>[x+u*cos(roll)-v*sin(roll),y+u*sin(roll)+v*cos(roll)])
 b.beam(mat,color,lay([[-w/2+.003,-.004],[w/2-.003,-.004],[w/2-.003,.0006],[-w/2+.003,.0006]]),z0,z1,{bevel:.0004})
 for(let z=z0+.0008;z+.0055<=z1;z+=.01)b.beam(mat,color,lay(wall),z,z+.0056,{bevel:.0006,wear:.75})
}
function cartridges(b,mats,count,place,scale=1){
 const caseG=new T.LatheGeometry([[0,-.5],[.13,-.5],[.142,-.485],[.142,-.462],[.118,-.452],[.118,-.435],[.14,-.42],[.138,.16],[.134,.18],[0,.18]].map(p=>new T.Vector2(...p)),18),tip=new T.LatheGeometry([[.13,.17],[.128,.26],[.112,.35],[.082,.43],[.045,.485],[.0001,.5]].map(p=>new T.Vector2(...p)),18)
 const color=(g,c)=>{g=creased(g.toNonIndexed(),.6);const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g}
 const g=mergeGeometries([color(caseG,0xd8a13c),color(tip,0xb8683c)]);g.rotateX(-PI/2);g.scale(scale,scale,scale)
 const mesh=new T.InstancedMesh(g,mats.brass,count),m=new T.Object3D()
 for(let i=0;i<count;i++){const [x,y,z,a]=place(i);m.position.set(x,y,z);m.rotation.set(a,0,0);m.updateMatrix();mesh.setMatrixAt(i,m.matrix)}
 mesh.frustumCulled=false;b.groups.mag.add(mesh);return mesh
}
// The curved, see-through magazine with its rounds.
function magazine(b,mats,{z=0,top=-.03,length=.175,depth=.05,lean=.045,width=.024}){
 const curve=t=>[z-lean*t*t*.75-lean*.25*t,top-length*t],tilt=t=>Math.atan2(lean*(1.5*t+.25),length)
 const face=(d,t0,t1,n=12)=>{const a=[],c=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,[u,v]=curve(t),q=tilt(t);a.push([u-d[0]*cos(q),v+d[0]*sin(q)]);c.unshift([u+d[1]*cos(q),v-d[1]*sin(q)])}return [...a,...c]}
 const h=depth/2;let rounds
 b.part('mag',()=>{
  b.plate('smoke',0x54575a,face([h,h],0,.97),width,{bevel:.003})
  b.plate('polymer',0x26282a,face([h+.0012,-h+.0065],.0,.97),width*.82,{bevel:.0015})
  b.plate('polymer',0x26282a,face([-h+.0045,h+.0012],.0,.97),width*.82,{bevel:.0015})
  for(const s of [-1,1])for(let k=0;k<13;k++){const t=.3+k*.045,[u,v]=curve(t),q=tilt(t);b.box('polymer',0x3a3d40,s*(width/2+.0002),v+(h-.009)*sin(q),u-(h-.009)*cos(q),.0008,.0011,k%4?.004:.0075,{r:0,rx:q})}
  // Cross-hatched lower part.
  for(const s of [-1,1])for(let k=0;k<9;k++){const t=.78+k*.019,[u,v]=curve(t),q=tilt(t);b.box('polymer',0x303336,s*(width/2+.0003),v-.004*sin(q),u+.004*cos(q),.0009,.0009,.026,{r:0,rx:q+(k%2?.35:-.35)})}
  b.plate('polymer',0x1b1c1e,soft(face([h+.004,h+.004],.955,1.045,2),.003),width+.007,{bevel:.0022})
  rounds=cartridges(b,mats,11,i=>{const t=.1+i*.066,[u,v]=curve(t);return [i%2?.0032:-.0032,v,u+.002,-tilt(t)*.9+.1]},depth*.83)
 })
 return rounds
}
// Fire controls, magazine well and grip of the two submachine guns.
function lower(b,color,{well=-.092}){
 const m='metal'
 b.plate(m,color,soft([[-.05,-.02],[-.052,-.05],[-.058,well+.004],[-.054,well],[.026,well],[.03,well+.006],[.031,-.066],[.04,-.056],[.094,-.056],[.118,-.062],[.17,-.052],[.186,-.03],[.186,-.012],[-.05,-.012]],.005),.034,{bevel:.002})
 b.plate(m,color,soft([[-.054,-.034],[-.056,well+.001],[-.06,well-.003],[-.056,well-.006],[.03,well-.006],[.033,well-.002],[.029,well+.004],[.028,-.034]],.004),.0405,{bevel:.0028})
 for(const s of [-1,1]){
  b.plate(m,color,soft([[-.036,-.046],[-.04,well+.008],[.014,well+.008],[.014,-.046]],.004),.0012,{x:s*.0206,bevel:.0005,wear:.25})
  for(const [y,z] of [[-.026,-.044],[-.024,.172],[-.049,.106]])b.rod('steel',0x2a2b2d,s*.0175,y,z,.0042,.003,{ry:PI/2})
  b.screw(s*.0182,-.026,-.044,.0034);b.screw(s*.0182,-.024,.172,.003)
  // Selector lever, bolt release and magazine catch.
  b.rod('steel',0x34363a,s*.0185,-.03,.12,.0062,.005,{ry:PI/2});b.box('steel',0x3b3d41,s*.0212,-.0275,.129,.0035,.0058,.024,{rx:.18})
  b.plate('steel',0x2c2e31,soft([[.008,-.05],[.036,-.047],[.037,-.036],[.026,-.036],[.024,-.042],[.008,-.041]],.002),.004,{x:s*.0205})
  for(let k=0;k<6;k++)b.box('steel',0x44474b,s*.0228,-.0415,.0265+k*.0018,.001,.009,.0009,{r:0})
  b.rod('knurl',0x3a3c40,s*.0198,-.063,.02,.0046,.005,{ry:PI/2})
 }
 b.plate(m,color,soft([[.028,-.058],[.031,-.088],[.044,-.099],[.088,-.099],[.104,-.082],[.112,-.056]],.008),.013,{bevel:.0016,holes:[soft([[.036,-.0565],[.0385,-.085],[.048,-.0935],[.085,-.0935],[.0965,-.079],[.099,-.0565]],.007).reverse()]})
 b.part('trigger',()=>b.plate('steel',0x2b2c2f,soft([[.062,-.05],[.0605,-.064],[.064,-.078],[.059,-.088],[.0625,-.0895],[.07,-.079],[.0705,-.064],[.074,-.05]],.003),.0075,{bevel:.0015}))
 // Raked grip with pebbled panels and a ribbed front strap.
 const outline=[[.1,-.055],[.113,-.075],[.119,-.1],[.136,-.168],[.143,-.178],[.186,-.17],[.19,-.162],[.176,-.12],[.163,-.085],[.168,-.066],[.182,-.054],[.17,-.046],[.112,-.05]]
 b.plate('polymer',0x1c1d1f,soft(outline,.008),.027,{bevel:.006,wear:.12})
 b.plate('grip',0x212224,soft([[.12,-.082],[.143,-.162],[.178,-.156],[.157,-.088],[.15,-.078]],.006),.0325,{bevel:.003,wear:0})
 for(let k=0;k<11;k++){const t=k/10;b.box('polymer',0x17181a,0,-.082-.078*t,.1155+.0215*t,.021,.0032,.004,{rx:.27})}
 b.box('polymer',0x151617,0,-.1745,.165,.027,.005,.046,{rx:.18})
}
function peep(b,z,y,front,mark){
 b.box('metal',coal,0,y+.004,z,.025,.009,.03,{r:.002});b.box('metal',coal,0,y+.0105,z+(front?.004:-.004),.018,.009,.017,{r:.003})
 for(const s of [-1,1]){b.screw(s*.013,y+.005,z+.006,.0032);b.rod('steel',0x303236,s*.0105,y+.013,z,.0042,.004,{ry:PI/2})}
 const h=mark-y
 if(front){
  // A hooded post.
  b.beam('metal',coal,[[-.0075,y+.012],[.0075,y+.012],[.0095,mark-.004],[.0085,mark+.007],[.005,mark+.0105],[-.005,mark+.0105],[-.0085,mark+.007],[-.0095,mark-.004]],z-.004,z+.004,{bevel:.0008,holes:[ring(0,mark,.0066,20)]})
  b.box('steel',0x303236,0,mark-.0045,z,.0014,.0082,.0016,{r:0});b.box('glow',0xd8ffd0,0,mark-.0009,z+.001,.0009,.0011,.0005,{r:0})
 }else{
  b.beam('metal',coal,soft([[-.0085,y+.012],[.0085,y+.012],[.0062,mark-.014],[.0088,mark-.004],[.0082,mark+.0068],[-.0082,mark+.0068],[-.0088,mark-.004],[-.0062,mark-.014]],.003),z-.002,z+.002,{bevel:.0007,holes:[ring(0,mark,.0059,24).reverse()]})
  b.rod('knurl',0x303236,.0095,mark-.004,z,.0042,.005,{ry:PI/2})
 }
}
// Walls of a handguard with lightening slots, round a dark barrel.
function guard(b,mat,color,z0,z1,{w,h,c,y=0,rows=1,slotH=.0085,cant=0,step=.039}){
 const t=.0035,len=z1-z0,n=floor((len-.012)/step),pad=(len-n*step)/2,cut=(half,k)=>{const list=[];for(let r=0;r<rows;r++){const v=rows>1?(r-.5)*half*.92:0;for(let i=0;i<n;i++)list.push(slot(z0+pad+i*step+.004,z0+pad+(i+1)*step-.004,v,slotH,k).reverse())}return list}
 const side=h/2-c
 for(const s of [-1,1]){
  b.plate(mat,color,[[z0,-side],[z1,-side],[z1,side],[z0,side]],t,{x:s*(w/2-t/2),bevel:.0008,holes:side>.012?cut(side):cut(side).slice(0,n),y})
  const f=c*Math.SQRT2/2,q=f+.0006
  for(const v of [-1,1]){
   const holes=[];for(let i=0;i<n;i++)holes.push(cant?slot(z0+pad+i*step+.007,z0+pad+i*step+.02,0,min(slotH,q*1.2),cant).reverse():slot(z0+pad+i*step+.006,z0+pad+(i+1)*step-.006,0,min(slotH*.7,q*.9)).reverse())
   // Facets at 45 degrees join side and top.
   b.plate(mat,color,[[z0,-q],[z1,-q],[z1,q],[z0,q]],t,{x:s*(w/2-c/2-t*.35),y:y+v*(h/2-c/2-t*.35),roll:s*v*PI/4,bevel:.0008,holes})
  }
 }
 for(const v of [-1,1])b.box(mat,color,0,y+v*(h/2-t/2),(z0+z1)/2,w-2*c+.001,t,len,{r:.0006})
 b.lathe('steel',0x111214,[[z0+.002,.0001],[z0+.002,.0095],[z1,.0095],[z1,.0001]],{seg:20})
 b.box('polymer',0x060607,0,y,z1-.002,w-.006,h-.006,.004,{r:0,wear:0})
}
// ---- Hands -------------------------------------------------------------
// A gloved hand closed round a handle. U runs along the handle towards the
// thumb, A points to the palm and F to where the fingers go round.
function hand(b,{at,U,A,F,ra,rf,elbow,thumb,wraps,point,spread=.0205,roll=0,wrist}){
 const O=new V(...at),u=new V(...U).normalize(),a=new V(...A).normalize(),f=new V(...F).normalize(),place=(t,y,k=0)=>O.clone().addScaledVector(a,(ra+k)*cos(t)).addScaledVector(f,(rf+k)*sin(t)).addScaledVector(u,y)
 const ball=(mat,color,p,r,sx=1,sy=1,sz=1)=>{const g=new T.SphereGeometry(r,16,12),m=new T.Matrix4().makeBasis(a,u,f.clone().negate());if(m.determinant()<0)m.makeBasis(a,u,f);g.scale(sx,sy,sz);g.applyMatrix4(m);g.translate(p.x,p.y,p.z);b.put(mat,color,g)}
 const skin=0x2c2e2c,pad=0x1a1b1b,cuff=0x474b42
 for(let i=0;i<4;i++){
  if(point&&i===0)continue
  const y=(1.5-i)*spread,r=[.0092,.0097,.0093,.0082][i],[t0,t1]=wraps?.[i]||[-.15,2.75-(i===3?.25:0)],pts=[];for(let k=0;k<=7;k++){const t=t0+(t1-t0)*k/7;pts.push(place(t,y*(1-.06*k/7),r*.92+(k===0?.007:0)+.0016*sin(k*PI/2.3)))}
  b.tube('glove',skin,pts,r,{seg:26,radial:12});ball('glove',skin,pts[7],r*1.0);ball('glove',pad,pts[0],r*1.12)
  // Knuckle guard, joint seams and a reinforced fingertip.
  for(const [k,s] of [[2,1.04],[5,1.03]])ball('glove',pad,pts[k],r*s,1,.8,1)
 }
 if(point){const pts=point.map(p=>new V(...p));b.tube('glove',skin,pts,.0088,{seg:24,radial:12});ball('glove',skin,pts.at(-1),.0088);ball('glove',pad,pts[0],.0115);ball('glove',pad,pts[floor(pts.length/2)],.0098,1,.8,1)}
 // Palm and the back of the hand.
 for(const [t,y,r,k] of [[-.35,.024,.021,.006],[-.35,0,.022,.007],[-.35,-.022,.02,.006],[-.85,.02,.021,.008],[-.85,-.012,.022,.01],[-1.25,.02,.019,.006],[-1.25,-.012,.02,.009]])ball('glove',skin,place(t,y,k),r,.8,1,1)
 ball('glove',pad,place(-.5,.004,.02),.017,.5,1.5,1.1)
 const th=(thumb||[[-1.2,.022,.012],[-1.7,.036,.013],[-2.3,.044,.0115],[-2.85,.047,.0105]]).map(([t,y,k])=>place(t,y,k));b.tube('glove',skin,th,.0108,{seg:20,radial:12});ball('glove',skin,th.at(-1),.0108);ball('glove',pad,th[th.length-2],.0118);ball('glove',skin,th[0],.018)
 const w=wrist?new V(...wrist):place(-1.15,-.05,.022),e=new V(...elbow),d=e.clone().sub(w),l=d.length(),mid=place(-.95,-.022,.013)
 b.tube('glove',skin,[mid,mid.clone().lerp(w,.6),w,w.clone().addScaledVector(d,.12)],.0245,{seg:14,radial:18})
 // Strap and a sleeve with folds.
 const profile=[[0,.0275],[.004,.0305],[.02,.0305],[.024,.028]];const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize())
 const spin=(list,mat,color,fold)=>{const g=new T.LatheGeometry(list.map(([y,r])=>new T.Vector2(r,y)),30),p=g.attributes.position;if(fold)for(let i=0;i<p.count;i++){const y=p.getY(i),t=Math.atan2(p.getZ(i),p.getX(i)),k=1+.035*sin(y*120+2.2*sin(t*2+y*21))+.02*sin(t*5+y*60);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();g.applyQuaternion(q);g.translate(w.x,w.y,w.z);b.put(mat,color,g)}
 spin(profile,'glove',0x101112);const sleeve=[];for(let i=0;i<=46;i++){const t=i/46;sleeve.push([.026+(l-.026)*t,.034+.02*t+(i<2?.0025:0)])}spin(sleeve,'fabric',cuff,true)
}
// Hold of both hands round a pistol grip leaning by its rake.
const gripAxis=[0,.96,-.27]
// ---- The guns ----------------------------------------------------------
// Lit counter with seven-segment digits, or a loop when rounds never end.
function counter(b,color,place){
 const off='#'+new T.Color(color).multiplyScalar(.045).getHexString()
 const screen=document.createElement('canvas');screen.width=256;screen.height=72;const shown=new T.CanvasTexture(screen);shown.colorSpace=T.SRGBColorSpace
 const face=new T.Mesh(new T.PlaneGeometry(.058,.0163),new T.MeshBasicMaterial({map:shown}));place(face);b.groups.body.add(face)
 let last;const segments=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011']
 function count(n,full){
  if(last===n+'/'+full)return;last=n+'/'+full;const g=screen.getContext('2d'),digits=n<0?[8,8,8,8]:[...String(n).padStart(4,'0')].map(Number);g.fillStyle='#08090a';g.fillRect(0,0,256,72)
  digits.forEach((d,i)=>{const on=n<0?'0000000':segments[d],live=n>=0&&i>=4-String(n).length,x=12+i*44;[[x+5,8,20,5],[x,12,5,20],[x+25,12,5,20],[x+5,33,20,5],[x,38,5,20],[x+25,38,5,20],[x+5,58,20,5]].forEach((q,k)=>{g.fillStyle=on[k]==='1'&&live?color:off;g.fillRect(...q)})})
  if(n<0){g.strokeStyle=color;g.lineWidth=7;g.beginPath();for(let k=0;k<=60;k++){const t=k/60*2*PI,q=1+sin(t)**2;g.lineTo(96+46*cos(t)/q,36+64*sin(t)*cos(t)/q)}g.stroke()}
  for(let k=0;k<7;k++){g.fillStyle=n<0||k<Math.ceil(7*n/full)?color:off;g.fillRect(210,56-k*8,24+(k%2)*4,5)}
  shown.needsUpdate=true
 }
 count(-1,30);return count
}
// Frame, trim, shell, accent and lamp colours of the four rifles.
const finishes=[
 [0x1c2a3b,0x3f4d60,0xcdc8bb,0xff4f14,0x4af7ff],
 [0x1e2024,0x4a4e56,0xb3141f,0xffb31c,0xffd766],
 [0x232b1c,0x4a5440,0x5c7a2c,0xf29a18,0x86ff5e],
 [0x101f3d,0x3d5174,0x1763c4,0xe9eef4,0x74e4ff]
]
// Swaps one palette for another, keeping the light and dark of worn edges.
function repaint(from,to){
 const a=from.map(c=>new T.Color(c).toArray()),b=to.map(c=>new T.Color(c).toArray())
 return old=>{
  const c=old.array.slice()
  for(let i=0;i<c.length;i+=3)for(let k=0;k<a.length;k++){
   const p=a[k],q=c[i]/p[0];if(q<.99||q>3||abs(c[i+1]-p[1]*q)>.0008||abs(c[i+2]-p[2]*q)>.0008)continue
   for(let j=0;j<3;j++)c[i+j]=b[k][j]*q;break
  }
  return new T.BufferAttribute(c,3)
 }
}
// The Rescue rifle: a pale armoured shell over a dark milled frame, with
// slanted vents, light strips and the tall arch of its reflex sight.
function rescuer(b,mats,{finish}){
 const [frame,trim,shell,accent,lamp]=finishes[finish],m='metal',sides=[-1,1]
 // Muzzle device: cooling rings, side ports, crown and the coloured collar.
 b.lathe('steel',0x2c2f33,[[-.438,.0072],[-.441,.0175],[-.4385,.0212],[-.432,.0218],[-.426,.0218],[-.4235,.0192],[-.4205,.0192],[-.418,.0218],[-.4125,.0218],[-.41,.0192],[-.407,.0192],[-.4045,.0218],[-.399,.0218],[-.3965,.0192],[-.3935,.0192],[-.391,.0218],[-.372,.0218],[-.3695,.0195]],{seg:56,crease:.35})
 b.lathe('polymer',0x020202,[[-.4395,.0076],[-.42,.0068],[-.42,.0001]],{seg:26})
 for(let i=0;i<8;i++){const a=i*PI/4+PI/8;b.box('polymer',0x030303,.0216*cos(a),.0216*sin(a),-.3815,.0014,.0058,.0125,{r:.0005,rz:a,wear:0});b.box('steel',0x5b5f64,.0213*cos(a),.0213*sin(a),-.3815,.0012,.0074,.0145,{r:.0004,rz:a})}
 b.lathe('paint',accent,[[-.3695,.0165],[-.3692,.0205],[-.3675,.0216],[-.3575,.0216],[-.3558,.0205],[-.3555,.0165]],{seg:52,crease:.4})
 b.lathe('knurl',0x2b2d30,[[-.3555,.0165],[-.353,.0188],[-.337,.0188],[-.3345,.0165]],{seg:48});b.lathe('steel',0x202225,[[-.336,.0112],[-.3,.0112]],{seg:32})
 // Gas tube over the barrel, with its plug.
 b.lathe('steel',0x24262a,[[-.33,.0001],[-.33,.0055],[-.325,.007],[-.3,.007]],{y:.0285,seg:26});b.box('polymer',0x050505,0,.0285,-.3303,.007,.0013,.0008,{r:0})
 // Handguard. The shell opens over a dark core in slanted vents.
 guard(b,'paint',shell,-.308,-.092,{w:.0595,h:.079,c:.0165,y:.0055,slotH:.0125,cant:.8,step:.0335})
 b.beam(m,frame,oct(.0625,.082,.018,.0055),-.3165,-.3065,{bevel:.0018,holes:[ring(0,0,.0128,28),ring(0,.0285,.0076,18)]});b.beam(m,frame,oct(.0615,.081,.0175,.0055),-.0955,-.084,{bevel:.0018})
 b.beam('paint',accent,oct(.0628,.0823,.018,.0055),-.3035,-.3,{bevel:.0006})
 for(let k=0;k<9;k++)b.lathe('steel',0x2f3237,[[-.29+k*.021,.0098],[-.2895+k*.021,.0118],[-.283+k*.021,.0118],[-.2825+k*.021,.0098]],{seg:22})
 for(const s of sides){
  // Armour rib with ribs of its own, and the accent line below the vents.
  b.plate(m,frame,soft([[-.296,-.0195],[-.29,-.0145],[-.106,-.0145],[-.1,-.0195],[-.104,-.0245],[-.292,-.0245]],.002),.0035,{x:s*.0302,bevel:.0009});b.plate('paint',accent,slot(-.286,-.112,-.0195,.0032),.0012,{x:s*.0322,bevel:.0003,wear:.2})
  for(const z of [-.2985,-.1015])b.screw(s*.0302,.0245,z,.0028);for(const z of [-.312,-.0895])for(const y of [.021,-.012])b.screw(s*.0313,y,z,.0027)
 }
 // Receiver: milled frame under armour plates.
 b.beam(m,frame,oct(.0535,.074,.0155,.005),-.085,.186,{bevel:.002});b.beam(m,trim,oct(.057,.0775,.0165,.005),.146,.176,{bevel:.0022});b.beam('paint',accent,oct(.0582,.0788,.0168,.005),.1385,.1455,{bevel:.0009})
 for(let k=0;k<3;k++)b.beam(m,frame,oct(.0584,.079,.0169,.005),.152+k*.0075,.1555+k*.0075,{bevel:.0008})
 b.beam(m,frame,oct(.05,.068,.0145,.004),.186,.2,{bevel:.002})
 const armour=soft([[-.081,-.0225],[-.081,.0165],[-.069,.0285],[.116,.0285],[.132,.0185],[.132,-.004],[.112,-.0245],[.03,-.0245],[.02,-.0285],[-.066,-.0285]],.0035)
 for(const s of sides){
  const lit=slot(-.02,.112,.0175,.0082),port=soft([[-.026,-.009],[-.026,.0075],[.05,.0075],[.05,-.009]],.003),x=s*.0292
  b.plate('paint',shell,armour,.0052,{x,bevel:.0016,holes:[lit.slice().reverse(),...(s>0?[port.slice().reverse()]:[])],wear:.35})
  // The light strip sits deep in the plate behind a frosted cover.
  b.plate(m,0x0c0d0f,slot(-.021,.113,.0175,.0094),.0012,{x:s*.0272,bevel:0});b.plate('glow',lamp,slot(-.015,.107,.0175,.0032),.0008,{x:s*.0283,bevel:0});for(let k=0;k<9;k++)b.box(m,0x15171a,s*.0288,.0175,-.004+k*.0125,.0012,.0076,.0009,{r:0,wear:0})
  b.plate(m,trim,soft([[-.0245,.0245],[-.0215,.0262],[.1135,.0262],[.1165,.0245],[.1135,.0232],[-.0215,.0232]],.0008),.0014,{x:s*.032,bevel:.0004})
  // Three slashes in the accent colour, let into the plate.
  for(let k=0;k<3;k++){const z=-.0725+k*.0145,q=[[z,-.0165],[z+.011,.0135],[z+.0195,.0135],[z+.0085,-.0165]];b.plate('polymer',0x0a0b0c,soft(q.map(([u,v])=>[u+(u<z+.01?-.0009:.0009),v+(v<0?-.0009:.0009)]),.0012),.0006,{x:s*.0318,bevel:0});b.plate('paint',accent,soft(q,.001),.0016,{x:s*.032,bevel:.0005,wear:.6})}
  // Panel joints, vents and hardware.
  for(const [z,y,h] of [[.0615,-.0085,.028],[.0875,-.0115,.022]])b.box('polymer',0x08090a,s*.0319,y,z,.0004,h,.0008,{r:0,rx:-.28,wear:0})
  for(let k=0;k<4;k++)b.plate('polymer',0x060708,slot(.095+k*.0085,.0995+k*.0085,-.0075,.0135-.0016*k,.5),.0005,{x:s*.0319,bevel:0})
  for(const [y,z] of [[.0225,-.063],[-.0232,-.058],[-.0185,.013],[.0225,.122],[-.0145,.106]])b.screw(s*.0322,y,z,.0029)
  b.rod('steel',0x3b3e42,s*.0283,-.0125,.161,.0062,.004,{ry:PI/2});b.screw(s*.0305,-.0125,.161,.004)
 }
 // Ejection port: polished bolt, dust lip and the brass waiting behind it.
 b.box('polymer',0x040404,.0262,-.0008,.012,.002,.017,.077,{r:0,wear:0});b.plate(m,trim,soft([[-.03,-.0125],[-.03,.0105],[.054,.0105],[.054,-.0125]],.004),.0012,{x:.0322,bevel:.0004,holes:[soft([[-.0265,-.0092],[-.0265,.0078],[.0505,.0078],[.0505,-.0092]],.003).reverse()]})
 b.part('bolt',()=>{b.box('mirror',0x9da2a8,.0276,-.0005,.004,.002,.0142,.05,{r:.001});for(let k=0;k<5;k++)b.box('steel',0x4a4e53,.0288,-.0005,-.014+k*.0035,.0005,.0118,.0011,{r:0});b.rod('steel',0x2a2c2f,.0287,-.003,.018,.0028,.0008,{ry:PI/2})
  b.box('steel',0x33363a,-.034,.0305,-.066,.013,.0085,.014,{r:.002});b.rod('knurl',0x3d4044,-.0425,.0305,-.066,.0066,.013,{ry:PI/2});b.box('paint',accent,-.0492,.0305,-.066,.0008,.0045,.0045,{r:.0003})})
 // Top rail and the low front sight.
 rail(b,m,coal,-.304,.182,.0482)
 b.box(m,coal,0,.0555,-.286,.0235,.0095,.026,{r:.002});b.plate(m,coal,soft([[-.297,.058],[-.2905,.0725],[-.2835,.0725],[-.276,.058]],.0015),.0085,{bevel:.001});b.box('glow',accent,0,.0715,-.2832,.0024,.0024,.0008,{r:0});b.screw(-.0122,.0555,-.286,.003);b.screw(.0122,.0555,-.286,.003)
 // Reflex sight: clamp, housing, arch, coated glass and dials.
 const z=.036,top=.1005
 b.box(m,coal,0,.0545,z+.005,.032,.009,.082,{r:.002});for(const q of [-.022,.03]){b.rod('steel',0x34373b,.0185,.0535,z+q,.0052,.006,{ry:PI/2,seg:6});b.box('steel',0x303337,-.0182,.0535,z+q,.0045,.008,.012,{r:.0012})}
 b.plate(m,frame,soft([[z-.044,.058],[z-.036,.0745],[z+.044,.0765],[z+.052,.072],[z+.052,.058]],.004),.047,{bevel:.0028});b.plate('paint',accent,soft([[z-.0375,.0655],[z-.036,.068],[z+.05,.068],[z+.05,.0655]],.0006),.0482,{bevel:.0006,wear:.2});b.plate(m,trim,soft([[z-.03,.0755],[z-.026,.0785],[z+.036,.0785],[z+.042,.0755]],.002),.039,{bevel:.0014})
 const arch=soft([[-.0262,.0735],[.0262,.0735],[.0278,.1],[.0262,.1165],[.0165,.127],[-.0165,.127],[-.0262,.1165],[-.0278,.1]],.0045),hole=soft([[-.0212,.0772],[.0212,.0772],[.0226,.1],[.0214,.1135],[.0138,.1212],[-.0138,.1212],[-.0214,.1135],[-.0226,.1]],.0045)
 b.beam(m,frame,arch,z-.021,z+.013,{bevel:.0022,holes:[hole.slice().reverse()]});b.beam('polymer',0x08090a,arch.map(([x,y])=>[x*.965,top+(y-top)*.965]),z+.0125,z+.0165,{bevel:.0008,holes:[hole.slice().reverse()]})
 b.box(m,trim,0,.1282,z-.004,.024,.0024,.024,{r:.001});for(let k=0;k<5;k++)b.box(m,frame,0,.1296,z-.012+k*.004,.021,.0012,.0016,{r:.0003})
 b.plate('lens',0xffa070,[[z-.0135,.0775],[z-.0135,.121],[z-.0125,.121],[z-.0125,.0775]],.0425,{bevel:0,wear:0})
 for(const s of sides){b.plate(m,trim,soft([[z-.016,.082],[z-.012,.109],[z+.002,.109],[z+.007,.082]],.002),.0014,{x:s*.0276,bevel:.0005});b.plate('paint',accent,slot(z-.0095,z+.0005,.0865,.0024),.0008,{x:s*.0285,bevel:.0002});b.box('glow',lamp,s*.0165,.0722,z+.0524,.0072,.0026,.0006,{r:0});b.screw(s*.0238,.0705,z-.028,.003)}
 b.rod('knurl',0x303337,.0282,.0715,z+.026,.0078,.0095,{ry:PI/2,seg:36});b.rod('steel',0x5b5f64,.0333,.0715,z+.026,.0058,.0014,{ry:PI/2});b.box('glow',accent,.0341,.0745,z+.026,.0004,.0022,.0009,{r:0})
 // Round counter on the back of the sight, facing the shooter.
 const count=counter(b,'#'+new T.Color(lamp).getHexString(),(face)=>{face.scale.set(.42,.42,1);face.position.set(0,.0638,z+.0532)});b.box('polymer',0x050506,0,.0638,z+.0522,.0285,.0088,.0014,{r:.0006})
 // Side lamp on the right of the handguard.
 b.box(m,coal,.0345,.006,-.255,.008,.018,.034,{r:.0018});b.lathe(m,0x1b1c1e,[[-.304,.0088],[-.305,.0112],[-.299,.0118],[-.284,.0118],[-.28,.0098],[-.225,.0098],[-.222,.0108],[-.207,.0108],[-.2055,.009],[-.2055,.0001]],{x:.0475,y:.006,seg:36,crease:.35});b.lathe('mirror',0xdfe6ea,[[-.3035,.0086],[-.297,.0035],[-.297,.0001]],{x:.0475,y:.006,seg:30});b.lathe('lens',0xbfe4ff,[[-.3042,.0088],[-.3044,.0001]],{x:.0475,y:.006,seg:30});for(let k=0;k<6;k++)b.lathe(m,0x2c2e31,[[-.27+k*.0065,.0098],[-.269+k*.0065,.0106],[-.267+k*.0065,.0106],[-.266+k*.0065,.0098]],{x:.0475,y:.006,seg:30})
 // Lettering.
 const ink=finish===0?'#1b2939':'#f1efe6',word=(w,h,x,y,at,s,text,size=.72)=>b.decal(w,h,x,y,at,s,(g,W,H)=>{g.fillStyle=ink;g.font='italic 900 '+H*size+'px Arial';g.textBaseline='middle';g.fillText(text,W*.02,H*.54,W*.96)},512)
 word(.052,.0105,-.0321,.0015,.024,-1,'RESCUE');word(.03,.008,.0321,-.0165,.083,1,'RESCUE')
 b.decal(.05,.0085,-.0321,-.0128,.034,-1,(g,w,h)=>{g.fillStyle=ink;g.font='bold '+h*.5+'px Arial';g.fillText('RR-1   RUET CAMPUS RESCUE',w*.02,h*.44,w*.8);g.font=h*.38+'px Arial';g.fillText('CAL 9 mm   No. 0'+(271+finish*13),w*.02,h*.92);for(let i=0;i<18;i++)g.fillRect(w*(.82+i*.0095),h*.1,w*(i%3?.003:.006),h*.8)})
 b.decal(.05,.014,-.0179,-.034,.143,-1,(g,w,h)=>{g.fillStyle='#d8d9d6';g.font='bold '+h*.24+'px Arial';g.fillText('SAFE',w*.05,h*.3);g.fillText('AUTO',w*.68,h*.3);g.fillStyle='#e0382c';g.fillRect(w*.42,h*.05,w*.13,h*.18)})
 b.decal(.022,.018,-.0214,-.07,-.013,-1,(g,w,h)=>{g.strokeStyle='#'+new T.Color(accent).getHexString();g.lineWidth=20;for(const k of [0,1]){g.beginPath();g.moveTo(w*.12,h*(.25+k*.32));g.lineTo(w*.5,h*(.6+k*.32));g.lineTo(w*.88,h*(.25+k*.32));g.stroke()}},256)
 // Fire controls and the clear magazine.
 lower(b,frame,{})
 for(const s of sides){b.plate('paint',shell,soft([[-.047,-.034],[-.05,-.083],[-.043,-.087],[-.022,-.046],[.026,-.046],[.026,-.034]],.003),.0016,{x:s*.0212,bevel:.0006,wear:.5});b.plate('paint',accent,slot(.056,.082,-.0225,.0035),.0014,{x:s*.0175,bevel:.0004})}
 const rounds=magazine(b,mats,{z:-.013,top:-.07,length:.15,lean:.05})
 // Angled foregrip in the frame colour.
 b.plate('polymer',frame,soft([[-.258,-.034],[-.262,-.058],[-.25,-.064],[-.232,-.052],[-.17,-.057],[-.118,-.091],[-.104,-.092],[-.09,-.038],[-.09,-.034]],.005),.025,{bevel:.003,wear:.2,holes:[soft([[-.152,-.045],[-.116,-.07],[-.106,-.045]],.004).reverse()]});for(let k=0;k<9;k++)b.box('polymer',0x141516,0,-.0555,-.226+k*.0058,.0256,.0025,.003,{r:.0006});for(const s of sides){b.screw(s*.0126,-.053,-.25,.0033);b.plate('paint',accent,slot(-.244,-.212,-.0435,.0028),.001,{x:s*.0125,bevel:.0002})}
 // Hinge, twin rails and the stock with its shell and cheek rest.
 b.box(m,coal,0,.003,.208,.045,.052,.018,{r:.004});b.rod('steel',0x303337,-.0215,.003,.214,.0068,.054,{rx:PI/2});b.lathe(m,coal,[[.214,.0001],[.214,.0215],[.222,.0215],[.225,.0175],[.27,.0175]],{y:.01})
 for(let k=0;k<5;k++)b.lathe(m,0x35383b,[[.227+k*.006,.0175],[.2282+k*.006,.019],[.2305+k*.006,.019],[.2317+k*.006,.0175]],{y:.01});for(const s of sides)b.rod('steel',0x4a4e53,s*.0125,-.017,.245,.0042,.07)
 b.plate('polymer',frame,soft([[.262,-.024],[.264,.027],[.276,.036],[.4,.039],[.414,.032],[.418,.02],[.418,-.1],[.41,-.107],[.386,-.106],[.378,-.098],[.36,-.05],[.33,-.032],[.29,-.03]],.007),.031,{bevel:.005,wear:.22,holes:[soft([[.37,-.05],[.384,-.09],[.4,-.09],[.4,-.03],[.35,-.03]],.005).reverse()]})
 for(const s of sides){b.plate('paint',shell,soft([[.272,-.0205],[.275,.022],[.284,.03],[.394,.032],[.404,.026],[.404,-.0215],[.34,-.0215],[.326,-.0265],[.292,-.0245]],.005),.0045,{x:s*.0162,bevel:.0016,holes:[slot(.292,.38,.0165,.008).reverse()],wear:.35});b.plate('glow',lamp,slot(.297,.375,.0165,.0024),.0006,{x:s*.0162,bevel:0});for(let k=0;k<3;k++)b.plate('paint',accent,soft([[.3+k*.013,-.017],[.309+k*.013,.007],[.3165+k*.013,.007],[.3075+k*.013,-.017]],.001),.0014,{x:s*.0188,bevel:.0004});b.screw(s*.0188,-.008,.391,.0036);b.screw(s*.0158,-.098,.402,.003)}
 b.plate('polymer',0x1f2124,soft([[.286,.035],[.292,.0435],[.392,.0445],[.4,.037],[.39,.03],[.296,.03]],.005),.032,{bevel:.006,wear:.12});b.plate('grip',0x111213,soft([[.416,.034],[.427,.032],[.432,.021],[.432,-.1],[.427,-.108],[.416,-.108]],.004),.032,{bevel:.003,wear:0});for(let k=0;k<10;k++)b.box('grip',0x0c0d0e,0,.018-k*.0125,.4324,.027,.0045,.0016,{r:.0005,wear:0})
 // Handling.
 hand(b,{at:[0,-.108,.146],U:gripAxis,A:[1,0,0],F:[0,-.27,-.96],ra:.0165,rf:.0265,elbow:[.12,-.33,.42],point:[[.029,-.076,.137],[.0285,-.066,.112],[.0215,-.067,.088],[.0105,-.073,.066],[-.002,-.075,.0585]]})
 hand(b,{at:[0,-.039,-.162],U:[0,-.05,-1],A:[-.35,-.94,0],F:[.94,-.35,0],ra:.049,rf:.036,elbow:[-.235,-.29,.13],wraps:[[-.1,2.1],[-.1,2.15],[-.1,2.1],[-.1,1.95]],thumb:[[-1.0,.02,.0],[-1.25,.04,.0],[-1.4,.062,-.002],[-1.5,.082,-.004]],wrist:[-.074,-.118,-.095]})
 return {rounds,count,dot:[0,top,z-.0145],travel:(g,k)=>{g.bolt.position.z=.05*k}}
}
function carbon(b,mats){
 const c=0x2b2d30
 // Muzzle brake with ports, collar and barrel.
 b.lathe('steel',0x35373a,[[-.372,.006],[-.374,.0145],[-.372,.0168],[-.345,.0175],[-.3,.0175],[-.297,.0168]],{seg:44});b.lathe('polymer',0x030303,[[-.3735,.0068],[-.36,.0062],[-.36,.0001]],{seg:24})
 for(let i=0;i<6;i++){const a=i*PI/3+PI/6;b.box('polymer',0x040404,.0174*cos(a),.0174*sin(a),-.336,.0012,.0062,.036,{r:.0005,rz:a,wear:0});b.box('steel',0x55585c,.0172*cos(a),.0172*sin(a),-.336,.0008,.0078,.039,{r:.0003,rz:a})}
 b.lathe('knurl',0x2b2d30,[[-.297,.0168],[-.294,.0182],[-.279,.0182],[-.276,.0165]],{seg:44});b.lathe('steel',0x26282a,[[-.277,.0128],[-.24,.0128]],{seg:30})
 // Gas block above the barrel.
 b.lathe('steel',0x26282a,[[-.268,.0001],[-.268,.0052],[-.262,.0066],[-.235,.0066]],{y:.0265,seg:24});b.lathe('polymer',0x040404,[[-.2684,.0001],[-.2684,.0032]],{y:.0265,seg:16})
 guard(b,'carbon',0xb9bbc0,-.252,-.072,{w:.054,h:.072,c:.015,y:.006,slotH:.0072,step:.0435})
 b.beam('metal',c,oct(.0555,.0735,.0155,.006),-.256,-.249,{holes:[ring(0,0,.0135,24),ring(0,.0265,.0072,16)]})
 // Upper receiver in carbon, with milled shoulders and panels.
 b.beam('carbon',0xb9bbc0,oct(.0535,.07,.0145,.006),-.072,.186,{bevel:.002,wear:.2})
 b.beam('metal',c,oct(.0555,.072,.015,.006),-.076,-.069);b.beam('metal',c,oct(.049,.062,.014,.003),.184,.2)
 for(const s of [-1,1]){
  const x=s*.0272
  // Charging handle in its channel.
  b.plate('polymer',0x050506,slot(-.074,.045,.0275,.0085),.0012,{x:s*.0268,bevel:0});b.plate('metal',0x43464a,slot(-.077,.048,.0275,.0115),.0014,{x:s*.0262,bevel:.0004,holes:[slot(-.0745,.0455,.0275,.0089).reverse()]})
  b.plate('metal',c,soft([[-.066,-.026],[-.046,.019],[.06,.019],[.074,.004],[.074,-.026]],.003),.0016,{x:x,bevel:.0006})
  b.plate('carbon',0x9fa1a6,soft([[.052,.001],[.066,.0155],[.122,.0155],[.128,.004],[.12,-.009],[.062,-.009]],.003),.0022,{x:x+s*.0006,bevel:.0008,wear:.6})
  b.plate('metal',c,soft([[.078,-.0275],[.09,-.013],[.166,-.013],[.183,.004],[.183,-.0275]],.003),.0022,{x:x-s*.0006,bevel:.0008})
  // Short rail on the handguard.
  b.plate('metal',coal,soft([[-.232,-.0095],[-.232,.0105],[-.118,.0105],[-.118,-.0095]],.003),.004,{x:s*.0285,bevel:.0009});for(let k=0;k<9;k++)b.box('metal',coal,s*.0318,.0005,-.215+k*.0101,.0052,.021,.0054,{r:.0009,wear:.7});b.screw(s*.0312,.0005,-.2255,.0033);b.screw(s*.0312,.0005,-.123,.0033)
  for(const [y,z] of [[.031,-.243],[.031,-.081],[-.019,-.243]])b.screw(s*.0225,y,z,.0028)
  b.screw(s*.0252,.0245,.158,.0035);b.rod('steel',0x3b3e42,s*.026,-.004,.176,.0062,.004,{ry:PI/2});b.screw(s*.0275,-.004,.176,.0042)
 }
 b.part('bolt',()=>{b.box('steel',0x33363a,-.0325,.0275,-.062,.013,.0085,.014,{r:.002});b.rod('knurl',0x3d4044,-.041,.0275,-.062,.0068,.013,{ry:PI/2});b.box('steel',0x33363a,-.0275,.0275,-.03,.0012,.0068,.05,{r:.0004})})
 // Yellow counter, live with the magazine.
 b.plate('metal',0x3a3d41,soft([[-.03,-.0085],[-.03,.0145],[.0385,.0145],[.0385,-.0085]],.003),.003,{x:-.0283,bevel:.0008});b.plate('polymer',0x070706,soft([[-.0265,-.0055],[-.0265,.0115],[.035,.0115],[.035,-.0055]],.0015),.0012,{x:-.0296,bevel:0})
 const count=counter(b,'#ffcf3d',face=>{face.position.set(-.0304,.003,.0043);face.rotation.y=-PI/2})
 b.decal(.016,.0135,-.0281,.0205,.142,-1,(g,w,h)=>{g.lineJoin='round';g.fillStyle='#e8b625';g.strokeStyle='#e8b625';g.lineWidth=36;g.beginPath();g.moveTo(w/2,h*.13);g.lineTo(w*.9,h*.87);g.lineTo(w*.1,h*.87);g.closePath();g.fill();g.stroke();g.strokeStyle='#17150f';g.lineWidth=14;g.beginPath();g.moveTo(w/2,h*.17);g.lineTo(w*.86,h*.84);g.lineTo(w*.14,h*.84);g.closePath();g.stroke();g.fillStyle='#17150f';g.fillRect(w*.465,h*.38,w*.07,h*.26);g.fillRect(w*.465,h*.69,w*.07,h*.07)},256)
 const stripe=(g,w,h)=>{g.fillStyle='#e8b625';for(let k=0;k<7;k++){g.beginPath();g.moveTo(w*(k+.35)/7.5,0);g.lineTo(w*(k+.85)/7.5,0);g.lineTo(w*(k+.5)/7.5,h);g.lineTo(w*k/7.5,h);g.fill()}}
 const hazard=b.decal(.036,.0055,-.0212,.0345,.128,-1,stripe,256);hazard.rotation.set(0,-PI/2,0);hazard.rotateX(-PI/4)
 b.decal(.02,.005,-.0291,-.0225,-.046,-1,(g,w,h)=>{g.strokeStyle='#e8b625';g.lineWidth=20;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#e8b625';g.fillRect(w*.16,h*.36,w*.5,h*.28)},256)
 b.decal(.05,.014,-.0179,-.034,.143,-1,(g,w,h)=>{g.fillStyle='#d8d9d6';g.font='bold '+h*.24+'px Arial';g.fillText('SAFE',w*.05,h*.3);g.fillText('AUTO',w*.68,h*.3);g.fillStyle='#e0382c';g.fillRect(w*.42,h*.05,w*.13,h*.18);g.fillStyle='#aeb0ae';g.font=h*.17+'px Arial';g.fillText('CARBON-9  CAL 9 mm',w*.03,h*.9)})
 b.decal(.022,.02,-.0214,-.071,-.013,-1,(g,w,h)=>{g.strokeStyle='#0d0e0f';g.lineWidth=16;for(const k of [1,.62]){g.beginPath();g.moveTo(w/2,h*(.5-.4*k));g.lineTo(w*(.5+.42*k),h*(.5+.36*k));g.lineTo(w*(.5-.42*k),h*(.5+.36*k));g.closePath();g.stroke()}},256)
 rail(b,'metal',coal,-.248,.176,.0455);peep(b,-.226,.0475,true,.0915);peep(b,.142,.0475,false,.0915)
 lower(b,c,{})
 const rounds=magazine(b,mats,{z:-.013,top:-.07,length:.15,lean:.05})
 // Angled foregrip.
 b.plate('polymer',0x1d1e20,soft([[-.246,-.031],[-.25,-.056],[-.238,-.062],[-.222,-.05],[-.17,-.055],[-.118,-.089],[-.104,-.09],[-.09,-.036],[-.09,-.031]],.005),.024,{bevel:.0028,wear:.15,holes:[soft([[-.152,-.043],[-.116,-.068],[-.106,-.043]],.004).reverse()]})
 for(let k=0;k<8;k++)b.box('polymer',0x141516,0,-.0535,-.216+k*.0058,.0246,.0025,.003,{r:.0006});b.screw(-.012,-.052,-.241,.0033);b.screw(.012,-.052,-.241,.0033);b.screw(-.012,-.079,-.109,.0033)
 // Folding hinge and skeleton stock.
 b.box('metal',coal,0,.002,.208,.044,.05,.018,{r:.004});b.rod('steel',0x303337,-.021,.002,.214,.0068,.052,{rx:PI/2});b.lathe('metal',coal,[[.214,.0001],[.214,.0205],[.222,.0205],[.224,.017],[.252,.017]],{y:.008})
 for(let k=0;k<4;k++)b.lathe('metal',0x35383b,[[.225+k*.006,.017],[.2262+k*.006,.0185],[.2285+k*.006,.0185],[.2297+k*.006,.017]],{y:.008})
 b.plate('polymer',0x232527,soft([[.246,-.014],[.25,.024],[.265,.033],[.4,.036],[.414,.03],[.418,.02],[.418,-.1],[.41,-.107],[.386,-.106],[.378,-.098],[.362,-.05],[.33,-.03],[.29,-.024]],.007),.03,{bevel:.005,wear:.18,holes:[soft([[.373,-.05],[.386,-.09],[.4,-.09],[.4,-.026],[.35,-.026]],.005).reverse()]})
 b.plate('polymer',0x2a2c2f,soft([[.262,.03],[.27,.0385],[.39,.041],[.398,.034],[.39,.016],[.27,.014]],.006),.036,{bevel:.006,wear:.15});b.plate('grip',0x111213,soft([[.416,.032],[.426,.03],[.43,.02],[.43,-.1],[.426,-.108],[.416,-.108]],.004),.031,{bevel:.003,wear:0})
 for(const s of [-1,1]){b.screw(s*.015,.004,.405,.005);b.screw(s*.0152,-.098,.402,.003)}
 // Handling.
 hand(b,{at:[0,-.108,.146],U:gripAxis,A:[1,0,0],F:[0,-.27,-.96],ra:.0165,rf:.0265,elbow:[.12,-.33,.42],point:[[.029,-.076,.137],[.0285,-.066,.112],[.0215,-.067,.088],[.0105,-.073,.066],[-.002,-.075,.0585]]})
 hand(b,{at:[0,-.036,-.152],U:[0,-.05,-1],A:[-.35,-.94,0],F:[.94,-.35,0],ra:.048,rf:.034,elbow:[-.235,-.29,.13],wraps:[[-.1,2.1],[-.1,2.15],[-.1,2.1],[-.1,1.95]],thumb:[[-1.0,.02,.0],[-1.25,.04,.0],[-1.4,.062,-.002],[-1.5,.082,-.004]],wrist:[-.072,-.115,-.085]})
 return {rounds,count,travel:(g,k)=>{g.bolt.position.z=.05*k}}
}
function pistol(b,mats){
 const c=0x57554f,f=0x504e48
 // Frame, dust cover, trigger guard and beavertail.
 b.plate('metal',f,soft([[-.125,-.018],[-.123,-.037],[-.05,-.04],[-.042,-.046],[-.04,-.05],[.0,-.05],[.014,-.052],[.058,-.05],[.072,-.036],[.086,-.026],[.09,-.019],[.078,-.015],[-.125,-.015]],.004),.0265,{bevel:.002})
 b.plate('metal',f,soft([[-.06,-.034],[-.055,-.064],[-.046,-.086],[-.034,-.0915],[.004,-.087],[.016,-.07],[.02,-.045],[.02,-.034]],.008),.0165,{bevel:.0028,holes:[soft([[-.047,-.0405],[-.0455,-.066],[-.0385,-.082],[-.031,-.0852],[-.0,-.0808],[.0085,-.066],[.0115,-.0405]],.008).reverse()]})
 // The slide with open windows and serrations.
 b.part('slide',()=>{
  const w=.0268,wall=[[-.128,-.0148],[-.128,.0095],[.082,.0095],[.082,-.0148]],windows=[-.112,-.091,-.07].map(z=>soft([[z,-.004],[z,.0078],[z+.016,.0078],[z+.018,.004],[z+.018,-.004]],.003).reverse())
  for(const s of [-1,1]){
   b.plate('metal',c,wall,.0045,{x:s*(w/2-.00225),bevel:.0008,holes:s<0?windows:[...windows,soft([[-.045,-.003],[-.045,.0092],[.0,.0092],[.0,-.003]],.002).reverse()]})
   b.plate('metal',c,[[-.128,-.006],[.082,-.006],[.082,.006],[-.128,.006]].map(([z,y])=>[z,y*.72]),.004,{x:s*.0092,y:.0118,roll:-s*-PI/4,bevel:.0006})
   for(let k=0;k<8;k++)b.box('metal',0x2b2a27,s*.01345,-.003,.026+k*.0062,.0007,.0195,.0027,{r:0,rx:-.16,wear:0});for(let k=0;k<7;k++)b.box('metal',0x2b2a27,s*.01345,-.0098,-.108+k*.0058,.0007,.0085,.0025,{r:0,rx:-.2,wear:0})
   b.plate('metal',0x6a685f,soft([[-.128,-.0148],[-.128,-.0125],[.082,-.0125],[.082,-.0148]],.0005),.0006,{x:s*.0135,bevel:0})
  }
  b.box('metal',c,0,.0135,-.093,.012,.0035,.07,{r:.0008});b.box('metal',c,0,.0135,.02,.0165,.0036,.124,{r:.0008});b.box('metal',c,0,-.002,.0795,.0225,.024,.005,{r:.001});b.box('metal',0x2c2b28,0,-.001,-.1262,.022,.022,.003,{r:.0006})
  b.box('steel',0x5a5b5a,.0085,.0072,-.0225,.0095,.0095,.044,{r:.0015})
  // Front post and rear notch.
  b.plate('metal',coal,soft([[-.121,.014],[-.119,.0245],[-.113,.0245],[-.106,.014]],.001),.005,{bevel:.0006});b.box('glow',0xe9ffe2,0,.0215,-.1128,.0018,.0018,.0006,{r:0})
  for(const s of [-1,1])b.box('metal',coal,s*.0068,.0205,.074,.0068,.0125,.009,{r:.001})
  // Reflex sight.
  const z=.036,m=0x202123
  b.box('metal',m,0,.0185,z+.008,.0275,.0075,.052,{r:.0018});b.plate('metal',m,soft([[z-.018,.02],[z-.014,.036],[z+.004,.032],[z+.012,.022]],.003),.0285,{bevel:.0015,holes:[]});
  b.beam('metal',m,soft([[-.0165,.021],[.0165,.021],[.017,.047],[.0125,.0535],[-.0125,.0535],[-.017,.047]],.004),z-.0215,z-.0115,{bevel:.0012,holes:[soft([[-.0122,.0245],[.0122,.0245],[.0125,.0455],[.0095,.0495],[-.0095,.0495],[-.0125,.0455]],.0035).reverse()]})
  b.box('lens',0xff9a5a,0,.037,z-.0175,.0245,.025,.0012,{r:0});for(const s of [-1,1]){b.rod('polymer',0x121314,s*.0145,.031,z-.004,.0062,.0025,{ry:PI/2});b.box('polymer',0x3a3c3e,s*.0159,.031,z-.004,.0005,.0012,.006,{r:0});b.box('polymer',0x3a3c3e,s*.0159,.031,z-.004,.0005,.006,.0012,{r:0});b.screw(s*.0142,.0185,z+.024,.0024)}
  b.rod('steel',0x3a3c3e,0,.0226,z+.021,.004,.002,{rx:PI/2})
  b.decal(.026,.006,-.01435,.0187,z+.012,-1,(g,w,h)=>{g.fillStyle='#d2d4d2';g.font='bold '+h*.62+'px Arial';g.fillText('SKYDOT R3',w*.08,h*.72)},256)
 })
 // Barrel, threaded end and knurled protector.
 b.lathe('steel',0x2b2c2e,[[-.158,.0083],[-.02,.0083]],{seg:30});b.lathe('knurl',0x2a2b2d,[[-.194,.0052],[-.1945,.0102],[-.192,.0116],[-.1795,.0116],[-.1785,.0104],[-.177,.0116],[-.164,.0116],[-.162,.0098]],{seg:44});b.lathe('polymer',0x020202,[[-.1943,.0054],[-.18,.005],[-.18,.0001]],{seg:22});b.lathe('steel',0x3e3f40,[[-.13,.0001],[-.13,.0058],[-.122,.0058]],{y:-.0215,seg:20})
 // Controls.
 b.plate('steel',0x242527,soft([[-.036,-.0215],[-.03,-.031],[-.022,-.031],[-.014,-.0235],[.008,-.0215],[.009,-.0165],[-.034,-.0165]],.002),.0042,{x:-.0148,bevel:.001});for(let k=0;k<5;k++)b.box('steel',0x4a4c4d,-.0172,-.0183-k*.0013,-.001,.001,.0006,.015,{r:0})
 b.box('steel',0x242527,-.0152,-.0145,.037,.005,.0055,.016,{r:.0012});for(let k=0;k<4;k++)b.box('steel',0x4a4c4d,-.0178,-.0128-k*.0013,.037,.0006,.0005,.0145,{r:0})
 b.rod('knurl',0x303133,-.0145,-.061,.026,.0058,.005,{ry:PI/2})
 b.part('trigger',()=>b.plate('steel',0x1d1e20,soft([[-.016,-.042],[-.018,-.058],[-.022,-.072],[-.028,-.0785],[-.0225,-.0805],[-.0135,-.072],[-.0085,-.058],[-.004,-.042]],.003),.0085,{bevel:.0015}))
 // Grip panels with pebbles and slotted screws.
 b.plate('metal',f,soft([[.013,-.048],[.024,-.085],[.034,-.135],[.036,-.153],[.088,-.146],[.087,-.128],[.078,-.09],[.072,-.062],[.08,-.036],[.06,-.03]],.007),.026,{bevel:.006})
 for(let k=0;k<12;k++)for(let j=0;j<5;j++)b.box('metal',0x3a3934,(j-2)*.0036,-.079-k*.0052,.0232+k*.0011,.0021,.003,.0022,{r:.0005,rx:.2,wear:0})
 for(const s of [-1,1]){
  b.plate('polymer',0x1e1f21,soft([[.0205,-.036],[.021,-.046],[.034,-.056],[.036,-.09],[.0465,-.143],[.0815,-.139],[.078,-.112],[.069,-.076],[.066,-.054],[.072,-.036]],.005),.0045,{x:s*.0148,bevel:.0016,wear:.2});b.plate('grip',0x242527,soft([[.0365,-.062],[.04,-.09],[.0495,-.139],[.078,-.1355],[.074,-.11],[.066,-.078],[.063,-.056],[.046,-.052]],.004),.0055,{x:s*.0154,bevel:.0012,wear:0})
  for(const [y,z] of [[-.071,.0545],[-.126,.066]]){b.rod('steel',0x393a3c,s*.0184,y,z,.0046,.002,{ry:PI/2});b.box('polymer',0x050505,s*.0195,y,z,.0006,.0012,.0085,{r:0,rx:.7})}
 }
 b.plate('metal',f,soft([[.03,-.147],[.026,-.16],[.03,-.166],[.093,-.157],[.095,-.149],[.09,-.143]],.004),.034,{bevel:.0035})
 let rounds;b.part('mag',()=>{b.plate('steel',0x2c2d2f,soft([[.036,-.12],[.043,-.176],[.084,-.17],[.076,-.12]],.002),.0205,{bevel:.0015});b.plate('polymer',0x1a1b1d,soft([[.036,-.168],[.036,-.187],[.04,-.19],[.09,-.182],[.09,-.164]],.003),.0275,{bevel:.003});b.plate('grip',0x26282a,soft([[.05,-.166],[.053,-.18],[.08,-.176],[.078,-.163]],.002),.0215,{bevel:.0006,wear:0})})
 // Weapon light under the frame.
 const L={x:0,y:-.0625,z:-.128};b.lathe('metal',0x1b1c1e,[[-.05,.0135],[-.052,.0168],[-.049,.0185],[-.026,.0185],[-.021,.0165],[.0,.0165],[.003,.015],[.052,.015],[.055,.0135],[.055,.0001]],{...L,seg:12,crease:.2});b.lathe('metal',0x232527,[[-.0505,.0148],[-.052,.0172],[-.0475,.0178]],{...L,seg:40});b.lathe('mirror',0xd8dcdf,[[-.0505,.0136],[-.036,.007],[-.031,.0001]],{...L,seg:30});b.lathe('lens',0xdff0ff,[[-.0508,.0138],[-.052,.0001]],{...L,seg:30})
 b.plate('metal',0x1b1c1e,soft([[-.128,-.05],[-.124,-.04],[-.08,-.038],[-.074,-.05]],.002),.03,{bevel:.0018});b.rod('steel',0x3a3c3e,-.0152,-.0445,-.1,.0036,.0024,{ry:PI/2});b.box('metal',0x232527,0,-.0615,-.07,.036,.012,.008,{r:.002});for(const s of [-1,1])for(let k=0;k<4;k++)b.box('metal',0x34373a,s*.018,-.0575-k*.0026,-.07,.0012,.0012,.0082,{r:0})
 b.decal(.03,.012,-.01525,-.0625,-.103,-1,(g,w,h)=>{g.strokeStyle='#d3d5d3';g.fillStyle='#d3d5d3';g.lineWidth=5;g.beginPath();g.arc(w*.5,h*.45,h*.3,0,7);g.stroke();g.font='bold '+h*.36+'px Arial';g.textAlign='center';g.fillStyle='#1b1c1e';g.fillRect(w*.08,h*.28,w*.84,h*.34);g.fillStyle='#d3d5d3';g.fillText('SKYBEAM',w/2,h*.57);g.font=h*.17+'px Arial';g.fillText('1000 LM',w/2,h*.92)},384)
 b.decal(.034,.005,-.01345,-.029,-.082,-1,(g,w,h)=>{g.fillStyle='#b4b2a8';g.font='bold '+h*.72+'px Arial';g.fillText('STEEL-17  9 mm',4,h*.78)},320)
 hand(b,{at:[0,-.103,.052],U:[0,.97,-.22],A:[1,0,0],F:[0,-.22,-.97],ra:.0165,rf:.027,elbow:[.1,-.33,.36],point:[[.029,-.068,.05],[.028,-.058,.022],[.022,-.058,-.002],[.011,-.063,-.018],[-.002,-.065,-.0235]]})
 // The other hand closes over the first.
 hand(b,{at:[0,-.117,.05],U:[0,.97,-.22],A:[-1,0,-.1],F:[0,-.22,-.97],ra:.03,rf:.044,elbow:[-.17,-.34,.32],spread:.0195,wraps:[[-.05,1.95],[-.05,2],[-.05,1.95],[-.05,1.85]],thumb:[[-.9,.028,-.008],[-.5,.048,-.012],[-.1,.056,-.0135],[.25,.057,-.014]]})
 return {dot:[0,.037,.018],dotIn:'slide',travel:(g,k)=>{g.slide.position.z=.03*k}}
}
// ---- The rack ----------------------------------------------------------
// Built in steps: the caller lets the page breathe at every yield.
export function* armory(){
 const mats=surfaces(),rack=new T.Group(),list=[]
 const makers={carbon,pistol},handy=o=>o.isMesh&&(o.material===mats.glove||o.material===mats.fabric)
 for(const spec of guns){
  yield
  const make=makers[spec.id]||rescuer,first=spec.finish&&list[0].groups,b=bench(mats,first,first&&repaint(finishes[0],finishes[spec.finish])),more=make(b,mats,spec),root=b.finish();root.visible=false;rack.add(root)
  if(more.dot){const dot=new T.Mesh(new T.SphereGeometry(spec.id==='pistol'?.00042:.0004,10,8),new T.MeshBasicMaterial({color:0xff2014}));dot.position.set(...more.dot);dot.renderOrder=3;b.groups[more.dotIn||'body'].add(dot)}
  list.push({...spec,...more,root,groups:b.groups})
 }
 // A studio of soft lights that all the metal reflects.
 function studio(renderer){
  const s=new T.Scene(),lamp=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  const dome=new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;vec3 c=y>0.?mix(vec3(.46,.5,.54),vec3(.3,.42,.6),sqrt(y)):mix(vec3(.3,.29,.26),vec3(.12,.11,.09),sqrt(-y));gl_FragColor=vec4(c,1.);}'}));s.add(dome)
  lamp(0xfff1da,9,-5,9,3,7,4);lamp(0xdfeaff,4,-9,2,-3,2,7);lamp(0xffffff,3.4,8,4,4,3,5);lamp(0xffe2b8,2.6,2,7,-8,6,1.6)
  const p=new T.PMREMGenerator(renderer),t=p.fromScene(s,.025).texture;p.dispose();return t
 }
 // Muzzle flash: burning gas in ragged tongues, with a hot core.
 const paint=(size,draw)=>{const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
 const star=paint(256,(c,s)=>{
  c.globalCompositeOperation='lighter';const tongue=(a,l,w,hot)=>{c.save();c.translate(128,128);c.rotate(a);const g=c.createLinearGradient(0,0,l,0);g.addColorStop(0,'rgba(255,248,220,'+hot+')');g.addColorStop(.3,'rgba(255,196,96,'+hot*.8+')');g.addColorStop(.7,'rgba(255,110,30,'+hot*.32+')');g.addColorStop(1,'rgba(200,50,10,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,-w*.4);c.quadraticCurveTo(l*.45,-w,l,0);c.quadraticCurveTo(l*.45,w,0,w*.4);c.fill();c.restore()}
  for(let i=0;i<6;i++)for(let k=0;k<5;k++)tongue(i*PI/3+(rnd()-.5)*.34,60+rnd()*62,7+rnd()*9,.42);for(let i=0;i<22;i++)tongue(rnd()*6.28,30+rnd()*38,4+rnd()*6,.3)
  const g=c.createRadialGradient(128,128,0,128,128,52);g.addColorStop(0,'rgba(255,255,245,1)');g.addColorStop(.4,'rgba(255,220,140,.65)');g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(0,0,s,s)
 })
 const jet=paint(256,(c,s)=>{c.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const x=10+rnd()*150,y=128+(rnd()-.5)*(24+x*.32),r=10+rnd()*26,g=c.createRadialGradient(x,y,0,x,y,r),h=1-x/210;g.addColorStop(0,'rgba(255,'+floor(150+100*h)+','+floor(50+160*h*h)+','+.34*h+')');g.addColorStop(1,'rgba(255,90,20,0)');c.fillStyle=g;c.fillRect(0,0,s,s)}})
 const fire=m=>new T.MeshBasicMaterial({map:m,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}),flash=new T.Group();flash.add(new T.Mesh(new T.PlaneGeometry(.26,.26),fire(star)))
 for(const a of [0,PI/3,2*PI/3]){const m=new T.Mesh(new T.PlaneGeometry(.3,.13).translate(.13,0,0).rotateY(PI/2).rotateZ(a),fire(jet));flash.add(m)}
 flash.visible=false;rack.add(flash)
 const lit=new T.PointLight(0xffb45a,0,1.2,1.6);rack.add(lit)
 let now=0
 function use(i){now=i;list.forEach((g,k)=>g.root.visible=k===i);const g=list[i];flash.position.set(0,0,g.muzzle-.012);lit.position.set(0,.05,g.muzzle+.02);return g}
 function burst(){const g=list[now];flash.visible=true;flash.rotation.z=Math.random()*6.28;flash.scale.setScalar(g.flash*(.8+Math.random()*.45))}
 // Moving parts: `k` is the kick of the last shot, `cycle` runs 0 to 1 over
 // the working of a bolt, `lift` over a reload.
 function pose(k,cycle,lift,ammo,endless){
  const g=list[now],m=g.groups;g.travel(m,k,cycle);if(m.trigger)m.trigger.position.z=.004*min(1,k*2)
  const out=lift>0?sin(min(1,max(0,(lift-.08)/.84))*PI):0;if(m.mag){m.mag.position.y=-.24*out;m.mag.position.z=-.03*out;m.mag.rotation.x=.35*out}
  if(g.rounds)g.rounds.count=endless?g.rounds.instanceMatrix.count:Math.ceil(g.rounds.instanceMatrix.count*(lift>.5||!lift?ammo/g.size:1))
  g.count?.(endless?-1:ammo,g.size)
 }
 // Side views for the selection bar.
 // Used by bake.mjs to draw art/gun-*.webp.
 function portraits(renderer,scene,target){
  const W=560,H=240,rt=new T.WebGLRenderTarget(W,H,{samples:4,colorSpace:T.SRGBColorSpace}),pix=new Uint8Array(W*H*4),was=now,cam=new T.OrthographicCamera(),place=rack.parent;return list.map((g,i)=>{
   use(i);const box=new T.Box3().setFromObject(g.root),hands=[];g.root.traverse(o=>{if(handy(o)){hands.push(o);o.visible=false}})
   const small=g.id==='pistol',length=small?.31:.95,mid=small?-.05:g.id==='carbon'?.028:-.005,y=small?-.07:g.id==='carbon'?-.05:-.035
   cam.left=-length/2;cam.right=length/2;cam.top=length/2*H/W;cam.bottom=-cam.top;cam.near=.01;cam.far=4;cam.position.set(-1.5,y+.18,mid-.12);cam.lookAt(0,y,mid);cam.updateProjectionMatrix()
   renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,pix);renderer.setRenderTarget(null)
   const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),img=x.createImageData(W,H);for(let r=0;r<H;r++)for(let q=0;q<W*4;q+=4){const s=(H-1-r)*W*4+q,d=r*W*4+q,a=pix[s+3];for(let k=0;k<3;k++)img.data[d+k]=a?min(255,pix[s+k]*255/a*1.25):0;img.data[d+3]=a}x.putImageData(img,0,0)
   for(const o of hands)o.visible=true;if(i===list.length-1){use(was);rt.dispose()}return c.toDataURL()
  })
 }
 use(0);return {rack,list,flash,lit,use,burst,pose,studio,portraits,hands(on){for(const g of list)g.root.traverse(o=>{if(handy(o))o.visible=on})},get now(){return list[now]}}
}
