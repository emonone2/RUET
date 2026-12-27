import * as T from 'three'
const PI=Math.PI, {sin,cos}=Math, V=T.Vector3
let seed=173
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function pick(a){return a[Math.floor(rand()*a.length)]}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function grain(grass){
 const tex=texture(512,512,(ctx,w,h)=>{
 ctx.fillStyle=grass?'#87ab46':'#88888a';ctx.fillRect(0,0,w,h)
 for(let i=0;i<68000;i++){
   ctx.fillStyle=grass?pick(['#395b252e','#fee65b33','#547d2e55']):pick(['#37364839','#faf3e938','#64514124'])
   let s=rand()*1.8+.4;ctx.fillRect(rand()*w,rand()*h,s,grass?3*s:s)
 }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return new T.MeshLambertMaterial({map:tex})
}
export function campus(scene,lite){
 const shadeSpots=[],blockers=[],solid=[], batches=new Map(),mat=new T.MeshLambertMaterial(),dummy=new T.Object3D()
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,12),round=new T.CylinderGeometry(1,1,1,48),leaf=new T.DodecahedronGeometry(1),stone=new T.IcosahedronGeometry(1,0)
 const up=new V(0,1,0)
 function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  if(rx.isQuaternion)dummy.quaternion.copy(rx);else dummy.rotation.set(rx,ry,rz)
  dummy.updateMatrix()
  let key=g.id+' '+Math.floor(x/48)+' '+Math.floor((z+24)/48)
  if(!batches.has(key)) batches.set(key,{g,list:[]})
  batches.get(key).list.push([dummy.matrix.clone(),new T.Color(c)])
 }
 const box=(...a)=>add(cube,...a)
 function rod(c,a,b,r){
   const u=new V(...a),v=new V(...b),m=u.clone().lerp(v,.5)
   add(cyl,c,...m,r,u.distanceTo(v),r,new T.Quaternion().setFromUnitVectors(up,v.sub(u).normalize()))
 }
 function block(x,z,w,d,h=20,y=0){
  let bounds=new T.Box3(new V(x-w/2,y,z-d/2),new V(x+w/2,h+y,z+d/2))
  solid.push(bounds);if(y<1.8)blockers.push(bounds)
 }
 function panel(x,y,z,w,h,paint,angle=0){
   let tex=texture(768,Math.round(768*h/w),paint)
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.2}))
   m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
 }
 function label(x,y,z,w,h,str,color='#142b43',angle=0){
  panel(x,y,z,w,h,(ctx,W,H)=>{
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=H*.78+'px UI,Bangla';ctx.fillText(str,W/2,H*.51,W*.98)
  },angle)
 }
 const road=grain(false),lawn=grain(true);if(lite)road.map.anisotropy=lawn.map.anisotropy=1
 function land(material,x,y,z,w,d){
   const g=new T.PlaneGeometry(w,d);let uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/9,uv.getY(i)*d/9)
   const m=new T.Mesh(g,material);m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m)
 }
 land(lawn,0,-.014,-60,1400,1400)
 land(road,0,0,17,340,23)
 land(road,0,.007,-60,17,152)
 land(road,0,.012,-57,172,9)
 land(road,0,.012,-130,172,10)
 land(road,-80,0,-66,9,133);land(road,80,0,-66,9,133)
 const white=0xf2f1e8,grey=0xd7d9d4,brick=0xae4931,glass=0x284757,metal=0x526475
 // Terracotta sidewalks and white curb stones
 for(let s of [-1,1]){
  for(let [a,b] of [[-4,-51],[-63,-124]]){
    box(0xcea584,s*9.6,.042,(a+b)/2,2.3,.12,a-b)
    for(let z=a;z>b;z--)box(z%2?white:0x475359,s*8.48,.084,z,.25,.17,.99)
  }
  for(let x=14;x<104;x++)box(x%2?white:0x46505a,s*x,.078,5.4,.996,.16,.28)
  box(0xd0aa8f,s*58,.048,3.4,89,.12,3.9)
  for(let i=0;i<23;i++)box(0xfff4cf,s*(16+i*4),.018,16.8,2,.016,.12)
  box(0xfde4a0,s*59,.018,6.15,92,.01,.1)
 }
 for(let z=-12;z>-125;z-=6)if(Math.abs(z+57)>6)box(0xfff1ce,0,.015,z,.13,.012,2.9)
 for(let x=-7.5;x<8;x+=1.5)box(white,x,.02,-50,.74,.02,2.35)
 // Gate, elliptical island and guard house
 for(let [r,y,h,c] of [[7.45,.09,.2,0xd4a78c],[6.9,.19,.14,0xe18866],[6.05,.42,.5,brick],[6.08,.68,.065,0xe6a281],[6,.74,.12,0x476d2e]]){
   add(round,c,0,y,1.45,r,h,r*.57)
 }
 for(let i=0;i<28;i++){
  let a=i*PI/14
  rod(grey,[6*cos(a),.68,1.45+3.42*sin(a)],[6*cos(a),1.36,1.45+3.42*sin(a)],.026)
  for(let j=0;j<4;j++)rod(white,[6*cos(a),.85+j*.17,1.45+3.42*sin(a)],[6*cos(a+PI/14),.85+j*.17,1.45+3.42*sin(a+PI/14)],.018)
 }
 for(let i=0;i<125;i++){
  let a=rand()*PI*2,r=4.15+rand()*1.08
  add(leaf,pick([0x73942a,0x639626,0x88aa34,0x407a33]),r*cos(a),1.3+rand()*.22,1.45+.57*r*sin(a),.82,.71,.67,a,a)
 }
 block(0,1.4,11,5.9,1.75)
 box(grey,0,2,-.5,7.55,4,3.3);block(0,-.5,7.55,4,4.3)
 for(let s of [-1,1]){
   box(glass,s*2.65,2.24,1.18,1.62,1.85,.075)
   box(white,s*2.65,2.2,1.25,.06,1.9,.08);box(white,s*2.65,2.3,1.25,1.66,.07,.08)
   box(glass,s*3.8,2.24,-.5,.08,1.85,2.66)
 }
 box(white,0,3.34,-.42,8.4,.16,4.4)
 box(0xe3e2dd,0,3.96,1.8,2.92,7.92,1.62)
 block(0,1.8,2.92,1.62,8)
 box(0xb1b5ae,0,7.22,1.79,3.12,.14,1.72)
 label(0,6.72,2.62,2.57,.26,'প্রভু হে জ্ঞান দাও')
 panel(0,6,2.63,.73,.73,(ctx,w)=>{
  for(let [r,c] of [[380,'#b67a32'],[347,'#fff6cf'],[300,'#1a527e'],[214,'#86cdeb'],[140,'#eb7c47']]){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(w/2,w/2,r,0,7);ctx.fill()
  }
  ctx.fillStyle='white';ctx.font='154px UI';ctx.textAlign='center';ctx.fillText('RUET',384,451)
 })
 ;['রাজশাহী','প্রকৌশল ও প্রযুক্তি','বিশ্ববিদ্যালয়'].forEach((a,i)=>label(0,5.13-i*.56,2.63,[1.6,2.66,2.32][i],.53,a))
 label(0,3.2,2.63,1.52,.4,'RUET','#9b582a')
 // Tapered sweeping arch
 let shape=new T.Shape()
 const arc=(t,r)=>[r*sin(t),1.55+r*.392*cos(t)]
 for(let j=0;j<=64;j++){let a=-.18+1.99*j/64;let p=arc(a,15.55);j?shape.lineTo(...p):shape.moveTo(...p)}
 for(let j=64;j>=0;j--)shape.lineTo(...arc(-.18+1.99*j/64,14.52))
 shape.closePath()
 let arch=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:1.97,bevelEnabled:false}),new T.MeshLambertMaterial({color:grey}))
 arch.position.z=.82;arch.castShadow=arch.receiveShadow=true;scene.add(arch)
 for(let j=0;j<32;j++){let [x,y]=arc(j*1.75/32,15);block(x,1.8,.95,2,1.05,y-.54)}
 box(white,-13.2,3,1.7,1.62,6,2.74);block(-13.2,1.7,1.62,2.74,6)
 for(let s of [-1,1]){
   box(grey,s*11.95,1.25,1.6,2.16,2.5,2.5);block(s*11.95,1.6,2.16,2.5,2.5)
   label(s*11.75,2,2.87,1.22,.46,s===1?'OUT':'IN')
   for(let j=0;j<17;j++){
    let x=s*(16+j*4.4)
    box(brick,x,1,.3,4.4,2,.42);box(grey,x,2.54,.3,4.45,.16,.55)
    box(white,x,1.33,.31,.34,2.66,.6)
    for(let y=1.98;y<2.5;y+=.14)box(metal,x,y,.32,4.4,.04,.09)
   }
   block(51*s,.3,74,.57,2.6)
 }
 for(let z of [1,2.34]){
  for(let y of [6.12,6.83])box(grey,-7,y,z,12.7,.09,.09)
  for(let i=0;i<36;i++){
   let x=-13.33+i*.35
   rod(white,[x,6.12+(i%2)*.71,z],[x+.35,6.83-(i%2)*.71,z],.035)
   if(i%2===0)rod(grey,[x,6.12,1],[x,6.83,2.34],.045)
  }
 }
 // Academic precinct
 function college(x,z,w,d,n,name,style=0){
  const h=n*3.4
  shadeSpots.push([x,z,w*1.72,d*2.63]);block(x,z,w,d,h+.6)
  box(style?0xe6dfcd:0xb97954,x,h/2,z,w,h,d)
  for(let f=0;f<n;f++){
   let y=f*3.4+1.66
   for(let s of [-1,1]){
    let front=z+s*(d/2+.05)
    box(0x365566,x,y,front,w-.68,1.98,.16)
    box(0x607b87,x,y+.56,front+.09*s,w-.68,.37,.04)
    for(let j=.5;j<w;j+=1.5)box(j%3===.5?white:0x8f9b9c,x-w/2+j,y,front+.14*s,.113,2.27,.19)
    box(white,x,y+1.61,front,w+1.2,style?1.01:.41,style?1.3:2.9)
    if(!style&&f>0)for(let q=0;q<3;q++)box(0x5c4035,x,y-1.33+.31*q,front+1.26*s,w,.075,.075)
    for(let j=1;j<d-1;j+=2.6)box(glass,x+s*(w/2+.04),y,z-d/2+j,.11,1.95,1.66)
    box(white,x,y+1.61,z,w+.62,.37,d+.62)
   }
  }
  for(let j=0;j<=w;j+=4)for(let s of [-1,1])box(white,x-w/2+j,h/2,z+s*(d/2+(style?.3:1.21)),style?.58:.38,h+.48,.47)
  box(grey,x+3,h+.91,z,6,2,4)
  box(glass,x,1.54,z+d/2+.3,5,3.07,.6)
  box(white,x,3.22,z+d/2+1.54,9,.37,4)
  box(style?0x285773:brick,x,3.97,z+d/2+3.45,9,1.21,.38)
  label(x,3.98,z+d/2+3.66,7.9,.68,name,'white')
  for(let a of [-3.9,3.9]){box(white,x+a,1.6,z+d/2+3,.48,3.2,.48);block(x+a,z+d/2+3,.48,.48,3.2)}
  block(x,z+d/2+1.5,9,4,1.4,3.03)
  box(0xc7bfb4,x,.014,z+d/2+5,11,.054,10)
 }
 college(-36,-40,32,12,4,'CIVIL ENGINEERING')
 college(-60,-31,12,31,3,'WORKSHOP',1)
 college(42,-83,48,14,8,'ACADEMIC BUILDING',1)
 college(-38,-105,40,16,5,'ELECTRICAL ENGINEERING')
 college(-65,-91,12,43,3,'LABORATORY')
 college(0,-150,36,15,8,'ADMINISTRATION',1)
 college(62,-47,20,9,3,'CENTRAL LIBRARY')
 college(60,-15,24,12,3,'STUDENT CENTRE',1)
 // Auditorium beside memorial lawn
 box(0xe9eadf,32,5,-43,20,10,13);block(32,-43,20,13,10)
 box(white,32,2.3,-35,24,4.6,4);block(32,-35,24,4,4.6)
 box(glass,32,1.7,-32.96,6,3.4,.18)
 for(let s of [-1,1]){
   box(glass,32+7.8*s,2,-32.89,4,2.74,.16)
   for(let j=-2;j<=2;j++)box(grey,32+7.8*s+j,2,-32.7,.22,3,.58)
   box(white,32+9.4*s,7,-36.44,.64,5.5,.8)
 }
 box(white,32,9.64,-36.35,20,.74,.7)
 box(grey,32,3.41,-32.44,7,.17,1.3)
 label(32,4.01,-32.88,6,.77,'মিলনায়তন')
 label(32,3.6,-31.74,4,.29,'AUDITORIUM')
 land(road,32,.014,-30,17,6)
 // Shaheed Minar, red plaza and steps, facing the main avenue
 box(0xba6151,46,.01,-17,13,.11,21)
 for(let j=0;j<5;j++)box(0x994838,47+j*.34,.13+j*.15,-17,6-j*.62,.22,15-j*.55)
 box(white,48,.82,-17,4,.16,13)
 add(round,0xcf2636,49,3.94,-17,2.25,.25,2.25,0,0,PI/2)
 for(let i=-2;i<=2;i++){
   let z=-17+i*2.55,h=i===0?6.8:5.1-.52*Math.abs(i),x=48-Math.abs(i)*.88
   for(let a of [-.83,.83,0])box(white,x,.8+h/2,z+a,.45,h,a?.23:.13)
   box(white,x,.8+h,z,.5,.31,1.92)
   if(!i)for(let q of [-.83,0,.83])rod(white,[x,7.6,z+q],[x-1.1,8.2,z+q],.13)
   if(!i)box(white,x-1.1,8.2,z,.25,.24,1.94)
 }
 block(48,-17,4.2,13,6.9)
 for(let x=17;x<45;x+=1.4)box(0xd2aa8c,x,.03,-17,1.35,.07,2.66)
 // Pond, field and goal posts
 add(round,0xd4b690,41,.015,-111,21,.09,10.9);add(round,0x409fa2,41,.066,-111,20.4,.025,10.25)
 for(let i=0;i<120;i++){let a=rand()*PI*2,r=rand();box(0x82ced3,41+19*cos(a)*r,.084,-111+10*sin(a)*r,rand()*2,.005,.04)}
 for(let s of [-1,1]){
  let x=-36+s*17
  for(let z of [-80,-74])box(white,x,1.22,z,.12,2.5,.12)
  box(white,x,2.5,-77,.12,.14,6)
  box(white,x,.006,-77,.09,.025,20)
  box(white,-36,.006,-77+s*10,34,.025,.09)
 }
 box(white,-36,.006,-77,.09,.025,20)
 // A parked campus bus
 function bus(x,z){
   block(x,z,9.6,2.7,3.15)
   box(0xffedd1,x,1.79,z,9.6,2.7,2.7)
   box(0xa73229,x,.74,z,9.68,.55,2.79)
   box(0xda482d,x,1.16,z,9.68,.14,2.79)
   for(let s of [-1,1]){
    for(let i=0;i<9;i++)box(glass,x-4+i,2.37,z+s*1.36,.91,1.01,.04)
    box(glass,x+s*4.81,2.29,z,.055,1.28,2.42)
    for(let a of [-3.1,3.1]){
     add(cyl,0x222730,x+a,.56,z+s*1.28,.56,.37,.56,PI/2)
     add(cyl,metal,x+a,.56,z+s*1.28,.3,.4,.3,PI/2)
    }
   }
   label(x,1.54,z+1.37,6,.42,'রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়')
 }
 bus(-26,-21);bus(26,-65)
 for(let s of [-1,1])for(let z of [-9,-40,-68,-101,-120]){
  let x=s*9.5;rod(metal,[x,0,z],[x,6.5,z],.082);rod(metal,[x,6,z],[x-s*1.66,6.78,z],.08)
  box(0x293745,x-1.8*s,6.74,z,.93,.14,.43)
  box(0xfff2b8,x-1.8*s,6.65,z,.78,.05,.34)
  box(0x135065,x+s*.61,4.1,z,1.16,2.73,.057)
  box(0xed5929,x+s*.61,2.82,z,1.16,.16,.067)
  label(x+s*.61,4.12,z+.04,1,.39,'RUET','white')
 }
 // Tree clusters, branch forks, leaf sprays
 function tree(x,z,size=1,far=false){
  shadeSpots.push([x,z,12*size,10*size])
  let h=(6.3+rand()*3.4)*size,base=pick([0x493833,0x574136,0x534139])
  let dx=rand()*1.7-.85
  rod(base,[x,0,z],[x+dx*.66,h*.76,z],h*.043)
  if(!far)block(x,z,h*.076,h*.076,h*.72)
  let hue=.21+rand()*.09, count=far?4:8
  for(let j=0;j<count;j++){
   const a=2.4*j,r=(j+1)/count*h*.48,xx=x+dx+r*cos(a),zz=z+r*sin(a),yy=h*1.2-r*.82
   if(!far)rod(base,[x+dx*.44,h*(.4+rand()*.18),z],[xx,yy,zz],h*.02)
   const scale=h*(.24+rand()*.1)
   let l=.22+rand()*.09+(1-j/count)*.08
   add(leaf,new T.Color().setHSL(hue,.48,l,T.SRGBColorSpace),xx,yy,zz,scale*1.24,scale*.86,scale*1.17,rand(),a)
   if(!far)for(let k=0;k<(lite?4:12);k++){
    let ang=k*2.4,p=rand()*1.2,dy=(rand()-.41)*scale
    let tint=new T.Color().setHSL(hue-.024,.57,l+dy/scale*.14+.02,T.SRGBColorSpace)
    add(stone,tint,xx+scale*p*cos(ang),yy+dy,zz+scale*p*sin(ang),scale*.55,scale*.45,scale*.64,rand(),ang)
   }
  }
 }
 function palm(x,z,h){
  rod(0x74644b,[x,0,z],[x,h,z],.21);block(x,z,.43,.43,h)
  for(let j=0;j<13;j++){
   let a=2.4*j,span=2.8+rand()*1.69,c=pick([0x438230,0x377544,0x8fba37,0x407426])
   for(let k=0;k<8;k++){
    let t=(k+.5)/8,y=h+4*t-(span+1)*t*t
    add(leaf,c,x+span*t*cos(a),y,z+span*t*sin(a),.55,.115,.18+.37*sin(PI*t),0,-a,Math.atan((4-2*(span+1)*t)/span))
   }
  }
 }
 for(let z of [-9,-20,-31,-43,-66,-78,-91,-107,-120]){
   tree(-12,z,1.18);tree(12,z-1,1.04)
 }
 for(let [x,z,h] of [[-19,3,1.45],[22,2,1.33],[-25,-9,1.22],[-36,-4,1.42],[31,-4,1],[-42,-21,1.2],[52,-28,1],[20,-33,.83],[43,-37,.74],[-15,20,1.35],[25,25,1.38]])tree(x,z,h)
 palm(15,-6,12);palm(18,-8,9.4);palm(-16,-4,11.3)
 for(let x of [21,42])for(let z of [-25,-9])palm(x,z,9+rand()*3)
 for(let j=0;j<18;j++)for(let s of [-1,1])tree((70+rand()*3)*s,-6-j*7,1,true)
 for(let x=-90;x<=90;x+=8){
   tree(x,32+rand()*8,1.3,true);tree(x,-164+rand()*5,1.25,true)
   if(Math.abs(x)>29)tree(x,-2,1.12,true)
 }
 for(let i=0;i<90;i++)tree((rand()<.5?1:-1)*(88+rand()*24),-rand()*164,1.3,true)
 for(let x=-103;x<107;x+=7){
   tree(x,-177+rand()*9,1.28,true)
   if(Math.abs(x)>21)tree(x,45+rand()*8,1.2,true)
 }
 for(let j=0;j<167;j++){
  let x=rand()*390-195,z=pick([-229,89])+rand()*47
  if(j%2){x=pick([1,-1])*(122+rand()*72);z=rand()*300-200}
  let h=7+rand()*22
  box(pick([0xffefd9,0xcfab97,0xb0cfda,0xd8d4cd]),x,h/2,z,14,h,14)
  for(let f=3;f<h;f+=3)box(0x638090,x,f,z,14.1,1.35,14.1)
 }
 for(let s of [-1,1]){
  for(let j=0;j<160;j++){
   let z=-5-j*.74
   if(Math.abs(z+57)<6)continue
   let x=11.54*s
   add(leaf,pick([0x528232,0x89a635,0x436d2d]),x,.46,z,.81,.47+rand()*.26,.78,rand())
   if(rand()<.45)add(stone,pick([0xf06233,0xffcb40,0xf1968c]),x-s*.34,.97,z,.15,.15,.17)
  }
  for(let j=0;j<95;j++){
   let x=s*(15+j*.61)
   add(leaf,pick([0x8daf2c,0x548331]),x,.53,1.43,.74,.69,.76,rand())
  }
 }
 for(let k=0;k<890;k++){
  let x=rand()*90-45,z=k<480?rand()*13+4:rand()*-120
  if(z<0&&Math.abs(x)<5)continue
  add(stone,pick([0xe9a540,0xbb772d,0xd3c156,0x8e9b37]),x,.038,z,.04+rand()*.085,.012,.039,0,rand()*6)
 }
 for(let i=0;i<140;i++){
   const angle=i*.214,dist=183+rand()*60,h=5+rand()*13
   box(pick([0xbdcee2,0xd6dcd7,0xddbea9]),cos(angle)*dist,h/2,-63+sin(angle)*dist,h,h,14)
 }
 // Soft contact under canopies and the buildings
 shadeSpots.push([0,1,20,14],[32,-41,39,32],[-26,-21,15,7],[26,-65,15,7])
 const shadow=texture(128,128,ctx=>{
  const gradient=ctx.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'#101e2ae0');gradient.addColorStop(.42,'#15283170');gradient.addColorStop(1,'#162b3900')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 })
 const ao=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),shadeSpots.length)
 shadeSpots.forEach(([x,z,w,d],i)=>{
   dummy.position.set(x,.039,z);dummy.rotation.set(-PI/2,0,0);dummy.scale.set(w,d,1);dummy.updateMatrix();ao.setMatrixAt(i,dummy.matrix)
 })
 scene.add(ao)
 for(const {g,list} of batches.values()){
  const m=new T.InstancedMesh(g,mat,list.length)
  list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
  m.castShadow=m.receiveShadow=true;scene.add(m)
 }
 // Sky dome with fractal cloud banks
 const skyTexture=texture(2048,512,(ctx,w,h)=>{
  const data=ctx.createImageData(w,h),n=Float32Array.from({length:65536},rand)
  function noise(x,y){
   const a=Math.floor(x),b=Math.floor(y),dx=x-a,dy=y-b
   const u=dx*dx*(3-2*dx),v=dy*dy*(3-2*dy),f=(i,j)=>n[(i&255)+(j&255)*256]
   return ((1-u)*f(a,b)+u*f(a+1,b))*(1-v)+((1-u)*f(a,b+1)+u*f(a+1,b+1))*v
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let t=Math.max(0,(y/h-.22)/.78),p=t**3.6,c=0
   for(let i=1;i<=32;i*=2)c+=noise(x/118*i,y/36*i)/i
   let a=Math.min(1,Math.max(0,(c-1.06)*3.6))*.91
   let l=(x+w*y)*4
   data.data[l]=(39+192*p)*(1-a)+255*a
   data.data[l+1]=(131+114*p)*(1-a)+253*a
   data.data[l+2]=(215+39*p)*(1-a)+249*a
   data.data[l+3]=255
  }
  ctx.putImageData(data,0,0)
 })
 const sky=new T.Mesh(new T.SphereGeometry(340,56,28,0,PI*2,0,PI*.55),new T.MeshBasicMaterial({map:skyTexture,side:T.BackSide,fog:false,depthWrite:false}))
 sky.renderOrder=-2;scene.add(sky)
 scene.background=new T.Color(0xdbeaff);scene.fog=new T.FogExp2(0xc4e5fc,.0083)
 scene.add(new T.HemisphereLight(0xe2eeff,0xf4d3ba,1.49))
 const sun=new T.DirectionalLight(0xffebc8,2.24)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(lite?1024:2048)
 Object.assign(sun.shadow.camera,{near:1,far:265,left:-75,right:75,top:75,bottom:-75})
 sun.shadow.normalBias=.048;sun.shadow.bias=-.00032
 scene.add(sun,sun.target)
 function sunlight(x,z){
  sun.position.set(x+48,104,z+55);sun.target.position.set(x,0,z)
 }
 sunlight(0,-24)
 return {blockers,solid,sky,sunlight}
}
