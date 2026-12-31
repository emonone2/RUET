import {doorHardware} from './facades.js'
import {gateTower,turned} from './gate-tower.js'
// Looking east from Lab Road. The side wings stop at the four-level gallery.
// The two gate openings straddle the tree in the round-ended brick island.
import * as T from 'three'
import {eee,eastBlock} from './layout.js'
import {shelter,car,motorcycle} from './street.js'
const {PI,sin,cos}=Math
const cream=0xf3ecda,ivory=0xf2f1e8,cyan=0x96caca,grey=0xaba69b,bronze=0x9b8970
const shadow=0x343333,iron=0x4d4a45,grille=0xdad1b5,brick=0xa45b45,cap=0x834437

function gates(kit,z,strip){
 const {box,block,add,shadeSpots,panel}=kit,g=eee.gate
 const ring=new T.TorusGeometry(.113,.012,5,14)
 function post(b){
  box(grey,g-.08,1.11,z+b,.36,2.26,.31)
  box(cap,g-.08,2.26,z+b,.4,.09,.35)
  block(g-.08,z+b,.36,.31,2.32)
 }
 // Each bay follows its chord. Fine bars and open rings follow the same arc.
 function bay(x1,z1,x2,z2,loops){
  const a=Math.atan2(x2-x1,z2-z1),l=Math.hypot(x2-x1,z2-z1)
  const point=(t,y)=>[x1+t*(x2-x1),y,z+z1+t*(z2-z1)]
  box(brick,...point(.5,.47),.21,.98,l+.048,0,a)
  box(0xb59679,...point(.5,.97),.232,.074,l+.035,0,a)
  box(cap,...point(.5,2.15),.28,.12,l+.057,0,a)
  strip(grille,...point(.5,1.872),.038,.03,l,0,a)
  for(let i=0;i<loops;i++){
   add(ring,grille,...point((i+.5)/loops,1.99),1,1,1,0,a-PI/2)
   for(const t of [i,i+.5])strip(grille,...point(t/loops,1.46),.026,.936,.026)
  }
  block((x1+x2)/2,z+(z1+z2)/2,.2+Math.abs(x2-x1),.18+Math.abs(z2-z1),2.21)
 }
 for(const s of [-1,1]){
  post(s*1.51);post(s*5.65)
  for(let i=0;i<3;i++){
   const b=s*(5.65+i*3.2)
   bay(g,b,g,b+s*3.2,13);post(b+s*3.2)
  }
  bay(g,s*15.25,66,s*15.25,10)
  // Gate leaves are folded back along the driveways, leaving both lanes open.
  for(const b of [1.51,5.65]){
   const u=z+s*b
   for(let i=0;i<=16;i++){
    const a=g+i*.128
    strip(grille,a,1.078,u,.026,1.96,.026)
    if(i%2)add(ring,grille,a,1.93,u,1,1,1)
   }
   for(const y of [.13,.46,1.81,2.06])box(bronze,g+1.02,y,u,2.1,.044,.055)
   block(g+1.02,u,2.1,.08,2.1)
  }
 }
 const arc=t=>[g-1.51*sin(PI*t),1.51*cos(PI*t)]
 for(let i=0;i<10;i++)bay(...arc(i/10),...arc((i+1)/10),2)
 shadeSpots.push([g,z,6,5])
 panel(g-.27,1.57,z+5.65,.285,.42,(c,w,h)=>{
  c.fillStyle='ivory';c.fillRect(0,0,w,h)
  for(let i=0;i<8;i++){
   c.fillStyle=['#be4b2a','#37455a','#ae8442','#7d7274'][i%4]
   c.fillRect(.065*w,(i*.109+.05)*h,.87*w,(i%3?.038:.08)*h)
  }
 },-PI/2)
}

export function electrical(kit,x,z,w,d,n,strip){
 const {add,box,block,finish,shadeSpots,label,round}=kit
 const g=eee.gate,front=x-w/2,rear=x+w/2-eee.back,face=rear-1.83
 const height=3.18,top=n*height
 const wall=(c,...args)=>add(finish.render,c,...args)
 gates(kit,z,strip)
 // Both sides have warm metal screens, but the south return facing the
 // courtyard has smaller office windows and individual condensers.
 for(const s of [-1,1]){
  const side=z+s*(d-eee.wing)/2,len=rear-front,mid=front+len/2
  wall(cream,mid,3.45,side,len,6.9,eee.wing)
  block(mid,side,len,eee.wing,6.9)
  shadeSpots.push([mid,side,len*1.48,11])
  box(0x686258,mid,.14,side,len+.1,.32,eee.wing+.1)
  box(cream,mid,6.94,side,len+.27,.18,eee.wing+.22)
  box(cyan,mid,3.05,side,len+.69,.35,eee.wing+.92)
  box(0x759796,mid,2.87,side,len+.74,.045,eee.wing+.95)
  for(const dir of [-1,1]){
   const b=side+dir*eee.wing/2,office=s===1&&dir===-1
   for(let i=0;i<9;i++){
    const span=len/9,a=front+span*(i+.5)
    for(let k=0;k<2;k++){
     const door=office&&!k&&i%3===0
     const y=k?5.13:1.5,h=door?2.89:office?1.41:k?1.87:2.46,win=office?1.54:span-.14
     box(door?0x285784:office?0x32424b:0x5f5448,a,y,b+.043*dir,win,h,.098)
     for(let j=-4;j<=4;j++)strip(office?iron:bronze,a+j*win/9,y,b+.12*dir,.037,h,.039)
     for(let j=-6;j<=6;j++)strip(office?iron:0xd4bf9d,a,y+h*j/13,b+.146*dir,win,.035,.039)
     wall(ivory,a-span/2,y,b+.115*dir,.136,h+.17,.31)
    }
    if(office&&i%3!==2){
     box(grey,a,4.05,b-.31,.89,.59,.49)
     add(round,iron,a-.128,4.05,b-.575,.23,.047,.23,PI/2)
     for(let j=-3;j<=3;j++)strip(ivory,a-.128,4.05+j*.055,b-.6,.44,.026,.02)
    }
    strip(iron,a,3.39,b+.075*dir,span-.28,.093,.18)
   }
  }
  for(const y of [1.51,5.13]){
   const h=y<3?2.67:1.85
   box(shadow,front-.05,y,side,.106,h,3.87)
   for(let j=-10;j<=10;j++)strip(bronze,front-.14,y,side+j*.18,.049,h,.036)
   for(let j=-8;j<=8;j++)strip(grille,front-.15,y+j*h/17,side,.042,.034,3.9)
  }
  const parking=z+s*7.89
  shelter(kit,69.22,parking,10.18,4.86,3)
  box(0xb0a397,69.22,.003,parking,10.6,.043,5.34)
  if(s<0){
   for(let j=0;j<3;j++)car(kit,65.8+j*3.39,parking-.2,j===2?PI:.025,[0x232634,0x635f59,0xe2dfd2][j])
  }else{
   for(let j=0;j<7;j++)motorcycle(kit,65.33+j*1.29,parking-.35,PI-.28,[0x262629,0x184876,0x8d3034][j%3])
  }
  // Side beds, flanking the traffic lanes behind the two shelters.
  for(let i=0;i<4;i++){
   const a=75.91+i*3.18,b=z+s*7.28
   for(const t of [-1,1]){
    box(0xc6c3b4,a,.15,b+t*1.27,3,.32,.12)
    box(0xd7d9d4,a+t*1.45,.15,b,.13,.32,2.54)
   }
   box(0x765b41,a,.109,b,2.8,.26,2.42)
  }
 }
 // Actual open arches. Behind them a dark recessed glazed wall, stairs and
 // a long corridor are visible from both gates.
 wall(cream,rear+eee.back/2,top/2,z,eee.back,top,d)
 block(rear+eee.back/2,z,eee.back,d,top)
 shadeSpots.push([rear,z,17,d*1.44])
 const pitch=d/13,a=pitch/2,head=new T.Shape()
 head.moveTo(-a,0);head.quadraticCurveTo(0,1.05,a,0)
 head.lineTo(a,.81);head.lineTo(-a,.81);head.closePath()
 const arch=new T.ExtrudeGeometry(head,{depth:.27,bevelEnabled:false,curveSegments:10})
 for(let f=0;f<n;f++){
  const low=height*f,y=low+height
  wall(ivory,rear-.93,y-.08,z,2.35,.23,d+.22)
  block(rear-.93,z,2.35,d,.23,y-.19)
  for(let j=-6;j<=6;j++){
   const b=z+j*pitch,door=!f&&Math.abs(j)<2
   add(arch,cream,face,y-.84,b,1,1,1,0,-PI/2)
   wall(ivory,face-.12,low+1.21,b-a,.31,2.46,.155)
   if(!f)block(face-.12,b-a,.31,.16,2.46)
   if(door)doorHardware(strip,rear-.186,.21,b,2,2.5,-PI/2)
   box(0x354953,rear-.06,low+1.37,b,.15,door?2.72:1.87,2.03)
   for(let k=-3;k<=3;k++)strip(iron,rear-.15,low+1.37,b+.267*k,.03,door?2.72:1.87,.033)
   if(f){
    wall(cream,face-.137,low+.42,b,.29,.91,pitch+.005)
    strip(ivory,face-.14,low+.91,b,.35,.066,pitch)
   }
   box(0x45565a,x+w/2+.04,low+1.65,b,.1,1.56,1.66)
  }
  for(const s of [-1,1])for(let j=-1;j<=1;j++)
   box(0x354953,rear+3.5+j*2.06,low+1.71,z+s*d/2,.98,1.83,.16)
 }
 wall(cream,face,top+.12,z,.98,.32,d+.41)
 wall(ivory,rear+2,top+.98,z+1.67,3.73,2.1,3.42)
 box(0x938e82,rear+2,top+2.13,z+1.67,4.12,.21,3.85)
 for(let i=0;i<3;i++)box(grey,face-.19+i*.33,.06+i*.111,z,2.53-i*.64,.15,6.68)
 box(0xb9cde3,face-.33,height+.41,z,.083,.83,4.6)
 label(face-.378,height+.41,z,4.36,.44,'Electrical & Electronic Engineering','#263a60',-PI/2)
 // Raised kerbs and clay pots around the central pine.
 box(0x846444,77,.036,z,13.65,.123,3.16)
 block(77,z,13.65,3.09,1.09)
 for(const s of [-1,1]){
  box(0xbfb59e,77,.102,z+s*1.58,13.77,.209,.128)
  box(0xbfb59e,77+s*6.84,.102,z,.135,.209,3.17)
  for(let i=0;i<4;i++){
   const b=z+s*(.48+.49*(i%2)),u=69.8+14.45*Math.floor(i/2)
   add(round,0x995138,u,.179,b,.225,.36,.225)
   add(round,0xd99463,u,.344,b,.25,.085,.25)
   add(round,0x614635,u,.39,b,.211,.025,.211)
  }
 }
}

// The same building as the one behind the tin fence, turned to face Lab Road.
// Its court opens opposite the shop; the south door serves the lane behind EEE.
export function eastBuilding(kit,x,centre,w,d,n,strip){
 const {box,add,block,finish,shadeSpots}=kit
 const {west:front,south,lobby,entry}=eastBlock
 gateTower(...turned(kit,strip,x,centre),x,centre,w,d,n,false)
 box(0xb0a397,front-2.6,.003,lobby,5.4,.074,7)
 const solid=(u,y,v,l,h,b)=>{
  add(finish.render,0xf7f7f2,u,y,v,l,h,b)
  block(u,v,l,b,h,y-h/2)
 }
 box(0x284550,entry,1.61,south+.09,5.4,3.22,.21)
 doorHardware(strip,entry,.24,south+.23,3.14,2.91)
 for(let i=0;i<3;i++)box(0xb6aca1,entry,.06+i*.096,south+1.28-i*.17,7.16,.114,2.64-i*.34)
 solid(entry,3.45,south+1.38,8.34,.34,3.14)
 for(const s of [-1,1])solid(entry+s*3.34,1.65,south+2.44,.38,3.3,.38)
 shadeSpots.push([entry,south,14,10])
}
