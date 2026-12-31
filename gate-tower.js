// The new academic building behind the tin fence, after the user's photographs:
// two white tiled wings with grilled corner balconies around an earth court, stair
// towers in the inner corners and a lower centre above a two-column porch.
const white=0xf7f7f2,joint=0xd3d2ca,bare=0xb4a897,cream=0xeee4d0,pane=0x34414a,recess=0x6b675f,
 grille=0xd9d2c4,frame=0xe9e6dc,wood=0x8a5a35,roof=0xaba69b,steel=0x536369,yellow=0xe0a021,dark=0x2f3234
const {PI,SQRT1_2}=Math,storey=3.4,sides=[-1,1]

// Draws everything turned half way round about (cx, cz). Boxes, cylinders and
// tilted bars are symmetric, so only the sign of a tilt changes.
export function turned(kit,strip,cx,cz){
 const u=x=>2*cx-x,v=z=>2*cz-z,flip=(rx=0,ry=0,rz=0)=>[-rx,ry,-rz]
 return [{...kit,
  add:(g,c,x,y,z,w,h,d,...rot)=>kit.add(g,c,u(x),y,v(z),w,h,d,...flip(...rot)),
  box:(c,x,y,z,w,h,d,...rot)=>kit.box(c,u(x),y,v(z),w,h,d,...flip(...rot)),
  block:(x,z,...args)=>kit.block(u(x),v(z),...args),
  rod:(c,a,b,...args)=>kit.rod(c,[u(a[0]),a[1],v(a[2])],[u(b[0]),b[1],v(b[2])],...args),
  label:(x,y,z,w,h,text,color,angle=0)=>kit.label(u(x),y,v(z),w,h,text,color,angle+PI),
  shadeSpots:{push:(...spots)=>kit.shadeSpots.push(...spots.map(([x,z,...rest])=>[u(x),v(z),...rest]))}
 },(c,x,y,z,w,h,d,...rot)=>strip(c,u(x),y,v(z),w,h,d,...flip(...rot))]
}

export function gateTower(kit,strip,x,z,w,d,floors,building=true){
 const {add,box,block,rod,cyl,finish,label,stone,shadeSpots}=kit
 const wall=(c,...args)=>add(c===white?finish.generic:finish.render,c,...args)
 const h=floors*storey,front=x+w/2,back=x-w/2,outer=d/2
 const centre=front-20,stair=front-15,elbow=front-3.5,low=h-storey
 // Box between two x and two z limits, standing on `y`.
 const mass=(c,a,b,u,v,height,y=0)=>wall(c,(a+b)/2,y+height/2,(u+v)/2,b-a,height,Math.abs(v-u))
 const solid=(a,b,u,v,height,y=0)=>block((a+b)/2,(u+v)/2,b-a,Math.abs(v-u),height,y)
 // Tile joints on a wall facing along x, then on one facing along z.
 const jointsX=(face,u,v,from,to)=>{
  const mid=(u+v)/2,len=Math.abs(v-u)
  for(let y=from+1;y<to;y+=1.13)strip(joint,face,y,mid,.03,.035,len)
  for(let k=1;k<len/1.9;k++)strip(joint,face,(from+to)/2,Math.min(u,v)+k*1.9,.03,to-from,.03)
 }
 const jointsZ=(face,a,b,from,to)=>{
  for(let y=from+1;y<to;y+=1.13)strip(joint,(a+b)/2,y,face,b-a,.035,.03)
  for(let k=1;k<(b-a)/1.9;k++)strip(joint,a+k*1.9,(from+to)/2,face,.03,to-from,.03)
 }
 shadeSpots.push([x,z,w*1.35,d*1.25])

 // Lower centre block.
 mass(white,back,centre,z-8.1,z+8.1,low)
 solid(back,centre,z-8.1,z+8.1,low)
 for(const s of sides){
  const at=v=>z+s*v
  // Wing, filled corner and the stair tower, which rises above both.
  mass(white,back,front,at(17),at(outer),h+1.7)
  solid(back,front,at(17),at(outer),h+1.7)
  mass(white,back,stair,at(13.6),at(17),h)
  mass(white,back,stair,at(8),at(13.6),h+2.6)
  solid(back,stair,at(8),at(17),h+2.6)
  jointsX(front+.01,at(17),at(outer),0,h+1.7)
  jointsX(stair+.01,at(8),at(13.6),0,h+2.6)
  jointsZ(at(7.99),centre,stair,11.6,h+2.6)
  jointsZ(at(outer+.01),front-8.6,front,0,h+1.7)
  // One tall window to each half landing, with the flight behind it.
  for(let f=0;f<floors;f++){
   const y=f*storey+1.85,q=at(10.7)
   box(pane,stair+.03,y,q,.1,2.25,2.7)
   box(bare,stair+.07,y-.1,q,.05,.22,2.85,.55*s)
   for(let k=-3;k<=3;k++)strip(dark,stair+.12,y+k*.3,q,.04,.03,2.7)
   for(const k of [-1,0,1])strip(frame,stair+.13,y,q+k*1.33,.05,2.25,.07)
  }
  // Unfinished bay beside the stairs: bare slabs, open to the court.
  box(recess,(stair+elbow)/2,h/2,at(16.95),elbow-stair,h,.1)
  solid(stair,elbow,at(14),at(17),h)
  mass(bare,stair,stair+3.4,at(16.7),at(17),h)
  for(let f=1;f<=floors;f++){
   const y=f*storey
   mass(bare,stair,stair+3.4,at(13.8),at(17),.42,y-.42)
   mass(white,stair+3.4,elbow,at(14),at(17),.3,y-.3)
   // The corner is cut off at 45 degrees.
   const turn=-s*PI/4,face=[front-2,15.5],inset=o=>[face[0]-o*SQRT1_2,at(face[1]+o*SQRT1_2)]
   const slanted=(fn,c,yy,o,len,height,thick)=>{const [a,b]=inset(o);fn(c,a,yy,b,len,height,thick,0,turn)}
   slanted(wall,white,y-.15,1.5,4.24,.3,3)
   const top=f===floors
   mass(white,stair+3.4,elbow,at(13.86),at(14.14),top?1.3:1.35,y-.3)
   slanted(wall,white,y+.37,.1,4.3,1.35,.28)
   if(top){
    for(const o of [.4,.75]){
     strip(steel,(stair+3.4+elbow)/2,y+1+o,at(14),elbow-stair-3.4,.05,.05)
     slanted(strip,steel,y+1+o,.1,4.24,.05,.05)
    }
    continue
   }
   for(let k=0;k<8;k++){
    const yy=y+1.17+k*.265
    strip(grille,(stair+3.4+elbow)/2,yy,at(13.95),elbow-stair-3.4,.045,.05)
    slanted(strip,grille,yy,.03,4.24,.045,.05)
   }
   for(let k=1;k<10;k++)strip(grille,stair+3.4+k*.81,y+2.07,at(13.95),.045,2,.05)
   for(let k=-2;k<=2;k++){
    const [a,b]=inset(.03)
    strip(grille,a+k*.75*SQRT1_2,y+2.07,b+s*k*.75*SQRT1_2,.05,2,.05)
   }
   box(k3(f),stair+6,y+1.2,at(16.87),1.05,2.3,.1)
   box(pane,stair+9.4,y+1.7,at(16.87),1.8,1.2,.1)
  }
  // Ground floor: grille in the first bay, recessed doors under the corner.
  for(let k=0;k<11;k++)strip(grille,stair+5.4,.4+k*.265,at(13.95),3.9,.045,.05)
  for(let k=1;k<5;k++)strip(grille,stair+3.4+k*.8,1.7,at(13.95),.045,2.9,.05)
  box(cream,(stair+7.6+elbow)/2,1.5,at(16.8),elbow-stair-7.6,3,.12)
  box(wood,elbow-1.1,1.1,at(16.7),1.1,2.2,.1)
  box(dark,elbow-2.9,2.45,at(16.7),1.4,.4,.1)
  for(const [a,y] of [[stair+3.4,0],[stair+7.5,0],[elbow,storey]])mass(white,a-.28,a+.28,at(13.75),at(14.4),h+1-y,y)
  solid(elbow,elbow+1.9,at(15.6),at(17),h-storey,storey)

  // Classroom windows of the outer elevation, behind the blind tiled end.
  for(let f=0;f<floors;f++)for(let i=0;i<5;i++){
   const a=back+2.6+i*4.5,y=f*storey+1.95
   box(pane,a,y,at(outer+.03),2.7,1.7,.12)
   strip(frame,a,y,at(outer+.11),.07,1.7,.05)
   strip(frame,a,y+.4,at(outer+.11),2.7,.06,.05)
   box(white,a,y+1,at(outer+.3),3.1,.13,.7)
  }
 }
 function k3(f){return f%3?wood:0x74706a}
 // Rear elevation.
 for(let f=0;f<floors;f++)for(let i=-5;i<=5;i++){
  const v=z+i*4.4,y=f*storey+1.95
  if(f===floors-1&&Math.abs(i)<2)continue
  box(pane,back-.03,y,v,.12,1.7,2.6)
  strip(frame,back-.11,y,v,.05,1.7,.07)
  box(white,back-.3,y+1,v,.7,.13,3)
 }

 // Three window stacks between broad piers, with double-height glazing on top.
 for(const v of [-7.4,-2.65,2.65,7.4])mass(white,centre,centre+.7,z+v-.62,z+v+.62,low+.6)
 for(const v of [-5.03,0,5.03]){
  for(let f=3;f<floors-3;f++){
   const y=f*storey+1.9
   for(const s of sides){
    box(pane,centre+.05,y,z+v+s*.82,.1,1.45,1.35)
    strip(frame,centre+.12,y,z+v+s*.82,.05,1.45,.06)
   }
   wall(cream,centre+.12,y-1.35,z+v,.25,.5,3.4)
  }
  for(const f of [floors-3,floors-2]){
   const y=f*storey+1.7
   box(dark,centre+.05,y,z+v,.1,2.8,3.4)
   for(let k=-1;k<=1;k++)strip(white,centre+.14,y,z+v+k*.85,.1,2.8,.12)
   strip(white,centre+.14,y-.5,z+v,.1,.14,3.4)
  }
 }
 // Porch. The deck stands on two round columns and the side walls.
 const lip=centre+7,deck=7.3
 mass(cream,centre,centre+.2,z-8,z+8,deck)
 for(const v of [-5.4,0,5.4]){
  box(dark,centre+.22,v?1.5:1.9,z+v,.1,v?3:3.8,v?3.7:5)
  box(pane,centre+.22,5.7,z+v,.1,1.15,2.9)
  strip(frame,centre+.29,5.7,z+v,.05,1.15,.07)
 }
 box(0x9fb4b6,centre+.29,2.6,z,.05,1.7,3.9)
 for(const s of sides){
  mass(white,stair,lip,z+s*7.7,z+s*8.1,deck)
  solid(stair,lip,z+s*7.7,z+s*8.1,deck)
  jointsZ(z+s*8.12,stair,lip,0,deck)
  add(cyl,cream,lip-.7,deck/2,z+s*2.7,.43,deck,.43)
  block(lip-.7,z+s*2.7,.8,.8,deck)
 }
 mass(white,centre,lip+.15,z-8.3,z+8.3,.75,deck)
 mass(white,centre,lip+.15,z-8.3,z+8.3,.8,deck+3.2)
 solid(centre,lip+.15,z-8.3,z+8.3,4,deck)
 box(recess,centre+3,deck+2,z,.2,2.5,16)
 for(let i=0;i<=12;i++)strip(frame,lip,deck+2,z-8+i*16/12,i%4?.08:.2,2.5,i%4?.08:.2)
 for(const y of [1.35,2.1,2.7])strip(frame,lip,deck+y,z,.07,.07,16)
 for(const s of sides)for(let i=0;i<4;i++)strip(frame,stair+i*.62,deck+2,z+s*8,.07,2.5,.07)
 for(const y of [.45,.85])strip(steel,lip,deck+4+y,z,.05,.05,16.3)
 for(let i=0;i<=16;i++)strip(steel,lip,deck+4.4,z-8.1+i*16.2/16,.05,.9,.05)

 // Roofs, parapets, lift houses and tanks.
 box(roof,(back+centre)/2,low+.05,z,centre-back,.12,16)
 mass(white,centre-.3,centre,z-8,z+8,.8,low)
 for(const s of sides){
  const c=z+s*(17+outer)/2,v=(outer-17)
  box(roof,(back+front)/2,h+1.74,c,w-.6,.1,v-.6)
  for(const e of sides){
   mass(white,back,front,c+e*(v/2-.13)-.13,c+e*(v/2-.13)+.13,.8,h+1.7)
   box(white,(back+front)/2+e*(w/2-.13),h+2.1,c,.26,.8,v)
  }
  for(let i=0;i<2;i++){
   const a=back+6+i*3.4
   add(cyl,dark,a,h+3,c,1.25,2.4,1.25)
   add(cyl,steel,a,h+4.25,c,.55,.14,.55)
  }
 }

 if(building)site()
 else box(0xb0a397,(centre+front)/2,.003,z,front-centre,.074,27.3)
 // Builders' things left in the earth court.
 function site(){
  const brick=(a,b,n)=>{
   for(let j=0;j<n;j++)for(let i=0;i<4;i++)box([0xa5492f,0xb65a3a,0x94402b][(i+j)%3],a+(i%2)*.52,.12+j*.2,b+(i>1)*.52,.5,.19,.5,0,.04*(j%3-1))
   block(a+.26,b+.26,1.15,1.15,n*.2)
  }
  brick(front-9,z+9.6,8);brick(front-10.6,z+10.2,4)
  for(let k=0;k<26;k++){
   const a=2.4*k,r=Math.sqrt(k/25)
   add(stone,k%4?0xb9aa92:0xa08d75,front-11+1.9*r*Math.cos(a),.55*(1-r),z-10.6+1.6*r*Math.sin(a),.8,.25+.5*(1-r),.8,0,a)
  }
  block(front-11,z-10.6,3.6,3,.9)
  for(let i=0;i<9;i++)add(stone,i%2?0x7e96a3:0x93a7b1,front-6+(i%3)*.75,.16+(i>5)*.24,z+11.2+(i%2)*.5,.42,.18,.3)
  kit.group('car',()=>loader(front+4.2,z-9.6))
  // A yellow warning board on the fence beside the opening.
  const a=front+11.25,b=z+6.6
  box(yellow,a,2.2,b,.06,1.05,2.1)
  for(const s of sides)box(steel,a-.1,1.4,b+s*.8,.07,2.8,.07)
  label(a+.05,2.47,b,1.8,.42,'সাবধান !','#2c2414',PI/2)
  label(a+.05,2,b,1.95,.3,'নির্মাণ কাজ চলিতেছে','#2c2414',PI/2)
 }
 // Wheel loader, standing along the fence.
 function loader(a,b){
  box(yellow,a,1.35,b-1.3,1.7,1.1,2.4)
  box(yellow,a,1.1,b+1.1,1.3,.8,2.3)
  box(dark,a,.8,b,1,.5,4.4)
  box(pane,a,2.55,b,1.5,1.35,1.5)
  box(yellow,a,3.3,b,1.75,.16,1.8)
  for(const s of sides)for(const e of sides){
   box(yellow,a+s*.77,2.55,b+e*.75,.1,1.4,.1)
   add(cyl,dark,a+s*1.05,.72,b+e*1.5,.72,.5,.72,0,0,PI/2)
   add(cyl,yellow,a+s*1.08,.72,b+e*1.5,.33,.52,.33,0,0,PI/2)
  }
  for(const s of sides)rod(yellow,[a+s*.5,1.5,b+1.4],[a+s*.5,.75,b+3.3],.12)
  box(yellow,a,.6,b+3.6,2.5,.95,.16,.3)
  box(yellow,a,.2,b+3.95,2.5,.12,.9)
  block(a,b+.8,2.7,6.4,3.3)
 }
}
