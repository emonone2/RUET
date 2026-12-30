// Academic Building 5. The east portico fronts the avenue. Its north face
// looks into the shared lawn and the return gallery on the west side.
import {civilLink,studio} from './layout.js'

const white=0xf3f4f0,shade=0xc7c9c9,iron=0x352c2d,bronze=0x906445
const east=Math.PI/2,level=3.9,roof=level*2
export function academicFive(kit,strip){
 const {box,add,round,finish,block,panel,rod,shadeSpots}=kit
 const {face,planters,palmX}=studio
 const {west,east:arcade,south:north}=civilLink
 const south=-68.5,mid=(south+north)/2,span=south-north
 const wall=(...args)=>add(finish.render,...args)
 const clay=finish.surface(0xae4931)
 const brick=(...args)=>add(clay,0xe0ada4,...args)
 const glass=(...args)=>add(finish.windowBox,0x93969e,...args)
 function pier(x,z,w=.52,d=.52,h=level){
  wall(white,x,h/2,z,w,h,d)
  block(x,z,w,d,h)
 }
 function rail(x,y,z,w,along=false){
  for(let i=1;i<=6;i++){
   const top=i===6,r=top?.065:.033
   strip(top?bronze:iron,x,y+i*.16,z,along?r:w,r,along?w:r)
  }
  for(let j=-1;j<=1;j++)strip(iron,x+(along?0:j*w/2),y+.49,z+(along?j*w/2:0),.052,.98,.052)
 }
 function fins(x,z,w,count,dir){
  box(0x271f22,x,5.82,z+dir*.21,w,3.6,.12)
  for(let j=0;j<count;j++){
   const a=x+w*((j+.5)/count-.5)
   add(clay,0xb3827b,a,5.8,z+dir*.61,.235,3.62,.89,0,dir*.14)
  }
 }
 // Low brick ledges frame the open ground floor. A shaded glass lobby is
 // set well back from the row of columns so the portico is walkable.
 const width=face-west,cx=(face+west)/2
 add(finish.marble,0x888288,cx,.014,mid,width+.3,.116,span+.18)
 for(let j=0;j<5;j++){
  const tone=0x928d8a+j*0x0b0b0b
  add(finish.marble,tone,face-3.6+j*.8,.058,mid,.799,.036,span)
 }
 add(finish.marble,0xbbb1b2,(face-47)/2,.022,mid+.74,-47-face+.12,.11,span+1.56)
 for(let j=0;j<=9;j++)strip(0x948b87,face+2.28,.08,north+j*2,4.7,.006,.016)
 for(let i=1;i<4;i++)strip(0x928983,face+i*1.17,.08,mid+.74,.015,.006,span+1.5)
 wall(0x777674,-65.2,1.89,mid,9.5,3.78,span-.64)
 block(-65.2,mid,9.5,span-.64,3.78)
 for(let j=0;j<5;j++){
  const z=south-1.93-j*3.28
  glass(-60.39,1.61,z,.14,3.06,3.17)
  for(let i of [-1,0,1])strip(iron,-60.28,1.62,z+i*1.55,.11,3.11,.065)
  strip(iron,-60.27,2.53,z,.1,.09,3.2)
  if(j===2)for(let s of [-1,1])strip(0xcbba99,-60.18,1.28,z+s*.19,.054,.53,.045)
 }
 for(let z of [south-.36,-74,-79.8,north+.36]){
  for(let x of [face-.72,-59.52]){
   pier(x,z,.63,.63)
  }
  wall(shade,cx-.47,3.54,z,width-.94,.52,.43)
 }
 for(let z of [south-.34,north+.34]){
  const x= z===south-.34?-58:-55.65
  brick(x,.49,z,4.4,.87,.34)
  block(x,z,4.4,.34,.93)
  strip(0x743f31,x,.946,z,4.48,.061,.4)
  for(let i=-5;i<=5;i++)strip(0x552f29,x+i*.393,.976,z,.015,.009,.39)
 }
 for(let j=0;j<4;j++){
  const x=-61.75-j*2.2
  glass(x,1.65,south-.28,1.96,2.58,.11)
  strip(iron,x,1.65,south-.208,.053,2.6,.027)
  brick(x,.45,south-.15,2.14,.83,.25)
 }
 // Continuous concrete frame, brick sign wall and deep sun screens.
 wall(white,cx,level,mid,width+.28,.28,span+.24)
 wall(white,cx,roof+.23,mid,width+.3,.81,span+.28)
 wall(0xb7b5af,cx,roof+.639,mid,width-.21,.017,span-.24)
 block(cx,mid,width,span,4.68,3.76)
 wall(shade,cx-.47,5.8,mid,width-.98,3.6,span-1.84)
 brick(face-.18,5.81,mid,.36,3.56,span-.28)
 // Upper brick screen and exposed concrete seam in the later walk (04.01).
 brick(face-.18,9.42,mid,.36,3.02,span-.28)
 wall(white,cx,11.13,mid,width+.28,.4,span+.26)
 wall(shade,cx-.47,9.64,mid,width-.98,2.92,span-1.84)
 for(const s of [-1,1]){
  const a=mid+s*span/2
  for(let i=0;i<7;i++){
   const u=face-1.43-i*2.54
   glass(u,9.48,a-.61*s,2.23,2.41,.12)
   wall(white,u+1.22,9.48,a-.27*s,.21,2.94,.54)
  }
 }
 block(cx,mid,width,span,2.89,8.44)
 for(let dir of [1,-1]){
  const z=dir>0?south:north
  brick(face-.78,5.81,z-dir*.31,1.58,3.55,.37)
  fins(face-4.65,z-dir*.98,5.93,11,dir)
  for(let x of [face-1.64,face-7.83,west+.2]){
   wall(white,x,5.82,z-dir*.46,.31,3.75,1.12)
  }
  for(let i=0;i<4;i++){
   const x=west+1.48+i*2.53
   glass(x,5.81,z-dir*.88,2.46,3.37,.18)
   strip(iron,x,5.81,z-dir*.74,.07,3.46,.08)
   strip(iron,x,6.82,z-dir*.74,2.51,.095,.09)
   rail(x,4.04,z-dir*.21,2.52)
  }
 }
 for(let i=0;i<5;i++){
  const z=mid+(i-2)*3.3
  glass(west+.04,5.85,z,.19,2.34,2.85)
  strip(iron,west-.083,5.85,z,.063,2.4,.061)
  brick(west+.01,1.93,z,.14,3.74,3.27)
  glass(west-.073,1.96,z,.1,1.98,2.7)
 }
 panel(face+.035,5.81,south-5.39,7.58,2.17,(c,w,h)=>{
  c.textBaseline='middle'
  c.shadowColor='#271318';c.shadowOffsetX=3;c.shadowOffsetY=5;c.shadowBlur=4
  c.fillStyle='#fff5e6'
  for(const [k,text] of ['Academic Building-5','স্থাপত্য বিভাগ','Department of Architecture'].entries()){
   c.font=k===1?'68px Bangla':'52px Arial, sans-serif'
   c.fillText(text,12,h*(.17+k*.337),w*.95)
  }
 },east)
 for(let z of [-69.6,-75.05,-80.48,-84.66]){
  rod(iron,[face,11.18,z],[face+.57,11.33,z],.027)
  box(iron,face+.57,11.34,z,.12,.19,.29,0,0,.54)
  strip(0xffefd4,face+.491,11.27,z,.051,.135,.24,0,0,.54)
 }
 // Square tree pits on the tiled forecourt and a red hooded waste bin.
 for(let z of planters){
  for(let side of [-1,1]){
   brick(palmX+side*.86,.249,z,.16,.39,1.87)
   brick(palmX,.249,z+side*.86,1.58,.39,.16)
  }
  box(0x503930,palmX,.265,z,1.6,.19,1.6)
  block(palmX,z,1.87,1.87,.44)
 }
 const bx=palmX+1.23,bz=planters[0]+.88
 add(round,0xcf1628,bx,.479,bz,.318,.82,.318)
 add(round,0xeb182b,bx,.91,bz,.312,.56,.31,east)
 box(0x2e2020,bx,.895,bz+.289,.428,.171,.055)
 kit.label(bx,.573,bz+.326,.433,.145,'RUET','white')
 kit.label(bx,.424,bz+.326,.45,.091,'KEEP CLEAN','white')
 block(bx,bz,.64,.64,1.23)
 shadeSpots.push([cx,mid,33,27],[face-3.6,mid,18,27])
 stairs()
 gallery()

 // Two switchbacks, with the half landings and three high posts on the
 // lawn side. Both return landings meet the building at the floor slabs.
 function stairs(){
  const x=-59.69,back=north-.44,front=north-4.55,run=2.94
  const z=(back+front)/2
  for(let side of [-1,0,1])pier(x+side*.92,front-.59,.27,.28,9.08)
  for(let k=0;k<4;k++){
   const y=k*level/2,s=k%2?1:-1,u=x+s*.945
   const landing=s===1?back:front
   for(let i=0;i<11;i++){
    wall(shade,u,y+(i+1)*level/22-.075,z+(i-5)*s*run/11,1.8,.15,run/11+.014)
   }
   const slope=-s*Math.atan2(level/2,run),length=Math.hypot(level/2,run)
   wall(white,u,y+level/4-.125,z,1.86,.24,length,slope)
   wall(white,u+s*.86,y+level/4+.336,z,.17,.99,length,slope)
   strip(iron,u-s*.81,y+level/4+.95,z,.062,.061,length,slope)
   for(let j=-2;j<=2;j++)strip(iron,u-s*.81,y+level/4+j*level/8+.47,z+s*j*run/4,.048,.94,.048)
   wall(white,x,y+level/2-.13,landing,3.88,.26,1.29)
   if(s<0)rail(x,y+level/2,landing-.57,3.68)
   else rail(x-.91,y+level/2,landing+.51,1.8)
   for(let side of [-1,1])wall(white,x+side*1.84,y+level/2+.33,landing,.18,.87,1.32)
  }
  block(x,z,3.88,5.41,8.02)
  const pitch=.09
  box(0x49565f,x,8.96,z,4.8,.126,6.48,pitch)
  for(let i=-9;i<=9;i++)strip(0x63717c,x+i*.253,9.039,z,.044,.042,6.5,pitch)
  for(let i=-2;i<=2;i++)strip(iron,x,8.82-i*.122,z+i*1.36,4.78,.12,.07)
  for(let s of [-1,1])rod(iron,[x+s*1.8,8.83,z-2.7],[x+s*1.8,8.31,back],.033)
  shadeSpots.push([x,z,7.8,10])
 }

 // Keep the 4 m passage at z=-93 open beneath the continuous studio wing.
 function gallery(){
  const end=-110.43,w=arcade-west,d=north-end,x=west+w/2,z=(end+north)/2
  for(const y of [level,roof]){
   wall(white,x,y,z,w+.24,.31,d)
   block(x,z,w,d,.31,y-.155)
  }
  wall(white,x,roof+.32,z,w+.24,.4,d)
  wall(0xb7b5af,x,roof+.525,z,w-.26,.018,d)
  wall(shade,west+2.48,5.77,z,4.96,3.6,d)
  block(west+2.48,z,4.96,d,3.6,4.04)
  for(const [a,b] of [[north,-90.65],[-95.35,end]]){
   const m=(a+b)/2
   wall(shade,west+2.48,1.88,m,4.96,3.76,a-b)
   block(west+2.48,m,4.96,a-b,3.76)
   box(0xb0a397,arcade-1.49,.035,m,3,.135,a-b)
   brick(arcade-.05,.071,m,.22,.15,a-b)
  }
  const posts=[north-.32,-88.19,-90.47,-95.57,-98.02,-100.47,-102.92,-105.37,-107.82,end+.21]
  for(const [i,a] of posts.entries()){
   add(round,white,arcade-.25,3.89,a,.213,7.79,.213)
   block(arcade-.25,a,.43,.43,7.82)
   wall(white,arcade-3,3.89,a,.266,7.76,.28)
   wall(white,arcade-1.57,7.53,a,3.08,.36,.26)
   if(i===0)continue
   const gap=posts[i-1]-a,m=a+gap/2
   rail(arcade-.56,level+.15,m,gap,true)
   for(let f=0;f<2;f++){
    if(i===3&&!f)continue
    const y=f*level
    brick(arcade-3.036,y+1.93,m,.17,3.65,gap-.22)
    glass(arcade-2.912,y+1.78,m,.114,2.79,gap-.53)
    strip(iron,arcade-2.84,y+1.78,m,.07,2.83,.07)
    strip(iron,arcade-2.84,y+2.64,m,.07,.093,gap-.46)
    glass(west+.01,y+1.78,m,.14,2.64,gap-.42)
    for(let j of [-1,1])brick(west-.13,y+1.86,m+j*gap*.27,.81,3.46,.23,0,.21)
    if(!f&&i%3!==1){
     brick(arcade-.76,.32,m,.47,.51,gap-.4)
     block(arcade-.76,m,.47,gap-.4,.58)
    }
   }
  }
  shadeSpots.push([x,z,14,d*1.6])
 }
}
