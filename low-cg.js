import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {court,benches} from './layout.js'

const {PI,sin,cos}=Math

// Keep the wear on these tiles independent of the campus planting sequence.
function grain(c,w,h,count){
 let seed=1731
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<count;i++){
  c.fillStyle=i%3?'#46362822':'#fff2cd3c'
  const r=.6+3.5*rnd()**4
  c.fillRect(rnd()*w,rnd()*h,r,r*rnd()*1.6)
 }
}
function leaf(c,x,y,w,h,tilt,color){
 c.save();c.translate(x,y);c.rotate(tilt)
 c.fillStyle=color;c.beginPath()
 c.moveTo(0,0)
 c.bezierCurveTo(-w,-.4*h,-.35*w,-.74*h,0,-h)
 c.bezierCurveTo(.35*w,-.74*h,w,-.4*h,0,0)
 c.fill();c.restore()
}
function tile(c,w,h,green){
 c.fillStyle=green?'#21564c':'#e3dbbf';c.fillRect(0,0,w,h)
 c.translate(w/2,h/2)
 if(green){
  // Paired birds and a flowering branch on the dark green pedestals.
  for(let s of [1,-1]){
   c.save();c.scale(s,1)
   c.lineWidth=7;c.strokeStyle='#d2cf9f';c.beginPath()
   c.moveTo(0,63);c.bezierCurveTo(83,50,14,-49,102,-32);c.stroke()
   for(let j=0;j<3;j++)leaf(c,45,-54,14,52,j*.6-.45,'#ce8766')
   for(let j=0;j<4;j++)leaf(c,8,42-j*24,8,25,j%2?.91:.5,'#e6cf76')
   c.fillStyle='#dd9e71';c.beginPath()
   c.moveTo(116,23);c.bezierCurveTo(71,97,20,55,46,9);c.lineTo(36,-1)
   c.bezierCurveTo(69,-9,47,53,116,23);c.fill()
   leaf(c,62,42,14,46,1.64,'#f3cd9c')
   c.fillStyle='#281d14';c.fillRect(48,7,5,5)
   c.restore()
  }
  for(let i=-2;i<=2;i++)leaf(c,0,114,17,47,i*.49,'#e78967')
 }else{
  c.fillStyle='#25576c';c.beginPath();c.arc(0,-9,104,0,2*PI);c.fill()
  c.lineWidth=2;c.strokeStyle='#7c9fa4';c.stroke()
  for(let i=-6;i<=6;i++){
   const y=i*14,dx=Math.sqrt(98**2-y*y)
   c.beginPath();c.moveTo(-dx,y-9);c.lineTo(dx,y-9);c.stroke()
  }
  for(let i=-3;i<=3;i++)leaf(c,0,29,18,77-Math.abs(i)*6,.43*i,'#da966e')
  for(let i=-2;i<=2;i++)leaf(c,0,27,19,65-Math.abs(i)*7,.51*i,'#ffdab2')
  leaf(c,0,24,17,67,0,'#ffebcb')
  for(let s of [-1,1])leaf(c,0,36,12,56,s*1.62,'#baba78')
  c.fillStyle='#f6dea4';c.beginPath();c.arc(0,-76,7,0,2*PI);c.fill()
 }
 c.translate(-w/2,-h/2)
 const stain=c.createLinearGradient(0,0,0,h)
 stain.addColorStop(0,'#271e0bb8');stain.addColorStop(.16,'#51352e00')
 stain.addColorStop(.75,'#56513d00');stain.addColorStop(1,'#66553ca1')
 c.fillStyle=stain;c.fillRect(0,0,w,h)
 grain(c,w,h,6600)
}

function vine(c,w,h){
 c.fillStyle='#dfd6bd';c.fillRect(0,0,w,h)
 c.strokeStyle='#638065';c.lineWidth=7
 c.beginPath();c.moveTo(114,247);c.bezierCurveTo(28,170,208,99,120,24);c.stroke()
 for(let j=0;j<4;j++){
  const x=111-36*sin(j*2),y=210-47*j,s=j%2?1:-1
  leaf(c,x,y,18,56,s*1.23,'#648460')
  leaf(c,x,y,16,48,-s*1.32,'#798863')
  for(let i=-1;i<=1;i++)leaf(c,x,y,14,35,i*.7,j%2?'#b6755a':'#b09757')
 }
 grain(c,w,h,12600)
}

function border(c,w,h){
 c.fillStyle='#622f29';c.fillRect(0,0,w,h)
 for(const [r,color] of [[61,'#341f17'],[53,'#e6b555'],[46,'#fff1bf'],[30,'#cb8d4c']]){
  c.fillStyle=color;c.beginPath();c.arc(w/2,h,r,PI,2*PI);c.fill()
 }
 for(let i=-2;i<=2;i++)leaf(c,64,94,8,30,i*.66,'#f9e2a5')
 c.fillStyle='#d9ab5a';c.fillRect(0,4,w,4)
 grain(c,w,h,970)
}

export function lowCG(kit){
 const {add,block,special,texture,shadeSpots,finish}=kit
 const panel=(map,repeats=1)=>{
  const g=new T.PlaneGeometry(),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*repeats)
  const paint=new T.MeshLambertMaterial({map})
  paint.userData.range=46
  special.set(g,paint)
  return g
 }
 const ends=[false,true].map(green=>panel(texture(256,256,(c,w,h)=>tile(c,w,h,green))))
 const sideTile=panel(texture(192,256,vine))
 const trim=texture(128,96,border)
 trim.wrapS=T.RepeatWrapping
 const long=panel(trim,18),short=panel(trim,4)
 const {length,width}=benches[0],cap=new RoundedBoxGeometry(length,.101,width,2,.009)
 const stone=texture(768,192,(c,w,h)=>{
  c.fillStyle='#eee7da';c.fillRect(0,0,w,h)
  for(let i=0;i<63;i++){
   c.fillStyle=i%2?'#bfa28226':'#6c78731a'
   c.beginPath();c.ellipse((371*i)%w,(41*i)%h,16+11*sin(i),4+2*cos(i),sin(i),0,2*PI);c.fill()
  }
  grain(c,w,h,24600)
 })
 special.set(cap,new T.MeshLambertMaterial({map:stone}))
 // Four backless seats around an open square. Local X follows the seat,
 // and local +Z points out of the square, toward the nearest path.
 for(const [i,{x,z,dx:v,dz:u}] of benches.entries()){
  const a=Math.atan2(v,u)
  const point=(along,y,out)=>[x+u*along+v*out,y,z-v*along+u*out]
  const face=(g,t,y,d,w,h,angle)=>add(g,0xffffff,...point(t,y,d),w,h,1,0,a+angle)
  add(cap,0xffffff,x,.531,z,1,1,1,0,a)
  add(finish.render,0x9e856e,x,.474,z,2.015,.043,.453,0,a)
  for(const s of [-1,1]){
   face(long,0,.52,s*.239,length,.084,s<0?PI:0)
   face(short,s*1.022,.52,0,width,.084,s*PI/2)
   const pos=s*.844
   add(finish.render,0xe8dcc5,...point(pos,.24,0),.288,.463,.42,0,a)
   add(finish.render,0xb9a587,...point(pos,.061,0),.302,.081,.434,0,a)
   face(ends[i%2?0:1],pos+s*.146,.263,0,.408,.41,s*PI/2)
   for(const side of [-1,1])face(sideTile,pos,.266,side*.212,.277,.396,side<0?PI:0)
   const [px,,pz]=point(pos,0,0)
   shadeSpots.push([px,pz,1.01,1.03])
  }
  const alongX=v===0
  block(x,z,alongX?length:width,alongX?width:length,.59)
  shadeSpots.push([x,z,alongX?3.4:1.4,alongX?1.4:3.4])
 }
 earth(kit)
}

// Worn ground beneath the benches, tapering into the two lawn shortcuts.
function earth({scene,texture}){
 const width=19,depth=18
 const map=texture(1024,1024,(c,n)=>{
  const pixels=c.createImageData(n,n)
  let seed=831
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const field=Float32Array.from({length:65536},rand)
  function noise(x,y){
   const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
   const f=(i,j)=>field[(i&255)+(j&255)*256]
   return (1-u)*((1-v)*f(a,b)+v*f(a,b+1))+u*((1-v)*f(a+1,b)+v*f(a+1,b+1))-.5
  }
  const clamp=v=>Math.min(1,Math.max(0,v))
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=9+i/n*width,z=-21+j/n*depth,k=4*(j*n+i)
   const coarse=noise(x*1.72,z*1.72),fine=noise(x*15,z*15),grit=rand()-.5
   const patch=4.72-Math.hypot((x-court.x)*.99,(z-court.z)*.884)
   const fork=1.03-Math.abs(z+6.93+1.23*(x-15))
   const main=1.28-Math.abs(z+15.1+Math.max(0,x-13)*16.9/21)
   const dist=Math.max(patch,Math.min(x-12,24.5-x,fork),Math.min(20-x,main))
   const mix=clamp(.5+dist+coarse*.95+fine*.82+grit*.67)
   const shade=28*coarse+33*fine+50*grit-54*(1-mix)
   pixels.data[k]=222+shade;pixels.data[k+1]=188+shade;pixels.data[k+2]=152+shade
   pixels.data[k+3]=255*mix*clamp((z+21)*1.2)*clamp((-3-z)*1.9)
  }
  c.putImageData(pixels,0,0)
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<1170;i++){
   c.fillStyle=i%3?'#502a1040':'#fff7d670'
   c.beginPath()
   c.ellipse(rand()*n,rand()*n,rand()*3+.65,rand()+.45,5*rand(),0,2*PI)
   c.fill()
  }
 })
 const surface=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshLambertMaterial({map,emissive:0x452d18,transparent:true,depthWrite:false}))
 surface.name='Low CG Chottor • packed earth'
 surface.position.set(9+width/2,.021,-12);surface.rotation.x=-PI/2
 surface.receiveShadow=true;surface.renderOrder=-1;scene.add(surface)
}

// The paint follows the flared root collar and the lean of the real trunk.
export function courtTreeBase({add,rod,finish,special,shadeSpots,stone},x,z,dx,h,bark){
 const profile=[[.63,-.04],[.54,.15],[.425,.62],[.42,.71],[.42,.74],[.407,.848],[.403,.862],[.37,1.7],[h*.024,h*.48]]
 const tree=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),32)
 const {position,uv}=tree.attributes,tint=[]
 for(let i=0;i<position.count;i++){
  const a=uv.getX(i)*2*PI,y=position.getY(i)
  const r=(z>court.z?.84:1)*(1+(.048+.19*Math.max(0,.58-y))*cos(a*7)+.027*sin(a*13+1.6*y))
  position.setXYZ(i,position.getX(i)*r+dx*.42*y/(h*.47),y+.015*sin(a*3.0)+.008*cos(9*a),position.getZ(i)*r)
  const color=new T.Color(y<.72?0xfff9ec:y<.86?0x307bd7:bark)
  tint.push(...color.multiplyScalar(1.38+.21*sin(a*9)).toArray())
  uv.setXY(i,uv.getX(i)*2,y/2.35)
 }
 tree.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 tree.computeVertexNormals()
 special.set(tree,new T.MeshLambertMaterial({map:special.get(finish.trunk).map,vertexColors:true}))
 add(tree,0xffffff,x,0,z,1,1,1)
 shadeSpots.push([x,z,3.34,3.1])
 for(let i=0;i<10;i++){
  const a=i*2.4+x,l=1.05+.32*sin(a*4)
  const node=(r,y,theta)=>[x+r*cos(theta),y,z+r*sin(theta)]
  const joint=node(.68,.081,a)
  const heel=node(.5,.168,a+.065)
  rod(0xf0e3c6,node(.32,.373+.056*sin(i),a+.11),heel,.114,finish.trunk)
  rod(0xc4b395,heel,joint,.094,finish.trunk)
  rod(bark,joint,node(l,-.021,a-.14),.059,finish.trunk)
  rod(bark,node(.63,.059,a),node(l*.91,-.012,a+.165),.046,finish.trunk)
  for(let j=0;j<8;j++){
   const t=a+.37*sin(j*31),p=node(l+.26*sin(j*7+a),.039,t)
   add(stone,j%2?0x806645:0xaa804a,...p,.056,.009,.024,0,j+a)
  }
 }
}
