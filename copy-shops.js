// Two small photocopy stalls in the grove wall. Their open fronts face the
// library road and Zia Hall (-Z).
import {copyShops} from './arch-site.js'
const white=0xf2f1e8,steel=0x4a5451,dark=0x22282b,wood=0x8a6443,paper=0xf7f5ea
export function photocopy({box,block,rod,label,add,cyl,shadeSpots}){
 const {x:middle,front,width:w,depth:d,gap}=copyShops,back=front+d,mid=front+d/2,high=2.75
 box(0xb0a397,middle,.03,front-1.9,2*w+gap+1.6,.1,3.9)
 const stalls=[
  [-1,0x2e5892,'ফটোকপি ও প্রিন্ট','PHOTOCOPY  •  PRINT',0xb9d3dc],
  [1,0x1f6b4d,'ফটোকপি ও বাইন্ডিং','PHOTOCOPY  •  BINDING',0xd9e2c2]
 ]
 for(const [s,accent,name,english,plaster] of stalls){
  const x=middle+s*(w+gap)/2
  box(0xb3a99a,x,.1,mid,w,.2,d)
  box(plaster,x,high/2,back-.07,w,high,.14);block(x,back-.07,w,.14,high)
  for(const q of [-1,1]){
   box(plaster,x+q*(w/2-.07),high/2,mid,.14,high,d);block(x+q*(w/2-.07),mid,.14,d,high)
   box(white,x+q*(w/2-.1),high/2,front+.04,.24,high,.2)
  }
  // Sloping tin roof with a short awning over the counter.
  const tilt=.11
  box(0x8f9da2,x,high+.42,mid-.35,w+.36,.07,d+1.5,tilt)
  for(let i=-10;i<=10;i++)box(0xa9b5b9,x+i*(w+.2)/21,high+.47,mid-.35,.07,.05,d+1.5,tilt)
  block(x,mid,w,d,.35,high)
  for(const q of [-1,1])rod(steel,[x+q*(w/2-.1),2.72,front],[x+q*(w/2-.1),3.3,front-.95],.03)
  // Sign, rolled shutter and lamp above the opening.
  box(accent,x,2.5,front-.1,w-.06,.62,.12)
  label(x,2.6,front-.172,w-.4,.34,name,'#fffdf0',Math.PI)
  label(x,2.32,front-.172,w-.7,.17,english,'#ffe9a8',Math.PI)
  add(cyl,0x8b9598,x,2.3,front+.16,.12,w-.4,.12,0,0,Math.PI/2)
  box(0xfff5cf,x,2.6,mid,1.3,.06,.12)
  // Counter with a side gap for the shopkeeper.
  const c=x-.32
  box(wood,c,.56,front+.36,w-1.1,.92,.5);box(0xc7a480,c,1.05,front+.33,w-.98,.07,.64)
  block(c,front+.36,w-1,.62,1.12)
  for(let i=0;i<3;i++)box(i%2?0xe9eef0:paper,c-1+i*.42,1.14+.02*i,front+.36,.3,.12+.04*i,.22)
  box(0xd64a3a,c+.95,1.13,front+.3,.16,.1,.12)
  // Two copiers against the back wall, with trays, lids and control panels.
  for(const q of [-1,1]){
   const a=x+q*.88,b=back-.62
   box(0xdfe3e2,a,.62,b,.98,.84,.72);box(0x59666c,a,.32,b-.37,.86,.2,.03)
   box(0xc4cbcc,a,1.1,b,1,.14,.74);box(dark,a,1.2,b+.04,.92,.07,.62)
   box(0x2f6f8f,a+.3,1.22,b-.33,.3,.05,.14)
   box(0xaab3b5,a-q*.62,.86,b,.28,.04,.44);box(paper,a-q*.62,.9,b,.22,.05,.32)
   block(a,b,1.1,.76,1.25)
  }
  // Shelf of paper reams and hanging spiral-bound samples.
  box(wood,x,1.86,back-.3,w-.5,.05,.38)
  for(let i=0;i<8;i++)box([paper,0x9fc3d6,0xf0d48a,paper][i%4],x-1.5+i*.42,2.02,back-.3,.3,.26,.28)
  for(let i=0;i<4;i++)box([0xd64a3a,0x3a78b5,0xe5b33c,0x4a9a62][i],x+q0(i),1.62,back-.17,.24,.33,.03)
  shadeSpots.push([x,mid,w*1.5,d*1.6])
 }
 function q0(i){return -.9+i*.6}
 // A low bench for people waiting.
 const bench=middle+w+gap/2+.35
 box(wood,bench,.46,front-1.1,.42,.07,1.7)
 for(const s of [-1,1])box(steel,bench,.22,front-1.1+s*.7,.36,.44,.07)
 block(bench,front-1.1,.42,1.7,.5)
}
