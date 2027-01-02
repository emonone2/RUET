import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {creased} from './crease.js'
import {print} from './prints.js'
import {hand,limbs} from './hands.js'
import {extras,builders,grab,work,reach} from './arsenal.js'
// A submachine gun built part by part: turned barrels, milled plates with real
// cut-outs, rails, screws and cartridges. The muzzle points along -Z, the
// barrel lies on the axis and one unit is a metre.
const {PI,sin,cos,min,max,abs,hypot,floor,round}=Math,V=T.Vector3
export const guns=[
 {id:'carbon',name:'CARBON-9',kind:'SMG',bn:'কার্বন SMG',size:30,gap:.098,auto:true,power:1,kick:1,wide:1,sight:.0915,hip:[.165,-.142,-.47],aim:-.36,muzzle:-.375,flash:1,
  trail:{color:0xffc04a,core:0xfff3c8,width:.03,length:17,speed:240,smoke:.12}},
 ...extras
]
// ---- Surfaces ----------------------------------------------------------
const tiled=(name,color)=>{const t=print(name,!!color);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
function surfaces(){
 const fine=tiled('fine'),rough=tiled('rough'),shade=tiled('shade',true),pebbles=tiled('pebbles'),cloth=tiled('cloth'),diamonds=tiled('diamonds')
 const std=o=>new T.MeshStandardMaterial({vertexColors:true,...o})
 return {
  metal:std({metalness:.72,roughness:.66,roughnessMap:rough,map:shade,normalMap:fine}),
  steel:std({metalness:.95,roughness:.46,roughnessMap:rough,map:shade,normalMap:fine,normalScale:new T.Vector2(.5,.5)}),
  paint:std({metalness:.18,roughness:.82,roughnessMap:rough,map:shade,normalMap:fine}),
  polymer:std({metalness:.03,roughness:.8,roughnessMap:rough,normalMap:fine}),
  grip:std({metalness:0,roughness:.84,normalMap:pebbles}),
  carbon:new T.MeshPhysicalMaterial({vertexColors:true,metalness:.35,roughness:.5,map:tiled('twill',true),clearcoat:.55,clearcoatRoughness:.34}),
  knurl:std({metalness:.9,roughness:.45,normalMap:diamonds}),
  brass:std({metalness:1,roughness:.24}),
  fabric:std({metalness:0,roughness:.95,normalMap:cloth}),
  glove:std({metalness:0,roughness:.72,normalMap:pebbles,normalScale:new T.Vector2(.35,.35)}),
  skin:std({metalness:0,roughness:.56,normalMap:pebbles,normalScale:new T.Vector2(.16,.16)}),
  nail:std({metalness:0,roughness:.27}),
  smoke:new T.MeshPhysicalMaterial({vertexColors:true,metalness:0,roughness:.16,transparent:true,opacity:.42,clearcoat:1,clearcoatRoughness:.12,depthWrite:false}),
  lens:new T.MeshPhysicalMaterial({vertexColors:true,metalness:.9,roughness:.04,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}),
  mirror:std({metalness:1,roughness:.08}),
  glow:new T.MeshBasicMaterial({vertexColors:true})
 }
}
export const grain={metal:.09,steel:.09,paint:.09,polymer:.05,grip:.022,carbon:.015,knurl:.012,fabric:.016,glove:.018,skin:.011,nail:.1,smoke:.1,lens:.1,mirror:.1,glow:.1,brass:.1}
// ---- Building kit ------------------------------------------------------
function bench(mats){
 const root=new T.Group(),groups={body:new T.Group()},bins=new Map();root.add(groups.body);let at='body',shift=[0,0,0]
 const normal=new V(),col=new T.Color(),e1=new V(),e2=new V()
 // `wear` lightens faces that lie across an edge, where a finish rubs off.
 function put(mat,color,g,wear=0){
  if(g.index)g=g.toNonIndexed()
  // Without a colour the shape brings its own.
  const p=g.attributes.position,n=p.count,own=color===null,colors=own?g.attributes.color.array:new Float32Array(n*3),uv=new Float32Array(n*2),s=1/grain[mat],a=new V(),b=new V(),c=new V()
  for(let i=0;i<n;i+=3){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2)
   normal.crossVectors(e1.subVectors(b,a),e2.subVectors(c,a)).normalize()
   const x=abs(normal.x),y=abs(normal.y),z=abs(normal.z),edge=wear&&g.userData.edge?.[i/3]?1+wear*(.65+.35*sin(a.z*170+a.y*230)):1
   col.set(color).multiplyScalar(edge)
   for(let k=0;k<3;k++){
    const q=k===0?a:k===1?b:c;if(!own)col.toArray(colors,(i+k)*3)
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
 const plate=(mat,color,points,width,{x=0,bevel=.0012,holes=[],wear=.5,roll=0,y=0}={})=>put(mat,color,turn(turn(slab(points,width,bevel,holes),0,-PI/2,0,roll?0:x),0,0,roll,roll?x:0,y),wear)
 // A cross-section, given as [x,y], drawn along the barrel.
 const beam=(mat,color,points,z0,z1,{bevel=.0012,holes=[],wear=.5}={})=>put(mat,color,turn(slab(points,z1-z0,bevel,holes),0,0,0,0,0,(z0+z1)/2),wear)
 const box=(mat,color,x,y,z,w,h,d,{r=.0012,rx=0,ry=0,rz=0,wear=.35}={})=>{r=min(r,w*.45,h*.45,d*.45);const g=edges(r>0?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d));put(mat,color,turn(g,rx,ry,rz,x,y,z),wear)}
 // Turned parts: a list of [z,r] along the axis.
 const lathe=(mat,color,points,{x=0,y=0,seg=36,rx=0,ry=0,rz=0,z=0,crease=.5}={})=>{let g=new T.LatheGeometry(points.map(([z,r])=>new T.Vector2(max(r,.00001),z)),seg);g=creased(g.toNonIndexed(),crease);g.rotateX(PI/2);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);put(mat,color,g)}
 const rod=(mat,color,x,y,z,r,l,{rx=0,ry=0,seg=20}={})=>{const c=min(r*.18,l*.2);lathe(mat,color,[[-l/2,0],[-l/2,r-c],[-l/2+c,r],[l/2-c,r],[l/2,r-c],[l/2,0]],{x,y,z,rx,ry,seg})}
 const tube=(mat,color,points,r,{seg=20,radial=10,closed=false}={})=>put(mat,color,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:new V(...p)),closed),seg,r,radial,closed))
 // A socket-head screw on a side: s is -1 on the left, 1 on the right.
 function screw(x,y,z,r=.0032,color=0x1d1e20){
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
 function* finish(){
  for(const [key,list] of bins){
   const [name,mat]=key.split('/');for(const g of list)for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k)
   const m=new T.Mesh(mergeGeometries(list),mats[mat]);m.userData.made=true;m.castShadow=!['smoke','lens','glow'].includes(mat);m.receiveShadow=mat!=='glow';if(mat==='smoke')m.renderOrder=1;if(mat==='lens')m.renderOrder=2;groups[name].add(m);yield
  }
  return root
 }
 return {root,groups,get at(){return at},put,plate,beam,box,lathe,rod,tube,screw,decal,part,finish,turn}
}
// Outline of a rounded slot from (a,y) to (b,y), leaning by k.
export const slot=(a,b,y,h,k=0,n=5)=>{const r=h/2,p=[];for(let i=0;i<=n;i++){const t=PI/2+PI*i/n;p.push([a+r+r*cos(t)+k*r*sin(t),y+r*sin(t)])}for(let i=0;i<=n;i++){const t=-PI/2+PI*i/n;p.push([b-r+r*cos(t)+k*r*sin(t),y+r*sin(t)])}return p}
export const ring=(x,y,r,n=20)=>Array.from({length:n},(_,i)=>[x+r*cos(i*2*PI/n),y+r*sin(i*2*PI/n)])
export const oct=(w,h,c,y=0)=>[[-w/2+c,y-h/2],[w/2-c,y-h/2],[w/2,y-h/2+c],[w/2,y+h/2-c],[w/2-c,y+h/2],[-w/2+c,y+h/2],[-w/2,y+h/2-c],[-w/2,y-h/2+c]]
// Corners of a profile rounded by r, so that plates look milled.
export function soft(points,r=.004,n=4){
 const out=[];points.forEach((p,i)=>{
  const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length],q=p[2]??r,la=hypot(a[0]-p[0],a[1]-p[1]),lb=hypot(b[0]-p[0],b[1]-p[1]),d=min(q,la*.45,lb*.45)
  if(d<.0002){out.push([p[0],p[1]]);return}
  const s=[p[0]+(a[0]-p[0])*d/la,p[1]+(a[1]-p[1])*d/la],e=[p[0]+(b[0]-p[0])*d/lb,p[1]+(b[1]-p[1])*d/lb]
  for(let k=0;k<=n;k++){const t=k/n,u=1-t;out.push([u*u*s[0]+2*u*t*p[0]+t*t*e[0],u*u*s[1]+2*u*t*p[1]+t*t*e[1]])}
 });return out
}
// ---- Shared parts ------------------------------------------------------
const black=0x222427,coal=0x17181a,gun=0x3a3c3f,tan=0xa07c50
export function rail(b,mat,color,z0,z1,y,{w=.021,x=0,roll=0}={}){
 const wall=[[-w/2+.003,-.004],[w/2-.003,-.004],[w/2-.003,-.0012],[w/2,.0012],[w/2-.0025,.0036],[-w/2+.0025,.0036],[-w/2,.0012],[-w/2+.003,-.0012]],lay=p=>p.map(([u,v])=>[x+u*cos(roll)-v*sin(roll),y+u*sin(roll)+v*cos(roll)])
 b.beam(mat,color,lay([[-w/2+.003,-.004],[w/2-.003,-.004],[w/2-.003,.0006],[-w/2+.003,.0006]]),z0,z1,{bevel:.0004})
 for(let z=z0+.0008;z+.0055<=z1;z+=.01)b.beam(mat,color,lay(wall),z,z+.0056,{bevel:.0006,wear:.75})
}
export function cartridges(b,mats,count,place,scale=1){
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
export function lower(b,color,{well=-.092}){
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
export function guard(b,mat,color,z0,z1,{w,h,c,y=0,rows=1,slotH=.0085,cant=0,step=.039}){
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
// Hold of both hands round a pistol grip leaning by its rake.
export const gripAxis=[0,.96,-.27]
// ---- The guns ----------------------------------------------------------
// Lit counter with seven-segment digits, or a loop when rounds never end.
export function counter(b,color,place){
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
function* carbon(b,mats){
 const c=0x2b2d30
 yield
 // Muzzle brake with ports, collar and barrel.
 b.lathe('steel',0x35373a,[[-.372,.006],[-.374,.0145],[-.372,.0168],[-.345,.0175],[-.3,.0175],[-.297,.0168]],{seg:44});b.lathe('polymer',0x030303,[[-.3735,.0068],[-.36,.0062],[-.36,.0001]],{seg:24})
 for(let i=0;i<6;i++){const a=i*PI/3+PI/6;b.box('polymer',0x040404,.0174*cos(a),.0174*sin(a),-.336,.0012,.0062,.036,{r:.0005,rz:a,wear:0});b.box('steel',0x55585c,.0172*cos(a),.0172*sin(a),-.336,.0008,.0078,.039,{r:.0003,rz:a})}
 b.lathe('knurl',0x2b2d30,[[-.297,.0168],[-.294,.0182],[-.279,.0182],[-.276,.0165]],{seg:44});b.lathe('steel',0x26282a,[[-.277,.0128],[-.24,.0128]],{seg:30})
 yield
 // Gas block above the barrel.
 b.lathe('steel',0x26282a,[[-.268,.0001],[-.268,.0052],[-.262,.0066],[-.235,.0066]],{y:.0265,seg:24});b.lathe('polymer',0x040404,[[-.2684,.0001],[-.2684,.0032]],{y:.0265,seg:16})
 guard(b,'carbon',0xb9bbc0,-.252,-.072,{w:.054,h:.072,c:.015,y:.006,slotH:.0072,step:.0435})
 b.beam('metal',c,oct(.0555,.0735,.0155,.006),-.256,-.249,{holes:[ring(0,0,.0135,24),ring(0,.0265,.0072,16)]})
 yield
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
 yield
 // Yellow counter, live with the magazine.
 b.plate('metal',0x3a3d41,soft([[-.03,-.0085],[-.03,.0145],[.0385,.0145],[.0385,-.0085]],.003),.003,{x:-.0283,bevel:.0008});b.plate('polymer',0x070706,soft([[-.0265,-.0055],[-.0265,.0115],[.035,.0115],[.035,-.0055]],.0015),.0012,{x:-.0296,bevel:0})
 const count=counter(b,'#ffcf3d',face=>{face.position.set(-.0304,.003,.0043);face.rotation.y=-PI/2})
 b.decal(.016,.0135,-.0281,.0205,.142,-1,(g,w,h)=>{g.lineJoin='round';g.fillStyle='#e8b625';g.strokeStyle='#e8b625';g.lineWidth=36;g.beginPath();g.moveTo(w/2,h*.13);g.lineTo(w*.9,h*.87);g.lineTo(w*.1,h*.87);g.closePath();g.fill();g.stroke();g.strokeStyle='#17150f';g.lineWidth=14;g.beginPath();g.moveTo(w/2,h*.17);g.lineTo(w*.86,h*.84);g.lineTo(w*.14,h*.84);g.closePath();g.stroke();g.fillStyle='#17150f';g.fillRect(w*.465,h*.38,w*.07,h*.26);g.fillRect(w*.465,h*.69,w*.07,h*.07)},256)
 const stripe=(g,w,h)=>{g.fillStyle='#e8b625';for(let k=0;k<7;k++){g.beginPath();g.moveTo(w*(k+.35)/7.5,0);g.lineTo(w*(k+.85)/7.5,0);g.lineTo(w*(k+.5)/7.5,h);g.lineTo(w*k/7.5,h);g.fill()}}
 const hazard=b.decal(.036,.0055,-.0212,.0345,.128,-1,stripe,256);hazard.rotation.set(0,-PI/2,0);hazard.rotateX(-PI/4)
 b.decal(.02,.005,-.0291,-.0225,-.046,-1,(g,w,h)=>{g.strokeStyle='#e8b625';g.lineWidth=20;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#e8b625';g.fillRect(w*.16,h*.36,w*.5,h*.28)},256)
 b.decal(.05,.014,-.0179,-.034,.143,-1,(g,w,h)=>{g.fillStyle='#d8d9d6';g.font='bold '+h*.24+'px Arial';g.fillText('SAFE',w*.05,h*.3);g.fillText('AUTO',w*.68,h*.3);g.fillStyle='#e0382c';g.fillRect(w*.42,h*.05,w*.13,h*.18);g.fillStyle='#aeb0ae';g.font=h*.17+'px Arial';g.fillText('CARBON-9  CAL 9 mm',w*.03,h*.9)})
 b.decal(.022,.02,-.0214,-.071,-.013,-1,(g,w,h)=>{g.strokeStyle='#0d0e0f';g.lineWidth=16;for(const k of [1,.62]){g.beginPath();g.moveTo(w/2,h*(.5-.4*k));g.lineTo(w*(.5+.42*k),h*(.5+.36*k));g.lineTo(w*(.5-.42*k),h*(.5+.36*k));g.closePath();g.stroke()}},256)
 yield;rail(b,'metal',coal,-.248,.176,.0455);peep(b,-.226,.0475,true,.0915);peep(b,.142,.0475,false,.0915)
 lower(b,c,{})
 const rounds=magazine(b,mats,{z:-.013,top:-.07,length:.15,lean:.05})
 yield
 // Angled foregrip.
 b.plate('polymer',0x1d1e20,soft([[-.246,-.031],[-.25,-.056],[-.238,-.062],[-.222,-.05],[-.17,-.055],[-.118,-.089],[-.104,-.09],[-.09,-.036],[-.09,-.031]],.005),.024,{bevel:.0028,wear:.15,holes:[soft([[-.152,-.043],[-.116,-.068],[-.106,-.043]],.004).reverse()]})
 for(let k=0;k<8;k++)b.box('polymer',0x141516,0,-.0535,-.216+k*.0058,.0246,.0025,.003,{r:.0006});b.screw(-.012,-.052,-.241,.0033);b.screw(.012,-.052,-.241,.0033);b.screw(-.012,-.079,-.109,.0033)
 yield
 // Folding hinge and skeleton stock.
 b.box('metal',coal,0,.002,.208,.044,.05,.018,{r:.004});b.rod('steel',0x303337,-.021,.002,.214,.0068,.052,{rx:PI/2});b.lathe('metal',coal,[[.214,.0001],[.214,.0205],[.222,.0205],[.224,.017],[.252,.017]],{y:.008})
 for(let k=0;k<4;k++)b.lathe('metal',0x35383b,[[.225+k*.006,.017],[.2262+k*.006,.0185],[.2285+k*.006,.0185],[.2297+k*.006,.017]],{y:.008})
 b.plate('polymer',0x232527,soft([[.246,-.014],[.25,.024],[.265,.033],[.4,.036],[.414,.03],[.418,.02],[.418,-.1],[.41,-.107],[.386,-.106],[.378,-.098],[.362,-.05],[.33,-.03],[.29,-.024]],.007),.03,{bevel:.005,wear:.18,holes:[soft([[.373,-.05],[.386,-.09],[.4,-.09],[.4,-.026],[.35,-.026]],.005).reverse()]})
 b.plate('polymer',0x2a2c2f,soft([[.262,.03],[.27,.0385],[.39,.041],[.398,.034],[.39,.016],[.27,.014]],.006),.036,{bevel:.006,wear:.15});b.plate('grip',0x111213,soft([[.416,.032],[.426,.03],[.43,.02],[.43,-.1],[.426,-.108],[.416,-.108]],.004),.031,{bevel:.003,wear:0})
 for(const s of [-1,1]){b.screw(s*.015,.004,.405,.005);b.screw(s*.0152,-.098,.402,.003)}
 yield
 // Handling.
 yield;hand(b,{at:[0,-.108,.146],U:gripAxis,A:[1,0,0],F:[0,-.27,-.96],ra:.0165,rf:.0265,elbow:[.12,-.33,.42],point:[[.029,-.076,.137],[.0285,-.066,.112],[.0215,-.067,.088],[.0105,-.073,.066],[-.002,-.075,.0585]]})
 yield;grab(b,[0,-.155,-.022]);yield;const held={at:[0,-.036,-.152],U:[0,-.05,-1],A:[-.35,-.94,0],F:[.94,-.35,0],ra:.048,rf:.034,elbow:[-.235,-.29,.13],wraps:[[-.1,2.1],[-.1,2.15],[-.1,2.1],[-.1,1.95]],thumb:[[-1.0,.02,.0],[-1.25,.04,.0],[-1.4,.062,-.002],[-1.5,.082,-.004]],wrist:[-.072,-.115,-.085]};b.part('left',()=>hand(b,held))
 return {rounds,count,work:{mag:[0,-.155,-.022],left:[0,-.036,-.152],handle:[-.041,.0275,-.062],pull:.05},travel:(g,k)=>{g.bolt.position.z=.05*k}}
}
// ---- The rack ----------------------------------------------------------
// Built in steps: the caller lets the page breathe at every yield. Only the
// chosen gun is made at once, the others by `rest` or when they are asked for.
export function* armory(chosen=0){
 const mats=surfaces(),rack=new T.Group(),list=guns.map(spec=>({...spec}))
 const makers={carbon,...builders},handy=o=>o.isMesh&&[mats.glove,mats.fabric,mats.skin,mats.nail].includes(o.material),started=[]
 // Work on gun `i`, in steps.
 function* shape(i){
  const spec=list[i],b=bench(mats)
  const more=yield* makers[spec.id](b,mats,spec),root=yield* b.finish();root.visible=false
  if(more.dot){const dot=new T.Mesh(new T.SphereGeometry(.0004,10,8),new T.MeshBasicMaterial({color:0xff2014}));dot.position.set(...more.dot);dot.renderOrder=3;b.groups[more.dotIn||'body'].add(dot)}
  root.traverse(o=>{if(handy(o))o.visible=handsOn})
  rack.add(root);if(b.groups.grab)b.groups.grab.visible=false;Object.assign(spec,more,{root,groups:b.groups})
 }
 function* steps(i){const job=started[i]??=shape(i);while(!list[i].root){job.next();yield}}
 function complete(i){for(const _ of steps(i));}
 let handsOn=true
 yield* steps(chosen)
 // A studio of soft lights that all the metal reflects.
 function studio(renderer){
  const s=new T.Scene(),lamp=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  const dome=new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;vec3 c=y>0.?mix(vec3(.46,.5,.54),vec3(.3,.42,.6),sqrt(y)):mix(vec3(.3,.29,.26),vec3(.12,.11,.09),sqrt(-y));gl_FragColor=vec4(c,1.);}'}));s.add(dome)
  lamp(0xfff1da,9,-5,9,3,7,4);lamp(0xdfeaff,4,-9,2,-3,2,7);lamp(0xffffff,3.4,8,4,4,3,5);lamp(0xffe2b8,2.6,2,7,-8,6,1.6)
  const p=new T.PMREMGenerator(renderer),t=p.fromScene(s,.025).texture;p.dispose();return t
 }
 const jet=print('jet'),fire=m=>new T.MeshBasicMaterial({map:m,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}),flash=new T.Group();flash.add(new T.Mesh(new T.PlaneGeometry(.26,.26),fire(print('star'))))
 for(const a of [0,PI/3,2*PI/3]){const m=new T.Mesh(new T.PlaneGeometry(.3,.13).translate(.13,0,0).rotateY(PI/2).rotateZ(a),fire(jet));flash.add(m)}
 // A round glow in the colour of the gun's own fire.
 const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);for(const [t,a] of [[0,1],[.16,.75],[.42,.24],[1,0]])q.addColorStop(t,`rgba(255,255,255,${a})`);g.fillStyle=q;g.fillRect(0,0,128,128);return new T.Mesh(new T.PlaneGeometry(.42,.42),fire(new T.CanvasTexture(c)))})();flash.add(halo)
 flash.visible=false;rack.add(flash)
 const lit=new T.PointLight(0xffb45a,0,1.2,1.6);rack.add(lit)
 let now=chosen
 function use(i){complete(i);now=i;list.forEach((g,k)=>{if(g.root)g.root.visible=k===i});const g=list[i];flash.position.set(0,0,g.muzzle-.012);lit.position.set(0,.05,g.muzzle+.02);lit.color.set(g.fire||0xffb45a);return g}
 function burst(){const g=list[now];flash.visible=true;flash.rotation.z=Math.random()*6.28;const f=new T.Color(g.fire||0xffffff);halo.visible=!!g.fire;halo.material.color.copy(f);if(g.fire)f.setRGB(f.r,f.g/.62,f.b/.2);for(const o of flash.children)if(o!==halo)o.material.color.copy(f);flash.scale.setScalar(g.flash*(.8+Math.random()*.45))}
 // Moving parts: `k` is the kick of the last shot, `cycle` runs 0 to 1 over
 // the working of a bolt. `reload` and `draw` run 0 to 1 over their time and
 // are -1 when nothing of the kind goes on; so does `twirl` for a knife.
 function pose(k,cycle,ammo,endless,{reload=-1,draw=-1,twirl=-1,show=0,t=0}={}){
  const g=list[now],m=g.groups,w=work(g);let rack=0
  if(w){
   const busy=reload>=0||draw>=0,p=reload>=0?reload:draw,path=reload>=0?w.reload:w.draw,hold=busy&&(reload>=0?p>.05&&p<.95:p<.9)
   m.grab.visible=hold;m.left.visible=!hold
   if(hold)m.grab.position.set(...reach(path,p))
   // The magazine goes with the hand from the catch until it clicks home.
   if(reload>.17&&reload<.63)m.mag.position.copy(m.grab.position);else m.mag.position.set(0,0,0)
   m.mag.rotation.x=reload>.22&&reload<.58?.3*sin(PI*(reload-.22)/.36)*(reload<.38?1:-.5):0
   rack=reload>=0?min(1,max(0,(reload-.785)/.065))*(reload<.868?1:max(0,1-(reload-.868)/.02)):draw>=0?min(1,max(0,(draw-.42)/.18))*(draw<.64?1:max(0,1-(draw-.64)/.03)):0
  }
  g.travel(m,max(k,rack),cycle);if(m.trigger)m.trigger.position.z=.004*min(1,k*2)
  if(g.rounds)g.rounds.count=endless||reload>.38?g.rounds.instanceMatrix.count:Math.ceil(g.rounds.instanceMatrix.count*ammo/g.size)
  g.count?.(endless?-1:ammo,g.size);g.live?.(m,t,{k,draw,twirl,show})
 }
 // Side views for the selection bar.
 // Used by bake.mjs to draw art/gun-*.webp.
 function portraits(renderer,scene,target){
  const W=560,H=240,rt=new T.WebGLRenderTarget(W,H,{samples:4,colorSpace:T.SRGBColorSpace}),pix=new Uint8Array(W*H*4),was=now,cam=new T.OrthographicCamera(),place=rack.parent;list.forEach((_,i)=>complete(i));return list.map((g,i)=>{
   use(i);const box=new T.Box3().setFromObject(g.root),hands=[];g.root.traverse(o=>{if(handy(o)){hands.push(o);o.visible=false}})
   const small=g.small,blade=g.blade;let length=small?.31:.95,mid=small?-.05:g.id==='carbon'?.028:-.005,y=small?-.07:g.id==='carbon'?-.05:-.035
   if(g.id==='gold'){length=.35;y=-.072}if(['dragon','storm'].includes(g.id)){length=1.04;mid=-.045}
   if(blade){g.root.rotation.set(0,0,0);length=.4;y=.045;mid=0}
   cam.left=-length/2;cam.right=length/2;cam.top=length/2*H/W;cam.bottom=-cam.top;cam.near=.01;cam.far=4;cam.position.set(-1.5,y+.18,mid-.12);cam.lookAt(0,y,mid);if(blade){cam.up.set(-1,0,0);cam.position.set(0,y,1.5);cam.lookAt(0,y,0);cam.up.set(0,1,0)}cam.updateProjectionMatrix()
   renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,pix);renderer.setRenderTarget(null)
   const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),img=x.createImageData(W,H);for(let r=0;r<H;r++)for(let q=0;q<W*4;q+=4){const s=(H-1-r)*W*4+q,d=r*W*4+q,a=pix[s+3];for(let k=0;k<3;k++)img.data[d+k]=a?min(255,pix[s+k]*255/a*1.25):0;img.data[d+3]=a}x.putImageData(img,0,0)
   for(const o of hands)o.visible=true;if(i===list.length-1){use(was);rt.dispose()}return c.toDataURL()
  })
 }
 use(chosen);return {rack,*rest(){for(let i=0;i<list.length;i++)yield* steps(i)},list,flash,lit,use,burst,pose,limbs(home,pull){const g=list[now];limbs(g.root,g.groups,home,pull)},studio,portraits,hands(on){handsOn=on;for(const g of list)g.root?.traverse(o=>{if(handy(o))o.visible=on})},get now(){return list[now]}}
}
