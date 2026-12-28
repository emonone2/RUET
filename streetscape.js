// Local details from the approach, the construction gate and the shaded walks.
import {car,motorcycle} from './street.js'
const {PI,cos,sin}=Math
const grey=0xb5b3ab,white=0xf2f1e8,iron=0x413e3b,red=0xa94432,blue=0x246bbb

function utility(kit,points){
 const {rod,add,cyl,box,block,label}=kit
 for(const [i,[x,z]] of points.entries()){
  const pole=(y,h,r,color)=>add(cyl,color,x,y,z,r,h,r)
  pole(4.51,9,.123,grey);pole(.29,.58,.265,0xb6afa2)
  pole(1,.85,.131,white);pole(1.43,.102,.136,blue);block(x,z,.32,.32,9)
  const s=x>60?-1:1
  rod(iron,[x,5.12,z],[x,5.62,z+s*.52],.054)
  rod(iron,[x,5.62,z+s*.52],[x,5.77,z+s*2.07],.049)
  box(0x348881,x,5.79,z+s*2.13,.32,.113,.89)
  box(0xfff4d3,x,5.719,z+s*2.13,.282,.044,.75)
  if(i===1){
   box(0xe4dfcd,x-.14,2.18,z,.046,.84,.56)
   label(x-.166,2.36,z,.49,.14,'RUET','#214675',-PI/2)
   for(let k=0;k<6;k++)box(k===5?blue:grey,x-.17,2.224-k*.067,z,.015,k===5?.095:.022,.46)
  }
  for(let j=0;j<4;j++){
   const y=8.9-j*.48
   pole(y,.136,.18,iron)
   rod(iron,[x,y,z],[x,y,z+.38],.044)
   if(!i)continue
   const [a,b]=points[i-1]
   const node=t=>[a+(x-a)*t,y-(1.2+.25*j)*t*(1-t),b+(z-b)*t+.38]
   for(let k=0;k<8;k++)rod(0x303032,node(k/8),node((k+1)/8),.014)
  }
 }
}

export function streetscape(kit){
 const {box,rod,block,round,add,label,shadeSpots,finish}=kit
 utility(kit,[[49,-79.1],[66.6,-79.54],[84,-70.64],[97,-69]])
 utility(kit,[[71,-265],[90,-265],[97,-268]])
 rod(0x787572,[66.6,6.81,-79.54],[66.6,0,-73.7],.088)
 rod(iron,[66.6,6.81,-79.54],[68,7.08,-89.5],.02)
 // Cream upper return, parking behind the administration building.
 const cream=0xefedc8
 add(finish.render,cream,8.62,6.34,-80.98,9.1,4.36,14.14)
 block(8.62,-80.98,9.1,14.14,4.36,4.16)
 box(0xc4a58d,8.62,.006,-81,9.1,.047,14.14)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   const x=s===1?12.85:5.74,z=-74.6-j*4.24
   box(white,x,2.08,z,.65,4.16,.58);block(x,z,.65,.58,4.16)
   box(0x6d6760,x,.44,z,.667,.89,.61)
   box(0x284550,8.62+s*4.61,6.31,z-1.27,.099,1.78,2.08)
  }
 }
 for(let i of [-1,1]){
  const x=i*1.76
  add(finish.render,cream,x,6.5,-74.36,3.52,4.14,.79)
  box(0x284550,x,6.22,-74.83,1.81,1.57,.15)
  for(let j=-4;j<=4;j++)box(iron,x,6.24+j*.155,-74.93,1.78,.022,.035)
  box(0x8db9b6,x*1.88,6.52,-74.96,.124,4.24,.42)
 }
 box(0xade4da,0,6.53,-74.95,1.08,3.9,.082)
 for(const [j,c] of Array.from('ME2026').entries())label(0,7.88-.52*j,-75,.81,.51,c,'#196062',PI)
 box(cream,0,4.33,-74.51,8.17,.42,1.56)
 car(kit,3.79,-80.6,0,0x782035)
 car(kit,-3.01,-77.34,PI,white)
 car(kit,6.67,-85.39,PI,white)
 // The parked pair next to the lawn sits clear of both entrance lanes.
 motorcycle(kit,11.84,-13.54,-.52,0x15538d)
 motorcycle(kit,14.64,-5.57,.84,0x323940)
 // A strip of raised bank and one continuous footway opposite the pond.
 for(let j=0;j<45;j++){
  const z=-127-1.35*j
  if(Math.abs(z+155)>2.7){
   box(0xae4931,-4.97,.185,z,.47,.412,1.349)
   box(0xa3937b,-4.97,.403,z,.496,.074,1.349)
  }
  if(Math.abs(z+133)>3.33&&Math.abs(z+164)>2.6)box(0xb0a397,4.34,.095,z,1.62,.059,1.34)
 }
 // Hand-painted wall lettering on the far side of the pond walk.
 box(0xe7dccb,18.77,2.05,-146,1.04,3.42,5.27)
 label(18.232,2.17,-146,4.82,.74,'FLUID','#283551',-PI/2)
 label(18.232,1.41,-146,4.82,.61,'MECHANICS','#883623',-PI/2)
 for(let j=0;j<3;j++)box([0xb03521,0x476886,0xb57e58][j],18.241,2.62-j*.15,-147.53,.051,.19,1.34,.48)
 // Semi-circular granite benches and a paver disc, visible in the third clip.
 for(const [x,z,r] of [[-33.5,-24.24,4.1],[-28.4,-16.71,2.33]]){
  add(round,0xceab95,x,0,z,r,.069,r)
  for(let j=0;j<26;j++){
   const a=-.39+PI*j/20,u=x+cos(a)*r,v=z+sin(a)*r
   add(finish.marble,0xe3dbcc,u,.22,v,.48,.47,r*.161,0,-a)
   box(white,u,.488,v,.53,.073,r*.166,0,-a)
   block(u,v,.45,.45,.5)
  }
  shadeSpots.push([x,z,r*2.7,r*2.7])
 }
 // Low seating, shaded by the trees just inside the main gate.
 for(let [x,z] of [[14.81,-10.4],[19.84,-13.3],[18.06,-7.33]]){
  box(0xb5b3ab,x,.51,z,2.47,.16,.6)
  for(let s of [-1,1])box(white,x+s*.77,.22,z,.34,.47,.54)
  block(x,z,2.47,.62,.6);shadeSpots.push([x,z,3.31,1.45])
 }
 // The western side of the hall walk. A low garden wall with arched metal
 // rails is set back at the junction, in front of the pale blue service wing.
 for(let i=0;i<8;i++){
  const z=-320-i*3.34
  if(i===3)continue
  box(i<3?0xae4931:0x84796b,1.42,.429,z,.36,.86,3.34)
  box(0xb5b3ab,1.42,.869,z,.414,.081,3.34)
  block(1.42,z,.43,3.34,1.76)
  for(let j=0;j<7;j++){
   const a=z-1.67+.477*j
   rod(0x928c82,[1.42,.86,a],[1.42,1.54,a],.021)
   for(let k=0;k<6;k++){
    const node=u=>[1.42,1.54+.22*sin(PI*u/6),a+.2385*(1-cos(PI*u/6))]
    rod(0xa6aaa3,node(k),node(k+1),.016)
   }
  }
 }
 box(0xc8d9dc,-9,1.61,-321.6,9.57,3.22,5.82)
 block(-9,-321.6,9.57,5.82,3.22)
 for(let s of [-1,1])box(0x597974,-9,3.69,-321.6+s*1.57,10.1,.14,3.39,s*.29)
 box(0x446675,-4.18,1.56,-321.65,.115,2.8,1.67)
 for(let i=0;i<8;i++){
  const z=-319-i*3.4
  box(0xae4931,15,.42,z,.44,.85,3.42)
  for(let j=0;j<8;j++){
   const a=z-1.4+j*.414
   rod(0x818886,[15,.85,a],[15,1.95,a],.031)
   for(let s of [-1,1])rod(0x818886,[15,1.95,a],[15,1.68,a+s*.207],.028)
  }
 }
}
