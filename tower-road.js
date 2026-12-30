import * as T from 'three'
import {car,motorcycle} from './street.js'
import {academicTower,me,cme,parkingTrees} from './layout.js'
import {utility} from './streetscape.js'
const {PI,sin,cos}=Math
const iron=0x635950,white=0xe2e0d5,blue=0x2374ad

// The three white letters rest on a maroon backing, tilted up towards the road.
function lawnLetters({add,box,block,shadeSpots}){
 const chars=[
  [[1.63,2.07],[1.63,1.48],[1.13,1.48],[1.13,1.61],[.53,1.61],[.53,.47],
   [1.13,.47],[1.13,.65],[1.63,.65],[1.63,.18],[1.57,.065],[1.39,0],[.24,0],[.07,.065],[0,.24],[0,1.83],[.07,2],[.24,2.07],[1.39,2.07],[1.57,2]],
  [[0,0],[0,2.07],[.64,2.07],[1.02,1.34],[1.4,2.07],[2.04,2.07],[2.04,0],
   [1.52,0],[1.52,1.19],[1.02,.43],[.52,1.19],[.52,0]],
  [[0,0],[0,2.07],[1.63,2.07],[1.63,1.59],[.52,1.59],[.52,1.26],[1.44,1.26],
   [1.44,.85],[.52,.85],[.52,.48],[1.63,.48],[1.63,0]]
 ]
 const q=new T.Quaternion().setFromEuler(new T.Euler(-1.06,-PI/2,0,'YXZ'))
 const {lettersX:x,z:mid}=cme
 for(const [i,points] of chars.entries()){
  const outline=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  const slab=new T.ExtrudeGeometry(outline,{depth:.37,bevelThickness:.019,bevelSize:.019,bevelSegments:1})
  const face=new T.ShapeGeometry(outline)
  const z=mid-2.875+[0,1.85,4.12][i]
  add(slab,0x38252b,x,-.175,z,1,1,1,q)
  add(face,0xfffaf2,x-.395*cos(1.06),-.175+.395*sin(1.06),z,1,1,1,q)
  const width=i===1?2.04:1.63
  box(0x38252b,x+1.59,.403,z+width/2,.36,.87,width-.022)
  for(const edge of [.12,width-.12])box(0x38252b,x+1.09,.21,z+edge,1,.5,.22,0,0,.5)
 }
 block(x+.82,mid,2.11,5.79,1.23)
 shadeSpots.push([x+.82,mid,5,9])
}
export function towerRoad(kit){
 const {add,cyl,round,stone,box,block,rod,label,shadeSpots,finish}=kit
 // Creased metal sheets in short, slightly overlapping sections.
 function hoarding(x,from,count){
  for(let j=0;j<count;j++){
   const z=from-j*2.64,a=x+.049*sin(j*31),h=1.58+.1*cos(j*1.7)
   box(iron,a,1,z+1.27,.073,2.04,.082)
   block(a,z,.18,2.64,h)
   const color=[0xafa79e,0x995f46,0xb2aea6,0x878b8f,0x9c9387][j%5]
   box(color,a,h*.5,z,.063,h,2.66)
   for(let k=0;k<16;k++)box(k%2?0x71635b:color,a,h*(k+.5)/16,z,.099,.057,2.66,0,0,.41)
  }
 }
 hoarding(6.46,-87.9,16)
 // Keep the south bank crossing open from the tower to the avenue.
 hoarding(-4.94,-110.4,3)
 hoarding(-4.94,-126.24,1)
 hoarding(-7.16,-132.03,4)
 // Return of the low corrugated shed on the west verge.
 box(0x756861,-8.09,1.91,-136,2.17,.14,10.86,0,0,.089)
 box(0x918779,-8.12,.91,-135.71,1.87,1.96,9.8)
 block(-8.12,-135.71,1.87,9.8,1.97)
 for(let i=0;i<9;i++){
  const z=-159.29-.81*i
  add(stone,i%3===0?0x9e9886:0xc8bfaa,-5.01,.52,z,.28,.147,.447,.11,i*.13,.06)
 }
 utility(kit,[[5.13,-86.31],[5.18,-103],[5.21,-119],[5.28,-136.3],[6.28,-148.76],[6.73,-172.66]])
 // The projecting blue balconies travel with the entire west tower.
 const balcony=academicTower.z+1.06
 for(let i=0;i<academicTower.floors;i++){
  const y=1.69+3.38*i
  box(white,-9.29,y,balcony,.69,3.41,4.1)
  box(0x284550,-8.91,y,balcony,.089,2.22,3.12)
  box(blue,-8.72,y-1.08,balcony,.31,.71,3.34)
  box(white,-8.78,y-1.49,balcony,.65,.23,4.24)
  for(const s of [-1,1])box(white,-8.78,y,balcony+s*1.71,.49,3.38,.27)
 }
 const depth=me.front-me.north,mid=(me.north+me.front)/2
 for(let i=0;i<me.floors;i++){
  const y=(i+.5)*me.storey
  // Recessed white metal frames, ventilation bars and the concrete
  // panel seams revealed by the upward sweep at frame 1149.
  add(finish.render,0xf9fcff,8.27,y,mid,.49,me.storey,depth)
  box(0xf2f1e8,8.016,y+1.57,mid,.19,.28,depth+.16)
  for(let j=0;j<11;j++){
   const z=me.north+(j+.5)*depth/11
   const size=i<2?1.87:1.48
   add(finish.render,0xf8f9fa,7.95,y,z-1.62,.31,3.38,i<2?.2:.52)
   box(0x284550,7.98,y,z,.168,1.74,size)
   for(const s of [-1,1]){
    box(white,7.88,y,z+s*size*.5,.14,1.88,.069)
    box(white,7.88,y+s*.896,z,.14,.074,size+.08)
   }
   box(white,7.88,y,z-.236,.1,1.74,.056)
   box(white,7.88,y+.472,z,.1,.047,size)
   box(0xaea99f,7.87,y+1.02,z,.35,.13,size+.24)
   for(let k=-5;k<=5;k++)box(iron,7.85,y-.21+k*.12,z-(i<2?0:.49),.052,.031,i<2?size:.47)
   if(i<2){
    for(let k=0;k<4;k++)box(0x9e988d,8.027,y+1.23,z-1.62+k*.81,.036,.57,.023)
    box(0xaaa29b,8.023,y+1.24,z,.049,.025,3.24)
   }
   if(j===1&&i>=3&&i<=6){
    for(let k=-2;k<=2;k++)box(0xe8edef,7.62,y,z+k*.354,.54,3.384,.098)
    if(i===3)box(0x898079,7.62,y-1.65,z,.84,.19,1.89)
   }
  }
 }
 block(8.22,mid,.58,depth,me.floors*me.storey)
 for(let j=0;j<6;j++){
  const z=-108.55-j*3.81
  if(Math.abs(z+122)<3.9)continue
  const size=1.08+.3*sin(j*5)
  for(let k=0;k<18;k++){
   const a=2.4*k,r=Math.sqrt(k/17)
   add(stone,k%4?0xcbb397:0xb8a387,-4.88+.78*r*cos(a),.42*(1-r),z+1.21*r*sin(a),size*.69,.1+.47*(1-r),.79,0,a)
  }
  block(-4.91,z,1.73,2.63,.86)
 }
 const x=-5.37
 box(0xf7c552,x,1.59,-107.32,2.16,1.29,.18)
 label(x,1.82,-107.22,1.42,.62,'!','#352217')
 label(x,1.31,-107.22,2,.34,'নির্মাণ কাজ চলছে','#352217')
 block(x,-107.32,2.16,.25,2.28)
 for(let s of [-1,1])box(iron,x+s*.8,.53,-107.32,.084,1.06,.073)
 // Dirt margin, new rebar mat and a construction board with a drawing of the tower.
 box(0xae9981,-5.73,.003,-90.36,3.81,.055,8.11)
 for(let i=0;i<24;i++)box(iron,-5.66,.067,-86.64-i*.319,3.62,.022,.024)
 for(let i=0;i<13;i++)box(iron,-3.92-i*.296,.084,-90.32,.023,.019,7.52)
 for(let s of [-1,1])box(iron,-5.52+s*1.44,1.97,-94.45,.12,3.94,.14)
 box(blue,-5.52,2.52,-94.45,3.54,3.28,.127)
 block(-5.52,-94.45,3.54,.14,4.17)
 label(-5.52,3.83,-94.37,3.18,.39,'RUET   •   ACADEMIC BUILDING','white')
 box(0xb0d6de,-5.52,2.71,-94.37,3.21,1.68,.035)
 for(let j=-1;j<=1;j++){
  box(white,-5.52+j*.55,2.67,-94.34,.52,1.52,.037)
  for(let k=0;k<8;k++)box(0x476c80,-5.52+j*.55,2.17+.153*k,-94.31,.41,.088,.027)
 }
 for(let j=0;j<5;j++)box(white,-5.67,1.74-j*.144,-94.37,2.27+.4*cos(j),.021,.026)
 // A shallow open drain, a row of utility covers and shaded paved parking.
 for(let i=0;i<19;i++){
  const z=-139.5-i*1.97
  if(Math.abs(z+155)<3.85)continue
  box(0x4e493d,-4.58,.08,z,.67,.056,1.97)
  for(let s of [-1,1])box(0x8c8880,-4.58+s*.346,.16,z,.092,.269,1.97)
  if(i%4===0)for(let j=-6;j<=6;j++)box(iron,-4.58,.297,z+j*.126,.82,.046,.052)
 }
 add(finish.render,0xb5a18c,17,.001,-172.84,17.47,.058,11.1)
 for(const [x,z] of parkingTrees){
  add(round,0xa05c3c,x,.22,z,1.32,.44,1.32)
  add(round,0xc08360,x,.441,z,1.35,.06,1.35)
  add(round,0x72543e,x,.48,z,1.18,.027,1.18)
  block(x,z,2.53,2.53,.51)
 }
 car(kit,18.7,-172.53,1.64,0x1e2331)
 car(kit,19.37,-175.77,1.67,0x432832)
 motorcycle(kit,9.05,-168.65,-.66,0x1486a9)
 for(let j=0;j<4;j++)motorcycle(kit,26.91,-165.21-j*1.16,-1.14,j%2?0x343634:0x315486)
 // Red bin in its steel cage, slim solar lamp and taped notices on the palm.
 const lamp=8.51,line=-157.17
 add(cyl,0xb9c0b4,lamp,3.15,line,.065,6.31,.065)
 block(lamp,line,.14,.14,6.31)
 box(0x4c5153,lamp,6.41,line,.98,.066,1.45,.17)
 for(let j=-3;j<=3;j++)box(0x294d69,lamp,6.45-.034*j,line+j*.196,.92,.022,.184,.17)
 rod(iron,[lamp,5.38,line],[lamp-1.16,6.19,line],.041)
 box(0x676b6d,lamp-1.34,6.17,line,.81,.103,.325,0,0,-.19)
 box(0xfdf6dc,lamp-1.34,6.11,line,.69,.049,.284,0,0,-.19)
 box(0xadaca1,6.53,.087,-169.22,1.3,.16,1.6)
 add(cyl,0xa43021,6.55,.61,-169.33,.318,.96,.318)
 add(cyl,0x632718,6.55,1.11,-169.33,.333,.067,.333)
 block(6.53,-169.22,1.21,1.47,1.21)
 for(let s of [-1,1]){
  box(iron,6.53+s*.51,1.16,-169.22,.054,.054,1.37)
  box(iron,6.53,1.16,-169.22+s*.67,1.06,.054,.054)
  for(let a of [-1,1])box(iron,6.53+s*.51,.62,-169.22+a*.67,.046,1.14,.046)
 }
 box(0xe7e4db,6.21,2.06,-161.51,.045,1.49,.46)
 kit.panel(6.183,2.06,-161.51,.45,1.46,(ctx,w,h)=>{
  ctx.fillStyle='#e0dfdc';ctx.fillRect(0,0,w,h)
  ctx.textAlign='center'
  for(let i=0;i<3;i++){
   const y=i*h/3
   ctx.fillStyle=['#565992','#ab5540','#377786'][i];ctx.fillRect(0,y,w,102)
   ctx.fillStyle='#faf5ee';ctx.font='68px UI';ctx.fillText(['RUET','CME','RUET'][i],w/2,y+81)
   ctx.fillStyle='#44444c'
   for(let j=0;j<7;j++)ctx.fillRect(w*.08,y+147+j*37,w*(.69+.13*cos(j*12.78)),10)
  }
 },-PI/2)
 // Stacked paving blocks beside the wet passage and parked motorcycles.
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)
  box(0x8d7e76,-2.48+.21*i,.078+j*.142,-70+i*.079,.205,.137,.38)
 block(-2.06,-69.84,1.06,.79,.61)
 add(round,0x646565,-1.08,.036,-68.3,1.13,.012,1.95)
 for(let j=0;j<3;j++)motorcycle(kit,2.55,-71.21+j*1.43,-1.07,[iron,0x8f2128,0x34436a][j])
 // Blue litter bin and low planted beds by the auditorium.
 add(cyl,0x245d99,50.63,.56,-40.51,.37,1.12,.37)
 add(cyl,blue,50.63,1.17,-40.51,.42,.13,.42)
 block(50.63,-40.51,.82,.82,1.21)
 for(let x of [45.5,50.5]){
  box(0xab7363,x,.096,-35.33,3.36,.192,1.05)
  box(0xd9bb9b,x,.19,-35.33,3.39,.057,1.09)
  box(0x7d6238,x,.22,-35.33,3.2,.04,.93)
  shadeSpots.push([x,-35.33,5,2.31])
 }
 lawnLetters(kit)
}
