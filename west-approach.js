// The marked plot is west of the gate drive. Both entrances face east.
import {buildings,busBays} from './layout.js'
import {doorHardware} from './facades.js'

const cream=0xecefed,white=0xf9faf7,concrete=0xd8dfe1,slate=0x384852,
 frame=0xa4b6b9,pane=0x41565c,teal=0x1c5562,steel=0x536369,paving=0xb0a397
const {PI,hypot,atan2}=Math

// The same edges and heights control the visible treads and player footing.
const [,towerX,towerZ,towerW]=buildings.find(b=>b[6]==='westTower')
const steps=[4.12,3.6,3.08],stepWidth=8.36,riser=.129
const firstEdge=towerX+towerW/2+.9
export function gateTowerHeight(x,z){
 if(x<firstEdge||x>firstEdge+steps[0]||Math.abs(z-towerZ)>stepWidth/2)return 0
 return riser*steps.filter(length=>x<=firstEdge+length).length
}

export function westTower({add,box,block,rod,cyl,shadeSpots},strip,x,z,w,d,floors){
 const lift=3.46,lobby=4.4,h=lobby+(floors-1)*lift,front=x+w/2
 const sides=[-1,1],bay=(d-8)/8
 box(cream,x,h/2,z,w,h,d)
 block(x,z,w,d,h)
 box(slate,x,.29,z,w+.21,.58,d+.2)
 shadeSpots.push([x,z,w*1.75,d*1.4],[front,z,15,18])

 // V03 P04. Two projecting gallery ends flank a recessed centre.
 // The broad white returns and narrower stair lights span all ten floors.
 const glass=(y,zz,width,height,dx=.06)=>{
  box(pane,front+dx,y,zz,.15,height,width)
  strip(frame,front+dx+.1,y,zz,.05,height,.055)
  strip(frame,front+dx+.1,y+height*.21,zz,.05,.06,width)
 }
 for(const s of sides){
  const tip=z+s*(d/2-1.45)
  box(white,front+1.94,h/2,tip,4.14,h+.4,2.9)
  box(white,front+1.61,h/2,z+s*10.48,3.36,h,.46)
  block(front+1.96,tip,4.04,2.9,h)
  block(front+1.65,z+s*10.48,3.31,.46,h)
  box(cream,front+.48,h/2,z+s*8.94,1,h+.62,3.04)
  block(front+.5,z+s*8.94,1,3.04,h)
  for(let f=0;f<floors;f++){
   const top=lobby+f*lift,y=top-1.78
   glass(y,z+s*8.94,2.23,2.86,1.01)
   const a=z+s*12.72
   box(0x495059,front+.049,y,a,.1,3.18,4.42)
   box(white,front+1.9,top-.28,a,4,.57,4.72)
   box(white,front+3.52,y,a,.46,3.41,.27)
   if(f){
    for(let i=-9;i<=9;i++)strip(steel,front+3.63,y,a+i*.242,.059,f>6?3.06:1.15,.036)
    for(let k=0;k<4;k++)strip(steel,front+3.61,y-.81+k*.261,a,.058,.047,4.42)
    block(front+1.9,a,3.92,4.6,.57,top-.57)
   }
  }
 }
 for(let f=0;f<floors;f++){
  const y=lobby+f*lift-1.73
  for(let i=-4;i<=4;i++){
   const zz=z+i*(d-3)/9
   box(pane,x-w/2-.05,y,zz,.14,1.92,bay-.82)
   strip(frame,x-w/2-.14,y,zz,.06,1.93,.066)
   box(white,x-w/2-.19,y+1.05,zz,.49,.13,bay-.51)
  }
  if(f<2)continue
  for(let i=-1;i<=1;i++){
   const zz=z+i*4.36
   glass(y,zz,2.78,1.78)
   for(let k of [-1,1])strip(white,front+.23,y,zz+k*1.18,.47,3.46,.18)
   strip(concrete,front+.21,y-1,zz,.47,.24,2.9)
  }
 }
 // Short elevations have paired openings, awnings and pale returns.
 for(const end of sides){
  const wall=z+end*d/2
  for(const s of sides){
   box(concrete,x+s*(w/2-1.05),h*.5,wall+end*.12,2.15,h,.29)
   rod(steel,[x+8.4*s,.3,wall+end*.33],[x+8.4*s,h,wall+end*.33],.075)
  }
  for(let f=0;f<floors;f++){
   const y=lobby+f*lift-1.81
   for(let i=-2;i<=2;i++){
    const xx=x+3.04*i
    box(pane,xx,y,wall+end*.075,2.47,1.85,.16)
    strip(frame,xx,y,wall+end*.17,.066,1.86,.07)
    strip(frame,xx,y+.5,wall+end*.17,2.49,.055,.075)
    box(white,xx,y+1.09,wall+end*.37,2.85,.14,.86)
   }
  }
 }
 // Double-height entry underneath a dark band of four windows.
 const top=lobby+lift
 box(0x30353b,front+.085,top/2,z,.19,top,14.6)
 for(let k=-2;k<=2;k++){
  box(pane,front+.22,2.06,z+k*2.6,.15,3.54,2.49)
  if(Math.abs(k)<2)doorHardware(strip,front+.31,.38,z+k*2.6,2.42,3.04,PI/2)
 }
 for(const s of sides){
  for(const zz of [4.53,7.08]){
   box(cream,front+3.8,top/2,z+s*zz,.52,top,.54)
   block(front+3.8,z+s*zz,.52,.54,top)
  }
  box(white,front+2.12,top/2,z+s*7.28,4.24,top,.22)
  block(front+2.12,z+s*7.28,4.24,.22,top)
 }
 box(white,front+2.25,top,z,4.62,.51,15.09)
 box(slate,front+2.09,top+1.58,z,4.24,2.85,14.69)
 block(front+2.12,z,4.5,14.95,3.35,top-.25)
 for(let i=-1.5;i<=1.5;i++){
  const zz=z+i*3.65
  box(white,front+4.25,top+1.67,zz,.16,1.73,2.25)
  glass(top+1.67,zz,2.02,1.51,4.34)
 }
 box(white,front+2.15,top+3.14,z,4.5,.32,14.93)
 steps.forEach((length,j)=>box(paving,firstEdge+length/2,(j+.5)*riser,z,length,riser,stepWidth))
 box(0xc7a480,front+3.52,.015,z,6.96,.062,13.58)

 // A low plinth on the north return, visible from the Architecture drive.
 box(white,x,1.86,z-d/2-1.15,w,3.72,2.32)
 block(x,z-d/2-1.15,w,2.32,3.72)
 for(let i=-3;i<=3;i++){
  box(pane,x+i*2.67,1.81,z-d/2-2.34,1.98,1.72,.14)
  strip(steel,x+i*2.67,1.8,z-d/2-2.44,.065,1.72,.055)
 }
 // Parapet with metal coping, roof access, solar racks and water tanks.
 box(0xaba69b,x,h+.09,z,w+.39,.19,d+.47)
 block(x,z,w,d,.24,h)
 for(const s of sides){
  box(white,x+s*w/2,h+.59,z,.26,.87,d+.26)
  box(white,x,h+.59,z+s*d/2,w,.87,.26)
  box(frame,x+s*w/2,h+1.06,z,.36,.1,d+.32)
  box(frame,x,h+1.06,z+s*d/2,w,.1,.36)
  const xx=x-6,zz=z+2.08*s
  add(cyl,slate,xx,h+1.48,zz,1.45,2.78,1.45)
  for(let j=0;j<6;j++)add(cyl,steel,xx,h+.51+j*.435,zz,1.5,.084,1.5)
  add(cyl,steel,xx,h+2.92,zz,.62,.14,.62)
  block(xx,zz,3,3,2.79,h+.15)
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
   const a=x+i*2.1,b=z+10*s+j*1.71
   box(0x334f68,a,h+.84,b,2.03,.09,1.68,.19)
   strip(frame,a,h+.89,b,.041,.08,1.68,.19)
   strip(steel,a,h+.48,b,.13,.65,.14)
  }
 }
 box(cream,x+3,h+1.73,z,6.46,3.12,6.75)
 block(x+3,z,6.46,6.75,3.18,h+.15)
 box(0xb5b3ab,x+3,h+3.39,z,6.92,.22,7.2)
 box(teal,x+3,h+1.38,z+3.4,1.31,2.46,.14)
}

export function busGarage(kit,bus,x,z,w,d){
 const {box,block,rod,label,shadeSpots}=kit
 const front=x+w/2,back=x-w/2,eave=4.65,rise=1.23
 const span=w/2+.51,angle=atan2(rise,span),length=hypot(rise,span)
 box(paving,x+4.02,.002,z,w+8.26,.083,d+.22)
 box(0xc8d9dc,back,2.38,z,.38,4.76,d)
 block(back,z,.38,d,4.76)
 shadeSpots.push([x,z,w*1.67,d*1.55])
 for(const [j,offset] of busBays.entries()){
  const zz=z+offset,xx=x+.84-.31*j
  bus(xx,zz)
  shadeSpots.push([xx,zz,13,4.5])
  box(0x263639,xx+4.86,2.82,zz,.09,.39,2.37)
  label(xx+4.911,2.82,zz,1.98,.276,'RUET   •   0'+(j+1),'#ffdf94',PI/2)
  for(const s of [-1,1])box(0xfaf0ca,x+3,.052,zz+s*1.84,w+3,.018,.086)
  box(0xf2bd5e,back+.89,.16,zz,.39,.23,2.31)
 }
 // Gable trusses over the lanes and bright protective bands on the posts.
 for(let j=0;j<=busBays.length;j++){
  const q=z+(j-1.5)*4.6
  for(const side of [-1,1]){
   const a=x+side*(w/2-.2)
   box(steel,a,eave/2,q,.22,eave,.23)
   block(a,q,.42,.42,eave)
   box(0xf4ba4f,a,.63,q,.43,1.26,.44)
   for(const y of [.32,.87])box(0x393f40,a,y,q,.45,.21,.45)
   rod(steel,[a,3.41,q],[a-side*1.44,eave,q],.072)
   rod(steel,[a,eave,q],[x,eave+rise,q],.083)
   for(let i=1;i<4;i++){
    const xx=x+(a-x)*i/4
    rod(steel,[xx,eave,q],[xx,eave+rise*(1-i/4),q],.055)
   }
  }
  box(steel,x,eave,q,w,.14,.15)
 }
 for(const side of [-1,1]){
  const xx=x+side*span/2
  box(0x43677c,xx,eave+rise/2+.12,z,length,.14,d+.81,0,0,-side*angle)
  for(let j=-18;j<=18;j++)box(0x6d8994,xx,eave+rise/2+.217,z+j*.404,length,.06,.041,0,0,-side*angle)
  box(white,x+side*span,eave+.04,z,.17,.31,d+.83)
 }
 block(x,z,w+1,d+.8,rise+.28,eave-.12)
 box(0x386278,x,eave+rise+.23,z,.52,.16,d+.89)
 box(teal,front+.61,4.34,z,.16,.78,d+.68)
 label(front+.701,4.34,z,7,.56,'RUET   •   BUS GARAGE','#fff5df',PI/2)
}
