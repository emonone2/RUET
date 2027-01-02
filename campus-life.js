import {hallX} from './hall-district.js'
import {addaSeats} from './charu-adda.js'
import {hallSeats} from './hall-north.js'
import * as T from 'three'
const {sin,cos,PI,hypot}=Math
const hair=0x251e22,shoe=0x21222a,denim=0x324055,strap=0x282830
// Each row defines a short fictional walk between two corners of the model.
// They walk in every mode. They have no hit boxes, and shots pass them by.
export const paths=[
 [-48,-170,-48,-209,[0x656a73,0x823b48]],
 [-49.48,-223,-49.48,-247,[0x9c958b]],
 [-52,-253.91,-87,-253.91,[0x303e5d],true],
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
 [hallX(7.42),-356,hallX(7.42),-470,[0x243752,0x5a3d58,0x1c1932,0x364238]],
 [hallX(13.4),-358,hallX(13.4),-440,[0x7f3741,0x16394f,0xc08c53]],
 [-1.75,-181,-1.75,-254,[0x252331,0x344560,0x222633,0x403450]],
 [2.83,-181,2.83,-250,[0x327bbb,0x433151]],
 [.91,-196,.91,-250,[0x263743],true],
 [-8.4,-7,-8.4,-34,[0x892d5b,0x1a3b64,0xb4863c]],
 [5.2,-7,5.2,-39,[0x725553,0x524860,0x26678e]],
 [-.92,-92,-.92,-53,[0x3363c6,0x2998ae,0x9b574a]],
 [12.9,-15.1,32,-30.46,[0x34497f,0x232332,0x994b44]],
 [10,-15.2,33,-33.4,[0x4e3647],true],
 [-38,-32.2,-9,-34.12,[0x173750,0xd99a40]],
 [-45.6,-91,-45.6,-118,[0x42555c,0x9c473a,0x273050]],
 [hallX(16.61),-256,hallX(16.61),-282,[0x201f2e,0x9b4236,0x245589,0x938065]],
 [hallX(12.25),-259,hallX(12.25),-281,[0x8d3228,0x175870,0x28313d]],
 [hallX(11.72),-298,hallX(11.72),-355,[0x363947,0x874031,0x3c2951,0x854736]],
 [hallX(7.17),-302,hallX(7.17),-354,[0x508644,0x784056,0x605d79]],
 [hallX(8.43),-303,hallX(8.43),-349,[0x375472],true],
 [2.5,-76,2.5,-119,[0x953e53,0x2d4565,0x28313d]],
 [-1.83,-76,-1.83,-119,[0x245589],true],
 [47.77,-58,48.41,-43,[0xd86899,0x303533]],
 [31.56,-21,42.16,-32,[0x6e4978,0xb87952]],
 [-73.25,-51,-73.25,-86,[0x364352]],
 [-86.4,-119,-86.4,-173,[0x242939,0x965d47]],
 [-82,-112,-82,-188,[0x204052],true],
 [-19.4,-41,-19.4,-79,[0x3c5a80,0x9b4236]],
 [-22.1,-41,-22.1,-79,[0x486b4a]]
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
 const shadow=pool(new T.PlaneGeometry(),112,new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}))
 const oval=pool(new T.SphereGeometry(1,10,7),1100)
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
 function bar(c,a,b,r,mesh=limb){
  dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  part.position.set(a[0],a[1],a[2]).addScaledVector(dir,.5)
  part.scale.set(r,dir.length()+.024,r)
  part.quaternion.setFromUnitVectors(up,dir.normalize());draw(mesh,c)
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
 // Elliptical cross-sections keep a continuous outline from the shirt hem
 // through the shoulders and from the jaw to the crown of the head.
 function profile(rings,n=12){
  const g=new T.BufferGeometry(),vertices=[],triangles=[]
  rings.forEach(([y,x,z,offset=0],j)=>{
   for(let i=0;i<n;i++){
    const a=2*PI*i/n
    vertices.push(sin(a)*x,y,cos(a)*z+offset)
    if(j===0)continue
    const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n
    triangles.push(k,l,l+n,k,l+n,k+n)
   }
  })
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setIndex(triangles);g.computeVertexNormals()
  return pool(g,48)
 }
 const head=profile([
  [-.139,0,0,.065],[-.128,.047,.06,.058],[-.09,.083,.096,.027],
  [-.023,.104,.119,.009],[.056,.102,.117],[.107,.086,.098],
  [.138,.052,.072],[.15,0,0]
 ],16)
 const shirt=profile([
  [-.07,0,0],[-.058,.174,.116],[-.016,.183,.127],[.019,.173,.119],
  [.093,.166,.112],[.26,.178,.116],[.365,.206,.132],[.439,.209,.118],
  [.48,.177,.094],[.517,.081,.073],[.522,0,0]
 ])
 const pack=profile([
  [-.23,0,0],[-.222,.122,.067],[-.178,.159,.103],[.069,.157,.099],
  [.167,.137,.084],[.211,.084,.068],[.213,0,0]
 ])
 const trim=pool(new T.BoxGeometry(),620)
 const sole=pool(new T.SphereGeometry(1,10,5),136)
 const locks=pool(new T.SphereGeometry(1,8,5),520)
 const detail=pool(new T.SphereGeometry(1,8,5),820)
 const zip=pool(new T.CylinderGeometry(1,1,1,6),840)
 function person(p,coat,ride,style,motor=false,gap=0,sit=false){
  const close=gap<14,mid=gap<27
  const swing=sit?0:sin(p),base=sit?.09+.004*sin(p):ride?1.003:.907-.017*cos(p*2)
  const lean=ride?.146:.018,pants=[0x343439,denim,0x3e494e,0x293039][style%4]
  const skin=[0xb87856,0xcd9068,0xa96440,0xb87951,0xc58960][style%5]
  const scarf=!ride&&(coat===0x884c6b||coat===0x563584)
  const tuft=scarf?0x402941:[hair,0x241e1e,0x362722,0x1b1b22][style%4]
  const bag=[0x293141,0x443132,0x1e3942,0x35363a][style%4]
  const short=!scarf&&!ride&&style%3===2
  if(!sit)shape(shadow,0xffffff,0,.058,0,1.31,ride?2.58:1.48,1,-PI/2)
  if(ride)bike(p,motor)
  shape(shirt,coat,0,base,0,1,1,1,lean*2.1)
  if(scarf)shape(oval,coat,0,base-.155,0,.222,.411,.17)
  shape(oval,skin,0,base+.531,lean,.067,.107,.064)
  const y=base+.672,h=lean+.023
  shape(head,skin,0,y,h,1,1,1)
  shape(oval,tuft,0,y+.079,h-.021,.116,.105,.132)
  shape(oval,tuft,0,y+.006,h-.073,.109,.099,.069,ride?.24:0)
  if(scarf){
   shape(oval,tuft,0,y-.119,h-.061,.145,.181,.133)
   shape(oval,tuft,0,y-.18,h+.038,.138,.081,.108)
  }
  if(mid){
   shape(oval,tuft,.024,y+.124,h+.069,.101,.057,.066,.19)
   shape(oval,0x393641,0,base+.492,lean,.111,.037,.086)
   // Campus ID on a two-part fabric lanyard.
   const z=lean*.57+.151
   shape(trim,0xe4e4d4,0,base+.211,z,.079,.108,.009,lean*2)
   shape(trim,0x39799c,0,base+.244,z+.006,.078,.022,.005,lean*2)
   shape(trim,0x65788b,0,base+.207,z+.009,.034,.035,.005,lean*2)
   if(!scarf&&style%5===1){
    shape(oval,0x503428,0,y-.107,h+.078,.068,.043,.044)
   }
  }
  if(close){
   shape(detail,skin,0,y-.017,h+.129,.018,.033,.018,-.29)
   shape(detail,0x894b3f,0,y-.065,h+.125,.03,.007,.006)
   for(let k=-3;k<=3;k++){
    const a=k*.37
    shape(locks,tuft,.085*sin(a),y+.117+.021*cos(a+style),h+.081*cos(a),
     .041,.036+(style%3)*.008,.061,.12,a)
   }
  }
  shape(pack,bag,0,base+.284,lean*.49-.169,1,1,1,lean*1.97)
  if(mid){
   const b=lean*.38-.25
   shape(oval,strap,0,base+.188,b,.137,.106,.041,lean*2)
   shape(trim,0x778287,0,base+.249,b-.036,.189,.009,.011)
   shape(trim,0xd8c196,.072,base+.233,b-.042,.009,.029,.009)
   shape(trim,0xc4b9a3,0,base+.377,lean*.74-.266,.057,.025,.009,lean*2)
  }
  for(let s of [-1,1]){
   const a=p+(s===1?0:PI)
   const wrist=sit?[s*.13,base+.16,.36]:ride?[s*.247,1.025,.354]:[s*.24,base-.095+.06*swing*swing,-s*.212*swing+.082]
   const elbow=sit?[s*.245,base+.17,.1]:ride?[s*.271,1.24,.201]:[s*.243,base+.159,-s*.112*swing]
   const shoulder=[s*.184,base+.416,lean*.85]
   shape(oval,skin,s*.102,y-.006,h+.004,.019,.032,.019)
   shape(oval,tuft,s*.091,y+.06,h+.014,.021,.068,.073)
   if(close){
    shape(detail,0xc09c82,s*.043,y+.012,h+.115,.019,.008,.006)
    shape(detail,0x261c19,s*.043,y+.011,h+.121,.009,.009,.005)
    shape(detail,tuft,s*.044,y+.033,h+.113,.029,.006,.007,0,s*.21)
    if(style%4===2){
     shape(trim,0x23202a,s*.047,y+.029,h+.132,.096,.009,.008)
     for(let a of [-1,1])shape(trim,0x30232a,s*.047+.041*a,y+.01,h+.131,.006,.037,.008)
     shape(trim,0x24232a,s*.047,y-.01,h+.131,.089,.006,.008)
    }
   }
   shape(oval,coat,...shoulder,.071,.07,.087)
   bar(coat,shoulder,elbow,.068)
   shape(oval,short?skin:coat,...elbow,.061,.061,.061)
   bar(short?skin:coat,elbow,wrist,short?.042:.052)
   shape(oval,skin,wrist[0],wrist[1]-(ride?0:.039),wrist[2],.037,.062,.043)
   if(mid){
    shape(oval,short?strap:coat,...wrist,.053,.026,.053)
    const top=[s*.132,base+.49,lean-.025],front=[s*.128,base+.437,.111+lean*.92]
    bar(bag,top,front,.025);bar(bag,front,[s*.154,base+.158,.065+lean*.37],.023)
    bar(strap,[s*.151,base+.153,.073+lean*.37],[s*.157,base+.141,-.11+lean*.3],.016)
    bar(0x26334d,[s*.078,base+.485,lean+.079],[s*.048,base+.401,lean+.134],.008,zip)
    bar(0x26334d,[s*.048,base+.401,lean+.134],[0,base+.263,lean*.57+.153],.008,zip)
    if(close){
     shape(oval,skin,wrist[0]-s*.026,wrist[1]-.034,wrist[2]+.036,.015,.028,.018)
     if(!sit)shape(shadow,0x101412,s*.104,.017,.27*sin(a),.319,.491,1,-PI/2)
    }
   }
   const lift=Math.max(0,cos(a))
   const ankle=sit?[s*.12,-.36,.4]:motor?[s*.188,.393,-.092]:ride?[s*.144,.423+.157*sin(a),.149*cos(a)-.058]:
      [s*.098,.096+.131*lift*lift,.298*sin(a)]
   const knee=sit?[s*.13,.08,.42]:[s*.104,base-.383+(ride&&!motor?.14*sin(a):0),motor?.265:ride?.212+.094*cos(a):.155*sin(a)+.033+.166*lift]
   bar(pants,[s*.092,base,-lean*.61],knee,.087)
   shape(oval,pants,...knee,.082,.081,.081)
   bar(pants,knee,ankle,.065)
   shape(oval,shoe,ankle[0],ankle[1]-.018,ankle[2]+.054,.073,.061,.142)
   if(mid){
    shape(sole,0xbbb7a4,ankle[0],ankle[1]-.068,ankle[2]+.054,.076,.023,.144)
    if(close)for(let k=0;k<3;k++)shape(trim,0x85838a,ankle[0],ankle[1]+.035-.007*k,ankle[2]+.088+.02*k,.079,.006,.008)
   }
   if(ride&&!motor)bar(iron,[s*.1,.36,0],ankle,.014)
  }
 }
 const iron=0x41444a
 // `bare`: everybody is drawn by crowd.js and traffic.js.
 return (time,cam,explore,tower,bare)=>{
  group.visible=explore&&!bare
  if(!group.visible)return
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
    person(time*(ride?5.77:5.64)+2.15*i,coats[i],ride,(coats[i]+i)%23,false,gap)
   }
  }
  // Students at the tables of Charu Adda. They only breathe and look about.
  for(const [i,[x,y,z,a,coat]] of [...addaSeats,...hallSeats].entries()){
   const gap=hypot(cam.x-x,cam.y-y,cam.z-z)
   if(gap<1.2||gap>45)continue
   pose.position.set(x,y,z);pose.rotation.y=a+.16*sin(time*.31+i*2.1);pose.scale.setScalar(1);pose.updateMatrix()
   person(time*1.7+i,coat,false,(i*5+3)%23,false,gap,true)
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
