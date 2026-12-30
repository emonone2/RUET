import {doorHardware} from './facades.js'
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
   for(let j=0;j<3;j++)car(kit,65.8+j*3.39,parking,j===2?PI:.025,[0x232634,0x635f59,0xe2dfd2][j])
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

// One ten-storey volume. The recessed double-height lobby and stair
// screens stay opposite the shop in video2, off centre on the west wall.
export function eastBuilding(kit,x,centre,w,d,n,strip){
 const {box,add,block,finish,shadeSpots}=kit
 const panel=0xe3e2dd,frame=0xedece6,edge=0xb8b8b5,floor=3.22,H=n*floor
 const {west:front,east,north,south,lobby:z,entry}=eastBlock
 const bay=front+6.25,returnDepth=11.88
 const solid=(u,y,v,l,h,b)=>{
  add(finish.render,panel,u,y,v,l,h,b)
  block(u,v,l,b,h,y-h/2)
 }
 // Continuous core from the old north edge to the lane behind EEE.
 solid(x+4.5,H/2,centre,w-9,H,d)
 solid(bay+1.42,(H+2*floor)/2,z,2.88,H-2*floor,returnDepth*2)
 shadeSpots.push([x,centre,w*1.46,d*1.42],[bay,z,18,23],[entry,south,14,10])
 function window(u,y,v,side=0){
  const width=1.98
  const piece=(colour,offset,dy,a,b,c,fine=false)=>{
   const put=fine?strip:box
   if(side)put(colour,u+side*offset,y+dy,v,c,b,a)
   else put(colour,u,y+dy,v+Math.sign(v-centre)*offset,a,b,c)
  }
  piece(0x45565a,.049,0,width,2.02,.13)
  piece(frame,.14,0,.065,2.04,.08,true)
  piece(frame,.14,.41,width,.062,.08,true)
  piece(edge,.16,-1.07,width+.23,.105,.44,true)
 }
 // Regular bays wrap the south and north ends. The entrance is one
 // glazed strip in the same grid, with its canopy over the existing path.
 for(let j=0;j<n;j++){
  const y=(j+.5)*floor
  for(let i=0;i<10;i++){
   const u=front+1.7+i*3.12
   window(u,y,north)
   if(i!==5&&i!==6)window(u,y,south)
  }
  for(let i=0;i<15;i++)window(east,y,north+(i+.5)*d/15,1)
  for(let i=0;i<5;i++)window(front,y,south-1.92-i*3.04,-1)
  if(j){
   box(0x32424b,entry,y,south+.13,5.42,floor-.045,.22)
   for(let i=-2;i<=2;i++)box(frame,entry+i*1.32,y,south+.29,.08,floor,.19)
   strip(frame,entry,y+.36,south+.27,5.4,.068,.08)
   box(edge,entry,j*floor,south+.29,5.42,.14,.17)
  }
 }
 box(0x284550,entry,1.61,south+.09,5.4,3.22,.21)
 doorHardware(strip,entry,.24,south+.23,3.14,2.91)
 for(let i=0;i<3;i++)box(0xb6aca1,entry,.06+i*.096,south+1.28-i*.17,7.16,.114,2.64-i*.34)
 solid(entry,3.45,south+1.38,8.34,.34,3.14)
 box(edge,entry,3.27,south+2.93,8.38,.13,.14)
 for(const s of [-1,1]){
  solid(entry+s*3.34,1.65,south+2.44,.38,3.3,.38)
  const end=s===1?south:north,inner=z+s*returnDepth
  solid(front+4.5,H/2,(inner+end)/2,9,H,Math.abs(end-inner))
  solid(bay+1.49,3.22,z+s*8.95,3,6.44,5.86)
  const b=inner+s*2.56
  for(let j=1;j<6;j++)strip(edge,front-.01,H/2,b+(j-3)*.86,.05,H,.026)
  for(let i=0;i<H;i++)strip(edge,front-.01,i,b,.05,.024,5.1)
  for(let j=0;j<n;j++){
   const y=(j+.5)*floor
   // Screened stair towers, with a shadow line behind the slatted grille.
   const u=front+2.42,v=z+s*11.94
   box(0x726f69,u,y,v,3.86,2.84,.13)
   box(panel,u,y-1.42,v-s*.65,4.39,.48,1.56)
   for(let k=-8;k<=8;k++)strip(frame,u+k*.222,y,v-s*1.27,.052,2.95,.061)
   for(let k=-5;k<=5;k++)strip(frame,u,y+k*.235,v-s*1.27,3.92,.046,.06)
   box(panel,u-2,y,v-s*.7,.29,floor,1.58)
   box(0x596065,front+.36,y,v-s*.59,.12,2.62,1.45)
   for(let k=-5;k<=5;k++)strip(frame,front+.25,y+k*.23,v-s*.6,.068,.058,1.53)
   for(let k=0;k<3;k++){
    if(j<3&&k<2)continue
    const a=z+s*[3.18,5.43,8.18][k]
    box(k===2?0x32424b:0x41565c,bay-.04,y,a,.139,2.73,1.99)
    for(let r=-1;r<=1;r++)strip(frame,bay-.137,y,a+r*.505,.046,2.77,.043)
    strip(frame,bay-.15,y+.36,a,.084,.059,2)
   }
  }
  block(front+2.47,z+s*11.37,4.47,1.66,H)
  for(let j=0;j<2;j++)solid(bay-.94,floor,z+s*(2.28+j*4.26),.63,6.44,.54)
 }
 box(0x555858,bay+2.66,2.86,z,.12,5.73,11.64)
 box(0x262628,bay+2.56,1.67,z,.16,3.36,4.86)
 for(let j=-2;j<=2;j++){
  const b=z+j*2.41
  box(0x32424b,bay+2.51,4.56,b,.15,1.17,1.78)
  strip(frame,bay+2.4,4.56,b,.051,1.22,.054)
 }
 box(0x898988,bay+2.34,3.41,z,.58,.29,12.28)
 for(const s of [-1,1]){
  box(0x878482,bay+2.41,1.69,z+4.02*s,.33,3.38,3.11)
  box(0x323239,bay+2.19,1.45,z+4.02*s,.16,2.91,1.92)
 }
 solid(bay-.8,6.54,z,3,.31,13.6)
 box(0x41565c,bay-.11,7.98,z,.13,2.52,13.39)
 for(let j=-8;j<=8;j++)strip(frame,bay-.23,7.98,z+j*.82,.09,2.62,.067)
 for(const y of [6.75,8.26,9.28])strip(frame,bay-.25,y,z,.12,.071,13.45)
 box(0xb0a397,front+.72,.003,z,12,.074,9.46)
 for(let i=0;i<4;i++)box(grey,bay-1.88+i*.28,.05+.103*i,z,1.98-.49*i,.149,11.7)
 // A single continuous roof slab and low parapet span both former labs.
 solid(x,H+.176,centre,w+.41,.38,d+.31)
 for(const s of [-1,1]){
  box(frame,x,H+.49,centre+s*d/2,w+.29,.34,.17)
  box(frame,x+s*w/2,H+.49,centre,.17,.34,d)
 }
}
