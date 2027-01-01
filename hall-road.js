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
  // One long building behind a garden. The passage faces the gate.
  const door=hallDoor,front=z+d/2,x0=x-w/2,x1=x+w/2,gate=-308
  add(finish.render,0xc3cfd4,x,1.8,z,w,3.6,d)
  block(x,z,w,d,3.6)
  box(0x4c4a48,x,3.72,z+.3,w+1.2,.2,d+1.7);box(0xd9dcd8,x,3.52,z+.3,w+1,.2,d+1.5)
  for(let a=x0+.2;a<x1;a+=1.52){
   if(Math.abs(a-door)<1.7)continue
   box(0xe4e9ea,a,1.8,front+.42,.13,3.5,.8)
  }
  for(let a=x0+1.72,i=0;a<x1-.8;a+=3.04,i++){
   if(Math.abs(a-door)<2.2)continue
   box(0x33454f,a,2.1,front+.04,1.9,1.5,.1);box(0x9a6b4a,a,2.94,front+.08,2,.1,.14)
   for(let k=-3;k<=3;k++)box(ivory,a+k*.27,2.1,front+.1,.028,1.5,.03)
   if(i%4===1){box(0xe5e6e0,a+.4,4.1,z+1,.95,.62,.45);box(0x3b4145,a+.4,4.1,z+1.24,.7,.48,.03)}
  }
  for(let i=0;i<=5;i++)box(0xe4e9ea,x0-.35,1.8,z-d/2+.1+i*(d-.2)/5,.7,3.5,.13)
  for(let i=0;i<5;i++){const v=z-d/2+.9+i*1.56;box(0x33454f,x0-.04,2.1,v,.1,1.5,1.2);for(let k=-2;k<=2;k++)box(ivory,x0-.1,2.1,v+k*.24,.03,1.5,.028)}
  box(0x1b2327,door,1.4,front+.06,2.6,2.8,.12);box(0x3c6f8c,door-.95,1.3,front+.16,.6,2.5,.06)
  box(0x2e62a5,door,3.62,front+1.3,5.4,1,.16)
  label(door,3.78,front+1.4,5,.46,'শারীরিক শিক্ষা কেন্দ্র','white')
  label(door,3.36,front+1.4,4.9,.28,'PHYSICAL EDUCATION CENTRE','white')
  add(finish.render,0xc9c3b6,door,.02,(front-303)/2,3.2,.09,-303-front)
  // Low brick wall, piers with green caps, spikes and two open iron leaves.
  const fence=(u,v,l,turn)=>{
   const put=(c,t,y,w,h,k)=>turn?box(c,u,y,v+t,k,h,w):box(c,u+t,y,v,w,h,k)
   put(0x84402f,0,.36,l,.72,.26);put(0x8b8378,0,.74,l,.06,.32)
   for(const y of [.95,1.45])put(0xb9bab2,0,y,l,.045,.04)
   for(let j=0;j<l/.2-1;j++)put(0xb9bab2,-l/2+.2+j*.2,1.2,.03,.9,.03)
   turn?block(u,v,.3,l,1.6):block(u,v,l,.3,1.6)
  }
  const pier=(u,v,tall=0)=>{
   box(0x84402f,u,.85+tall/2,v,.44,1.7+tall,.44);block(u,v,.46,.46,1.9+tall)
   add(cyl,0x3f7f63,u,1.82+tall,v,.36,.1,.36);add(kit.stone,0x3f7f63,u,1.95+tall,v,.26,.17,.26)
  }
  for(let u=17.2;u<door-2.3;u+=3.2){const l=Math.min(3.2,door-2.25-u);fence(u+l/2,gate,l);pier(u,gate)}
  for(let u=door+2.25;u<60;u+=3.5){fence(u+1.75,gate,3.5);pier(u+3.5,gate)}
  for(let v=gate-4;v>front-1;v-=4){fence(17.2,v+2,4,true);pier(17.2,v)}
  for(const s of [-1,1]){
   pier(door+s*2.25,gate,.45)
   for(let i=0;i<9;i++)rod(ink,[door+s*(2.05-i*.02),.1,gate-.3-i*.21],[door+s*(2.05-i*.02),1.85,gate-.3-i*.21],.016)
   for(const y of [.14,.95,1.82])box(ink,door+s*1.98,y,gate-1.15,.05,.05,1.8)
   block(door+s*1.98,gate-1.15,.1,1.8,1.85)
  }
  notices(kit,door-5.2,gate+.75,0)
  return
 }
 const shops=type==='shops',c=shops?0x768585:0xa3cdd3
 add(finish.render,c,x,1.61,z,w,3.23,d)
 block(x,z,w,d,3.23)
 box(shops?0x873329:0x526f73,x,.23,z,w+.11,.46,d+.13)
 tinRoof(kit,x,z,w+.92,d+.94,3.27,shops?0x9a463b:0x83aab0)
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
  box(shops?0xac483c:0x83aab0,a+s*.24,2.8,z,.93,.42,d+.44)
 }
}

// Brick walls and two slim posts under a bowed blue board with a clock.
function hamidGate(kit,x,z){
 const {box,block,rod,add,leaf,panel,finish}=kit
 for(const s of [-1,1]){
  const b=z+2.5*s,bays=s===-1?3:1
  rod(ink,[x,0,b],[x,4.15,b],.06);block(x,b,.3,.3,4)
  box(0xd8d5cb,x,.95,b+s*.2,.14,1.9,.16)
  for(let j=0;j<=bays;j++){
   const v=b+s*(.45+j*3)
   box(0x7c3b2e,x-.05,.85,v,.46,1.7,.46);box(0x77726a,x-.05,1.74,v,.56,.1,.56);add(leaf,red,x-.05,1.93,v,.16,.16,.16);block(x-.05,v,.48,.48,1.8)
   if(j===bays)continue
   box(0x7c3b2e,x-.05,.45,v+s*1.5,.26,.9,3);box(0x77726a,x-.05,.93,v+s*1.5,.34,.07,3);block(x-.05,v+s*1.5,.34,3,1.6)
   for(let k=1;k<12;k++)rod(iron,[x-.05,.95,v+s*k*.25],[x-.05,1.6,v+s*k*.25],.016)
   box(iron,x-.05,1.52,v+s*1.5,.04,.04,3)
  }
  for(let i=0;i<9;i++)rod(ink,[x-.3-i*.22,.1,b],[x-.3-i*.22,1.75,b],.016)
  for(const y of [.14,1,1.72])box(ink,x-1.2,y,b,1.9,.045,.045);block(x-1.2,b,1.9,.1,1.75)
 }
 // The board is bowed like the real one, so its lower edge rises in the middle.
 for(const s of [-1,1])panel(x+s*.05,3.75,z,5.3,1.4,(c,w,h)=>{
  c.fillStyle='#26357e';c.beginPath();c.moveTo(0,h*.16);c.quadraticCurveTo(w/2,-h*.08,w,h*.16);c.lineTo(w,h);c.quadraticCurveTo(w/2,h*.74,0,h);c.fill()
  c.strokeStyle='#8fa2d8';c.lineWidth=4;c.stroke();c.fillStyle='#fff';c.textAlign='center'
  const arc=(t,y,f,wide)=>{const words=t.split(' ');c.font=f;const m=words.map(q=>c.measureText(q+' ').width),all=m.reduce((a,b)=>a+b),k=Math.min(1,wide/all);let u=w/2-all*k/2;words.forEach((q,i)=>{const at=u+m[i]*k/2,e=(at-w/2)/(w/2);c.save();c.translate(at,y+h*.15*e*e);c.rotate(.11*e);c.fillText(q,0,0,m[i]*k);c.restore();u+=m[i]*k})}
  arc('শহীদ আব্দুল হামিদ হল',h*.4,'bold '+h*.3+'px Bangla,UI',w*.9);arc('SHAHID ABDUL HAMID HALL',h*.66,'bold '+h*.18+'px UI',w*.86)
 },s*east)
 box(ink,x,4.62,z,.14,.44,1.45)
 for(const s of [-1,1])kit.label(x+s*.085,4.63,z,1.3,.42,'03 10','#3dffa0',s*east)
 block(x,z,.3,5.2,1.2,3)
 add(finish.render,0xcfc3b2,(x-27+5.6)/2,.02,z,5.6-x+27,.09,3.4)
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
  box(ink,x,4.35,z,.3,.5,1.5)
  label(x+.184,4.22,z,1.52,.57,'03:40','#57ffac',east)
 }
 // Concrete lane between two rows of bricks set on edge.
 add(finish.render,0xc9b8a2,-3,.02,z,17,.09,3.5)
 for(const s of [-1,1])for(let i=0;i<30;i++)box(i%4?0xa8745c:0xc39a80,5.3-i*.22,.1,z+s*1.9,.2,.2,.1,0,0,.75)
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
 hamidGate(kit,-.89,-315)
 portal(kit,-.94,-341,true)
 utility(kit,[[19.1,-263.3],[18.7,-281.06],[14.9,-296],[14.8,-311],[14.8,-329],[14.8,-347],[14.8,-361],[14.8,-377],[14.8,-393],[14.8,-409],[14.8,-425],[14.8,-441]])
 notices(kit,3.47,-319.54,east)
 notices(kit,2.74,-344.37,east)
 stall(kit,20.91,-261.6,0x99442a)
 stall(kit,7.84,-284.09,red)
 stall(kit,3.11,-301.4,blue)
 // Heap of building sand before the Tinshed lane.
 for(let i=0;i<260;i++){const a=i*2.4,r=1.9*Math.sqrt(i/260);add(kit.stone,i%3?0xd9d5cc:0xc9c5bb,1.7+r*cos(a),.9*(1-r/1.9),-332.4+r*1.2*sin(a),.3,.36,.3,i,a)}
 block(1.7,-332.4,3.6,4.2,1)
 for(let x of [21.64,24.47])seating(kit,x,-269,true)
 seating(kit,6.08,-285.48,false)
 car(kit,43,-299,.1,0x313339)
 for(const [x,z] of [[8.6,-270]]){
  box(0xaf9680,x,.53,z,.61,.14,2.52)
  for(let s of [-1,1])box(ivory,x,.24,z+s*.84,.47,.48,.29)
  block(x,z,.61,2.52,.64);shadeSpots.push([x,z,2.12,4.75])
 }
 for(let z of [-297.5,-312.4]){
  const x=15.5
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
  if(s<0)continue
  for(let i=0;i<14;i++)rod(ink,[15.34+.18*i,.14,z],[15.34+.18*i,2.39,z],.027)
  for(let y of [.15,.55,2.31])box(ink,16.52,y,z,2.52,.061,.092)
  block(16.54,z,2.5,.12,2.39)
 }
 box(0xe1dcd1,15.32,3.59,-326,.78,.46,8.91)
 block(15.32,-326,.78,8.91,.42,3.38)
 // Railing from the gate back to the fence of the field.
 for(let j=0;j<16;j++)rod(iron,[16+j*.26,0,-330],[16+j*.26,1.8,-330],.02)
 for(const y of [.2,1.72])box(iron,18,y,-330,4.2,.05,.05)
 block(18,-330,4.2,.14,1.8)
}
