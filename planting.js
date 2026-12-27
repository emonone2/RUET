import * as T from 'three'
import {buildings,roads,views} from './layout.js'
const {PI,sin,cos,hypot}=Math

export function plant({add,box,cyl,leaf,stone,rod,block,shadeSpots,rand,pick,texture,special,lite}){
 // A spray of small individual leaves, wrapped around each solid crown.
 const spray=new T.PlaneGeometry(1,1,2,2)
 const pos=spray.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,.12-.71*(pos.getX(i)**2+pos.getY(i)**2))
 spray.computeVertexNormals()
 const crown=new T.SphereGeometry(1,9,6)
 const leafTexture=texture(256,256,c=>{
   c.fillStyle='#8c9b86';c.fillRect(0,0,256,256)
   for(let i=0;i<4800;i++){
    const x=rand()*256,y=rand()*256
    c.fillStyle=pick(['#84916f','#ccddb0','#c7cebc','#b1bf99','#9caf8b','#edf5c6'])
    c.beginPath();c.ellipse(x,y,1+rand()*4,1+rand()*2,rand()*PI,0,PI*2);c.fill()
   }
 })
 special.set(crown,new T.MeshLambertMaterial({map:leafTexture}))
 const leaves=texture(256,256,c=>{
  for(let i=0;i<880;i++){
   const a=rand()*PI*2,r=Math.sqrt(rand())*113
   const x=128+r*cos(a),y=128+r*sin(a)
   c.fillStyle=pick(['#adc57c','#9fb369','#e2efad','#d8e988','#d2ddaa','#7c9c68'])
   c.beginPath();c.ellipse(x,y,4+rand()*9,2.8+rand()*3,a*.56+rand()*2,0,PI*2);c.fill()
  }
 })
 special.set(spray,new T.MeshLambertMaterial({map:leaves,alphaTest:.44,side:T.DoubleSide}))
 function tree(x,z,size=1,kind='shade'){
  const far=kind==='far',flower=kind==='flower',h=(6.8+rand()*2.64)*size,dx=(rand()-.5)*1.45
  const bark=pick([0x554439,0x594634,0x685240,0x514136]),joints=far?4:7
  const hue=rand()*.065+.226
  shadeSpots.push([x,z,1.65*h,1.53*h])
  rod(bark,[x,0,z],[x+dx*.42,h*.47,z],h*.046)
  rod(bark,[x+dx*.42,h*.46,z],[x+dx,h*.97,z],h*.028)
  if(!far)block(x,z,h*.081,h*.081,h*.73)
  for(let j=0;j<joints;j++){
   const a=j*2.4,r=j*h*.53/joints,xx=x+dx+r*cos(a),zz=z+r*sin(a),yy=h*(1.14-.34*j/joints)
   const scale=h*(.266+.087*rand()),l=.23+.092*rand()+.066*(1-j/joints)
   const color=new T.Color().setHSL(hue,.5,l,T.SRGBColorSpace)
   if(!far){
    const elbow=[x+dx*.65+r*.54*cos(a),yy*.68,z+r*.54*sin(a)]
    rod(bark,[x+dx*.33,h*.34,z],elbow,h*.022)
    rod(bark,elbow,[xx,yy,zz],h*.013)
   }
   add(far?leaf:crown,color.multiplyScalar(far?1:1.53),xx,yy,zz,scale*1.21,scale*.9,scale*1.17,rand()*.25,a)
   if(!far)for(let k=0;k<(lite?5:9);k++){
    const angle=k*2.4+a,dy=rand()*1.13-.48
    const tint=new T.Color().setHSL(hue-.016,.53,.365+dy*.112,T.SRGBColorSpace)
    add(spray,tint,xx+scale*cos(angle),yy+scale*dy,zz+scale*sin(angle),scale*1.13,scale*.85,scale*.9,-dy,PI/2-angle,rand()*3)
    if(flower&&k%2===0)add(stone,pick([0xe64c20,0xff7126,0xd33321]),xx+scale*1.1*cos(angle),yy+scale*.48,zz+scale*sin(angle),.63,.32,.55,rand(),angle)
   }
  }
 }
 function palm(x,z,h){
  const lean=rand()-.5
  rod(0x756045,[x,0,z],[x+lean,h,z],.185);block(x,z,.39,.39,h)
  shadeSpots.push([x,z,4,4])
  for(let j=0;j<12;j++){
   const a=j*2.4,span=2.6+rand()*2.07,c=pick([0x397832,0x54812c,0x759833,0x335f31]),lift=rand()*4+1
   for(let k=0;k<9;k++){
    const t=(k+.5)/9,y=h+lift*t-(span+.47)*t*t,px=x+lean+span*t*cos(a),pz=z+span*t*sin(a)
    const pitch=Math.atan((lift-2*(span+.47)*t)/span)
    add(stone,c,px,y,pz,.51,.07,.11+.24*sin(PI*t),0,-a,pitch)
    if(!lite)for(let s of [-1,1])add(stone,c,px-.21*sin(a)*s,y-.12,pz+.21*cos(a)*s,.14,.047,.2+.53*sin(PI*t),.42*s,-a+s*.36,pitch)
   }
  }
  for(let i=0;i<4;i++)add(leaf,0x997732,x+lean+.32*cos(i*2),h-.4,z+.32*sin(i*2),.21,.25,.2)
 }
 function pine(x,z,h){
  rod(0x635047,[x,0,z],[x,h,z],.14);block(x,z,.29,.29,h)
  for(let i=0;i<12;i++){
   let r=(1-i/13)*h*.144
   add(leaf,i%2?0x264f32:0x386637,x,h*(.26+i*.062),z,r,h*.104,r,0,i*.8)
  }
 }
 function hedge(x,z,n,dx,dz,flower=false){
  for(let i=0;i<n;i++){
   const xx=x+dx*i,zz=z+dz*i,h=.56+rand()*.23
   add(leaf,pick([0x62872b,0x8b9e2d,0x638d35]),xx,h*.64,zz,.65,h*.74,.65,rand(),rand())
   if(flower)for(let j=0;j<5;j++)add(stone,pick([0xd6225d,0xfe557a,0xff9f32]),xx+rand()-.5,h*1.25,zz+rand()-.5,.12,.126,.12)
  }
 }
 // Entrance canopy, canteen lawn, auditorium garden.
 for(let [x,z,h] of [[-19,3,1.5],[22,2,1.34],[-26,-8,1.38],[-36,-5,1.27],[-38,-20,1.12],[-21,-42,1.43],[-34,-43,1.18],[52,-29,1],[57,-6,1.45],[90,-6,1.3],[-15,25,1.4],[25,28,1.35]])tree(x,z,h)
 for(let side of [-1,1]){
  for(let z of [-8,-19,-29,-39])tree(side*(11.86+rand()),z,(z===-8?.9:1.25)+rand()*.16,z===-29?'flower':'shade')
  for(let z of [-6,-22,-34])hedge(side*11,z,8,0,-.79)
  hedge(side*16,1.34,77,side*.83,0)
 }
 for(let [x,z,h] of [[15,-5,12],[18,-8,9.6],[-16,-4,11.6],[23,-31,10.6],[48,-32,11],[52,-17,8],[93,-29,12],[5,-239,13],[5,-222,11],[-13,-218,12],[-27,-214,13],[-23,-205,12]])palm(x,z,h)
 for(let a of [-1,1]){
  hedge(68+1.1*a,-39,2,a*.72,0,true)
  hedge(68+7*a,-42,5,.53*a,0,true)
  pine(68+a*10,-41,7)
  for(let z of [-149,-183,-198,-231])tree(58+a*5.8,z,.97)
  for(let z of [-89,-114,-137,-166,-202,-231,-250])tree(a*5.65,z,1.04)
 }
 pine(69.65,-39,9.1)
 for(let x of [76.6,79,81.4,83.5])palm(x,-98,10.5)
 for(let x of [-31,-21,-11,12,25,31])pine(x,-59,8+rand()*3)
 for(let x of [-19,-11,-1])palm(x,-268,10.8)
 hedge(-21,-271,10,.71,0,true);hedge(-5,-271,8,.71,0,true)
 for(let [x,z] of [[-31,-12],[-23,-15],[-34,-50],[-50,-5],[62,-6],[48,-60],[89,-49],[93,-62],[89,-83],[93,-119],[45,-117],[19,-123],[33,-124],[-35,-116],[-32,-133],[-28,-199],[-31,-231],[19,-266],[24,-272],[85,-373],[4,-339],[22,-390]]){
  if(!views.some(([,u,,v])=>hypot(x-u,z-v)<6))tree(x,z,.97)
 }
 for(let i=0;i<2;i++){
   hedge(61+i*13,-32,6,0,-.8,true)
   hedge(-55-i*8,-33,8,0,-.76)
   hedge(20+11*i,-85,10,0,-.81)
   hedge(-67+i*16,-89,12,0,-.79,true)
   hedge(74+i*12,-122,10,0,-.82)
 }
 for(let j=0;j<16;j++){
  const a=j*PI/8
  if(j===0||j===2||j===5||j===8||j===12)continue
  tree(-21+16*cos(a),-155+33*sin(a),1.15)
 }
 for(let i=0;i<2;i++)hedge(23+8*i,-394,8,0,-.75)
 for(let z=-320;z>=-384;z-=9)tree(3.2,z,1.1)
 // Fill open verges while keeping the roads, lawns and camera approaches clear.
 function verge(x,z){
  if(x>14&&x<80&&z<-312&&z>-390)return false
  if(x>64&&x<93&&(z>-130||z<-162&&z>-180))return false
  if(x<-40&&z>-102)return false
  if(x>-40&&x<1&&z<-117&&z>-227)return false
  if(x>-31&&x<10&&z<-255&&z>-303)return false
  if(buildings.some(([,u,v,w,d])=>Math.abs(x-u)<w/2+3&&Math.abs(z-v-1.5)<d/2+4.8))return false
  if(views.some(([,u,,v])=>hypot(x-u,z-v)<6))return false
  return !roads.some(([a,b,u,v,w])=>{
   const dx=u-a,dz=v-b,t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
   return hypot(a+dx*t-x,b+dz*t-z)<w/2+2
  })
 }
 for(let x=-77;x<98;x+=9)for(let z=-91;z>-423;z-=9){
  const xx=x+rand()*5,zz=z+rand()*4
  if(verge(xx,zz)&&rand()<.8)tree(xx,zz,.81+rand()*.55,rand()<.17?'flower':'shade')
 }
 for(let x=-92;x<106;x+=8)tree(x,34+rand()*9,1.22,'far')
 for(let z=-6;z>-424;z-=6){
  tree(-86-rand()*4,z,1.3,'far')
  tree(101+rand()*2,z,1.1,'far')
 }
 for(let x=-94;x<99;x+=8)tree(x+rand()*4,-425,1.1,'far')
 for(let k=0;k<1250;k++){
  const x=rand()*58-29,z=k<470?rand()*13+4:rand()*-210
  if(z<0&&Math.abs(x)<3)continue
  add(stone,pick([0xe5a446,0xbb772d,0xd3b356,0x8e9b37]),x,.056,z,.04+rand()*.085,.012,.039,0,rand()*6)
 }
}
