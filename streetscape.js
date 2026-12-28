// Local details from the approach, the construction gate and the shaded walks.
import {car,motorcycle} from './street.js'
const {PI}=Math
const grey=0xb5b3ab,white=0xf2f1e8,iron=0x413e3b,blue=0x246bbb

export function utility(kit,points){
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
 const {box,rod,block,label,shadeSpots}=kit
 utility(kit,[[55,-82.9],[66.6,-79.54],[84,-70.64],[97,-69]])
 utility(kit,[[34.7,-71.1],[48.4,-71.3],[54,-69.1]])
 rod(0x787572,[66.6,6.81,-79.54],[66.6,0,-73.7],.088)
 rod(iron,[66.6,6.81,-79.54],[68,7.08,-89.5],.02)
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
 // Low seating, shaded by the trees just inside the main gate.
 for(let [x,z] of [[14.81,-10.4],[19.84,-13.3],[18.06,-7.33]]){
  box(0xb5b3ab,x,.51,z,2.47,.16,.6)
  for(let s of [-1,1])box(white,x+s*.77,.22,z,.34,.47,.54)
  block(x,z,2.47,.62,.6);shadeSpots.push([x,z,3.31,1.45])
 }
 // The blue shed south of the side lane, facing the painted trees.
 box(0xc8d9dc,-9,1.61,-361.6,9.57,3.22,5.82)
 block(-9,-361.6,9.57,5.82,3.22)
 for(let s of [-1,1])box(0x597974,-9,3.69,-361.6+s*1.57,10.1,.14,3.39,s*.29)
 box(0x446675,-4.18,1.56,-361.65,.115,2.8,1.67)
 utility(kit,[[4,-364.93],[3.54,-374],[3.39,-392.56],[3.64,-407]])
 utility(kit,[[5.22,-197],[5.4,-216],[5.66,-234],[6,-249]])
 car(kit,10.27,-206,.16,0xacae9f)
}
