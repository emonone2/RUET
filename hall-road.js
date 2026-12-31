// The road past the food stalls continues into the residential district.
// Keep the side lanes open, including both arches and the field entrance.
import {motorcycle,car} from './street.js'
import {utility} from './streetscape.js'
import {notices} from './walk-landmarks.js'
const hallDoor=26
const {PI,sin,cos}=Math
const ink=0x2e3337,ivory=0xe8e6da,iron=0x54524c,red=0xb63430,blue=0x2367a1,teal=0x518687
const east=PI/2,west=-east

function tinRoof({box,rod},x,z,w,d,y,color){
 const pitch=.235,h=d*.12
 for(const s of [-1,1]){
  box(color,x,y+h*.5,z+s*d*.25,w,.115,d*.53,s*pitch)
  box(iron,x,y,z+s*d*.504,w,.16,.094)
  for(let j=-w/2;j<w/2;j+=.373)
   rod(color+0x0a0a0a,[x+j,y+h+.065,z],[x+j,y+.064,z+s*d*.51],.023)
  for(const end of [x-w*.48,x+w*.48]){
   rod(iron,[end,y+h-.12,z],[end,y-.09,z+s*d*.5],.046)
   rod(iron,[end,y-.09,z],[end,y-.09,z+s*d*.48],.047)
   for(let i=0;i<4;i++){
    const at=z+s*d*.12*i
    rod(iron,[end,y-.09,at],[end,y+h*(1-i*.25)-.09,at],.03)
   }
  }
 }
 box(color,x,y+h,z,w+.09,.13,.19)
}

export function roadsideBuilding(kit,x,z,w,d,type){
 const {add,box,finish,block,shadeSpots,label,cyl,rod}=kit
 shadeSpots.push([x,z,w*1.56,d*1.61])
 if(type==='food'){
  add(finish.pavers,0xcabcae,x,.024,z,w+.87,.098,d+.6)
  add(finish.pavers,0xcabcae,x-.94,.018,z+d/2+1.38,9.54,.092,2.51)
  tinRoof(kit,x,z,w+1.1,d+1.46,3.85,0x626c74)
  for(let i=-2;i<=2;i++){
   const a=z+i*d*.236
   for(const s of [-1,1]){
    const b=x+s*(w*.5-.17)
    box(iron,b,1.93,a,.13,3.86,.13)
    block(b,a,.14,.14,3.86)
    rod(iron,[b,2.96,a],[b-s*1.55,4.06,a],.056)
    box(0xc1bab3,b,.41,a,.32,.86,.32)
   }
   box(ink,x,3.69,a,w,.118,.14)
   box(0xfff3c9,x,3.57,a,1.41,.048,.09)
  }
  block(x,z,w+1,1+d,1.74,3.77)
  box(0x1f343b,19.41,3.22,z,.13,.89,5.6)
  label(19.334,3.21,z,5.14,.49,'FOOD COURT','#fff2db',west)
  // A serving counter, roller blinds, a coloured valance and a menu strip.
  for(let i=-1;i<=1;i++){
   const a=z+4.21*i,c=[0xa64630,0x195b6b,0x9d452c][i+1]
   box(0xa6a08e,29,1.68,a,3,3.35,4.2)
   box(ink,27.46,1.81,a,.11,1.56,3.77)
   box(c,27.24,.511,a,.66,1.02,4.02)
   box(ivory,27.13,1.05,a,.97,.08,4.11)
   box(c,27.24,2.91,a,.91,.7,4.12)
   label(26.77,2.96,a,3.43,.5,['চা ও কফি','নাস্তা','জুস'][i+1],'white',west)
   for(let j=0;j<6;j++)box(iron,27.35,2.58-j*.072,a,.09,.054,3.89)
   for(let j=0;j<8;j++)add(cyl,j%3?0xc2b377:teal,27.13,1.23,a-1.62+.173*j,.069,.27,.069)
  }
  block(28.76,z,3.6,d,3.6)
  // End of the tea counter facing the library courtyard.
  const front=z+6.36
  box(0x903e2b,29,.32,front,3.04,.64,.08)
  box(0x28464a,29,2.45,front,2.77,1.12,.11)
  label(29,2.62,front+.064,2.51,.52,'ফুড কোর্ট','#fff2d6')
  label(29,2.17,front+.064,2.23,.27,'RUET  •  FOOD COURT','#ffcf87')
  for(let i=-5;i<=5;i++){
   const xx=29+i*.26,c=i%2?0xab4633:0xf4ddaf
   box(c,xx,3.19,front+.31,.26,.07,.82,.21)
   box(c,xx,3.02,front+.71,.26,.19,.072)
  }
  for(let i=-2;i<=2;i++)box(iron,29,1.31+i*.088,front,1.96,.042,.12,.16)
  return
 }
 if(type==='sports'){
  // One long building. The entrance keeps its place opposite the path.
  const door=hallDoor,last=10
  add(finish.render,0xb3c7cc,x,1.96,z,w,3.93,d)
  block(x,z,w,d,3.93)
  box(0x85746b,x,4.02,z,w+.61,.2,d+.82)
  for(let j=-2;j<=last;j++){
   const a=door+3.18*j
   box(j?0x284550:ink,a,j?1.86:1.47,-311.42,2.22,j?1.58:2.94,.21)
   box(ivory,a+1.37,1.98,-311.25,.31,4,.58)
   for(let k=-4;k<=4;k++)box(iron,a+k*.241,j?1.86:1.47,-311.28,.035,j?1.58:2.94,.04)
  }
  for(let i=-2;i<=last;i++)if(i)box(0xa9503c,door+3.18*i,2.72,-311.11,2.37,.125,.79)
  box(0x975b4a,door,3.05,-310.69,5.05,.19,1.9)
  box(0x2e5892,door,3.63,-311,4.93,.96,.15)
  label(door,3.74,-310.91,4.54,.44,'শারীরিক শিক্ষা কেন্দ্র','white')
  label(door,3.39,-310.91,4.47,.26,'PHYSICAL EDUCATION','white')
  for(let j=-1;j<=1;j++)for(const s of [-1,1])box(0x284550,x+s*(w/2+.05),1.83,z+j*2.54,.12,1.61,1.83)
  for(const a of [door-5.52,...[0,1,2,3].map(k=>door+5.52+7.08*k)]){
   box(0xae4931,a,.27,-309.86,7.08,.52,.33)
   for(let j=-3;j<=3;j++)box(0xae4931,a+j*1.16,.64,-309.86,.21,1.29,.26)
   for(let j=0;j<39;j++)box(iron,a-3.42+j*.18,1,-309.86,.03,.97,.031)
   box(iron,a,1.32,-309.86,7.12,.048,.05)
   block(a,-309.86,7.1,.3,1.41)
  }
  return
 }
 const shops=type==='shops',c=shops?0x768585:0xaaccce
 add(finish.render,c,x,1.61,z,w,3.23,d)
 block(x,z,w,d,3.23)
 box(shops?0x873329:0x526f73,x,.23,z,w+.11,.46,d+.13)
 tinRoof(kit,x,z,w+.92,d+.94,3.27,shops?0x9a463b:teal)
 for(let s of [-1,1]){
  for(let i=0;i<Math.floor(w/2.5);i++){
   const a=x-w/2+1.45+2.45*i,b=z+s*(d/2+.06)
   box(0x284550,a,1.92,b,1.78,1.4,.13)
   for(let j=-3;j<=3;j++)box(ivory,a+.24*j,1.92,b+.083*s,.043,1.43,.043)
   box(ivory,a,2.68,b+.17*s,2,.114,.67)
  }
  const a=x+s*(w/2+.08)
  for(let j=-1;j<=1;j++){
   const b=z+j*d*.29
   box(shops?0x4e5252:ink,a,1.48,b,.17,2.86,d*.245)
   for(let k=0;k<12;k++)box(iron,a+s*.12,.18+k*.229,b,.079,.036,d*.245)
  }
  box(shops?0xac483c:teal,a+s*.24,2.8,z,.93,.42,d+.44)
 }
}

function portal(kit,x,z,tin){
 const {box,block,rod,add,leaf,label,finish}=kit
 const color=tin?0x15584a:0x223f86
 for(const s of [-1,1]){
  const b=z+2.67*s
  box(ivory,x,1.86,b,.5,3.72,.45)
  box(ink,x,.39,b,.6,.78,.59)
  box(ivory,x,3.65,b,.63,.18,.6)
  block(x,b,.58,.59,3.84)
  add(leaf,0xfff7de,x,3.94,b,.21,.21,.21)
  // Both leaves folded back along the inside of the lane.
  for(let j=0;j<13;j++)box(iron,x-.28-j*.18,.98,b,.042,1.89,.045)
  for(let y of [.1,.36,1.5,1.91])box(iron,x-1.38,y,b,2.39,.047,.08)
  block(x-1.38,b,2.4,.08,1.94)
  // Leave the cross streets at -305 and -353 open.
  const bays=tin?(s===1?3:2):(s===-1?3:1)
  for(let j=0;j<bays;j++){
   const v=b+s*(1.54+j*3)
   box(tin?0x9dbdc2:0xae4931,x,.53,v,.29,1.06,3)
   box(ink,x,.12,v,.34,.25,3)
   box(ivory,x,1.1,v,.34,.074,3)
   box(tin?0x9dbdc2:0xae4931,x,.82,v+1.5*s,.47,1.65,.4)
   block(x,v,.32,3,1.52)
   for(let k=-7;k<=7;k++){
    const q=v+k*.2
    rod(iron,[x,1.1,q],[x,1.61,q],.021)
    rod(iron,[x,1.61,q],[x,1.72,q+.1],.016)
    rod(iron,[x,1.72,q+.1],[x,1.61,q+.2],.016)
   }
  }
 }
 const width=tin?5.78:6.43
 box(color,x,3.32,z,.25,1.21,width)
 block(x,z,.28,width,1.24,2.71)
 label(x+.136,3.54,z,width-.3,.55,tin?'টিনশেড হল':'শহীদ আব্দুল হামিদ হল','white',east)
 label(x+.136,3.05,z,width-.26,.31,tin?'রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়':'SHAHID ABDUL HAMID HALL','white',east)
 if(!tin){
  box(ink,x,4.21,z,.34,.61,1.79)
  label(x+.184,4.22,z,1.52,.57,'03:40','#57ffac',east)
 }
 add(finish.pavers,0xf0d7ca,x+2.12,.01,z,9.52,.058,3.81)
}

function stall(kit,x,z,c){
 const {box,add,cyl,rod,block,shadeSpots,stone}=kit
 for(let s of [-1,1]){
  for(let t of [-1,1]){
   add(cyl,ink,x+s*.52,.29,z+t*.77,.253,.101,.253,0,0,east)
   add(cyl,ivory,x+s*.52,.29,z+t*.77,.146,.11,.146,0,0,east)
   rod(iron,[x+s*.49,.84,z+t*.92],[x+s*.49,2.33,z+t*.92],.032)
  }
  box(0xf6e6c5,x+s*.59,.665,z,.023,.21,1.64)
 }
 box(red,x,.701,z,1.17,.768,2.15)
 box(0xd4cebd,x,1.11,z,1.32,.092,2.22)
 for(let i=0;i<13;i++){
  const a=z+(i-6)*.19,color=i%2?c:0xf5daa6
  box(color,x,2.34,a,1.86,.11,.193)
  for(let s of [-1,1])box(color,x+s*.91,2.22,a,.05,.19,.19)
  add(stone,i%3?0xf2942d:0xaec344,x+.05*sin(i),1.23,z+(i-6)*.124,.135,.128,.137)
 }
 add(cyl,0xdbd3be,x+.27,1.44,z+.73,.186,.56,.186)
 add(cyl,c,x+.27,1.74,z+.73,.206,.06,.206)
 block(x,z,1.25,2.22,2.38)
 shadeSpots.push([x,z,3,4.5])
}
function seating({box,round,add,block,shadeSpots},x,z,chairs){
 if(chairs){
  add(round,0xbd9f72,x,.79,z,.594,.071,.594)
  add(round,ink,x,.39,z,.067,.78,.067)
  add(round,ink,x,.069,z,.31,.071,.31)
 }
 for(let i=0;i<4;i++){
  const a=i*east+.27,b=chairs?x+.89*cos(a):x,v=chairs?z+.89*sin(a):z+(i-1.5)*.68
  const color=chairs?0x87382b:red
  box(color,b,.429,v,.42,.088,.431,0,-a)
  for(const s of [-1,1]){
   for(const t of [-1,1])box(color,b+.16*(s*cos(a)-t*sin(a)),.222,v+.16*(s*sin(a)+t*cos(a)),.061,.438,.06,0,-a)
   if(chairs)box(color,b+.186*cos(a)-s*.188*sin(a),.653,v+.186*sin(a)+s*.188*cos(a),.058,.46,.061,0,-a)
  }
  if(chairs)box(color,b+.186*cos(a),.81,v+.186*sin(a),.065,.24,.393,0,-a)
 }
 block(x,z,chairs?2.13:.43,chairs?2.13:2.51,chairs?.92:.49)
 shadeSpots.push([x,z,chairs?3.48:1.26,4])
}
// Face westbound players coming from Central Library. The arrow points
// to their right, up the lane, leaving the corner and the seat ring clear.
function junctionSign({box,block,panel}){
 const x=19.61,z=-258.36,a=1.15
 for(const side of [-1,1]){
  const u=x+side*1.21*cos(a),v=z-side*1.21*sin(a)
  box(iron,u,1.16,v,.087,2.32,.087,0,a)
  box(0xa8a499,u,.21,v,.24,.42,.24,0,a)
  block(u,v,.24,.24,2.36)
 }
 box(iron,x,2.19,z,3.34,1.05,.11,0,a)
 panel(x+.061*sin(a),2.19,z+.061*cos(a),3.27,.98,(c,w,h)=>{
  c.fillStyle='#15517c';c.fillRect(0,0,w,h)
  c.strokeStyle='#e9efe5';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12)
  c.fillStyle='#fff';c.font='bold 83px UI';c.fillText('HALL ROAD',35,105,518)
  c.font='51px Bangla';c.fillText('হল রোড ও ফুড কোর্ট',36,185,514)
  c.lineWidth=22;c.beginPath();c.moveTo(578,168);c.lineTo(685,61)
  c.moveTo(596,65);c.lineTo(682,64);c.lineTo(682,151);c.stroke()
 },a)
}
export function hallRoad(kit){
 const {box,add,cyl,block,rod,shadeSpots}=kit
 junctionSign(kit)
 portal(kit,-.89,-315,false)
 portal(kit,-.94,-341,true)
 utility(kit,[[19.1,-263.3],[18.7,-281.06],[14.6,-296],[14.21,-311],[14.23,-329],[14.06,-347],[13.87,-355]])
 notices(kit,3.47,-319.54,east)
 for(let j=0;j<3;j++)add(cyl,0x2c6dbb,4.95,.29,-322.94+j*.95,.22,.58,.22)
 notices(kit,2.74,-344.37,east)
 stall(kit,20.91,-261.6,0x99442a)
 stall(kit,7.84,-284.09,red)
 stall(kit,3.11,-301.4,blue)
 stall(kit,3.54,-321.63,red)
 stall(kit,3.14,-331.51,0x707887)
 for(let i=0;i<4;i++)stall(kit,18.6+i*3.17,-302.2,i%2?0x24689c:0x28528a)
 for(let i=0;i<7;i++)motorcycle(kit,15.75+i*1.12,-307.65,-.46, i%2?red:ink)
 for(let x of [21.64,24.47])seating(kit,x,-269,true)
 seating(kit,6.08,-285.48,false)
 car(kit,43,-299,.1,0x313339)
 for(const [x,z] of [[8.6,-270],[14.35,-300],[14.35,-322],[14.35,-347]]){
  box(0xaf9680,x,.53,z,.61,.14,2.52)
  for(let s of [-1,1])box(ivory,x,.24,z+s*.84,.47,.48,.29)
  block(x,z,.61,2.52,.64);shadeSpots.push([x,z,2.12,4.75])
 }
 for(let z of [-296,-318,-346]){
  const x=14.87
  for(let i=0;i<2;i++){
   const a=z+i*.72
   add(cyl,i?ink:red,x,.57,a,.317,1.12,.317)
   add(cyl,iron,x,1.12,a,.353,.13,.353)
   box(ivory,x-.314,.69,a,.053,.24,.293)
  }
  block(x,z+.35,.7,1.41,1.24)
 }
 // The short, unlettered pale beam on the south side of the field.
 for(let s of [-1,1]){
  const z=-326+2.81*s
  const high=s>0?5.24:4.04
  box(0xd5cfc5,15.32,high/2,z+.34*s,.75,high,1.28)
  for(let j=1;j*.68<high;j++)box(0x8e8e82,14.935,j*.68,z+.34*s,.024,.016,1.29)
  for(let j=-1;j<=1;j++)box(0x908d89,14.94,high/2,z+s*.34+j*.44,.018,high,.014)
  block(15.32,z+.34*s,.75,1.28,high)
  for(let i=0;i<14;i++)rod(ink,[15.34+.18*i,.14,z],[15.34+.18*i,2.39,z],.027)
  for(let y of [.15,.55,2.31])box(ink,16.52,y,z,2.52,.061,.092)
  block(16.54,z,2.5,.12,2.39)
 }
 box(0xe1dcd1,15.32,3.59,-326,.78,.46,8.91)
 block(15.32,-326,.78,8.91,.42,3.38)
 for(let j=0;j<9;j++){
  const z=-330.5-j*3
  box(0xae4931,15,.28,z,.28,.58,3)
  box(0xae4931,15,.88,z+1.5,.51,1.78,.5)
  for(let k=0;k<12;k++)box(iron,15,1.1,z-1.5+k*.25,.033,1.01,.035)
  box(iron,15,1.49,z,.06,.068,3)
  block(15,z,.47,3,1.78)
 }
}
