// Pond side of Academic Building 4, through to the fork in V05.11 / V06.01.
// +X is the pond bank, -X is the side with the screened corridors.
import {ceLab,civilLane,laneBuildings} from './layout.js'
import {car,motorcycle} from './street.js'

const white=0xf1efe5,iron=0x414546,oxblood=0x994235,red=0xb94f40,concrete=0xb6afa4
const east=Math.PI/2

function civilFront(kit){
 const {box,label,block,panel,rod,add,round,finish}=kit
 const g=ceLab.gate
 // Four lines of raised metal letters on the southeast end wall.
 box(white,g+.06,4.41,-144.65,.17,2.1,5.98)
 for(const [i,s] of ['একাডেমিক ভবন - ৪','Academic Building - 4','পুরকৌশল বিভাগ','Department of Civil Engineering'].entries()){
  const h=5.15-.48*i,w=[3,3.63,2.44,5.56][i]
  label(g+.16,h-.038,-144.61,w,.46,s,'#433b35',east)
  label(g+.18,h,-144.65,w,.46,s,'#fef6df',east)
 }
 for(let i=0;i<6;i++)box(iron,g+.1,3.47,-142.12-i*.97,.16,.117,.82)
 // Low sign wall and its stepped flower trough sit south of the gate.
 const z=-149.29
 box(white,g+.19,1.02,z,.46,1.93,4.18)
 for(const y of [.13,.44,1.93])box(white,g+.25,y,z,.58,.135,4.25)
 for(const j of [-1,0,1])box(oxblood,g+.44,.28,z+j*1.38,.1,.16,1.27)
 panel(g+.44,1.43,z,4.05,.63,(c,w,h)=>{
  c.font='italic bold '+h*.66+'px Georgia,serif'
  c.textAlign='center';c.textBaseline='middle'
  c.translate(0,h*.03);c.rotate(-.018)
  c.shadowColor='#88746a';c.shadowOffsetY=3
  c.fillStyle='#231d20';c.fillText('Department of Civil Engineering',w/2,h*.5,w*.98)
 },east)
 box(white,g+.64,.58,z,.58,.31,4.19)
 box(0x624939,g+.64,.738,z,.34,.04,4.03)
 block(g+.43,z,1.06,4.18,2)
 for(let i=0;i<18;i++)for(let j=-1;j<=1;j++)
  add(kit.leaf,[0x5c802a,0x9ab745,0xd4ca62][i%3],g+.67,.9+.04*Math.sin(i),z-1.97+i*.23,.076,.213,.065,j*.69,.5,i)
 for(let i=0;i<4;i++)motorcycle(kit,-53.4-i*1.57,-146.47,.17,i%2?red:iron,i<2)
 motorcycle(kit,g+.68,-143.66,.12,0x8c1917)
 add(round,0x2460ac,g+.6,.53,-146.41,.31,1,.31)
 box(0x173a61,g+.6,1,-146.41,.61,.09,.61)
 block(g+.6,-146.41,.62,.61,1.04)
 // Bare earth lane along the return and the parking opposite the sign.
 add(finish.render,0xcbaa89,-61,.014,-137.4,22.3,.041,2.7)
 for(const [i,color] of [0x2b2a32,white,0x445054].entries())
  car(kit,-55.3-i*3.22,-132.85,-.25,color)
 car(kit,-41.72,-143.4,-.5,0x252a33)
 for(let i=0;i<2;i++)motorcycle(kit,-41.7-i*1.35,-157.15,.56,i?red:iron)
 // Raised brick tree seat, green metal cages and lamp poles behind the gate.
 for(const s of [-1,1]){
  box(red,-41.9+s*1.75,.27,-150.35,.33,.54,3.8)
  box(red,-41.9,.27,-150.35+s*1.75,3.4,.54,.32)
  box(0x985640,-41.9+s*1.75,.57,-150.35,.49,.1,3.99)
  box(0x985640,-41.9,.57,-150.35+s*1.75,3.48,.1,.49)
  rod(0xc2bdb1,[-44.7+s*.46,0,-149],[-44.7+s*.46,7.8,-149],.047)
 }
 block(-41.9,-150.35,3.95,3.95,.62)
 for(const [x,a,h] of [[-44.5,-156.75,1.41],[-45.9,-157.8,.61]]){
  for(const s of [-1,1]){
   for(const t of [-1,1])box(0x407858,x+s*.41,h/2,a+t*.41,.061,h,.061)
   box(0x59976e,x+.41*s,h*.76,a,.054,.28,.91)
   box(0x59976e,x,h*.76,a+.41*s,.9,.28,.054)
  }
  block(x,a,.87,.88,h)
 }
}

// The small one-storey buildings are drawn from the same footprints as the radar.
function utilityBuildings(kit){
 const {add,finish,box,block,panel,rod,cyl}=kit
 const colors=[0xcfab6e,0x994538,0xc3cacf,0xcdab64]
 for(const [i,[,x,z,w,d]] of laneBuildings.entries()){
  const h=[3.34,3.22,3.66,2.92][i],front=z+d/2,left=x-w/2
  add(finish.render,colors[i],x,h/2,z,w,h,d)
  block(x,z,w,d,h+.3)
  box(iron,x,.15,z,w+.09,.3,d+.09)
  box(0x8d8373,x,h,z,w+.54,.18,d+.55)
  box(i===2?red:colors[i],x,h+.21,z,w+.12,.32,d+.11)
  for(const s of [-1,1]){
   box(iron,left-.03,1.71,z+s*d*.246,.1,1.29,d*.238)
   box(concrete,left-.21,2.48,z+s*d*.246,.56,.1,d*.32)
   for(let k=-3;k<=3;k++)box(0x928f80,left-.1,1.71,z+s*d*.246+k*d*.03,.038,1.32,.023)
  }
  if(i===2){
   for(let j=0;j<6;j++){
    const u=left+1.13+2.14*j
    box(0x394653,u,1.87,front,1.04,1.52,.12)
    for(let k=-3;k<=3;k++)box(iron,u+k*.14,1.87,front+.082,.03,1.54,.035)
   }
   box(concrete,x,2.99,front+.43,w+.64,.16,1.78)
   box(iron,x+6.3,1.41,front,6.34,2.82,.15)
   for(let j=0;j<36;j++)box(0xaa9472,x+3.27+j*.174,1.41,front+.11,.033,2.86,.04)
   for(let j=0;j<12;j++)box(0xaa9472,x+6.3,.19+j*.22,front+.14,6.32,.026,.038)
   for(let j=0;j<3;j++)box(white,x+3.13+j*3.2,1.52,front+.86,.22,3,.26)
   continue
  }
  box(0x714332,x-.56,1.23,front,1.23,2.46,.14)
  box(iron,x+.87,1.79,front,.85,1.02,.12)
  if(i!==0)continue
  // Yellow mural on the north end, painted south door, small water tank and ladder.
  panel(x-.56,1.23,front+.085,1.22,2.42,(c,w,h)=>{
   for(const [j,color] of ['#447d52','#e9e6cc','#292a26'].entries()){
    c.fillStyle=color;c.fillRect(j*w/3,0,w/3+1,h)
   }
   c.fillStyle='#aa332e';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w/2,h*.43);c.fill()
  })
  panel(x,1.74,z-d/2-.016,w-.07,3.19,(c,W,H)=>{
   c.scale(W/460,H/319)
   c.fillStyle='#ddbe57';c.fillRect(0,0,460,319)
   c.fillStyle='#434962';c.beginPath();c.moveTo(0,178);c.lineTo(260,129);c.lineTo(460,175);c.lineTo(460,319);c.lineTo(0,319);c.fill()
   c.fillStyle='#8e3123';c.font='bold 49px Bangla';c.fillText('গণশত্রু হাসিনা',33,78,390)
   c.strokeStyle='#e2ce9d';c.lineWidth=4
   for(let j=0;j<10;j++){c.beginPath();c.moveTo(128,181);c.lineTo(j*31-24,315);c.stroke()}
   // Small painted figures, stripes and a pair of coloured beacons.
   function oval(a,b,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(a,b,rx,ry,0,0,2*Math.PI);c.fill()
   }
   for(const [a,color] of [[171,'#c64437'],[221,'#27719b']]){
    oval(a,179,21,19,color);oval(a,186,21,7,'#8c9ea2');oval(a-6,168,8,3,'#dbd8b7')
   }
   c.lineWidth=8;c.lineCap='round'
   for(const [x,y,color] of [[113,149,'#394e37'],[284,150,'#302e34']]){
    for(const s of [-1,1]){
     c.strokeStyle=color;c.beginPath();c.moveTo(x,y+19);c.lineTo(x+s*37,y+s*17);c.stroke()
     c.beginPath();c.moveTo(x,y+43);c.lineTo(x+s*26,y+65);c.stroke()
    }
    oval(x,y+22,29,30,color);oval(x,y-12,29,24,color);oval(x,y-8,20,17,'#e2bd9c')
    for(const s of [-1,1])oval(x+s*9,y-11,7,5,'#2a3035')
    oval(x,y,10,4,'#633c35')
   }
   // Only the heading is legible. Keep the worn paint below it as strokes.
   for(let j=0;j<103;j++){
    const x=264+159*Math.abs(Math.sin(37.6*j)),y=225+j%2*25
    c.fillStyle=j%4?'#cfad996a':'#d7b6a693'
    c.fillRect(x,y+j%9,1+j%5,2+j%11)
   }
   for(let j=0;j<850;j++)oval((j*67.95)%460,(j*23.296)%319,1+j%3,.53+j%4,j%2?'#dfd9b623':'#392d3114')
  },Math.PI)
  add(finish.render,0x847963,x,h+.33,z-d/2,.15+w,.54,.17)
  for(const a of [-1,1])rod(iron,[left-.7,0,z+.19+a*.32],[left-.17,h+.6,z+.19+a*.32],.026)
  for(let k=1;k<13;k++)box(iron,left-.7+k*.041,.3*k,z+.19,.035,.034,.66)
  add(cyl,iron,x+.98,4.13,z+1,.63,1.45,.63)
  for(let j=0;j<5;j++)add(cyl,0x555459,x+.98,3.59+j*.27,z+1,.654,.042,.654)
 }
}

export function pondLane(kit){
 const {box,add,finish,block,round,cyl}=kit
 civilFront(kit)
 utilityBuildings(kit)
 const x=civilLane
 // A continuous cement surface, a dark drain against the left wall,
 // and a red brick retaining edge on the side facing the pond.
 add(finish.render,0xccc7bc,x,.014,-202.55,3.19,.044,93.4)
 for(const [from,to] of [[-159,-175],[-177,-182.4],[-186,-215.6],[-218.4,-220.2],[-221.92,-236.4]]){
  const mid=(from+to)/2,d=from-to
  box(iron,x-1.74,.037,mid,.33,.061,d)
  for(const dx of [1.57,1.93])box(0x877f74,x-dx,.087,mid,.055,.137,d)
 }
 for(const [a,b] of [[-157.18,-191.41],[-194.59,-247.31]]){
  const n=Math.ceil((a-b)/2.21),len=(a-b)/n
  for(let j=0;j<n;j++){
   const z=a-(j+.5)*len
   box(0xa85842,x+1.72,.232,z,.235,.47,len)
   box(0x916250,x+1.79,.27,z-len/2,.38,.54,.22)
   box(0xaea295,x+1.72,.48,z,.29,.066,len)
  }
  block(x+1.72,(a+b)/2,.24,a-b,.49)
 }
 for(let j=0;j<5;j++){
  const z=-198-j*2.29
  add(round,0xe4dfcb,x,.039,z,.94,.004,.94)
  add(round,0x8caba8,x,.043,z,.87,.004,.87)
  for(let k=0;k<10;k++){
   const a=k*Math.PI/5
   add(cyl,j%2?0xd69e76:0xe4d8ae,x+.53*Math.cos(a),.047,z+.53*Math.sin(a),.26,.004,.14,0,-a)
  }
  add(round,0xd8b170,x,.05,z,.22,.005,.22)
 }
}
