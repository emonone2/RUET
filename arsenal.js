import * as T from 'three'
import {slot,ring,oct,soft,rail,cartridges,lower,counter,guard,gripAxis,grain} from './armory.js'
import {hand} from './hands.js'
// The show pieces of the rack: a dragon rifle, a night rifle, a storm machine
// gun, a golden pistol and two knives. Same kit and same axes as the others;
// the knives stand upright, blade along +Y, in the plane that faces the player.
const {PI,sin,cos,min,max,abs,hypot,random}=Math,V=T.Vector3,sides=[-1,1]
export const extras=[
 {id:'dragon',name:'AGNI DRAGON',kind:'DRAGON',bn:'অগ্নি ড্রাগন রাইফেল',size:30,gap:.11,auto:true,power:1.35,kick:1.25,wide:1,sight:.0745,hip:[.17,-.15,-.47],aim:-.36,muzzle:-.52,flash:1.5,fire:0xff9a2e,
  trail:{color:0xff6a14,core:0xfff0b8,width:.04,length:15,speed:220,smoke:.16}},
 {id:'night',name:'RAAT RIFLE',kind:'NIGHT',bn:'রাতের রাইফেল',size:30,gap:.073,auto:true,power:1,kick:.85,wide:.9,sight:.098,hip:[.165,-.158,-.46],aim:-.34,muzzle:-.455,flash:1.25,fire:0x9a5cff,
  trail:{color:0x8a3cff,core:0xf0e0ff,width:.034,length:18,speed:250,smoke:.16}},
 {id:'storm',name:'BOJRO LMG',kind:'STORM',bn:'বজ্র মেশিনগান',size:100,gap:.098,auto:true,power:1.5,kick:1.2,wide:1.35,sight:.118,hip:[.19,-.17,-.5],aim:-.4,muzzle:-.53,flash:1.6,fire:0x9fd4ff,time:2.7,
  trail:{color:0x58b4ff,core:0xffffff,width:.042,length:19,speed:240,smoke:.18}},
 {id:'gold',name:'SHONA-17',kind:'GOLD',bn:'সোনালি পিস্তল',size:17,gap:.15,auto:false,power:1.6,kick:1.55,wide:.85,sight:.0265,hip:[.11,-.098,-.43],aim:-.47,muzzle:-.165,flash:1.05,fire:0xffd24a,time:1.65,small:true,
  trail:{color:0xffb52e,core:0xfff6d0,width:.036,length:13,speed:200,smoke:.12}},
 {id:'butterfly',name:'PROJAPOTI',kind:'KNIFE',bn:'প্রজাপতি চাকু',blade:true,reach:2.5,size:1,gap:.42,auto:true,power:2.4,kick:0,wide:0,sight:0,hip:[.135,-.16,-.42],aim:-.42,muzzle:-.1,flash:0},
 {id:'tiger',name:'BAGH',kind:'KNIFE',bn:'বাঘ চাকু',blade:true,reach:2.6,size:1,gap:.5,auto:true,power:3,kick:0,wide:0,sight:0,hip:[.15,-.17,-.43],aim:-.43,muzzle:-.1,flash:0}
]
// ---- Painted surfaces --------------------------------------------------
// Each picture comes with a second one of the parts that shine by themselves.
function painted(size,draw){
 return [false,true].map(lit=>{
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');let seed=7
  const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;draw(g,size,lit,rnd)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
 })
}
// Draws the same thing on all nine copies of the tile, so that it repeats.
const wrapped=(g,s,f)=>{for(const x of [-s,0,s])for(const y of [-s,0,s]){g.save();g.translate(x,y);f();g.restore()}}
function surfaces(mats){
 if(mats.veins)return
 const lit=([map,emissiveMap],o,glow=1)=>new T.MeshStandardMaterial({vertexColors:true,map,emissiveMap,emissive:0xffffff,emissiveIntensity:glow,...o})
 mats.silver=new T.MeshStandardMaterial({vertexColors:true,metalness:.95,roughness:.3,roughnessMap:mats.steel.roughnessMap});grain.silver=.09
 mats.copper=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:.34,roughnessMap:mats.steel.roughnessMap});grain.copper=.07
 // Purple lightning under black lacquer.
 mats.veins=lit(painted(512,(g,s,on,rnd)=>{
  g.fillStyle=on?'#000':'#0d0b18';g.fillRect(0,0,s,s);if(!on)for(let i=0;i<50;i++){g.fillStyle=`rgba(${40+rnd()*30|0},${20+rnd()*20|0},${90+rnd()*60|0},.16)`;const x=rnd()*s,y=rnd()*s,r=20+rnd()*60;wrapped(g,s,()=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()})}
  for(let i=0;i<17;i++){let x=rnd()*s,y=rnd()*s,a=rnd()*6.28;const p=[[x,y]];for(let k=0;k<11;k++){a+=(rnd()-.5)*1.5;x+=cos(a)*26;y+=sin(a)*26;p.push([x,y])}
   wrapped(g,s,()=>{g.lineCap=g.lineJoin='round';for(const [w,c] of on?[[13,'rgba(96,24,240,.28)'],[5,'#7a2cff'],[1.8,'#dcb8ff']]:[[7,'#4a1ab0'],[3,'#a064ff']]){g.strokeStyle=c;for(let k=1;k<p.length;k++){g.lineWidth=w*(1-k/p.length*.75);g.beginPath();g.moveTo(...p[k-1]);g.lineTo(...p[k]);g.stroke()}}})}
 }),{metalness:.35,roughness:.3},1.25);grain.veins=.13
 // Flames between tiger stripes.
 mats.stripes=lit(painted(512,(g,s,on,rnd)=>{
  g.fillStyle=on?'#000':'#0b0807';g.fillRect(0,0,s,s)
  for(let i=0;i<14;i++){const x=(i%2)*s*.42+rnd()*60,y=i*s/14,l=200+rnd()*120,w=30+rnd()*14,b=(rnd()-.5)*50,f=g.createLinearGradient(x,0,x+l,0);f.addColorStop(0,'#c22c05');f.addColorStop(.45,'#ffb02a');f.addColorStop(1,'#e04808')
   wrapped(g,s,()=>{g.fillStyle=f;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y+b-w,x+l,y+34);g.quadraticCurveTo(x+l*.45,y+b+w,x,y);g.fill()})}
 }),{metalness:.3,roughness:.34},.95);grain.stripes=.1
 // Blue streaks along polished handles.
 mats.streaks=lit(painted(256,(g,s,on,rnd)=>{
  g.fillStyle=on?'#000':'#07104a';g.fillRect(0,0,s,s)
  for(let i=0;i<15;i++){const x=rnd()*s,y=rnd()*s,l=60+rnd()*120,w=3+rnd()*9,c=rnd()<.4?'#58c8ff':'#1a5cff';wrapped(g,s,()=>{g.fillStyle=c;g.globalAlpha=on?.75:1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w,y+l*.5,x+w*.3,y+l);g.quadraticCurveTo(x-w*.6,y+l*.5,x,y);g.fill()})}
 }),{metalness:.6,roughness:.2},.8);grain.streaks=.05
 // Gold scrolls on black.
 mats.scrolls=lit(painted(512,(g,s,on,rnd)=>{
  g.fillStyle=on?'#000':'#14110d';g.fillRect(0,0,s,s);if(on)return;g.lineCap='round'
  for(let i=0;i<20;i++){const x=rnd()*s,y=rnd()*s,a=rnd()*6.28,d=rnd()<.5?-1:1,r=26+rnd()*30;wrapped(g,s,()=>{g.strokeStyle=i%3?'#c8902c':'#f4cf6a';for(let k=0;k<26;k++){const t=k/26,q=r*(1-t*.86),u=a+d*t*9;g.lineWidth=7*(1-t*.6);g.beginPath();g.arc(x+q*cos(u),y+q*sin(u),.6,0,7);g.stroke()}})}
 }),{metalness:.85,roughness:.34},0);grain.scrolls=.06
 // The storm inside the glass ball.
 mats.storm=lit(painted(256,(g,s,on,rnd)=>{
  g.fillStyle=on?'#12306e':'#2a5cae';g.fillRect(0,0,s,s);for(let i=0;i<46;i++){const x=rnd()*s,y=rnd()*s,r=12+rnd()*40,a=rnd()*6;wrapped(g,s,()=>{g.strokeStyle=rnd()<.5?'rgba(190,228,255,.4)':'rgba(70,140,255,.5)';g.lineWidth=2+r*.12;g.beginPath();g.arc(x,y,r,a,a+2.4);g.stroke()})}
 }),{metalness:0,roughness:.25},.95);grain.storm=.1
}
// ---- Shapes ------------------------------------------------------------
// A claw: a bent sliver from a to b, `w` wide at the root. `both`: thin at
// either end, like a stripe.
function claw(a,b,bend,w,both=false,n=9){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy),nx=-dy/l,ny=dx/l,up=[],dn=[]
 for(let i=0;i<=n;i++){const t=i/n,q=bend*4*t*(1-t),h=w/2*(both?sin(PI*t)**.8:(1-t)**.75)+.00018,x=a[0]+dx*t+nx*q,y=a[1]+dy*t+ny*q;up.push([x-nx*h,y-ny*h]);dn.unshift([x+nx*h,y+ny*h])}
 return [...up,...dn]
}
// One dragon scale: a leaf of horn over a burning edge. `n` faces outwards
// and `a` is where its tip points.
function scale(b,p,n,a,size,color,glow){
 const z=new V(...n).normalize(),y=new V(...a).addScaledVector(z,-new V(...a).dot(z)).normalize(),x=new V().crossVectors(y,z),m=new T.Matrix4().makeBasis(x,y,z)
 const leaf=(mat,c,k,lift,tip)=>{
  const s=size*k,o=new T.Shape();o.moveTo(-s*.5,-s*.45);o.quadraticCurveTo(-s*.62,s*.15,0,s*.72);o.quadraticCurveTo(s*.62,s*.15,s*.5,-s*.45)
  const g=new T.ExtrudeGeometry(o,{depth:size*.06,bevelEnabled:true,bevelThickness:size*.05,bevelSize:size*.06,bevelOffset:-size*.06,bevelSegments:1,curveSegments:4}),q=g.attributes.position
  // Bulged in the middle and lifted towards the tip.
  for(let i=0;i<q.count;i++){const u=q.getX(i)/s,v=q.getY(i)/s;q.setZ(i,q.getZ(i)+size*(.16*(1-4*u*u*.8)+tip*(v+.45)))}
  g.computeVertexNormals();g.applyMatrix4(m);g.translate(p[0]+z.x*lift,p[1]+z.y*lift,p[2]+z.z*lift);b.put(mat,c,g)
 }
 leaf('glow',glow,1.1,0,.1);leaf('paint',color,.92,size*.055,.13)
}
const ball=(b,mat,color,x,y,z,r,sx=1,sy=1,sz=1,seg=18)=>b.put(mat,color,new T.SphereGeometry(r,seg,Math.round(seg*.7)).scale(sx,sy,sz).translate(x,y,z))
// Fire and ember tones from red to yellow.
const ember=(t,o=new T.Color())=>o.setRGB(1,.09+.52*t,.008+.1*t*t).getHex()
const right=b=>b.part('right',()=>hand(b,{at:[0,-.108,.146],U:gripAxis,A:[1,0,0],F:[0,-.27,-.96],ra:.0165,rf:.0265,elbow:[.12,-.33,.42],point:[[.029,-.076,.137],[.0285,-.066,.112],[.0215,-.067,.088],[.0105,-.073,.066],[-.002,-.075,.0585]]}))
const under=(b,at)=>b.part('left',()=>hand(b,{at,U:[0,-.05,-1],A:[-.35,-.94,0],F:[.94,-.35,0],ra:.047,rf:.034,elbow:[at[0]-.235,at[1]-.255,at[2]+.285],wraps:[[-.1,2.1],[-.1,2.15],[-.1,2.1],[-.1,1.95]],thumb:[[-1.0,.02,.0],[-1.25,.04,.0],[-1.4,.062,-.002],[-1.5,.082,-.004]],wrist:[at[0]-.073,at[1]-.079,at[2]+.067]}))
// The free hand, closed round a magazine at `at`; it works the handle too.
export const grab=(b,at,ra=.021,rf=.033)=>b.part('grab',()=>hand(b,{at,U:[0,1,-.1],A:[-1,0,0],F:[0,0,-1],ra,rf,elbow:[at[0]-.2,at[1]-.27,at[2]+.25],wraps:[[-.15,2.5],[-.15,2.55],[-.15,2.5],[-.15,2.35]],thumb:[[-.7,.026,.002],[-1.15,.04,.002],[-1.75,.05,.002],[-2.2,.052,.001]]}))
// ---- Dragon rifle ------------------------------------------------------
function* dragon(b,mats){
 surfaces(mats);const m='metal',dark=0x1b1718,red=0x7c0f10,gold=0xd99a2c
 yield
 // Barrel, gas tube and the front sight on its block.
 b.lathe('steel',0x1f1d1e,[[-.43,.0085],[-.08,.0085]],{seg:26});b.lathe('steel',0x2a2526,[[-.3,.0001],[-.3,.0085],[-.09,.0085]],{y:.028,seg:24})
 b.beam(m,dark,soft([[-.013,-.013],[.013,-.013],[.013,.03],[.006,.047],[-.006,.047],[-.013,.03]],.004),-.315,-.288);b.beam(m,dark,soft([[-.0125,.043],[.0125,.043],[.014,.084],[.0095,.084],[.0078,.056],[-.0078,.056],[-.0095,.084],[-.014,.084]],.002),-.307,-.297);b.box('steel',0x3a3436,0,.0635,-.302,.0017,.0215,.0022,{r:0});b.box('glow',0xffa52e,0,.0735,-.3006,.0016,.0018,.0005,{r:0})
 yield
 // Handguard, covered in scales that burn at their edges.
 b.beam('paint',0x240a08,oct(.048,.046,.014,-.006),-.275,-.1,{bevel:.003});b.beam('paint',0x240a08,oct(.026,.022,.007,.0285),-.27,-.1,{bevel:.002})
 for(const z of [-.279,-.1])b.beam(m,0x2a2526,oct(.05,.049,.014,-.005),z,z+.008,{bevel:.0016})
 for(let k=0;k<9;k++){for(const s of sides)for(let j=0;j<2;j++){const z=-.265+k*.0195+(j%2)*.0097;if(z>-.105)continue;scale(b,[s*.0245,.006-j*.0165,z],[s,0,0],[0,-.15,1],.0165,j?0x5e0c0c:red,ember(.55-.05*k+.1*j))}scale(b,[0,.0395,-.262+k*.0185],[0,1,0],[0,0,1],.0165,0x6a0e0d,ember(.5))}
 yield
 // Receiver with a folded wing on each side.
 b.plate(m,dark,soft([[-.1,-.028],[-.1,.019],[.17,.019],[.184,.01],[.184,-.036],[.164,-.046],[.03,-.046],[-.07,-.05],[-.092,-.044]],.004),.037,{bevel:.002})
 for(const s of sides){
  const wing=soft([[-.088,.0155],[.0,.0165],[.158,.0155],[.176,.006],[.16,-.001],[.17,-.0135],[.143,-.0155],[.146,-.03],[.11,-.0265],[.106,-.0405],[.066,-.034],[.056,-.0445],[.014,-.0355],[-.06,-.027],[-.082,-.012]],.002)
  b.plate('paint',gold,wing.map(([z,y])=>[z*1.012-.0006,-.0125+(y+.0125)*1.075]),.0026,{x:s*.0193,bevel:.0006,wear:.9});b.plate('paint',red,wing,.0042,{x:s*.0198,bevel:.0012,wear:.4})
  for(const [z,y] of [[.174,.005],[.166,-.0125],[.143,-.0285],[.104,-.0385],[.054,-.0425]])b.plate('paint',0xb51d14,claw([-.082,.008],[z,y],.006,.0042),.0026,{x:s*.0213,bevel:.0007,wear:.8})
  for(let k=0;k<4;k++)b.plate('glow',ember(.35+.15*k),claw([-.07+k*.006,.003-k*.006],[.155-k*.03,.0005-k*.0112],.005,.0011,true),.0008,{x:s*.0222,bevel:0})
  for(const [y,z] of [[-.02,-.083],[-.04,.018],[.011,.172]])b.screw(s*.0196,y,z,.003)
 }
 yield
 // Ejection port and the bolt, with its handle on the left.
 b.box('polymer',0x050404,.0188,.0095,.03,.002,.0105,.07,{r:0,wear:0})
 b.part('bolt',()=>{b.box('mirror',0xa09a98,.0196,.0095,.02,.0018,.0085,.045,{r:.0008});b.box('steel',0x3a3436,-.026,.0215,-.045,.018,.0075,.013,{r:.002});b.plate('steel',0x4a4244,claw([-.052,.0235],[-.02,.04],-.006,.009),.0085,{x:-.0375,bevel:.0018});b.rod('knurl',0x4c4547,-.039,.0215,-.0455,.0062,.014,{ry:PI/2})})
 yield
 // Top cover: a back of scales, larger and brighter towards the player.
 b.beam('paint',0x2a0a07,soft([[-.0185,.015],[.0185,.015],[.0185,.026],[.011,.039],[-.011,.039],[-.0185,.026]],.006),-.082,.168,{bevel:.003})
 for(let k=0;k<13;k++){for(let j=-2;j<=2;j++){const a=j*.52+(k%2?.26:0),z=-.072+k*.0188,r=.0205;if(abs(a)>1.32||j===2&&k%2)continue;scale(b,[r*sin(a)*.98,.0195+r*cos(a),z],[sin(a),cos(a),0],[0,0,1],.0185,k%3?0x8c1411:0x5a0d0c,ember(.25+.055*k))}yield}
 // Rear sight in front of the cover.
 b.plate(m,dark,soft([[-.118,.036],[-.114,.06],[-.1,.067],[-.088,.06],[-.084,.036]],.003),.021,{bevel:.0018});b.beam(m,0x2a2526,soft([[-.0105,.058],[.0105,.058],[.0115,.077],[.0024,.077],[.0024,.072],[-.0024,.072],[-.0024,.077],[-.0115,.077]],.0008),-.101,-.097,{bevel:.0005});for(const s of sides)b.box('glow',0xff8a22,s*.0062,.0725,-.0966,.0016,.0016,.0005,{r:0})
 yield
 // Trigger group and grip.
 b.plate(m,dark,soft([[.02,-.04],[.024,-.085],[.034,-.095],[.082,-.095],[.1,-.078],[.11,-.042]],.007),.012,{bevel:.0014,holes:[soft([[.0285,-.045],[.0315,-.082],[.039,-.0895],[.08,-.0895],[.093,-.0755],[.097,-.045]],.006).reverse()]})
 b.part('trigger',()=>b.plate('steel',gold,soft([[.062,-.04],[.0605,-.062],[.064,-.078],[.059,-.087],[.0625,-.0885],[.07,-.079],[.0705,-.062],[.074,-.04]],.003),.0075,{bevel:.0015}))
 b.plate('polymer',0x1a1213,soft([[.1,-.042],[.113,-.075],[.119,-.1],[.136,-.168],[.143,-.178],[.186,-.17],[.19,-.162],[.176,-.12],[.163,-.085],[.168,-.06],[.17,-.04]],.008),.028,{bevel:.006,wear:.15});b.plate('paint',0x4e0c0b,soft([[.123,-.082],[.145,-.162],[.177,-.156],[.157,-.088]],.006),.033,{bevel:.003,wear:.2})
 yield
 // Stock: black spine, flanks of heavy scales, a burning seam.
 b.plate('paint',0x1b1012,soft([[.176,-.034],[.178,.012],[.2,.02],[.4,.014],[.424,.004],[.43,-.1],[.42,-.112],[.392,-.11],[.33,-.062],[.25,-.04]],.008),.033,{bevel:.008,wear:.2})
 for(const s of sides){b.plate('glow',0xff5a10,claw([.19,-.004],[.41,-.006],.006,.0022,true),.0008,{x:s*.0166,bevel:0})
  for(let k=0;k<11;k++)for(let j=0;j<4;j++){const z=.196+k*.0205+(j%2)*.01,y=.0045-j*.0225,low=-.03-.35*max(0,z-.25)-.0;if(y<low-(z>.33?.045:0)||z>.418)continue;scale(b,[s*.0158,y,z],[s,.12,0],[0,-.35,1],.0245,(k+j)%3?0x5a0b0d:0x86130f,ember(.12+.06*((k+j)%5)))}yield}
 for(let k=0;k<11;k++)scale(b,[0,.0185-max(0,k*.02-.15)*.05,.2+k*.0195],[0,1,0],[0,0,1],.023,k%2?0x6e0f0f:0x3a0a0b,ember(.35))
 b.plate('grip',0x0e0b0c,soft([[.426,.005],[.434,.002],[.438,-.1],[.432,-.114],[.423,-.112]],.003),.033,{bevel:.003,wear:0})
 yield
 // Curved magazine, ribbed like a belly, with live rounds at its mouth.
 let rounds;const curve=t=>[-.012-.052*t*t,-.046-.15*t],tilt=t=>Math.atan2(.104*t,.15)
 b.part('mag',()=>{
  const face=(f,r,t0,t1)=>{const p=[],q=[];for(let i=0;i<=12;i++){const t=t0+(t1-t0)*i/12,[z,y]=curve(t),a=tilt(t);p.push([z-f*cos(a),y+f*sin(a)]);q.unshift([z+r*cos(a),y-r*sin(a)])}return [...p,...q]}
  b.plate('paint',0xb8420e,face(.0255,.0255,0,1),.024,{bevel:.003,wear:.5});b.plate('paint',0xd9651a,face(.018,-.008,.1,.97),.0275,{bevel:.002,wear:.6})
  for(let k=0;k<11;k++){const t=.12+k*.08,[z,y]=curve(t),a=tilt(t);b.box('paint',0x8a2609,0,y,z,.0278,.0042,.05,{rx:a,r:.0016});b.box('glow',ember(.2+.06*k),0,y-.004,z,.0252,.0011,.0505,{rx:a,r:0})}
  b.plate('paint',gold,face(.0275,.0275,.96,1.02),.027,{bevel:.002})
  rounds=cartridges(b,mats,3,i=>[i%2?.0035:-.0035,-.0395-i*.009,-.012,.05],.046)
 })
 yield
 // The head of the dragon closes round the muzzle. Its jaw is a part of its own.
 for(const s of sides){
  b.plate('paint',0x6a1210,soft([[-.335,-.012],[-.335,.022],[-.36,.0345],[-.4,.032],[-.44,.0215],[-.492,.0185],[-.508,.01],[-.505,-.001],[-.47,-.0035],[-.42,-.002],[-.37,-.012]],.004),.014,{x:s*.0155,bevel:.0045,wear:.6})
  b.tube('silver',0x3a2a24,[[s*.016,.03,-.352],[s*.029,.045,-.325],[s*.038,.05,-.285],[s*.035,.062,-.235]],.0052,{seg:16,radial:8});b.lathe('silver',0xd8b88a,[[-.004,.0054],[.002,.0052],[.02,.0008]],{x:s*.035,y:.062,z:-.235,seg:10})
  b.tube('silver',0x3a2a24,[[s*.02,.008,-.345],[s*.036,.012,-.32],[s*.046,.006,-.285]],.0036,{seg:10,radial:7})
  ball(b,'glow',0xffc62e,s*.0212,.0225,-.398,.0052,.6,.75,1.2);b.plate('polymer',0x050203,[[-.3995,.018],[-.3985,.018],[-.3975,.027],[-.3985,.027]],.0008,{x:s*.0247,bevel:0});b.plate('paint',0x2a0808,claw([-.418,.026],[-.375,.034],.004,.0075),.006,{x:s*.0222,bevel:.0016})
  ball(b,'polymer',0x120505,s*.013,.0185,-.494,.0036)
  for(let k=0;k<5;k++)b.lathe('silver',0xf0e2c4,[[-.0085,.0003],[-.001,.0026],[.0,.0001]],{x:s*.0165,y:-.0035,z:-.495+k*.016,rx:-PI/2,seg:8})
  for(let k=0;k<4;k++)scale(b,[s*.0222,.004+(k%2)*.013,-.352-k*.006],[s,.1,0],[0,.1,1],.0145,0x7c1210,ember(.5))
  b.tube('glow',0xff8a1e,[[s*.02,.006,-.49],[s*.045,-.004,-.475],[s*.058,.012,-.44],[s*.07,.006,-.41]],.0011,{seg:18,radial:5})
 }
 for(let k=0;k<7;k++)scale(b,[0,.0335-k*.0026,-.345-k*.021],[0,1,-.12],[0,.2,1],.022-.001*k,k%2?0x8a1511:0x4a0c0c,ember(.55))
 for(let k=0;k<4;k++)b.plate('silver',0x5a3a2c,claw([-.34-k*.022,.036-k*.002],[-.315-k*.022,.055-k*.003],.003,.008),.0035,{bevel:.001})
 ball(b,'glow',0xffb43c,0,.001,-.43,.0085,1,1,1.4);b.lathe('glow',0xff6a10,[[-.5,.0078],[-.5,.0062],[-.44,.0062]],{seg:18})
 const jaw=b.part('jaw',()=>{
  b.plate('paint',0x541010,soft([[.02,-.006],[.018,.004],[-.04,.003],[-.1,.0055],[-.13,.006],[-.136,-.002],[-.12,-.012],[-.06,-.015],[.0,-.014]],.004),.036,{bevel:.006,wear:.6})
  b.plate('glow',0xff7a14,soft([[.01,.0025],[-.118,.0062],[-.118,.0074],[.01,.004]],.0005),.016,{bevel:0})
  for(const s of sides){for(let k=0;k<5;k++)b.lathe('silver',0xf0e2c4,[[-.001,.0001],[.0,.0025],[.0085,.0003]],{x:s*.0155,y:.0045,z:-.122+k*.018,rx:-PI/2,seg:8});b.plate('silver',0x4a3026,claw([.0,-.01],[.04,-.022],-.004,.008),.0035,{x:s*.016,bevel:.001});for(let k=0;k<3;k++)scale(b,[s*.0182,-.004,-.02-k*.022],[s,-.2,0],[0,0,1],.014,0x6a100f,ember(.45))}
  for(let k=0;k<3;k++)b.plate('silver',0x4a3026,claw([-.11+k*.03,-.012],[-.088+k*.03,-.03],-.003,.007),.003,{bevel:.0008})
 });jaw.position.set(0,-.013,-.365)
 yield;right(b);yield;under(b,[0,-.036,-.175]);yield;grab(b,[0,-.13,-.02])
 return {rounds,work:{mag:[0,-.13,-.02],left:[0,-.036,-.175],handle:[-.039,.0215,-.0455],pull:.07},travel:(g,k)=>{g.bolt.position.z=.07*k},
  live:(g,t,{k,show})=>{g.jaw.rotation.x=-(.05+.035*sin(t*2.1)+.42*k+show*(.34+.3*sin(t*5)))}}
}
// ---- Night rifle -------------------------------------------------------
function* night(b,mats){
 surfaces(mats);const m='metal',ink=0x15131f,white=0xffffff,pale=0xb9bac6
 yield
 b.lathe('silver',0x6c6a78,[[-.45,.0062],[-.452,.0125],[-.449,.0145],[-.405,.0145],[-.402,.011]],{seg:36});b.lathe('polymer',0x020202,[[-.4515,.0066],[-.43,.006],[-.43,.0001]],{seg:20})
 for(let i=0;i<5;i++){const a=i*PI/4+.0;b.box('polymer',0x030303,.0143*cos(a),.0143*sin(a),-.428,.0015,.0036,.03,{r:.0005,rz:a,wear:0})}
 b.lathe('steel',0x1a1922,[[-.405,.0088],[-.28,.0088]],{seg:26})
 // Front sight: a tall post between two ears.
 b.plate(m,ink,soft([[-.33,-.014],[-.322,.05],[-.316,.083],[-.306,.083],[-.285,.012],[-.283,-.014]],.004),.016,{bevel:.0016,holes:[soft([[-.316,.018],[-.312,.05],[-.305,.05],[-.295,.018]],.003).reverse()]})
 b.beam(m,ink,soft([[-.0115,.078],[.0115,.078],[.0125,.109],[.009,.109],[.0068,.086],[-.0068,.086],[-.009,.109],[-.0125,.109]],.0015),-.316,-.307,{bevel:.0008});b.box('steel',0x4a4758,0,.0895,-.3115,.0016,.0165,.002,{r:0});b.box('glow',0xc88cff,0,.0972,-.3102,.0015,.0017,.0005,{r:0})
 yield
 // Handguard: black lacquer with light running through it, under silver ribs.
 b.beam('veins',white,oct(.052,.06,.018,0),-.278,-.082,{bevel:.003})
 for(let k=0;k<8;k++)b.beam('polymer',0x0b0a12,oct(.0545,.0625,.0188,0),-.27+k*.0235,-.262+k*.0235,{bevel:.0018})
 for(const s of sides)for(let k=0;k<4;k++)b.plate('silver',pale,claw([-.095-k*.045,.014-.004*k],[-.16-k*.036,-.012+.005*k],.006*(k%2?-1:1),.0095),.0042,{x:s*.0262,bevel:.0016})
 for(const z of [-.283,-.086])b.beam('silver',0x5c5a68,oct(.0555,.0635,.019,0),z,z+.0065,{bevel:.0018})
 yield
 // Receiver.
 b.beam(m,ink,oct(.044,.06,.011,.003),-.082,.178,{bevel:.002});lower(b,ink,{})
 b.beam('veins',white,oct(.046,.052,.011,.002),-.072,.17,{bevel:.001})
 for(const s of sides){
  const x=s*.0238
  b.plate('silver',pale,claw([-.07,.024],[.16,-.016],.014,.011),.004,{x,bevel:.0016});b.plate('silver',pale,claw([-.066,-.018],[.1,-.03],-.008,.0085),.0036,{x,bevel:.0014})
  b.plate('silver',pale,claw([.17,.022],[.05,.0],-.012,.0095),.0036,{x:x+s*.001,bevel:.0014});for(let k=0;k<4;k++)b.plate('silver',0xd4d5de,claw([-.064+k*.021,-.034-k*.001],[-.052+k*.021,-.086],.006,.0062),.0022,{x:s*.0212,bevel:.0009})
  b.plate('veins',white,soft([[-.045,-.046],[-.048,-.082],[.02,-.082],[.022,-.046]],.004),.0016,{x:s*.0208,bevel:.0005})
  // The eye: lids of silver, a violet ball and a slit.
  for(const q of [1,-1])b.plate('silver',0xdfe0ea,claw([-.046,.0005],[.006,.003],q*.0135,.0075,true),.0046,{x:x+s*.0016,bevel:.0018});ball(b,'glow',0x7a30ff,x+s*.0004,.0015,-.02,.0098,.42,.9,1.25,24);ball(b,'glow',0xd6a8ff,x+s*.0022,.0015,-.02,.0062,.42,.9,1.1,20);b.plate('polymer',0x040208,claw([-.0205,-.0078],[-.0195,.0108],.0,.0042,true),.0012,{x:x+s*.0052,bevel:0})
  b.plate('silver',0x8e8fa0,soft([[.06,-.056],[.064,-.044],[.16,-.041],[.175,-.05],[.16,-.056]],.003),.002,{x:s*.0178,bevel:.0008})
 }
 b.box('polymer',0x050408,.0225,.006,.035,.0024,.0135,.055,{r:0,wear:0})
 b.part('bolt',()=>{b.box('mirror',0xa8a4b8,.0233,.006,.025,.0018,.0105,.038,{r:.0008});b.box(m,ink,0,.0335,.188,.046,.0065,.011,{r:.002});for(const s of sides)b.plate('silver',0x8e8fa0,soft([[.18,.029],[.18,.038],[.197,.038],[.2,.029]],.002),.012,{x:s*.0225,bevel:.002});b.box(m,ink,0,.0335,.14,.0125,.0055,.09,{r:.001})})
 yield
 // Rail and the tall rear aperture with its horns.
 rail(b,m,0x1d1b28,-.278,.12,.0385)
 b.box(m,ink,0,.046,.1,.026,.01,.05,{r:.002});b.beam(m,ink,soft([[-.0125,.05],[.0125,.05],[.0105,.1],[.0075,.1125],[-.0075,.1125],[-.0105,.1]],.005),.098,.106,{bevel:.0022,holes:[ring(0,.098,.0062,24).reverse()]})
 for(const s of sides){b.plate('silver',pale,claw([.076,.05],[.099,.114],-.006,.0125),.0036,{x:s*.0118,bevel:.0012});b.plate('silver',pale,claw([.13,.049],[.108,.088],.005,.009),.0036,{x:s*.0118,bevel:.0012});b.plate('glow',0x8a44ff,claw([.088,.058],[.1,.1],-.003,.0018,true),.0006,{x:s*.0138,bevel:0});b.rod('knurl',0x3a374a,s*.0158,.064,.103,.0058,.006,{ry:PI/2})}
 yield
 // Stock tube in rings of silver, with a crest of spines on its back.
 b.lathe('veins',white,[[.176,.0001],[.176,.0165],[.345,.0175],[.345,.0001]],{y:.004,seg:30})
 for(let k=0;k<6;k++){const z=.186+k*.0265;b.lathe('silver',0xa6a7b4,[[z,.0172],[z+.0015,.0212],[z+.009,.0228],[z+.0165,.0205],[z+.018,.0172]],{y:.004,seg:36,crease:.4});b.plate('silver',0xc4c5d0,claw([z+.005,.0235],[z+.04,.0545],.011,.0135),.0052,{bevel:.0022})}
 yield
 b.plate('veins',white,soft([[.335,-.036],[.33,.022],[.345,.03],[.42,.027],[.428,.018],[.43,-.1],[.42,-.11],[.398,-.106],[.37,-.056]],.007),.034,{bevel:.006,wear:0})
 for(const s of sides)for(const [a,c,k] of [[[.335,.022],[.42,-.012],.007],[[.337,-.008],[.424,-.05],.008],[[.345,-.034],[.425,-.09],.009]])b.plate('silver',pale,claw(a,c,k,.0125),.0046,{x:s*.0172,bevel:.0018})
 b.plate('grip',0x0c0b12,soft([[.424,.022],[.435,.02],[.438,-.1],[.432,-.112],[.423,-.11]],.003),.033,{bevel:.003,wear:0})
 yield
 // Straight magazine with a window, the rounds stand behind it.
 let rounds;b.part('mag',()=>{const q=(a,c,d,e)=>soft([[a,-.07],[c,-.07],[d,-.212],[e,-.206]],.004)
  b.plate(m,ink,q(-.043,.018,.004,-.058),.0225,{bevel:.002,holes:[soft([[-.033,-.095],[.005,-.095],[-.003,-.19],[-.044,-.186]],.005).reverse()]});b.plate('smoke',0x6a5a90,q(-.04,.015,.001,-.054),.0185,{bevel:.001})
  for(const s of sides)b.plate('silver',pale,claw([.014,-.082],[-.046,-.198],-.006,.0075),.0026,{x:s*.0118,bevel:.001});b.plate('silver',0x6c6a78,soft([[-.062,-.204],[-.062,-.214],[.006,-.221],[.006,-.21]],.002),.027,{bevel:.002})
  rounds=cartridges(b,mats,12,i=>[i%2?.003:-.003,-.064-i*.0112,-.0125-i*.0012,.08],.043)})
 yield;right(b);yield;under(b,[0,-.036,-.17]);yield;grab(b,[0,-.155,-.022])
 return {rounds,work:{mag:[0,-.155,-.022],left:[0,-.036,-.17],handle:[-.0225,.0335,.19],pull:.055},travel:(g,k)=>{g.bolt.position.z=.055*k}}
}
// ---- Storm machine gun -------------------------------------------------
function* storm(b,mats){
 surfaces(mats);const m='metal',c=0x3c444c,d=0x23282d,cu=0xb4622c,br=0xc89a48
 yield
 b.lathe('steel',0x2b2e32,[[-.52,.0085],[-.525,.0185],[-.521,.0215],[-.47,.0215],[-.466,.016]],{seg:40});b.lathe('polymer',0x020202,[[-.5245,.009],[-.49,.008],[-.49,.0001]],{seg:22});for(let i=0;i<8;i++){const a=i*PI/4;b.box('polymer',0x030303,.0212*cos(a),.0212*sin(a),-.495,.0015,.0065,.028,{r:.0005,rz:a,wear:0})}
 b.lathe('steel',0x25282c,[[-.468,.0125],[-.1,.0125]],{seg:30})
 // Cooling jacket with copper hoops.
 b.lathe(m,c,[[-.43,.018],[-.432,.0235],[-.428,.0255],[-.16,.0265],[-.156,.0235]],{seg:44});for(let r=0;r<9;r++)for(let i=0;i<8;i++){const a=(i+r%2*.5)*PI/4;b.box('polymer',0x050607,.0258*cos(a),.0258*sin(a),-.405+r*.0275,.0014,.0085,.0165,{r:.0006,rz:a,wear:0})}
 for(const z of [-.424,-.3,-.172])b.lathe('copper',cu,[[z,.0255],[z+.001,.0288],[z+.009,.0288],[z+.01,.0255]],{seg:40})
 b.plate(m,d,soft([[-.418,.022],[-.41,.095],[-.398,.127],[-.39,.127],[-.38,.03]],.003),.011,{bevel:.0015});b.beam(m,d,ring(0,.118,.0125,26),-.398,-.392,{bevel:.0008,holes:[ring(0,.118,.0098,24).reverse()]});b.box('steel',0x4a5058,0,.112,-.395,.0016,.0125,.002,{r:0});b.box('glow',0xbfe8ff,0,.1178,-.3935,.0017,.0019,.0005,{r:0})
 yield
 // The great box of the receiver, sloping up to the rear.
 b.plate(m,c,soft([[-.165,-.045],[-.168,.03],[-.15,.044],[-.05,.052],[.13,.066],[.176,.062],[.178,-.056],[.16,-.066],[-.1,-.058]],.006),.072,{bevel:.005,wear:.6})
 b.plate(m,0x4a535c,soft([[-.03,.05],[.0,.066],[.15,.082],[.172,.078],[.174,.055]],.005),.058,{bevel:.005,wear:.7})
 for(const s of sides){
  b.plate(m,0x464f57,soft([[-.155,-.03],[-.155,.024],[-.13,.034],[.1,.046],[.118,.036],[.118,-.044],[.1,-.05],[-.14,-.044]],.006),.005,{x:s*.0372,bevel:.002,wear:.7})
  for(const [y,z] of [[-.034,-.145],[.022,-.145],[.036,.1],[-.04,.1]])b.rod('steel',0x5a636b,s*.0402,y,z,.0042,.0035,{ry:PI/2,seg:6});for(let k=0;k<3;k++)b.lathe('steel',0x2b3036,[[-.002,.0115],[.002,.0115]],{x:s*.0398,y:.012,z:-.118+k*.028,ry:PI/2,seg:26}),b.rod('polymer',0x0c0e10,s*.0398,.012,-.118+k*.028,.0078,.0042,{ry:PI/2})
  b.plate('copper',cu,soft([[-.03,.0295],[-.03,.032],[.09,.0385],[.09,.036]],.0006),.0012,{x:s*.0401,bevel:.0003})
  // Rear plate, held by four heads.
  b.plate(m,0x39414a,soft([[.126,-.058],[.126,.058],[.14,.068],[.166,.068],[.172,.058],[.172,-.058],[.16,-.07],[.138,-.07]],.006),.008,{x:s*.0385,bevel:.0028,wear:.8});for(const y of [-.045,.045])b.rod('steel',0x6a737b,s*.0434,y,.15,.0055,.004,{ry:PI/2,seg:22})
 }
 b.beam(m,0x39414a,soft([[-.041,-.062],[.041,-.062],[.041,.06],[.028,.074],[-.028,.074],[-.041,.06]],.008),.176,.192,{bevel:.004,wear:.8});for(const s of sides)for(const y of [-.046,.048])b.rod('steel',0x6a737b,s*.029,y,.1935,.0055,.004,{seg:20})
 yield
 // Name plate in gold on black.
 for(const s of sides)b.decal(.086,.027,s*.0403,-.008,.04,s,(g,w,h)=>{g.fillStyle='#0d0f10';g.fillRect(0,0,w,h);g.strokeStyle='#d9a63c';g.lineWidth=7;g.strokeRect(11,11,w-22,h-22);g.lineWidth=2;g.strokeRect(22,22,w-44,h-44);g.fillStyle='#e8ba52';g.textAlign='center';g.textBaseline='middle';g.font='bold '+h*.56+'px Bangla,sans-serif';g.fillText('বজ্র',w/2,h*.54);for(const x of [w*.14,w*.86]){g.beginPath();g.moveTo(x+6,h*.24);g.lineTo(x-16,h*.56);g.lineTo(x,h*.56);g.lineTo(x-8,h*.8);g.lineTo(x+17,h*.44);g.lineTo(x+1,h*.44);g.closePath();g.fill()}},512)
 rail(b,m,d,-.15,.1,.0605,{w:.022})
 b.box(m,d,0,.085,.096,.03,.017,.04,{r:.003});b.beam(m,d,soft([[-.015,.088],[.015,.088],[.014,.126],[.009,.133],[-.009,.133],[-.014,.126]],.004),.09,.098,{bevel:.0018,holes:[ring(0,.118,.0075,26).reverse()]});for(const s of sides)b.rod('knurl',0x59626a,s*.0195,.1,.095,.0085,.008,{ry:PI/2})
 yield
 // Stock: a dark tube in copper coils.
 b.lathe(m,d,[[.19,.0001],[.19,.034],[.206,.036],[.212,.03],[.4,.03],[.4,.0001]],{y:-.004,seg:44});for(let k=0;k<9;k++)b.lathe('copper',k%4===0?0x8a4420:cu,[[.222+k*.0125,.029],[.2235+k*.0125,.034],[.2275+k*.0125,.0355],[.2315+k*.0125,.034],[.233+k*.0125,.029]],{y:-.004,seg:44,crease:.9})
 b.plate('polymer',0x1e2226,soft([[.35,-.06],[.345,.03],[.36,.042],[.42,.04],[.43,.03],[.432,-.098],[.422,-.11],[.395,-.106]],.008),.05,{bevel:.008,wear:.3});b.plate('grip',0x0e1012,soft([[.428,.03],[.44,.027],[.443,-.098],[.436,-.112],[.427,-.108]],.004),.048,{bevel:.004,wear:0})
 yield
 // Fire controls.
 b.plate(m,d,soft([[.028,-.056],[.031,-.088],[.044,-.099],[.088,-.099],[.104,-.082],[.112,-.056]],.008),.013,{bevel:.0016,holes:[soft([[.036,-.0565],[.0385,-.085],[.048,-.0935],[.085,-.0935],[.0965,-.079],[.099,-.0565]],.007).reverse()]})
 b.part('trigger',()=>b.plate('steel',cu,soft([[.062,-.05],[.0605,-.064],[.064,-.078],[.059,-.088],[.0625,-.0895],[.07,-.079],[.0705,-.064],[.074,-.05]],.003),.0075,{bevel:.0015}))
 b.plate('polymer',0x1c1f22,soft([[.1,-.055],[.113,-.075],[.119,-.1],[.136,-.168],[.143,-.178],[.186,-.17],[.19,-.162],[.176,-.12],[.163,-.085],[.168,-.066],[.17,-.05]],.008),.03,{bevel:.006,wear:.15});b.plate('grip',0x2a2622,soft([[.12,-.082],[.143,-.162],[.178,-.156],[.157,-.088],[.15,-.078]],.006),.0345,{bevel:.003,wear:0})
 b.part('bolt',()=>{b.box('steel',0x59626a,-.043,.022,.07,.012,.011,.02,{r:.002});b.rod('copper',cu,-.058,.022,.07,.0085,.026,{ry:PI/2});b.rod('steel',0x2b3036,-.0725,.022,.07,.0098,.004,{ry:PI/2})})
 yield
 // Pressure gauge on a copper pipe.
 b.tube('copper',cu,[[-.036,.03,-.15],[-.056,.026,-.145],[-.06,.004,-.13],[-.05,-.03,-.12]],.0055,{seg:22});b.lathe('brass',br,[[-.006,.0001],[-.006,.0165],[.004,.0175],[.0065,.0155],[.0065,.0138]],{x:-.062,y:-.002,z:-.145,ry:-PI/2,seg:30})
 const dial=b.decal(.0275,.0275,-.0683,-.002,-.145,-1,(g,w,h)=>{g.beginPath();g.arc(w/2,h/2,w*.49,0,7);g.fillStyle='#efe8d2';g.fill();g.strokeStyle='#2a241c';for(let k=0;k<11;k++){const a=2.4+k*.45;g.lineWidth=k%5?5:10;g.beginPath();g.moveTo(w/2+cos(a)*w*.32,h/2+sin(a)*h*.32);g.lineTo(w/2+cos(a)*w*.43,h/2+sin(a)*h*.43);g.stroke()}g.strokeStyle='#b81e14';g.lineWidth=11;g.beginPath();g.moveTo(w*.42,h*.6);g.lineTo(w*.72,h*.28);g.stroke();g.fillStyle='#2a241c';g.beginPath();g.arc(w/2,h/2,w*.06,0,7);g.fill()},256);dial.renderOrder=1
 yield
 // The magazine: a drum with a storm shut in glass, and the belt from it.
 let rounds;const path=new T.CatmullRomCurve3([[-.044,-.088,-.05],[-.066,-.072,-.05],[-.07,-.045,-.05],[-.062,-.012,-.05],[-.046,.014,-.05],[-.03,.022,-.05]].map(p=>new V(...p)))
 b.part('mag',()=>{
  b.plate(m,d,soft([[-.115,-.066],[-.118,-.126],[-.1,-.146],[.002,-.146],[.016,-.13],[.014,-.066]],.008),.05,{x:.012,bevel:.005,wear:.6});for(const z of [-.108,.002])b.plate('copper',cu,soft([[z-.005,-.064],[z-.005,-.148],[z+.005,-.148],[z+.005,-.064]],.001),.053,{x:.012,bevel:.001})
  b.lathe('copper',cu,[[-.006,.036],[-.005,.0415],[.004,.0415],[.006,.036]],{x:-.026,y:-.108,z:-.066,ry:PI/2,seg:44})
  for(let i=0;i<8;i++){const a=i*PI/4;b.rod('steel',0x59626a,-.0305,-.108+.0385*sin(a),-.066+.0385*cos(a),.0026,.004,{ry:PI/2,seg:8})}
  rounds=cartridges(b,mats,13,i=>{const p=path.getPoint(i/12);return [p.x,p.y,p.z,0]},.058);for(let i=0;i<12;i++){const p=path.getPoint((i+.5)/12);for(const z of [-.014,.006])b.box('steel',0x3b4248,p.x,p.y,p.z+z,.0085,.0085,.0045,{r:.001})}
 })
 const orb=b.part('orb',()=>ball(b,'storm',0xffffff,0,0,0,.0345,1,1,1,34),'mag');orb.position.set(-.03,-.108,-.066)
 b.part('mag',()=>ball(b,'smoke',0xbfe0ff,-.03,-.108,-.066,.0372,1,1,1,34))
 // Lightning that runs over the gun.
 const arcs=[0,1].map(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(15*2*3),3));const q=[];for(let i=0;i<14;i++)q.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(q);const a=new T.Mesh(g,new T.MeshBasicMaterial({color:0xe2f2ff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}));a.frustumCulled=false;a.visible=false;b.groups.body.add(a);return a})
 const strike=(a,from,to)=>{const p=a.geometry.attributes.position;for(let i=0;i<15;i++){const t=i/14,w=.0016*(1-t*.6),e=sin(PI*t)*.02,x=from[0]+(to[0]-from[0])*t-.004,y=from[1]+(to[1]-from[1])*t+(random()-.5)*e*1.4,z=from[2]+(to[2]-from[2])*t+(random()-.5)*e*2;p.setXYZ(i*2,x,y+w,z-w);p.setXYZ(i*2+1,x,y-w,z+w)}p.needsUpdate=true}
 let next=0,off=0,redraw=0
 yield;right(b);yield;under(b,[0,-.056,-.24]);yield;grab(b,[-.02,-.125,.0],.034,.036)
 return {rounds,work:{mag:[-.02,-.125,.0],left:[0,-.056,-.24],handle:[-.06,.022,.07],pull:.075,out:[-.2,-.3,.1]},travel:(g,k)=>{g.bolt.position.z=.075*k},
  live:(g,t,{k,show})=>{g.orb.rotation.set(t*.7,t*1.9+k,t*.4)
   if(t>next||t<next-4){next=t+(show?.35:.9)+random()*.9;off=t+.16}if(k>.8)off=t+.05;const on=t<off&&g.mag.position.y>-.02
   for(const a of arcs)a.visible=on;if(on&&t>redraw||t<redraw-1){redraw=t+.035;strike(arcs[0],[-.066,-.085,-.07],[-.043,.03+random()*.02,-.12+random()*.2]);strike(arcs[1],[-.062,-.13,-.06],[-.041,-.04,.03+random()*.1])}}}
}
// ---- Golden pistol -----------------------------------------------------
// All of it turns round the trigger finger when it is drawn, so the gun is a
// group of its own apart from the hands.
function* gold(b,mats){
 surfaces(mats);const g='copper',au=0xe0a63a,pale=0xf6d27a,dark=0x1a1917
 yield
 const spin=b.part('spin',()=>{
  b.plate(g,au,soft([[-.118,-.018],[-.116,-.036],[-.05,-.04],[-.04,-.05],[.014,-.052],[.058,-.05],[.072,-.036],[.088,-.026],[.097,-.014],[.08,-.0135],[-.118,-.0135]],.004),.0262,{bevel:.0022,wear:.5})
  b.plate(g,au,soft([[-.06,-.034],[-.055,-.064],[-.046,-.086],[-.034,-.0915],[.004,-.087],[.016,-.07],[.02,-.045],[.02,-.034]],.008),.0135,{bevel:.0028,holes:[soft([[-.047,-.0405],[-.0455,-.066],[-.0385,-.082],[-.031,-.0852],[-.0,-.0808],[.0085,-.066],[.0115,-.0405]],.008).reverse()]})
  for(const s of sides){b.plate('scrolls',0xffffff,soft([[-.112,-.019],[-.11,-.034],[-.05,-.037],[-.035,-.019]],.003),.0014,{x:s*.0132,bevel:.0004,wear:0});b.rod(g,pale,s*.0135,-.03,-.024,.0045,.003,{ry:PI/2});b.screw(s*.0132,-.032,.052,.0026,0x8a6420)}
  // Grip: black scrolls, a medallion of the sun and a golden heel.
  b.plate(g,au,soft([[.013,-.048],[.024,-.085],[.034,-.135],[.036,-.158],[.092,-.15],[.087,-.128],[.078,-.09],[.072,-.062],[.084,-.036],[.06,-.03]],.007),.024,{bevel:.005})
  for(const s of sides){b.plate('scrolls',0xffffff,soft([[.0205,-.036],[.021,-.046],[.031,-.056],[.036,-.09],[.0445,-.146],[.083,-.14],[.078,-.112],[.069,-.076],[.066,-.054],[.074,-.036]],.005),.0052,{x:s*.0138,bevel:.0018,wear:0});b.lathe(g,pale,[[-.0015,.0001],[-.0015,.0125],[.0005,.0135],[.0015,.0122]],{x:s*.0168,y:-.064,z:.048,ry:PI/2,seg:32})
   const sun=b.decal(.0225,.0225,s*.0189,-.064,.048,s,(q,w,h)=>{q.translate(w/2,h/2);q.fillStyle='#160a06';q.beginPath();q.arc(0,0,w*.49,0,7);q.fill();for(let k=0;k<12;k++){q.rotate(PI/6);q.fillStyle=k%2?'#d8321a':'#ff8a2a';q.beginPath();q.moveTo(-w*.07,-h*.17);q.quadraticCurveTo(w*.05,-h*.3,0,-h*.45);q.quadraticCurveTo(w*.09,-h*.3,w*.07,-h*.17);q.fill()}q.fillStyle='#ffc23c';q.beginPath();q.arc(0,0,w*.16,0,7);q.fill();q.fillStyle='#b81e14';q.beginPath();q.arc(0,0,w*.085,0,7);q.fill()},256);sun.renderOrder=1;b.screw(s*.0168,-.126,.064,.0032,0xb07c28)}
  b.lathe('steel',0x35322e,[[-.158,.0055],[-.158,.0085],[-.155,.0092],[-.02,.0088]],{seg:30});b.lathe('polymer',0x020202,[[-.1578,.0057],[-.13,.0052],[-.13,.0001]],{seg:20})
  b.plate(g,au,soft([[-.036,-.0215],[-.03,-.031],[-.022,-.031],[-.014,-.0235],[.008,-.0215],[.009,-.0165],[-.034,-.0165]],.002),.0042,{x:-.0148,bevel:.001});b.box(g,au,-.0152,-.0145,.045,.005,.0055,.02,{r:.0012})
 })
 yield
 b.part('trigger',()=>b.plate('steel',dark,soft([[-.016,-.042],[-.018,-.058],[-.022,-.072],[-.028,-.0785],[-.0225,-.0805],[-.0135,-.072],[-.0085,-.058],[-.004,-.042]],.003),.0085,{bevel:.0015}),'spin')
 const hammer=b.part('hammer',()=>{b.plate(g,pale,soft([[-.005,-.004],[.001,.014],[.01,.0215],[.016,.0195],[.0105,.011],[.006,-.004]],.002),.007,{bevel:.0015});for(let k=0;k<3;k++)b.box(g,au,0,.0205-k*.0022,.0135+k*.0002,.0074,.0008,.003,{r:0,rx:.6})},'spin');hammer.position.set(0,-.012,.082)
 yield
 // The long dark slide.
 b.part('slide',()=>{
  b.beam('metal',0x2a2825,soft([[-.0135,-.0135],[.0135,-.0135],[.0135,.007],[.0085,.0145],[-.0085,.0145],[-.0135,.007]],.0025),-.15,.083,{bevel:.0015,wear:.9})
  for(const s of sides){b.plate('scrolls',0xffffff,soft([[-.144,-.0105],[-.144,.004],[-.045,.004],[-.035,-.0105]],.003),.0012,{x:s*.0136,bevel:.0003,wear:0});b.plate(g,au,slot(-.146,.08,-.0123,.0016),.0008,{x:s*.0137,bevel:0});for(let k=0;k<9;k++)b.box('metal',0x0e0d0c,s*.01365,-.0035,.026+k*.0058,.0009,.0165,.0026,{r:0,rx:-.2,wear:0})}
  b.box('steel',0x8a8378,.0112,.006,-.018,.0055,.0095,.04,{r:.001});for(let k=0;k<14;k++)b.box('metal',0x1b1a18,0,.0148,-.135+k*.0125,.0105,.0006,.005,{r:0})
  b.plate('metal',dark,soft([[-.143,.0135],[-.14,.0255],[-.133,.0255],[-.122,.0135]],.001),.0042,{bevel:.0006});b.box('glow',0xffd24a,0,.0222,-.1326,.002,.002,.0006,{r:0})
  for(const s of sides){b.box('metal',dark,s*.0072,.0205,.07,.0074,.0135,.012,{r:.0012});b.box('glow',0xffd24a,s*.006,.0225,.0762,.0018,.0018,.0005,{r:0})}
 },'spin')
 yield
 let rounds;const mag=b.part('mag',()=>{b.plate('steel',0x4a453e,soft([[.03,-.055],[.0435,-.166],[.082,-.16],[.066,-.05]],.002),.0185,{bevel:.0015});for(const s of sides)for(let k=0;k<5;k++)b.rod('brass',0xe0b050,s*.0091,-.078-k*.0165,.0545+k*.0022,.0022,.0012,{ry:PI/2,seg:10});b.plate(g,au,soft([[.037,-.156],[.038,-.172],[.094,-.164],[.092,-.149]],.003),.0265,{bevel:.0025});rounds=cartridges(b,mats,2,i=>[i?.002:-.002,-.046-i*.009,.0475+i*.001,.2],.03)},'spin')
 yield;b.part('right',()=>hand(b,{at:[0,-.103,.052],U:[0,.97,-.22],A:[1,0,0],F:[0,-.22,-.97],ra:.0165,rf:.027,elbow:[.1,-.33,.36],point:[[.029,-.068,.05],[.028,-.058,.022],[.022,-.058,-.002],[.011,-.063,-.018],[-.002,-.065,-.0235]]}))
 yield;b.part('left',()=>hand(b,{at:[0,-.117,.05],U:[0,.97,-.22],A:[-1,0,-.1],F:[0,-.22,-.97],ra:.03,rf:.044,elbow:[-.17,-.34,.32],spread:.0195,wraps:[[-.05,1.95],[-.05,2],[-.05,1.95],[-.05,1.85]],thumb:[[-.9,.028,-.008],[-.5,.048,-.012],[-.1,.056,-.0135],[.25,.057,-.014]]}))
 yield;grab(b,[0,-.175,.06],.02,.03)
 // Everything turns about the finger.
 const at=new V(0,-.06,-.014)
 return {rounds,work:{mag:[0,-.175,.06],left:[0,-.117,.05],handle:[0,.0,.058],pull:.03,axis:[0,-1,.18],over:true},travel:(g,k)=>{g.slide.position.z=.032*k;g.hammer.rotation.x=.75*min(1,k*1.4)},
  live:(g,t,{draw,show})=>{const a=draw>0&&draw<.5?-2*PI*(1-(1-draw/.5)**2):show?-2*PI*smooth(0,.3,(t*.32)%1):0;spin.rotation.x=a;const c=cos(a),s=sin(a);spin.position.set(0,at.y-at.y*c+at.z*s,at.z-at.y*s-at.z*c)}}
}
// ---- Knives ------------------------------------------------------------
const smooth=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
// Value at `p` on a path of [moment, number], eased between its points.
const along=(list,p)=>{let i=1;while(i<list.length-1&&p>list[i][0])i++;const [a,x]=list[i-1],[b,y]=list[i];return x+(y-x)*smooth(a,b,p)}
const fist=(b,y)=>b.part('right',()=>hand(b,{at:[0,y,0],U:[0,1,0],A:[.35,0,-.94],F:[-.94,0,-.35],ra:.0125,rf:.0165,elbow:[.5,y-.42,.42],wraps:[[-.2,3.15],[-.2,3.2],[-.2,3.15],[-.2,3]],thumb:[[-.7,.026,.002],[-1.3,.042,.001],[-1.95,.05,.001],[-2.5,.047,.0015]]}))
// Copies of a fast part, a little behind it in time, for the blur of speed.
function ghosts(group,count=4){
 const list=[];for(let i=0;i<count;i++){const o=new T.Group();for(const c of group.children)if(c.isMesh){const m=new T.Mesh(c.geometry,new T.MeshBasicMaterial({map:c.material.map||null,vertexColors:true,transparent:true,opacity:0,depthWrite:false}));m.renderOrder=2;o.add(m)}o.visible=false;list.push(o)}
 return list
}
function* butterfly(b,mats){
 surfaces(mats);const P=.046,H=-.125
 yield
 // The held handle stays with the hand; the blade turns on it and carries the
 // second handle on its other pin.
 const bar=(x)=>{b.beam('streaks',0xffffff,soft([[x-.0068,.006],[x+.0068,.006],[x+.0074,-.03],[x+.0066,-.1],[x+.0074,H-.004],[x-.0074,H-.004],[x-.0066,-.1],[x-.0074,-.03]],.0035),-.0062,.0062,{bevel:.0022,wear:0,holes:[-.03,-.058,-.086].map(y=>soft([[x-.0024,y],[x+.0024,y],[x+.0024,y-.017],[x-.0024,y-.017]],.002).reverse())})
  b.lathe('silver',0x6a8cd8,[[-.0078,.0036],[-.0078,.0064],[-.0068,.0072],[.0068,.0072],[.0078,.0064],[.0078,.0036]],{x,seg:26});b.lathe('silver',0x9fc4ff,[[-.0084,.0001],[-.0084,.0032],[.0084,.0032],[.0084,.0001]],{x,seg:16});b.box('silver',0x31406a,x,H-.006,0,.0125,.005,.011,{r:.0015})}
 b.part('safe',()=>bar(0));b.groups.safe.position.set(.0078,P,0)
 const blade=b.part('blade',()=>{
  // Origin on the pin of the held handle.
  const c=-.0078,edge=[[c-.0125,.01],[c-.0145,.05],[c-.0155,.085],[c-.013,.12],[c-.006,.152],[c+.0035,.172],[c+.0085,.14],[c+.0105,.1],[c+.0112,.05],[c+.0112,.01]]
  b.beam('silver',0xd4dcea,soft(edge,.006),-.0019,.0019,{bevel:.0017,wear:0});b.beam('silver',0x2a3350,soft([[c+.0115,.012],[c+.0108,.1],[c+.0085,.14],[c+.0045,.162],[c-.0005,.14],[c+.0002,.05],[c-.002,.012]],.004),-.0026,.0026,{bevel:.0008,wear:0})
  for(const z of sides){b.beam('glow',0x38b4ff,claw([c+.005,.016],[c+.0055,.085],.002,.0055,true),z>0?.0024:-.0032,z>0?.0032:-.0024,{bevel:0,wear:0});b.beam('glow',0x9fe0ff,claw([c+.0055,.07],[c+.0045,.15],-.001,.0032,true),z>0?.0024:-.0032,z>0?.0032:-.0024,{bevel:0,wear:0})}
  b.beam('streaks',0xffffff,soft([[c-.0125,-.006],[c+.0125,-.006],[c+.0145,.014],[c-.0145,.014]],.004),-.0035,.0035,{bevel:.0012,wear:0})
 });blade.position.set(.0078,P,0)
 const bite=b.part('bite',()=>bar(0),'blade');bite.position.set(-.0156,0,0)
 yield;fist(b,-.052)
 let trail,last=0
 const turn=[[0,0],[.1,0],[.3,-3.3],[.42,-2.9],[.62,-6.6],[.74,-6.0],[.9,-6.2832],[1,-6.2832]],swing=[[0,0],[.14,-.95],[.34,-2.7],[.5,-4.1],[.66,-5.0],[.86,-6.45],[.95,-6.2832],[1,-6.2832]]
 const set=(a,q,p)=>{a.rotation.z=along(turn,p);q.rotation.z=along(swing,p)}
 return {knife:true,travel(){},live:(g,t,{twirl,root})=>{
  if(!trail){trail=ghosts(g.blade).map((o,i)=>{const q=ghosts(g.bite,1)[0];q.visible=true;q.position.copy(g.bite.position);o.add(q);o.position.copy(g.blade.position);g.body.add(o);o.q=q;return o})}
  const p=twirl>0?twirl:0;set(g.blade,g.bite,p);const fast=min(1,abs(along(turn,p)-along(turn,p-.03))/.35+abs(along(swing,p)-along(swing,p-.03))/.5)
  trail.forEach((o,i)=>{const u=p-.011*(i+1);o.visible=p>0&&p<1&&u>0&&fast>.12;if(!o.visible)return;set(o,o.q,u);for(const m of [...o.children,...o.q.children])if(m.isMesh)m.material.opacity=.34*fast*(1-i/trail.length)})
  // The wrist rolls with the swing.
  const w=p>0&&p<1?sin(PI*p):0;g.body.rotation.set(.0,.5*w*sin(p*9),.35*w*sin(p*12.5));g.body.position.set(-.02*w,.03*w,0)
 }}
}
function* tiger(b,mats){
 surfaces(mats);const bz=0x7a5424,dk=0x3a2510
 yield
 // A broad wave of a blade: pale edge, striped body, teeth along the back.
 const n=26,mid=t=>.0135*sin(t*5.2-.5)-.02*t*t,half=t=>.0165*(1-.25*sin(t*5.2+.9))*(1-max(0,(t-.62)/.38)**1.9),at=t=>.03+.2*t,left=[],rightSide=[],bodyL=[]
 for(let i=0;i<=n;i++){const t=i/n;left.push([mid(t)-half(t),at(t)]);bodyL.push([mid(t)-half(t)*.55,at(t)]);rightSide.unshift([mid(t)+half(t),at(t)])}
 const teeth=[];rightSide.forEach(([x,y],i)=>{teeth.push([x,y]);const t=1-i/n;if(i%3===1&&t<.85)teeth.push([x+.0072,y+.0045])})
 const turned=b.part('spin',()=>{
  b.beam('silver',0xcfc9bd,[...left,...rightSide].reverse(),-.0022,.0022,{bevel:.0019,wear:0});b.beam('stripes',0xffffff,[...bodyL,...teeth].reverse(),-.0031,.0031,{bevel:.0008,wear:0})
  // The tiger that holds it in its mouth.
  const q=(c,x,y,z,r,sx,sy,sz)=>ball(b,'copper',c,x,y,z,r,sx,sy,sz,20)
  q(bz,.0,.012,0,.02,1.25,.85,.8);q(bz,-.016,.024,0,.0105,1.05,1,1.25);q(bz,.018,.022,0,.0115,1,1.05,1.2);q(dk,0,-.004,0,.0165,1.15,.7,.85)
  for(const s of sides){if(s>0)for(const x of [-.0215,.0235]){q(0x8a6230,x,.033,0,.0078,1,1.05,.6);q(dk,x,.0335,.0035,.0048,1,1.05,.5)}ball(b,'glow',0xffa21e,-.0085,.0165,s*.0145,.0028,1.3,.8,.7,12);ball(b,'glow',0xffa21e,.0095,.0165,s*.0148,.0028,1.3,.8,.7,12)
   for(let k=0;k<7;k++)b.beam(k%2?'copper':'stripes',k%2?dk:0xffffff,claw([-.019+k*.0063,.008],[-.021+k*.007,-.007],.0015,.0055),s*.0135-.002,s*.0135+.002,{bevel:.0008,wear:0})
   for(const x of [-.0105,-.0035,.0045,.0115])b.beam('silver',0xe8dcc0,claw([x,.0245],[x+.001,.036],.0005,.0042),s*.0055-.0012,s*.0055+.0012,{bevel:.0006,wear:0})}
  // Handle under the hand.
  b.lathe('grip',0x2a1c10,[[-.0,.0125],[.03,.0135],[.06,.0118],[.1,.0138],[.104,.0001]],{rx:PI/2,y:-.006,seg:24});for(let k=0;k<6;k++)b.lathe('copper',bz,[[.018+k*.0145,.0125],[.0192+k*.0145,.0148],[.0212+k*.0145,.0148],[.0224+k*.0145,.0125]],{rx:PI/2,y:-.006,seg:24});q(bz,0,-.118,0,.016,1,.8,.95);ball(b,'glow',0xff7a14,0,-.118,.0142,.0035)
 })
 yield;fist(b,-.056)
 let trail;const roll=[[0,0],[.12,.45],[.5,-7.1],[.68,-12.9],[.82,-12.35],[1,-12.5664]]
 return {knife:true,travel(){},live:(g,t,{twirl})=>{
  trail??=ghosts(g.spin).map(o=>{g.body.add(o);return o})
  // It leaves the palm, turns twice and lands in it again.
  const p=twirl>0&&twirl<1?twirl:0,place=(o,u)=>{const a=along(roll,u),h=sin(PI*smooth(.1,.74,u)),y=-.045;o.rotation.z=a;o.position.set(y*sin(a),y-y*cos(a)+.085*h,0)}
  place(g.spin,p);const fast=min(1,abs(along(roll,p)-along(roll,p-.03))/.5)
  trail.forEach((o,i)=>{const u=p-.01*(i+1);o.visible=p>0&&u>0&&fast>.12;if(!o.visible)return;place(o,u);for(const m of o.children)m.material.opacity=.3*fast*(1-i/trail.length)})
  const w=p?sin(PI*p):0;g.body.rotation.set(0,-.4*w,.16*sin(t*1.1)*(1-w)*.25);g.right.position.set(.012*w,-.022*w,0);g.right.rotation.z=-.25*w
 }}
}
export const builders={dragon,night,storm,gold,butterfly,tiger}
// ---- The working of a gun ----------------------------------------------
// Where the free hand is at each moment of a reload and of a draw, as steps
// from the magazine. `L` is its rest under the barrel, `H` the handle.
export function work(spec){
 const w=spec.work;if(!w)return null
 if(w.reload)return w
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,...l)=>a.map((x,i)=>x+l.reduce((s,b)=>s+b[i],0)),L=sub(w.left,w.mag),H=add(sub(w.handle,w.mag),w.over?[-.05,-.012,.022]:[-.014,-.03,.008]),B=add(H,[0,0,w.pull]),out=w.out||[-.13,-.34,.1],ax=w.axis||[0,-1,0],down=k=>ax.map(x=>x*k)
 w.reload=[[0,L],[.05,L],[.13,[0,0,0]],[.17,[0,0,0]],[.22,down(.045)],[.34,add(down(.1),out)],[.42,add(down(.1),out)],[.55,add(down(.085),[-.012,0,0])],[.58,down(.07)],[.63,[0,0,0]],[.655,[-.006,-.028,0]],[.68,[0,0,0]],[.76,H],[.785,H],[.85,B],[.865,add(B,[-.02,.008,.012])],[.96,L],[1,L]]
 w.draw=[[0,add(L,[-.06,-.2,.1])],[.34,H],[.42,H],[.6,B],[.64,add(B,[-.02,.008,.012])],[.92,L],[1,L]]
 return w
}
export const reach=(list,p)=>{let i=1;while(i<list.length-1&&p>list[i][0])i++;const [a,x]=list[i-1],[b,y]=list[i],t=smooth(a,b,p);return x.map((v,k)=>v+(y[k]-v)*t)}
// The moments that make a sound.
export const beats={reload:[[.14,'catch'],[.19,'out'],[.6,'in'],[.675,'slap'],[.79,'pull'],[.868,'snap']],draw:[[.02,'cloth'],[.42,'pull'],[.64,'snap']],butterfly:[[.1,'click'],[.2,'whoosh'],[.4,'click'],[.52,'whoosh'],[.72,'click'],[.9,'clack']],tiger:[[.14,'whoosh'],[.34,'whoosh'],[.52,'whoosh'],[.8,'catch']]}
