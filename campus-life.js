import * as T from 'three'
const {sin,cos,PI,hypot}=Math
const hair=0x251e22,shoe=0x21222a,denim=0x324055,skin=0xb47653,strap=0x282830
// Each row defines a short fictional walk between two corners of the model.
// These silhouettes only appear during exploration. They have no hit boxes.
const paths=[
 [64,-83.16,93,-83.16,[0x884c6b,0x563584,0xc69677,0x1c345b]],
 [59,-80.76,91,-80.76,[0x21628a,0x94273b,0x252f35]],
 [74,-83.95,89,-83.95,[0x345279,0x993948]],
 [57,-81.94,91.6,-81.94,[0x223a52],true],
 [59.61,-108,59.61,-178,[0x692846,0x242d40]],
 [65.58,-142.97,86,-142.97,[0x8d303a]],
 [56.52,-182,56.52,-209,[0x434751]],
 [56.1,-211,52.52,-249,[0x232a42,0xabbaaf]],
 [19,-254.28,46,-254.28,[0x39434a,0x806344]],
 [-1.85,-117,-1.85,-178,[0x232b38,0x324958,0x523f46,0x2c3b4d]],
 [3.09,-125,3.09,-183,[0x152746,0x302936,0x433644]],
 [-2.79,-113,-2.79,-184,[0x2367aa],true],
 [7.42,-356,7.42,-423,[0x243752,0x5a3d58,0x1c1932,0x364238]],
 [12.87,-358,12.87,-403,[0x7f3741,0x16394f,0xc08c53]],
 [-1.75,-181,-1.75,-254,[0x252331,0x344560,0x222633,0x403450]],
 [2.83,-181,2.83,-250,[0x327bbb,0x433151]],
 [.91,-196,.91,-250,[0x263743],true],
 [-1.93,-8,-1.93,-45,[0x892d5b,0x1a3b64,0xb4863c]],
 [4.15,-7,4.15,-39,[0x725553,0x524860,0x26678e]],
 [-.92,-92,-.92,-53,[0x3363c6,0x2998ae,0x9b574a]],
 [12.9,-15.1,32,-30.46,[0x34497f,0x232332,0x994b44]],
 [10,-15.47,33,-33.7,[0x4e3647],true],
 [-38,-29.73,-16,-29.73,[0x173750,0xd99a40]],
 [16.61,-256,16.61,-282,[0x201f2e,0x9b4236,0x245589,0x938065]],
 [12.25,-259,12.25,-281,[0x8d3228,0x175870,0x28313d]],
 [11.72,-298,11.72,-355,[0x363947,0x874031,0x3c2951,0x854736]],
 [7.17,-302,7.17,-354,[0x508644,0x784056,0x605d79]],
 [8.43,-303,8.43,-349,[0x375472],true],
 [2.65,-76,2.65,-119,[0x953e53,0x2d4565,0x28313d]],
 [-1.83,-76,-1.83,-119,[0x245589],true],
 [47.77,-58,48.41,-43,[0xd86899,0x303533]],
 [31.56,-21,42.16,-32,[0x6e4978,0xb87952]]
]
export function campusLife({scene,texture}){
 const group=new T.Group()
 group.name='Campus life';group.visible=false;scene.add(group)
 const base=new T.MeshLambertMaterial()
 const pools=[]
 function pool(g,max,material=base){
  const m=new T.InstancedMesh(g,material,max)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false;m.receiveShadow=true
  group.add(m);pools.push(m)
  return m
 }
 const blob=texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#111117aa');g.addColorStop(1,'#15142000')
  c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const shadow=pool(new T.PlaneGeometry(),48,new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}))
 const oval=pool(new T.SphereGeometry(1,9,7),620)
 const limb=pool(new T.CylinderGeometry(.94,1,1,8),840)
 const wheel=pool(new T.TorusGeometry(.315,.027,6,21),12)
 const pose=new T.Object3D(),part=new T.Object3D(),color=new T.Color()
 const up=new T.Vector3(0,1,0),dir=new T.Vector3()
 function draw(mesh,c){
  part.updateMatrix();part.matrix.premultiply(pose.matrix)
  mesh.setMatrixAt(mesh.count,part.matrix);mesh.setColorAt(mesh.count++,color.setHex(c))
 }
 function shape(mesh,c,x,y,z,w,h,d,rx=0,ry=0){
  part.position.set(x,y,z);part.rotation.set(rx,ry,0);part.scale.set(w,h,d);draw(mesh,c)
 }
 function bar(c,a,b,r){
  dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  part.position.set(a[0],a[1],a[2]).addScaledVector(dir,.5)
  part.scale.set(r,dir.length()+.024,r)
  part.quaternion.setFromUnitVectors(up,dir.normalize());draw(limb,c)
 }
 function bike(p,motor){
  for(let s of [-1,1]){
   const z=(motor?.675:.565)*s
   shape(wheel,shoe,0,.356,z,1,1,motor?4:1,0,PI/2)
   for(let j=0;j<5;j++){
    const a=p*2.7+j*PI/5,y=.303*cos(a),v=.303*sin(a)
    bar(0xa7a9ab,[0,.356-y,z-v],[0,.356+y,z+v],.006)
   }
   bar(0x343737,[s*.047,.354,z],[s*.047,s>0?1.008:.914,s>0?.34:-.139],.019)
   bar(0x2f5d64,[0,.36,z],[0,.36,0],.018)
  }
  if(motor){
   shape(oval,iron,0,.55,0,.236,.247,.35)
   shape(oval,0xb52f2c,0,.79,.167,.227,.196,.318)
   shape(oval,shoe,0,.86,-.27,.18,.078,.43)
   shape(oval,0xac2723,0,.84,-.587,.186,.111,.18)
   shape(oval,0xe83922,0,.86,-.756,.122,.055,.025)
   shape(oval,0x383835,0,.944,.504,.192,.139,.143)
   shape(oval,0xffefc3,0,.93,.616,.119,.093,.048)
   for(let s of [-1,1]){
    bar(iron,[s*.271,1,.35],[s*.353,1.19,.47],.015)
    shape(oval,shoe,s*.353,1.19,.47,.091,.048,.043)
   }
   return
  }
  bar(0x129180,[0,.36,0],[0,.88,-.145],.029)
  bar(0x129180,[0,.36,0],[0,.877,.391],.031)
  bar(0x129180,[0,.88,-.145],[0,.877,.391],.02)
  bar(0x44484e,[-.29,1.01,.336],[.29,1.01,.336],.019)
  shape(oval,shoe,0,.92,-.138,.105,.048,.159)
 }
 function person(p,coat,ride,style,motor=false){
  const swing=sin(p),base=ride?1.003:.89+.022*cos(p*2)
  const lean=ride?.164:0,pants=style%3===0?0x24222c:denim
  shape(shadow,0xffffff,0,.058,0,1.23,ride?2.58:1.32,1,-PI/2)
  if(ride)bike(p,motor)
  const scarf=!ride&&(coat===0x884c6b||coat===0x563584)
  shape(oval,coat,0,base+.205,lean*.5,.206,.34,.143,lean*1.81)
  shape(oval,coat,0,base+.434,lean,.243,.12,.148)
  if(scarf)shape(oval,coat,0,base-.155,0,.244,.484,.194)
  shape(oval,skin,0,base+.547,lean,.075,.126,.074)
  shape(oval,skin,0,base+.68,lean+.037,.119,.151,.129)
  shape(oval,scarf?0x382c4b:hair,0,base+.744,lean-.001,.135,.129,.15)
  shape(oval,strap,0,base+.272,lean*.49-.166,.173,.24,.102,lean*1.66)
  shape(oval,0x353844,0,base+.221,lean*.49-.238,.139,.12,.044,lean*1.66)
  for(let s of [-1,1]){
   const a=p+(s===1?0:PI)
   const wrist=ride?[s*.247,1.025,.354]:[s*.27,base-.111+.043*swing*swing,-s*.236*swing+.097]
   const elbow=ride?[s*.285,1.24,.223]:[s*.254,base+.158,-s*.115*swing]
   shape(oval,hair,s*.051,base+.692,lean+.152,.012,.009,.008)
   shape(oval,skin,s*.116,base+.67,lean+.02,.024,.039,.027)
   bar(coat,[s*.193,base+.42,lean],elbow,.072)
   bar(coat,elbow,wrist,.056)
   shape(oval,skin,...wrist,.05,.073,.052)
   bar(strap,[s*.145,base+.526,lean-.041],[s*.127,base+.247,lean*.54+.123],.022)
   const ankle=motor?[s*.188,.393,-.092]:ride?[s*.144,.423+.157*sin(a),.149*cos(a)-.058]:
      [s*.103,.099+.14*Math.max(0,-cos(a)),.295*sin(a)]
   const knee=[s*.115,base-.366+(ride&&!motor?.14*sin(a):0),motor?.265:ride?.212+.094*cos(a):.144*sin(a)+.082]
   bar(pants,[s*.102,base,-lean*.61],knee,.089)
   bar(pants,knee,ankle,.069)
   shape(oval,shoe,s*.112,ankle[1]-.015,ankle[2]+.065,.077,.065,.152)
   if(ride&&!motor)bar(iron,[s*.1,.36,0],ankle,.014)
  }
 }
 const iron=0x41444a
 return (time,cam,explore,tower)=>{
  group.visible=explore
  if(!explore)return
  for(const m of pools)m.count=0
  for(const [x,z,u,v,coats,ride] of paths){
   const dx=u-x,dz=v-z,length=hypot(dx,dz),angle=Math.atan2(dx,dz)
   for(let i=0;i<coats.length;i++){
    const speed=ride?2.69:1.18+i*.023
    const phase=(time*speed/length+(i%2?1.71:.274)+Math.floor(i/2)*.37)%2
    const distance=1-Math.abs(1-phase),lane=(i%2?1:-1)*(ride?.29:.286)
    const a=x+dx*distance+lane*dz/length,b=z+dz*distance-lane*dx/length
    const gap=hypot(cam.x-a,cam.y-1,cam.z-b)
    if(gap<2.13||gap>51)continue
    pose.position.set(a,.038,b)
    pose.rotation.y=angle+PI*(phase>1?1:0)
    pose.scale.setScalar(ride?1:.975+.032*(i%3));pose.updateMatrix()
    person(time*(ride?5.77:5.64)+2.15*i,coats[i],ride,i)
   }
  }
  // Frame 960, then the red bikes crossing at the CME fork (3270–3310).
  if(tower){
   const rider=(x,z,speed,coat)=>{
    pose.position.set(x,.026,z);pose.rotation.y=speed<0?PI:0
    pose.scale.setScalar(1);pose.updateMatrix()
    person(time*Math.abs(speed)/.85,coat,true,0,true)
   }
   if(time>25&&time<36)rider(1.29,-101+6.5*(time-32),6.5,0x302f38)
   if(time>106)rider(-.94,-163-6.55*(time-108.99),-6.55,0x626277)
   if(time>103)rider(1.54,-164+7.54*(time-110.24),7.54,0x194981)
  }
  for(const m of pools){
   m.visible=m.count>0
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
}
