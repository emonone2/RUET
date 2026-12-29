import * as T from 'three'
const {PI,cos,sin}=Math
const steel=0x42505a,white=0xf0ede3,aluminium=0xb6bdbb,teak=0x89543e
// Fine fittings share one instanced geometry. Omit them beyond the distance at
// which they cover a pixel, without dropping the main columns or glazing.
export function facades({box,add,cyl,rod,special,lite}){
 const detail=new T.BoxGeometry()
 const mat=new T.MeshLambertMaterial()
 mat.userData.range=lite?42:78
 special.set(detail,mat)
 const strip=(...args)=>add(detail,...args)
 function windowFrame(x,y,z,w,h,s,style){
  const trim=style==='raw'?teak:style==='lab'?steel:aluminium
  for(let edge of [-1,1])strip(trim,x+edge*w*.5,y,z+s*.13,.069,h+.09,.09)
  strip(steel,x,y+h*.5,z+s*.126,w+.1,.069,.115)
  strip(0xc1b9ab,x,y-h*.5-.046,z+s*.15,w+.22,.101,.43)
  if(['sand','tower','raw'].includes(style)){
   strip(trim,x,y,z+s*.142,.058,h,.072)
   strip(trim,x,y+.53,z+s*.14,w,.048,.078)
  }
  if(style==='lab'||style==='glass'||style==='hall'){
   strip(white,x,y+h*.5+.15,z+s*.32,w+.33,.108,.76)
   strip(0x5c534b,x,y+h*.5+.093,z+s*.599,w+.32,.042,.144)
  }
 }
 function sideWindow(x,y,z,s,h){
  strip(aluminium,x+s*.117,y,z,.082,h,.062)
  strip(aluminium,x+s*.115,y+.32,z,.082,.045,1.66)
  strip(0xbbb6a6,x+s*.12,y-h/2-.066,z,.48,.114,1.84)
 }
 function exterior(x,z,w,d,h,base,style){
  for(const s of [-1,1]){
   const xx=x+s*(w/2-.57)
   strip(white,x,base+h+.51,z+s*d/2,w+.66,.095,.33)
   strip(white,x+w/2*s,base+h+.51,z,.33,.095,d)
   rod(0x817f77,[xx,base+.35,z-d/2-.46],[xx,base+h+.44,z-d/2-.46],.069)
   strip(0xa0a397,xx,base+h+.43,z-d/2-.23,.15,.15,.57)
   if(w>11){
    for(let j=0;j<5;j++)strip(steel,x+w*.21,base+h+.6+j*.15,z-1.2+s*1.82,2.98,.081,.075)
    if(style!=='raw')for(let i=0;i<5;i++){
     if(s>0)strip(steel,x+(i-2)*1.04,base+h+1.02,z-2.3,.97,.094,1.56,-.32)
     strip(aluminium,x+(i-2)*1.04,base+h+.471,z-2.3+s*.6,.05,1+.38*s,.05)
    }
   }
  }
 }
 function doorway(x,z,w,facing){
  const zz=z+facing*.35
  doorHardware(strip,x,.401,zz,1.78,2.48,facing===1?0:PI)
  for(const s of [-1,1]){
   strip(white,x+s*w*.29,1.48,zz,.068,2.91,.11)
   strip(0xfff4c5,x+s*2.16,3.01,z+1.79*facing,1.15,.071,.27)
   box(0x635850,x+s*w*.43,.36,z+2.67*facing,.53,.73,.6)
  }
  for(let h of [.44,2.49])strip(aluminium,x,h,zz,w*.58,.102,.094)
  strip(white,x,3.055,z+facing*3.25,w+.22,.117,.48)
 }
 // Horizontal sun screens, stair cores and workshop service bays.
 function department(name,x,z,w,d,n){
  const front=z+d/2,h=n*3.38
  function blades(xx,y,zz,count,span,length,color){
   for(let j=0;j<count;j++)strip(color,xx,y+(j-(count-1)/2)*span,zz,length,.063,.22,.29)
  }
  function exhaust(xx,zz,r){
   add(cyl,0x635147,xx,h+r*1.58,zz,r,3.16*r,r)
   for(let j of [1.77,2.44,3.14])add(cyl,aluminium,xx,h+r*j,zz,r*1.16,.105,r*1.16)
   add(cyl,steel,xx,h+r*3.3,zz,r*.91,.088,r*.91)
  }
  if(name==='BOILER LAB'){
   for(let s of [-1,1]){
    const xx=x+s*w*.35
    box(steel,xx,1.53,front+.166,3.92,2.94,.24)
    blades(xx,1.58,front+.31,17,.16,3.76,0x898c85)
    box(0x963f30,xx,3,front+.59,4.6,.16,1.32)
   }
   exhaust(x-w*.31,z,1.04)
  }
  if(name==='ELECTRICAL MACHINES'||name==='FLUID MECHANICS'||name==='CE LAB'){
   const axis=name==='CE LAB'?1:-1
   const color=name==='CE LAB'?0xb8553e:name==='ELECTRICAL MACHINES'?0x55778a:0x4a918f
   for(let f=0;f<n;f++)for(let s of [-1,1]){
    blades(x+s*w*.34,1.99+f*3.38,front+.56,4,.18,w*.28,color)
   }
   box(color,x+axis*(w/2-.62),h/2,front+.49,1.23,h,.97)
  }
  if(name==='GCE & MTE'||name==='ELECTRONICS LAB'||name==='ELECTRICAL MEASUREMENTS'){
   const xx=x+(name==='ELECTRONICS LAB'?-1:1)*w*.32
   box(0x284550,xx,h/2,front+.67,3.87,h,.57)
   for(let j=-3;j<=3;j++)box(name==='GCE & MTE'?white:teak,xx+j*.61,h/2,front+1.06,.131,h+.44,.57)
   for(let j=0;j<n;j++)strip(steel,xx,1.4+j*3.38,front+1,3.91,.12,.1)
  }
  if(name==='EEE'||name==='URP & CE LAB'){
   const xx=x+(name==='EEE'?1:-1)*(w*.5-2)
   box(0x284550,xx,h/2,front+1.51,3.76,h,.43)
   for(let i=-3;i<=3;i++)box(name==='EEE'?white:teak,xx+.61*i,h/2,front+1.89,.17,h,.72)
   box(white,xx,h+.12,front+1.77,4.32,.22,1.98)
  }
  if(name==='ME & METROLOGY'||name==='ACADEMIC BLOCK'||name==='NEW BLOCK'){
   for(let j=0;j<n;j++)for(let s of [-1,1]){
    blades(x+s*(w/2-2.3),j*3.38+1.37,front+3.21,5,.188,2.63,0xc5baa6)
   }
   const core=x+(name==='ME & METROLOGY'?2:-2)
   for(let f=1;f<n;f++){
    box(0x284550,core,f*3.38+1.68,front+.54,3.27,3.35,.23)
    strip(aluminium,core,f*3.38+1.89,front+.71,3.39,.067,.07)
   }
   for(let s of [-1,0,1])box(white,core+s*1.69,(h+3.38)/2,front+.86,.127,h-3.38,.57)
  }
  if(name==='PHYSICAL EDUCATION'||name==='SERVICE BLOCK'){
   for(let j=-4;j<=4;j++)strip(steel,x+1.7*j,3.15,front+1.09,.11,.117,2.24,.16)
   box(0x3b777c,x,3.26,front+1,15.65,.12,2.55,.16)
  }
 }
 function archway(x,y,z,span,h){
  for(let j=0;j<12;j++){
   const a=j*PI/12,b=a+PI/12
   const dx=span*(cos(b)-cos(a)),dy=h*(sin(b)-sin(a))
   strip(white,x+span*cos(a)+dx/2,y+h*sin(a)+dy/2,z,Math.hypot(dx,dy)+.072,.215,.37,0,0,Math.atan2(dy,dx))
  }
 }
 function hall(x,z,w,n){
  const count=Math.floor(w/4),bay=w/count
  for(let i=0;i<=count;i++){
   const xx=x-w*.5+i*bay
   box(white,xx,1.69*n,z+1.05,.32,3.38*n,.46)
   if(i===count)break
   for(let f=1;f<n;f++)archway(xx+bay*.5,f*3.38+2.06,z+1.05,bay*.5,.91)
  }
  for(let f=1;f<n;f++){
   box(white,x,f*3.38,z+.7,w+.39,.32,1.67)
   for(let j=1;j<5;j++)strip(j===4?teak:steel,x,f*3.38+.25*j,z+1.18,w,.053,.051)
  }
 }
 return {strip,windowFrame,sideWindow,exterior,doorway,department,hall}
}

// Detail a pair of doors in the plane of an existing recess. Keep grilles,
// floor heights and access clearances specific to each building.
export function doorHardware(strip,x,y,z,width,height,angle=0){
 const u=cos(angle),v=sin(angle)
 const fit=(c,a,b,q,w,h,d)=>strip(c,x+a*u+q*v,y+b,z+q*u-a*v,w,h,d,0,angle)
 fit(steel,0,height/2,0,.055,height,.067)
 fit(steel,0,height-.36,0,width,.077,.082)
 for(const s of [-1,1]){
  fit(aluminium,s*(width/2-.038),height/2,0,.076,height,.078)
  fit(steel,s*width/4,.108,0,width/2-.099,.19,.067)
  fit(0xbba471,s*.139,1.135,.135,.041,.599,.047)
  for(let h of [.86,1.41])fit(steel,.139*s,h,.07,.056,.055,.166)
  fit(0xd7dfd9,s*width*.25,1.45,.041,width*.39,.03,.016)
 }
}
