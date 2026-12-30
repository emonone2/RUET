import {hallX,hallKit,boundary} from './hall-district.js'
import {towerGate,wallReturn,copyShops} from './arch-site.js'
import {photocopy} from './copy-shops.js'
import {tinFence} from './tin-fence.js'
import {pondBank} from './pond.js'
import {memorial} from './landmarks.js'
import {roads,pond,waterTower} from './layout.js'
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
  const west=x===-82
  if(w>=21||w===10||west){
   for(let j=west?102:2;j<l;j+=5)box(0xffefb5,x+j*sin(a),.021,z+j*cos(a),.12,.013,2.2,0,a)
  }
  if(w===18&&!west||w>=21||w<4||(x===58&&z<=-82)||(z===-133&&u===58))continue
  for(let side of [-1,1])for(let j=1;j<l-1;j+=1.5){
   const dx=x+j*sin(a)+(w/2+.58)*side*cos(a),dz=z+j*cos(a)-(w/2+.58)*side*sin(a)
   if(west&&dz> -180||x===-75&&z>=-68&&u===-75)continue
   // Buses cross this edge between the garage apron and its access road.
   if(dx< -51&&dx> -59&&dz< -3.5&&dz> -18.6)continue
   // The administration parking apron opens directly onto the east fork.
   if(dx>2&&dx<28&&dz<-151&&dz>-187)continue
   if(dx< -3.3&&dx> -5&&Math.abs(dz-pond.z)<3.4)continue
   if(dx>60&&dx<97&&dz>-86&&dz<-78)continue
   if(dx< -3.3&&dx> -14.2&&dz<-77&&dz>-87)continue
   if(dx>8&&dx<33&&dz> -49&&dz< -39)continue
   if(dx> -17&&dx<5&&dz< -39&&dz> -63)continue
   if(dx>hallX(1)&&dx<hallX(9)&&dz< -376&&dz> -392)continue
   if(roads.some(([x1,z1,x2,z2,width])=>{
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
  const g=new T.BufferGeometry()
  g.setAttribute('laneData',new T.Float32BufferAttribute(lane,4))
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
  const m=new T.Mesh(g,name==='drive'?road:finish.walkway)
  m.receiveShadow=true;scene.add(m)
 }
 for(let side of [-1,1]){
  for(let x=14;x<104;x++)box(0xd3ab8b,side*x,.06,4.44,.999,.14,2.19)
  for(let i=0;i<(side>0?34:36);i++){
   let z=-4-i
   if(side<0&&z<=-7&&z>=-39||side>0&&z< -5&&z> -21)continue
   box(0xbb866e,9.81*side,.055,z,1.61,.14,.994)
   box(i%2?white:0x465357,9*side,.12,z,.22,.22,.997)
  }
 }
 // Concrete gullies and inspection covers on the main avenue.
 for(let s of [-1,1]){
  for(let z of [-9,-21,-34]){
   box(0x2e3231,8.56*s,.022,z,.51,.026,1.05)
   for(let j=-5;j<=5;j++)box(0x6b6f6e,8.56*s,.046,z+j*.091,.51,.033,.042)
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
 pondBank(kit)
 sportsField(hallKit(kit))
 // The western boundary steps out only around the residential district.
 function wall(xx,a,b){
  const len=a-b,z=(a+b)/2
  box(0xa45b45,xx,.8,z,.49,1.6,len);block(xx,z,.49,len,1.65)
  for(let k=a-4;k>b;k-=8)box(white,xx,.95,k,.67,1.95,.56)
 }
 wall(99,0,-460)
 const {academic,residential,turn}=boundary
 // Split at the tower gate. It ends where the west road broadens.
 wall(academic,0,towerGate.z+towerGate.half)
 wall(academic,towerGate.z-towerGate.half,-70)
 {
  const {z,east,west}=wallReturn,len=east-west,x=(east+west)/2
  box(0xa45b45,x,.8,z,len,1.6,.49);block(x,z,len,.49,1.65)
  box(white,east,.95,z,.67,1.95,.67)
 }
 for(const s of [-1,1]){
  const z=towerGate.z+s*towerGate.half
  box(white,academic,1.35,z,.8,2.7,.8);block(academic,z,.8,.8,2.7)
 }
 wall(residential,turn,-460)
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
 for(let s of [-1,1])box(steel,-20,.19,-473+s*.82,270,.1,.11)
 for(let i=-155;i<=115;i++)box(0x62473d,i,.076,-473,.25,.15,2.65)
}

function sportsField({box,block,rod,label}){
 // North sports field, gates and a steel canopy over the bleachers.
 const lawn=0x89ac4b
 for(let i=0;i<10;i++)box(i%2?lawn:0x87a749,46,.004,-418+i*6,42,.03,6)
 for(let side of [-1,1]){
  for(let post of [-3.74,3.74])box(white,46+post,1.27,-391+30*side,.115,2.56,.115)
  box(white,46,2.53,-391+30*side,7.59,.14,.14)
  box(white,46,.026,-391+30*side,42,.017,.097)
  box(white,46+21*side,.026,-391,.097,.017,60)
  box(white,46,.026,-391+22*side,21,.017,.09)
  for(let i of [-1,1])box(white,46+i*10.5,.026,-391+26*side,.09,.017,8)
 }
 box(white,46,.026,-391,42,.017,.09)
 for(let i=0;i<40;i++)box(white,46+5.3*cos(i*PI/20),.026,-391+5.3*sin(i*PI/20),.088,.017,.85,0,-i*PI/20)
 for(let i=0;i<6;i++)box(grey,71+i*.9,.23+i*.35,-391,1,.46+i*.025,25)
 box(0xcacfbf,73,5.81,-391,11.8,.16,26,0,0,-.14);block(73,-391,11.7,26,.25,5.8)
 for(let j=-12;j<=12;j+=4){
  rod(steel,[76,0,-391+j],[76,5.33,-391+j],.11)
  rod(steel,[68,6.36,-391+j],[76,5.33,-391+j],.079)
  rod(steel,[68,6.36,-391+j],[76,4.25,-391+j],.081)
  block(76,-391+j,.26,.26,5.35)
 }
 block(73.6,-391,5.75,25,2)
 for(let i=0;i<23;i++){
  const zz=-357-i*3
  if(Math.abs(zz+390)<5)continue
  box(brick,15,1.04,zz,.5,2.08,.57)
  box(brick,15,.334,zz-1.5,.31,.67,3)
  box(grey,15,.71,zz-1.5,.35,.084,3)
  box(steel,15,1.02,zz-1.5,.08,.062,3)
  box(white,15,2.13,zz,.57,.15,.69)
  box(steel,15,1.61,zz-1.5,.1,.12,3)
  for(let k=0;k<10;k++){
   const q=zz-k*.3
   rod(grey,[15,.71,q],[15,1.79,q],.023)
   for(let s of [-1,1])rod(grey,[15,1.79,q],[15,1.66,q+s*.15],.021)
  }
  block(15,zz-1.5,.57,3,2.09)
 }
 for(let side of [-1,1]){box(white,15,2,-390+side*4,1,4,.99);block(15,-390+side*4,1,1,4)}
 box(white,15,4.19,-390,1.41,.57,9.79);label(14.27,4.17,-390,6,.45,'RUET SPORTS FIELD','#3a4853',-PI/2)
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
