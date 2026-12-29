import {hallX} from './hall-district.js'
import {rickshaw,motorcycle} from './street.js'
const {sin,cos,PI,hypot}=Math
const pale=0xeee9cb,white=0xf2f1e8,black=0x323337,steel=0x5a5b5e,glass=0x284550,red=0xb53949
// Two-colour wayfinding boards, face-on to each approach.
export function directions({box,panel,block},x,z,rows,angle=0){
 const h=.47*rows.length
 for(const s of [-1,1])box(steel,x+1.37*s*cos(angle),1,z-1.37*s*sin(angle),.072,2,.072)
 box(0xd6d3c7,x,1.93,z,3.7,h+.1,.11,0,angle)
 block(x,z,3.7*Math.abs(cos(angle))+.11,3.7*Math.abs(sin(angle))+.11,2+h/2)
 panel(x+.062*sin(angle),1.93,z+.062*cos(angle),3.62,h,(c,w,H)=>{
  const cell=H/rows.length
  rows.forEach(([line,arrow],i)=>{
   c.fillStyle=(rows.length>=6?arrow===2:i%2)?'#302974':'#145c9e';c.fillRect(0,cell*i,w,cell+1)
   c.font='45px Text';c.fillStyle='#fff';c.fillText(line,23,cell*(i+.68),w-147)
   c.save();c.translate(w-67,cell*(i+.5));c.rotate(arrow*PI/2)
   c.beginPath();c.moveTo(43,0);c.lineTo(9,-32);c.lineTo(9,-13);c.lineTo(-40,-13)
   c.lineTo(-40,13);c.lineTo(9,13);c.lineTo(9,32);c.fill();c.restore()
  })
 },angle)
}
export function notices({box,panel,block},x,z,angle=0){
 const dx=cos(angle),dz=-sin(angle)
 for(const s of [-1,1])box(steel,x+1.25*dx*s,1.02,z+1.25*dz*s,.078,2.05,.078)
 box(0x66493a,x,1.53,z,2.97,1.59,.13,0,angle)
 box(0x60564f,x,2.36,z,3.18,.082,.53,0,angle)
 block(x,z,2.97*Math.abs(dx)+.1,2.97*Math.abs(dz)+.1,2.36)
 panel(x-.071*dz,1.53,z+.071*dx,2.81,1.46,(c,w,h)=>{
  c.fillStyle='#98856f';c.fillRect(0,0,w,h)
  for(let j=0;j<16;j++){
   c.save();c.translate(15+j%8*91,8+Math.floor(j/8)*192);c.rotate(.082*sin(j))
   c.fillStyle=['#e4dfcb','#d0dcec','#d9cac4','#f1eaca','#eccba6'][j%5];c.fillRect(0,0,115,178)
   c.fillStyle=['#26416c','#842435','#433f4e'][j%3];c.font='24px UI'
   c.fillText(['RUET','CLUB','FEST','NOTICE'][j%4],7,33)
   for(let k=0;k<10;k++)c.fillRect(9,51+k*10,67+19*sin(j+k),k===8?6:3)
   c.restore()
  }
 },angle)
}
export function library(kit){
 const {add,box,rod,block,label,panel,finish,round,cyl,shadeSpots}=kit
 // The west stack is straight. Three angled sections wrap the east glazing.
 add(finish.render,pale,-7.5,8.25,-282.6,29,16.5,13.61)
 block(-7.5,-282.6,29,13.6,16.5)
 shadeSpots.push([-7,-279,47,32])
 for(const [x1,z1,x2,z2,panes] of [[-22,-274,-7,-274,4],[-7,-274,-1,-271.9,2],[-1,-271.9,5.2,-271.9,2],[5.2,-271.9,7,-275.8,1]]){
  const w=hypot(x2-x1,z2-z1),a=Math.atan2(z1-z2,x2-x1)
  function part(c,u,y,d,l,h,b){
   const x=x1+cos(a)*u+sin(a)*d,v=z1-sin(a)*u+cos(a)*d
   if(c===pale)add(finish.render,c,x,y,v,l,h,b,0,a)
   else box(c,x,y,v,l,h,b,0,a)
  }
  for(let i=0;i<w;i+=.6)block(x1+i*cos(a),z1-i*sin(a)-.4,.79,1.55,16.5)
  for(let j=0;j<5;j++){
   const base=3.3*j,height=j===0?2.86:j===1?1.94:1.39
   const mid=base+(j===0?1.44:1.81)
   part(pale,w/2,base+1.65,-2.52,w,3.31,4.8)
   part(pale,w/2,base+3.073,-.09,w+.08,.47,.81)
   part(pale,w/2,base+.37,-.085,w+.035,.76,.68)
   part(glass,w/2,mid,-.039,w,height,.23)
   for(let k=0;k<=panes;k++)part(pale,w*k/panes,base+1.61,.059,k===0||k===panes?.38:.48,3.24,.41)
   for(let k=1;k<panes*6;k++)part(steel,w*k/(panes*6),mid,.104,.04,height,.04)
   const bars=j===1?1:8
   for(let k=0;k<bars;k++)part(j===1?black:steel,w/2,mid+height*((k+.5)/bars-.5),.11,w,.032,.048)
   if(j>1&&x1>=-7){
    part(white,1.12,mid-.67,.51,.96,.69,.62)
    for(let k=-3;k<=3;k++)part(steel,1.11,mid-.66+k*.076,.827,.72,.027,.023)
   }
   if(x1===-22){
    for(let side of [-1,1]){
     const x=side===1?7.024:-22.024
     box(glass,x,mid,-282.7,.1,height,10.8)
     for(let k=0;k<7;k++)box(white,x+.083*side,mid,-287.94+k*1.74,.14,height,.155)
    }
   }
  }
 }
 for(let j=0;j<5;j++){
  for(let k=0;k<7;k++)box(glass,-19.49+k*3.93,1.8+j*3.3,-289.44,3,1.52,.13)
 }
 box(0xaba69b,-7.5,16.57,-282.03,29.5,.18,15.37)
 box(white,-8.31,9.85,-273.54,2.65,.61,.46)
 label(-8.31,9.86,-273.29,2.54,.47,'ICT Cell','#953632')
 for(let s of [-1,1]){
  box(white,-5.7+s*3.48,1.84,-270.4,.4,3.68,.42)
  block(-5.7+s*3.48,-270.4,.4,.42,3.68)
  box(glass,-5.7+s,1.47,-272.63,1.96,2.91,.21)
 }
 for(let j=0;j<3;j++)box(0xb0a397,-5.7,.064+j*.114,-271.53-j*.34,7.73,.135,3.88-j*.34)
 box(white,-5.7,3.5,-271.9,7.88,.34,4.14)
 box(0x294774,-5.7,3.76,-269.78,7.95,.81,.11)
 label(-5.7,3.78,-269.705,7.61,.55,'CENTRAL LIBRARY','#fff')
 // Recessed front panel, weathered plinth and red litter bin.
 box(white,-19.2,3.12,-273.36,4.23,6.23,.82)
 box(black,-19.2,3.14,-272.91,3.64,5.91,.14)
 panel(-19.2,3.09,-272.825,3.42,5.72,(c,w,h)=>{
  const g=c.createRadialGradient(w/2,h*.39,10,w/2,h*.4,h*.54)
  g.addColorStop(0,'#f3dbb7');g.addColorStop(1,'#7b3327');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.strokeStyle='#95614a';c.lineWidth=12
  for(let j=0;j<8;j++){
   c.beginPath();c.moveTo(78,782-j*17);c.quadraticCurveTo(344,710-j*26,384,785-j*22)
   c.quadraticCurveTo(450,710-j*26,689,782-j*17);c.stroke()
  }
  c.fillStyle='#603b34';c.font='83px Bangla';c.textAlign='center';c.fillText('গ্রন্থাগার',w/2,h*.79)
  c.fillRect(142,h*.83,484,8)
 },0)
 box(0xb0a397,-19.28,.149,-272.14,6,.298,2.47)
 block(-19.28,-272.14,6,2.47,6.3)
 add(round,red,-19.5,.5,-270.14,.296,1,.296)
 add(round,black,-19.5,1.01,-270.14,.234,.025,.234)
 box(white,-19.5,.57,-269.86,.28,.34,.049)
 for(let i=0;i<12;i++){
  const point=j=>[-19.5+.286*cos(j*PI/12),.97+.32*sin(j*PI/12),-270.14]
  rod(red,point(i),point(i+1),.047)
 }
 add(finish.pavers,0xf0dccc,-12,.007,-264.22,35,.052,14.88)
 add(finish.pavers,0xecdacf,-28,.002,-262.24,17,.049,11.79)
 // Two patterned bench rings plus the straight runs near the walk.
 const tile=finish.mosaic
 function seat(x,z,l,a=0){
  add(tile,white,x,.272,z,l,.5,.498,0,a)
  add(finish.marble,white,x,.531,z,l+.016,.054,.52,0,a)
  const n=Math.ceil(l/.58)
  for(let i=0;i<n;i++){
   const offset=(i+.5)*l/n-l*.5
   block(x+cos(a)*offset,z-sin(a)*offset,.54,.54,.55)
  }
 }
 for(let r of [1.84,4.62]){
  const n=Math.round(2*PI*r/.51)
  for(let j=0;j<n;j++){
   const a=j/n*2*PI
   if(r>2&&cos(a)>.78)continue
   seat(-30.2+r*cos(a),-262.02+r*sin(a),(r+.19)*2*PI/n,PI/2-a)
  }
 }
 seat(-17.8,-257.16,9);seat(-18.25,-258.79,8)
 seat(-28.75,-256.93,4.2)
 add(cyl,0x755d42,-30.2,.027,-262.02,1.56,.056,1.56)
 // Match the two groups of destinations in the close-up, 3.mp4 at 01:06.
 directions(kit,-8.6,-256.74,[
  ['Guest House',0],['Transportation Section',0],['High Voltage Lab',0],
  ['Department of Architecture',2],['Department of BECM',2],['Food Court & Halls',2],['Ziaur Rahman Hall',2]
 ],PI*.21)
 notices(kit,4.17,-258.71,.43)
}

// The full name over the entrance is not reliably legible in the footage.
export function blueWing(kit,x,z,w,d,n){
 const {box,add,rod,round,block,label,finish,shadeSpots}=kit
 const blue=0x9dd8e3,lip=0xb7434e
 const east=x+w/2,h=n*3.46
 const plaster=(...dims)=>add(finish.render,blue,...dims)
 // Recessed connecting gallery and paired returns.
 plaster(x-1.68,h/2,z,w-3.36,h,d)
 block(x-1.68,z,w-3.36,d,h)
 shadeSpots.push([x,z,w*2,d*1.2])
 for(const s of [-1,1]){
  const mid=z+s*9.4
  plaster(east-1.68,h/2,mid,3.39,h,11.2)
  block(east-1.68,mid,3.39,11.2,h)
  plaster(east+.21,h/2,z+s*4.54,1.1,h+.56,1.62)
  box(0x728e91,east+.78,h/2,z+s*4.54,.046,h-.44,.18)
  for(let j=0;j<n;j++){
   const y=j*3.46
   box(lip,east+.52,y+3.19,mid,.99,.153,11.29)
   box(lip,x,y+3.19,z+s*15.21,w,.16,.63)
   for(let i=0;i<3;i++){
    const a=z+s*(6.72+i*3.14)
    box(glass,east+.04,y+2.21,a,.11,1.49,2.32)
    for(let k=-1;k<2;k++)box(steel,east+.11,y+2.21,a+1.094*k,.08,1.53,.059)
    box(steel,east+.12,y+2.55,a,.062,.064,2.34)
    if(!j)for(let k=0;k<7;k++)box(white,east+.153,1.59+k*.21,a,.045,.018,2.34)
    box(glass,x+(i-1)*3.67,y+2.19,z+s*15.06,2.6,1.57,.148)
    box(glass,x-w/2-.064,y+2,mid+(i-1)*3.1,.13,1.62,2.51)
   }
   plaster(east+.17,y+1.72,mid+s*.87,.48,3.46,.39)
   add(round,lip,east+.56,y+.84,z+s*7.97,.138,.14,.138,0,0,PI/2)
  }
 }
 for(let j=0;j<n;j++){
  for(let i=-2;i<3;i++){
   box(glass,east-3.24,j*3.46+1.91,z+i*1.5,.26,2.5,1.47)
   box(black,east-3.07,j*3.46+1.91,z+i*1.5-.74,.12,2.54,.052)
  }
  box(white,east-2.04,j*3.46+3.18,z,3.01,.2,7.64)
  if(j>0)for(let k=0;k<5;k++)box(0x957f67,east-.59,j*3.46+.13+k*.16,z,.053,.056,7.62)
 }
 for(let i=0;i<3;i++)box(0xb0a397,east+.12-i*.4,.064+.115*i,z,3.34,.135,7.88)
 add(round,blue,east+.3,6.46,z,2.71,.38,4.2)
 for(const s of [-1,1])add(round,blue,east+1.24,3.26,z+s*2.67,.293,6.52,.293)
 box(white,east+2.88,6.72,z,.23,.66,7.31)
 label(east+3.01,6.77,z,6.91,.504,'রুয়েট   •   RAJSHAHI','#8f2941',PI/2)
 box(0xb0a397,-2.81,.013,z,8.1,.049,6.57)
 // Low wall with thin pale pickets, and paired lattice gates left open.
 for(let i=0;i<14;i++){
  const a=-371.95-i*2.68
  if(Math.abs(a-z)<4)continue
  const low=a>z?.81:.41
  box(0xb5b3ab,1.65,low/2,a,.31,low,2.68)
  block(1.65,a,.36,2.68,1.53)
  for(let j=0;j<9;j++){
   const b=a-1.34+j*.298
   rod(0xede7d7,[1.65,low,b],[1.65,1.48,b],.021)
   rod(0xede7d7,[1.65,1.48,b],[1.65,1.62,b+.149],.017)
   rod(0xede7d7,[1.65,1.62,b+.149],[1.65,1.48,b+.298],.017)
  }
  for(const y of [low+.17,1.35])box(white,1.65,y,a,.052,.043,2.68)
 }
 for(const s of [-1,1]){
  const a=z+4*s
  box(0xae4931,1.65,.946,a,.62,1.89,.57)
  box(white,1.65,1.94,a,.69,.14,.67)
  block(.06,a,3.7,.58,1.92)
  for(let j=0;j<14;j++)box(0x969999,1.32-j*.243,.86,a,.04,1.5,.04)
  for(let y of [.12,.37,1.34,1.59]){
   box(0x969999,-.26,y,a,3.24,.045,.054)
   if(y===.37||y===1.59)for(let j=0;j<13;j++){
    const u=1.32-j*.243
    for(let k=0;k<2;k++)rod(0x969999,[u,y-k*.25,a],[u-.243,y-(1-k)*.25,a],.018)
   }
  }
 }
 for(let i=0;i<4;i++){
  const b=-372.51-i*.48
  box(0x285f9e,1.23,1.31,b,.12,2.28,.5)
  for(let k=0;k<6;k++)box(0x315d8d,1.31,1.31,b-.2+k*.08,.07,2.27,.024)
 }
 box(0xae4931,-5,.65,-365.12,13.12,1.33,.29)
 notices(kit,3.32,-371.92,PI/2)
 box(0xb0a397,4.08,-.009,-381.62,4.97,.057,8.2)
 rickshaw(kit,4.32,-380.13,PI-.1,0x225452)
 rickshaw(kit,4.52,-383.29,PI-.05,0x128151)
 motorcycle(kit,-.12,-379.95,1.7,0x92232d)
 motorcycle(kit,-.17,-381.14,1.84,0x2e3033)
}
export function roadside(kit){
 directions(kit,10.4,-52.67,[['Central Library',-1],['Auditorium',0],['Cafeteria',0]])
 notices(kit,14.11,-52.31)
 for(const [x,z,a] of [[5.9,-171.88,-.49],[-5.11,-171,.8],[-4.46,-217,1.02],[5.5,-207,-.83],[8.24,-26,-.62],[hallX(4.29),-395,1.19]]){
  kit.box(0x534a45,x,1.38,z,.069,2.74,.072)
  kit.box(0x453473,x,2.24,z,.831,.831,.072,0,a,.785)
  kit.label(x+.044*sin(a),2.26,z+.044*cos(a),.63,.186,'RUET','#fcf3e6',a)
 }
}
