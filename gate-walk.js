import {car,motorcycle} from './street.js'
const white=0xf2f1e8,cream=0xefeac1,red=0x96363a,iron=0x394248,brick=0xae4931,glass=0x284550
// The planted terrace stands in the middle of the gate drive, with a road on
// each side. Five shallow steps face the eastern road, a low wall the western.
export const median={shift:10.2,west:-6.3,east:2.5,south:-7,north:-33}
export function terraceHeight(x,z){
 if(z<median.north||z>median.south||x>median.east||x<median.west)return 0
 return .142*Math.min(5,Math.floor((median.east-x)/.41)+1)
}
export function gateWalk(kit){
 const {box,block,add,cyl,finish,label,panel,rod,shadeSpots}=kit
 // ATM kiosk against the back of the gatehouse.
 box(0xc8d9dc,-2,1.72,-2.83,4.38,3.44,2.13)
 block(-2,-2.83,4.38,2.13,3.44)
 box(0xd7d9d4,-2,3.53,-3.26,4.84,.21,3.17)
 box(iron,-2.8,1.46,-3.93,1.86,2.92,.12)
 box(red,-2.8,1.49,-4.01,1.54,2.76,.06)
 box(glass,-1,1.8,-3.92,1.38,2.17,.09)
 box(white,-2.8,3.81,-4.74,2.81,.82,.19)
 label(-2.8,3.83,-4.85,2.57,.53,'ATM  24/7','#176f69',Math.PI)
 label(-2.8,1.47,-4.05,1.21,.63,'ATM','#fff',Math.PI)
 motorcycle(kit,-5.98,-5.21,1.27,0x2756a2)
 for(let j=0;j<5;j++){
  const y=(j+1)*.142,x=median.east-j*.41
  box(0xba5a48,(x+median.west)/2,y/2,-20,x-median.west,.142*(j+1),26)
  box(0xd5a286,x,y-.015,-20,.063,.036,26)
 }
 box(0xb9896d,-2.72,.719,-20,7.1,.04,26)
 // Kerb wall along the western road.
 box(brick,median.west,.5,-20,.26,1,26)
 box(0xdfb8a1,median.west,1.03,-20,.34,.08,26.05)
 block(median.west,-20,.26,26,1.05)
 for(const z of [-8.5,-19,-31]){
  // Brick planters rise from the stair treads.
  for(const s of [-1,1]){
   box(brick,-0.78,1.025,z+s*1.29,5.86,.88,.24)
   box(0xdfb8a1,-0.78,1.5,z+s*1.29,5.92,.08,.29)
  }
  box(brick,2.06,.72,z,.24,1.46,2.58)
  box(0xdfb8a1,2.06,1.5,z,.29,.08,2.63)
  box(0x796547,-0.76,1,z,5.62,.47,2.34)
  block(-0.78,z,5.86,2.8,1.51)
 }
 for(const z of [-13.6,-25]){
  box(white,-3.8,1.09,z,2.58,.78,7.32)
  box(0x4794af,-3.8,1.486,z,2.26,.04,7)
  block(-3.8,z,2.58,7.32,1.5)
  for(const s of [-1,1])box(0xd7d9d4,-3.8,2.97,z+1.4*s,.42,3,.24)
  box(0xd7d9d4,-3.8,4.58,z,.44,.26,3.05)
 }
 for(const z of [-16.5,-12.5])box(iron,-6.07,2.32,z,.105,3.22,.105)
 box(iron,-6.07,3.13,-14.5,.147,2.05,4.46)
 panel(-5.98,3.13,-14.5,4.29,1.91,(c,w,h)=>{
  c.fillStyle='#e7e7d6';c.fillRect(0,0,w,h)
  c.fillStyle='#1c402e';c.fillRect(0,0,w,59)
  c.font='32px UI';c.fillStyle='#fff';c.fillText('RUET   •   CAMPUS MAP',197,41)
  c.fillStyle='#488649';c.fillRect(55,78,w-110,h-99)
  c.fillStyle='#e0d39c';c.fillRect(56,201,w-111,18)
  for(let i=0;i<9;i++){
   c.fillStyle='#dad8ba';c.fillRect(81+70*i,122,14,173)
   c.fillStyle='#994037';c.fillRect(105+70*i,94,38,88);c.fillRect(101+70*i,234,51,57)
  }
 },Math.PI/2)
 box(0xb0a397,0,-.016,-51,9.15,.069,21.73)
 // Cream passage seen on the walk in from the gate. The opposite face and
 // the two north-facing bus bays are modelled in administration.js.
 add(finish.render,cream,-10.32,6.49,-51.02,12.46,4.66,22.02)
 block(-10.32,-51.02,12.46,22.02,4.66,4.16)
 box(0x859482,-10.32,8.86,-51.02,12.68,.13,22.26)
 box(0xb0a397,-10.32,.155,-50.9,12.48,.32,21.92)
 for(let i=0;i<3;i++)box(0xb0a397,-10.32,.054+i*.108,-39.05-i*.36,12.48,.109,.363)
 for(let j=0;j<=8;j++){
  const z=-40.49-j*2.653
  box(0xd7d9d4,-10.32,3.97,z,12.45,.41,.41)
  for(let x of [-4.58,-10.18,-16.06]){
   box(0xb5b3ab,x,2.09,z,.58,4.18,.54)
   box(0x635f5d,x,.47,z,.59,.94,.56)
   block(x,z,.59,.56,4.16)
  }
  if(j%3===1)box(0xf7f2da,-4.275,1.7,z,.042,.72,.39)
  for(const side of [-1,1]){
   const x=-10.32+side*6.23
   add(finish.render,cream,x+side*.087,6.74,z,.48,4.06,.33)
   if(j!==8){
    box(glass,x+side*.035,6.48,z-1.32,.096,1.67,2)
    box(iron,x+side*.1,6.48,z-1.32,.055,1.7,.059)
    box(0x8ab8a6,x+side*.1,7.37,z-1.32,.24,.114,2.28)
   }
  }
 }
 // The tables sit between two columns, clear of the through road (part 3).
 box(0xc15c46,-4.01,4.28,-51,.52,.33,21.9)
 for(let j=4;j<8;j++){
  const z=-41.82-j*2.653
  box(0x875238,-4.64,1.14,z,.9,.084,1.95)
  block(-4.64,z,.9,1.96,.91,.31)
  for(let s of [-1,1]){
   box(0x563729,-4.64,.99,z+s*.83,.81,.22,.083)
   for(let u of [-1,1])box(0x594436,-4.64+u*.35,.72,z+s*.83,.081,.84,.081)
  }
 }
 for(let j=0;j<6;j++)motorcycle(kit,-7.63,-42-j*1.35,1.24,[0x344048,red,0x25396a][j%3],j===2)
 shadeSpots.push([-10.2,-51,21,32])
 box(iron,-5.02,5.23,-39.96,.48,.46,.17)
 box(white,-5.02,5.23,-39.86,.39,.37,.04)
 rod(iron,[-5,5.21,-39.96],[-16.43,5.59,-39.96],.02)
 for(const side of [-1,1]){
  const x=side*1.95
  add(finish.render,cream,x,6.4,-61.45,4.04,4.46,1.21)
  box(glass,x,6.47,-60.79,2.09,1.64,.15)
  for(let j=-4;j<=4;j++)box(iron,x,6.47+j*.164,-60.693,2.08,.024,.041)
  box(0x90beb1,x*1.88,6.53,-60.71,.09,4.19,.39)
 }
 box(cream,0,4.24,-61.25,8.41,.56,1.63)
 box(0xade4da,0,6.72,-60.78,1.06,3.76,.16)
 for(const [i,ch] of Array.from('ME2026').entries())label(0,8.06-.53*i,-60.687,.69,.49,ch,'#196062')
 for(let i=0;i<5;i++){
  const x=5.55+5.4*i
  box(0xc8d9dc,x,6.59,-61.74,1.25,4.04,.85)
  box(0xe6e7e1,x+1.16,3.57,-61.64,1.09,.66,.57)
  add(cyl,0x687375,x+1.06,3.57,-61.34,.263,.042,.263,Math.PI/2)
 }
 for(let i=0;i<5;i++)for(let j=0;j<6;j++)box(iron,4.56+.204*i,1.67+.204*j,-61.88,.144,.144,.29)
 car(kit,-3.09,-55.35,Math.PI,0x782035)
 car(kit,3.45,-57.12,0,white)
 car(kit,-3.06,-49.83,0,white)
}
