// The marked plot is west of the gate drive. Both entrances face east.
import {buildings,busBays} from './layout.js'
import {doorHardware} from './facades.js'

const cream=0xf3ecda,white=0xf2f1e8,brick=0xad543b,slate=0x384852,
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

export function westTower({add,box,block,rod,cyl,label,shadeSpots},strip,x,z,w,d,floors){
 const lift=3.46,lobby=4.4,h=lobby+(floors-1)*lift,front=x+w/2
 const sides=[-1,1],bay=(d-8)/8
 box(cream,x,h/2,z,w,h,d)
 block(x,z,w,d,h)
 box(slate,x,.29,z,w+.21,.58,d+.2)
 shadeSpots.push([x,z,w*1.75,d*1.4],[front,z,15,18])

 // Two banks of recessed windows flank the glazed stair and lift core.
 for(const s of sides){
  const face=x+s*w/2
  for(const end of sides){
   box(brick,face+s*.17,h*.5,z+end*(d/2-.72),.5,h,1.46)
   box(white,face+s*.44,h*.5,z+end*4.05,1.09,h,.46)
   for(let j=1;j<4;j++){
    const zz=z+end*(4+j*bay)
    box(cream,face+s*.34,h/2,zz,.72,h,.32)
    strip(frame,face+s*.72,h/2,zz,.04,h,.16)
   }
  }
  for(let f=0;f<floors;f++){
   const top=lobby+f*lift,y=top-1.77
   box(white,face+s*.36,top-.22,z,.86,.39,d+.4)
   for(const end of sides)for(let i=0;i<4;i++){
    const zz=z+end*(4+(i+.5)*bay)
    box((i+f)%4?pane:0x354953,face+s*.07,y,zz,.15,2.05,bay-.44)
    for(const u of [-1,1])strip(slate,face+s*.17,y,zz+u*.59,.076,2.08,.055)
    strip(frame,face+s*.18,y+.58,zz,.067,.046,bay-.42)
    box(0xb5b3ab,face+s*.39,y-1.095,zz,.83,.15,bay-.23)
    strip(slate,face+s*.61,y+1.15,zz,.45,.071,bay-.27)
   }
   if(s<0)box(pane,face-.085,y,z,.21,1.65,6.28)
  }
 }

 // Short elevations have paired openings, awnings and brick returns.
 for(const end of sides){
  const wall=z+end*d/2
  for(const s of sides){
   box(brick,x+s*(w/2-1.05),h*.5,wall+end*.12,2.15,h,.29)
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
 // A continuous curtain wall, with darker spandrels at the floor slabs.
 const core=front+1.12
 box(teal,front+.52,h/2,z,1.12,h,7.66)
 block(front+.55,z,1.1,7.66,h)
 for(const s of sides){
  box(brick,front+.48,h/2,z+s*3.56,1.68,h+.95,.72)
  box(cream,core+.27,h/2,z+s*3.91,.29,h+1.17,.18)
 }
 for(let f=1;f<floors;f++){
  const top=lobby+f*lift
  box(0x284550,core,top-1.88,z,.28,lift-.52,6.41)
  strip(frame,core+.174,top-2.06,z,.09,.058,6.42)
  box(slate,core+.07,top-.18,z,.26,.39,6.38)
 }
 for(let i=-3;i<=3;i++)box(frame,core+.17,(h+lobby)/2,z+i*1.04,.12,h-lobby,.06)
 box(white,core-.54,h+.5,z,2.31,1.18,8.38)
 box(teal,core+.52,h+.41,z,.34,1.39,7.78)
 label(core+.702,h+.43,z,4.3,1.16,'R U E T','#fff6db',PI/2)

 // Shadowed portico and doors. Leave the path between the pillars open.
 box(pane,core+.01,2.11,z,.21,3.54,6.33)
 for(const s of sides){
  doorHardware(strip,core+.142,.38,z+s*1.04,2.05,2.93,PI/2)
  box(cream,front+4.06,1.99,z+s*4.33,.54,3.98,.67)
  block(front+4.06,z+s*4.33,.54,.67,4)
  strip(0xffebc5,front+3.67,3.7,z+s*2.27,.5,.069,1.31)
 }
 box(cream,front+2.58,4.02,z,5.53,.49,10.72)
 block(front+2.58,z,5.53,10.72,.49,3.77)
 box(teal,front+5.36,4.06,z,.18,.98,10.75)
 label(front+5.46,4.06,z,6.69,.68,'GATE TOWER','#fffdf4',PI/2)
 steps.forEach((length,j)=>box(paving,firstEdge+length/2,(j+.5)*riser,z,length,riser,stepWidth))
 box(0xc7a480,front+3.52,.015,z,6.96,.062,13.58)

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
