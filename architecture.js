import {buildings} from './layout.js'

const grey=0xd7d9d4, cream=0xf3ecda, white=0xebece5,sky=0xc8d9dc, brick=0xad543b,oxblood=0x853e31, trim=0xb94a33
const glass=0x284550, steel=0x384953, dark=0x172934, roof=0xaba69b
const PI=Math.PI
export function architecture({box,block,add,cyl,round,rod,label,shadeSpots,rand,pick,leaf}){
 // A wing can be part of an open quadrangle, or a complete block.
 function wing(x,z,w,d,n,type,base=0){
  const h=n*3.38,brickwork=['studio','brick','court','guest','admin','raw'].includes(type)
  const wall=brickwork?brick:type==='lab'?sky:type==='sand'?0xd9cbb4:cream
  const isTall=['tower','sand','raw'].includes(type)
  const band=type==='raw'?0xb3a99a:white
  const depth=brickwork?1.13:.52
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
     const color=type==='raw'?0x382e28:pick([0x2c4450,0x41565c,0x45565a,0x354953,0x32424b])
     box(color,a,y,face+side*.055,bay*(isTall?.56:.76),slit,.12)
     if(!isTall){
      box(0xaab3b1,a,y,face+side*.137,.065,slit,.05)
      box(0xaab3b1,a,y+.42,face+side*.134,bay*.76,.057,.05)
     }
     if(f>0&&side>0&&rand()<.13){
      box(0xd8d4c8,a,y-1.09,face+.25,.88,.52,.41)
      add(cyl,steel,a-.12,y-1.09,face+.47,.2,.03,.2,PI/2)
     }
    }
    box(type==='admin'||type==='lab'?trim:frame,x,y+1.54,face+side*.17,w+.47,type==='admin'?.33:.37,depth*1.4)
    if(brickwork&&f>0&&type!=='raw'){
     for(let i=0;i<3;i++)box(steel,x,y-1.38+.31*i,face+side*depth,w,.05,.056)
    }
    const bays=Math.max(2,Math.round(d/3.35))
    for(let j=0;j<bays;j++){
     if(j===0&&type==='sand')continue
     box(glass,x+side*(w/2+.03),y,z-d/2+(j+.5)*d/bays,.12,slit,1.62)
    }
    box(frame,x+side*w/2,y+1.54,z,.67,.36,d+.52)
   }
   if(brickwork||type==='glass'){
    for(let i=0;i<=cols;i++)box(type==='glass'?trim:band,x-w/2+i*bay,base+h/2,face+side*depth,.31,h,.33)
   }
   if(isTall){
    for(let a of [-1,1])box(type==='sand'?0xccbfae:band,x+a*(w/2-1.5),base+h/2,face+side*.42,2.63,h+.55,1.46)
   }
   if(type==='lab')for(let i=0;i<cols;i++)box(white,x-w/2+i*bay,base+h/2,face+.25*side,.17,h,.78)
   if(type==='guest'||type==='studio')for(let i=0;i<=cols*2;i++)box(white,x-w/2+i*bay/2,base+h*.57,face+side*.6,.15,h*.84,1.33)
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
  const angle=facing<0?PI:0
  box(glass,x,1.45,z+.1*facing,w*.58,2.87,.38)
  for(let s of [-1,1]){
   box(white,x+s*w*.43,1.64,z+2.67*facing,.39,3.26,.44)
   block(x+s*w*.43,z+2.67*facing,.39,.44,3.26)
   box(0xb1b5af,x+s*.88,1.48,z+.32*facing,.082,2.91,.12)
  }
  box(white,x,3.24,z+1.53*facing,w,.4,3.55)
  box(accent,x,3.69,z+3.22*facing,w,.94,.27)
  block(x,z+1.6*facing,w,3.46,1.2,3)
  box(0xc7a480,x,.024,z+5.22*facing,w*.87,.07,5.4)
  label(x,3.71,z+3.38*facing,w-.4,.61,name,'#fff9e8',angle)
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
 for(const [name,x,z,w,d,n,type] of buildings){
  if(type==='court'){
   for(let s of [-1,1])wing(x+s*(w/2-3.3),z,6.6,d,n,'court')
   wing(x,z-d/2+3.4,w-13.2,6.8,n,'brick')
   gallery(x,z+d/2-2,w-13.2,4)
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
   box(0xe7dccb,x,4.33,z+d/2+.66,10,.78,.17)
   label(x,4.36,z+d/2+.76,9.7,.53,'পরিবহন শাখা  •  TRANSPORT')
   continue
  }
  if(type==='admin'){
   for(let s of [-1,1])wing(x+s*20,z,26,d,3,'admin')
   wing(x,z,14,d,2,'admin',3.58)
   gallery(x,z+6.9,65,2.05)
   box(white,x,4.26,z+8.8,14,1.49,2.29)
   box(0xbcae98,x,.016,z,14,.071,17)
   label(x,4.48,z+9.97,11.4,.76,'প্রশাসনিক ভবন')
   label(x,3.91,z+9.97,9,.41,'ADMINISTRATION  •  IPE')
   continue
  }
  if(type==='studio'&&name==='ARCHITECTURE'){
   wing(x,z,w,d,n-1,type,3.46)
   for(let i=-2;i<=2;i++)for(let j of [-1,1]){
    add(cyl,white,x+5*i,1.74,z+j*7,.32,3.53,.32);block(x+5*i,z+j*7,.6,.6,3.54)
   }
   box(brick,x,5.38,z+d/2+1.34,w,3.89,.4)
   for(let [j,line] of ['Academic Building 5','স্থাপত্য বিভাগ','Department of Architecture'].entries())label(x,6.06-.65*j,z+d/2+1.56,9,.61,line,'white')
   continue
  }
  if(type==='hall'){
   wing(x,z,w,d,n,type)
   for(let i=0;i<3;i++){
    const xx=x-4+4*i,zf=z+d/2+1.15
    for(let edge of [-2,2])box(white,xx+edge,3.46,zf,.36,6.94,.5)
    for(let j=0;j<9;j++){
     const a=(j+.5)*PI/9
     box(white,xx+1.96*Math.cos(a),6.71+1.96*Math.sin(a),zf,.76,.37,.48,0,0,a+PI/2)
    }
   }
   add(round,white,x,3.52,z+d/2+2,6,.35,3.32)
   add(round,trim,x,3.79,z+d/2+2,6,.25,3.32)
   porch(x,z+d/2,'RESIDENTIAL HALL',9)
   continue
  }
  wing(x,z,w,d,n,type)
  const front=z+d/2
  if(type==='tower'){
   for(let s of [-1,1]){
    box(cream,x+s*(w/2-3),n*1.69,front+.84,5.9,n*3.38,1.64)
    for(let j=0;j<n;j++){
     box(glass,x+s*(w/2-3),j*3.38+1.85,front+1.68,3,1.37,.22)
     box(j===n-2?0x1188b8:white,x+s*(w/2-3),j*3.38+.79,front+1.83,6.2,.5,.66)
    }
   }
  }
  if(type==='sand'||type==='raw'){
   for(let s of [-1,1]){
    const xx=x+s*(w/2-2.3)
    box(type==='raw'?brick:0xd3c3ae,xx,n*1.69,front+1.4,4.6,n*3.38,3.4);block(xx,front+1.4,4.6,3.4,n*3.38)
    for(let j=0;j<n;j++)box(0x776958,xx,j*3.38+1.37,front+3.13,2.57,.95,.08)
   }
  }
  if(type==='guest'){
   box(brick,x,5,front+1.39,w-.25,3,.3)
   label(x,5.38,front+1.56,8,.67,'RUET GUEST HOUSE','white')
   label(x,4.57,front+1.56,5,.68,'গেস্ট হাউস','white')
  }
  if(type==='blue'){
   box(0x275e9f,x,n*3.38+.48,z,w+1,1.05,d+1)
   for(let j=-2;j<=2;j++)box(brick,x+3*j,n*1.69,front+.19,1.83,n*3.38,.36)
  }
  if(name==='CIVIL ENGINEERING'){
   box(sky,x,5.13,front+1.47,w,3.35,.27)
   for(let [j,l] of ['Academic Building 4','পুরকৌশল বিভাগ','Department of Civil Engineering'].entries())label(x,6.25-.63*j,front+1.63,10,.64,l)
  }
  porch(x,front,name,Math.min(w-1,Math.max(8,name.length*.47)),1,type==='lab'?steel:trim)
 }
 // An external return stair on the east end of CE.
 for(let k=0;k<3;k++){
  const s=k%2?-1:1,xx=-46.46
  for(let i=0;i<15;i++)box(steel,xx,k*3.38+.19+i*.225,-110+s*(i-7)*.42,1.84,.135,.44)
  box(steel,xx,(k+1)*3.38,-110+s*3.65,2,.16,1.45)
  for(let side of [-1,1])for(let j=0;j<3;j++)rod(steel,[xx+side*.91,k*3.38+.38+j*.34,-110-3*s],[xx+side*.91,(k+1)*3.38+.38+j*.34,-110+3*s],.036)
 }
 block(-46.46,-110,2,8.7,10.8)
 // Auditorium and the neighbouring circular-fronted bank.
 box(0xe6e7e1,68,5,-58,21,10,20);block(68,-58,21,20,10)
 box(0x84b8a8,68,10.07,-58,20,.17,19)
 box(white,68,2.34,-46,26,4.7,4);block(68,-46,26,4,4.7)
 box(dark,68,1.7,-43.94,6.12,3.4,.18)
 for(let s of [-1,1]){
  for(let o of [5.21,9.6]){
   box(glass,68+o*s,2.21,-43.91,2.83,2.36,.16)
   for(let j=-2;j<=2;j++)box(grey,68+o*s+j*.73,2.21,-43.71,.16,2.52,.63)
  }
  box(white,68+10*s,7.3,-47.95,.87,5.45,.7)
 }
 box(white,68,9.64,-47.9,21,.74,.7)
 box(grey,68,3.39,-42.57,7,.17,3)
 label(68,4.1,-43.89,6,.79,'মিলনায়তন')
 label(68,3.63,-43.88,4,.32,'AUDITORIUM')
 box(0xd2bd9f,68,.023,-40,25,.064,8)
 add(round,0x354035,68,.19,-39,2.7,.34,1.6);block(68,-39,4.5,2.9,.96)
 add(round,0x63813b,68,.39,-39,2.6,.1,1.51)
 for(let i=0;i<26;i++){
  const a=2*PI*i/26,xx=68+2.6*Math.sin(a),zz=-39+1.53*Math.cos(a)
  rod(cream,[xx,.32,zz],[xx,1,zz],.027)
 }
 wing(82,-21,19,13,2,'lab')
 add(round,white,82,6.98,-21,4.9,.68,4.9)
 box(cream,82,3.49,-28.4,12,6.95,2.61);block(82,-28.4,12,2.61,7)
 for(let j=0;j<2;j++)box(glass,82,1.83+3.24*j,-29.75,9.5,1.92,.15)
 box(cream,82,6.47,-29.95,11,1.14,.38)
 for(let x of [76.8,79.4,84.6,87.2])add(cyl,white,x,3,-30.02,.24,6,.24)
 box(cream,82,3.28,-30.02,11.26,.23,1.56)
 box(steel,82,1.65,-30,4.4,3.3,.18)
 label(82,6.49,-30.17,10,.89,'রূপালী ব্যাংক পিএলসি','#ae3931',PI)
 for(let i=0;i<17;i++)box(grey,89,3.4-i*.2,-28-i*.27,2,.2,.3)
 rod(steel,[89.9,4.35,-28],[89.9,1.08,-32.32],.049)
 block(89,-30,2,4.6,2.7)
 for(let j=0;j<4;j++)box(0xd8cbad,82,.077+j*.093,-31.05+j*.21,11.34,.16,2.75-j*.42)
 label(82,3.09,-13.59,12,.66,'CAFETERIA')
 // Library with continuous shading bands and curved eastern reading bays.
 const lx=-7,lz=-282
 block(lx,lz,30,17,16.6)
 for(let f=0;f<5;f++){
  const y=f*3.28
  box(0x879188,lx,y+1.63,lz,27,3.28,15)
  box(glass,lx,y+1.89,lz+7.57,26,1.85,.21)
  box(white,lx,y+.62,lz,28,1.28,16)
  box(0xd4d5cb,lx,y+3.11,lz,28,.37,16.4)
  for(let s of [-1,1]){
   const xx=lx+s*10
   add(round,0x385059,xx,y+1.7,lz+5,5.7,3.15,4.5)
   add(round,white,xx,y+.65,lz+5,6.11,1.36,5)
   add(round,white,xx,y+3.14,lz+5,6.12,.28,5)
   for(let j=0;j<18;j++){
    const a=PI*j/17
    box(0xaba998,xx+5.74*Math.cos(a),y+2.14,lz+5+4.47*Math.sin(a),.09,1.72,.11)
   }
  }
 }
 box(roof,lx,16.51,lz,27,.28,15)
 porch(lx,lz+7.68,'CENTRAL LIBRARY',9,1,0x254566)
 box(0xb9896d,lx,.009,-263,34,.055,18)
 for(let i=-7;i<=7;i++)box(0xdabca4,lx+i*2,.045,-263,.042,.02,18)
}
