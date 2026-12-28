import * as T from 'three'
import {car,motorcycle} from './street.js'
import {utility} from './streetscape.js'
const {PI,sin,cos}=Math
const iron=0x635950,white=0xe2e0d5,blue=0x2374ad

// The three white letters rest on a maroon backing, tilted up towards the road.
function lawnLetters({add,box,block,shadeSpots}){
 const chars=[
  [[1.63,2.07],[1.63,1.48],[1.13,1.48],[1.13,1.61],[.53,1.61],[.53,.47],
   [1.13,.47],[1.13,.65],[1.63,.65],[1.63,0],[0,0],[0,2.07]],
  [[0,0],[0,2.07],[.64,2.07],[1.02,1.34],[1.4,2.07],[2.04,2.07],[2.04,0],
   [1.52,0],[1.52,1.19],[1.02,.43],[.52,1.19],[.52,0]],
  [[0,0],[0,2.07],[1.63,2.07],[1.63,1.59],[.52,1.59],[.52,1.26],[1.44,1.26],
   [1.44,.85],[.52,.85],[.52,.48],[1.63,.48],[1.63,0]]
 ]
 const q=new T.Quaternion().setFromEuler(new T.Euler(-1.05,-PI/2,0,'YXZ'))
 for(const [i,points] of chars.entries()){
  const outline=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  const slab=new T.ExtrudeGeometry(outline,{depth:.37,bevelThickness:.019,bevelSize:.019,bevelSegments:1})
  const face=new T.ShapeGeometry(outline)
  const z=-162.23+[0,1.85,4.12][i]
  add(slab,0x502c33,7.04,.06,z,1,1,1,q)
  add(face,0xfff9df,7.04-.395*cos(1.05),.06+.395*sin(1.05),z,1,1,1,q)
 }
 box(0x724039,7.95,.26,-159.35,1.47,.52,5.14)
 block(7.77,-159.35,2.11,5.84,1.17)
 shadeSpots.push([7.39,-159.35,5,9])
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
 hoarding(-4.94,-110.4,7)
 hoarding(-7.16,-132.03,4)
 utility(kit,[[5.13,-86.31],[5.18,-103],[5.21,-119],[5.28,-136.3],[5.29,-154.17],[5.17,-171]])
 // Blue balcony returns on the white west tower and the grid of the unfinished east wing.
 for(let i=0;i<9;i++){
  const y=1.69+3.38*i
  box(white,-9.29,y,-96.94,.69,3.41,4.1)
  box(0x284550,-8.91,y,-96.94,.089,2.22,3.12)
  box(blue,-8.72,y-1.08,-96.94,.31,.71,3.34)
  box(white,-8.78,y-1.49,-96.94,.65,.23,4.24)
  for(const z of [-98.65,-95.23])box(white,-8.78,y,z,.49,3.38,.27)
  box(0xbebcb7,8.17,y+1.57,-107,.23,.28,26.4)
  for(let j=0;j<8;j++){
   const z=-107+(j-3.5)*3.25
   box(0xbeb9b0,8.41,y,z-1.62,.23,3.39,.19)
   if(i<2)for(let k=-4;k<=4;k++)box(iron,8.24,y+k*.165,z,.056,.036,1.71)
  }
 }
 for(let j=0;j<6;j++){
  const z=-108.55-j*3.81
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
  box(0x4e493d,-4.58,.08,z,.67,.056,1.97)
  for(let s of [-1,1])box(0x8c8880,-4.58+s*.346,.16,z,.092,.269,1.97)
  if(i%4===0)for(let j=-6;j<=6;j++)box(iron,-4.58,.297,z+j*.126,.82,.046,.052)
 }
 add(finish.pavers,0xc5b6aa,18.63,.001,-171.46,14.52,.061,12.18)
 for(const [x,z] of [[18,-168],[21,-174]]){
  add(round,0xae4931,x,.25,z,1.27,.47,1.27)
  add(round,0x82613c,x,.49,z,1.18,.027,1.18)
  block(x,z,2.35,2.35,.56)
 }
 car(kit,18.66,-171.72,1.76,0x222733)
 motorcycle(kit,12.1,-168.65,-.12,0x31334b)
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
