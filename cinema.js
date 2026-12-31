import {views} from './layout.js'
// Camera moves for the menu. Each one starts from a framed viewpoint and
// drifts by [right, up, forward, turn, tilt] from the first set to the second.
const moves=[
 ['MAIN GATE',12,[0,0,-2.2,0,0],[.2,.1,1.6,-.01,.01]],
 ['CAMPUS AERIAL',12,[-9,4,-6,-.05,-.02],[11,-6,14,.04,.05]],
 ['CENTRAL AVENUE',10,[0,.2,0,0,0],[-.6,1.5,10,.02,-.03]],
 ['POND BANK',11,[-5,3,-4,-.06,0],[6,-3,5,.08,.05]],
 ['SHAHEED MINAR',9,[-2.4,0,0,-.13,0],[2.2,.5,1.2,.12,.01]],
 ['ACADEMIC TOWERS',11,[-7,2,-5,.05,-.03],[6,-7,12,-.05,.08]],
 ['ADMINISTRATION',9,[.8,0,-1,0,0],[-.6,1.9,2.6,0,-.02]],
 ['GATE TOWER',9,[0,0,0,.05,-.16],[0,.6,0,-.05,.06]],
 ['NORTH CAMPUS',12,[-10,0,-8,-.07,0],[10,-9,14,.07,.06]],
 ['ARCHITECTURE',9,[-1,0,-.6,-.05,0],[1,.7,1.4,.05,.01]]
]
export const shots=moves.map(([name,length,a,b])=>({view:views.findIndex(v=>v[0]===name),length,a,b}))
const ease=k=>k+.5*(k*k*(3-2*k)-k)
export function pose(shot,time){
 const [,x,y,z,yaw,pitch,fov]=views[shot.view],k=ease(Math.min(1,time/shot.length))
 const [r,u,f,turn,tilt]=shot.a.map((v,i)=>v+(shot.b[i]-v)*k),s=Math.sin(yaw),c=Math.cos(yaw)
 return [x+r*c-f*s,y+u,z-r*s-f*c,yaw+turn,pitch+tilt,fov]
}
// Black at both ends of a shot, clear in between.
export const curtain=(shot,time)=>Math.max(0,1-time/.9,1-(shot.length-time)/.7)
