// South elevation of the CSE wing. The lane runs east, with the portico on
// the left and the cycle stands on the right when approaching from the west.
import * as T from 'three'
import {parking} from './street.js'

const cream=0xf5efd4,white=0xf2f1e8,mint=0x88cbb6,iron=0x493d39,glass=0x284550
function festival(c,w,h){
 const g=c.createLinearGradient(0,0,w*.3,h)
 for(const [f,v] of [[0,'#d8c6ee'],[.32,'#b7dafa'],[.66,'#f4d8f4'],[1,'#8e8dd2']])g.addColorStop(f,v)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 const text=(s,y,size,ink='#372467')=>{
  c.font='italic 900 '+size*w+'px Display';c.textAlign='center';c.fillStyle=ink;c.fillText(s,w/2,h*y,w*.93)
 }
 text('RUET',.066,.19);text('CSE',.144,.49);text('Fest',.197,.35)
 c.fillRect(w*.13,h*.225,w*.74,h*.042)
 text('2 0 2 6',.256,.17,'#ffffff')
 for(let i=0;i<6;i++){
  c.fillStyle='#473566';c.fillRect(w*.17,h*(.313+i*.072),w*.66,h*.002)
  text(['PROGRAMMING','ROBOTICS','HACKATHON','PROJECT SHOW','TECH TALK','RAJSHAHI'][i],.35+i*.072,.116)
 }
 // Stylised silhouette of the gate.
 c.fillStyle='#51417d';c.fillRect(0,.88*h,w,.12*h)
 c.fillRect(.15*w,.79*h,.082*w,.1*h);c.fillRect(.39*w,h*.745,.1*w,h*.14)
 c.lineWidth=w*.043;c.strokeStyle='#51417d'
 c.beginPath();c.moveTo(w*.11,h*.79);c.bezierCurveTo(w*.28,h*.75,w*.98,h*.75,w*.91,h*.88);c.stroke()
 text('COMPUTER SCIENCE',.93,.108,'white');text('& ENGINEERING',.965,.108,'white')
}

export function cse(kit,x,z,w,d){
 const {add,box,rod,round,cyl,block,panel,finish,shadeSpots}=kit
 const face=z+d/2,wall=face-2.8,floor=3.55,top=4*floor,span=w/7
 const plaster=(...args)=>add(finish.render,cream,...args)
 const bodyZ=z-1.4
 plaster(x,top/2,bodyZ,w,top,d-2.8)
 block(x,bodyZ,w,d-2.8,top)
 shadeSpots.push([x,z,w+13,d+18],[x,face,24,10])
 // Recessed windows and individual rain hoods on the west and east returns.
 for(let side of [-1,1]){
  const end=x+side*w/2
  for(let f=0;f<4;f++){
   const y=f*floor+1.88
   for(let b=0;b<6;b++){
    const u=bodyZ+(b-2.5)*3.27
    box(glass,end+.05*side,y,u,.13,1.45,1.94)
    box(iron,end+.14*side,y,u,.045,1.47,.062)
    box(mint,end+.28*side,y+.84,u,.86,.143,2.3)
   }
   box(mint,end+.2*side,(f+1)*floor,bodyZ,.8,.154,d-2.14)
  }
  for(let b=0;b<4;b++){
   const u=bodyZ-9.8+b*5.48
   rod(0xc2b99a,[end+.17*side,.15,u],[end+.17*side,top,u],.072)
   for(let f=1;f<5;f++)box(white,end+.17*side,f*floor-.25,u,.22,.11,.23)
  }
 }
 for(let j=-3;j<=3;j++)for(let f=0;f<4;f++)for(let side of [-1,1]){
  const a=x+j*span,y=f*floor+1.79,b=side===1?wall:z-d/2
  const door=side===1&&!f&&Math.abs(j)<2
  box(door?0x282321:glass,a,door?1.52:y,b+.058*side,2.62,door?3:1.81,.16)
  box(iron,a,y+.44,b+.16*side,2.62,.089,.075)
  for(let k=-1;k<=1;k++)box(iron,a+k*.81,door?1.52:y,b+.17*side,.055,door?3:1.8,.07)
  if(door)for(let i=-7;i<=7;i++)box(0x171d23,a+i*.17,1.5,b+.235,.026,2.96,.058)
  if(side<0)box(mint,a,y+1.1,b-.17,3.32,.135,.76)
 }
 for(let j of [-3,-2,2,3]){
  const a=x+span*j+.5,y=Math.abs(j)===2?3.54:4.28
  box(white,a,y,wall+.35,1.14,.69,.56)
  add(round,iron,a-.12,y,wall+.65,.283,.04,.283,Math.PI/2)
  for(let i=-5;i<=5;i++)box(0xb8b4a5,a-.11,y+i*.049,wall+.685,.56,.015,.029)
  for(let s of [-1,1])rod(iron,[a+s*.38,y-.34,wall+.59],[a+s*.38,y-.63,wall],.041)
 }
 // Four levels, with the lower pair opening into one double-height arcade.
 const arch=new T.Shape()
 arch.moveTo(-span/2,0)
 arch.quadraticCurveTo(0,1.49,span/2,0)
 arch.lineTo(span/2,1.22);arch.lineTo(-span/2,1.22);arch.closePath()
 const spandrel=new T.ExtrudeGeometry(arch,{depth:.42,bevelEnabled:false,curveSegments:18})
 for(let level=2;level<=4;level++){
  const y=floor*level,base=level===2?0:y-floor
  plaster(x,y-.07,face-1.27,w+.78,.22,3.49)
  box(0xb44832,x,y-.027,face+.488,w+.82,.181,.086)
  block(x,face-1.27,w+.78,3.49,.22,y-.18)
  for(let j=-3;j<=3;j++)add(spandrel,cream,x+j*span,y-1.25,face-.26,1,1,1)
  block(x,face,w,.48,.64,y-.76)
  for(let j=0;j<=7;j++){
   const a=x+(j-3.5)*span,r=level===2?.22:.165
   add(round,cream,a,(base+y-1.18)/2,face,r,y-base-1.18,r)
   block(a,face,r*2,r*2,y-base-1.18,base)
   if(level===2){
    for(let k=0;k<10;k++){
     const angle=k*Math.PI/5
     add(cyl,0xe5dfc5,a+.218*Math.cos(angle),3,face+.218*Math.sin(angle),.021,5.68,.021)
    }
    for(let [h,s] of [[.18,.32],[.36,.28],[5.71,.27],[5.79,.32],[5.88,.36]])
     add(round,cream,a,h,face,s,.082,s)
   }
  }
  if(level<4){
   for(let k=0;k<=21;k++)box(white,x+(k/21-.5)*w,y+.46,face+.26,.05,.94,.056)
   for(let k=1;k<4;k++)box(0xccc8bf,x,y+k*.3,face+.26,w,.047,.048)
  }
 }
 box(0xaba69b,x,top+.077,bodyZ,w+.67,.2,d-2.2)
 plaster(x+5,top+1.05,z,6,2,4.1)
 box(mint,x+5,top+2.12,z,6.56,.16,4.6)
 // Rounded porte-cochère with a stepped green cornice.
 for(let [y,h,r,c] of [[3.39,.49,4.97,cream],[3.69,.133,5.03,0x589f8d],[3.82,.143,5.11,mint],[3.946,.13,5.18,0xb44832]]){
  box(c,x,y,face-1,r*2,h,3.86)
  add(round,c,x,y,face+.87,r,h,2.93+(r-5))
 }
 block(x,face+.35,9.9,6.1,.79,3.2)
 for(let s of [-1,1]){
  const a=x+s*3.28
  add(round,cream,a,1.67,face+2.63,.207,3.33,.207)
  for(let y of [.18,3.13])add(round,cream,a,y,face+2.63,.3,.18,.3)
  block(a,face+2.63,.43,.43,3.3)
  for(let i=0;i<6;i++)box(white,x+s*(6.45+i),.6,face+.12,.05,1.1,.05)
  for(let i=0;i<3;i++)box(iron,x+9*s,.46+i*.285,face+.12,6,.038,.051)
  box(cream,x+9*s,.19,face-.37,6,.32,1.25)
 }
 for(let i=0;i<3;i++)box(0xb5b3ab,x,.078+i*.128,face+.02-i*.36,9.74,.18,5.64-i*.72)
 for(let [a,y,b,angle] of [[x-6.07,4.08,face+.56,0],[x-12.04,4.08,face-1.08,-Math.PI/2]]){
  panel(a,y,b,1.46,6.73,festival,angle)
 }
 parking(kit)
}
