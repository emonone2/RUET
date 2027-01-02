import * as T from 'three'
import {pond} from './layout.js'
import {towerSite} from './arch-site.js'
const {PI,sqrt}=Math

// Filled ground: the former cross road north of the pond, and the east bank
// where the old landing went down to the water, and the court of the new building. Both lie flat on the lawn.
export function soil(kit){
 const {scene,finish,add,stone}=kit
 let seed=2293
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pos=[],uv=[],color=[],index=[]
 const tint=()=>.86+.24*rand()
 // Rows of [near edge, far edge] joined into one strip with ragged sides.
 function strip(rows,tone=[1,.97,.93]){
  const base=pos.length/3,n=5
  for(const [a,b] of rows)for(let k=0;k<=n;k++){
   const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,c=tint()
   pos.push(x,.03,z);uv.push(x/3.1,z/3.1);color.push(c*tone[0],c*tone[1],c*tone[2])
  }
  for(let i=1;i<rows.length;i++)for(let k=0;k<n;k++){
   const p=base+(i-1)*(n+1)+k,q=p+n+1
   index.push(p,q,p+1,p+1,q,q+1)
  }
 }
 const road=[],bank=[]
 for(let x=-46.6;x<=-4.6;x+=1)road.push([[x,-195.6-.5*rand()],[x,-190.4+.5*rand()]])
 // From the waterline to the brick edge of the pond walk.
 for(let z=-190.3;z<=-134;z+=1){
  const v=(z-pond.z)/pond.rz
  const water=Math.abs(v)<1?pond.x+pond.rx*sqrt(1-v*v):-Infinity
  bank.push([[Math.max(water-.1,-13.6+.6*rand()),z],[-5.3+.12*rand(),z]])
 }
 strip(road);strip(bank)
 // Trodden earth from the west road to the porch of the new building.
 const kept=seed,court=[]
 for(let x=-124;x<=-80.5;x+=1){
  const half=x<-104.2?13.9:x<-94?12-(x+104)*.55:x<-91?4.2:4.6
  court.push([[x,towerSite.z-half-.4*rand()],[x,towerSite.z+half+.4*rand()]])
 }
 strip(court,[1.35,1.62,2.1]);seed=kept
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index);g.computeVertexNormals()
 const mat=finish.earthen(finish.pitted(new T.MeshLambertMaterial({map:finish.stoneMap,color:0x9a6a43,vertexColors:true,side:T.DoubleSide})))
 const mesh=new T.Mesh(g,mat)
 mesh.name='Filled ground';mesh.receiveShadow=true;scene.add(mesh)
 // Loose clods.
 for(const rows of [road,bank])for(const [a,b] of rows)for(let k=0;k<5;k++){
  const t=.06+.88*rand(),r=.03+.075*rand()
  add(stone,[0x71492c,0x5f3f26,0x7d5535][k%3],a[0]+(b[0]-a[0])*t,.035,a[1]+(b[1]-a[1])*t+rand()-.5,r*1.3,r*.5,r,0,rand()*2*PI)
 }
}
