// Civil Engineering from the pond side, after the user's photograph: a sky-blue
// four-storey gallery with red piers, two long louvred wings and a railed garden.
const sky=0xa6cbff,pale=0xe9eef6,red=0x9c3b41,jali=0xb3a58c,dark=0x2c2b30,cream=0xf3ecda,gold=0xd9a93a,iron=0x4a4748
const east=Math.PI/2,level=3.48

export function civilCourt(kit,strip,x,z,w,d,n){
 const {add,box,rod,block,label,cyl,round,finish,shadeSpots}=kit
 const wall=(c,...args)=>add(finish.render,c,...args)
 const glass=(...args)=>add(finish.windowBox,0xffffff,...args)
 const rear=x-w/2,gate=x+w/2,face=rear+8,h=n*level
 const bays=13,bay=3.1,long=bays*bay
 // Civil East provides the mass and collision behind this gallery.
 const back=rear+6.8
 for(let f=0;f<n;f++){
  const y=f*level
  wall(jali,back,y+level/2,z,.12,level,long)
  wall(sky,face-.62,y+.02,z,1.7,.26,long)
  // Solid blue parapet of each floor, the ground floor stays open.
  if(f)wall(sky,face,y+.42,z,.26,1.42,long)
  for(let j=0;j<bays;j++){
   const u=z+(j-(bays-1)/2)*bay
   if(f)for(const s of [-1,1])glass(back+.1,y+1.92,u+s*.72,.1,1.4,1.06)
   else box(dark,back+.1,1.36,u,.1,2.7,1.7)
   for(const s of [-1,1])for(let k=0;k<4;k++)strip(iron,back+.17,y+1.4+k*.35,u+s*.72,.04,.035,1.1)
   // Shallow arch below the floor above.
   for(let i=-3;i<=3;i++){
    const drop=.2+.034*i*i
    wall(sky,face,y+level-.28-drop/2,u+i*bay/7,.25,drop,bay/7+.01)
   }
   for(let k=0;k<(f?2:0);k++)strip(iron,face,y+1.22+k*.17,u,.045,.04,bay)
  }
 }
 for(let i=0;i<=bays;i++){
  const u=z+(i-bays/2)*bay,centre=i===6||i===7
  wall(red,face+.14,h/2,u,.42,h,centre?.46:.27)
  block(face,u,.46,.3,h)
 }
 block(face-.62,z,1.7,long,h-2.75,2.75)
 // Red cornice line, blue parapet and the raised centre panel.
 wall(sky,rear+4.4,h+.1,z,8.4,.2,long+.3)
 box(red,face+.22,h+.1,z,.5,.2,long+.3)
 wall(sky,face+.12,h+.55,z,.3,.7,long+.2)
 box(red,face+.14,h+.94,z,.42,.1,long+.3)
 wall(sky,face+.16,h+.95,z,.4,1.45,bay+.5)
 box(red,face+.18,h+1.7,z,.5,.1,bay+.6)
 label(face+.16,level+.46,z,2.45,.5,'পুরকৌশল ভবন','#2d3a5e',east)

 const mid=(gate+face)/2,len=gate-face,top=7.5
 for(const s of [-1,1]){
  const a=z+s*(d/2-2.05),inner=a-2.05*s,outside=a+s*2.05,at=o=>inner-s*o
  wall(sky,mid,top/2,a,len,top,4.1)
  block(mid,a,len,4.1,top)
  // Garden side: ground arcade, white string, one long louvre band and the
  // row of small slots under the eaves.
  for(let i=0;i<5;i++){
   const v=face+(i+.5)*len/5
   box(dark,v,1.45,at(.03),len/5-.5,2.3,.08)
   for(let k=-3;k<=3;k++)strip(iron,v+k*.3,1.45,at(.09),.03,2.3,.03)
   strip(iron,v,1.75,at(.09),len/5-.5,.04,.03)
  }
  box(red,mid,2.86,at(.36),len,.16,.72)
  box(pale,mid,3.72,at(.06),len,.13,.14)
  box(0x6f6a5e,mid,5.2,at(.03),len-.1,1.7,.07)
  for(let k=0;k<11;k++)strip(jali,mid,4.42+k*.156,at(.1),len-.1,.075,.08)
  for(let i=0;i<=10;i++)wall(i%2?jali:sky,face+.05+i*(len-.1)/10,5.2,at(.1),i%2?.07:.17,1.78,.17)
  box(pale,mid,6.12,at(.09),len,.1,.2)
  for(let i=0;i<9;i++)box(dark,face+(i+.5)*len/9,6.66,at(.02),.95,.13,.06)
  // Outer corridor behind a pierced screen.
  for(let j=0;j<5;j++){
   const u=gate-(j+.5)*len/5,span=len/5
   for(let f=0;f<2;f++){
    const y=1.74+3.5*f,hh=f?2:2.9
    glass(u,y,outside+s*.04,2.15,1.95,.1)
    for(let i=-7;i<=7;i++)strip(jali,u+i*span/15,y,outside+s*1.73,.05,hh,.055)
    for(let i=-6;i<=6;i++)strip(jali,u,y+i*hh/13,outside+s*1.73,span-.2,.05,.055)
   }
   wall(sky,u+span/2-.12,top/2,outside+s*1.64,.23,top,.31)
  }
  for(const [y,height] of [[3.9,1.1],[7.05,.9]]){
   wall(sky,mid,y,outside+s*1.61,len,height,.29)
   wall(sky,gate-.09,y,outside+s*.83,.2,height,1.72)
  }
  box(red,mid,3.28,outside+s*1.5,len+.3,.16,.8)
  wall(sky,mid,.21,outside+s*1.61,len,.42,.28)
  box(cream,mid,.044,outside+s*.93,len,.12,1.89)
  block(mid,outside+s*1.62,len,.24,7.6)
  block(mid,outside+s*.88,len,1.88,4.6,3)
  // Low parapet, with the red line that runs round from the main block.
  wall(pale,mid,top+.05,a+s*.86,len+.3,.14,5.9)
  box(red,mid,top+.16,inner,len+.3,.12,.24)
  box(red,gate+.12,3.28,a+s*.6,.4,.16,5.4)
  for(const o of [-1,1])glass(gate+.04,1.75,a+o,.1,1.5,1.2)

  gatePost(z+s*2.33)
  gateLeaf(z+s*2.33)
  fence(s,d/2-4.1)
 }
 // A circular paved island interrupts the straight path. Pass on either side.
 add(cyl,0xb8a794,-60.7,.021,z,3.15,.064,3.15)
 add(cyl,0x92887d,-60.7,.047,z,2.27,.031,2.27)
 add(cyl,0xb15846,-60.7,.23,z,.59,.4,.59)
 add(cyl,0x654533,-60.7,.431,z,.51,.024,.51)
 block(-60.7,z,1.14,1.14,2.4)
 for(let i=0;i<10;i++)for(const s of [-1,1]){
  const a=-57.69+i*.61,b=z+s*1.95
  add(cyl,0xab6043,a,.16,b,.19,.32,.19)
  add(cyl,0xc4734a,a,.298,b,.224,.069,.224)
  add(cyl,0x624031,a,.338,b,.185,.018,.185)
 }
 shadeSpots.push([face,z,18,d*1.43])

 // Red pillar with an inset blue panel and a caged golden globe.
 function gatePost(p){
  box(0x35343a,gate,.12,p,.84,.24,.84)
  wall(red,gate,1.42,p,.68,2.84,.68)
  for(const s of [-1,1]){
   box(sky,gate+s*.345,1.45,p,.03,2.1,.36)
   box(sky,gate,1.45,p+s*.345,.36,2.1,.03)
  }
  box(red,gate,2.88,p,.92,.12,.92)
  box(sky,gate,2.98,p,.8,.08,.8)
  block(gate,p,.68,.68,2.9)
  add(kit.stone,gold,gate,3.3,p,.27,.27,.27)
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4,u=gate+.34*Math.cos(a),v=p+.34*Math.sin(a)
   rod(cream,[u,3.02,v],[u,3.48,v],.014)
   rod(cream,[u,3.48,v],[gate,3.72,p],.014)
  }
 }
 // The leaves stand open into the garden.
 function gateLeaf(p){
  for(let i=0;i<=12;i++)strip(cream,gate-2.12+i*.15,1.12,p,.04,2.1,.04)
  for(const y of [.12,.62,1.6,2.1])box(cream,gate-1.22,y,p,1.86,.06,.055)
  for(let j=0;j<4;j++){
   const u=gate-2.12+j*.45
   for(const y of [.62,2.1])for(const q of [-1,1])rod(cream,[u,y-.25+q*.23,p],[u+.45,y-.25-q*.23,p],.016)
  }
  block(gate-1.08,p,2.15,.1,2.13)
 }
 // Banded plinth, short blue piers with red edges and pointed pickets.
 function fence(s,end){
  const from=2.7,span=end-from,c=z+s*(from+span/2)
  box(0x35343a,gate,.09,c,.42,.18,span)
  wall(sky,gate,.5,c,.32,.68,span)
  box(red,gate+.17,.5,c,.03,.26,span-.2)
  box(red,gate,.87,c,.42,.09,span)
  block(gate,c,.32,span,1.95)
  for(let j=0;j<=3;j++){
   const v=z+s*(from+.2+j*(span-.4)/3)
   wall(red,gate,1,v,.46,2,.46)
   box(sky,gate+.24,1,v,.03,1.55,.22)
   box(sky,gate,2.05,v,.56,.1,.56)
  }
  const count=Math.round(span/.2)
  for(let j=1;j<count;j++)strip(cream,gate,1.55,z+s*(from+j*span/count),.035,1.3,.035)
  for(const y of [1.02,1.4,1.95])strip(cream,gate,y,c,.05,.05,span)
 }
}
