// V03.07 to V04.05. Both blocks belong to Civil. The red-pier elevation
// faces west, directly across from the sign at Academic Building 5.
const white=0xf2f1e8,mint=0xd8e2de,iron=0x474544,red=0xb9523f,steel=0x78776e
export function condenser({box,add,cyl},strip,x,y,z,side){
 box(0xdcd4c3,x,y,z,.46,.77,1.18)
 const a=x+side*.241
 add(cyl,0x585754,a,y,z-.17,.303,.04,.303,0,0,Math.PI/2)
 for(let k=-3;k<=3;k++){
  strip(0xc5bcaa,a+side*.032,y+.076*k,z-.17,.026,.021,.6)
  strip(steel,a+side*.008,y+.077*k,z+.385,.022,.029,.235)
 }
}

export function civilEast(kit,strip,x,z,w,d,n){
 const {add,finish,box,block,rod,shadeSpots}=kit
 const wall=(c,...args)=>add(finish.render,c,...args)
 const glass=(...args)=>add(finish.windowBox,0xb8b2af,...args)
 const face=x-w/2,south=z+d/2,north=z-d/2,bay=d/12,level=3.48,h=n*level
 // The north half is also the back wall of the four-storey Civil court.
 wall(white,x,h/2,z,w,h,d)
 block(x,z,w,d,h)
 box(iron,x,.26,z,w+.07,.52,d)
 wall(white,x,h+.24,z,w+.83,.54,d+.76)
 for(let f=0;f<n;f++){
  for(let j=0;j<12;j++){
   const a=south-(j+.5)*bay
   if(a< -143&&f<4)continue
   glass(x+w/2+.04,f*level+1.83,a,.13,1.89,bay-.57)
   strip(iron,x+w/2+.119,f*level+1.83,a,.041,1.89,.053)
  }
 }
 for(let i=0;i<12;i++){
  const a=north+bay*(i+.5)
  for(let f=0;f<n;f++){
   const base=f*level,short=f===2||f===0&&i%3===1
   const y=base+(short?2.43:1.85),height=short?.86:1.87
   glass(face-.045,y,a,.11,height,2.42)
   for(let k=-2;k<=2;k++)strip(iron,face-.122,y,a+.401*k,.046,height,.038)
   for(let k=-1;k<=1;k++)strip(iron,face-.136,y+k*height*.247,a,.037,.033,2.41)
   if(f===2||f===4){
    wall(white,face-.39,base+.48,a,.86,.155,bay-.05)
    strip(red,face-.821,base+.48,a,.039,.107,bay-.05)
    if((i+f)%3!==0){
     condenser(kit,strip,face-.45,base+.97,a+.45,-1)
     rod(iron,[face-.23,base+1,a+1.07],[face-.19,base+1.35,a+1.32],.023)
    }
   }
  }
  if(i%2===1)rod(white,[face-.22,0,a-bay/2],[face-.22,h,a-bay/2],.083)
 }
 for(let j=0;j<=12;j+=2){
  const a=north+j*bay
  wall(red,face-.106,h/2,a,.29,h,.4)
 }
 for(const end of [north,south]){
  const s=end===north?-1:1
  for(let f=0;f<n;f++){
   const y=1.78+f*level
   glass(x,y,end+.05*s,w-.9,2.45,.12)
   for(let i=-6;i<=6;i++)strip(iron,x+.22*i,y,end+.139*s,.028,2.51,.029)
   for(let i=-5;i<=5;i++)strip(iron,x,y+i*.224,end+.14*s,w-.81,.028,.035)
  }
 }
 // Painted stair flights in front of the high windows, beside the low
 // screened corridor. The first flight starts nearest the road.
 const baseX=face+1.06
 for(let i=0;i<n-1;i++){
  const s=i%2?-1:1,t=s>0?baseX:baseX+4.1,y=i*level
  for(let j=0;j<16;j++)box(steel,t+s*j*.256,y+.13+j*level/16,south+1.06,.264,.085,1.32)
  const a=t+s*4.1
  box(steel,a+s*.51,y+level,south+1.06,1.37,.15,1.74)
  for(const u of [.42,1.72]){
   for(let j=0;j<=4;j++){
    const b=t+j*s*1.025
    rod(steel,[b,y+j*.87,south+u],[b,y+j*.87+.96,south+u],.031)
   }
   for(let j=0;j<5;j++)rod(steel,[t,y+j*.24,south+u],[a,y+level+j*.24,south+u],.028)
  }
 }
 for(const a of [baseX-1,baseX+5.1])for(const b of [.31,1.91])rod(steel,[a,0,south+b],[a,h-level,south+b],.068)
 block(baseX+2.05,south+1.06,6.22,1.81,h-level+.62)
 // The inset mesh and red cornice return along the south end.
 const returnX=x+w/2+6.55
 wall(mint,returnX,3.69,south-2.86,13.1,7.38,5.72)
 block(returnX,south-2.86,13.1,5.72,7.38)
 for(let i=0;i<5;i++){
  const a=returnX+(i-2)*2.62
  for(let f=0;f<2;f++){
   const y=1.53+3.54*f
   box(0x594639,a,y,south+.035,2.65,2.59,.11)
   for(let j=-7;j<=7;j++)strip(0xc8af93,a+j*.177,y,south+.126,.023,2.56,.04)
   for(let j=-7;j<=7;j++)strip(0xc8af93,a,y+j*.171,south+.13,2.62,.025,.04)
   box(mint,a-1.26,y,south+.16,.15,3.43,.32)
  }
  box(mint,a,3.38,south+.15,2.64,1.31,.29)
  box(red,a,2.91,south+.42,2.64,.41,.82)
  box(white,a,7.09,south+.19,2.64,1.16,.38)
 }
 shadeSpots.push([x,z,w*3,d*1.28])
}

export function westStreet(kit){
 const {box,rod,add,finish,block,shadeSpots}=kit
 // East side of the road, just before the pond cross street.
 const x=-68.96,z=-173.52,d=12.26
 add(finish.pavers,0xce8b72,x-1.37,.013,z,6.42,.067,d+.82)
 box(0x8b6c5c,x-4.66,.038,z,.23,.081,d+.83)
 box(mint,x+2.22,.37,z,.29,.74,d)
 box(mint,x+2.22,2.88,z,.29,.68,d)
 block(x+2.22,z,.29,d,3.23)
 for(let i=0;i<=4;i++){
  const a=z+(i-2)*d/4
  box(white,x+2.22,1.61,a,.32,3.22,.28)
  if(i!==4)for(let k=0;k<8;k++)box(steel,x+2.19,.75+.222*k,a+d/8,.055,.04,d/4)
  rod(steel,[x-2.22,.06,a],[x-2.22,3.18,a],.059)
  block(x-2.22,a,.13,.13,3.2)
  for(let s of [-1,1])rod(steel,[x-2.22,2.15,a],[x-2.22+s*.94,3.15,a],.045)
  box(steel,x-.78,3.18,a,6.3,.103,.094)
 }
 box(0x776961,x-.78,3.31,z,6.42,.12,d+.53,0,0,-.035)
 block(x-.78,z,6.42,d+.5,.29,3.16)
 for(let k=-32;k<=32;k++)box(0x988379,x-.78,3.38,z+.195*k,6.44,.043,.053,0,0,-.035)
 shadeSpots.push([x-1,z,10,19])
 // Power and lighting follow the same verge as the fence.
 const poles=[[-80.7,-55.3],[-79.6,-68.4],[-91.96,-90.45],[-92,-116],[-91.75,-143.2],[-91.76,-171.5]]
 for(const [i,[a,b]] of poles.entries()){
  rod(0x837767,[a,0,b],[a,8.2,b],.118)
  block(a,b,.27,.27,8.2)
  rod(steel,[a,6.43,b],[a+1.28,7.41,b],.045)
  box(iron,a+1.32,7.41,b,.65,.13,.29)
  for(let j=0;j<5;j++){
   const y=6.12+j*.41
   box(steel,a,y,b,.7,.074,.089)
   if(!i)continue
   const [u,v]=poles[i-1],dx=j%2?.28:-.28
   const pt=f=>[u+(a-u)*f+dx,y-1.81*f*(1-f),v+(b-v)*f]
   for(let k=0;k<6;k++)rod(iron,pt(k/6),pt((k+1)/6),.015)
  }
 }
}
