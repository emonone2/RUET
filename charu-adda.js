// Charu Adda, the student canteen on Hall Road, after the user's photographs:
// one wide galvanised canopy on steel columns that branch like trees, container
// shops along the back, a two-storey kiosk and a sandy garden by the footpath.
import * as T from 'three'
import {hallOffset} from './hall-district.js'
const {PI,atan,cos,sin,min,max}=Math
const steel=0xc6bfb2,sheet=0xaab0b0,dim=0x858c8c,floor=0xcfd0cc,granite=0x4d5358,slab=0x6d7478,sand=0xe0cba6,ink=0x2a2e31
const west=-PI/2,high=.3
export const adda={x:-29.95,z:-289.4,w:10.5,d:20.4,west:-35.2,east:-24.7,north:-299.6,south:-279.2}
// The two ways in from the footpath: their near and far side and front edge.
const ramps=[[-297.2,-292.3,-40.9],[-286.7,-281.8,-38.05]]
const court={west:-35.6,east:-24.9,north:-278.3,south:-270.7}
const canopy={west:-37.1,east:-24.6,north:-300.2,south:-278.6}
const under=x=>5.55+(canopy.east-x)*.07

export function addaHeight(x,z){
 const {west,east,north,south}=adda
 if(x>=west&&x<=east&&z>=north&&z<=south)return high
 if(x>=west+6&&x<=east&&z>south&&z<south+.45)return high/2
 for(const [a,b,front] of ramps)if(z>=a&&z<=b&&x<west&&x>front)return x<front+.45?high/2:high
 return 0
}
// Where a branch would come out below the roof.
export const underCanopy=(x,y,z)=>x>canopy.west-.3&&x<canopy.east&&z>canopy.north&&z<canopy.south+.3&&y<7
export const nearAdda=(x,z)=>x>-41.9&&x<-24&&z>-300.8&&z<-269.9
// Inner edge of the brick footpath, which follows the bend in the road.
const verge=z=>{const t=min(1,max(0,(z+299)/16));return hallOffset+9+5*t*t*(3-2*t)+5.05}

const tables=[[-32.3,-297.7],[-33.2,-287.7],[-30.3,-284.3],[-30.4,-280.9]]
const chairs=[[0,.82],[2.1,.85],[4.2,.8]]
// People at the tables and on the granite: x, seat height, z, facing, shirt.
export const addaSeats=[]
for(const [i,[x,z]] of tables.entries())for(const [j,[a,r]] of chairs.entries()){
 const q=a+i*1.3
 if((i+j)%4!==3)addaSeats.push([x+r*sin(q),high+.45,z+r*cos(q),q+PI,[0x2b5a55,0x23262e,0x8a3a35,0x47608a,0x6b6f58,0x33415f][(i*3+j)%6]])
}
addaSeats.push([-34.35,high+.52,-290.2,west,0x2c6b62],[-34.35,high+.52,-289.3,west,0x5a3b4d],[-31.05,high+.52,-296.1,PI/2,0x30343c])

export function charuAdda(kit,strip){
 const {box,add,rod,cyl,round,block,label,panel,leaf,finish,shadeSpots}=kit,sides=[-1,1]
 const slope=.07,tilt=-atan(slope),cx=(canopy.west+canopy.east)/2,cw=canopy.east-canopy.west,cz=(canopy.north+canopy.south)/2,cd=canopy.south-canopy.north
 const flat=(c,a,b,n,s,y,h=.1)=>add(finish.render,c,(a+b)/2,y-h/2,(n+s)/2,b-a,h,s-n)

 // Soil between the footpath and the floor, and round the open court.
 for(let z=-300.5;z<-270.2;z+=.5)flat(sand,verge(z+.25)-.45,z<-279?-35:-24.4,z,z+.5,.03,.06)
 // Polished floor with a darker rim, and two broad ways in with a low step.
 const {west:w0,east:e0,north:n0,south:s0}=adda
 flat(0x9a9d9b,w0,e0,n0,s0,high-.02,high)
 for(let i=0;i<5;i++)for(let j=0;j<10;j++){
  const a=w0+i*2.1,b=n0+j*2.04
  add(finish.marble,(i+j)%2?floor:0xc8c9c5,a+1.05,high-.01,b+1.02,2.085,.02,2.025)
 }
 flat(0xb9bcba,w0+6,e0,s0,s0+.45,high/2,high/2)
 for(const [a,b,front] of ramps){
  flat(0xa3a7a7,front+.45,w0,a,b,high-.02,high);flat(0xaeb3b4,front,front+.45,a,b,high/2,high/2)
  const l=w0-front-.45
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)add(finish.marble,(i+j)%2?floor:0xc8c9c5,front+.45+l*(i+.5)/3,high-.01,a+(b-a)*(j+.5)/2,l/3-.012,.02,(b-a)/2-.012)
 }
 shadeSpots.push([cx,cz,cw+3,cd+3])

 // Canopy: separate sheets, some of them clear, over purlins and rafters.
 const bays=9
 for(let i=0;i<bays;i++)for(let j=0;j<3;j++){
  const x=canopy.west+cw*(j+.5)/3,z=canopy.north+cd*(i+.5)/bays
  box((i*2+j*5)%7===3?0xd9e2e2:sheet,x,under(x)+.2,z,cw/3+.02,.035,cd/bays-.01,0,0,tilt)
 }
 for(let i=0;i<=108;i++){
  const z=canopy.north+i*cd/108
  strip(i%2?sheet:dim,cx,under(cx)+.165,z,cw,.045,.06,0,0,tilt)
  strip(sheet,cx,under(cx)+.24,z,cw,.045,.07,0,0,tilt)
 }
 for(let i=0;i<=9;i++){
  const x=canopy.west+.1+i*(cw-.2)/9
  box(steel,x,under(x)+.08,cz,.07,.13,cd)
 }
 const rafters=[-298.6,-295.2,-291.8,-288.4,-285,-281.4]
 for(const z of rafters)box(steel,cx,under(cx)-.07,z,cw-.3,.17,.11,0,0,tilt)
 for(const s of sides)box(dim,cx,under(cx)+.14,cz+s*cd/2,cw+.05,.2,.05,0,0,tilt)
 box(dim,canopy.west,under(canopy.west)+.14,cz,.05,.2,cd+.05)
 box(dim,canopy.east,under(canopy.east)+.14,cz,.07,.2,cd+.05)
 block(cx,cz,cw,cd,.7,5.6)

 // Steel trees. The limbs rise side by side from one foot, then fan out.
 const trees=[[-32.7,-296.4],[-33.1,-289.9],[-32.4,-283.3]]
 for(const [n,[x,z]] of trees.entries()){
  const split=n===1
  for(let k=0;k<7;k++){
   const a=k*PI*2/7+.25+n,s=split?(sin(a)<0?-1:1):0
   const foot=[x+.2*cos(a),high,z+.2*sin(a)+s*.05]
   const knee=[x+(split?.45:.36)*cos(a),split?1.5+.2*(k%3):2.35+.24*(k%3),z+.36*sin(a)+s*.35]
   const r=1.55+.75*(k%2),tip=[x+r*cos(a),0,z+r*1.12*sin(a)+s*.35]
   tip[1]=under(tip[0])-.02
   rod(steel,foot,knee,.068);rod(steel,knee,tip,.056)
   add(leaf,steel,...knee,.075,.075,.075)
   if(k%2){
    const t=.45,m=knee.map((v,i)=>v+(tip[i]-v)*t),e=[m[0]+.9*cos(a+.75),0,m[2]+.9*sin(a+.75)]
    e[1]=under(e[0])-.02
    rod(steel,m,e,.042)
   }
  }
  if(!split)add(round,steel,x,1.42,z,.4,.09,.4);add(round,0xe9e6de,x,high+.35,z,.3,.7,.3)
  for(const u of sides)box(steel,x+u*1.9,under(x+u*1.9)-.06,z,.1,.12,5)
  // Dark granite seat with sloping backs round the foot.
  const seat=(a,b,w,d)=>{box(granite,a,high+.2,b,w,.4,d);add(finish.marble,slab,a,high+.44,b,w+.08,.08,d+.08)}
  seat(x+.95,z,.75,3.4);seat(x-.95,z,.75,3.4);seat(x,z+1.35,1.15,.7);seat(x,z-1.35,1.15,.7)
  for(const u of sides)box(granite,x+u*.5,high+.72,z,.12,.62,2.5,0,0,u*-.32)
  block(x,z,2.75,3.5,1.1+high)
 }
 // Plain posts at the back, hidden behind the shops.
 for(const z of rafters){rod(steel,[-24.85,0,z],[-24.85,under(-24.85),z],.07);block(-24.85,z,.16,.16,5.4)}

 // Tube lights under the purlins and round lamps hanging below them.
 for(const [x,z,turn] of [[-35.9,-298.6,1],[-34.6,-292.9,0],[-31,-298.2,1],[-29.4,-293.7,0],[-35.4,-286.4,0],[-30.2,-288.4,1],[-35.7,-280.3,1],[-29.6,-281.9,0],[-28.7,-297.2,0]]){
  const y=under(x)-.34
  box(0xfff5cf,x,y,z,turn?.07:1.35,.06,turn?1.35:.07)
  strip(ink,x,y+.19,z,.02,.32,.02)
 }
 for(const [x,z] of [[-34.9,-295.2],[-31.4,-292.2],[-30.6,-286.3],[-34.8,-283.4]]){
  const y=under(x)-.75
  strip(ink,x,y+.38,z,.015,.76,.015);add(round,0xe8e6dc,x,y+.08,z,.17,.06,.17);box(0xfff2b8,x,y,z,.2,.1,.2)
 }

 // One real light at night, so the roof, the shops and the people are lit too.
 if(!kit.lite){
  const lit=new T.PointLight(0xfff3dc,0,19,1);lit.name='Canteen light';lit.position.set(-32.2,3.9,-289.3);kit.scene.add(lit)
 }

 // A shipping container: ribbed sides, corner posts and a flat lid.
 function container(c,edge,x,z,w,d,h){
  box(c,x,high+h/2,z,w,h,d)
  const n=Math.round(d/.2),m=Math.round(w/.2)
  for(let i=0;i<n;i++)for(const s of sides)strip(i%2?c:edge,x+s*(w/2+.02),high+h/2,z-d/2+(i+.5)*d/n,.045,h-.24,.1)
  for(let i=0;i<m;i++)for(const s of sides)strip(i%2?c:edge,x-w/2+(i+.5)*w/m,high+h/2,z+s*(d/2+.02),.1,h-.24,.045)
  for(const s of sides)for(const t of sides)box(edge,x+s*w/2,high+h/2,z+t*d/2,.13,h+.04,.13)
  for(const y of [.07,h-.05]){for(const s of sides){box(edge,x+s*w/2,high+y,z,.12,.13,d);box(edge,x,high+y,z+s*d/2,w,.13,.12)}}
  block(x,z,w+.1,d+.1,h+high)
 }
 const face=-27.35
 container(0x1f7a4a,0x176039,-26.15,-295.75,2.4,5.8,2.5)
 panel(face-.13,2.62,-295.75,5.1,.52,(c,w,h)=>{
  c.fillStyle='#c3232a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.ellipse(w*.05,h/2,h*.42,h*.3,0,0,7);c.fill()
  c.fillStyle='#c3232a';c.fillRect(w*.03,h*.44,w*.04,h*.12)
  c.fillStyle='#fff6e6';c.textBaseline='middle';c.font='bold '+h*.6+'px UI';c.fillText('LIVE BITE BAKERY & FAST-FOOD',w*.095,h*.54,w*.89)
 },west)
 box(0x8d171d,face-.08,2.62,-295.75,.05,.58,5.2)
 // Its serving hatch, with a lit shelf behind.
 box(0x202a26,face-.03,1.55,-294.4,.08,1,1.9);box(0xfff5cf,face-.08,1.96,-294.4,.03,.07,1.7);box(0xd9d6cb,face-.2,1.04,-294.4,.42,.06,2)
 for(let i=0;i<8;i++)add(cyl,[0xc23b2c,0xe0ad4a,0xe9e2cd,0x3c7a4a][i%4],face-.2,1.17,-295.15+i*.21,.055,.2,.055)
 container(0xd39a2b,0xb37d1d,-26.15,-289.95,2.4,4.6,2.5)
 panel(face-.13,2.86,-290.2,3.1,.86,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#5b2c91');g.addColorStop(1,'#35185e');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#fff';c.font='bold '+h*.3+'px UI';c.fillText('AI Powered',w*.06,h*.42);c.font=h*.17+'px UI';c.fillText('campus store',w*.06,h*.68)
  c.fillStyle='#ffc857';c.fillRect(w*.06,h*.78,w*.3,h*.06)
  for(const [x,k] of [[.62,'#e0a07a'],[.74,'#c98763']]){c.fillStyle=k;c.beginPath();c.arc(w*x,h*.4,h*.13,0,7);c.fill();c.fillStyle='#1b1030';c.fillRect(w*x-h*.17,h*.54,h*.34,h*.46)}
  c.fillStyle='#fff';c.fillRect(w*.85,h*.1,w*.11,h*.24);c.fillRect(w*.85,h*.66,w*.11,h*.2)
 },west)
 box(0x2b1450,face-.08,2.86,-290.2,.05,.92,3.18)
 // The blue shop at the north end stands sideways.
 container(0x2a5f9e,0x204b80,-29.1,-299.05,2.6,.9,2.1)

 // Red standee and drinks fridge between the yellow shop and the kiosk.
 box(0xb21f28,-27.6,high+.95,-287.1,.5,1.9,.62)
 panel(-27.86,high+1,-287.1,.52,1.7,(c,w,h)=>{
  c.fillStyle='#c81f2b';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font='bold '+w*.24+'px UI';c.fillText('COLD',w/2,h*.14);c.fillText('DRINKS',w/2,h*.23,w*.9)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=['#f3b33d','#6d2015','#3c8a4d','#e9e4d8'][(i+j*2)%4];c.fillRect(w*(.12+.2*i),h*(.3+.165*j),w*.13,h*.12)}
 },west);block(-27.6,-287.1,.55,.65,2.2)

 // Two-storey kiosk.
 const k={x:-26.55,z:-282.75,w:3.4,d:5.3},front=k.x-k.w/2,deck=2.95
 box(0x5b6166,k.x+k.w/2-.06,high+1.3,k.z,.12,2.6,k.d)
 for(const s of sides)box(0x6a7074,k.x+.4,high+1.3,k.z+s*(k.d/2-.05),k.w-.8,2.6,.1)
 for(const s of sides)for(const x of [front+.06,k.x+k.w/2-.06])box(ink,x,2.72,k.z+s*(k.d/2-.05),.11,4.85,.11)
 box(0x3b4044,k.x-.2,deck,k.z,k.w+.5,.14,k.d+.2);box(ink,front-.42,deck,k.z,.08,.24,k.d+.24)
 box(0xfff5cf,k.x+.2,deck-.12,k.z,.5,.05,k.d-.9);box(0xfff5cf,front+.05,deck-.13,k.z,.07,.05,k.d-.5)
 // Wooden frame, goods on lit shelves and the glass counters.
 for(const s of sides)box(0xa9713a,front+.2,high+1.25,k.z+s*(k.d/2-.2),.12,2.4,.18)
 const goods=[0xd8342c,0xf0b93a,0x3f8f4d,0xe9e2cd,0x2d6bb0,0xe4761f,0x7b3a22]
 for(let j=0;j<4;j++){
  box(0xb98a55,k.x+k.w/2-.36,high+.75+j*.45,k.z,.46,.04,k.d-.3)
  for(let i=0;i<22;i++)box(goods[(i*3+j*2)%7],k.x+k.w/2-.38,high+.9+j*.45,k.z-k.d/2+.4+i*.215,.2,.19+.08*((i+j)%3),.15)
 }
 box(0x8f5f31,front+.35,high+.42,k.z+.35,.6,.84,k.d-1.2);box(0xe7e3d7,front+.33,high+.87,k.z+.35,.72,.06,k.d-1.15)
 for(let i=0;i<3;i++){
  const z=k.z-1.1+i*1.3
  kit.vehicleWindow(front+.35,high+1.13,z,.5,.46,1.12);box(0xfff5cf,front+.36,high+1.33,z,.3,.025,1);box(steel,front+.35,high+1.375,z,.54,.03,1.16)
  for(let j=0;j<6;j++)add(leaf,[0xc98d45,0xe0b069,0xa65b2b][j%3],front+.35,high+.97,z-.42+j*.17,.08,.05,.07)
 }
 block(k.x,k.z,k.w,k.d,5.1)
 // Railing with the round green light, then the name under a small roof.
 for(let i=0;i<5;i++)box(0xb9bdbd,front-.4,deck+.22+i*.21,k.z,.035,.035,k.d+.2)
 for(let i=0;i<=5;i++)box(0xb9bdbd,front-.4,deck+.58,k.z-k.d/2+i*k.d/5,.045,1.05,.045)
 for(const s of sides)for(let i=0;i<4;i++)box(0xb9bdbd,k.x-.2,deck+.3+i*.26,k.z+s*(k.d/2+.08),k.w+.4,.035,.035)
 add(round,0x1a8f52,front-.47,deck+.55,k.z-.7,.46,.08,.46,0,0,PI/2)
 panel(front-.52,deck+.55,k.z-.7,.84,.84,(c,w,h)=>{
  c.fillStyle='#38e08c';c.beginPath();c.arc(w/2,h/2,w*.49,0,7);c.fill();c.fillStyle='#0f8f52';c.beginPath();c.arc(w/2,h/2,w*.42,0,7);c.fill()
  c.strokeStyle='#eafff2';c.lineWidth=w*.07;c.lineCap='round';c.beginPath();c.arc(w*.5,h*.5,w*.23,.8,5.5);c.stroke()
  c.fillStyle='#eafff2';c.beginPath();c.ellipse(w*.6,h*.36,w*.13,h*.06,-.7,0,7);c.fill()
 },west)
 for(const [x,z] of [[k.x+.2,k.z-1.3],[k.x+.3,k.z+1.2]]){add(cyl,0x8c5a34,x,deck+.72,z,.42,.04,.42);add(cyl,ink,x,deck+.4,z,.04,.65,.04)}
 box(0x1d2a27,front-.1,4.67,k.z,.12,.8,k.d-.5)
 panel(front-.17,4.67,k.z,k.d-.56,.74,(c,w,h)=>{
  c.fillStyle='#1c2b28';c.fillRect(0,0,w,h);c.strokeStyle='#7fae8c';c.lineWidth=h*.03;c.strokeRect(h*.06,h*.06,w-h*.12,h*.88)
  c.strokeStyle='#8fd6a4';c.lineWidth=h*.07;c.beginPath();c.arc(w*.12,h*.42,h*.2,.8,5.5);c.stroke()
  c.fillStyle='#e6efe4';c.textBaseline='middle';c.font='bold '+h*.56+'px UI';c.fillText('Charu Adda',w*.2,h*.42,w*.72)
  c.font=h*.17+'px UI';c.fillStyle='#a9c4b1';c.fillText('TEA  •  SNACKS  •  CONVERSATION',w*.2,h*.8,w*.7)
 },west)
 box(0x6f777a,k.x-.25,5.24,k.z,k.w+1.1,.06,k.d+.9,0,0,.09)
 for(let i=0;i<20;i++)strip(dim,k.x-.25,5.29,k.z-k.d/2-.35+i*.315,k.w+1.1,.03,.05,0,0,.09)

 // White counter with posters, and a purple box beside it.
 box(0xe9e6dc,-34.62,high+.42,-296,.42,.84,2.9);box(0xf6f4ec,-34.62,high+.87,-296,.56,.06,3);block(-34.62,-296,.55,3,.95+high)
 panel(-34.85,high+.45,-296,2.7,.66,(c,w,h)=>{
  c.fillStyle='#f1eee4';c.fillRect(0,0,w,h)
  c.fillStyle='#7b3f8f';c.beginPath();c.arc(w*.14,h*.4,h*.22,0,7);c.fill();c.fillStyle='#e8b796';c.beginPath();c.arc(w*.14,h*.46,h*.13,0,7);c.fill()
  c.fillStyle='#e6c02f';c.fillRect(w*.42,h*.1,w*.26,h*.72);c.fillStyle='#7a3b18';c.beginPath();c.arc(w*.5,h*.5,h*.19,0,7);c.fill();c.fillStyle='#b72a22';c.fillRect(w*.58,h*.2,w*.08,h*.45)
  c.fillStyle='#39434a';c.font=h*.13+'px UI';c.fillText('fresh  juice',w*.05,h*.86);c.fillText('burger',w*.77,h*.4)
 },west)
 box(0x6a3fa0,-34.62,high+.45,-294.2,.5,.9,.5);block(-34.62,-294.2,.5,.5,.9+high)

 // Plastic tables and chairs.
 const chair=(c,x,z,a,y=high)=>{
  const s=sin(a),q=cos(a)
  box(c,x,y+.43,z,.44,.05,.44,0,a);box(c,x+s*.21,y+.68,z+q*.21,.42,.46,.04,0,a)
  for(const u of sides){
   for(const v of sides)strip(c,x+.18*(u*q+v*s),y+.21,z+.18*(v*q-u*s),.045,.43,.045,0,a)
   strip(c,x+.22*u*q,y+.63,z-.22*u*s,.04,.04,.4,0,a)
  }
 }
 const seats=[0xd9772b,0xb3261e,0x7a4a2c,0xc85f22]
 for(const [i,[x,z]] of tables.entries()){
  add(round,[0xf0ece0,0xb3261e,0xd9d4c4,0x2f6db5][i],x,high+.74,z,.46,.045,.46);add(cyl,ink,x,high+.37,z,.045,.74,.045);add(cyl,ink,x,high+.03,z,.27,.05,.27)
  for(const [a,r] of chairs)chair(seats[i],x+r*sin(a+i*1.3),z+r*cos(a+i*1.3),a+i*1.3)
  add(cyl,0xe9e2cd,x+.12,high+.81,z,.04,.1,.04);add(cyl,0xb5612b,x-.15,high+.8,z+.1,.035,.08,.035)
  block(x,z,2,2,.95+high)
 }

 // The open court to the south, with folding tables and an umbrella.
 flat(0xb9b3a6,court.west,court.east,court.north,court.south,.09,.12)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)add(finish.marble,(i+j)%2?0xd0ccc1:0xc6c1b5,court.west+2.675*(i+.5),.095,court.north+2.533*(j+.5),2.65,.02,2.51)
 for(const [x,z,a] of [[-33.6,-276.9,.1],[-30.8,-276.5,-.2],[-33.9,-273.4,.2],[-31,-272.6,0]]){
  box(0xc9ccca,x,.86,z,.75,.035,1.5,0,a);box(0x8b8f8f,x,.83,z,.7,.03,1.44,0,a)
  for(const s of sides)for(const t of sides)rod(ink,[x+s*.28,.1,z+t*.62],[x-s*.28,.83,z+t*.5],.016)
  chair(0xb3261e,x-.85,z+.2,west,.1);chair(0xb3261e,x+.85,z-.2,PI/2,.1);block(x,z,2.05,1.5,.95)
 }
 const ux=-32.3,uz=-274.9
 rod(0xe4e1d8,[ux,.1,uz],[ux,2.75,uz],.03);add(cyl,0x9a9d9b,ux,.17,uz,.3,.14,.3);block(ux,uz,.3,.3,2)
 for(let i=0;i<8;i++){
  const a=i*PI/4+.2
  for(let j=0;j<4;j++){
   const r=.22+j*.36
   box(i%2?0xe3b02f:0xc2352b,ux+r*cos(a),2.72-.02*j-.09*j*j*.6,uz+r*sin(a),.38,.02,.17+r*.8,0,-a,-.12-.17*j)
  }
  rod(0xd8d5cb,[ux,2.35,uz],[ux+1.2*cos(a),2.36,uz+1.2*sin(a)],.009)
 }
 // Container stall under an orange signboard, open to the court.
 const ox=-26.1,oz=-273.9,face2=ox-1.15
 for(const s of sides)box(0x23569a,ox,1.25,oz+s*2.45,2.3,2.3,.1)
 box(0x8f979a,ox+1.1,1.25,oz,.1,2.3,4.9);box(0x23569a,ox,2.42,oz,2.4,.1,5);box(0x5b6166,face2+.3,.6,oz,.5,1,4.7);box(0xc9ccca,face2+.28,1.12,oz,.62,.05,4.75)
 for(let i=0;i<24;i++)strip(0xa6adaf,ox+1.03,1.3,oz-2.3+i*.2,.04,2.1,.09)
 for(let i=0;i<9;i++)box(goods[i%7],ox+.8,1.5+.45*(i%2),oz-1.9+i*.46,.25,.26,.3)
 box(0xfff5cf,ox,2.33,oz,.1,.05,2.4)
 panel(face2-.07,2.86,oz,5,.78,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f09a2c');g.addColorStop(1,'#d9661a');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#ffe2a8';for(let i=0;i<7;i++){c.beginPath();c.arc(w*(.06+i*.147),h*(i%2?.2:.8),h*.12,0,7);c.fill()}
  c.fillStyle='#4c1a08';c.textAlign='center';c.textBaseline='middle';c.font='bold '+h*.5+'px Bangla,UI';c.fillText('চারু আড্ডা • গরম চা ও নাস্তা',w/2,h*.52,w*.84)
 },west);box(0xb95714,face2-.01,2.86,oz,.08,.84,5.1)
 block(ox,oz,2.4,5,3.2)
 // Red and blue bins hanging in a frame beside the footpath.
 for(const [i,c] of [0xb52a26,0x2d5fa5].entries()){
  const z=-276.6+i*.68
  box(c,-36.8,.68,z,.52,.92,.56);box(c,-36.8,1.18,z,.58,.1,.62);box(ink,-37.07,1,z,.02,.16,.36)
 }
 for(const z of [-277.05,-275.5]){rod(ink,[-37.15,0,z],[-37.15,1.3,z],.025);rod(ink,[-36.45,0,z],[-36.45,1.3,z],.025)}
 for(const x of [-37.15,-36.45])rod(ink,[x,1.27,-277.05],[x,1.27,-275.5],.022)
 flat(0xa9a498,-37.35,-36.25,-277.25,-275.3,.14,.16);block(-36.8,-276.27,.8,1.6,1.35)

 // Cloth banners tied between bamboo.
 const banner=(x,z,w,h,y,paint)=>{
  for(const s of sides){rod(0x9c7f4e,[x+.04,0,z+s*(w/2+.06)],[x+.04,y+h/2+.25,z+s*(w/2+.06)],.03)}
  box(0xd8dbe0,x+.02,y,z,.015,h,w);panel(x-.02,y,z,w,h,paint,west);block(x+.02,z,.12,w,y+h/2)
 }
 banner(-38.6,-298.75,2.1,1.15,2.05,(c,w,h)=>{
  c.fillStyle='#17181b';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#f2f2ee';c.font='bold '+h*.27+'px UI';c.fillText('THERMA',w/2,h*.37);c.fillText('FORGE',w/2,h*.63)
  c.fillStyle='#e4572e';c.fillRect(w*.47,h*.13,w*.05,h*.52);c.fillStyle='#b9babb';c.font=h*.09+'px UI';c.fillText('DEPARTMENT TECH FEST',w/2,h*.8)
 })
 banner(-36.9,-280.45,2.3,1.4,1.75,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a9c3df');g.addColorStop(.45,'#eef1f2');g.addColorStop(1,'#c9d3da');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#c4272d';c.font='bold '+h*.12+'px UI';c.fillText('RUET DC',w*.3,h*.2);c.fillStyle='#22262d'
  c.font='bold '+h*.13+'px UI';c.fillText('SEARCH FOR',w*.27,h*.38);c.font='bold '+h*.2+'px UI';c.fillText('DEBATERS',w*.22,h*.58)
  for(let i=0;i<6;i++){const x=w*(.14+i*.145),y=h*(.72+.02*(i%2));c.fillStyle=['#c99a33','#3e5f7c','#8a3a35','#4a4f55','#b0702f','#2f4a43'][i];c.beginPath();c.arc(x,y,h*.022,0,7);c.fill();c.fillRect(x-h*.022,y+h*.02,h*.044,h*.12)}
 })
}

// The garden. Runs inside the planting, with its own random numbers.
export function addaGarden({add,wood,rod,spray,frond,block,growTree,growShrub,quaternion,rand,label,box,panel}){
 growTree(-38.5,-288.2,1.42,'marked')
 growTree(-37.1,-278.1,1.05,'marked')
 // Menu board tied to the southern trunk.
 box(0xe9e6dc,-37.55,1.9,-278.1,.04,1.7,.8)
 panel(-37.58,1.9,-278.1,.78,1.66,(c,w,h)=>{
  c.fillStyle='#f7f3e8';c.fillRect(0,0,w,h);c.fillStyle='#8a2b1c';c.textAlign='center';c.font='bold '+h*.07+'px UI';c.fillText('MENU',w/2,h*.09)
  for(let i=0;i<5;i++){const y=h*(.2+i*.165);c.fillStyle=['#b5482a','#d58b2a','#7d3a22','#c23b2c','#5b7a35'][i];c.beginPath();c.arc(w*(i%2?.74:.26),y,w*.16,0,7);c.fill();c.fillStyle='#4a4038';for(let j=0;j<3;j++)c.fillRect(w*(i%2?.12:.52),y-h*.035+j*h*.03,w*.32,h*.012)}
 },west)
 const green=[0x4f8a35,0x6d9a3c,0x86a83e,0x3f7434]
 const fern=(x,z,s)=>{
  for(let j=0;j<9;j++){
   const a=j*2.4+x*3,span=s*(.8+.4*rand())
   add(frond,green[j%4],x,.12+.1*s,z,span,span*.8,.6*s,quaternion(...euler(.15*sin(a),-a,.75-.05*j)))
  }
 }
 const sapling=(x,z,h)=>{
  wood(0x7a634a,[x,0,z],[x+.08,h*.8,z],.022);rod(0xc79a5a,[x+.12,0,z],[x+.05,h*.62,z],.02)
  for(let j=0;j<8;j++){const a=j*2.4,y=h*(.5+.06*j);add(spray,green[(j+1)%4],x+.22*cos(a),y,z+.22*sin(a),.62,.55,.4,-.2,PI/2-a,j)}
 }
 // Centre bed, then the two outer beds. Leave the ways in clear.
 for(const [x,z,s] of [[-38.1,-290.6,1.1],[-36.4,-291.5,.9],[-36.1,-287.3,1.2],[-38.4,-287.2,.8],[-37.7,-298,1],[-39.6,-299.6,1.2],[-36.3,-299.3,.9],[-36.1,-281.1,1],[-37,-279.6,.9]])fern(x,z,s)
 for(const [x,z,h] of [[-39.1,-289.7,1.5],[-37,-290.2,1.8],[-36.3,-289,1.3],[-36.2,-298.3,2.1],[-40.4,-298.2,1.6],[-35.8,-280.6,1.5]])sapling(x,z,h)
 for(const [i,[x,z,h]] of [[-35.8,-290.4,.7],[-36,-288.1,.8],[-37.6,-291.7,.5],[-39.6,-300,1.4],[-38.2,-299.8,1.7],[-41,-299.3,1.1],[-37.4,-297.6,.6],[-36.4,-278.6,.7],[-25.6,-278.75,.9],[-36.4,-272.2,.8],[-36.9,-273.6,.5]].entries())growShrub(x,z,h,.3+h*.2,green[i%4])
 // Fallen leaves on the sand.
 for(let i=0;i<110;i++){
  const x=-40+rand()*4.6,z=-300+rand()*29
  if(addaHeight(x,z)||x<verge(z)+.1)continue
  add(spray,[0x9b7a43,0x7f5e33,0xb08d4c][i%3],x,.05,z,.12,.12,.1,-PI/2,0,rand()*6)
 }
}
function euler(x,y,z){
 const a=cos(x/2),b=cos(y/2),c=cos(z/2),d=sin(x/2),e=sin(y/2),f=sin(z/2)
 return [d*b*c+a*e*f,a*e*c-d*b*f,a*b*f-d*e*c,a*b*c+d*e*f]
}
