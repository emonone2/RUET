// The bus garage after the user's photograph: a long shed under a bright blue
// roof edge at the south end of the west road. Every bay opens to the north.
import {busBays} from './layout.js'

const blue=0x1f63d8,roof=0x2f74dd,black=0x26282b,brick=0x9c4433,white=0xf2f1e8,
 steel=0x565d63,paving=0xb0a397,concrete=0xc4c1ba,green=0x5f8f86,ink=0x3a4246
const {PI}=Math

// Stand a model that faces east so that it faces north, about (cx, cz).
function northward(kit,cx,cz){
 const turn=(rx=0,ry=0,rz=0)=>{
  const [a,b,c]=[rx,ry,rz].map(v=>v/2),[p,q]=[Math.cos,Math.sin]
  // Euler XYZ as a quaternion, then a quarter turn about the vertical.
  const x=q(a)*p(b)*p(c)+p(a)*q(b)*q(c),y=p(a)*q(b)*p(c)-q(a)*p(b)*q(c),
   z=p(a)*p(b)*q(c)+q(a)*q(b)*p(c),w=p(a)*p(b)*p(c)-q(a)*q(b)*q(c),k=Math.SQRT1_2
  return kit.quaternion(k*(x+z),k*(y+w),k*(z-x),k*(w-y))
 }
 const put=(x,y,z)=>[cx+z,y,cz-x]
 const mesh=fn=>(x,y,z,w,h,d,...rot)=>fn(...put(x,y,z),w,h,d,turn(...rot))
 return {...kit,
  add:(g,c,...args)=>mesh(kit.add.bind(null,g,c))(...args),
  box:(c,...args)=>mesh(kit.box.bind(null,c))(...args),
  vehicleWindow:mesh(kit.vehicleWindow),
  rod:(c,a,b,...rest)=>kit.rod(c,put(...a),put(...b),...rest),
  block:(x,z,w,d,...rest)=>kit.block(cx+z,cz-x,d,w,...rest),
  label:(x,y,z,w,h,text,color,angle=0)=>kit.label(...put(x,y,z),w,h,text,color,angle+PI/2)
 }
}

export function busGarage(kit,bus,x,z,w,d){
 const {box,block,rod,add,cyl,finish,shadeSpots}=kit
 const west=x-w/2,east=x+w/2,front=z-d/2,back=z+d/2,eave=5.15,bays=6,bay=w/bays
 // Shed floor and the wide concrete apron in front of it.
 box(paving,x,.002,z,w,.083,d)
 box(paving,x+1.6,.002,front-4.75,w+4.2,.075,9.5)
 for(let i=-3;i<=3;i++)box(0x8b8379,x+1.6+i*5.2,.042,front-4.75,.05,.006,9.5)
 box(0x8b8379,x+1.6,.042,front-4.75,w+4.2,.006,.05)
 shadeSpots.push([x,z,w*1.12,d*1.3])
 // Black back wall with a band of daylight under the roof.
 box(black,x,2,back-.15,w,4,.3);block(x,back-.15,w,.3,eave)
 box(0xd9dcd8,x,4.06,back-.15,w,.12,.36)
 for(let i=0;i<=bays*2;i++)box(steel,west+i*bay/2,4.6,back-.15,.12,1.1,.16)
 for(let j=0;j<3;j++)box(steel,x,4.32+j*.27,back-.15,w,.035,.08)
 // Brick end walls, open at the top, with a heavy pier at each front corner.
 for(const [u,s] of [[west,-1],[east,1]]){
  box(brick,u,2,z+1.2,.34,4,d-2.4);block(u,z,.4,d,4)
  box(brick,u-s*.42,eave/2,front+.55,1.18,eave,1.1);block(u-s*.42,front+.55,1.18,1.1,eave)
  box(concrete,u-s*.42,.14,front+.55,1.3,.28,1.22)
  for(let k=0;k<4;k++)box(steel,u,4.6,front+2.4+k*3,.14,1.2,.14)
 }
 // Slim steel posts carry a lattice beam over each bay.
 for(let j=0;j<=bays;j++){
  const u=west+j*bay,inner=j&&j<bays
  if(inner){
   box(steel,u,eave/2,front+.4,.2,eave,.2);block(u,front+.4,.24,.24,eave)
   box(0xe9b949,u,.6,front+.4,.24,1.2,.24)
   for(const y of [.3,.9])box(ink,u,y,front+.4,.25,.2,.25)
   box(white,u,.05,z-1,.1,.014,d-2)
  }
  const a=inner?u:u+(j?-.3:.3)
  for(const y of [4.55,5.05])rod(steel,[a,y,front-1.2],[a,y,back-.2],.05)
  for(let k=0;k<11;k++){
   const p=front-1.2+k*1.18
   rod(steel,[a,k%2?4.55:5.05,p],[a,k%2?5.05:4.55,p+1.18],.032)
  }
 }
 // Flat sheet roof. Only its deep blue edge is seen from the approach road.
 const deep=d+2.3,mid=z-.75
 box(0x6e767b,x,eave+.02,mid,w+1.1,.08,deep-.2)
 box(roof,x,eave+.62,mid,w+1.1,.14,deep)
 for(let i=0;i<=80;i++)box(blue,west-.45+i*(w+.9)/80,eave+.72,mid,.07,.06,deep-.1)
 for(const s of [-1,1]){
  box(blue,x,eave+.4,mid+s*deep/2,w+1.3,.86,.12)
  box(blue,x+s*(w/2+.6),eave+.4,mid,.12,.86,deep)
  box(0x1a4fb0,x,eave-.05,mid+s*(deep/2+.01),w+1.34,.07,.15)
 }
 block(x,mid,w+1.2,deep,.9,eave)
 for(const v of [front+1.2,z+1.4])for(let j=0;j<bays;j++){
  const u=west+(j+.5)*bay
  box(steel,u,4.42,v,1.5,.09,.2);box(0xf6f1dc,u,4.36,v,1.4,.05,.12)
 }
 // Buses keep the numbers they had in the former garage.
 for(const [j,u] of busBays.entries()){
  const v=z+.15
  const model=northward(kit,u,v)
  bus(0,0,model)
  shadeSpots.push([u,v,4.5,13])
  model.box(0x263639,4.86,2.82,0,.09,.39,2.37)
  model.label(4.911,2.82,0,1.98,.276,'RUET   •   0'+(j+1),'#ffdf94',PI/2)
 }
 for(let j=0;j<bays;j++)box(0xf2bd5e,west+(j+.5)*bay,.16,back-.65,2.31,.23,.3)

 // Driver's room against the east end, white with a green-tinted window.
 const rw=2.7,rd=4.2,rx=east+rw/2+.2,rz=front+rd/2+.3
 add(finish.render,white,rx,1.65,rz,rw,3.3,rd);block(rx,rz,rw,rd,3.4)
 box(0xb7b7b0,rx,3.38,rz,rw+.5,.16,rd+.6)
 box(brick,rx,.2,rz,rw+.06,.4,rd+.06)
 const face=rz-rd/2
 box(green,rx+.45,1.95,face-.02,1.3,1.15,.07)
 for(const u of [-.2,.45,1.1])box(white,rx+u,1.95,face-.06,.06,1.2,.06)
 for(const y of [1.37,2.53])box(white,rx+.45,y,face-.06,1.4,.07,.07)
 box(0x4d6470,rx-.82,1.25,face-.03,.8,2.1,.07)
 box(concrete,rx-.82,.08,face-.3,1.1,.16,.6)
 // Drums, spare tyres and a tool bench along the back of an empty bay.
 const spare=west+5.5*bay
 for(let i=0;i<3;i++){
  add(cyl,[0x2c6dbb,0xb3402c,0x2c6dbb][i],spare-1.7+i*.68,.46,back-1.35,.29,.88,.29)
  add(cyl,black,spare+1.5,.14+i*.25,back-1.4,.5,.23,.5)
 }
 block(spare-1,back-1.35,2,.6,.9);block(spare+1.5,back-1.4,1,1,.85)
 // Paved edging leads the west road down to the apron.
 for(const s of [-1,1])for(let i=0;i<(s<0?9:3);i++){
  const v=front-10-i
  add(finish.pavers,0xffffff,-75+s*3.72,.04,v,1.1,.12,1)
  box(i%2?white:0x465357,-75+s*3.1,.09,v,.18,.18,.99)
 }
}
