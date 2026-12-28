import * as T from 'three'
const {PI,sin,cos}=Math
const white=0xf3f2e9,porcelain=0xebece5,metal=0x576062,cream=0xe3dcc6,glass=0x284550
// Both camera movement and the model use the same flight and landing dimensions.
const flights=[[-18,11],[-12.5,9.45]]
const rise=.145,run=.48,steps=4,landing=steps*rise,end=-4.4
export function memorialHeight(x,z){
 let height=0
 for(const [start,half] of flights){
  if(Math.abs(x-36)>half||z<start||z>end)break
  height+=rise*Math.min(steps,(z-start)/run)
 }
 return height
}

export function memorial({box,add,round,block,finish,rod}){
 const cx=36
 for(const [i,[start,half]] of flights.entries()){
  const y=landing*i,w=half-1.14
  for(const s of [-1,1]){
   const x=cx+s*(1.14+w/2)
   for(let j=0;j<steps;j++){
    const z=start+run*j
    box(0xba5a48,x,y+(j+.5)*rise,(end+z)/2,w,rise,end-z)
    box(0xcd8865,x,y+(j+1)*rise-.025,z,w+.012,.05,.073)
    box(0x71382e,x,y+(j+1)*rise-.062,z-.006,w,.034,.019)
   }
  }
  const l=steps*run
  box(0xb65b49,cx,y+landing/2-.05,start+l/2,2.28,.108,Math.hypot(l,landing),-Math.atan2(rise,run))
  box(0xb65b49,cx,y+landing/2,(start+l+end)/2,2.28,landing,end-start-l)
  for(let s of [-1,1])box(0xc37359,cx+s*1.1,y+landing/2+.018,start+l/2,.082,.074,Math.hypot(l,landing),-Math.atan2(rise,run))
 }
 const base=landing*2+.09
 add(finish.marble,0xffffff,cx,base-.052,-7.48,17.6,.104,6.11)
 add(round,0xaf1228,cx,base+3.13,-6.89,2.38,.17,2.38,PI/2)
 add(round,0xd21d32,cx,base+3.13,-6.99,2.33,.046,2.33,PI/2)
 for(let i=-2;i<=2;i++){
  const x=cx+2.73*i,z=-7.33-Math.abs(i)*.79,h=i===0?7.09:5.66-.66*Math.abs(i)
  const angle=i*.215,w=i===0?1.14:.87
  function beam(c,t,y,b,d,l){box(c,x+cos(angle)*t,y,z-sin(angle)*t,b,d,l,0,angle)}
  for(let s of [-1,1]){
   beam(white,w*s,base+h/2,.24,h,.38)
   beam(white,w*s,base+.09,.32,.18,.46)
  }
  for(let j=-5;j<=5;j++)beam(j?metal:white,j*w/6,base+h/2,j?.034:.13,h,j?.025:.21)
  for(let f of [.34,.68])beam(metal,0,base+h*f,2*w,.036,.05)
  beam(white,0,base+h,2*w+.24,.22,.38)
  if(!i){
   const a=base+h
   for(let s of [-1,0,1])box(white,x+s*w,a+.39,z-.53,s?.24:.14,.22,1.41,.63)
   for(let j=-5;j<=5;j++)if(j)rod(metal,[x+j*w/6,a,z],[x+j*w/6,a+.77,z-1.04],.012)
   box(white,x,a+.78,z-1.06,2*w+.24,.22,.26)
  }
  block(x,z,2*w+.22,.47,h+base)
 }
}

// The garden faces the west lawn. Rotate the entire survey, including the
// shutters, grille, access ramp and solids, from facade to campus coordinates.
export function auditorium(kit){
 const {cyl,round,finish}=kit
 const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-PI/2)
 const point=([x,y,z])=>[14-z,y,x-119]
 const rotation=(rx=0,ry=0,rz=0)=>turn.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)))
 const box=(c,x,y,z,w,h,d,...r)=>kit.box(c,...point([x,y,z]),w,h,d,rotation(...r))
 const add=(g,c,x,y,z,w,h,d,...r)=>kit.add(g,c,...point([x,y,z]),w,h,d,rotation(...r))
 const block=(x,z,w,d,...a)=>kit.block(14-z,x-119,d,w,...a)
 const label=(x,y,z,w,h,s,c)=>kit.label(...point([x,y,z]),w,h,s,c,-PI/2)
 const rod=(c,a,b,r)=>kit.rod(c,point(a),point(b),r)
 // The two-tone music mural beside the auditorium (part 3, 00:38).
 // The freestanding wall's precise distance from the hall is inferred.
 kit.box(porcelain,88.05,1.89,-42.35,9.9,3.78,.36)
 kit.block(88.05,-42.35,9.9,.36,3.78)
 kit.box(metal,88.05,3.81,-42.35,10.17,.14,.58)
 kit.panel(88.05,1.9,-42.156,9.89,3.74,(ctx,w,h)=>{
  for(let j=0;j<2;j++){
   const ink=j?'#272322':'#f2ecde',accent='#dc7d42',cx=w*(j?.757:.243)
   ctx.fillStyle=j?'#f2ecde':'#272322'
   ctx.fillRect(j*w/2,0,w/2,h)
   for(let k=0;k<3;k++){
    ctx.strokeStyle=k===1?ink:accent;ctx.lineWidth=k===1?2:5
    ctx.strokeRect(cx-82-k*12,44-k*11,164+k*24,h-88+22*k)
   }
   ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='55px Bangla'
   ctx.fillText(j?'ছন্দ':'সুর',cx,h*.56,138)
   for(let s of [-1,1])for(let i=-3;i<=3;i++){
    const x=cx+130*s,y=h/2+i*31
    ctx.fillStyle=i%2?accent:ink
    ctx.beginPath();ctx.moveTo(x-9,y);ctx.lineTo(x,y-11);ctx.lineTo(x+9,y);ctx.lineTo(x,y+11);ctx.fill()
   }
   ctx.font='35px sans-serif'
   for(let k=0;k<5;k++)ctx.fillText('♪',w/2+(j?22:-22),h*.16+k*h*.18)
  }
 })
 // Concrete incline, railings and overhanging entrance canopy.
 box(0xb39d8a,74,.21,-42.94,8.5,.18,1.56,0,0,-.048)
 for(let i=0;i<3;i++){
  const z=-42.21-i*.66
  if(i===1)continue
  rod(metal,[69.8,1.34,z],[78.21,.94,z],.036)
  for(let j=0;j<8;j++){
   const x=69.86+j*1.17
   rod(metal,[x,.37-j*.05,z],[x,1.34-j*.055,z],.027)
  }
 }
 box(porcelain,68,3.48,-42.31,7,.21,3.58)
 block(68,-42.31,7,3.58,.21,3.37)
 box(0xe6e7e1,68,5,-58,21,10,20);block(68,-58,21,20,10)
 box(0x84b8a8,68,10.07,-58,20,.17,19)
 box(porcelain,68,2.34,-46,26,4.7,4);block(68,-46,26,4,4.7)
 box(0x514e49,68,.28,-46,26.08,.56,4.06)
 box(0x192027,68,1.7,-43.94,6.24,3.4,.18)
 for(let j=0;j<27;j++){
  const x=64.97+j*.233
  box(0x4a4037,x,1.68,-43.78,.038,3.28,.054)
  if(j<26)for(let s of [-1,1])for(let y of [.73,2.29])
   box(0x82786e,x+.116,y,-43.735,.021,1.19,.029,0,0,.204*s)
 }
 for(let s of [-1,1]){
  for(let o of [5.24,9.09]){
   const x=68+o*s
   box(glass,x,2.21,-43.91,2.52,2.36,.16)
   for(let j=-2;j<=2;j++)box(white,x+j*.63,2.21,-43.67,.137,2.52,.73)
   for(let y of [1.02,3.4])box(white,x,y,-43.67,2.67,.16,.76)
  }
  box(white,68+10*s,7.3,-47.95,.87,5.45,.7)
  box(0xb2b3ae,68+9.58*s,7.01,-47.975,.074,4.74,.094)
  add(cyl,metal,68+11.64*s,3.36,-43.94,.252,.22,.252,PI/2)
  for(let y of [3.22,3.36,3.5])box(cream,68+11.64*s,y,-43.807,.45,.036,.086)
  const x=68+s*4.89
  box(white,x,5.02,-47.24,1.03,.72,.62)
  add(cyl,metal,x-.09,5,-46.914,.262,.044,.262,PI/2)
  for(let j=-3;j<=3;j++)box(cream,x-.07,5+j*.067,-46.88,.6,.024,.042)
  rod(metal,[x+.41,5.14,-47.11],[x+.41,6.25,-47.89],.026)
  for(let j=0;j<5;j++){
   box(0x354654,68+s*10.52,2.02,-50-j*3.8,.12,2.95,1.75)
   box(0xb44832,68+s*10.9,3.56,-50-j*3.8,.91,.13,2.25,0,0,-s*.13)
  }
 }
 box(white,68,9.64,-47.9,21,.74,.7)
 box(0xb2b3ae,68,9.26,-47.973,19.21,.095,.088)
 box(white,68,6.19,-47.22,1.68,3.34,1.73)
 box(porcelain,68,3.42,-43.51,6.93,.16,1.43)
 box(porcelain,68,3.98,-40.73,7.12,1.26,.53)
 label(68,9.56,-47.51,7.64,.58,'AUDITORIUM','#fbfbf3')
 label(68,4.22,-40.454,6.3,.96,'মিলনায়তন','#272326')
 label(68,3.69,-40.453,4.2,.423,'AUDITORIUM','#231f22')
 box(0xd2bd9f,68,.023,-39.91,26,.064,8.15)
 add(round,0x353736,68,.22,-39,3.47,.39,1.98);block(68,-39,6.02,3.45,1.15)
 add(round,0x9e9281,68,.43,-39,3.48,.064,2)
 add(round,0x60812f,68,.475,-39,3.33,.065,1.85)
 add(finish.marble,0xffffff,68,1.01,-38,.49,1.04,.42)
 box(0xa99570,68,1.56,-37.986,.56,.07,.55,-.23)
 for(let i=0;i<80;i++){
  const a=PI*i/40,b=PI*(i+1)/40
  const p=(t,y)=>[68+3.22*sin(t),y,-39+1.78*cos(t)]
  rod(cream,p(a,.42),p(a,1.15),.015)
  for(let y of [.56,1.02])rod(cream,p(a,y),p(b,y),.018)
  if(i%2===0){
   rod(cream,p(a,1.15),p(b,1.237),.016)
   rod(cream,p(b,1.237),p(2*b-a,1.15),.016)
  }
 }
}
