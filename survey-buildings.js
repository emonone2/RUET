import {civilEast,condenser,westStreet} from './civil-street.js'
// Models from part1–3. Local north is -Z. The shared detail mesh is culled
// independently of the silhouette, so a railing costs little at long range.
const ivory=0xf2f1e8,blue=0xc8d9dc,steel=0x384953,brick=0xae4931,rust=0xb44832
const pane=0x284550,bronze=0x614637,cream=0xf3ecda,west=-Math.PI/2
export function surveyBuildings(kit,strip){
 const {add,box,rod,block,label,cyl,round,finish,shadeSpots}=kit
 const wall=(color,...args)=>add(finish.render,color,...args)
 const glass=(...args)=>add(finish.windowBox,0xffffff,...args)
 function screen(x,y,z,w,h,side=false,ink=bronze,pitch=.38){
  const slat=(a,b,width,height)=>{
   if(side)strip(ink,x,y+b,z+a,.055,height,width)
   else strip(ink,x+a,y+b,z,width,height,.055)
  }
  const nx=Math.ceil(w/pitch),ny=Math.ceil(h/Math.min(.26,pitch))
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
 // V04.03–05. A two-storey screened base with three galleries above.
 // The street return is almost blind, in contrast to the garden side.
 function civil(x,z,w,d,n){
  const rear=z-d/2,front=rear+8.57,left=x-w/2,right=x+w/2,span=w/6
  const depth=6.27,level=3.58,h=n*level
  wall(ivory,x,h/2,rear+depth/2,w,h,depth)
  block(x,rear+depth/2,w,depth,h)
  for(let f=0;f<n;f++){
   const base=f*level,y=base+level/2
   wall(ivory,x,base+level,front-1.16,w+.41,.27,2.91)
   block(x,front-1.16,w,2.91,.27,base+level-.135)
   for(let i=0;i<6;i++){
    const a=left+(i+.5)*span
    glass(a,y,rear-.04,2.95,2.17,.14)
    strip(bronze,a,y,rear-.13,.058,2.2,.061)
    const p=rear+depth+.09
    glass(a,y,p,span-.28,level-.37,.14)
    for(const s of [-1,0,1])strip(steel,a+s*.87,y,p+.114,.07,3.21,.06)
    strip(steel,a,y+.88,p+.11,span-.29,.067,.073)
    if(f===1&&i>=2){
     for(let j=-2;j<=2;j++)box(brick,a+j*.651,y,front-.45,.244,level-.23,1.13,0,.17)
     block(a,front-.45,span,1.12,level-.24,base+.12)
    }else if(f>=2){
     for(const s of [-1,1]){
      box(brick,a+s*1.22,base+.56,front-.55,1.05,.8,.28)
      box(brick,a+s*.7,y,front-.51,.13,level-.14,.39)
     }
     rail(a,base+.15,front-.31,1.41)
     wall(ivory,a,base+2.74,front-.31,span,.145,.69)
     block(a,front-.5,span,.49,1,base+.13)
    }else if(f)rail(a,base+.15,front-.14,span-.22)
    else{
     box(bronze,a,1.48,p+.12,1.76,2.92,.13)
     for(const s of [-1,1])glass(a+s*.411,1.58,p+.22,.743,2.39,.12)
    }
   }
   for(let j=0;j<=6;j++){
    const a=left+j*span
    wall(ivory,a,y,front-.17,.29,level,.41)
    if(!f)block(a,front-.17,.29,.41,h)
   }
   glass(left-.04,y,rear+2.84,.12,2.36,3.37)
   screen(left-.13,y,rear+2.84,3.36,2.36,true)
   box(brick,right+.017,y,rear+depth/2,.16,level-.27,depth-.31)
   box(0x36302f,right-.05,y,front-1.33,.14,level-.2,2.11)
   wall(ivory,right-.08,y,rear+.1,.42,level,.26)
   wall(ivory,right-.08,y,rear+depth,.42,level,.26)
   wall(ivory,right+.41,base+.16,rear+depth/2,1.17,.26,depth+.2)
   strip(0x804132,right+.99,base+.34,rear+depth/2,.16,.14,depth)
   if(f){
    condenser(kit,strip,right+.48,base+.75,rear+1.41,1)
    if(f%2===0)condenser(kit,strip,right+.48,base+.75,rear+4.77,1)
   }
  }
  wall(ivory,x,h+.15,rear+4.24,w+.45,.38,8.94)
  box(brick,x,h+.59,front-.19,w,.58,.32)
  // The striped construction cloth is attached to the parapet.
  for(let i=0;i<13;i++){
   const a=right-6.76+i*.144
   strip([0xa28374,0xd2ccc1,0x8c9797,0xd6b6a4][i%4],a,h-4.13+.05*Math.sin(i),front+.31+.052*Math.sin(i*2),.149,8.55,.048,.041)
  }
  box(0xb0a397,x,.02,front-.66,w,.071,3.82)
  shadeSpots.push([x,front,w*1.47,16])
 }
 // Part 2, 00:33–00:41. The main galleries now run north-south on
 // the west of the court. Its open double gate faces the pond (+X).
 function civilCourt(x,z,w,d,n){
  const rear=x-w/2,gate=x+w/2,face=rear+8
  // Civil East provides the mass and collision behind this gallery.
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
     const v=gate-1.54-i*2.81
     glass(v,y,a-2.05*s,2.44,1.87,.1)
     screen(v,y,a-2.17*s,2.44,1.87)
    }
    // The road side is blind below the red band. The two outer
    // corridors look into the south alley and the grove to the north.
    if(f)for(const offset of [-1,1])glass(gate+.04,5.91,a+offset,.1,1.27,1.26)
    const outside=a+s*2.05
    for(let j=0;j<5;j++){
     const u=gate-(j+.5)*(gate-face)/5,span=(gate-face)/5
     glass(u,y+.14,outside+s*.04,2.15,1.95,.1)
     screen(u,y+.18,outside+s*1.73,span-.21,f?2.06:3.07,false,0xa8997e,.157)
     wall(ivory,u+span/2-.12,3.55,outside+s*1.64,.23,7.1,.31)
     for(const h of [3.64,6.97])box(steel,u,h,outside+s*1.77,span-.31,.135,.11)
    }
    if(!f){
     for(const [h,height] of [[3.98,1.51],[7.12,.85]]){
      wall(ivory,mid,h,outside+s*1.61,gate-face,height,.29)
      wall(ivory,gate-.09,h,outside+s*.83,.2,height,1.72)
     }
     wall(rust,mid,3.19,outside+s*.94,gate-face+.48,.4,2.42)
     wall(ivory,mid,7.47,outside+s*.88,gate-face+.14,.26,1.98)
     wall(blue,mid,.21,outside+s*1.61,gate-face,.42,.28)
     box(cream,mid,.044,outside+s*.93,gate-face,.12,1.89)
     block(mid,outside+s*1.62,gate-face,.24,7.6)
     block(mid,outside+s*.88,gate-face,1.88,4.6,3)
    }
   }
   const p=z+s*2.33
   wall(0x9a493c,gate,1.36,p,.65,2.72,.65)
   box(cream,gate+.328,1.32,p,.055,2.14,.38)
   block(gate,p,.65,.65,2.72)
   for(const h of [.15,2.6,2.74])box(cream,gate,h,p,.81,.1,.81)
   add(round,0x877253,gate,2.85,p,.26,.13,.26)
   add(cyl,0xf7d288,gate,3.08,p,.19,.42,.19)
   for(let k=0;k<6;k++){
    const ang=k*Math.PI/3
    box(bronze,gate+.2*Math.cos(ang),3.08,p+.2*Math.sin(ang),.034,.46,.034)
   }
   add(round,bronze,gate,3.31,p,.25,.1,.25)
   for(let i=-5;i<=5;i++){
    strip(cream,gate-1.11+i*.18,1.08,p,.048,2.11,.049)
   }
   for(const y of [.12,1.33,1.98])box(cream,gate-1.1,y,p,2.14,.067,.062)
   block(gate-1.08,p,2.15,.1,2.13)
   for(let j=0;j<4;j++){
    const u=gate-2.09+j*.5
    for(const dir of [-1,1])rod(cream,[u,1.34+.31*dir,p],[u+.5,1.34-.31*dir,p],.02)
   }
   for(const side of [-1,1]){
    for(const h of [.49,1.62])rod(cream,[gate-2.11,h+side*.31,p],[gate-.21,h-side*.31,p],.029)
    rod(cream,[gate+side*.29,2.72,p],[gate,3.36,p],.023)
   }
   // End the fence at the inside edge of each wing.
   const end=d/2-4.1,span=end-2.65,centre=z+s*(end-span/2)
   wall(blue,gate,.41,centre,.3,.82,span)
   block(gate,centre,.3,span,1.94)
   for(let j=0;j<17;j++)strip(cream,gate,1.33,z+s*(2.75+j*.25),.047,1.38,.044)
   for(const y of [.84,1.85])strip(cream,gate,y,centre,.078,.062,span)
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
 // Five floors, paired openings under shallow elliptical hoods and twin
 // stair lights above the projecting entrance in the two hall photographs.
 function zia(x,z,w,d,n){
  const face=z+d/2,lift=3.32,h=n*lift,plaster=0xf3e4c2,ledge=0x8caaa3,iron=0x4a4646
  wall(plaster,x,h/2,z,w,h,d)
  block(x,z,w,d,h)
  box(iron,x,.24,z,w+.09,.48,d+.09)
  const bay=(w-5.6)/10
  for(let f=0;f<n;f++){
   const y=1.79+f*lift
   for(const s of [-1,1]){
    const v=z+s*d/2
    for(const dir of [-1,1])for(let j=0;j<5;j++){
     if(f===0&&s===1&&j===0)continue
     const a=x+dir*(2.8+(j+.5)*bay)
     for(const side of [-1,1]){
      const u=a+side*1.08
      box(iron,u,y,v,1.78,1.68,.16)
      glass(u,y,v+s*.084,1.66,1.56,.066)
      for(let k=-2;k<=2;k++)strip(bronze,u+k*.288,y,v+s*.148,.048,1.57,.04)
      strip(iron,u,y+.33,v+.148*s,1.67,.042,.042)
     }
     wall(ledge,a,y+.95,v+.3*s,bay-.36,.14,.6)
     add(round,ledge,a,y+.95,v+.58*s,(bay-.36)/2,.146,.36)
    }
    for(let j=-2;j<=2;j++){
     glass(x+s*w/2,y,z+j*3.07,.14,1.65,2.13)
     strip(iron,x+s*(w/2+.12),y,z+j*3.07,.055,1.65,.069)
     wall(ledge,x+s*(w/2+.23),y+.92,z+j*3.07,.65,.13,2.41)
    }
    if(f){
     const a=x+1.05*s
     glass(a,y-.13,face+.04,1.03,2.59,.14)
     for(let k=-2;k<=2;k++)strip(iron,a+k*.184,y-.13,face+.14,.035,2.59,.05)
     strip(iron,a,y-.26,face+.14,1.03,.064,.068)
    }
    glass(x+1.05*s,y,z-d/2-.05,1.04,2.6,.11)
   }
  }
  for(const s of [-1,1]){
   wall(0xe2c99e,x+s*1.77,h/2,face+.072,.18,h,.28)
   for(const a of [-1,1])rod(0x867968,[x+s*(w/2-.21),0,z+a*(d/2+.19)],[x+s*(w/2-.21),h,z+a*(d/2+.19)],.07)
  }
  for(const [dy,col,over] of [[0,plaster,.37],[.26,0x837e71,.41],[.45,plaster,.34],[.62,iron,.4]])
   wall(col,x,h+dy,z,w+over*2,.24,d+over*2)
  for(let i=-2;i<=2;i++){
   const a=x+i*2.42
   box(iron,a,1.49,face+.11,2.4,3.01,.24)
   glass(a,1.56,face+.26,2.19,2.72,.12)
   screen(a,1.55,face+.38,2.19,2.69,false,iron)
  }
  for(let i of [-3,-2,2,3]){
   const a=x+i*2.67
   add(round,ivory,a,1.74,face+4,.37,3.48,.37)
   block(a,face+4,.72,.72,3.48)
  }
  wall(cream,x,3.51,face+2.45,19.36,.31,5.09)
  wall(plaster,x,3.98,face+2.45,19.5,.72,5.22)
  for(const y of [3.62,4.38])wall(0x64abbb,x,y,face+2.45,19.66,.19,5.32)
  label(x,4,face+5.075,13.25,.84,'শহীদ প্রেসিডেন্ট জিয়াউর রহমান হল','#282420')
  block(x,face+2.45,19.66,5.32,1.08,3.36)
  box(0xb4a79a,x,.017,face+2.97,19.93,.099,5.98)
  for(const s of [-1,1]){
   const a=x+3.56*s
   box(cream,a,.84,face+5.4,1.61,1.68,.42)
   wall(ledge,a,1.73,face+5.4,1.79,.14,.56)
   box(0x225c59,a,.92,face+5.63,1.45,1.11,.073)
   label(a,.94,face+5.674,1.32,.32,'জিয়া হল','#ffefd2')
   block(a,face+5.4,1.61,.5,1.74)
  }
  shadeSpots.push([x,z,w*1.32,d*1.62],[x,face+2,26,13])
 }
 // South frontage, screened verandas and east lane from the URP photos.
 function urp(x,z,w,d,second=false){
  const mint=0xe7e7da,band=0x73bacc,mesh=0x937d5b,edge=x+w/2,front=z+d/2
  const span=w/6,entry=x+span/2
  wall(mint,x,4,z-1.2,w,8,d-2.4)
  block(x,z-1.2,w,d-2.4,8)
  wall(mint,x,4.34,front-.99,w,1.96,2.57)
  wall(mint,x,7.77,front-.99,w,1.35,2.57)
  wall(mint,x,8.22,z,w+.08,.51,d+.56)
  block(x,front-1,w,2.69,5.04,3.39)
  box(0x9eaba5,x,8.51,z,w+.17,.1,d+.66)
  box(0xafaaa0,x,.015,front-.92,w,.115,3.39)
  for(let j=0;j<=6;j++){
   const a=x-w/2+j*span
   wall(mint,a,3.67,front,.28,7.34,.55)
   box(steel,a,.22,front,.29,.44,.56)
   block(a,front,.29,.56,7.34)
   if(j===6)continue
   const u=a+span/2
   for(const y of [1.8,6.13]){
    if(second&&j===5&&y<3)continue
    glass(u,y,front-2.37,2.1,1.64,.13)
    screen(u,y,front-2.28,2.09,1.64)
   }
   screen(u,6.22,front+.19,span-.24,1.91,false,mesh,.18)
   if(j!==3&&(!second||j!==5)){
    screen(u,1.71,front+.14,span-.24,3.4,false,mesh,.18)
    block(u,front+.14,span-.24,.09,3.38)
   }
   for(const y of [3.99,7.4])box(0x505953,u,y,front+.308,span-.37,.103,.046)
  }
  box(steel,entry,1.52,front-2.28,2.41,3.03,.19)
  for(const a of [-1,1])glass(entry+.55*a,1.53,front-2.152,1.04,2.74,.082)
  wall(band,x,3.53,front+.13,w+.74,.49,.98)
  for(const s of [-1,1]){
   const u=x+s*w/2
   wall(band,u+.14*s,3.53,z,.52,.49,d+1.19)
   for(const y of [4,7.41])for(let j=0;j<5;j++)
    box(0x525e56,u+.06*s,y,front-1.4-2.8*j,.15,.102,2.35)
   for(let j=0;j<3;j++){
    const v=front-4.5-j*3.66
    glass(u+s*.038,6.16,v,.13,1.72,2.78)
    screen(u+s*.134,6.16,v,2.78,1.76,true,bronze)
   }
   screen(u,6.21,front-1.22,2.43,1.88,true,mesh,.18)
   // The last bay in the second gallery opens directly onto the path.
   if(!second||s<0){
    screen(u,1.71,front-1.22,2.43,3.42,true,mesh,.18)
    block(u,front-1.22,.08,2.44,3.49)
   }
   for(let j=0;j<6;j++)glass(x+(j-2.5)*span,4.04+s*1.75,z-d/2,2.12,1.86,.18)
  }
  shadeSpots.push([x,z,w*1.45,d*1.31],[x,front,w+4,7])
  if(second){
   // Looking back from the painted wall at the north end of the lane.
   const back=z-d/2
   wall(band,x,3.53,back-.12,w+.71,.51,.85)
   wall(mint,x,1.69,back-.16,w,3.38,.29)
   box(0x457496,edge-2.1,1.57,back-.33,1.52,3.1,.13)
   for(let i=0;i<3;i++){
    const a=x-6.74+4.38*i
    glass(a,1.82,back-.33,2.12,1.65,.11)
    screen(a,1.82,back-.405,2.14,1.65)
   }
   box(0x326744,edge-1.9,2.17,front-2.32,.47,.31,.1)
   wall(mint,edge+.21,.064,front-1.21,1.12,.17,1.65)
   for(let j=0;j<6;j++){
    const a=x-w/2+span*(j+.5)
    rod(steel,[a,4.41,front+.24],[a,4.36,front+.79],.046)
   }
   rod(0xe4ddd1,[edge+.17,0,front+.26],[edge+.17,3.48,front+.26],.074)
   box(cream,edge-3.7,2.57,back-.47,1.05,.69,.37)
   for(let i=-3;i<=3;i++)box(steel,edge-3.7,2.57+.08*i,back-.67,.84,.022,.04)
   wall(mint,edge-3.18,2.25,front-2.17,.37,4.5,.37)
   return
  }
  // Video 05 part 08, frame 310. The newer white bilingual board.
  const signX=edge-3.33
  box(ivory,signX,4.77,front+.354,6.52,1.74,.09)
  kit.panel(signX,4.77,front+.409,6.46,1.71,(c,W,H)=>{
   c.scale(W/760,H/200)
   c.fillStyle='#f9f8f3';c.fillRect(0,0,760,200)
   c.fillStyle='#184376';c.font='bold 20px UI';c.textAlign='center'
   c.fillText('Rajshahi University of Engineering & Technology',380,39,500)
   c.fillStyle='#a54224';c.font='bold 32px UI'
   c.fillText('DEPARTMENT OF URBAN & REGIONAL PLANNING',380,86,675)
   c.fillStyle='#1b325c';c.font='bold 36px Bangla'
   c.fillText('নগর ও অঞ্চল পরিকল্পনা বিভাগ',380,135,525)
   for(let i=0;i<18;i++){
    const a=i*42,h=(i%4)*9+(i<3||i>14?55:15)
    c.fillStyle=i%2?'#bd7465':'#7889a6';c.fillRect(a,200-h,39,h)
    c.fillStyle='#eff4f8';c.fillRect(a+4,203-h,8,h-4)
   }
  })
  const bin=edge+.19
  add(round,0xc02430,bin,.51,front+.89,.31,1.02,.31)
  add(round,0xe43b46,bin,1.06,front+.89,.33,.14,.33)
  box(0x3d3030,bin,.9,front+1.195,.32,.14,.04)
  block(bin,front+.89,.61,.61,1.15)
 }
 westStreet(kit)
 return {civil,civilEast:(...args)=>civilEast(kit,strip,...args),civilCourt,guest,eastTower,heat,service,zia,urp:(x,z,w,d)=>urp(x,z,w,d),becm:(x,z,w,d)=>urp(x,z,w,d,true)}
}
