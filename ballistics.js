import * as T from 'three'
// Find the visible surface a bullet meets. The collision boxes are coarser
// than the walls, so test the real parts, using cached spheres to skip most.
export function ballistics(tiles){
 const spheres=new Map(),caster=new T.Raycaster(),probe=new T.Mesh(),m=new T.Matrix4(),c=new T.Vector3(),n=new T.Matrix3()
 const meshes=tiles.map(([mesh])=>mesh)
 const solid=meshes.filter(({material:s})=>!s.alphaTest&&!s.transparent&&!s.userData.canopy)
 // Leaf cards and crowns. A bullet cuts through them and flies on.
 const green=meshes.filter(({material:s})=>s.alphaTest||s.userData.canopy)
 function measure(mesh,i,list){
  const g=mesh.geometry;if(!g.boundingSphere)g.computeBoundingSphere()
  mesh.getMatrixAt(i,m);c.copy(g.boundingSphere.center).applyMatrix4(m)
  list[i*4]=c.x;list[i*4+1]=c.y;list[i*4+2]=c.z;list[i*4+3]=g.boundingSphere.radius*m.getMaxScaleOnAxis()
 }
 function bounds(mesh){
  let list=spheres.get(mesh)
  if(list)return list
  list=new Float32Array(mesh.count*4)
  for(let i=0;i<mesh.count;i++)measure(mesh,i,list)
  spheres.set(mesh,list);return list
 }
 // Spare parts are only looked at as far as they are in use.
 const used=(mesh,list)=>mesh.userData.spare?Math.min(mesh.count*4,list.length):list.length
 function along(origin,dir,far,set,size,visit){
  caster.set(origin,dir)
  for(const mesh of set){
   const {center,radius}=mesh.boundingSphere
   if(caster.ray.distanceSqToPoint(center)>radius*radius)continue
   const list=bounds(mesh)
   for(let i=0,end=used(mesh,list);i<end;i+=4){
    const x=list[i]-origin.x,y=list[i+1]-origin.y,z=list[i+2]-origin.z,r=list[i+3]*size
    const t=x*dir.x+y*dir.y+z*dir.z
    if(r&&t>=-r&&t-r<=far()&&x*x+y*y+z*z-t*t<=r*r)visit(mesh,i/4,t)
   }
  }
 }
 function solidHit(origin,dir,max,skip){
  let best=null;caster.far=max
  along(origin,dir,()=>caster.far,solid,1,(mesh,i)=>{
   if(skip?.(mesh,i))return
   probe.geometry=mesh.geometry;probe.material=mesh.material
   mesh.getMatrixAt(i,probe.matrixWorld)
   const hits=[];probe.raycast(caster,hits)
   for(const h of hits)if(h.distance<caster.far){
    caster.far=h.distance
    best={mesh,index:i,uv:h.uv,point:h.point,distance:h.distance,normal:h.face.normal.clone().applyNormalMatrix(n.getNormalMatrix(probe.matrixWorld))}
   }
  })
  if(best&&best.normal.dot(dir)>0)best.normal.negate()
  return best
 }
 function leaves(origin,dir,max){
  let found=[]
  // Where the straight line is already bare, the nearest leaves are caught.
  for(const size of [.42,.8]){if(found.length>2)break;found=[];along(origin,dir,()=>max,green,size,(mesh,index,distance)=>{if(distance>.6)found.push({mesh,index,distance})})}
  return found.sort((a,b)=>a.distance-b.distance).slice(0,3)
 }
 return {solidHit,leaves,
  // Leaf cards or parts close to a point, for a branch that takes them down.
  near(point,radius,set=green){
   const found=[]
   for(const mesh of set){
    if(mesh.boundingSphere.center.distanceTo(point)>mesh.boundingSphere.radius+radius)continue
    const list=bounds(mesh)
    for(let i=0;i<list.length;i+=4)if(list[i+3]&&(list[i]-point.x)**2+(list[i+1]-point.y)**2+(list[i+2]-point.z)**2<radius*radius)found.push({mesh,index:i/4})
   }
   return found
  },
  // Spare parts that are brought in during play.
  add(mesh){solid.push(mesh);bounds(mesh)},
  // Solid parts whose sphere reaches into another one.
  touching(point,radius){
   const found=[]
   for(const mesh of solid){
    if(mesh.boundingSphere.center.distanceTo(point)>mesh.boundingSphere.radius+radius)continue
    const list=bounds(mesh)
    for(let i=0,end=used(mesh,list);i<end;i+=4){const r=list[i+3];if(r&&(list[i]-point.x)**2+(list[i+1]-point.y)**2+(list[i+2]-point.z)**2<(r+radius)**2)found.push({mesh,index:i/4})}
   }
   return found
  },
  moved(mesh,i,gone){
   const list=spheres.get(mesh);if(!list)return
   if(gone)list[i*4+3]=0;else measure(mesh,i,list)
  }}
}
