import {doorHardware} from './facades.js'
import * as T from 'three'
import {cme} from './layout.js'

const plaster=0xfffef3,mint=0xa6e4d8,shadow=0x887865,steel=0x493e39
const trim=0xddd8cd,rail=0xb9afa1,glass=0x284550
const west=-Math.PI/2

// A repeated grille sits inside the openings. The tilted slats are painted
// into one shared alpha-tested mesh so the rooms are visible behind them.
function windowScreen({texture,special}){
 const g=new T.PlaneGeometry(1,1)
 const map=texture(256,320,(ctx,w,h)=>{
  for(let i=0;i<=14;i++){
   const y=i*h/14
   ctx.fillStyle='#32241e';ctx.fillRect(0,y-2,w,4)
   ctx.fillStyle='#bc9d85';ctx.fillRect(0,y-2,w,1.5)
  }
  for(let i=0;i<=6;i++){
   ctx.fillStyle='#3f332c';ctx.fillRect(i*w/6-2,0,5,h)
   ctx.fillStyle='#aa9080';ctx.fillRect(i*w/6-2,0,1.5,h)
  }
  ctx.strokeStyle='#615347';ctx.lineWidth=9;ctx.strokeRect(1,1,w-2,h-2)
 })
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.24})
 mat.userData.range=75
 special.set(g,mat)
 return g
}

// From the road, the long face is on the west (-X). The ground floor
// is inset behind a walk-through colonnade. Four galleries sit above it.
export function academicBlock(kit,strip,n){
 const {box,add,block,finish,rod,cyl,shadeSpots,label}=kit
 const {front:f,z,depth:d,width:w}=cme
 const rise=3.29,h=rise*n,x=f+w/2,back=f+w,span=d/12
 const grille=windowScreen(kit)
 const wall=(color,...args)=>add(finish.render,color,...args)
 // Ground floor and the central entrance passage.
 const side=(d-4.5)/2
 for(const s of [-1,1]){
  const a=z+s*(side+4.5)*.5
  wall(plaster,x+1.05,rise/2,a,w-2.1,rise,side)
  block(x+1.05,a,w-2.1,side,rise)
  for(let i=0;i<4;i++){
   const u=f+3.3+i*2.58
   box(steel,u,1.34,z+s*2.23,1.62,2.65,.09)
   box(glass,u,1.43,z+s*2.17,1.44,2.24,.05)
   doorHardware(strip,u,.29,z+s*2.116,1.44,2.24,s>0?Math.PI:0)
   strip(rail,u,2.29,z+s*2.13,1.48,.071,.059)
  }
  box(0x585856,x+1,.24,a,w-1.92,.48,side+.13)
  strip(0x363f3b,f+2.1,1.54,z+s*2.23,.2,3.1,.2)
 }
 box(0xb0a397,x,.025,z,w+.19,.089,d+.18)
 for(let i=0;i<4;i++)strip(0xfff6cc,f+1.75+3.1*i,rise-.24,z,.27,.05,1.33)
 // Deep window recesses, continuous horizontal fascia and square green piers.
 wall(shadow,x+.72,(h+rise)/2,z,w-1.44,h-rise,d)
 block(x,z,w,d,h-rise+.81,rise-.31)
 for(let floor=0;floor<n;floor++){
  const y=rise*floor
  for(let i=0;i<12;i++){
   const a=z+(i-5.5)*span
   if(!floor&&(i===5||i===6))continue
   const u=f+(floor?1.44:2.10)
   if(floor)wall(0xaf9984,u-.055,y+1.46,a,.15,2.83,span-.03)
   add(finish.windowBox,0x9c6758,u-.15,y+1.53,a,.068,2.11,span-.34)
   strip(0x613d2d,u-.23,y+1.53,a,.089,2.18,.077)
   strip(0xd6c6aa,u-.22,y+.45,a,.31,.089,span-.27)
   add(grille,0xe8c7aa,u-.28,y+1.53,a,span-.29,2.13,1,0,west)
   // The slim balcony rails stand forward of the brown window screens.
   if(floor){
    for(let j=0;j<4;j++)strip(j===3?trim:rail,f+.055,y+.34+.185*j,a,.049,j===3?.055:.032,span)
    strip(steel,f+.052,y+.55,a,.039,.77,.04)
    strip(0x59504d,f+.07,y+.19,a,.077,.068,span)
   }
   box(glass,back+.045,y+1.52,a,.126,1.81,1.69)
   strip(trim,back+.115,y+1.52,a,.073,1.81,.062)
   strip(trim,back+.15,y+.58,a,.39,.114,1.86)
  }
  for(let i=0;i<=12;i++){
   const a=z+(i-6)*span
   if(!floor&&i===6)continue
   wall(mint,f+.15,y+rise*.5,a,.44,rise,.312)
   if(!floor){
    block(f+.15,a,.44,.312,rise)
    box(0x5c766f,f+.15,.234,a,.51,.47,.39)
   }
  }
  const top=y+rise
  wall(plaster,f+.67,top-.43,z,1.61,1.135,d+.46)
  strip(0xc3b49d,f-.106,top+.136,z,.182,.05,d+.46)
  wall(plaster,back,top-.15,z,.38,.55,d+.51)
  // Return walls carry paired windows, rain hoods and downpipes.
  for(const s of [-1,1]){
   const a=z+s*(d/2+.17)
   wall(plaster,x,y+rise/2,a,w,.21+rise,.25)
   wall(plaster,x,top-.45,a,w+.15,1.16,.41)
   for(let j=0;j<4;j++){
    const u=f+2.36+j*2.58
    box(glass,u,y+1.52,a+.16*s,1.69,1.85,.098)
    strip(trim,u,y+1.52,a+.23*s,.06,1.85,.059)
    add(grille,0xd4cbc2,u,y+1.52,a+.275*s,1.69,1.85,1,0,s>0?0:Math.PI)
    wall(plaster,u,y+2.54,a+.34*s,2.05,.115,.76)
   }
  }
 }
 for(const s of [-1,1]){
  for(const u of [f+.63,back-.49])rod(0xb7b0a2,[u,.2,z+s*(d/2+.51)],[u,h,z+s*(d/2+.51)],.063)
  // AC boxes and condenser guards on the cream cross-beams.
  for(const [floor,bay] of [[2,4.45],[4,3.37],[3,5.52]]){
   const a=z+s*span*bay,y=floor*rise-.51
   box(0xd1cdbd,f-.39,y,a,.53,.58,.88)
   add(cyl,0x515856,f-.665,y,a,.222,.049,.222,0,0,Math.PI/2)
   for(let j=-3;j<=3;j++)strip(rail,f-.7,y+j*.054,a,.035,.022,.41)
   for(let k of [-1,1])strip(steel,f-.4,y-.311,a+.29*k,.6,.043,.046)
  }
 }
 // Projecting turquoise porch beneath the central bays.
 wall(mint,f-.89,rise-.32,z,2.34,.59,7.19)
 wall(0xd0e7df,f-.95,rise+.015,z,2.46,.092,7.35)
 block(f-.89,z,2.34,7.19,.72,rise-.64)
 for(const s of [-1,1]){
  wall(mint,f-1.78,1.39,z+s*3.08,.42,2.86,.45)
  block(f-1.78,z+s*3.08,.42,.45,2.89)
  box(0x677c76,f-1.78,.26,z+s*3.08,.5,.52,.52)
  strip(0xffedcd,f-1.23,2.64,z+s*1.93,.31,.046,.76)
 }
 label(f-.16,6.4,z,5.2,.51,'একাডেমিক ভবন-৩','#453d33',west)
 label(f-.16,5.94,z,5.2,.49,'Academic Building - 3','#403931',west)
 wall(plaster,x,h+.2,z,w+.36,.28,d+.54)
 box(0xb8b4a5,x,h+.36,z,w,.11,d)
 for(const s of [-1,1]){
  wall(plaster,f+w*(1+s)*.5,h+.53,z,.24,.52,d+.39)
  wall(plaster,x,h+.53,z+s*d*.5,w,.52,.23)
 }
 shadeSpots.push([x,z,w*1.58,d*1.5],[f,z,9,30],[f-1,z,7.2,10.4])
}

// The low, pink-trimmed two-storey wing across the parking court in frame 3272.
export function labAnnex(kit,strip,x,z,w,d){
 const {box,block,add,finish,shadeSpots}=kit
 const face=z+d/2
 const grille=windowScreen(kit)
 add(finish.render,0xe8efed,x,3.43,z-.85,w,6.86,d-1.7)
 block(x,z-.85,w,d-1.7,6.86)
 box(0xd7d9d4,x,4.86,face-.8,w,3.81,1.97)
 block(x,face-.8,w,1.97,3.81,2.96)
 box(0xeab4aa,x,3.04,face+.04,w+.42,.42,.57)
 box(0xeab4aa,x,3.04,z,w+.4,.42,d+.15)
 box(0xf2f1e8,x,6.84,z,w+.44,.23,d+.6)
 for(let i=0;i<10;i++){
  const u=x+w*((i+.5)/10-.5)
  box(glass,u,5.46,face+.22,1.61,1.46,.14)
  add(grille,0xf3dbc6,u,5.46,face+.31,1.61,1.46,1)
  box(steel,u,3.47,face+.21,1.56,.125,.08)
  box(glass,u,1.27,face-1.67,1.52,2.12,.13)
  if(i%2===0){
   box(trim,u,1.39,face-.08,.23,2.98,.23)
   block(u,face-.08,.23,.23,2.98)
  }
 }
 for(const s of [-1,1])for(let j=-1;j<=1;j++){
  const a=z+j*1.63
  box(glass,x+s*w/2,5.46,a,.16,1.25,1.51)
  for(let i=-4;i<=4;i++)strip(rail,x+s*(w/2+.11),5.46+i*.124,a,.05,.033,1.55)
 }
 shadeSpots.push([x,face,w*1.42,7.71])
}
