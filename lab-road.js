import {labSheds} from './layout.js'
import {car,motorcycle,rickshaw} from './street.js'
import {utility} from './streetscape.js'
const {sin,cos,PI}=Math
const steel=0x655e55,glass=0x32424b,cement=0xb5b3ab,pale=0xd7d9d4

// Sloping, overlapping sheets with horizontal ribs. A gap on the east
// opens across the drive into the unfinished tower.
function sheets({box,block,group},x,z,end,turn=false,dark=false){
 const count=Math.ceil(Math.abs(end-(turn?x:z))/2.65)
 const step=(end-(turn?x:z))/count
 for(let j=0;j<count;j++){
  const a=(j+.5)*step,u=x+(turn?a:.05*sin(j*4)),v=z+(turn?0:a)
  const length=Math.abs(step)+.024,h=1.76+.071*cos(j*3.6)
  const tone=dark?[0x716c65,0x898781,0x777773]:[0xb7b0a5,0xc9c7c1,0xaba39d,0x9b9083]
  const panel=(c,y,t,l,b)=>box(c,u,y,v,turn?l:b,t,turn?b:l)
  group('tin',()=>{
  panel(tone[j%tone.length],h/2,h,length,.069)
  for(let i=0;i<17;i++)panel(i===2&&j%4===0?0x906448:dark?0x5e5b57:0x807870,h*(i+.37)/17,.044,length,.102)
  block(u,v,turn?length:.13,turn?.13:length,h)
  })
  box(steel,u-(turn?step/2:0),h*.56,v-(turn?0:step/2),.129,h*1.13,.126)
 }
}
function channel({box},...points){
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i]
  const a=Math.atan2(u-x,v-z),l=Math.hypot(u-x,v-z)
  box(0x453d32,(x+u)/2,.014,(z+v)/2,.42,.024,l+.09,0,a)
  for(const s of [-1,1])box(cement,(x+u)/2+s*.244*cos(a),.078,(z+v)/2-s*.244*sin(a),.11,.196,l+.12,0,a)
 }
}
function sign({rod,panel,box,block},x,z,lines,angle=0){
 const w=1.62,h=.4+.25*lines.length
 rod(steel,[x,0,z],[x,1.21-h*.5,z],.049)
 block(x,z,.12,.12,1.63)
 box(0x532f54,x,1.22,z,w,h,.07,0,angle)
 panel(x+.041*sin(angle),1.22,z+.041*cos(angle),w,h,(c,W,H)=>{
  const fill=(color,u,v,l,t)=>{c.fillStyle=color;c.fillRect(u*W,v*H,l*W,t*H)}
  fill('#583659',0,0,1,1);fill('#301933',.022,.026,.956,.948)
  c.font='44px UI';c.fillStyle='#b6d9ca';c.fillText('RUET',44,65)
  lines.forEach(([name,dir],i)=>{
   const y=H-(lines.length-i-.27)*119
   fill('#8d7789',.057,(y+19)/H,.886,.004)
   c.font='49px Text';c.fillStyle='#f8f4e8';c.fillText(name,42,y,W*.73)
   // Draw the arrows explicitly, including the bent arrow for Fitting Shop.
   c.save();c.translate(W*.869,y-16)
   c.strokeStyle='#f8f4e8';c.lineWidth=7;c.beginPath()
   if(dir==='↑')c.rotate(-PI/2)
   else if(dir==='↰'){c.moveTo(28,19);c.lineTo(0,19);c.rotate(-PI/2)}
   else if(dir==='←')c.rotate(PI)
   c.moveTo(-27,0);c.lineTo(29,0);c.lineTo(7,-19);c.moveTo(29,0);c.lineTo(7,19)
   c.stroke();c.restore()
  })
 },angle)
}
function lowBlock(kit,x,z,w,d,high,tin=false){
 const {box,block,shadeSpots}=kit
 box(pale,x,high/2,z,w,high,d);block(x,z,w,d,high)
 box(0x5d5b52,x,.23,z,w+.09,.49,d+.07)
 box(tin?0x706863:cement,x,high+.07,z,w+.89,.167,d+.91)
 box(tin?0x935548:0xbfbcb3,x,high-.26,z,w+.54,.42,d+.58)
 shadeSpots.push([x,z,w*1.52,d*1.5])
 for(const s of [-1,1]){
  const side=x+s*w/2
  for(let j=0;j<Math.floor(d/3.1);j++){
   const b=z+d/2-1.99-3.1*j
   box(tin&&j===1?0x315a62:glass,side+s*.025,1.87,b,.12,tin&&j===1?3.44:1.66,2.27)
   for(let k=-3;k<=3;k++)box(steel,side+s*.11,1.87,b+.306*k,.06,1.65,.044)
   box(steel,side+s*.11,2.15,b,.065,.058,2.29)
  }
  for(let j=0;j<w-1;j+=3.21)box(glass,x-w/2+j+1.7,1.71,z+s*d/2,2.39,1.76,.13)
 }
 if(!tin){
  for(let i=1;i<d;i++)box(0x999b9a,x+w/2,high/2,z-d/2+i,.028,high,.022)
  for(let i=1;i<high;i++)box(0x999b9a,x+w/2,i,z,.028,.025,d)
 }
}
// A west-facing side elevation across the end of the spur. The first bus
// visible from the intersection is parked perpendicular to the road.
function parkedBus({add,vehicleWindow,rod,round,box,block,label,shadeSpots},x,z){
 const belt=0x712933
 box(0xede4d3,x,1.76,z,2.51,2.61,10.24)
 box(belt,x,.75,z,2.58,.67,10.39)
 box(0x302f2e,x,.38,z,2.36,.26,10.37)
 for(const s of [-1,1]){
  const a=x+s*1.29
  box(belt,a,1.26,z,.055,.106,10.31)
  for(let k=-4;k<=4;k++){
   vehicleWindow(a,2.32,z+k*1.12,.052,1.12,1.033)
   box(steel,a+s*.042,2.53,z+k*1.12,.046,.043,1.1)
  }
  vehicleWindow(x,2.31,z+s*5.13,2.38,1.24,.063)
  box(0xded9ce,x,.94,z+s*5.21,.64,.28,.07)
  box(0x303032,x,.47,z+s*5.21,2.51,.21,.17)
  for(const t of [-1,1]){
   rod(0x202427,[x+t*.54-.45,1.78,z+s*5.18],[x+t*.54+.39,1.95,z+s*5.18],.025)
   box(0x373536,a+s*.22,2.36,z+t*4.82,.139,.48,.166)
   box(steel,a+s*.101,2.53,z+t*4.82,.33,.053,.059)
   box(0xf2e5c9,x+t*.93,1.04,z+s*5.21,.42,.27,.08)
   add(round,0x282628,a,.537,z+t*3.32,.54,.37,.54,0,0,PI/2)
   add(round,steel,a,.537,z+t*3.32,.287,.411,.287,0,0,PI/2)
  }
 }
 label(x-1.329,1.53,z,6.24,.378,'রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়','#512a2a',-PI/2)
 block(x,z,2.74,10.32,3.16)
 shadeSpots.push([x,z,5.6,13.32])
}
// Yellow cab and blue dropside bed at the palm avenue footpath.
function flatbed({box,block,add,round,shadeSpots,vehicleWindow},x,z){
 const yellow=0xe8a625,blue=0x315381
 box(0x373439,x,.59,z,5.92,.32,1.87)
 box(yellow,x-2.15,1.42,z,1.68,1.88,2.18)
 vehicleWindow(x-3.01,1.79,z,.058,.74,2.03)
 box(steel,x-3.03,.71,z,.14,.22,2.17)
 box(blue,x+.99,.88,z,4.27,.25,2.26)
 for(const s of [-1,1]){
  vehicleWindow(x-2.19,1.81,z+1.093*s,1.22,.71,.061)
  box(blue,x+1,1.28,z+s*1.084,4.28,.62,.11)
  for(let j=-1;j<4;j++)box(0x4879ac,x+j,1.27,z+s*1.16,.063,.63,.054)
  for(const u of [-2.1,2.19]){
   add(round,0x282627,x+u,.46,z+s*1.04,.474,.33,.474,PI/2)
   add(round,steel,x+u,.46,z+s*1.04,.251,.37,.251,PI/2)
  }
 }
 box(yellow,x-1.012,1.82,z,.14,1.81,2.22)
 block(x,z,6.12,2.29,2.68);shadeSpots.push([x,z,8,4.65])
}
export function labRoad(kit){
 for(const row of labSheds)lowBlock(kit,...row)
 kit.group('bus',()=>parkedBus(kit,93.36,-254.1))
 kit.group('car',()=>flatbed(kit,30.82,-246.6))
 const {box,block,add,stone,cyl,round,rod,label,panel,shadeSpots}=kit
 // West side of the road opposite CSE, behind the wall returning from the red hut.
 sheets(kit,54.02,-72,-128.96)
 sheets(kit,54.02,-128.96,32,true)
 channel(kit,[54.64,-118],[54.64,-127.52],[53.94,-129.01],[51.83,-129.78],[33,-129.78])
 utility(kit,[[54.5,-80.8],[54.67,-99.28],[54.71,-117.33],[54.8,-128.5],[54.63,-152.1],[54.66,-170.47]])
 for(const [x,z,facing] of [[54.12,-77,1],[54.12,-112.7,1],[61.67,-193.98,-1],[59.98,-236.4,-1]]){
  const dir=facing*PI/2
  box(0xffd661,x,1.63,z,.05,.49,.86)
  label(x+.029*facing,1.69,z,.76,.137,'সাবধান','#372a28',dir)
  label(x+.029*facing,1.54,z,.78,.098,'নির্মাণ কাজ চলছে','#372a28',dir)
 }
 for(const [x,z] of [[54.14,-76.12],[54.14,-84.32],[54.14,-102.9]]){
  box(0xb5a0ba,x,1.26,z,.047,.926,.73)
  label(x+.029,1.38,z,.66,.166,'RUET','#412457',PI/2)
  for(let i=0;i<4;i++)box(0x61487c,x+.032,1.2-i*.079,z,.014,.035,.47)
 }
 // The AC block, inspection covers and a ring of rubble under the painted trees.
 for(const [x,z] of [[63.18,-94.52],[64.04,-96.77],[61.84,-110.95]]){
  add(round,0x91897d,x,.085,z,.82,.19,.82)
  add(round,0x736556,x,.183,z,.574,.035,.574)
  for(let k=-3;k<=3;k++)box(steel,x,.208,z+.123*k,1-.043*k*k,.019,.052)
 }
 for(let i=0;i<22;i++){
  const a=PI*i/11
  add(cyl,i%3?0x999589:0x708c99,63.21+cos(a)*1.46,.172,-104+sin(a)*1.46,.209,.364,.209)
 }
 for(let i=0;i<115;i++){
  const a=2.397*i,r=.53+Math.abs(sin(i*.38))
  add(stone,i%3?0xc6b9a0:0x878582,63.21+cos(a)*r,.182+.079*sin(i),-104+sin(a)*r,.17,.142,.18,i,a)
 }
 // Facing west at the Fluid junction. Separate from the gap along the CSE return.
 sign(kit,53.19,-136.72,[['EEE','→'],['Fluid Mechanics Lab','←']],PI/2)
 channel(kit,[60.93,-129.5],[66.16,-130.18],[72.31,-130.3],[84,-130.3])
 for(let s of [-1,1]){
  box(cement,62.95,.21,-130.98+s*.98,2.12,.46,.14)
  box(cement,62.95+s*.99,.21,-130.98,.14,.46,2.02)
 }
 rickshaw(kit,71.15,-129.2,1.56,0x236451)
 car(kit,39.61,-141.5,1.54,0x666668)
 box(0x393733,46,1.68,-144.1,3.06,3.33,.17)
 box(0x9b978a,46,.096,-143.15,3.3,.27,1.72,.132)
 // Beyond EEE the lane passes a small tin shop and the tower site opposite.
 box(0x716557,52.64,2.98,-204.8,2.54,.108,10.92,0,0,-.145)
 for(let i=-1;i<=1;i++){
  const a=-205+i*4.87
  rod(steel,[53.63,0,a],[53.63,2.93,a],.052);block(53.63,a,.13,.13,2.96)
  box(i===1?0x558481:0x876852,52.68,.46,a+.36,.56,.89,1.78)
  box(0xc39c7a,52.68,.946,a+.36,.81,.084,1.88)
 }
 // A small display and a red door under the shop eaves.
 box(0x80433a,52.17,1.27,-207.1,.105,2.51,1.43)
 for(let i=0;i<5;i++)box(i%2?0x813b24:0x44868b,52.79,1.09,-204.8+.164*i,.088,.28,.093)
 motorcycle(kit,53.01,-201.7,2.03,0x39373c)
 sheets(kit,62.65,-185.22,-198.34,false,true)
 sheets(kit,62.65,-206.4,-222.73,false,true)
 sheets(kit,60.11,-227,-247.62,false,true)
 channel(kit,[62.06,-207],[62.06,-222.37])
 channel(kit,[60.17,-247.96],[63,-248.67],[78.27,-248.67])
 for(let i=0;i<84;i++){
  const a=2.4*i,r=1.33*cos(7*i),x=64.65+cos(a)*r,z=-197.42+sin(a)*r
  add(stone,i%5?0xb2a592:0xa6664a,x,.22+.57*(1-Math.abs(r)),z,.42,.28,.27,a,.5*i)
 }
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)box(0xab533a,66.37+.29*i,.106+.161*j,-207.9,.27,.153,.69)
 utility(kit,[[54.06,-191.65],[54.21,-211.55],[52.43,-231.68],[50.54,-247.8],[50.27,-258.34]])
 sign(kit,58.46,-241.2,[['Institute Building','↑'],['Guest House / Teachers’ Dormitory','→']])
 sign(kit,40,-39.25,[['Admin Building','→'],['Main Gate','↑']],PI/2)
 sign(kit,41.1,-256.85,[['Fitting Shop','↰'],['Central Library','←'],['Tong/ Food Court','←'],['Students’ Hall','←']])
 for(const s of [-1,1])rod(steel,[62.1+s*1.68,0,-248.4],[62.1+s*1.68,4.12,-248.4],.061)
 box(0x205085,62.1,2.45,-248.42,3.48,3.39,.09)
 panel(62.1,2.45,-248.47,3.46,3.38,(c,w,h)=>{
  c.fillStyle='#275f99';c.fillRect(0,0,w,h)
  c.fillStyle='#f1ebd6';c.font='41px UI';c.fillText('RUET',34,63)
  c.fillStyle='#94b9c8';c.fillRect(33,94,w-66,h*.42)
  for(let i=0;i<12;i++){
   const b=i<3||i>8?140:193
   c.fillStyle='#e3dfd6';c.fillRect(119+43*i,b,44,391-b)
   c.fillStyle='#495567'
   for(let j=b+16;j<373;j+=27)c.fillRect(127+43*i,j,24,21)
  }
  c.fillStyle='#c9d8df'
  for(let i=0;i<9;i++)c.fillRect(48,465+29*i,398+167*cos(i*4),7)
 },PI)
 // The brown folding leaves at the far end of the spur, behind the bus.
 box(0x914e33,97,2.31,-256,2.11,4.62,17)
 block(97,-256,2.11,17,4.62)
 box(0x686363,96.51,4.7,-256,3.56,.19,17.29,0,0,.07)
 for(let j=-4;j<=4;j++){
  const b=-256+j*1.86
  box(steel,95.86,2.3,b,.1,4.6,.10)
  for(const s of [-1,1])rod(0xbd9e77,[95.83,2.78,b],[95.83,4.27,b+s*.91],.04)
  box(0xe4ceab,95.8,2.76,b,.052,.26,.3)
 }
 // Low return with red eaves along the palm avenue. Leave the food court open.
 for(let i=0;i<5;i++)box(pale,30.46+2.47*i,1.47,-258.12,.227,3,.24)
 box(pale,35.31,3.06,-258.7,10.64,.26,1.99)
 box(0x9a503f,35.31,3.22,-258.7,10.72,.091,2.04)
 for(let i=0;i<4;i++)box(0xb0a397,45.41,.05+i*.08,-256.81-i*.31,5.33,.13,.36)
 motorcycle(kit,57.2,-256.96,1.21,0x732634)
 shadeSpots.push([35.4,-258,14,5])
}
