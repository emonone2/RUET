import {civilLink} from './layout.js'
// Models from part1–3. Local north is -Z. The shared detail mesh is culled
// independently of the silhouette, so a railing costs little at long range.
const ivory=0xf2f1e8,blue=0xc8d9dc,steel=0x384953,brick=0xae4931,rust=0xb44832
const pane=0x284550,bronze=0x614637,cream=0xf3ecda,west=-Math.PI/2
export function surveyBuildings(kit,strip){
 const {add,box,rod,block,label,cyl,round,finish,shadeSpots}=kit
 const wall=(color,...args)=>add(finish.render,color,...args)
 const glass=(...args)=>add(finish.windowBox,0xffffff,...args)
 function screen(x,y,z,w,h,side=false,ink=bronze){
  const slat=(a,b,width,height)=>{
   if(side)strip(ink,x,y+b,z+a,.055,height,width)
   else strip(ink,x+a,y+b,z,width,height,.055)
  }
  const nx=Math.ceil(w/.38),ny=Math.ceil(h/.26)
  for(let i=0;i<=nx;i++)slat(w*(i/nx-.5),0,.035,h)
  for(let j=0;j<=ny;j++)slat(0,h*(j/ny-.5),w,.043)
 }
 function rail(x,y,z,length,alongZ=false){
  for(let j=0;j<4;j++){
   const h=y+.18+j*.255
   if(alongZ)strip(bronze,x,h,z,.052,.045,length)
   else strip(bronze,x,h,z,length,.045,.052)
  }
  for(let i=-1;i<=1;i++)strip(steel,x+(alongZ?0:i*length/2),y+.49,z+(alongZ?i*length/2:0),.042,.98,.042)
 }
 // Part 2, 00:12–00:33 and 00:45. A two-level colonnade turns into
 // the taller block across the court. The east return stair is in architecture.js.
 function civil(x,z,w,d,n){
  const rear=z-d/2,front=z+d/2,span=w/7
  wall(cream,x,n*1.69,rear+3.32,w,n*3.38,6.64)
  block(x,rear+3.32,w,6.64,n*3.38)
  const port=rear+6.7
  for(let f=0;f<n;f++){
   const base=f*3.38
   for(let i=-3;i<=3;i++){
    const a=x+i*span
    for(const s of [1,-1]){
     const zz=s===1?port:rear-.035
     glass(a,base+1.59,zz,2.39,2.08,.12)
     strip(bronze,a,base+1.6,zz+.079*s,.067,2.11,.04)
     strip(ivory,a,base+2.14,zz+.079*s,2.42,.062,.05)
     strip(ivory,a,base+.48,zz+.15*s,2.65,.1,.43)
    }
    box(brick,a,base+2.93,port+.07,span,.74,.22)
    if(f>0)rail(a,base,port+1.42,span)
    else box(steel,a,1.4,port+.13,1.52,2.8,.22)
   }
   for(let i=0;i<=7;i++)wall(ivory,x+(i-3.5)*span,base+1.7,port+1.1,.31,3.4,1.02)
   wall(ivory,x,base+3.26,port+.87,w+.2,.3,1.98)
   for(const s of [-1,1]){
    const end=x+s*(w/2+.05)
    for(let j=0;j<2;j++){
     glass(end,base+1.7,rear+1.76+3*j,.16,1.85,2.23)
     screen(end+s*.12,base+1.7,rear+1.76+3*j,2.21,1.84,true)
    }
   }
  }
  block(x,port+1.1,w,1.71,n*3.38-3,3)
  for(let i=0;i<=7;i++)block(x+(i-3.5)*span,port+1.1,.31,1.02,3.4)
  wall(ivory,x,n*3.38+.14,rear+4.2,w+.5,.34,8.66)
  // Deep brick fins and a shaded walkway behind the row of round columns.
  const left=x-w/2,mid=front-5.27
  wall(blue,left+2.53,3.36,mid,5.06,6.72,10.54)
  block(left+2.53,mid,5.06,10.54,6.72)
  for(let f=0;f<2;f++){
   const y=f*3.36
   for(let j=0;j<4;j++){
    const a=front-1.36-j*2.62
    glass(left+5.08,y+1.59,a,.16,2.25,2.03)
    strip(steel,left+5.19,y+1.59,a,.085,2.29,.071)
    if(f)rail(left+7.85,y,a,2.62,true)
   }
   wall(cream,left+4.02,y+3.25,mid,8.37,.29,11.02)
   block(left+6.51,mid,3.09,10.54,.31,y+3.09)
   for(let j=0;j<10;j++)box(brick,left-.17,y+1.73,front-.67-j,1.03,2.75,.38,0,.27)
  }
  for(let j=0;j<5;j++){
   const a=front-.16-2.55*j
   add(round,ivory,left+7.49,3.26,a,.23,6.54,.23)
   block(left+7.49,a,.46,.46,6.58)
  }
  extendCivil()
  box(0xafa39a,x+3,.004,front-8.6,15,.074,3.4)
  shadeSpots.push([x,port,w*1.47,18],[left+5,mid,15,22])
 }
 // Continue the west gallery to Architecture. The transverse road and
 // the parked bus both fit under the column-supported first floor.
 function extendCivil(){
  const {west:back,east:front,north,south}=civilLink
  const w=front-back,d=south-north,x=(back+front)/2,z=(north+south)/2
  const slab=3.64
  wall(cream,x,slab,z,w+.22,.3,d)
  block(x,z,w,d,.3,slab-.15)
  wall(blue,back+2.53,5.18,z,5.06,2.86,d)
  block(back+2.53,z,5.06,d,2.86,3.75)
  wall(cream,x,6.61,z,w+.37,.29,d)
  block(x,z,w+.37,d,.29,6.465)
  wall(blue,x,1.73,south-2.21,w,3.46,4.42)
  block(x,south-2.21,w,4.42,3.46)
  for(const a of [back+.34,front-.49]){
   for(const b of [north+.52,-95.97,-90.14]){
    add(round,ivory,a,1.75,b,.24,3.5,.24)
    block(a,b,.48,.48,3.5)
   }
  }
  for(let i=0;i<6;i++){
   const q=north+(i+.5)*d/6
   for(const a of [back-.04,back+5.11]){
    glass(a,5.12,q,.14,1.98,2.02)
    strip(steel,a+(a<back?-.1:.1),5.12,q,.078,2,.065)
   }
   rail(front-.12,3.78,q,d/6,true)
   add(round,ivory,front-.49,5.12,north+(i+1)*d/6,.22,2.93,.22)
   for(const j of [-1,1])box(brick,back-.17,5.12,q+j*.58,1.03,2.52,.38,0,.27)
  }
  for(const a of [front+.04,back-.04]){
   glass(a,1.76,south-2.2,.15,2.03,3.12)
   screen(a+(a<back?-.16:.16),1.76,south-2.2,3.09,2.02,true)
  }
  // The old south end is now an internal junction. Move its plaque to the courtyard.
  wall(blue,front,4.89,-98, .27,2.04,7.94)
  wall(rust,front+.18,3.8,-98,.61,.19,8.08)
  for(const [j,txt] of ['একাডেমিক ভবন - ৪','Academic Building - 4','পুরকৌশল বিভাগ','Department of Civil Engineering'].entries())
   label(front+.15,5.51-j*.425,-98,7.26,.436,txt,'#422c20',Math.PI/2)
  shadeSpots.push([x,z,13,22])
 }
 // Part 2, 00:33–00:41. The main galleries now run north-south on
 // the west of the court. Its open double gate faces the pond (+X).
 function civilCourt(x,z,w,d,n){
  const rear=x-w/2,gate=x+w/2,face=rear+8
  wall(blue,rear+3.38,n*1.66,z,6.76,n*3.32,d)
  block(rear+3.38,z,6.76,d,n*3.32)
  for(let f=0;f<n;f++){
   const y=f*3.32
   for(let j=-3;j<=3;j++){
    const u=z+j*3
    glass(face-1.21,y+1.51,u,.12,2.39,2.57)
    screen(face-1.12,y+1.51,u,2.54,2.34,true)
    if(f)rail(face-.08,y,u,3,true)
    else box(steel,face-1.02,1.39,u,.14,2.76,1.78)
    for(let i=-2;i<=2;i++)wall(blue,face,y+2.85-.033*i*i,u+.6*i,.29,.91,.63,.11*i)
   }
   wall(blue,face-.58,y+3.26,z,1.65,.38,d)
   for(const s of [-1,1])for(let j=0;j<2;j++){
    glass(rear+1.52+j*3.85,y+1.64,z+s*d/2,2.04,1.78,.18)
   }
  }
  block(face-.58,z,1.65,d,n*3.32-2.45,2.45)
  for(let i=0;i<=7;i++){
   const u=z+(i-3.5)*3
   wall(rust,face+.1,n*1.66,u,.48,3.32*n,.29)
   block(face,u,.46,.3,n*3.32)
  }
  wall(ivory,rear+4.25,n*3.32+.12,z,8.9,.34,d+.59)
  box(blue,face+.22,6.24,z,.32,1.06,3.77)
  label(face+.4,6.24,z,3.38,.56,'পুরকৌশল ভবন','#243a43',Math.PI/2)
  for(const s of [-1,1]){
   const a=z+s*(d/2-2.05),mid=(gate+face)/2
   wall(blue,mid,3.42,a,gate-face,6.84,4.1)
   block(mid,a,gate-face,4.1,6.84)
   wall(rust,mid,3.22,a,gate-face+.58,.47,4.86)
   for(let f=0;f<2;f++){
    const y=1.6+3.28*f
    for(let i=0;i<5;i++){
     const v=gate-1.8-i*3.35
     glass(v,y,a-2.05*s,2.84,1.87,.1)
     screen(v,y,a-2.17*s,2.83,1.87)
    }
    glass(gate+.04,y,a,.11,1.87,2.76)
    screen(gate+.14,y,a,2.75,1.86,true)
    wall(ivory,gate+.27,y+1.04,a,.65,.13,3.1)
   }
   const p=z+s*2.33
   wall(0x9a493c,gate,1.36,p,.65,2.72,.65)
   box(cream,gate+.328,1.32,p,.055,2.14,.38)
   block(gate,p,.65,.65,2.72)
   add(round,0xe6bd80,gate,2.97,p,.255,.5,.255)
   for(let i=-5;i<=5;i++){
    strip(cream,gate-1.11+i*.18,1.08,p,.048,2.11,.049)
    strip(cream,gate+i*.052,2.71,p,.018,.83,.021)
   }
   for(const y of [.12,1.33,1.98])box(cream,gate-1.1,y,p,2.14,.067,.062)
   block(gate-1.08,p,2.15,.1,2.13)
   // End the fence at the inside edge of each wing.
   const end=d/2-4.1,span=end-2.65,centre=z+s*(end-span/2)
   wall(blue,gate,.41,centre,.3,.82,span)
   block(gate,centre,.3,span,1.94)
   for(let j=0;j<17;j++)strip(cream,gate,1.33,z+s*(2.75+j*.25),.047,1.38,.044)
   for(const y of [.84,1.85])strip(cream,gate,y,centre,.078,.062,span)
  }
  shadeSpots.push([face,z,18,d*1.43])
 }
 // Part 1, 00:45–00:53. Recessed entrance, brick spandrels and the
 // staggered screened balconies on the long side of the guest house.
 function guest(x,z,w,d,n){
  const front=z+d/2,y=n*3.32
  box(brick,x,y/2,z-.96,w-1.83,y,d-1.92)
  block(x,z-.96,w-1.83,d-1.92,y)
  for(let f=0;f<n;f++){
   const h=f*3.32
   for(let j=-2;j<=2;j++){
    const a=x+j*3.45
    glass(a,h+1.67,z-d/2,2.11,1.95,.17)
    if(f>0||j)glass(a,h+1.65,front-1.88,2.57,2.29,.21)
    else box(steel,a,1.42,front-1.84,3,2.84,.24)
    if(j!==1||f!==1)screen(a,h+1.67,front-1.65,2.57,2.31)
   }
   for(let s of [-1,1]){
    const a=x+s*(w/2-.84)
    for(let k=0;k<4;k++){
     const v=z-5+k*3.04
     glass(a,h+1.62,v,.16,2.17,2.31)
     if(!f)continue
     wall(ivory,a+.47*s,h+.01,v,1.41,.18,2.91)
     wall(ivory,a+.44*s,h+1.68,v-1.4,1.36,3.33,.19)
     screen(a+1.02*s,h+1.62,v,2.69,2.89,true)
     if((f+k)%2){
      box(0xd3d0c0,a+1.13*s,h+.51,v,.43,.7,.91)
      add(cyl,steel,a+1.37*s,h+.51,v-.1,.24,.046,.24,0,0,Math.PI/2)
     }
    }
   }
   wall(ivory,x,h+3.29,front-1.25,w,.29,1.76)
  }
  for(let i=-3;i<=3;i++){
   const a=x+i*3.06
   wall(ivory,a,y*.5,front-1.14,.36,y,1.76)
   block(a,front-1.14,.36,1.76,y)
  }
  for(let j=0;j<10;j++)box(brick,x+(j-4.5)*1.96,y-1.58,front-.57,.33,2.94,2.11,0,-.18)
  wall(ivory,x,y+.08,z,w+.46,.25,d+.57)
  wall(ivory,x,y-3.23,front-.36,w,.32,2.26)
  wall(ivory,x,5.13,front-.58,w-.4,3.52,.66)
  box(brick,x,5.13,front-.18,w-.97,3.08,.3)
  for(const [j,t] of ['RUET','GUEST HOUSE','গেস্ট হাউস'].entries())label(x+5.81,5.92-j*.58,front-.015,5,.55,t,'white')
  for(let j of [-2,-1,0]){
   glass(x+j*3.38,5.13,front+.02,2.47,2.18,.074)
   screen(x+j*3.38,5.13,front+.09,2.45,2.19)
  }
  for(let s of [-1,1]){
   wall(ivory,x+s*2.36,1.67,front-.21,.4,3.34,1.08)
   block(x+s*2.36,front-.21,.4,1.08,3.34)
  }
  block(x,front-.83,w,2.66,y-3.16,3.16)
  shadeSpots.push([x,z,w*1.65,d*1.8])
 }
 function eastTower(x,z,w,d,n){
  const h=n*3.04,face=z+d/2
  wall(ivory,x,h/2,z-.55,w,h,d-1.1)
  block(x,z-.55,w,d-1.1,h)
  for(let f=0;f<n;f++){
   const y=f*3.04+1.49
   for(const s of [-1,1]){
    const a=x+3.35*s,zz=face+(s<0?0:-.97)
    wall(0xf6f9f7,a,y,zz-.65,3.94,3.04,1.49)
    for(let i of [-1,1]){
     const u=a+i*.9
     if((f<4||f>=7)&&s*i<0)box(brick,u,y,zz+.16,1.62,2.95,.13)
     for(const v of [zz+.25,z-d/2-.044]){
      glass(u,y,v,1.18,1.44,.136)
      strip(ivory,u,y,v+(v>z?.081:-.081),.062,1.47,.056)
     }
    }
    for(let j=0;j<5;j++){
     const a=x+w/2*s,v=z-5.25+j*2.46
     if(j===1||j===4&&f>6)box(brick,a,y,v,.27,2.93,2.15)
     glass(a+.16*s,y,v,.157,1.47,1.56)
     strip(ivory,a+.26*s,y,v,.065,1.49,.064)
    }
   }
   glass(x,y,face-1.09,2.83,2.97,.154)
   for(let j=-3;j<=3;j++)strip(0xd4d9d4,x+j*.443,y,face-.91,.049,3.08,.072)
   box(ivory,x,y+1.45,face-.86,2.85,.15,.44)
  }
  for(let s of [-1,1])block(x+s*3.38,face-.65+(s<0?0:-.97),3.94,1.49,h)
  wall(ivory,x,h+.81,z+4.68,2.57,1.88,2.14)
  wall(ivory,x,h+.13,z,w+.25,.36,d+.3)
  wall(steel,x,1.41,face-.84,2.24,2.75,.18)
  // Narrow open white stair frame beside the brick block.
  for(let i=0;i<=3;i++){
   const u=x+5.4
   wall(ivory,u,i*3.06+.04,face+.43,2.93,.18,2.44)
   if(i)rail(u,i*3.06,face+1.59,2.83)
  }
  for(const s of [-1,1]){
   wall(ivory,x+5.4+1.39*s,5.44,face+1.62,.31,10.88,.35)
   block(x+5.4+1.39*s,face+1.62,.31,.35,10.88)
  }
  wall(ivory,x+5.4,10.83,face+1.62,3.11,.32,.35)
  block(x+5.4,face+.43,2.93,2.44,6.4,2.94)
  shadeSpots.push([x,z,w*1.9,d*1.9])
 }
 // Part 3, 01:12. The sign is on the narrow end. The doors open along
 // the adjoining path, beneath a continuous pink fascia with slotted vents.
 function heat(x,z,w,d){
  const end=x-w/2,face=z+d/2
  wall(blue,x,3.68,z-.83,w,7.36,d-1.66)
  block(x,z-.83,w,d-1.66,7.36)
  wall(ivory,x,5.37,face-.85,w,3.99,1.76)
  block(x,face-.85,w,1.76,4,3.36)
  const edge=0xe8b5aa
  for(let y of [3.42,7.32])wall(y>4?ivory:edge,x,y,z,w+.27,y>4?.21:.57,d+.23)
  for(let i=0;i<11;i++){
   const a=end+(i+.5)*w/11
   glass(a,1.47,face-1.64,1.94,2.64,.16)
   if(i%3===1)box(steel,a,1.42,face-1.5,1.24,2.82,.18)
   strip(steel,a,1.56,face-1.51,.064,2.74,.05)
   box(steel,a,3.84,face+.06,2.11,.14,.076)
   glass(a,6.32,face+.045,2.1,1.58,.12)
   screen(a,6.32,face+.13,2.1,1.56)
   const b=a-w/22
   wall(0xa9a59a,b,1.57,face-.21,.19,3.2,.32)
   block(b,face-.21,.19,.32,3.2)
   glass(a,2.09,z-d/2,1.93,1.57,.15)
  }
  for(let s of [-1,1]){
   const a=x+s*w/2
   wall(ivory,a,3.71,z+.65,.24,7.42,5.98)
   wall(edge,a+s*.1,3.46,z,.19,.54,d+.17)
   for(const y of [1.75,6.3]){
    box(0x5c4941,a+s*.16,y,z+1.48,.11,1.93,3.61)
    screen(a+s*.25,y,z+1.48,3.62,1.97,true,ivory)
   }
   for(const j of [-1,1])box(steel,a+.18*s,3.86,z+1.46+j,.1,.14,1.81)
  }
  for(const [j,name] of ['HEAT ENGINE LAB','হিট ইঞ্জিন ল্যাব'].entries()){
   box(0x29343e,end-.26,4.94-.477*j,z+1.48,.093,.421,2.76)
   label(end-.316,4.94-.477*j,z+1.48,2.62,.412,name,'#ffffff',west)
  }
  box(0xb0a397,x,.012,face+1.1,w,.063,3.72)
  shadeSpots.push([x,z,w*1.37,d*1.99])
 }
 // The brick service building has a blue ridged roof and two different
 // full-height door reveals. No department name is visible in these shots.
 function service(x,z,w,d){
  const face=z+d/2,h=7.15,roof=0x2063b1
  box(brick,x,h/2,z,w,h,d)
  block(x,z,w,d,h)
  for(let s of [-1,1]){
   for(let j=-3;j<=3;j++){
    if(s===1&&Math.abs(j)>1){
     glass(x+j*2.41,5.58,face+.1,.98,2.73,.23)
     continue
    }
    glass(x+j*2.41,h/2,z+s*d/2,1.03,6.91,.24)
    screen(x+j*2.41,h/2,z+s*(d/2+.18),1.03,6.91,false,steel)
   }
   for(let j=-1;j<=1;j++)glass(x+s*w/2,3.54,z+j*3.29,.23,6.94,1.38)
   for(let i=-2;i<=2;i++)wall(cream,x+i*w/4,h/2,z+s*(d/2+.23),.29,h,.47)
   for(let k=0;k<3;k++)wall(ivory,x,k*h/2+.08,z,w+.69,.37,d+.58)
   const a=x+s*5.09
   for(let i of [-1,1]){
    wall(ivory,a+i*2.94,2.05,face+.94,.41,4.1,2.1)
    block(a+i*2.94,face+.94,.41,2.1,4.1)
   }
   wall(ivory,a,4.09,face+.97,6.29,.39,2.21)
   block(a,face+1,6.29,2.21,.39,3.89)
   box(s===1?0xa08866:0x253b47,a,1.95,face+.51,5.59,3.95,.21)
   if(s===1)for(let j=0;j<30;j++)strip(bronze,a,.13+j*.129,face+.64,5.48,.028,.04)
   else screen(a,1.99,face+.69,5.43,3.85,false,steel)
   const angle=s*.315
   box(roof,x,h+1.03,z+s*2.93,w+.39,.19,6.22,angle)
   for(let j=0;j<70;j++)strip(0x4188d7,x-9.08+j*.263,h+1.14,z+s*2.93,.045,.064,6.17,angle)
   for(let j=0;j<14;j++)box(roof,x+s*w/2,h+.14+j*.128,z,.16,.15,11.51-.8*j)
  }
  // The raised blue fascia and broad white edge read from Lab Road,
  // even under the shallow viewing angle at the T-junction.
  box(roof,x,7.83,face-.53,w+.44,1.16,1.31)
  box(0x3685cc,x,8.48,face-.53,w+.53,.176,1.5)
  for(let j=0;j<74;j++)strip(0x367ac1,x-9.1+j*.25,7.85,face+.16,.052,1.02,.048)
  wall(ivory,x,7.18,face+.14,w+.91,.47,1.49)
  shadeSpots.push([x,z,w*1.7,d*1.83])
 }
 function zia(x,z,w,d,n){
  const face=z+d/2
  wall(0xf6f3e1,x,1.67*n,z,w,3.34*n,d)
  block(x,z,w,d,n*3.34)
  for(let f=0;f<n;f++)for(let s of [-1,1]){
   const y=1.81+f*3.34,v=z+s*d/2
   for(let j=-6;j<=6;j++){
    const a=x+j*3.46
    glass(a,y,v,2.57,1.54,.18)
    for(let k=-3;k<=3;k++)strip(0x998c76,a+k*.361,y,v+.14*s,.047,1.55,.041)
    strip(bronze,a,y+.41,v+.14*s,2.59,.047,.04)
    wall(cream,a,y+.87,v+.24*s,2.86,.112,.58)
    add(cyl,cream,a,y+.88,v+.47*s,1.435,.11,.23)
   }
   for(let j=-2;j<=2;j++)glass(x+s*w/2,y,z+j*3.59,.18,1.55,2.52)
  }
  for(let s of [-1,1]){
   wall(ivory,x+12.1*s,1.65*n,face+.26,1.57,3.36*n,.56)
   for(let f=0;f<n;f++)glass(x+12.1*s,1.62+3.34*f,face+.54,.76,2.8,.09)
  }
  for(let i=-2;i<=2;i++)box(steel,x+i*2.6,1.46,face+.31,2.23,2.96,.37)
  for(let i of [-3,-2,2,3]){
   wall(cream,x+2.35*i,1.72,face+3.59,.55,3.44,.57)
   block(x+2.35*i,face+3.59,.55,.57,3.44)
  }
  for(let i=0;i<3;i++)wall(ivory,x,3.44+i*.35,face+2.11,16+.31*i,.356,4.41+.27*i)
  block(x,face+2.11,16.63,4.94,1.1,3.23)
  label(x,3.8,face+4.643,12.4,.76,'শহীদ প্রেসিডেন্ট জিয়াউর রহমান হল','#292a27')
  wall(cream,x,n*3.34+.18,z,w+.91,.42,d+.92)
  box(0xada49b,x,.01,face+5.17,20,.084,10.33)
  shadeSpots.push([x,z,w*1.38,d*1.51],[x,face+2,24,13])
 }
 return {civil,civilCourt,guest,eastTower,heat,service,zia}
}
