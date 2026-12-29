import {surveyBuildings} from './survey-buildings.js'
import {academicBlock,labAnnex} from './cme.js'
import {cafeteria} from './cafeteria.js'
import {hallRoad,roadsideBuilding} from './hall-road.js'
import {blueWing,library} from './walk-landmarks.js'
import {construction} from './construction.js'
import {electrical,eastSite} from './electrical.js'
import {cse} from './cse.js'
import {administration} from './administration.js'
import {facades} from './facades.js'
import {auditorium} from './landmarks.js'
import {buildings} from './layout.js'

const grey=0xd7d9d4, cream=0xf3ecda, white=0xebece5,sky=0xc8d9dc, brick=0xad543b, trim=0xb94a33
const glass=0x284550, steel=0x384953, aluminium=0xb6bdbb, dark=0x172934, roof=0xaba69b
const PI=Math.PI
export function architecture(kit){
 const {finish,box,block,add,cyl,round,rod,label,shadeSpots,rand,pick}=kit
 const {strip,windowFrame,sideWindow,exterior,doorway,department,hall}=facades(kit)
 // A wing can be part of an open quadrangle, or a complete block.
 function wing(x,z,w,d,n,type,base=0){
  const h=n*3.38,brickwork=['studio','brick','court'].includes(type)
  const wall=brickwork?brick:type==='lab'?sky:type==='sand'?0xd9cbb4:cream
  const isTall=['tower','sand'].includes(type)
  const band=white
  const depth=brickwork?1.13:.52
  exterior(x,z,w,d,h,base,type)
  block(x,z,w,d,h+.44,base)
  shadeSpots.push([x,z,w*1.57,d*1.81])
  box(wall,x,base+h/2,z,w,h,d)
  box(0x605953,x,base+.21,z,w+.12,.42,d+.12)
  for(let side of [-1,1]){
   const face=z+side*d/2
   const cols=Math.max(2,Math.round(w/(isTall?3.5:3.15))),bay=w/cols
   for(let f=0;f<n;f++){
    const y=base+1.67+f*3.38
    const frame=type==='lab'?0xcdcfc7:band
    const slit=type==='lab'?1.24:1.84
    for(let i=0;i<cols;i++){
     const a=x-w/2+(i+.5)*bay
     const color=pick([0x2c4450,0x41565c,0x45565a,0x354953,0x32424b])
     box(color,a,y,face+side*.055,bay*(isTall?.56:.76),slit,.12)
     windowFrame(a,y,face,bay*(isTall?.56:.76),slit,side,type)
     if(!isTall){
      box(0xaab3b1,a,y,face+side*.137,.065,slit,.05)
      box(0xaab3b1,a,y+.42,face+side*.134,bay*.76,.057,.05)
     }
     if(f>0&&side>0&&rand()<.13){
      box(0xd8d4c8,a,y-1.09,face+.25,.88,.52,.41)
      add(cyl,steel,a-.12,y-1.09,face+.47,.2,.03,.2,PI/2)
      for(let k=-2;k<=2;k++)strip(white,a-.12,y-1.09+k*.064,face+.49,.4,.015,.021)
      strip(steel,a+.25,y-1.09,face+.46,.17,.28,.028)
     }
    }
    box(type==='lab'?trim:frame,x,y+1.54,face+side*.17,w+.47,.37,depth*1.4)
    if(brickwork&&f>0){
     for(let i=0;i<3;i++)box(steel,x,y-1.38+.31*i,face+side*depth,w,.05,.056)
    }
    const bays=Math.max(2,Math.round(d/3.35))
    for(let j=0;j<bays;j++){
     if(j===0&&type==='sand')continue
     const zz=z-d/2+(j+.5)*d/bays
     box(glass,x+side*(w/2+.03),y,zz,.12,slit,1.62)
     sideWindow(x+side*w/2,y,zz,side,slit)
     if(brickwork){
      box(white,x+side*(w/2+.36),y,zz-d/bays*.49,.79,3.31,.2)
      if(f>0)for(let k=0;k<3;k++)strip(steel,x+side*(w/2+.69),y-1.35+k*.29,zz,.05,.048,d/bays)
     }
    }
    box(frame,x+side*w/2,y+1.54,z,brickwork?1.63:.67,.36,d+.52)
   }
   if(brickwork||type==='glass'){
    for(let i=0;i<=cols;i++)box(type==='glass'?trim:band,x-w/2+i*bay,base+h/2,face+side*depth,.31,h,.33)
   }
   if(isTall){
    for(let a of [-1,1])box(type==='sand'?0xccbfae:band,x+a*(w/2-1.5),base+h/2,face+side*.42,2.63,h+.55,1.46)
   }
   if(type==='lab')for(let i=0;i<cols;i++)box(white,x-w/2+i*bay,base+h/2,face+.25*side,.17,h,.78)
   if(type==='studio')for(let i=0;i<=cols*2;i++)box(white,x-w/2+i*bay/2,base+h*.57,face+side*.6,.15,h*.84,1.33)
  }
  box(roof,x,base+h+.06,z,w+.42,.22,d+.42)
  for(let side of [-1,1]){
   box(band,x,base+h+.29,z+side*d/2,w+.52,.43,.2)
   box(band,x+side*w/2,base+h+.29,z,.24,.43,d)
  }
  if(w>11){
   box(wall,x+w*.21,base+h+.85,z-1.2,4.8,1.62,3.6)
   box(band,x+w*.21,base+h+1.68,z-1.2,5.1,.18,3.95)
   for(let i=0;i<2;i++)add(cyl,dark,x-w*.3+1.45*i,base+h+.88,z-1,.57,1.49,.57)
  }
 }
 function porch(x,z,name,w=9,facing=1,accent=trim){
  doorway(x,z,w,facing)
  const angle=facing<0?PI:0
  box(glass,x,1.45,z+.1*facing,w*.58,2.87,.38)
  for(let s of [-1,1]){
   box(white,x+s*w*.43,1.64,z+2.67*facing,.39,3.26,.44)
   block(x+s*w*.43,z+2.67*facing,.39,.44,3.26)
   box(0xb1b5af,x+s*.88,1.48,z+.32*facing,.082,2.91,.12)
  }
  box(white,x,3.24,z+1.53*facing,w,.4,3.55)
  if(name)box(accent,x,3.69,z+3.22*facing,w,.94,.27)
  block(x,z+1.6*facing,w,3.46,1.2,3)
  box(0xc7a480,x,.024,z+5.22*facing,w*.87,.07,5.4)
  if(name)label(x,3.71,z+3.38*facing,w-.4,.61,name,'#fff9e8',angle)
  for(let j=0;j<3;j++)box(0xc8b5a2,x,.08+j*.114,z+(1.83-j*.29)*facing,w,.14,3.71-j*.59)
 }
 // Pillared gallery, with a clear walkable ground level.
 function gallery(x,z,w,d,high=3.3){
  box(cream,x,high+.14,z,w,.33,d);block(x,z,w,d,.34,high)
  box(white,x,high+3,z,w+.45,.28,d+.48);block(x,z,w,d,.28,high+2.85)
  for(let s of [-1,1]){
   const count=Math.ceil(w/3.55)|1
   for(let i=0;i<=count;i++){
    const xx=x-w/2+i*w/count,zz=z+s*(d/2-.21)
    add(cyl,white,xx,high/2+1.5,zz,.2,high+3,.2);block(xx,zz,.36,.36,high+3)
   }
   for(let j=0;j<4;j++)box(0x544038,x,high+.39+j*.26,z+s*d/2,w,.049,.043)
  }
 }
 const models=surveyBuildings(kit,strip)
 for(const [name,x,z,w,d,n,type] of buildings){
  const custom=models[type]
  if(custom){custom(x,z,w,d,n);continue}
  if(['shops','tin','food','sports'].includes(type)){roadsideBuilding(kit,x,z,w,d,type);continue}
  if(type==='cme'){academicBlock(kit,strip,n);continue}
  if(type==='annex'){labAnnex(kit,strip,x,z,w,d);continue}
  if(type==='field'){blueWing(kit,x,z,w,d,n);continue}
  if(type==='eee'){electrical(kit,x,z,w,d,n,strip);continue}
  if(type==='eastSite'){eastSite(kit,x,z,w,d,n,strip);continue}
  if(type==='cse'){cse(kit,x,z,w,d,strip);continue}
  if(type==='raw'){construction(kit,x,z,w,d,n);continue}
  department(name,x,z,w,d,n)
  if(type==='court'){
   for(let s of [-1,1])wing(x+s*(w/2-3.3),z,6.6,d,n,'court')
   wing(x,z-d/2+3.4,w-13.2,6.8,n,'brick')
   gallery(x,z+d/2-2,w-13.2,4)
   box(0xbcae98,x,.006,z,3,.054,d)
   for(let side of [-1,1]){
    const xx=x+side*(w/2-4.71)
    for(let j=0;j<5;j++)box(white,xx+.61*j,1.69*n,z+d/2+1.36,.138,3.38*n,.43)
    box(trim,xx+1.18,3.35,z+d/2+1.43,4.75,.33,.55)
   }
   label(x,3.45,z+d/2+.02,w-14,.36,name)
   continue
  }
  if(type==='garage'){
   wing(x,z,w,d,1,'lab',3.86)
   for(let j=0;j<6;j++)for(let a of [-1,1]){
    const xx=x+(j/5-.5)*(w-.62),zz=z+a*(d/2-.35)
    box(white,xx,1.95,zz,.49,4,.53);block(xx,zz,.49,.53,4)
   }
   box(trim,x,3.86,z+d/2,w+.6,.44,.84)
   box(0xb0a397,x,.017,z,w,.089,d)
   for(let i=-2;i<=2;i++){
    box(0xc88a5c,x+i*6.48,3.69,z,.3,.32,d)
    strip(0xffdd9c,x+i*6.48,3.52,z+2,.16,.068,2.4)
    strip(0xf5d08a,x+i*6.48-2.38,.073,z,.096,.018,d-.65)
   }
   // Orange folding shutters on three rear bays, with the avenue side open.
   const back=z-d/2+.34
   for(let j=0;j<9;j++){
    const u=x-w/2+.31+(j+.5)*(w-.62)/15
    box(0xb25e36,u,1.9,back,2.11,3.76,.112)
    for(let s of [-1,1]){
     rod(cream,[u-s*.98,.14,back-.08],[u+s*.98,3.66,back-.08],.034)
     box(cream,u+s*1.045,1.9,back-.08,.041,3.77,.059)
    }
    add(cyl,cream,u,1.9,back-.12,.176,.051,.176,PI/2)
   }
   block(x-w/2+.31+(w-.62)*.3,back,(w-.62)*.6,.14,3.79)
   box(0xe7dccb,x,4.33,z+d/2+.66,10,.78,.17)
   label(x,4.36,z+d/2+.76,9.7,.53,'পরিবহন শাখা  •  TRANSPORT')
   continue
  }
  if(type==='admin'){
   administration(kit,x,z,w,d)
   continue
  }
  if(type==='studio'&&name==='ARCHITECTURE'){
   wing(x,z,w,d,n-1,type,3.46)
   for(let i=-2;i<=2;i++)for(let j of [-1,1]){
    if(i===0)continue
    add(cyl,white,x+5*i,1.74,z+j*7,.32,3.53,.32);block(x+5*i,z+j*7,.6,.6,3.54)
   }
   box(brick,x,5.38,z+d/2+1.34,w,3.89,.4)
   box(0xb0a397,x,.013,z,w,.092,d)
   for(let i=-5;i<=5;i++)strip(white,x+1.85*i,8.76,z+d/2+1.45,.108,3.08,.48)
   for(let side of [-1,1])box(white,x+side*(w/2-.17),5.38,z+d/2+1.5,.34,3.97,.62)
   // Open deck above the brick sign, with the blue construction canopy.
   box(0x205785,x,3.38*n+.63,z+d/2+.56,w+.54,.18,3.02)
   for(let j=-6;j<=6;j++)strip(steel,x+1.65*j,3.38*n+.2,z+d/2+1.18,.081,1.94,.093)
   for(let [j,line] of ['Academic Building 5','স্থাপত্য বিভাগ','Department of Architecture'].entries())label(x,6.06-.65*j,z+d/2+1.56,9,.61,line,'white')
   continue
  }
  if(type==='hall'){
   wing(x,z,w,d,n,type)
   hall(x,z+d/2,w,n)
   for(let s of [-1,1]){
    const xx=x+3.61*s,zz=z+d/2+3.71
    add(cyl,white,xx,1.67,zz,.235,3.34,.235)
    block(xx,zz,.44,.44,3.34)
   }
   add(round,white,x,3.52,z+d/2+2,6,.35,3.32)
   add(round,trim,x,3.79,z+d/2+2,6,.25,3.32)
   box(0x843831,x,3.57,z+d/2+5.22,5.31,.74,.24)
   label(x,3.57,z+d/2+5.36,5.18,.48,'RESIDENTIAL HALL','white')
   porch(x,z+d/2,'',9)
   continue
  }
  wing(x,z,w,d,n,type)
  const front=z+d/2
  if(type==='tower'){
   for(let s of [-1,1]){
    box(cream,x+s*(w/2-3),n*1.69,front+.84,5.9,n*3.38,1.64)
    for(let j=0;j<n;j++){
     box(glass,x+s*(w/2-3),j*3.38+1.85,front+1.68,3,1.37,.22)
     for(let k=-1;k<=1;k++)strip(white,x+s*(w/2-3)+k*.78,j*3.38+1.85,front+1.81,.061,1.4,.096)
     box(j===n-2?0x1188b8:white,x+s*(w/2-3),j*3.38+.79,front+1.83,6.2,.5,.66)
    }
   }
  }
  if(type==='sand'){
   for(let s of [-1,1]){
    const xx=x+s*(w/2-2.3)
    box(0xd3c3ae,xx,n*1.69,front+1.4,4.6,n*3.38,3.4);block(xx,front+1.4,4.6,3.4,n*3.38)
    for(let j=0;j<n;j++)box(0x776958,xx,j*3.38+1.37,front+3.13,2.57,.95,.08)
   }
  }
  // Interlocking white fins on the four-storey brick elevation in part 1.
  if(name==='URP & CE LAB'){
   for(let j=1;j<n;j++)for(let i=0;i<18;i++){
    const a=x+(i-8.5)*w/18,v=front+1.51,h=3.38*j
    box(white,a,h+1.68,v,.184,3.38,.39)
    box(white,a+w/36,h+(i%2?1.17:2.24),v,w/18,.17,.38)
   }
  }
  porch(x,front,name,Math.min(w-1,Math.max(8,name.length*.47)),1,type==='lab'?steel:trim)
 }
 // An external return stair on the east end of CE.
 for(let k=0;k<3;k++){
  const s=k%2?-1:1,xx=-46.46
  for(let i=0;i<15;i++)box(steel,xx,k*3.38+.19+i*.225,-110+s*(i-7)*.42,1.84,.135,.44)
  box(steel,xx-.42,(k+1)*3.38,-110+s*3.65,2.91,.16,1.45)
  for(let side of [-1,1]){
   rod(steel,[xx+side*.84,k*3.38,-110-3*s],[xx+side*.84,(k+1)*3.38,-110+3*s],.084)
   for(let j=0;j<=4;j++){
    const h=k*3.38+.18+j*.81,b=-110+(j-2)*1.49*s
    rod(steel,[xx+side*.91,h,b],[xx+side*.91,h+.89,b],.038)
   }
  }
  box(steel,xx+.9,5.05,-110+s*3.98,.136,10.1,.136)
  for(let side of [-1,1])for(let j=0;j<3;j++)rod(steel,[xx+side*.91,k*3.38+.38+j*.34,-110-3*s],[xx+side*.91,(k+1)*3.38+.38+j*.34,-110+3*s],.036)
 }
 block(-46.46,-110,2,8.7,10.8)
 auditorium(kit)
 hallRoad(kit)
 cafeteria(kit)
 library(kit)
}
