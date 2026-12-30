// Corrugated sheet fence around the cleared yard behind the academic wall.
// Its line is shared by the model and the planting, so no trunk meets it.
import {towerSite} from './arch-site.js'
const line=-83.6,gate=4.2,lane=towerSite.lane
const north=[[-138.7,-115.2],[-101,-107.2],[-89,-104.6],[-85.2,-102],[line,-98]]
// The sheets follow the road edge and step back to the wall as it narrows.
export const fenceRuns=[
 [north[0],north[1],[-93,-105.5],[-93,-87],[line,-71],[line,lane-gate]],
 [[line,lane+gate],[line,-35.2],[-94.5,-35.2],[-94.5,-20]]
]
const fenceZ=x=>{
 for(let i=1;i<north.length;i++){
  const [a,b]=north[i-1],[u,v]=north[i]
  if(x<=u)return b+(v-b)*Math.max(0,x-a)/(u-a)
 }
 return -98
}
// Everything between the fence and the back of the ten-storey plot.
const edge=[[-138.7,-92],[-118,-82],[-106,-71],[-92,-64.5],[-81,-61]]
export function inYard(x,z){
 if(x<-138.7||x>-81||z<fenceZ(x)-1.5)return false
 const i=Math.max(1,edge.findIndex(([u])=>x<=u)),[a,b]=edge[i-1],[u,v]=edge[i]
 return z<b+(v-b)*(x-a)/(u-a)
}

export function tinFence({box,block}){
 const tin=[0xaebbc0,0x9fadb3,0xb9c4c7,0xa7b3b5],rust=0x9b7a62,steel=0x4a5451,high=2.55
 let count=0
 function run(points){
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[u,v]=points[i],length=Math.hypot(u-a,v-b),turn=Math.atan2(b-v,u-a)
   const at=(t,off=0)=>[a+(u-a)*t/length+Math.sin(turn)*off,b+(v-b)*t/length+Math.cos(turn)*off]
   const n=Math.max(1,Math.round(length/2.4)),w=length/n
   for(let k=0;k<n;k++){
    const [x,z]=at((k+.5)*w),j=count++,rise=.03*(j%3)
    box(tin[j*7%4],x,high/2+.06+rise,z,w+.05,high,.05,0,turn)
    if(j%5===2)box(rust,x,.3+rise,z,w,.42,.13,0,turn)
    for(let r=0;r<10;r++){
     const [p,q]=at((k+(r+.5)/10)*w)
     box(tin[(j*7+1)%4],p,high/2+.06+rise,q,.085,high,.12,0,turn)
    }
    const [p,q]=at(k*w,-.1)
    box(steel,p,1.4,q,.1,2.8,.1,0,turn)
    for(const y of [.62,1.95]){
     const [s,t]=at((k+.5)*w,-.09)
     box(steel,s,y,t,w,.075,.06,0,turn)
    }
    // Short collision slices follow the slanting stretch.
    const parts=Math.ceil(w/.8)
    for(let r=0;r<parts;r++){
     const [s,t]=at((k+(r+.5)/parts)*w)
     block(s,t,Math.abs(u-a)/length*w/parts+.16,Math.abs(v-b)/length*w/parts+.16,high+.1)
    }
   }
  }
 }
 fenceRuns.forEach(run)
 // The two leaves of the drive gate are folded back against the inside.
 for(const s of [-1,1]){
  run([[line-.3,lane+s*gate],[line-3.8,lane+s*(gate+.25)]])
  box(steel,line,1.5,lane+s*gate,.2,3,.2)
 }
}
