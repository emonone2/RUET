import {adminBay,adminWest} from './layout.js'

// Blue administration frontage as seen from the pond road, facing the gate.
// Local z=0 is the face of the two-storey bridge. Positive z is away from the gate.
export function administration(kit,x,z,w,d){
 const {box,add,cyl,block,label,shadeSpots,finish}=kit
 const sky=0xc6f3ff,ivory=0xf2f1e8,red=0xb44832,glass=0x284550
 const maroon=0x762635,steel=0x394449,shadow=0x22282b,cream=0xffebc4
 const front=z-d/2,clear=4.16,h=8.54
 const part=(c,a,b,e,...size)=>{
  if(c===sky)add(finish.render,c,x-a,b,front-e,...size)
  else box(c,x-a,b,front-e,...size)
 }
 const bounds=(a,e,ww,dd,height,base=0)=>block(x-a,front-e,ww,dd,height,base)
 const pane=(a,b,e,width,s)=>{
  part(glass,a,b,e+.07*s,width,1.68,.16)
  for(let k of [-1,0,1])part(steel,a+k*width*.496,b,e+.17*s,.065,1.79,.086)
  part(steel,a,b+.39,e+.17*s,width,.051,.074)
  part(ivory,a,b-.9,e+.18*s,width+.22,.115,.42)
  part(red,a,b+.96,e+.28*s,width+.39,.136,.73)
 }
 const gap=4.16,wing=w/2-gap
 shadeSpots.push([x,z,w+12,d+13],[x-9,front-8,16,24])
 // The ground-floor passage has no columns in the carriageway.
 for(let s of [-1,1]){
  const a=s*(gap+wing/2)
  part(sky,a,clear/2,-d/2,wing,clear,d)
  bounds(a,-d/2,wing,d,clear)
  part(steel,a,.22,-d/2,wing+.07,.44,d+.07)
  for(let j=0;j<7;j++)for(let f of [-1,1]){
   const u=s*(gap+(j+.5)*wing/7)
   pane(u,2.05,(f-1)*d/2,2.39,f)
   for(let i=0;i<4;i++)part(steel,u,1.36+i*.37,(f-1)*d/2+.24*f,2.37,.034,.039)
  }
  for(let k=0;k<4;k++){
   part(glass,s*(w/2+.06),2,-(k+.5)*d/4,.16,1.73,1.69)
   part(glass,s*(gap-.034),2,-(k+.5)*d/4,.1,1.54,1.69)
  }
 }
 part(sky,0,(h+clear)/2,-d/2,w,h-clear,d)
 bounds(0,-d/2,w,d,h-clear,clear)
 part(red,0,h,-d/2,w+.38,.19,d+.54)
 part(0xaba69b,0,h+.112,-d/2,w-.3,.087,d-.24)
 for(let f of [-1,1]){
  const e=(f-1)*d/2,span=w/17
  part(red,0,4.46,e+f*.26,w+.47,.21,.87)
  for(let i=-8;i<=8;i++){
   if(f===1&&i>=-1)continue
   pane(i*span,6.24,e,2.35,f)
  }
  for(let i=-8.5;i<=8.5;i++){
   if(f===1&&i> -1)continue
   part(sky,i*span,6.53,e+f*.4,.26,3.85,.98)
  }
 }
 // Grilled upper windows and condensers on the pond-facing elevation.
 for(let i of [-7,-5,-3,3,5,7]){
  const a=i*w/17
  for(let j=-4;j<=4;j++)part(steel,a+.246*j,6.24,.22,.035,1.68,.035)
  part(ivory,a,5.02,.31,1.1,.66,.51)
  add(cyl,steel,x-a-.09,5.02,front-.58,.254,.065,.254,Math.PI/2)
  for(let j=-3;j<=3;j++)part(cream,a+.09,5.02+j*.063,.63,.51,.023,.034)
 }
 for(let i of [-1,1]){
  part(sky,i*4.51,2.1,.44,.58,4.22,1.14)
  part(steel,i*4.51,.32,.45,.62,.64,1.18)
  bounds(i*4.51,.44,.58,1.14,4.22)
  pane(i*1.96,6.19,0,1.93,1)
  part(sky,i*3.57,6.6,.36,1.15,3.79,.84)
  for(let j=-3;j<=3;j++)part(steel,i*1.96+j*.243,6.21,.21,.032,1.65,.035)
 }
 part(sky,0,6.6,.42,1.79,3.79,1.02)
 part(ivory,0,4.18,.55,10.16,.88,1.23)
 bounds(0,.55,10.16,1.23,.88,3.74)
 part(red,0,4.69,.63,10.46,.16,1.49)
 label(x+2.28,4.18,front-1.21,4.24,.69,'প্রশাসন ভবন','#39291c',Math.PI)
 label(x-2.04,4.16,front-1.21,4.38,.57,'ADMINISTRATION','#39291c',Math.PI)
 for(let e of [-2,-6,-10])part(0xfff5cf,0,4.1,e,1.62,.1,.38)
 // Continuous upper offices from the western end of Administration to
 // the bus bays. The west access lane and footpath run below this floor.
 const {firstPost:begin,width:bay,length,postWidth}=adminBay,mid=begin+bay
 const inner=begin-postWidth/2,outer=w/2,span=outer-inner,axis=(inner+outer)/2
 part(sky,axis,(clear+h)/2,length/2,span,h-clear,length)
 bounds(axis,length/2,span,length,h-clear,clear)
 part(red,axis,h,length/2,span+.38,.19,length+.54)
 part(0xaba69b,axis,h+.112,length/2-.075,span-.3,.087,length+.15)
 part(red,axis,4.46,length+.27,span+.47,.21,.87)
 for(let k=0;k<8;k++){
  const a=inner+(k+.5)*span/8
  pane(a,6.24,length,2.27,1)
  for(let j=-3;j<=3;j++)part(steel,a+j*.294,6.24,length+.22,.032,1.65,.046)
 }
 for(let k=0;k<=8;k++)part(sky,inner+k*span/8,6.53,length+.39,.24,3.85,.98)
 for(const side of [-1,1]){
  const a=side>0?outer:inner
  part(red,a+side*.23,4.46,length/2,.84,.21,length+.46)
  for(let k=0;k<4;k++){
   const e=(k+.5)*length/4
   part(glass,a+side*.07,6.24,e,.16,1.68,2.34)
   part(steel,a+side*.17,6.24,e,.086,1.77,.068)
   part(steel,a+side*.17,6.63,e,.086,.055,2.38)
   part(red,a+side*.28,7.2,e,.73,.136,2.72)
  }
 }
 // Keep the 6 m drive open between the two rows of piers. The opening
 // opposite the tower entrance is wider to allow the path to turn north.
 for(const a of [outer-.32,28.9,24.46,17.68]){
  for(const e of [3.97,length-.38]){
   part(sky,a,clear/2,e,.57,clear,.57)
   part(steel,a,.26,e,.61,.52,.61)
   bounds(a,e,.57,.57,clear)
  }
  part(steel,a,4.05,length/2,.63,.22,length)
 }
 shadeSpots.push([x-axis,front-length*.58,span*1.32,length*1.66])
 westWing()
 for(let i=0;i<3;i++)for(let e of [1,8.1,length-.3]){
  const a=begin+bay*i
  part(sky,a,2.1,e,.49,4.2,.58)
  part(steel,a,.19,e,.52,.38,.62)
  part(sky,a,3.89,e,.93,.63,.58,0,0,-.25)
  bounds(a,e,.49,.58,clear)
 }
 part(0xb0a397,mid,.009,(length+1.46)/2,9.7,.08,length+1.59)
 part(steel,mid,4.11,length-.08,9.35,.1,.25)
 for(let i=0;i<3;i++){
  const a=begin+i*bay
  part(0x62788e,a,1.82,length+.014,.32,.43,.033)
  for(let k=0;k<4;k++)part(ivory,a,1.93-.078*k,length+.037,.258,.028,.015)
 }
 // Parked buses are perpendicular to the old transport-depot fleet.
 for(let j=0;j<2;j++){
  const a=begin+bay*(j+.5),end=length-.32-j*.43
  bounds(a,end-5,2.74,10,3.45)
  part(cream,a,1.95,end-5,2.71,2.92,10)
  part(maroon,a,.89,end-5,2.75,.77,10.04)
  part(maroon,a,1.42,end-5,2.75,.12,10.04)
  part(shadow,a,2.65,end+.046,2.34,1.06,.09)
  kit.vehicleWindow(x-a,2.65,front-end-.101,2.19,.89,.036)
  for(let k=0;k<7;k++)part(0x454b49,a,2.46+k*.069,end+.125,2.14,.013,.02)
  for(let s of [-1,1]){
   part(0xe1d3b2,a+s*.806,2.39,end+.139,.36,.199,.016)
   part(0x623326,a+s*1.01,3.31,end+.029,.286,.075,.061)
   part(shadow,a+s*.86,.35,end-.89,.46,.54,.082)
  }
  part(cream,a,3.43,end-5,2.57,.126,9.78)
  part(0x998872,a,1.57,end+.046,2.61,.031,.042)
  shadeSpots.push([x-a,front-end+5,4.65,14])
  part(steel,a,.65,end+.061,2.83,.22,.19)
  part(ivory,a,1.06,end+.052,.63,.25,.07)
  for(let s of [-1,1]){
   part(0x572727,a+s*1.12,.99,end+.045,.21,.43,.086)
   for(let k=0;k<3;k++)part([0xb53027,ivory,0xe58031][k],a+s*1.12,.87+k*.124,end+.097,.157,.092,.03)
   for(let i=0;i<9;i++)kit.vehicleWindow(x-a-s*1.367,2.54,front-end+.68+i*1.07,.065,1.24,.94)
   for(let e of [end-1.65,end-8.51]){
    add(cyl,shadow,x-a-s*1.23,.55,front-e,.55,.39,.55,0,0,Math.PI/2)
    add(cyl,steel,x-a-s*1.23,.55,front-e,.28,.44,.28,0,0,Math.PI/2)
   }
  }
 }

 // Same floor levels, cornices and window bays as the older block. The full
 // depth of the west offices carries on over the avenue to the far lane.
 function westWing(){
  const {near,far,open}=adminWest,span=far-near,axis=(near+far)/2
  const deep=d+length,centre=(length-d)/2,bays=8,step=span/bays
  part(sky,axis,(clear+h)/2,centre,span,h-clear,deep)
  bounds(axis,centre,span,deep,h-clear,clear)
  part(red,axis+.19,h,centre,span,.19,deep+.54)
  part(0xaba69b,axis-.15,h+.118,centre,span,.087,deep-.24)
  for(const f of [-1,1]){
   const e=f>0?length:-d
   part(red,axis+.12,4.46,e+f*.26,span,.21,.87)
   for(let i=0;i<bays;i++){
    const a=near+(i+.5)*step
    pane(a,6.24,e,2.35,f)
    for(let j=-3;j<=3;j++)part(steel,a+j*.3,6.24,e+f*.22,.032,1.65,.046)
   }
   for(let i=0;i<=bays;i++)part(sky,near+i*step,6.53,e+f*.4,.26,3.85,.98)
  }
  for(let k=0;k<7;k++){
   const e=-d+(k+.5)*deep/7
   part(glass,far+.07,6.24,e,.16,1.68,2.34)
   part(steel,far+.17,6.24,e,.086,1.77,.068)
   part(steel,far+.17,6.63,e,.086,.055,2.38)
   part(red,far+.28,7.2,e,.73,.136,2.72)
  }
  part(red,far+.23,4.46,centre,.84,.21,deep+.46)
  // Ground-floor rooms on both sides of the open carriageway.
  for(const [a,b,back,n] of [[near,open[0],0,1],[open[1],far,length,5]]){
   const width=b-a,mid=(a+b)/2,depth=d+back,e=(back-d)/2,west=n>1
   part(sky,mid,clear/2,e,width,clear,depth)
   bounds(mid,e,width,depth,clear)
   part(steel,mid,.22,e,width+.07,.44,depth+.07)
   for(const f of [-1,1])for(let i=0;i<n;i++){
    const u=a+(i+.5)*width/n,face=f>0?back:-d
    pane(u,2.05,face,2.39,f)
    for(let j=0;j<4;j++)part(steel,u,1.36+j*.37,face+f*.24,2.37,.034,.039)
   }
   const rows=west?7:4
   for(let k=0;k<rows;k++){
    const v=-d+(k+.5)*depth/rows
    part(glass,west?a-.034:b+.034,2.05,v,.1,1.6,1.9)
    if(west){
     part(glass,far+.06,2.05,v,.16,1.68,2.1)
     part(red,far+.28,3.02,v,.73,.136,2.5)
    }
   }
  }
  // Piers continue the open undercroft beside the bus drive.
  for(const e of [3.97,length-.38]){
   part(sky,open[0]-.29,clear/2,e,.57,clear,.57)
   part(steel,open[0]-.29,.26,e,.61,.52,.61)
   bounds(open[0]-.29,e,.57,.57,clear)
  }
  const road=(open[0]+open[1])/2,gate=open[1]-open[0]
  for(let k=0;k<5;k++)part(0xfff5cf,road,4.1,-d+(k+.5)*deep/5,1.62,.1,.38)
  for(const f of [-1,1]){
   const e=f>0?length:-d
   part(ivory,road,4.18,e+f*.55,gate+.5,.88,1.23)
   bounds(road,e+f*.55,gate+.5,1.23,.88,3.74)
   part(red,road,4.69,e+f*.63,gate+.8,.16,1.49)
   const turn=f>0?Math.PI:0
   label(x-road+f*2.28,4.18,front-e-f*1.21,4.24,.69,'প্রশাসন ভবন','#39291c',turn)
   label(x-road-f*2.04,4.16,front-e-f*1.21,4.38,.57,'ADMINISTRATION','#39291c',turn)
  }
  shadeSpots.push([x-axis,front-centre,span*1.3,deep*1.35])
 }
}
