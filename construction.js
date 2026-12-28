// The corrugated gate, painted caretaker's hut and screened stair core share
// one frontage. This scene is attached to the existing north campus new block.
const white=0xf2f1e8,plaster=0xe6e7e1,cement=0xb5b3ab,steel=0x443931,glass=0x284550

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
export function construction(kit,x,z,w,d,n){
 const {add,finish,box,round,rod,panel,shadeSpots,block}=kit
 const front=z+d/2,h=n*3.54
 box(plaster,x,h/2,z,w,h,d);block(x,z,w,d,h)
 shadeSpots.push([x,z,34,38],[x-4,-267.5,11,9])
 // Pale concrete panels, two recessed window stacks and a band of open loggias.
 for(const s of [-1,1]){
  const end=x+s*w/2
  for(let i=0;i<n;i++)for(let j=-2;j<=2;j++){
   box(glass,end+.038*s,1.89+i*3.54,z+j*3.6,.129,1.72,2.15)
   box(white,end+.116*s,1.89+i*3.54,z+j*3.6,.048,1.78,.095)
   box(glass,x+j*3.92,1.89+i*3.54,z-d/2-.01,2.15,1.72,.118)
  }
 }
 box(white,x,h+.16,z,w+.37,.39,d+.37)
 box(plaster,x-2,h+1,z,6,2,4)
 for(let j=-10;j<=10;j++)box(0xc7c4be,x+j,h/2,front+.024,.04,h,.038)
 for(let j=0;j<25;j++)box(0xc7c4be,x,j,front+.024,w,.038,.038)
 for(let f=0;f<n;f++){
  const y=f*3.54+1.8
  for(let j=0;j<3;j++){
   const a=x-8.53+j*2.92
   if(f<3)continue
   box(glass,a,y,front+.126,2.33,1.82,.17)
   for(let k=-1;k<=1;k++)box(white,a+k*.774,y,front+.218,.052,1.86,.04)
   for(let k=-4;k<=4;k++)box(white,a,y+k*.198,front+.214,2.33,.032,.05)
   box(plaster,a,y+1.06,front+.291,2.82,.21,.84)
  }
  // Narrow glazed stairwell with offset flights behind the horizontal grids.
  box(0x274469,x-.64,y,front+.095,1.88,3.36,.14)
  for(let i=0;i<2;i++){
   const b=y+i*1.65-1.58
   for(let j=0;j<10;j++)box(0xc1bab0,x-.64+(i?1:-1)*(j-4.5)*.178,b+.159*j,front+.199,.194,.206,.08)
  }
  for(let j=-6;j<=6;j++)box(white,x-.64,y+j*.247,front+.254,1.88,.028,.034)
  box(white,x-.64,y,front+.254,.057,3.36,.031)
  box(0x504e49,x+2.51,y,front+.124,2.96,2.72,.19)
  box(plaster,x+2.51,y-1.46,front+.51,3.62,.66,1.21)
  for(let j=-5;j<=5;j++)box(white,x+2.51,y+j*.216,front+1.08,2.96,.053,.114,.23)
  for(let j of [-1,0,1])box(white,x+2.51+j*1.54,y,front+1.03,j?.24:.06,3.54,.21)
 }
 for(let i=0;i<3;i++){
  const y=i*3.54
  box(0x48443f,x-6.15,y+1.78,front+.127,8.61,3.42,.12)
  box(plaster,x-6.15,y+3.4,front+1.16,8.71,.53,2.57)
  for(let j=0;j<4;j++){
   const a=x-10.37+j*2.82
   box(white,a,y+1.79,front+1.68,.35,3.42,.42)
   block(a,front+1.68,.35,.42,3.55,y)
  }
  block(x-6.15,front+1.16,8.71,2.57,.53,y+3.14)
  for(let k=0;k<13;k++)box(white,x-10.26+k*.695,y+3.98,front+2.42,.063,.836,.05)
  for(let k=0;k<4;k++)box(white,x-6.15,y+3.7+k*.222,front+2.42,8.61,.044,.06)
 }
 // Vertical corrugation on the gate leaves, horizontal laps on the fence.
 const gate=-265.96
 box(0xb0a397,x,.002,-265,23,.05,17.73)
 for(const [a,width] of [[74.75,5.64],[93.74,8.76]]){
  block(a,gate,width,.16,2.53)
  for(let k=0;k<27;k++)box(k%2?0x9f9ea2:0xbfbdb6,a,.12+k*.09,gate+(k%2)*.025,width,.108,.091,-.25)
  for(let k=-1;k<=1;k++)box(steel,a+k*width*.43,1.31,gate+.12,.063,2.7,.066)
 }
 for(let j=0;j<2;j++){
  const a=85.71+2.42*j
  block(a,gate,2.416,.14,2.67)
  for(let i=0;i<29;i++)box(i%2?0xaba9a5:0xbebcb8,a+(i-14)*.083,1.394,gate+(i%2)*.029,.09,2.46,.109)
  for(let s of [-1,1]){
   box(steel,a+1.19*s,1.39,gate+.101,.071,2.53,.082)
   rod(steel,[a-1.16,1.39-1.22*s,gate+.135],[a+1.16,1.39+1.22*s,gate+.135],.025)
  }
  for(let y of [.166,1.39,2.612])box(steel,a,y,gate+.11,2.4,.066,.063)
 }
 for(let a of [84.35,89.46]){
  box(cement,a,1.45,gate,.285,2.9,.341);block(a,gate,.28,.34,2.9)
  for(let i=-1;i<=1;i++)box(steel,a+i*.086,2.98,gate,.021,.42,.024)
 }
 const hut=80.22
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
