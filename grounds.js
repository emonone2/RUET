import {hallX,hallKit,boundary} from './hall-district.js'
import {wallReturn,copyShops,westRoad} from './arch-site.js'
import {photocopy} from './copy-shops.js'
import {tinFence} from './tin-fence.js'
import {pondBank} from './pond.js'
import {soil} from './soil.js'
import {memorial} from './landmarks.js'
import {towerApron,roads,gateDrive,officeDrive,pond,waterTower,centralField,fieldEast} from './layout.js'
import * as T from 'three'
const white=0xf3f2e9,grey=0xb5b3ab,brick=0xa64532,steel=0x4a5451
const {PI,cos,sin,hypot}=Math
export function grounds(kit){
 const {finish,box,block,add,cyl,round,rod,label,shadeSpots,rand,pick,leaf,scene,road}=kit
 // One continuous road texture across each junction, with endpoint caps.
 verges(kit)
 const areas={drive:[],path:[]}
 for(const [x,z,u,v,w] of roads){
  const a=Math.atan2(u-x,v-z),l=hypot(x-u,z-v),path=w<=3
  const mx=(x+u)/2,mz=(z+v)/2
  const arr=path?areas.path:areas.drive
  arr.push([mx,mz,w,l+w*.32,a])
  const mouth=x===westRoad.mouth.x&&w===westRoad.mouth.width,west=mouth||x===westRoad.x&&w===westRoad.width
  if(w>=21||w===10||west&&!mouth){
   for(let j=west?92.5:2;j<l;j+=5)box(0xffefb5,x+j*sin(a),.021,z+j*cos(a),.12,.013,2.2,0,a)
  }
  if(gateDrive.some(([a,b])=>a===x&&b===z)||w===18&&!west||w>=21||w<4||(x===58&&z<=-82)||(z===-133&&u===58))continue
  for(let side of [-1,1])for(let j=1;j<l-1;j+=1.5){
   const dx=x+j*sin(a)+(w/2+.58)*side*cos(a),dz=z+j*cos(a)-(w/2+.58)*side*sin(a)
   if(west&&dz> -180||x===-75&&z>=-68&&u===-75)continue
   // The office drive has its own sheeting and planted edge.
   if(x===officeDrive.x)continue
   // The avenue widens to the sheet fence in front of the tower.
   if(dx<-3&&dx>-5.5&&dz<-90.5&&dz>-107.2)continue
   // Buses cross this edge between the garage apron and its access road.
   if(dx< -51&&dx> -59&&dz< -3.5&&dz> -18.6)continue
   // The administration parking apron opens directly onto the east fork.
   if(dx>2&&dx<28&&dz<-151&&dz>-187)continue
   if(dx< -3.3&&dx> -5&&Math.abs(dz-pond.z)<3.4)continue
   if(dx>60&&dx<97&&dz>-86&&dz<-78)continue
   if(dx< -3.3&&dx> -14.2&&dz<-77&&dz>-87)continue
   if(dx>8&&dx<33&&dz> -49&&dz< -39)continue
   if(dx> -17&&dx<5&&dz< -39&&dz> -63)continue
   // Hall Road has its own raised footpath and a sandy west edge.
   if(dz< -254.5&&dx<hallX(61)&&dx>hallX(-20)&&(w===7||z===-368||w===4&&dx>hallX(-3)&&dx<hallX(13.5)||z===-452&&dx<hallX(17)||dz< -300&&dz> -330&&dx>hallX(12)&&dx<hallX(17)))continue
   if(roads.some(([x1,z1,x2,z2,width])=>{
    // Most roads are far away.
    const r=width/2+.45;if(dx<x1-r&&dx<x2-r||dx>x1+r&&dx>x2+r||dz<z1-r&&dz<z2-r||dz>z1+r&&dz>z2+r)return false
    if(x1===x&&z1===z&&u===x2&&v===z2)return false
    const q=T.MathUtils.clamp(((dx-x1)*(x2-x1)+(dz-z1)*(z2-z1))/((x2-x1)**2+(z2-z1)**2),0,1)
    return hypot(dx-x1-q*(x2-x1),dz-z1-q*(z2-z1))<width/2+.45
   }))continue
   box(pick([0xbd8c70,0xad7860,0xc89779]),dx,.035,dz,1.26,.123,1.49,0,a)
   if(w>=5){
    const xx=dx-side*.515*cos(a),zz=dz+side*.515*sin(a)
    box(0xb5b3ab,xx,.061,zz,.188,.176,1.493,0,a)
    if(j%15===4){
     const gx=dx-side*.945*cos(a),gz=dz+side*.945*sin(a)
     box(0x25292b,gx,.022,gz,.4,.017,.83,0,a)
     for(let k=-4;k<=4;k++)box(steel,gx+k*.083*sin(a),.038,gz+k*.083*cos(a),.4,.019,.034,0,a)
    }
   }
   if(z<-300&&w===7)box(j%3===1?0xeaaaa0:brick,dx-side*.53*cos(a),.095,dz+side*.53*sin(a),.21,.22,1.49,0,a)
  }
 }
 // The kerb count varies with the road list. Continue from a fixed state so
 // moving a road never shifts the trees and props placed after it.
 kit.reseed(1932107031)
 for(const [name,list] of Object.entries(areas)){
  const pos=[],uv=[],lane=[],indices=[]
  for(const [x,z,w,l,a] of list){
   const i=pos.length/3
   for(let [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
    let X=x+cos(a)*w*u/2+sin(a)*l*v/2,Z=z-sin(a)*w*u/2+cos(a)*l*v/2
    lane.push(w*u/2,w/2,l*v/2,l/2)
    pos.push(X,name==='path'?.003:.012,Z);uv.push(X/(name==='path'?3.45:11),Z/(name==='path'?3.45:11))
   }
   indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  // Rounded mouth where the Administration drive leaves the avenue.
  if(name==='drive')for(let i=0;i<=12;i++){
   const t=i/12,w=1.8+1.1*(1-Math.sqrt(1-t*t)),X=-5.2+1.9*t,z=-89.75
   for(const s of [-1,1]){
    lane.push(s*w,w,0,2);pos.push(X,.0135,z+s*w);uv.push(X/11,(z+s*w)/11)
   }
   if(i){const k=pos.length/3-4;indices.push(k,k+1,k+2,k+1,k+3,k+2)}
  }
  if(name==='drive')towerApron.outer.forEach((outer,i)=>{
   for(const [X,Z] of [outer,towerApron.inner[i]]){
    lane.push(0,3,0,20);pos.push(X,.0132,Z);uv.push(X/11,Z/11)
   }
   if(i){const k=pos.length/3-4;indices.push(k,k+1,k+2,k+1,k+3,k+2)}
  })
  const g=new T.BufferGeometry()
  g.setAttribute('laneData',new T.Float32BufferAttribute(lane,4))
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
  const m=new T.Mesh(g,name==='drive'?road:finish.walkway)
  m.receiveShadow=true;scene.add(m)
 }
 for(let side of [-1,1]){
  for(let x=side<0?17:15;x<104;x++)box(0xd3ab8b,side*x,.06,4.44,.999,.14,2.19)
  for(let i=0;i<(side>0?34:36);i++){
   let z=-4-i
   if(side<0&&z>=-39||side>0&&z< -5&&z> -21)continue
   box(0xbb866e,9.81*side,.055,z,1.61,.14,.994)
   box(i%2?white:0x465357,9*side,.12,z,.22,.22,.997)
  }
 }
 // Concrete gullies and inspection covers on the main avenue.
 for(let s of [-1,1]){
  for(let z of [-9,-21,-34]){
   const x=s<0?z===-9?-15.1:-17.1:8.56
   box(0x2e3231,x,.022,z,.51,.026,1.05)
   for(let j=-5;j<=5;j++)box(0x6b6f6e,x,.046,z+j*.091,.51,.033,.042)
  }
  for(let z of [-7,-26,-38]){
   const x=s*7.21
   add(cyl,0x423e3a,x,.031,z,.425,.027,.425)
   add(round,0x66635c,x,.049,z,.361,.022,.361)
   for(let j=-3;j<=3;j++)box(0x474a45,x+j*.076,.065,z,.032,.015,.56-.051*Math.abs(j))
  }
 }
 for(let x=-176;x<178;x+=7){
  for(let offset of [-6.2,6.2])box(0xd4ccaf,x,.019,18.5+offset,3,.011,.099)
 }
 // Driveway, seating and forecourt details.
 box(0xb0a397,80.5,.018,-266,34,.074,20)
 for(let [x,z] of [[-6,-141],[-9.9,-177],[-36,-140],[-37.4,-158],[51,-56],[-22,-260],[27,-37],[40,-37]]){
  for(let i=0;i<4;i++)box(0x88482d,x,.55,z+i*.16,3,.12,.145)
  for(let a of [-1,1])box(white,x+a,.23,z+.25,.29,.58,.62)
  block(x,z+.23,3,.61,.62)
 }
 memorial(kit)
 // Tall slender cross-braced columns under the cylindrical water tank.
 const {x:tx,z:tz}=waterTower
 for(let i=0;i<10;i++){
  const a=i*PI/5,x=tx+3.45*cos(a),z=tz+3.45*sin(a)
  rod(white,[x,0,z],[x,15,z],.208);block(x,z,.45,.45,15)
  for(let j=0;j<4;j++){
   let xx=tx+3.45*cos(a+PI/5),zz=tz+3.45*sin(a+PI/5)
   rod(grey,[x,j*3.65+.2,z],[xx,j*3.65+.2,zz],.102)
   rod(white,[x,j*3.65+.2,z],[xx,j*3.65+3.85,zz],.073)
  }
 }
 for(let [r,y,h,c] of [[4.28,14.75,.41,grey],[4.55,16.94,4.06,white],[4.69,19.03,.23,0x685b51]])add(round,c,tx,y,tz,r,h,r)
 for(let y of [15.42,17.67,18.84])add(round,0xc2c0b6,tx,y,tz,4.59,.128,4.59)
 for(let j=0;j<32;j++){
  const a=j*PI/16,b=(j+1)*PI/16
  const point=(t,h)=>[tx+4.41*cos(t),h,tz+4.41*sin(t)]
  rod(steel,point(a,19.1),point(a,20.08),.029)
  for(let y of [19.55,20.08])rod(steel,point(a,y),point(b,y),.026)
 }
 for(let s of [-1,1])rod(steel,[tx+s*.39,0,tz+4.73],[tx+s*.39,20,tz+4.73],.043)
 for(let y=.35;y<20;y+=.329)rod(steel,[tx-.39,y,tz+4.73],[tx+.39,y,tz+4.73],.029)
 block(tx,tz,8.8,8.8,4.8,14.45)
 pondBank(kit);soil(kit)
 sportsField(hallKit(kit))
 // The western boundary steps out only around the residential district.
 function wall(xx,a,b){
  const len=a-b,z=(a+b)/2
  box(0xa45b45,xx,.8,z,.49,1.6,len);block(xx,z,.49,len,1.65)
  for(let k=a-4;k>b;k-=8)box(white,xx,.95,k,.67,1.95,.56)
 }
 const {residential,turn,north}=boundary
 wall(99,0,north)
 {
  const {z,east,west}=wallReturn,len=east-west,x=(east+west)/2
  box(0xa45b45,x,.8,z,len,1.6,.49);block(x,z,len,.49,1.65)
  box(white,east,.95,z,.67,1.95,.67)
 }
 wall(residential,turn,north)
 // The same outer line carries on south to the highway frontage.
 wall(residential,0,turn)
 tinFence(kit)
 const [left,right]=copyShops.opening,roadside=-93
 for(const [a,b] of [[residential,left],[right,roadside]]){
  box(0xa45b45,(a+b)/2,.8,turn,b-a,1.6,.49);block((a+b)/2,turn,b-a,.49,1.65)
 }
 for(let x=residential;x<roadside;x+=8)if(x<left||x>=right)box(white,x,.95,turn,.56,1.95,.67)
 for(const x of [left,roadside])box(white,x,.95,turn,.56,1.95,.67)
 photocopy(kit)
 for(let s of [-1,1])box(steel,-20,.19,north-14+s*.82,270,.1,.11)
 for(let i=-155;i<=115;i++)box(0x62473d,i,.076,north-14,.25,.15,2.65)
}

function sportsField({box,add,finish,block,rod,label}){
 // Central field: nothing but mown grass inside the fence. Narrow rows follow
 // the slanting road at the south-east corner.
 const {west,south,north}=centralField,left=west+57
 for(let z=south,i=0;z>north;i++){
  const deep=z>-353?1:Math.min(5.5,z-north),east=fieldEast(z-(z>-353?0:deep/2))+57
  const band=z>-353?Math.floor((south-z)/5.5):i
  add(finish.turf,0xffffff,(left+east)/2,.004,z-deep/2,east-left,.03,deep)
  z-=deep
 }
 // Brick piers with pale caps and a railing, set back behind the trees. The gap
 // at -390 is the second way in.
 const fence=(x,zz)=>{
  box(0x9c4a38,x,.95,zz,.46,1.9,.46);box(grey,x,1.95,zz,.6,.12,.6);block(x,zz,.5,.5,2)
 }
 for(let i=0;i<=38;i++){
  const zz=-332-i*3
  fence(20,zz)
  if(i===38||i===19)continue
  box(0x9c4a38,20,.34,zz-1.5,.26,.68,3);box(grey,20,.71,zz-1.5,.32,.07,3)
  for(const y of [.95,1.62])box(steel,20,y,zz-1.5,.06,.05,3)
  for(let k=1;k<11;k++)rod(steel,[20,.71,zz-k*.273],[20,1.78,zz-k*.273],.019)
  block(20,zz-1.5,.4,3,1.9)
 }
}

// Scatter along actual road segments so diagonal lanes get the same treatment.
// This uses a separate seed and has no effect on map or collision geometry.
function verges({add,special,lite}){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([
  -.5,0,0, -.14,.07,-.19, .27,.04,-.14, .5,.03,0, .22,.02,.19, -.19,.05,.15, 0,.11,0
 ],3))
 g.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);g.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 mat.userData.range=lite?19:34;special.set(g,mat)
 let seed=447
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const hues=[0xbb803e,0x856237,0x988443,0x956d47,0xbb9949,0x856e49,0x908364]
 for(const [x,z,u,v,w] of roads){
  if(w<4||w>19)continue
  const length=hypot(x-u,z-v),a=(u-x)/length,b=(v-z)/length
  for(let i=1;i<length-1;i+=.4+2.64*rand()){
   const side=rand()<.5?-1:1
   for(let k=0;k<6;k++){
    const t=i+1.3*rand(),q=side*(w/2-.12-1.19*rand()**3)
    const c=hues[Math.floor(rand()*hues.length)],r=.063+.104*rand()
    add(g,c,x+a*t+b*q,.017+rand()*.003,z+b*t-a*q,r,r,.92*r,0,rand()*6.28)
   }
  }
 }
}
