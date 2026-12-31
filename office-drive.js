import {officeDrive as drive} from './layout.js'
// Drive along the west side of the pillared offices and on below
// Administration, after the user's photograph: reinforcement laid out for the
// new slab, blue sheeting along the edges and a planted garden on the left.
const steel=0x6e645b,blue=0x1f5fd0,soil=0x8a6a4c,brick=0xa35b40
const {sin,cos,PI}=Math

export function officeDrive(kit){
 const {box,add,stone,rod,finish}=kit
 const {x,width:w,south,north,front}=drive,west=x-w/2,east=x+w/2
 const len=south-north,mid=(south+north)/2
 // Concrete blinding under the mesh, with a few damp and earthy patches.
 add(finish.render,0xb9afa3,x,.02,mid,w-.1,.05,len)
 for(const [a,z,u,v] of [[1.5,-43.6,2.5,3.6],[-1.2,-48.2,2.9,1.7],[.9,-54.5,2,2.8],[-1.5,-59,2.2,2.4]])
  add(finish.render,0x9a7c62,x+a,.024,z,u,.05,v)
 for(let i=0;i<=28;i++)box(steel,west+.2+i*(w-.4)/28,.092,mid,.014,.014,len-.2)
 for(let z=south-.15;z>north;z-=.215)box(steel,x,.108,z,w-.3,.014,.014)
 // Cover blocks hold the bars off the ground.
 for(let i=0;i<110;i++){
  const a=west+.45+(i*.618034%1)*(w-.9),z=south-.4-(i+.5)/110*(len-.8)
  add(stone,i%3?0x9c968e:0x7f7a74,a,.1,z,.085,.07,.07,0,i)
 }
 // Creased plastic sheet, propped up along both edges of the pour.
 function sheet(u,from,to){
  for(let z=from,i=0;z>to;z-=.55,i++){
   const a=u+.035*sin(i*2.1),h=.3+.045*cos(i*1.7)
   box(i%4===2?0x2a70e2:blue,a,h/2,z-.275,.035,h,.6,0,.09*sin(i*1.3),.12*sin(i))
   box(0x3b7dea,a-.05,h,z-.275,.13,.022,.6,0,.09*sin(i*1.3),.2)
   if(i%5===0)rod(0x8f7a5c,[a-.09,0,z],[a-.09,h+.1,z],.018)
  }
 }
 sheet(west-.06,south,front+.3)
 sheet(east+.06,south,south-4.2)
 // Bare earth beside the pillars, and a planted strip with a brick edging.
 add(finish.render,soil,(east-16.55)/2,.012,(south+front)/2,-16.55-east,.05,south-front)
 add(finish.render,soil,west-1.25,.012,(south+front)/2,2.4,.05,south-front)
 for(let z=south-.2;z>front+.3;z-=.24)box(brick,west-2.45,.07,z,.12,.17,.25,PI/4,0,0)
 for(let i=0;i<16;i++)add(stone,i%2?0x9a5a44:0xb98d70,east+.45+.3*sin(i*3),.06,south-.4-i*.21,.13,.07,.1,0,i)
}
