import {park,rides} from './rides.js'
const {cos,sin,PI,abs}=Math
const iron=0x373638,grey=0xb7b4a8,white=0xeeeade,red=0xad2a28
// Parked vehicles are models (rides.js) that break like the rest of the campus.
// Local +Z is forward. Where one stands decides which model it is.
const pick=(x,z,list)=>{const t=Math.sin(x*12.9898+z*78.233)*43758.5453;return list[Math.floor((t-Math.floor(t))*list.length)]}
function stand(kit,id,x,z,angle,paint,lean=0){
 const {size:[w,h,d]}=rides.data[id],u=abs(cos(angle)),v=abs(sin(angle)),wide=w*u+d*v,deep=d*u+w*v
 kit.block(x,z,wide*.96,deep*.96,h);kit.shadeSpots.push([x,z,wide*1.5,deep*1.35]);park(kit,id,x,0,z,angle,paint,1,lean)
}
export const car=(kit,x,z,angle,paint)=>kit.group('car',()=>stand(kit,pick(x,z,['sedan','saloon','hatch','sedan','hatch']),x,z,angle,paint),angle)
// Motorcycles and bicycles lean on their stands.
export const motorcycle=(kit,x,z,angle,paint,cycle=false)=>kit.group('bike',()=>stand(kit,cycle?'cycle':pick(x,z,['commuter','commuter','tourer']),x,z,angle,paint,cycle?-.1:-.13),angle,cycle)
export function shelter({box,block,rod,shadeSpots},x,z,w,d,count){
 box(0x686d6c,x,3.01,z,w+.52,.089,d+.44,-.059)
 block(x,z,w+.52,d+.44,.36,2.84)
 shadeSpots.push([x,z,w*1.52,d*2])
 for(let j=0;j<=count;j++){
  const a=x+w*(j/count-.5)
  for(let s of [-1,1]){
   const b=z+s*d/2
   rod(iron,[a,0,b],[a,3+s*.13,b],.043)
   block(a,b,.084,.084,3.16)
   box(white,a,.22,b,.137,.445,.137)
   if(j===0)box(iron,x,2.943+s*.124,b,w,.107,.093)
  }
  rod(iron,[a,2.66,z-d/2],[a,2.66,z+d/2],.032)
  for(let k=0;k<8;k++){
   const node=i=>[a,i%2?2.66:2.959+(i-4)*.032,z+d*(i/8-.5)]
   rod(iron,node(k),node(k+1),.022)
  }
 }
 for(let a=x-w/2;a<x+w/2;a+=.363)box(0x555c5e,a,3.069,z,.042,.036,d+.412,-.059)
}
export function parking(kit){
 const {box,add,finish,shadeSpots,block,rod,round}=kit
 add(finish.pavers,0xe3dbd7,83.41,.001,-82.27,27.6,.052,14.4)
 for(let j=0;j<72;j++)box(j%3?0xd1ae91:0xc3a288,70+j*.379,.033,-82.31,.368,.016,.23)
 box(0xb0a397,87.8,.005,-74.93,20.4,.049,7.68)
 box(0xb5b3ab,87.8,.255,-71.3,20.4,.513,.18)
 block(87.8,-71.3,20.4,.18,.52)
 shelter(kit,85,-74.62,13.9,5.34,4)
 shelter(kit,94.91,-76.24,5.32,8.53,1)
 car(kit,94.9,-78.85,PI/2,white);car(kit,94.9,-75.21,PI/2,0x222634)
 for(let i=0;i<9;i++)motorcycle(kit,79+i*1.47,-74.34,.18+i*.08,[0x136593,iron,red,0x22222e][i%4],i>=6)
 for(const [x,z,a,color,bike] of [[68.91,-84.52,1.25,iron],[71.23,-84.51,1.22,0x552327],[78.8,-78.35,.43,0x235375],[80.54,-78.29,.32,red],[82.54,-78.65,.72,iron],[78.62,-76.5,1.69,grey],[86.72,-85.64,-1.3,red],[77.55,-85.6,.39,iron,true],[88.56,-86.53,1.38,iron,true]])
  motorcycle(kit,x,z,a,color,bike)
 // Stainless ramp rail by the red bin.
 for(let y of [.54,.81,1.06])rod(grey,[84,y,-87.89],[90,y-.29,-87.89],.026)
 for(let i=0;i<=4;i++)rod(grey,[84+i*1.5,.03,-87.89],[84+i*1.5,1.06-i*.072,-87.89],.036)
 add(round,red,90.73,.51,-87.68,.35,.96,.35);add(round,white,90.73,.93,-87.68,.365,.042,.365)
 shadeSpots.push([72,-84,6,1.8],[82,-87.23,12,6])
}

// Battery three-wheelers, and the painted cycle rickshaws of Rajshahi.
export const rickshaw=(kit,x,z,angle,paint,pulled=false)=>kit.group(pulled?'bike':'car',()=>stand(kit,pulled?'rickshaw':'auto',x,z,angle,paint),angle,pulled)
