import * as T from 'three'
import {roomshell,view} from './roomshell.js'
import {courtyard,yards} from './court.js'
import {addaPlaces,addaSeats} from './charu-adda.js'
import {rooms,FLOOR,CEIL as TOP} from './rooms.js'
// Ground floors that can be entered. The buildings are made of solid boxes,
// so every room and doorway is cut out of them and what is left between two
// rooms is the wall. The rooms are then plastered, lit and furnished.
const {min,max,abs,floor,ceil,sign,PI}=Math,V=T.Vector3
const DOOR=2.3
// rooms: [x0,z0,x1,z1,kind]. doors: [x,z,the axis one walks along,length,width].
export const interiors=[
 {id:'cse',entrance:[80,-91],rooms:[
  [76.5,-99.5,83.5,-92.8,'hall'],[68.8,-102.4,91.2,-99.9,'corridor'],[68.8,-99.5,76.1,-92.8,'class'],[83.9,-99.5,91.2,-92.8,'lab'],
  [68.8,-111,79.6,-102.8,'class'],[80,-111,91.2,-102.8,'lab']],
  doors:[[80,-91.3,'z',3.4,2.2],[80,-99.7,'z',.9,3],[73.5,-99.7,'z'],[76.3,-95.5,'x'],[86.5,-99.7,'z'],[83.7,-95.5,'x'],[71.5,-102.6,'z'],[77.5,-102.6,'z'],[82.5,-102.6,'z'],[88.5,-102.6,'z']]},
 {id:'eee',entrance:[89.4,-146.5],rooms:[
  [90.5,-161.4,92.6,-131.6,'corridor'],[93,-161.4,96.6,-152,'circuits'],[93,-151.6,96.6,-142,'office'],[93,-141.6,96.6,-131.6,'class'],
  [66.6,-161.5,90.1,-157.8,'circuits'],[66.6,-135.2,90.1,-131.5,'class']],
  doors:[[90.1,-146.5,'x',1.5,2],[92.8,-156.5,'x'],[92.8,-146.5,'x'],[92.8,-136.5,'x'],[90.3,-159.5,'x'],[90.3,-133.5,'x'],[78.5,-157.3,'z',1.8],[78.5,-135.6,'z',1.6]]},
 {id:'architecture',entrance:[-108.5,-167.8],rooms:[
  [-119.6,-174.6,-112.2,-169.1,'studio'],[-111.8,-174.6,-105.2,-169.1,'hall'],[-104.8,-174.6,-98.4,-169.1,'office'],[-119.6,-166,-115.4,-151.7,'studio']],
  doors:[[-108.5,-168.6,'z',1.6,2],[-112,-171.5,'x'],[-105,-171.5,'x'],[-115.1,-158.5,'x',1.2]]},
 {id:'civil',entrance:[-65,-144.5],rooms:[
  [-72.6,-164.6,-66.7,-156,'class'],[-72.6,-155.6,-66.7,-148,'testing'],[-72.6,-147.6,-66.7,-141,'hall'],[-72.6,-140.6,-66.7,-132,'workshop'],[-72.6,-131.6,-66.7,-123.9,'class']],
  doors:[[-66.2,-144.5,'x',1.7,2],[-66.2,-160.5,'x',1.7],[-66.2,-127.5,'x',1.7],[-69.5,-155.8,'z'],[-69.5,-147.8,'z'],[-69.5,-140.8,'z'],[-69.5,-131.8,'z']]},
 {id:'mechanical',entrance:[20.5,-83.6],rooms:[
  [16.5,-92.2,24.5,-85,'hall'],[9.2,-95.2,52.8,-92.6,'corridor'],[9.2,-92.2,16.1,-85,'office'],[24.9,-92.2,38,-85,'workshop'],[38.4,-92.2,52.8,-85,'class'],
  [9.2,-102,30,-95.6,'workshop'],[30.4,-102,52.8,-95.6,'testing']],
  doors:[[20.5,-84,'z',2.6,2.2],[20.5,-92.4,'z',.9,3],[12.5,-92.4,'z'],[28.5,-92.4,'z'],[35.5,-92.4,'z'],[42.5,-92.4,'z'],[49.5,-92.4,'z'],[13.5,-95.4,'z'],[25.5,-95.4,'z'],[34.5,-95.4,'z'],[47.5,-95.4,'z']]},
 {id:'library',entrance:[-5.5,-271],rooms:[
  [-14.6,-288.8,6.4,-276.4,'reading'],[-21.6,-288.8,-15,-276.4,'stacks']],
  doors:[[-5.5,-274,'z',5.4,2.2],[-14.8,-280.5,'x'],[-14.8,-286.5,'x']]},
 {id:'zia',entrance:[-93.5,-271.5],rooms:[
  [-97.5,-279.5,-89,-273,'hall'],[-120.4,-282.4,-67.6,-279.9,'corridor'],
  [-120.4,-279.5,-113,-273,'dorm'],[-112.6,-279.5,-105.4,-273,'dorm'],[-105,-279.5,-97.9,-273,'dorm'],[-88.6,-279.5,-82,-273,'dorm'],[-81.6,-279.5,-75,-273,'dorm'],[-74.6,-279.5,-67.6,-273,'dorm'],
  [-120.4,-289,-107,-282.8,'dining'],[-106.6,-289,-98,-282.8,'dorm'],[-97.6,-289,-89,-282.8,'office'],[-88.6,-289,-80,-282.8,'dorm'],[-79.6,-289,-67.6,-282.8,'reading']],
  doors:[[-93.5,-272.2,'z',2,2.2],[-93.5,-279.7,'z',.9,3],[-116.5,-279.7,'z'],[-109.5,-279.7,'z'],[-101.5,-279.7,'z'],[-85.5,-279.7,'z'],[-78.5,-279.7,'z'],[-71.5,-279.7,'z'],
   [-117.5,-282.6,'z'],[-110.5,-282.6,'z'],[-102.5,-282.6,'z'],[-93.5,-282.6,'z'],[-84.5,-282.6,'z'],[-73.5,-282.6,'z']]},
 {id:'admin',entrance:[-28,-81.5],rooms:[
  [-36,-87.2,-29.3,-77,'hall'],[-66.2,-76.6,-29.3,-74.2,'corridor'],[-48,-87.2,-36.4,-77,'office'],[-66.2,-87.2,-48.4,-77,'reading'],
  [-41,-73.8,-29.5,-62.6,'office'],[-53.5,-73.8,-41.4,-62.6,'class'],[-66.2,-73.8,-53.9,-62.6,'lab']],
  doors:[[-28.9,-81.5,'x',1.7,2],[-28.9,-75.5,'x',1.7,1.6],[-32.5,-76.8,'z'],[-36.2,-82.5,'x'],[-42.5,-76.8,'z'],[-51.5,-76.8,'z'],[-61.5,-76.8,'z'],[-35.5,-74,'z'],[-46.5,-74,'z'],[-58.5,-74,'z']]},
 // The eight above are where the hostages are held. The ones below are open too.
 {id:'urp',entrance:[-58.93,-196.4],rooms:[
  [-62.2,-205.4,-55.6,-200.3,'hall'],[-70.2,-205.4,-62.6,-200.3,'studio'],[-55.2,-205.4,-51,-200.3,'office'],[-70.2,-211.1,-59.6,-205.8,'class'],[-59.2,-211.1,-51,-205.8,'lab']],
  doors:[[-58.93,-199.9,'z',1.3,2.2],[-62.4,-203,'x'],[-55.4,-203,'x'],[-60.95,-205.6,'z'],[-57.2,-205.6,'z']]},
 {id:'becm',entrance:[-58.93,-220.9],rooms:[
  [-62.2,-229.9,-55.6,-224.8,'hall'],[-70.2,-229.9,-62.6,-224.8,'class'],[-55.2,-229.9,-51,-224.8,'office'],[-70.2,-235.6,-59.6,-230.3,'testing'],[-59.2,-235.6,-51,-230.3,'lab']],
  doors:[[-58.93,-224.4,'z',1.3,2.2],[-62.4,-227.5,'x'],[-55.4,-227.5,'x'],[-60.95,-230.1,'z'],[-57.2,-230.1,'z']]},
 {id:'fluid',entrance:[22,-134],rooms:[
  [19.3,-145.3,24.7,-138.5,'hall'],[13.9,-145.3,18.9,-138.5,'pumps'],[25.1,-145.3,30.1,-138.5,'class']],
  doors:[[22,-138.05,'z',1.3,2.2],[19.1,-142,'x'],[24.9,-142,'x']]},
 {id:'cme',entrance:[27.6,-159.2],rooms:[
  [31,-156.55,40.7,-151.6,'chemistry'],[31,-151.2,40.7,-146.64,'class'],[31,-166.6,40.7,-161.85,'lab'],[31,-171.76,40.7,-167,'chemistry']],
  doors:[[34.38,-156.85,'z',.9,1.5],[39.54,-151.4,'z'],[34.38,-161.55,'z',.9,1.5],[39.54,-166.8,'z']]},
 {id:'heat',entrance:[18.886,-178.4],rooms:[
  [8.65,-185.8,16.4,-180.66,'workshop'],[16.8,-185.8,24.8,-180.66,'boiler'],[25.2,-185.8,33.85,-180.66,'class']],
  doors:[[18.886,-180.3,'z',1,1.4],[11.8,-180.3,'z',1,1.4],[25.98,-180.3,'z',1,1.4],[16.6,-183.3,'x'],[25,-183.3,'x']]},
 {id:'boiler',entrance:[33,-225.5],rooms:[
  [29.6,-236.6,36.4,-229.9,'hall'],[22.4,-236.6,29.2,-229.9,'workshop'],[36.8,-236.6,43.6,-229.9,'class'],[22.4,-244.1,35.2,-237,'boiler'],[35.6,-244.1,43.6,-237,'testing']],
  doors:[[33,-229.45,'z',1.3,2.2],[29.4,-233.5,'x'],[36.6,-233.5,'x'],[32,-236.8,'z',.9,1.8],[40,-236.8,'z']]},
 {id:'electronics',entrance:[82,-227],rooms:[
  [78.6,-237.6,85.4,-231.4,'hall'],[70.9,-237.6,78.2,-231.4,'circuits'],[85.8,-237.6,93.1,-231.4,'lab'],[70.9,-246.6,81.8,-238,'circuits'],[82.2,-246.6,93.1,-238,'class']],
  doors:[[82,-230.95,'z',1.3,2.2],[78.4,-234.5,'x'],[85.6,-234.5,'x'],[80.3,-237.8,'z'],[83.9,-237.8,'z']]},
 {id:'tower',entrance:[-21,-95.5],rooms:[
  [-25,-106,-17,-99.9,'hall'],[-32.1,-108.8,-9.9,-106.4,'corridor'],[-32.1,-106,-25.4,-99.9,'office'],[-16.6,-106,-9.9,-99.9,'class'],[-32.1,-118.1,-21.2,-109.2,'reading'],[-20.8,-118.1,-9.9,-109.2,'lab']],
  doors:[[-21,-99.45,'z',1.3,2.2],[-21,-106.2,'z',.9,3],[-28.5,-106.2,'z'],[-13.5,-106.2,'z'],[-26.5,-109,'z'],[-15.5,-109,'z']]},
 {id:'celab',entrance:[-58.1,-156.8],rooms:[
  [-64.6,-163.3,-57,-160,'testing'],[-56.6,-163.3,-51.6,-160,'office'],[-64.6,-129.2,-57,-125.9,'lab'],[-56.6,-129.2,-51.6,-125.9,'workshop']],
  doors:[[-58.1,-159.55,'z',.9,1.5],[-56.8,-161.6,'x',.9,1.3],[-58.1,-129.65,'z',.9,1.5],[-56.8,-127.6,'x',.9,1.3]]},
 {id:'east',entrance:[84,-165.5],rooms:[
  [81,-174.4,87.4,-169.9,'hall'],[65.4,-176.85,96.1,-174.8,'corridor'],[65.4,-174.4,72.8,-169.9,'class'],[73.2,-174.4,80.6,-169.9,'lab'],[87.8,-174.4,96.1,-169.9,'office'],[80.4,-185.85,96.1,-177.25,'circuits']],
  doors:[[84,-169.55,'z',1,2.2],[84,-174.6,'z',.9,3],[69,-174.6,'z'],[77,-174.6,'z'],[92,-174.6,'z'],[88,-177.05,'z',.9,1.8]]},
 {id:'institute',entrance:[39.5,-283.5],rooms:[
  [35.8,-297.6,43.2,-288.4,'hall'],[21.9,-292.8,35.4,-288.4,'lab'],[21.9,-297.6,35.4,-293.2,'class'],[43.6,-292.8,57.1,-288.4,'circuits'],[43.6,-297.6,57.1,-293.2,'class']],
  doors:[[39.5,-287.85,'z',1.1,2.1],[35.6,-290.6,'x'],[35.6,-295.4,'x'],[43.4,-290.6,'x'],[43.4,-295.4,'x']]},
 {id:'fitting',entrance:[34.5,-312.7],rooms:[
  [28,-323.1,37.6,-315.65,'workshop'],[18.4,-323.1,27.6,-315.65,'workshop']],
  doors:[[34.5,-315.45,'z',.9,2],[27.8,-319.4,'x',.9,1.8]]},
 {id:'welding',entrance:[-53,-283.6],rooms:[
  [-64.8,-290.6,-57,-281.9,'workshop'],[-64.8,-300.1,-57,-291,'workshop']],
  doors:[[-56.65,-284.2,'x',1,1.7],[-60.9,-290.8,'z',.9,2]]},
 {id:'canteen',entrance:[-25.77,-496.6],rooms:[
  [-41.6,-505.6,-34,-500.2,'kitchen'],[-33.6,-505.6,-11.8,-500.2,'canteen'],[-11.4,-505.6,-6.4,-500.2,'kitchen']],
  doors:[[-36.39,-499.9,'z',1,1.36],[-25.77,-499.9,'z',1,1.36],[-15.15,-499.9,'z',1,1.36],[-33.8,-503.4,'x',.9,1.3],[-11.6,-503.4,'x',.9,1.3]]}
]
for(const o of interiors)o.cuts=[...o.rooms.map(([a,b,c,d])=>[a,b,c,d,TOP+.12]),...o.doors.map(([x,z,way,long=.9,wide=1.5])=>way==='x'?[x-long/2,z-wide/2,x+long/2,z+wide/2,DOOR]:[x-wide/2,z-long/2,x+wide/2,z+long/2,DOOR])]
// The building whose rooms hold a point, for the marker and the small map.
export const indoors=(x,z)=>interiors.find(o=>o.cuts.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d))
const LOW=.03

// Split a box around a volume that is taken out of it.
function without(b,c){
 if(b[0]>=c[3]||b[3]<=c[0]||b[1]>=c[4]||b[4]<=c[1]||b[2]>=c[5]||b[5]<=c[2])return null
 const out=[],r=[...b],e=.004
 // From the top down, so that the storeys above stay in one piece.
 for(const k of [1,0,2]){
  if(r[k+3]>c[k+3]+e)out.push([...r].map((v,i)=>i===k?c[k+3]:v))
  if(r[k]<c[k]-e)out.push([...r].map((v,i)=>i===k+3?c[k]:v))
  r[k]=max(r[k],c[k]);r[k+3]=min(r[k+3],c[k+3])
 }
 return out
}
const split=(list,cuts)=>cuts.reduce((l,c)=>l.flatMap(b=>without(b,c)||[b]),list)

export function carve({batches,blockers,solid}){
 const cuts=interiors.flatMap(o=>o.cuts.map(([a,b,c,d,h],i)=>({c:[a,LOW,b,c,h,d],door:i>=o.rooms.length}))),m=new T.Matrix4()
 const hits=b=>cuts.filter(({c})=>b[0]<c[3]&&b[3]>c[0]&&b[1]<c[4]&&b[4]>c[1]&&b[2]<c[5]&&b[5]>c[2])
 // Most of the campus is nowhere near a room and is passed over quickly.
 const near=Array.from({length:6},(_,k)=>(k<3?min:max)(...cuts.map(o=>o.c[k])))
 const flat=Float64Array.from(cuts.flatMap(o=>o.c))
 const clear=(e,s)=>{for(let r=0;r<3;r++){const half=(abs(e[r])*s[0]+abs(e[4+r])*s[1]+abs(e[8+r])*s[2])/2;if(e[12+r]-half>=near[r+3]||e[12+r]+half<=near[r])return true}
  const x=e[12],y=e[13],z=e[14],a=(abs(e[0])*s[0]+abs(e[4])*s[1]+abs(e[8])*s[2])/2,b=(abs(e[1])*s[0]+abs(e[5])*s[1]+abs(e[9])*s[2])/2,d=(abs(e[2])*s[0]+abs(e[6])*s[1]+abs(e[10])*s[2])/2
  for(let i=0;i<flat.length;i+=6)if(x+a>flat[i]&&x-a<flat[i+3]&&z+d>flat[i+2]&&z-d<flat[i+5]&&y+b>flat[i+1]&&y-b<flat[i+4])return false
  return true}
 for(const {g,list} of batches.values()){
  if(!g.boundingBox)g.computeBoundingBox()
  const size=g.boundingBox.getSize(new V()).toArray(),cube=g.type==='BoxGeometry',tube=g.type==='CylinderGeometry',extra=[]
  for(let i=list.length-1;i>=0;i--){
   const [matrix,color,tag]=list[i],e=matrix.elements;if(tag||clear(e,size))continue
   const half=[0,1,2].map(r=>(abs(e[r])*size[0]+abs(e[4+r])*size[1]+abs(e[8+r])*size[2])/2),b=[0,1,2].map(r=>e[12+r]-half[r]).concat([0,1,2].map(r=>e[12+r]+half[r])),cut=hits(b)
   if(!cut.length)continue
   const square=[0,4,8].every(k=>[0,1,2].filter(r=>abs(e[k+r])>1e-4).length===1)
   let parts=null
   if(square&&cube)parts=split([b],cut.map(o=>o.c))
   else if(square&&tube){
    // Bars and rails are shortened along their own length only.
    const r=[0,1,2].find(r=>abs(e[4+r])>1e-4);parts=[b]
    for(const {c} of cut)parts=parts.flatMap(p=>{if(p[r]>=c[r+3]||p[r+3]<=c[r]||[0,1,2].some(k=>k!==r&&(e[12+k]<=c[k]||e[12+k]>=c[k+3])))return [p];const l=[];if(p[r+3]>c[r+3]+.02)l.push(p.map((v,k)=>k===r?c[r+3]:v));if(p[r]<c[r]-.02)l.push(p.map((v,k)=>k===r+3?c[r]:v));return l})
   }else if(cube&&abs(e[4])+abs(e[6])+abs(e[1])+abs(e[9])<1e-3){
    // A wall at an angle: whole above the opening, slices beside it below.
    const lx=Math.hypot(e[0],e[2]),lz=Math.hypot(e[8],e[10]),X=[e[0]/lx,e[2]/lx],Z=[e[8]/lz,e[10]/lz],W=size[0]*lx,D=size[2]*lz,H=max(...cut.map(o=>o.c[4])),n=ceil(D/.5),pieces=[]
    const piece=(u0,u1,v0,v1,y0,y1)=>{if(u1-u0<.01||y1-y0<.01)return;const u=(u0+u1)/2,v=(v0+v1)/2,q=matrix.clone(),k=q.elements;for(const r of [0,2]){k[r]*=(u1-u0)/W;k[8+r]*=(v1-v0)/D}k[5]*=(y1-y0)/(b[4]-b[1]);k[12]+=X[0]*u+Z[0]*v;k[14]+=X[1]*u+Z[1]*v;k[13]=(y0+y1)/2;pieces.push([q,color,tag])}
    if(b[4]>H)piece(-W/2,W/2,-D/2,D/2,max(b[1],H),b[4])
    let touched=false
    for(let i=0;i<n;i++){
     const v0=-D/2+D*i/n,v1=v0+D/n;let free=[[-W/2,W/2]]
     for(const {c} of cut){
      // The part of the opening that lies within this slice.
      let poly=[[c[0],c[2]],[c[3],c[2]],[c[3],c[5]],[c[0],c[5]]].map(([x,z])=>[(x-e[12])*X[0]+(z-e[14])*X[1],(x-e[12])*Z[0]+(z-e[14])*Z[1]])
      for(const [s,l] of [[1,v0],[-1,-v1]]){const o=[];for(let j=0;j<poly.length;j++){const p=poly[j],q=poly[(j+1)%poly.length],a=s*p[1]-l,g=s*q[1]-l;if(a>=0)o.push(p);if(a*g<0){const t=a/(a-g);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}poly=o;if(!poly.length)break}
      if(!poly.length)continue
      const a=min(...poly.map(p=>p[0])),g=max(...poly.map(p=>p[0]));if(a>=W/2||g<=-W/2)continue;touched=true
      free=free.flatMap(([l,r])=>a>=r||g<=l?[[l,r]]:[[l,a],[g,r]].filter(q=>q[1]>q[0]))
     }
     for(const [l,r] of free)piece(l,r,v0,v1,b[1],min(b[4],H))
    }
    if(!touched)continue
    list.splice(i,1);extra.push(...pieces);continue
   }else if(cut.some(({c})=>[0,1,2].every(k=>e[12+k]>c[k]-.05&&e[12+k]<c[k+3]+.05)))parts=[]
   if(!parts||parts.length===1&&parts[0]===b)continue
   list.splice(i,1)
   for(const p of parts){
    m.copy(matrix);const q=m.elements
    for(const [j,k] of [0,4,8].entries()){const r=[0,1,2].find(r=>abs(e[k+r])>1e-4),s=(p[r+3]-p[r])/(2*half[r]);q[k]*=s;q[k+1]*=s;q[k+2]*=s}
    for(let r=0;r<3;r++)q[12+r]=(p[r]+p[r+3])/2
    extra.push([m.clone(),color,tag])
   }
  }
  list.push(...extra)
 }
 // The same for what stops the player: on foot by plan, in flight by volume.
 const boxOf=b=>[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z],toBox=p=>new T.Box3(new V(p[0],p[1],p[2]),new V(p[3],p[4],p[5]))
 for(const flat of [true,false]){
  const list=flat?blockers:solid,extra=[]
  for(let i=list.length-1;i>=0;i--){
   const b=boxOf(list[i]),cut=hits(flat?[b[0],1,b[2],b[3],1.5,b[5]]:b);if(!cut.length)continue
   list.splice(i,1);extra.push(...split([b],cut.map(({c})=>flat?[c[0],-1,c[2],c[3],99,c[5]]:c)).filter(p=>!flat||p[3]-p[0]>.02&&p[5]-p[2]>.02).map(toBox))
  }
  list.push(...extra)
 }
}

// Wall paint above and below the line, and the floor tiles of each kind of room.
const coat={hall:[0xf1ead9,0x8fae9f],corridor:[0xf1ead9,0x8fae9f],class:[0xf3eedd,0x9db6c4],lab:[0xeef0ea,0x9aa8b8],circuits:[0xeef0ea,0x9aa8b8],testing:[0xeceade,0x93a49a],chemistry:[0xf2f2ea,0x9dbab4],office:[0xf4ecd8,0xb79f7d],studio:[0xf6f3ea,0xb5a695],workshop:[0xe9e6da,0x8b9a88],reading:[0xf5eedb,0xa98f6b],stacks:[0xf5eedb,0xa98f6b],dorm:[0xf0ecdd,0x9fb79a],dining:[0xf3ecd9,0xb59a7a],canteen:[0xf6efdc,0x8fb3ad],boiler:[0xeceade,0x93a49a],pumps:[0xeceade,0x86a2b4],kitchen:[0xf4f0e4,0xc9d2cf]}
const tiles={hall:0xcfc6b4,corridor:0xc3bdae,class:0xb8b3a6,lab:0xbcc3c6,circuits:0xbcc3c6,testing:0xa9a9a2,chemistry:0xc6ccc8,office:0xb99f7e,studio:0xc9c0ae,workshop:0x9b9c98,reading:0xb58f66,stacks:0xb58f66,dorm:0xc2b49d,dining:0xc9bda6,canteen:0xcbbfa9,boiler:0xa4a49d,pumps:0xa9adac,kitchen:0xc2c4be}

export function furnish({batches,blockers,solid,scene,special,add,block,lite},outside){
 let seed=71;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647},pick=a=>a[floor(rand()*a.length)]
 const shell=roomshell(special,lite),box=(c,x,y,z,w,h,d,ry=0)=>add(shell,c,x,y,z,w,h,d,0,ry,0),panes=[],m=new T.Matrix4()
 const wood=0x8a5f3a,dark=0x3a3532
 const world=rooms(interiors.map(o=>({id:o.id,cuts:o.cuts,rooms:o.rooms})),{scene,lite,blockers,solid,yards:yards.map(o=>({...o}))})
 for(const [n,o] of interiors.entries()){
  const home=world.houses[n],doors=o.cuts.slice(o.rooms.length),clear=(x,z,w,d,gap=n<8?1.45:.8)=>!doors.some(([a,b,c,e])=>x+w/2>a-gap&&x-w/2<c+gap&&z+d/2>b-gap&&z-d/2<e+gap)
  // Floor and lining of the doorways.
  for(const [i,[a,b,c,d]] of doors.entries()){
   const way=o.doors[i][2],x=(a+c)/2,z=(b+d)/2
   box(0xaaa597,x,FLOOR/2,z,c-a,FLOOR,d-b)
   for(const s of [-1,1]){
    if(way==='x')box(wood,x,DOOR/2,s<0?b+.03:d-.03,min(c-a,.7),DOOR,.06);else box(wood,s<0?a+.03:c-.03,DOOR/2,z,.06,DOOR,min(d-b,.7))
   }
   if((way==='x'?c-a:d-b)>2.5)for(const s of [-1,1])way==='x'?box(0xe9e2d0,x,DOOR/2,s<0?b-.06:d+.06,c-a,DOOR,.12):box(0xe9e2d0,s<0?a-.06:c+.06,DOOR/2,z,.12,DOOR,d-b)
   if((way==='x'?c-a:d-b)>2.5)box(0xe9e2d0,x,DOOR+.05,z,c-a+(way==='x'?0:.24),.1,d-b+(way==='x'?.24:0))
   if(way==='x')box(wood,x,DOOR-.03,z,min(c-a,.7),.06,d-b);else box(wood,x,DOOR-.03,z,c-a,.06,min(d-b,.7))
  }
  for(const [index,[x0,z0,x1,z1,kind]] of o.rooms.entries()){
   const room=home.rooms[index],w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,[upper,lower]=coat[kind],long=w>=d
   const put=(id,x,y,z,turn=0,more)=>world.put(room,id,x,y,z,turn,id==='compressor'?{tint:[.66,.56,.56],...more}:more)
   box(tiles[kind],cx,FLOOR/2,cz,w,FLOOR,d);box(0xf4f2ea,cx,TOP+.05,cz,w,.1,d)
   // Two beams carry the ceiling of a larger room.
   if(max(w,d)>6&&min(w,d)>3)for(const f of [-1,1])long?box(0xf1eee4,cx+f*w/6,TOP-.07,cz,.26,.15,d):box(0xf1eee4,cx,TOP-.07,cz+f*d/6,w,.15,.26)
   const walls=[]
   for(const [side,at,from,to] of [['z',z0,x0,x1],['z',z1,x0,x1],['x',x0,z0,z1],['x',x1,z0,z1]]){
    const inward=at===z0&&side==='z'||at===x0&&side==='x'?1:-1,gaps=doors.filter(([a,b,c,e])=>side==='z'?b<at&&e>at&&a<to&&c>from:a<at&&c>at&&b<to&&e>from).map(([a,b,c,e])=>side==='z'?[a,c]:[b,e]).sort((p,q)=>p[0]-q[0])
    const line=(c,u0,u1,y0,y1,t=.05,off=0)=>{if(u1-u0<.02)return;const u=(u0+u1)/2,v=at+inward*(t/2+off);side==='z'?box(c,u,(y0+y1)/2,v,u1-u0,y1-y0,t):box(c,v,(y0+y1)/2,u,t,y1-y0,u1-u0)}
    // Hang something on this wall: how far along, how high, facing the room.
    const hang=(id,u,y,more,off=.052)=>{const v=at+inward*off,turn=side==='z'?inward>0?0:PI:inward>0?PI/2:-PI/2;return side==='z'?put(id,u,y,v,turn,more):put(id,v,y,u,turn,more)}
    const runs=[];let u=from
    for(const [a,b] of gaps){runs.push([u,a]);line(upper,a,b,DOOR,TOP);u=b
     // The leaf stands open, folded back against the wall, with its panels and handle.
     if(b-a<1.9&&b+1.2<to){const e=b+b-a-.2;line(0x6d4a2f,b+.05,e,.09,DOOR-.08,.045,.05);for(const [y0,y1] of [[.3,1.02],[1.16,2.06]])line(0x7d5839,b+.2,e-.15,y0,y1,.012,.096);line(0xc8c6bd,e-.14,e-.1,1.04,1.1,.05,.096)}}
    runs.push([u,to])
    for(const [a,b] of runs){line(lower,a,b,FLOOR,1.15);line(upper,a,b,1.15,TOP);line(dark,a,b,FLOOR,.17,.062);line(0xe8e2d0,a,b,1.13,1.19,.062)}
    const mid=side==='z'?[cx,at-inward*1.3]:[at-inward*1.3,cz],open=outside(mid[0],mid[1]),wall={side,at,inward,runs,line,hang,open,holes:[]}
    walls.push(wall)
    // Windows on the outer walls, with a sill, a frame, a middle post and bars.
    if(open&&kind!=='corridor')for(const [a,b] of runs){const n=floor((b-a)/2.6);for(let i=0;i<n;i++){
     const c=a+(b-a)*(i+.5)/n,v=at+inward*.055;panes.push(m.makeScale(side==='z'?1.4:.012,1.1,side==='z'?.012:1.4).setPosition(side==='z'?c:v,1.75,side==='z'?v:c).clone());wall.holes.push(c)
     room.windows.push({x:side==='z'?c:at,z:side==='z'?at:c,nx:side==='z'?0:inward,nz:side==='z'?inward:0,size:1.54})
     for(const k of [-1,0,1])line(0xe9e7dd,c+k*.7-.03,c+k*.7+.03,1.17,2.33,.05,.05);for(const y of [1.17,2.3])line(0xe9e7dd,c-.73,c+.73,y,y+.06,.07,.05);line(0xe9e7dd,c-.7,c+.7,1.93,1.96,.045,.05);line(0xd9d4c6,c-.8,c+.8,1.13,1.17,.16,.05);for(let k=1;k<12;k++)line(dark,c-.7+k*.117,c-.69+k*.117,1.2,2.3,.01,.082);line(dark,c-.7,c+.7,1.55,1.57,.012,.082)
    }}
   }
   for(const [i,way] of home.doors.entries())if(way.rooms.length<2&&way.rooms[0]===room){const [a,b,c,e]=way.rect,x=o.doors[i][2]==='x';room.windows.push({x:x?(cx>(a+c)/2?x0:x1):(a+c)/2,z:x?(b+e)/2:(cz>(b+e)/2?z0:z1),nx:x?sign(cx-(a+c)/2):0,nz:x?0:sign(cz-(b+e)/2),size:3})}
   // Tube lights in rows, and fans where people sit.
   const nx=max(1,Math.round(w/3.4)),nz=max(1,Math.round(d/3.2))
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=x0+w*(i+.5)/nx,z=z0+d*(j+.5)/nz;put('tube',x,TOP-.002,z,long?0:PI/2,{k:[1,1.35,1.9],screen:-1})
    if(!lite&&['class','reading','dorm','studio','dining','office','lab','circuits','canteen','kitchen'].includes(kind)&&(i+j)%2===0&&w>3.4&&d>3.4)put('fan',x+(long?0:.95),TOP,z+(long?.95:0),rand()*6)
   }
   // One must be able to walk from every door of the room round what stands in
   // it: a thing that would close a way off is left out.
   const things=[],cell=.2,cw=ceil(w/cell),cd=ceil(d/cell),ways=doors.filter(([a,b,c,e])=>c>x0-.1&&a<x1+.1&&e>z0-.1&&b<z1+.1).map(([a,b,c,e])=>floor((min(z1-.45,max(z0+.45,(b+e)/2))-z0)/cell)*cw+floor((min(x1-.45,max(x0+.45,(a+c)/2))-x0)/cell))
   const reach=()=>{
    const no=new Uint8Array(cw*cd),e=.41,list=[ways[0]]
    for(let j=0;j<cd;j++)for(let i=0;i<cw;i++){const x=(i+.5)*cell,z=(j+.5)*cell;if(x<e||z<e||x>w-e||z>d-e)no[j*cw+i]=1}
    for(const [x,z,W,D,hard] of things)if(hard)for(let j=max(0,ceil((z-D/2-e-z0)/cell-.5));j<cd&&(j+.5)*cell<z+D/2+e-z0;j++)for(let i=max(0,ceil((x-W/2-e-x0)/cell-.5));i<cw&&(i+.5)*cell<x+W/2+e-x0;i++)no[j*cw+i]=1
    for(const k of ways)for(const a of [0,1,-1,cw,-cw])no[k+a]=no[k+a]&&a?no[k+a]:0
    no[ways[0]]=1;for(let h=0;h<list.length;h++)for(const a of [1,-1,cw,-cw]){const k=list[h]+a;if(k<0||k>=no.length||no[k])continue;no[k]=1;list.push(k)}
    const got=new Set(list);return ways.every(k=>got.has(k))?list.length:0
   }
   let freely=ways.length?reach():0
   const set=(x,z,W,D,h,draw,gap)=>{
    if(x-W/2<x0+.06||x+W/2>x1-.06||z-D/2<z0+.06||z+D/2>z1-.06||!clear(x,z,W,D,gap)||things.some(t=>abs(t[0]-x)<(t[2]+W)/2+.05&&abs(t[1]-z)<(t[3]+D)/2+.05))return null
    things.push([x,z,W,D,h>0]);if(h&&ways.length){const n=reach();if(n<freely-((W+.82)*(D+.82)/cell**2)-16){things.pop();return null}freely=n}
    const it=draw(x,z);if(h&&it)it.block=it.stop=block(x,z,W,D,h);return it
   }
   // A free stretch of wall, the solid walls first, for boards and cupboards.
   const stretch=(wide,low=true,only)=>{for(const q of [...walls].sort((a,b)=>a.open-b.open)){if(only&&!only(q))continue;for(const [a,b] of q.runs)for(let u=a+wide/2+.15;u<=b-wide/2-.15;u+=.25){if(!low&&q.holes.some(h=>abs(h-u)<wide/2+.8))continue;if((q.used||[]).some(([p,r])=>abs(p-u)<(r+wide)/2+.08))continue;return [q,u]}}return null}
   const use=(q,u,wide)=>{(q.used??=[]).push([u,wide])}
   const hangUp=(id,wide,y,only,more)=>{const s=stretch(wide,false,only);if(!s)return null;use(s[0],s[1],wide);return s[0].hang(id,s[1],y,more)}
   // Against the wall, its back to it.
   const along=(id,W,D,h,draw,only)=>{for(const q of [...walls].sort((a,b)=>a.open-b.open)){if(only&&!only(q))continue;for(const [a,b] of q.runs)for(let u=a+W/2+.12;u<=b-W/2-.12;u+=.3){
    const v=q.at+q.inward*(D/2+.07),[x,z]=q.side==='z'?[u,v]:[v,u],turn=q.side==='z'?q.inward>0?0:PI:q.inward>0?PI/2:-PI/2;if(h>1.1&&q.holes.some(c=>abs(c-u)<W/2+.72))continue
    const it=set(x,z,q.side==='z'?W:D,q.side==='z'?D:W,h,()=>draw?draw(x,z,turn):put(id,x,FLOOR,z,turn));if(it){use(q,u,W);return it}}}return null}
   // Something on top of something else, in the frame of what carries it.
   const on=(base,id,x,y,z,turn=0,more={})=>{const c=Math.cos(base.turn),s=Math.sin(base.turn);return put(id,base.x+x*c+z*s,FLOOR+y,base.z-x*s+z*c,base.turn+turn,{...more,on:base.it})}
   const stand=(id,x,z,turn,more)=>({it:put(id,x,FLOOR,z,turn,more),x,z,turn})
   const spare=(id,x,z,turn,r=.5,more)=>set(x,z,r,r,0,()=>put(id,x,FLOOR,z,turn,more),.5)
   const colours=[[.42,.62,.9],[.9,.45,.38],[.5,.78,.52],[.92,.78,.42],[.95,.95,.92]]
   const computer=(b,x,z,i)=>{const s=floor(rand()*4);on(b,'monitor',x,.752,z-.13,(rand()-.5)*.24,{screen:s,power:rand()<.86?1:0});on(b,'keys',x-.06,.752,z+.17,(rand()-.5)*.06);if(i!==false)on(b,rand()<.6?'tower':'tower2',x+(x<0?-.24:.24),.0,z-.08,0,{power:1})}
   const books=(x,y,z,turn,base)=>put('books',x,y,z,turn,{on:base,k:[.96,.94,.96]})
   const bookcase=(x,z,turn)=>{const it=put('bookshelf',x,FLOOR,z,turn),c=Math.cos(turn),s=Math.sin(turn);if(!lite||rand()<.4)for(const y of [.11,.39,.67,.96,1.28,1.66])for(const u of lite?[0]:[-.31,.29])if(rand()<.86)books(x+u*c+.05*s,FLOOR+y,z-u*s+.05*c,turn+(rand()-.5)*.04,it);return it}
   const desk=(x,z,turn,screen)=>{const b=stand('officedesk',x,z,turn);if(screen){on(b,'monitor',.38,.75,-.08,PI+.2,{screen:floor(rand()*4)});on(b,'keys',.36,.75,-.3,PI)}else on(b,'laptop',.2,.75,-.1,PI-.15,{screen:floor(rand()*4)});on(b,'books',-.55,.75,.12,PI,{k:[.6,.9,.9]});if(rand()<.6)on(b,'cup',-.18,.75,-.2);if(rand()<.5)on(b,'plant',.78,.75,.2,rand()*6,{k:[.7,.7,.7]});put('officechair',x-Math.sin(turn)*.72,FLOOR,z-Math.cos(turn)*.72,turn+(rand()-.5)*.7);return b.it}
   if(kind==='class'||kind==='studio'){
    // The board fills the end wall, with the teacher's table below it.
    const q=long?walls[2]:walls[0],r=[...q.runs].sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0],u=(r[0]+r[1])/2,face=long?PI/2:0,wide=long?d:w,deep=long?w:d,at=(f,v)=>long?[x0+f,z0+v]:[x0+v,z0+f],W=r[1]-r[0],two=W>5.2
    q.hang(kind==='class'?index%2?'blackboard':'blackboard2':'whiteboard',two?u-1.02:u,1.05,W<3.2?{k:[max(.5,W/3.3),1,1]}:undefined);if(two)q.hang('smartboard',u+1.62,1.12,{screen:0});q.hang('clock',u+(two?.72:0),2.5);use(q,u,two?5.3:3.2)
    const [lx,lz]=at(1.35,wide*.8),[tx,tz]=at(1.3,wide*.46);set(lx,lz,.75,.75,1,(x,z)=>put('lectern',x,FLOOR,z,face+PI))
    set(tx,tz,long?.75:1.3,long?1.3:.75,.8,(x,z)=>{const b=stand('table',x,z,face);on(b,'laptop',-.15,.8,.02,PI,{screen:2});on(b,'books',.36,.8,.05,1.2,{k:[.45,.9,.9]});return b.it},.7);const [hx,hz]=at(.72,wide*.46);put('schoolchair',hx,FLOOR,hz,face)
    if(deep>5)put('projector',...(([x,z])=>[x,TOP-.34,z])(at(min(3.2,deep*.45),wide/2)),face+PI),box(0xd9d9d4,...(([x,z])=>[x,TOP-.17,z])(at(min(3.2,deep*.45),wide/2)),.04,.34,.04)
    if(kind==='studio')for(let f=2.9;f<deep-.9;f+=2)for(let v=1.15;v<wide-.8;v+=2.35){const [x,z]=at(f,v),t=long?PI/2:0;set(x,z,long?.9:1.9,long?1.9:.9,.8,(x,z)=>{const b=stand('slab',x,z,t);on(b,pick(['laptop','laptop','books']),-.45,.78,0,(rand()-.5)*.5+PI,{screen:1});for(let k=0;k<3;k++)on(b,'carton',.1+k*.26,.78,-.1+rand()*.25,rand()*6,{k:[.35+rand()*.3,.3+rand()*.7,.35+rand()*.25]});if(rand()<.5)on(b,'cup',-.05,.78,.28);return b.it},1.1);for(const k of [-.5,.5]){const [cx,cz]=at(f+.72,v+k);spare('stool',cx,cz,rand()*6,.4,{tint:pick(colours)})}}
    else if((index+n)%3===1){
     // Long desks with benches.
     const c=max(1,floor((wide-.9)/1.95));for(let f=2.75;f<deep-.7;f+=1.28)for(let v=0;v<c;v++){const [x,z]=at(f,(wide-c*1.95)/2+(v+.5)*1.95),[bx,bz]=at(f+.5,(wide-c*1.95)/2+(v+.5)*1.95);set((x+bx)/2,(z+bz)/2,long?.95:1.55,long?1.55:.95,.8,()=>{const b={it:put('longtable',x,FLOOR,z,face,{k:[.84,1.34,.66]}),x,z,turn:face};put('longtable',bx,FLOOR,bz,face,{k:[.84,.8,.46]});if(rand()<.3)on(b,'books',(rand()-.5)*.9,.736,0,rand()*.6+PI,{k:[.25,.85,.9]});return b.it},.85)}
    }else for(let f=2.7;f<deep-.45;f+=.96)for(let v=.5;v<wide-.4;v+=.72){if(abs(v-wide/2)<.36)continue;const [x,z]=at(f,v);spare('armchair',x,z,face+PI+(rand()-.5)*.22,.6)}
    hangUp('noticeboard',1.5,1.2,w=>w!==q);hangUp('acunit',.95,2.45,w=>w!==q);spare('trash',...at(.4,wide-.45),0,.4)
   }else if(kind==='lab'){
    const rows=max(1,floor((d-1)/1.85)),cols=floor((w-1.1)/1.72),gz=d/rows
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
     const x=x0+(n>7&&w-cols*1.72<1.8?.14:(w-cols*1.72)/2)+(i+.5)*1.72,z=d<4.2&&rows<2?z0+.5:z0+gz*(j+.38);if(cols>4&&i===cols>>1)continue
     set(x,z,1.56,.8,.8,(x,z)=>{const b=stand('pcdesk',x,z,0);computer(b,-.38,0);computer(b,.38,0);return b.it},.95)&&[-.38,.38].forEach(s=>put(rand()<.7?'officechair':'schoolchair',x+s+(rand()-.5)*.1,FLOOR,z+.68+rand()*.14,PI+(rand()-.5)*.9))
    }
    const b=hangUp('whiteboard',2,1,null);along('rack',.68,1.3,1.95);if(index%2)along('printer3d',1.9,.78,.9,(x,z,t)=>{const b=stand('workbench',x,z,t);for(const u of [-.55,.1,.7])on(b,'printer3d',u,.87,0,0);return b.it});else along('copier',1.05,.62,1.15);hangUp('acunit',.95,2.42);hangUp('poster',1,1.5);hangUp('clock',.4,2.35)
   }else if(kind==='circuits'){
    // Instruments, motors under test and boards with parts on them.
    for(let z=z0+.95;z<z1-.5;z+=1.9)for(let x=x0+1.25;x<x1-1;x+=2.25)set(x,z,1.85,.85,.85,(x,z)=>{
     const b=stand('slab',x,z,0),k=floor(rand()*3);on(b,'psu',-.62,.78,-.14,(rand()-.5)*.2);on(b,'siggen',k===1?.2:-.15,.78,-.12,(rand()-.5)*.2);if(k!==1)on(b,'scope',.16,.78,-.08,.2);on(b,'circuit',.1,.78,.2,rand()*6);on(b,'multimeter',-.34,.78,.2,.3);if(k)on(b,k===1?'motor2':'motor',.62,.78,-.02,1.2+rand()*.6,{k:k===1?[.9,.9,.9]:[.62,.62,.62]});else on(b,'laptop',.6,.78,0,-.2,{screen:2});return b.it},1)&&[-.5,.45].forEach(s=>spare('stool',x+s,z+.72,rand()*6,.38,{tint:pick(colours)}))
    hangUp('panel',.7,1.05);hangUp('panel',.7,1.05);hangUp('powerbox',.6,1.2);hangUp('whiteboard',2,1);hangUp('poster',1,1.55);along('cabinet',.5,.56,1.4);along('cabinet',.5,.56,1.4);along('metalrack',.95,.62,1.9,(x,z,t)=>{const b=stand('metalrack',x,z,t);for(const y of [.43,.92,1.41])for(const u of [-.22,.2])on(b,pick(['carton','siggen','psu','motor2','toolchest']),u,y,0,rand()*.5,{k:[.62,.62,.62]});return b.it})
   }else if(kind==='boiler'||kind==='pumps'){
    // Tanks on cradles with their motors, and benches for the instruments.
    const big=kind==='boiler';let i=0
    for(let z=z0+1.5;z<z1-1;z+=big?2.5:2)for(let x=x0+(w<9?2.7:2.1);x<x1-1.3;x+=3.7)if(i++%3===2||!big&&i%2===0)set(x,z,1.95,.8,.9,(x,z)=>{const b=stand('workbench',x,z,0);on(b,'vice',-.66,.87,.16);on(b,'multimeter',-.1,.87,.1,.5);on(b,'motor2',.4,.87,-.05,1);on(b,'toolchest',.02,.17,0);return b.it})
     else set(x,z,big?2.9:2.1,big?1.3:.9,1.9,(x,z)=>put('compressor',x,FLOOR,z,0,{k:big?[2.15,2.1,2.3]:[1.55,1.5,1.6],tint:i%2?[.36,.5,.62]:[.5,.42,.4]}))
    along('compressor',1.35,.6,.95);along('motor',.5,.7,.5);along('motor',.5,.7,.5);along('gas',.45,.45,.65);along('gas',.45,.45,.65);along('cabinet',.5,.56,1.4);along('extinguisher',.34,.3,.5)
    hangUp('panel',.7,1.05);hangUp('panel',.7,1.05);hangUp('powerbox',.6,1.2);hangUp('poster',1,1.5);hangUp('clock',.4,2.35);hangUp('whiteboard',2,1.05)
   }else if(kind==='testing'||kind==='workshop'){
    // Lathes, drills, a compressor, work benches with vices, motors and racks.
    let i=index;for(let z=z0+1.3;z<z1-.8;z+=2.3)for(let x=x0+1.9;x<x1-1.1;x+=3)set(x,z,i%3===2?1.9:2,.85,1.15,(x,z)=>{
     const k=i++%3;if(k===2||kind==='testing'&&k===0){const b=stand('workbench',x,z,0);on(b,'vice',-.66,.87,.16,0);on(b,pick(['toolchest','motor']),.5,.87,-.04,.2+rand()*.3,{k:[.8,.8,.8]});on(b,'multimeter',-.1,.87,.1,.5);on(b,'motor2',.02,.87,-.2,1);if(rand()<.6)on(b,'carton',-.3,.2,0,.3);return b.it}
     return put('lathe',x,FLOOR,z,k?0:PI)})
    along('drillpress',.7,1.1,1.7);along('drillpress',.7,1.1,1.7);along('compressor',1.35,.6,.95);along('metalrack',.95,.62,1.9,(x,z,t)=>{const b=stand('metalrack',x,z,t);for(const y of [.43,.92,1.41])for(const u of [-.22,.2])on(b,pick(['carton','toolchest','motor2','motor']),u,y,0,rand()*.6,{k:[.58,.58,.58]});return b.it});along('locker',1.95,.5,1.8)
    along('motor',.5,.7,.5);hangUp('powerbox',.6,1.2);hangUp('poster',1,1.5);hangUp('clock',.4,2.35);hangUp(kind==='testing'?'blackboard2':'whiteboard',kind==='testing'?3.3:2,1.05);along('extinguisher',.34,.3,.5)
   }else if(kind==='chemistry'){
    for(let z=z0+1.5;z<z1-1.35;z+=2.4)for(let x=x0+1.35;x<x1-1.2;x+=3.1)set(x,z,2.3,.85,.9,(x,z)=>{const b=stand('labtable',x,z,0);on(b,'glassware',-.088,.887,-.17);on(b,'microscope',.72,.887,.17,.3);if(rand()<.6)on(b,'scope',-.8,.887,.2,.2);return b.it})&&[-.6,.5].forEach(s=>spare('stool',x+s,z+.75,rand()*6,.38,{tint:pick(colours)}))
    hangUp('chart',1.5,1.35);hangUp('whiteboard',2,1);hangUp('poster',1,1.5);along('cabinet',.5,.56,1.4);along('fridge',.88,.76,1.7);along('extinguisher',.34,.3,.5);along('gas',.45,.45,.6)
   }else if(kind==='stacks'||kind==='reading'){
    if(kind==='stacks'){for(let z=z0+1;z<z1-.7;z+=1.55)for(const x of [x0+1.62,x1-1.7])for(const s of [-.7,.7])set(x+s,z,1.38,.6,2,(x,z)=>bookcase(x,z,0),1.1);hangUp('clock',.4,2.3)}
    else{
     for(let x=x0+2.1;x<x1-1.4;x+=3.1)for(let z=z0+2.1;z<z1-1.1;z+=2.45)set(x,z,2.05,.9,.8,(x,z)=>{const b={it:put('longtable',x,FLOOR,z,0,{k:[1.1,1.37,1.32]}),x,z,turn:0};on(b,'books',-.6,.752,(rand()-.5)*.3,rand()*.8,{k:[.4,.9,.9]});if(rand()<.6)on(b,'laptop',.35,.752,.14,(rand()-.5)*.3,{screen:floor(rand()*4)});if(rand()<.5)on(b,'laptop',-.1,.752,-.2,PI+(rand()-.5)*.3,{screen:floor(rand()*4)});return b.it})&&[-.62,.02,.66].forEach(s=>{for(const k of [-1,1])put('schoolchair',x+s,FLOOR,z+k*.66,k>0?PI+(rand()-.5)*.5:(rand()-.5)*.5)})
     for(let i=0;i<7;i++)along('bookshelf',1.4,.6,2,bookcase,q=>!q.open||i<3);hangUp('clock',.4,2.3);hangUp('noticeboard',1.5,1.2);along('cooler',.34,.36,1.3)
    }
   }else if(kind==='dorm'){
    const shades=[[.72,.3,.3],[.34,.5,.72],[.46,.6,.36],[.82,.62,.34],[.6,.46,.7]]
    for(const s of [0,1])for(let z=z0+1.2;z<z1-1;z+=2.25){const x=s?x1-.62:x0+.62;set(x,z,1.05,2.05,.6,(x,z)=>put('bed',x,FLOOR,z,z<cz?PI:0,{tint:pick(shades)}))}
    along('table',1.2,.75,.8,(x,z,t)=>{const b=stand('table',x,z,t);on(b,'laptop',-.15,.8,.04,0,{screen:3});on(b,'books',.34,.8,-.1,0,{k:[.5,.9,.9]});on(b,'cup',-.42,.8,.1);put('plasticchair',x+Math.sin(t)*.72,FLOOR,z+Math.cos(t)*.72,t+PI+(rand()-.5)*.6);return b.it});along('locker',1.95,.5,1.8);along('table',1.2,.75,.8,(x,z,t)=>{const b=stand('table',x,z,t);on(b,'books',-.1,.8,-.1,0);on(b,'kettle',.38,.8,.05,1);put('schoolchair',x+Math.sin(t)*.68,FLOOR,z+Math.cos(t)*.68,t+PI+(rand()-.5)*.6);return b.it});hangUp('clock',.4,2.2);spare('trash',cx+.4,z0+.45,0,.4);hangUp('poster',1,1.5)
   }else if(kind==='kitchen'){
    // Stoves with their gas bottles, a work table, racks and the cold store.
    const cook=(x,z,t)=>{const b=stand('slab',x,z,t);on(b,'stove',-.42,.78,0);on(b,'kettle',-.58,.93,0,rand()*6,{k:[1.25,1.25,1.25]});on(b,'kettle',-.25,.93,0,rand()*6);for(let k=0;k<5;k++)on(b,'cup',.2+k%3*.16,.78,k>2?.16:-.06,rand()*6);on(b,'carton',.05,.03,0,.1,{k:[.9,.9,.9]});return b.it}
    for(let i=0;i<3;i++){along('slab',1.82,.82,.95,cook);along('gas',.45,.45,.65)}
    set(cx,cz+.2,1.95,1,.9,(x,z)=>{const b=stand('workbench',x,z,0);on(b,'kettle',-.6,.87,0,2);for(let k=0;k<8;k++)on(b,'cup',-.2+k%4*.17,.87,k>3?.16:-.1,rand()*6);on(b,'carton',.68,.87,0,.3,{k:[.8,.7,.8]});on(b,'carton',-.2,.17,0,.2);on(b,'toolchest',.5,.17,0,0,{k:[.9,.8,.9]});return b.it})
    for(let i=0;i<2;i++)along('metalrack',.95,.62,1.9,(x,z,t)=>{const b=stand('metalrack',x,z,t);for(const y of [.43,.92,1.41])for(const u of [-.24,0,.24])on(b,rand()<.5?'carton':'kettle',u,y,0,rand()*6,{k:rand()<.5?[.55,.7,.5]:[.7,.8,.5]});return b.it})
    along('fridge',.88,.76,1.7);along('fridge',.88,.76,1.7,(x,z,t)=>put('fridge',x,FLOOR,z,t,{tint:[.95,.6,.5]}));along('cabinet',.5,.56,1.4);along('extinguisher',.34,.3,.5);hangUp('clock',.4,2.3);hangUp('powerbox',.6,1.25);spare('trash',x1-.5,z1-.5,0,.45);spare('stool',x0+.6,z1-.6,1,.45)
   }else if(kind==='canteen'){
    // The counter with its glass cases at one end, tables with chairs along the room.
    const shades=[[.85,.25,.22],[.2,.42,.72],[.9,.9,.88],[.2,.55,.4]],case_=(x,z,t)=>{const b=stand('displaycase',x,z,t);for(const y of [.5,.75,1.04,1.33])for(const u of [-.4,-.14,.14,.4])rand()<.86&&on(b,rand()<.6?'cup':'carton',u,y,0,rand()*6,{k:rand()<.6?[1.15,1.15,1.15]:[.5,.4,.5]});return b.it}
    for(const [z,f] of [[cz-1.5,0],[cz+.95,1]])set(x0+1.25,z,.75,2.35,1.05,(x,z)=>{const b=stand('counter',x,z,PI/2);if(f){on(b,'kettle',-.75,1.05,0,1,{k:[1.2,1.2,1.2]});for(let k=0;k<6;k++)on(b,'cup',-.35+k%3*.16,1.05,k>2?.14:-.06,rand()*6);on(b,'carton',.7,1.05,0,.2,{k:[.8,.6,.7]})}else{on(b,'monitor',.5,1.05,-.05,PI+.1,{screen:3,k:[.8,.8,.8]});on(b,'books',-.1,1.05,0,0,{k:[.3,.8,.8]});on(b,'kettle',-.7,1.05,0,2)}return b.it},.5)
    for(let i=0;i<2;i++)along('displaycase',1.22,.66,1.85,case_,q=>!q.open);along('fridge',.88,.76,1.7);along('cooler',.34,.36,1.3);along('cooler',.34,.36,1.3)
    let i=0;for(let x=x0+3.7;x<x1-1.1;x+=2.5)for(const z of [z0+1.25,z1-1.35]){const t=shades[i++%4];set(x,z,1.25,.82,.8,(x,z)=>{const b=stand('table',x,z,0,{tint:i%2?[1,1,1]:[.72,.86,.95]});for(let k=0;k<4;k++)rand()<.75&&on(b,'cup',k%2?.3:-.3,.8,k>1?.17:-.17,rand()*6);if(rand()<.5)on(b,'kettle',0,.8,0,rand()*6);if(rand()<.3)on(b,'books',.05,.8,.05,1,{k:[.35,.8,.8]});return b.it},.7)&&[[-.32,-.66,0],[.32,-.66,0],[-.32,.66,PI],[.32,.66,PI]].forEach(([u,v,a])=>spare('plasticchair',x+u*1.05,z+v*(1+rand()*.12),a+(rand()-.5)*.5,.5,{tint:t}))}
    hangUp('smartboard',1.5,1.35,null,{screen:0,k:[.72,.78,1]});hangUp('noticeboard',1.5,1.2);hangUp('poster',1,1.45);hangUp('poster',1,1.45);hangUp('clock',.4,2.35);hangUp('camera',.3,2.5);along('extinguisher',.34,.3,.5);spare('trash',x1-.5,z1-.5,0,.45);spare('plant',x0+.5,z1-.45,1,.5,{k:[1.9,2,1.9]})
   }else if(kind==='dining'){
    for(let x=x0+1.5;x<x1-1;x+=2.35)for(let z=z0+1.4;z<z1-1;z+=2)set(x,z,2,1.5,.8,(x,z)=>{const b={it:put('longtable',x,FLOOR,z,0,{k:[1.08,1.37,1.25]}),x,z,turn:0};for(const s of [-1,1])put('longtable',x,FLOOR,z+s*.63,0,{k:[1.02,.8,.46]});for(let k=0;k<4;k++)on(b,'cup',-.7+k*.45,.752,k%2?.18:-.18,rand()*6);if(rand()<.6)on(b,'kettle',.1,.752,0,rand()*6);return b.it})
    along('fridge',.88,.76,1.7);along('cooler',.34,.36,1.3);hangUp('clock',.4,2.3);hangUp('noticeboard',1.5,1.2);spare('trash',x1-.5,z1-.5,0,.45)
   }else if(kind==='office'){
    for(let x=x0+(w<6?2.15:1.7);x<x1-1;x+=3.1)for(let z=z0+(d<5?2.2:1.75);z<z1-1;z+=2.7)set(x,z,1.95,1.9,.8,(x,z)=>desk(x,z,0,rand()<.6))&&[-.45,.45].forEach(s=>put('schoolchair',x+s,FLOOR,z+.95,PI+(rand()-.5)*.5))
    for(let i=0;i<4;i++)along('cabinet',.5,.56,1.4);along('bookshelf',1.4,.6,2,bookcase);along('copier',1.05,.62,1.15);along('cooler',.34,.36,1.3);hangUp('noticeboard',1.5,1.2);hangUp('acunit',.95,2.42);hangUp('clock',.4,2.35)
   }else if(kind==='hall'){
    const reception=(x,z,t)=>{const b=stand('counter',x,z,t);put('officechair',x-Math.sin(t)*.62,FLOOR,z-Math.cos(t)*.62,t);on(b,'monitor',-.45,1.05,-.05,PI+.2,{screen:3});on(b,'keys',-.45,1.05,-.22,PI,{k:[.9,1,.7]});on(b,'books',.6,1.05,0,0,{k:[.4,.9,.9]});on(b,'plant',.95,1.05,.05,0,{k:[.8,.8,.8]});return b.it};[[x0+1.15,cz,PI/2],[x1-1.15,cz,-PI/2],[x0+1.15,z1-1.4,PI/2],[x1-1.15,z1-1.4,-PI/2],[x0+1.15,z0+1.5,PI/2],[x1-1.15,z0+1.5,-PI/2],[cx,z0+1.15,0],[cx,z1-1.15,PI]].some(([x,z,t])=>set(x,z,abs(t)===PI/2?1.75:2.35,abs(t)===PI/2?2.35:1.75,1.05,()=>reception(x,z,t),.9))
    for(let i=0;i<4;i++)along('bench',1.25,.52,.5);for(const [x,z] of [[x0+.4,z0+.4],[x1-.4,z0+.4]])spare('plant',x,z,rand()*6,.5,{k:[1.9,2,1.9]})
    hangUp('noticeboard',1.5,1.2);hangUp('clock',.4,2.3);along('cooler',.34,.36,1.3);along('extinguisher',.34,.3,.5);hangUp('poster',1,1.45);hangUp('camera',.3,2.5)
   }else{
    // Corridor: notice boards, a fire extinguisher by the doors, a few benches.
    for(const q of walls)for(const [a,b] of q.runs)if(b-a>1.9&&max(w,d)>12&&(q.side==='z')===long){const u=(a+b)/2;if(!q.holes.some(h=>abs(h-u)<1.4)){q.hang(rand()<.7?'noticeboard':'poster',u,1.2);use(q,u,1.5)}if(!q.open&&rand()<.7)q.hang('extinguisher',a+.3,.75,undefined,.12)}
    for(let i=0;i<2;i++)if(min(w,d)>2)along('bench',1.2,.52,.5);hangUp('camera',.3,2.55);if(min(w,d)>2)along('trash',.5,.36,.55)
   }
  }
 }
 courtyard(world,{block,adda:addaPlaces,sitting:addaSeats})
 const sight=new T.InstancedMesh(new T.BoxGeometry(),view(),panes.length);panes.forEach((e,i)=>sight.setMatrixAt(i,e));sight.frustumCulled=false;sight.name='Room windows';scene.add(sight)
 return Object.assign(world,{list:interiors,cull(camera){sight.visible=!!world.state().home}})
}
