import {Shape,Vector2,ExtrudeGeometry} from 'three'
import {me,meOutline} from './layout.js'

// The corrugated gate, painted caretaker's hut and screened stair core share
// one frontage on the curve between the auditorium and the CSE road.
const white=0xf7f9fa,plaster=0xf2f1e8,cement=0xb5b3ab,steel=0x443931,glass=0x284550

function mural(c,w,h){
 c.fillStyle='#c83236';c.fillRect(0,0,w,h)
 c.fillStyle='#ffd857';c.textAlign='center'
 for(const [i,s] of ['পরিচ্ছন্ন','সবুজ','ক্যাম্পাস'].entries()){
  c.font='bold '+h*.137+'px Bangla'
  c.lineWidth=h*.022;c.strokeStyle='#572622'
  c.strokeText(s,.833*w,(.32+i*.18)*h,w*.28)
  c.fillText(s,.833*w,(.32+i*.18)*h,w*.28)
 }
 c.fillStyle='#fff2dc';c.strokeStyle=c.fillStyle
 c.lineWidth=.035*h;c.lineCap='round'
 const line=(x,y,u,v)=>{c.beginPath();c.moveTo(w*x,h*y);c.lineTo(w*u,h*v);c.stroke()}
 c.beginPath();c.arc(w*.213,h*.136,h*.052,0,7);c.fill()
 line(.21,.221,.21,.36);line(.21,.22,.132,.278)
 line(.21,.35,.17,.485);line(.21,.355,.23,.485)
 c.lineWidth=.012*h
 for(let i=0;i<4;i++)line(.08+.021*i,.33,.091+i*.014,.49)
 for(let i=0;i<4;i++)line(.08+.003*i,.334+i*.052,.146-.003*i,.334+i*.052)
 c.font=h*.104+'px UI'
 c.fillText('KEEP YOUR',w*.181,h*.609,w*.32);c.fillText('CAMPUS CLEAN',w*.181,h*.712,w*.32)
 c.font=h*.071+'px Bangla';c.fillText('ক্যাম্পাস পরিষ্কার রাখুন',w*.18,h*.84,w*.315)
 // Small worn areas at the base and flaking paint.
 for(let i=0;i<2200;i++){
  const a=Math.sin(i*723.7)*.5+.5,b=Math.sin(i*84.87)*.5+.5
  c.fillStyle=i%2?'#6a443627':'#ffdeb729'
  c.fillRect(a*w,b*h,1.45,b*b*8)
 }
}
// Both street elevations belong to one white, nine-storey building. The
// outline steps around the low laboratory only at the rear. A single mesh
// spans the former gap, with the same slab levels across the entire front.
export function metrology(kit,strip,doorway){
 const {add,finish,special,box,cyl,label,shadeSpots,block}=kit
 const {west,east,front,north,rear,shoulder,storey,floors,entrance}=me
 const h=floors*storey,w=east-west,x=(west+east)/2
 const plan=new Shape(meOutline.map(([u,v])=>new Vector2(u-x,front-v)))
 const shell=new ExtrudeGeometry(plan,{bevelEnabled:false,depth:1}).rotateX(-Math.PI/2)
 special.set(shell,special.get(finish.render))
 // The ground floor is plain blocks, so that its rooms can be cut out.
 const low=3.14
 add(shell,0xffffff,x,low,front,1,h-low,1)
 add(finish.render,0xffffff,x,low/2,(front+rear)/2,w,low,front-rear)
 add(finish.render,0xffffff,(west+shoulder)/2,low/2,(north+rear)/2,shoulder-west,low,rear-north)
 add(shell,0xedefef,x,h,front,1,.15,1)
 block(x,(front+rear)/2,w,front-rear,h+.45)
 block((west+shoulder)/2,(north+rear)/2,shoulder-west,rear-north,h+.45)
 shadeSpots.push([x,front-9,65,35],[20,-109,34,31])
 for(const [j,[u,v]] of meOutline.entries()){
  const [a,b]=meOutline[(j+1)%meOutline.length]
  const dx=Math.abs(u-a),dz=Math.abs(v-b)
  box(white,(a+u)/2,h+.27,(b+v)/2,dx+.27,.49,dz+.27)
  strip(0xffffff,(a+u)/2,h+.54,(b+v)/2,dx+.39,.087,dz+.39)
  for(let i=1;i<floors;i++)box(white,(a+u)/2,i*storey,(b+v)/2,dx+.39,.224,dz+.39)
 }
 // A single stair head and water service for the continuous flat roof.
 box(white,23.7,h+1.04,-101,5.48,1.86,4.16)
 box(white,23.7,h+2.02,-101,5.94,.19,4.6)
 for(let j=0;j<6;j++)strip(0x53636c,23.7,h+.57+j*.167,-98.89,3.76,.094,.105)
 for(const u of [15,16.62])add(cyl,0x283842,u,h+.93,-102,.61,1.56,.61)
 function window(u,y,v,side=false){
  const span=2.04
  box(glass,u,y,v,side?.13:span,1.82,side?span:.13)
  strip(white,u,y,v,side?.18:.067,1.89,side?.067:.18)
  strip(white,u,y+.45,v,side?.18:span,.064,side?span:.18)
  box(white,u,y-1.01,v,side?.49:span+.28,.13,side?span+.28:.49)
 }
 for(let f=0;f<floors;f++){
  const y=(f+.5)*storey
  for(let i=0;i<7;i++)window(west+(i+.5)*(shoulder-west)/7,y,north-.059)
  for(let i=0;i<6;i++)window(shoulder+(i+.5)*(east-shoulder)/6,y,rear-.059)
  for(let i=0;i<5;i++){
   window(east+.059,y,rear+(i+.5)*(front-rear)/5,true)
   window(shoulder+.059,y,north+(i+.5)*(rear-north)/5,true)
  }
  for(const a of [14.34,17.56,23.98,27.2,30.42]){
   if(f===0&&Math.abs(a-entrance)<4.4)continue
   window(a,y,front+.066)
   box(white,a,y+1.07,front+.23,2.69,.14,.69)
  }
  if(f){
   box(glass,20.77,y,front+.16,3.23,storey-.04,.29)
   for(const k of [-1,0,1])strip(white,20.77+k*1.61,y,front+.36,.102,storey,.28)
   strip(0x94a6b1,20.77,y+.26,front+.34,3.21,.061,.1)
  }
  for(const a of [10.79,51.12]){
   box(0x46505a,a,y,front+.23,2.64,.97,.14)
   for(let i=-2;i<=2;i++)strip(white,a,y+.192*i,front+.38,2.8,.097,.21,.27)
  }
 }
 for(const a of [10.79,51.12])box(white,a,h/2,front+.08,4.53,h+.14,.25)
 // The original entrance stays on the administration drive. The east
 // stair screen and three open galleries continue toward the mural gate.
 doorway(entrance,front,9,1)
 box(glass,entrance,1.5,front+.12,5.39,2.98,.36)
 for(const s of [-1,1]){
  const a=entrance+s*3.87
  box(white,a,1.61,front+2.67,.43,3.22,.44)
  block(a,front+2.67,.43,.44,3.24)
  box(white,entrance+s*.88,1.51,front+.326,.08,2.92,.12)
 }
 for(let j=0;j<3;j++)box(0xc8b5a2,entrance,.08+j*.114,front+1.83-j*.29,9,.14,3.71-j*.59)
 box(white,entrance,3.24,front+1.53,9,.4,3.55)
 block(entrance,front+1.6,9,3.46,.46,3.02)
 box(white,entrance,3.69,front+3.22,9,.94,.27)
 label(entrance,3.7,front+3.38,8.62,.64,'ME & METROLOGY','#213447')
 eastFront(kit,me.gate,front)
}

function eastFront(kit,x,front){
 const {add,finish,box,round,rod,panel,block}=kit
 const {floors:n,storey}=me
 for(let f=0;f<n;f++){
  const y=(f+.5)*storey
  for(let j=0;j<3;j++){
   const a=x-8.53+j*2.92
   if(f<3)continue
   box(glass,a,y,front+.126,2.33,1.82,.17)
   for(let k=-1;k<=1;k++)box(white,a+k*.774,y,front+.218,.052,1.86,.04)
   for(let k=-4;k<=4;k++)box(white,a,y+k*.198,front+.214,2.33,.032,.05)
   box(plaster,a,y+1.06,front+.291,2.82,.21,.84)
  }
  // Narrow glazed stairwell with offset flights behind the horizontal grids.
  box(0x274469,x-.64,y,front+.095,1.88,storey-.03,.14)
  for(let i=0;i<2;i++){
   const b=y+i*storey/2-1.58
   for(let j=0;j<10;j++)box(0xc1bab0,x-.64+(i?1:-1)*(j-4.5)*.178,b+.159*j,front+.199,.194,.206,.08)
  }
  for(let j=-6;j<=6;j++)box(white,x-.64,y+j*.247,front+.254,1.88,.028,.034)
  box(white,x-.64,y,front+.254,.057,3.36,.031)
  box(0x504e49,x+2.51,y,front+.124,2.96,2.72,.19)
  box(plaster,x+2.51,y-1.46,front+.51,3.62,.66,1.21)
  for(let j=-5;j<=5;j++)box(white,x+2.51,y+j*.216,front+1.08,2.96,.053,.114,.23)
  for(let j of [-1,0,1])box(white,x+2.51+j*1.54,y,front+1.03,j?.24:.06,storey,.21)
 }
 for(let i=0;i<3;i++){
  const y=i*storey
  box(0x48443f,x-6.15,y+1.78,front+.127,8.61,3.42,.12)
  box(plaster,x-6.15,y+storey-.16,front+1.16,8.71,.53,2.57)
  for(let j=0;j<4;j++){
   const a=x-10.37+j*2.82
   box(white,a,y+storey/2,front+1.68,.35,storey,.42)
   block(a,front+1.68,.35,.42,storey,y)
  }
  block(x-6.15,front+1.16,8.71,2.57,.53,y+storey-.43)
  for(let k=0;k<13;k++)box(white,x-10.26+k*.695,y+storey+.49,front+2.42,.063,.836,.05)
  for(let k=0;k<4;k++)box(white,x-6.15,y+storey+.17+k*.222,front+2.42,8.61,.044,.06)
 }
 // Vertical corrugation on the gate leaves, horizontal laps on the fence.
 const gate=-71.96
 box(0xb0a397,x,.002,gate-3.3,23,.05,13.4)
 for(const [a,width] of [[x-9.72,4.57],[x+8.38,8]]){
  block(a,gate,width,.16,2.53)
  for(let k=0;k<27;k++)box(k%2?0x9f9ea2:0xbfbdb6,a,.12+k*.09,gate+(k%2)*.025,width,.108,.091,-.25)
  for(let k=-1;k<=1;k++)box(steel,a+k*width*.43,1.31,gate+.12,.063,2.7,.066)
 }
 for(let j=0;j<2;j++){
  const a=x+.71+2.42*j
  block(a,gate,2.416,.14,2.67)
  for(let i=0;i<29;i++)box(i%2?0xaba9a5:0xbebcb8,a+(i-14)*.083,1.394,gate+(i%2)*.029,.09,2.46,.109)
  for(let s of [-1,1]){
   box(steel,a+1.19*s,1.39,gate+.101,.071,2.53,.082)
   rod(steel,[a-1.16,1.39-1.22*s,gate+.135],[a+1.16,1.39+1.22*s,gate+.135],.025)
  }
  for(let y of [.166,1.39,2.612])box(steel,a,y,gate+.11,2.4,.066,.063)
 }
 for(let a of [x-.65,x+4.46]){
  box(cement,a,1.45,gate,.285,2.9,.341);block(a,gate,.28,.34,2.9)
  for(let i=-1;i<=1;i++)box(steel,a+i*.086,2.98,gate,.021,.42,.024)
 }
 const hut=x-4.78
 add(finish.render,0xc39255,hut,1.54,gate-1.95,6.66,3.08,3.9)
 block(hut,gate-1.95,6.66,3.9,3.13)
 box(0x786959,hut,.188,gate,6.69,.376,.26)
 box(0x857260,hut,3.09,gate-1.9,6.92,.114,4.24)
 panel(hut+.86,1.53,gate+.071,4.86,2.23,mural)
 box(0x453331,hut+.86,1.881,gate+.114,1.26,1.37,.189)
 for(let i=-4;i<=4;i++){
  box(steel,hut+.86+i*.143,1.881,gate+.22,.023,1.37,.029)
  box(steel,hut+.86,1.881+i*.152,gate+.22,1.26,.025,.031)
 }
 box(0x5e4d3c,hut+.86,2.665,gate+.263,1.69,.115,.612)
 const tank=hut-1.74
 add(round,0x2b2927,tank,3.78,gate-1.13,.65,1.36,.65)
 for(let k=0;k<8;k++)add(round,0x484039,tank,3.19+.173*k,gate-1.13,.677,.047,.677)
 add(round,steel,tank,4.49,gate-1.13,.411,.11,.411)
 rod(0x53897f,[tank,4.49,gate-1.13],[hut-3.68,3.12,gate+.281],.046)
 block(tank,gate-1.13,1.3,1.3,1.46,3.12)
}
