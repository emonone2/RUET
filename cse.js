import {doorHardware} from './facades.js'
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

export function cse(kit,x,z,w,d,strip){
 const {add,box,rod,round,cyl,block,panel,finish,shadeSpots}=kit
 const face=z+d/2,wall=face-2.8,floor=3.55,top=4*floor,span=w/7
 const plaster=(...args)=>add(finish.render,cream,...args)
 const bodyZ=z-1.4
 plaster(x,top/2,bodyZ,w,top,d-2.8)
 block(x,bodyZ,w,d-2.8,top)
 shadeSpots.push([x,z,w+13,d+18],[x,face,24,10])
 // West return along Lab Road. The short recessed end carries the name
 // plaque. Beyond it a projecting bank of ten bays runs up to the EEE lane.
 const end=x-w/2,north=z-d/2,start=face-7.25,mid=(north+start)/2
 const length=start-north,bay=(length-2.18)/10,edge=end-2.02
 plaster(end-.73,top/2,mid,1.56,top,length)
 block(end-1,mid,2,length,top)
 box(0x393739,end-1,.29,mid,2.16,.66,length+.06)
 box(0x353331,end,.29,wall-2.25,.13,.66,4.5)
 plaster(edge+.39,top/2,start-1.09,.89,top,2.18)
 box(mint,end-1,top,start-1,2.42,.15,2.4)
 for(let i=0;i<=10;i++){
  const b=north+bay*i
  plaster(edge+.27,top/2,b,.75,top,.233)
  if(i===10)break
  const u=b+bay/2
  for(let f=0;f<4;f++){
   const y=f*floor+1.86
   add(finish.windowBox,f%2?0x74635a:0x5c524d,edge+.45,y,u,.156,1.55,bay-.14)
   for(let j=-2;j<=2;j++)strip(iron,edge+.342,y,u+j*bay/5,.052,1.56,.04)
   for(let j=-3;j<=3;j++)strip(0x554941,edge+.313,y+j*.2,u,.04,.031,bay-.15)
   box(cream,edge+.21,y+.88,u,1.28,.141,bay+.014)
   box(mint,edge-.454,y+.88,u,.083,.135,bay+.01)
   if((f===1&&i%3!==0)||(f===2&&i%3===1)){
    box(0xdbd9ce,edge-.03,y-.44,u+.34,.63,.68,.93)
    add(round,iron,edge-.363,y-.44,u+.236,.255,.035,.255,0,0,Math.PI/2)
    for(let k=-4;k<=4;k++)strip(0xb6b2a8,edge-.39,y-.44+k*.05,u+.236,.026,.017,.49)
    for(const s of [-1,1])strip(iron,edge-.033,y-.805,u+.34+s*.315,.74,.061,.085)
    rod(0x554a43,[edge-.07,y-.72,u+.797],[edge+.2,y-1.04,u+.945],.027)
   }
  }
 }
 for(const [j,str] of ['একাডেমিক ভবন-১','Academic Building-1'].entries())
  kit.label(end-1,4.9-j*.3,start+.02,1.8,.25,str,'#433e39')
 for(let f=0;f<4;f++){
  const y=f*floor+1.89
  for(const u of [start-.52,start-1.58]){
   box(glass,edge-.078,y,u,.077,2.26,.53)
   for(let k=-5;k<=5;k++)strip(iron,edge-.14,y+k*.189,u,.033,.038,.54)
  }
  box(glass,end-.05,y,start+1.81,.18,1.47,2.19)
  box(mint,end-.23,y+.86,start+1.81,.68,.14,2.53)
  for(let i=0;i<10;i++){
   const u=north+(i+.5)*(wall-north)/10
   box(glass,end+w+.05,y,u,.13,1.45,1.94)
   box(iron,end+w+.14,y,u,.045,1.47,.062)
   box(mint,end+w+.28,y+.84,u,.86,.143,2.3)
  }
  box(mint,end+w+.2,(f+1)*floor,bodyZ,.8,.154,d-2.14)
 }
 plaster(end-1,top+.054,mid,2.69,.21,length+.44)
 for(let j=-3;j<=3;j++)for(let f=0;f<4;f++)for(let side of [-1,1]){
  const a=x+j*span,y=f*floor+1.79,b=side===1?wall:z-d/2
  const door=side===1&&!f&&Math.abs(j)<2
  box(glass,a,door?1.52:y,b+.058*side,2.62,door?3:1.81,.16)
  box(iron,a,y+.44,b+.16*side,2.62,.089,.075)
  for(let k=-1;k<=1;k++)box(iron,a+k*.81,door?1.52:y,b+.17*side,.055,door?3:1.8,.07)
  if(door)doorHardware(strip,a,.29,b+.294,2.56,2.65)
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
 // A short arched bay marks the northern return in part 2, frame 960.
 const rear=z-d/2,corner=x-3*span
 for(let f=0;f<4;f++){
  const y=f*floor
  plaster(x,y+floor-.19,rear-.29,w+.38,.46,.87)
  box(mint,x,y+floor-.29,rear-.76,w+.42,.177,.11)
  for(let j=0;j<8;j++)plaster(end+span*j,y+1.63,rear-.38,.233,3.29,.72)
  add(spandrel,cream,corner,y+floor-1.34,rear-.78,1,1,1)
  for(const a of [corner-span/2,corner+span/2])plaster(a,y+1.28,rear-.51,.46,2.59,.55)
  if(f){
   for(let k=0;k<4;k++)strip(iron,corner,y+.18+k*.24,rear-.75,span,.04,.055)
   for(let i=0;i<5;i++)strip(iron,corner+i*.61-1.22,y+.44,rear-.75,.032,.88,.051)
  }else box(0x29262b,corner,1.43,rear-.21,2.96,2.98,.13)
 }
 block(x,rear-.46,w,.92,top)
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
