import * as T from 'three'
import {association,canopySign,iceCream,notices} from './cafeteria-signs.js'
import {cafe} from './layout.js'

// In facade coordinates u increases to the right (south), d towards the lawn.
const {front,axis}=cafe
const {PI,cos,sin}=Math
const mint=0xd4f4f1,shadow=0x9cb3b8,ivory=0xf3eedf
const metal=0x383337,iron=0x252126,bronze=0x685647
const step=.154,deck=5*step,flight=1.68,upper=deck+2*flight
const tread=.34,low=5.44,high=low+10*tread
const edge=4.6,apron=edge+5*.36
export function cafeteriaHeight(x,z){
 const d=front-x,u=z-axis
 if(d>apron||d< -3||u< -8.75||u>12.23)return 0
 if(d>edge)return Math.min(5,1+Math.floor((apron-d)/.36))*step
 if(d>=.61&&d<=3.69&&u>=3.97&&u<=10.32){
  if(u<low)return deck+flight
  const f=Math.min(1,(u-low)/(high-low))
  return deck+flight*(d<2.15?1+f:1-f)
 }
 return deck
}

export function cafeteria(kit){
 const {add,box,block,rod,round,finish,label,panel,shadeSpots}=kit
 const point=(u,y,d)=>[front-d,y,axis+u]
 const part=(c,u,y,d,w,h,l,...rot)=>box(c,...point(u,y,d),l,h,w,...rot)
 const slab=(g,c,u,y,d,w,h,l)=>add(g,c,...point(u,y,d),l,h,w)
 const wall=(u,y,d,w,h,l,c=mint)=>slab(finish.render,c,u,y,d,w,h,l)
 const solid=(u,d,w,l,h,y=0)=>block(front-d,axis+u,l,w,h,y)
 const bar=(c,a,b,r)=>rod(c,point(...a),point(...b),r)
 // Soft sky fill along the curved sides of the shaded piers.
 const pier=round.clone(),normals=pier.attributes.normal,tints=[]
 for(let i=0;i<normals.count;i++){
  const light=.96-.23*normals.getZ(i)-.13*normals.getX(i)
  tints.push(light,light,light)
 }
 pier.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 kit.special.set(pier,new T.MeshLambertMaterial({vertexColors:true}))
 const column=(u,d,r,h,start,c)=>add(r>.2?pier:round,c,...point(u,start+h/2,d),r,h,r)
 const text=(u,y,d,w,h,s,c)=>label(...point(u,y,d),w,h,s,c,-PI/2)
 const board=(u,y,d,w,h,paint)=>panel(...point(u,y,d),w,h,paint,-PI/2)
 shadeSpots.push([81,-21,26,36],[70,-19,13,24],[69,-14,9,9])

 // The far wing steps back from the long two-storey front. Leave a real
 // recess behind the folding grille, with a shaded staircase in the lobby.
 function mass(a,b,back,face,top,c=mint,base=0){
  const u=(a+b)/2,d=(face+back)/2
  wall(u,(base+top)/2,d,b-a,top-base,face-back,c)
  solid(u,d,b-a,face-back,top-base,base)
 }
 mass(-11.84,11.66,-16.72,-4.6,7.65)
 mass(-11.84,-8.3,-4.6,-2.45,7.65)
 mass(-8.3,-1.72,-4.6,0,8.11)
 mass(1.72,4.18,-4.6,0,8.11,0xb2cbcf)
 mass(-1.72,1.72,-4.6,0,8.11,mint,3.96)
 mass(4.18,9.31,-4.6,-1.46,7.85,shadow)
 mass(9.31,11.66,-4.6,-2.66,4.37)
 wall(-.09,7.72,-10.59,23.58,.18,12.32,0xacb9b7)
 wall(-2.06,8.05,-2.25,12.57,.12,4.63)
 for(const s of [-1,1]){
  wall(s*11.52-.09,7.98,-9.61,.23,.56,14.33)
  wall(-.09,7.91,-10.42+s*6.21,23.58,.34,.21)
 }
 // Transoms, inset glass, iron grille, middle rails and sloping sills.
 function bay(u,d,w,base){
  for(const [h,y] of [[1.54,base+1.54],[.51,base+2.762]]){
   part(iron,u,y,d+.026,w+.082,h+.069,.07)
   slab(finish.windowBox,0x574642,u,y,d+.067,w,h,.044)
   for(const s of [-1,1]){
    part(0x625454,u+s*(w/2-.021),y,d+.101,.04,h,.032)
    part(metal,u,y+s*h*.485,d+.103,w,.043,.04)
   }
   for(let j=1;j<w/.177;j++){
    const a=u-w/2+w*j/Math.ceil(w/.177)
    part(j%4?0x413a38:iron,a,y,d+.116,j%4?.015:.034,h,.02)
   }
   const n=h>1?9:3
   for(let j=1;j<n;j++)part(j===5?iron:0x403a39,u,y+h*(j/n-.5),d+.12,w,.017,.024)
   if(h>1)part(0xbacbcd,u,y-.82,d+.072,w+.118,.072,.22)
  }
 }
 for(const base of [deck,upper]){
  for(const u of [-7.08,-3.73])bay(u,0,1.66,base)
  bay(-10.01,-2.45,2.17,base)
  if(base===upper)bay(0,0,3.12,base)
  if(base===deck)bay(5.87,-1.46,2.87,base)
 }
 for(const s of [-1,1]){
  const u=s<0?-11.84:11.66
  for(let j=0;j<4;j++)for(const base of [deck,upper]){
   const d=-6.42-j*2.68
   slab(finish.windowBox,0x69565b,u+.054*s,base+1.6,d,.133,1.77,1.76)
   for(let i=-4;i<=4;i++)part(metal,u+s*.14,base+1.6,d+i*.205,.042,1.78,.024)
   part(iron,u+s*.14,base+1.76,d,.045,.062,1.77)
   wall(u+.15*s,base+2.59,d,.52,.127,2.09)
  }
 }
 for(let j=-4;j<=4;j++)for(const base of [deck,upper]){
  slab(finish.windowBox,0x705960,j*2.48,base+1.59,-16.74,1.66,1.73,.1)
  part(metal,j*2.48,base+1.59,-16.814,.051,1.75,.046)
  wall(j*2.48,base+2.58,-16.86,1.9,.116,.52)
 }
 wall(-5.03,4.51,.038,6.54,1.11,.16)
 for(const u of [-8.32,-2.06,2.13]){
  const r=u===-8.32?.294:.255
  column(u,.21,r,7.6,deck,mint)
  column(u,.21,r+.018,3.22,deck,u===2.13?ivory:0xc8e0e0)
  column(u,.21,r+.025,.28,deck,ivory)
  solid(u,.21,2*r,2*r,8.37)
 }
 // Painted skirting, cast shadows and plaster returns at the pilasters.
 part(ivory,-5,deck+.16,.033,6.42,.32,.069)
 part(ivory,2.99,deck+.16,.033,2.42,.32,.069)
 part(0x383937,-10.04,.251,-2.405,3.62,.51,.106)
 wall(-8.26,4.09,-1.14,.16,8.19,2.18)
 for(const y of [2.58,6.15]){
  slab(finish.windowBox,0x675858,-8.348,y,-1.27,.078,1.63,1.66)
  for(let i=-4;i<=4;i++)part(iron,-8.401,y,-1.27+i*.193,.03,1.61,.025)
 }
 // Broad tiled forecourt. The visible nosings and the ground camera use
 // exactly the same stair count and tread boundaries.
 for(let i=0;i<5;i++){
  const h=step*(i+1),d=apron-i*.36
  slab(finish.marble,0xf5e4ca,1.74,h/2,d-.183,20.98,h,.366)
  part(0xd5bf9f,1.74,h-.018,d+.006,21.01,.045,.046)
  part(0x877660,1.74,h-.055,d+.004,20.98,.014,.017)
 }
 slab(finish.marble,0xffefda,1.74,deck/2,.8,20.98,deck,7.6)
 slab(finish.pavers,0xbbaca0,1.61,.004,7.39,21.74,.049,2.06)
 // The passage is recessed and screened by two partially folded gates.
 wall(0,2.18,-4.56,3.44,3.56,.13,0x49372a)
 part(0xbd874b,0,3.26,-4.48,3.36,.95,.054)
 part(0xffef9f,0,3.71,-3.89,.96,.048,.27)
 wall(0,3.865,-1.98,3.48,.21,4.21,shadow)
 for(const s of [-1,1]){
  part(0x4d3930,s*1.69,2.22,-2.21,.083,2.95,4.52)
  bar(0xb39372,[s*1.46,1.72,-.63],[s*1.46,3.61,-4.32],.04)
 }
 for(let i=0;i<12;i++){
  const h=.164*(i+1)
  bar(metal,[.62,deck+h,-.86-i*.31],[.62,deck+h+.83,-.86-i*.31],.018)
  part(0x483329,0,deck+h/2,-.86-i*.31,3.11,h,.316)
  part(0x7c6043,0,deck+h,-.726-i*.31,3.11,.024,.086)
 }
 bar(0x955036,[.62,deck+.94,-.76],[.62,deck+2.86,-4.39],.049)
 solid(0,-2.53,3.39,3.82,4.11)
 function foldingGate(u,d,width,base,height,gap){
  for(const s of [-1,1]){
   const span=(width-gap)/2,n=Math.ceil(span/.163)
   for(let i=0;i<=n;i++){
    const a=u+s*(width/2-i*span/n)
    part(iron,a,base+height/2,d,.028,height,.041)
    if(i===n)continue
    for(let j=0;j<4;j++){
     const h=base+height*j/4
     for(const k of [0,1])bar(metal,[a,h+k*height/4,d],[a-s*span/n,h+(1-k)*height/4,d],.013)
    }
   }
  }
  for(let i=0;i<23;i++)part(iron,u+width*(i/22-.5),base+height+.365,d,.021,.73,.034)
  for(const y of [base+height,base+height+.72])part(metal,u,y,d,width,.062,.11)
 }
 foldingGate(0,.023,3.44,deck,2.42,1.51)
 for(let s of [-1,1])solid(s*1.25,0,.94,.11,3.9)
 // Rooftop tank, instrument mast and stays.
 column(6,-5.29,.82,1.19,7.68,0x595854)
 for(let j=0;j<6;j++)column(6,-5.29,.856,.059,7.88+.16*j,metal)
 for(let i=0;i<2;i++)bar(i?0xad3744:ivory,[-.8,7.91+i*2.46,-5.8],[-.8,10.38+i*2.46,-5.8],.028)
 for(let j=0;j<12;j++)bar(iron,[-.84,9.12+.311*j,-5.8],[-.71,9.12+.311*j,-5.8],.014)
 for(let s of [-1,1])bar(0x6e797b,[-.8,11.6,-5.8],[-.8+2.12*s,7.82,-6.15],.007)

 // Wrap the projecting roof around the open stairwell. Its lower edge
 // continues behind the curved fascia and ends above the return flight.
 function overhang(u){
  if(u<6.45)return 2.9-13.6+Math.sqrt(13.6**2-(u-1.96)**2)
  return 2.13-.14*(u-6.45)-.095*(u-6.45)**2
 }
 const plan=new T.Shape()
 plan.moveTo(2.84,2.45)
 for(let i=0;i<=68;i++){
  const u=-2.45+i*.19
  plan.lineTo(-overhang(u),-u)
 }
 plan.lineTo(2.84,-10.47)
 plan.closePath()
 const roof=new T.ExtrudeGeometry(plan,{depth:.315,bevelEnabled:false})
 add(roof,0xc7dbdc,...point(0,7.29,0),1,1,1,-PI/2)
 // Ambient shade below the overhang and along the recessed apron.
 const shade=new T.PlaneGeometry(),fade=kit.texture(8,128,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#0b232ea1');g.addColorStop(.31,'#122e362e');g.addColorStop(1,'#122e3600')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 kit.special.set(shade,new T.MeshBasicMaterial({map:fade,transparent:true,depthWrite:false}))
 for(const [u,y,d,w,h] of [[1.15,7.29,.129,5.98,1.65],[6.64,7.29,-1.32,4.8,2.6],[-5.22,3.96,.126,5.5,.94],[0,3.79,.001,3.42,1.38]]){
  add(shade,0xffffff,...point(u,y-h/2,d),w,h,1,0,-PI/2)
 }
 solid(2,1.36,8.87,2.72,.32,7.29)
 solid(8.39,.03,3.98,3.18,.32,7.29)
 solid(2,2.49,8.87,.94,1.35,7.26)
 canopySign(kit,front,axis)
 wall(8.78,6.59,-1.81,2.19,4.14,.99)
 wall(10.41,4.28,-.29,1.1,8.48,4.78)
 solid(10.41,-.29,1.1,4.78,8.48)
 for(const [u,d,r] of [[5.64,.29,.287],[9.68,.33,.319]]){
  column(u,d,r,7.11,deck,mint)
  column(u,d,r+.02,2.11,deck,ivory)
  solid(u,d,r*2,r*2,7.9)
 }
 part(0x211f20,8.93,5.65,-.668,2.14,3.12,1.49)
 foldingGate(8.99,.114,2.13,upper,2.24,0)
 solid(8.93,-.66,2.14,1.49,3.2,4.03)
 wall(10.77,4.1,-2.93,2.16,.39,4.17)
 // Square landing with two open runs, offset guardrails, stringers
 // and balusters. Keep both the approach and the turn walkable.
 const mid=deck+flight
 for(const [u,d,y,w,l] of [[4.704,2.15,mid,1.484,3.08],[9.58,1.11,upper,1.49,2.08]]){
  wall(u,y-.107,d,w,.214,l,ivory)
  solid(u,d,w,l,.214,y-.214)
 }
 for(let j=0;j<2;j++){
  const d=2.92-1.54*j
  for(let i=0;i<10;i++){
   const u=low+tread*(i+.5),y=mid+(j?i+1:-i)*flight/10
   wall(u,y-.168,d,tread+.004,.336,1.54,ivory)
   part(0xd8c8ae,u,y-.022,d,tread+.008,.048,1.561)
   if(y>2.15)solid(u,d,tread,1.54,.334,y-.334)
  }
  const tilt=(j?-1:1)*Math.atan2(flight,high-low)
  const y=mid+(j?.55:-.45)*flight-.277
  part(ivory,(low+high)/2,y,d,Math.hypot(flight,high-low),.19,1.535,tilt)
 }
 function rail(u1,d1,y1,u2,d2,y2){
  const count=Math.ceil(Math.hypot(u2-u1,d2-d1)/.207)
  for(let i=0;i<=count;i++){
   const f=i/count,u=u1+(u2-u1)*f,d=d1+(d2-d1)*f,y=y1+(y2-y1)*f
   bar(iron,[u,y-.055,d],[u,y+.99,d],.017)
  }
  bar(iron,[u1,y1+1,d1],[u2,y2+1,d2],.037)
  bar(bronze,[u1,y1+1.024,d1],[u2,y2+1.024,d2],.023)
 }
 for(const [d,y] of [[3.69,deck],[2.15,deck],[2.15,upper],[.61,upper]]){
  rail(low,d,mid,high,d,y)
 }
 rail(3.97,.61,mid,3.97,3.69,mid)
 for(let d of [.61,3.69])rail(3.97,d,mid,low,d,mid)
 rail(high,2.15,upper,10.32,2.15,upper)
 part(0xfff8ea,(low+high)/2,mid+flight*.5,2.16,Math.hypot(flight,high-low),.34,.156,-Math.atan2(flight,high-low))
 solid(3.97,2.15,.074,3.08,upper+1)
 solid(6.405,3.69,4.87,.074,upper+1)
 solid(7.145,.61,6.35,.074,upper+1)
 solid(7.88,2.15,4.88,.074,upper+1)
 solid(10.32,1.38,.074,1.54,upper+1)

 // A narrow painted wall returns behind the lower landing.
 wall(5.89,1.328,-1.32,3.41,1.14,.32)
 part(ivory,5.89,deck+.137,-1.135,3.41,.27,.078)
 // Painted signs, association crest, tiled jamb, remittance board and lamp.
 part(0x5c7677,-5.16,4.74,.154,5.89,.68,.096)
 board(-5.16,4.74,.208,5.88,.663,association)
 part(0xa4b5af,0,4.61,.065,1.68,.391,.127)
 part(0xf7f2db,0,4.62,.145,1.62,.345,.035)
 text(0,4.62,.17,1.53,.327,'ক্যাফেটেরিয়া','#224158')
 part(0xc6243b,1.42,4.77,.064,.632,.555,.08)
 part(ivory,1.42,4.73,.115,.47,.47,.026)
 text(1.42,4.84,.136,.423,.169,'রূপালী','#ae153a')
 text(1.42,4.66,.136,.42,.102,'ব্যাংক','#156540')
 part(0x708088,3.12,5.01,.59,2,2.36,.151)
 board(3.12,5.01,.674,1.94,2.31,notices)
 part(ivory,2.68,4.06,.43,.092,6.5,.118)
 part(metal,2.14,7,.615,.33,.31,.325,.18)
 part(0xffefba,2.14,6.95,.787,.254,.185,.032,.18)
 part(ivory,-2.04,2.27,.484,.518,.718,.031)
 for(let j=0;j<9;j++)part(j?0xaaa8a3:0x355a7b,-2.036,2.55-.065*j,.501,j==8?.24:.42,j?.016:.052,.012)
 board(-5.39,2.44,.05,.862,.862,(c,w)=>{
  c.translate(w/2,w/2)
  c.fillStyle='#172f46';c.beginPath();c.arc(0,0,w*.49,0,2*PI);c.fill()
  c.fillStyle='#ede8da'
  for(let i=0;i<38;i++){
   c.rotate(PI/19);c.fillRect(-5,w*.388,10,37)
  }
  c.beginPath();c.moveTo(-186,71);c.quadraticCurveTo(-14,53,-54,-208)
  c.quadraticCurveTo(84,-127,128,70);c.fill()
  c.fillRect(-203,98,399,22)
 })

 // Tilted metal basket on a stand beside the painted tree.
 const bin=10.08
 for(let s of [-1,1])column(bin+s*.34,7.67,.024,1.02,0,iron)
 part(bronze,bin,1.03,7.67,.85,.043,.55)
 for(const [y,r,h,c] of [[.55,.285,.62,0x875739],[.86,.304,.046,bronze],[.89,.26,.012,iron]]){
  add(round,c,...point(bin-(y-.55)*.41,y,7.67),r,h,r,-.41)
 }
 solid(bin,7.67,.7,.57,1)
 // The stall sits to the left of the entrance in the oblique photograph.
 // Each umbrella gore bows between its ribs and ends in a scalloped skirt.
 const stall=-5.15,depth=2.26
 const tip=deck+2.49
 const fabric=new T.BufferGeometry(),vertices=[],colors=[],triangles=[]
 const rim=(i,k)=>PI/4*(i+k-.5)
 for(let i=0;i<8;i++){
  const tint=new T.Color(i%2?0x1ebe58:0xffda29)
  for(let j=0;j<=8;j++){
   const k=j/8,a=rim(i,k),bow=sin(PI*k)
   for(let n=0;n<=6;n++){
    const f=Math.min(1,n/5),r=f*(1.061+.045*bow)
    const y=tip-.56*f**1.62+.049*bow*f-(n===6?.113+.074*bow:0)
    const idx=vertices.length/3
    vertices.push(-cos(a)*r,y,sin(a)*r)
    colors.push(...tint.clone().multiplyScalar((n===6?.81:1.23)*(.8+bow*.25)).toArray())
    if(j&&n)triangles.push(idx-8,idx-7,idx,idx-8,idx,idx-1)
   }
  }
  const a=rim(i,0)
  bar(0xd3c8a3,[stall,tip-.39,depth],[stall+sin(a)*1.04,tip-.57,depth+cos(a)*1.04],.011)
 }
 fabric.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 fabric.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 fabric.setIndex(triangles);fabric.computeVertexNormals()
 kit.special.set(fabric,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 add(fabric,0xffffff,...point(stall,0,depth),1,1,1)
 column(stall,depth,.026,2.51,deck,metal)
 column(stall,depth,.043,.064,tip,ivory)
 // Cloth counter, water dispenser and two folding chairs.
 const table=stall-.38
 for(const s of [-1,1])for(const k of [-1,1])column(table+.65*s,2.81+k*.265,.026,.81,deck,metal)
 part(ivory,table,deck+.815,2.81,1.54,.055,.71)
 part(0xfbecee,table,deck+.49,3.15,1.54,.66,.036)
 for(let j=0;j<24;j++)part(j%3?0xf2e8ec:0xe1d5df,table-.74+j*.064,deck+.484,3.18+.009*sin(j),.065,.65+.025*cos(j),.029)
 column(table-.38,2.82,.142,.071,deck+.84,ivory)
 column(table-.38,2.82,.14,.29,deck+.91,0x7ab5cb)
 column(table-.38,2.82,.107,.043,deck+1.2,0x235494)
 for(const u of [table-1.13,table+.47]){
  const d=u<table?2.81:1.72
  part(0x423533,u,deck+.48,d,.424,.052,.43)
  part(0x523c34,u,deck+.844,d-.215,.429,.217,.047,-.12)
  for(const s of [-1,1]){
   const a=u+s*.167
   bar(iron,[a,deck,d+.231],[a,deck+.94,d-.218],.019)
   bar(iron,[a,deck,d-.227],[a,deck+.47,d+.198],.019)
  }
 }
 solid(stall-.64,2.39,2.21,1.57,.97,deck)
 // Serving case with a pitched glazed lid and a red illustrated freezer.
 part(0xded8ca,-4.23,deck+.52,2.65,.65,1.04,.72)
 for(const s of [-1,1]){
  part(0xb4ced5,-4.23,deck+1.106,2.65+s*.171,.632,.043,.394,s*.49)
  part(0x92816f,-4.23+s*.297,deck+.492,3.02,.051,.96,.048)
 }
 part(0x5b4742,-4.23,deck+.507,3.02,.548,.918,.025)
 part(ivory,-3.24,deck+.45,2.58,1.26,.832,.804)
 part(0xac2232,-3.24,deck+.853,2.58,1.29,.074,.843)
 part(0xb7ced0,-3.24,deck+.897,2.58,1.195,.026,.744)
 part(ivory,-3.24,deck+.927,2.58,.031,.025,.734)
 board(-3.24,deck+.449,2.986,1.179,.704,iceCream)
 solid(-3.56,2.61,1.95,.824,1.18,deck)
 for(const [u,d,w,l] of [[-4.99,2.51,4.43,2.93],[-3.48,2.69,2.88,1.66],[-6.6,2.78,1.12,.89],[5.52,1.84,6.8,3.58],[0,.41,7.62,1.33]]){
  shadeSpots.push([front-d,axis+u,l,w,deck+.009])
 }
}
