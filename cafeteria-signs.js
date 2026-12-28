// The red board follows the concrete canopy in plan. Keep a single canvas
// across its entire arc so that the Bengali lettering has no panel seams.
import * as T from 'three'
const {PI,sin,cos}=Math
function lettering(ctx,text,x,y,width,height,color){
 ctx.font=height+'px Bangla,UI'
 ctx.textBaseline='middle'
 ctx.textAlign='center'
 ctx.fillStyle=color
 ctx.fillText(text,x,y,width)
}

function seal(c,x,y,r){
 c.save()
 c.translate(x,y);c.scale(r,r)
 const disc=(x,y,r,color)=>{
  c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()
 }
 disc(0,0,1,'#a41a3a');disc(0,0,.94,'#fffbdc')
 disc(0,0,.9,'#ad1235');disc(0,0,.7,'#fffbec')
 for(let j=0;j<34;j++){
  const a=2*j*PI/34
  disc(.806*cos(a),.806*sin(a),.033,'#fffbea')
 }
 c.fillStyle='#554126';c.fillRect(-.074,-.16,.148,.54)
 c.fillStyle='#196744';c.fillRect(-.42,.37,.84,.061)
 for(let j=0;j<26;j++){
  const a=j*2.4,t=Math.sqrt(j/26)
  disc(.44*t*cos(a),-.14+.26*t*sin(a),.156,j%3?'#145943':'#348048')
 }
 c.restore()
}
function bank(c,w,h){
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#d91c29');g.addColorStop(.62,'#ec0b22');g.addColorStop(1,'#aa091e')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle='#fafafa';c.beginPath()
 c.moveTo(0,h);c.lineTo(0,h*.31);c.quadraticCurveTo(20,11,112,0)
 c.lineTo(w*.268,0);c.bezierCurveTo(.205*w,.052*h,.181*w,.57*h,.17*w,h);c.fill()
 seal(c,w*.094,h*.46,h*.285)
 lettering(c,'রূপালী ব্যাংক লিমিটেড',w*.599,h*.397,w*.7,h*.568,'white')
 lettering(c,'রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (রুয়েট) শাখা, রাজশাহী',w*.469,h*.79,w*.458,h*.122,'#fff7ef')
 lettering(c,'উত্তম সেবার নিশ্চয়তা',w*.852,h*.771,w*.187,h*.137,'#fff7ef')
 c.fillStyle='#fff';c.fillRect(0,h*.891,w,h*.109)
 c.fillStyle='#007952';c.fillRect(0,h*.915,w,h*.069)
 c.fillStyle='#ac1026';c.fillRect(w*.343,h*.915,w*.327,h*.069)
 lettering(c,'www.rupalibank.org',w*.505,h*.949,w*.258,h*.061,'white')
}
export function canopySign(kit,x,z){
 const {scene,texture,rod,box}=kit
 const radius=13.6,left=-.337,right=.337,n=44,height=1.32,y=7.94
 const a=t=>left+(right-left)*t
 const point=(t,h,r)=>[x+radius-2.97-r*cos(a(t)),h,z+1.96+r*sin(a(t))]
 const geo=new T.PlaneGeometry(1,height,n,1),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const t=i%(n+1)/n
  pos.setXYZ(i,...point(t,y+pos.getY(i),radius))
 }
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture(2048,302,bank)}))
 mesh.name='Cafeteria • curved bank sign'
 scene.add(mesh)
 for(let i=0;i<n;i++){
  const t=(i+.5)/n
  box(0x763b3d,...point(t,y,radius-.078),.127,height,.218,0,a(t))
  for(let s of [-1,1])rod(0xece5d9,point(i/n,y+s*height/2,radius),point((i+1)/n,y+s*height/2,radius),.018)
 }
}

export function association(c,w,h){
 c.fillStyle='#eaeadb';c.fillRect(0,0,w,h)
 c.fillStyle='#0c5749';c.fillRect(6,6,w-12,h-12)
 c.fillStyle='#e8e7c4';c.beginPath();c.arc(h*.47,h*.48,h*.337,0,2*PI);c.fill()
 c.fillStyle='#42796b';c.beginPath();c.arc(h*.47,h*.48,h*.275,0,2*PI);c.fill()
 c.fillStyle='#ecd697'
 for(let i=0;i<5;i++)c.fillRect(h*(.31+i*.068),h*.41,.042*h,.18*h)
 c.fillRect(h*.27,h*.6,h*.4,h*.042)
 lettering(c,'অফিসার্স এসোসিয়েশন',w*.54,h*.382,w*.858,h*.542,'white')
 lettering(c,'রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়',w*.547,h*.775,w*.77,h*.256,'#f9d858')
}

export function notices(c,w,h){
 c.fillStyle='#dee1df';c.fillRect(0,0,w,h)
 c.fillStyle='#767f81';c.fillRect(4,4,w-8,h-8)
 c.fillStyle='#fffdf6';c.fillRect(10,10,w-20,h-20)
 c.fillStyle='#d3d6d3';c.fillRect(.47*w,16,5,h-32)
 lettering(c,'রূপালী ব্যাংক',.23*w,h*.085,.36*w,h*.061,'#1d4054')
 lettering(c,'সেবার তালিকা',.73*w,h*.057,.39*w,h*.046,'#515f64')
 for(let j=0;j<9;j++){
  const col=['#267899','#6e8790','#153762','#4999ac','#79acb4'][j%5]
  c.fillStyle=col;c.fillRect(w*(j%2?.24:.056),h*(.156+j*.084),.164*w,h*.066)
  c.fillStyle='#cad6d6';c.fillRect(w*(j%2?.056:.24),h*(.165+j*.084),.148*w,h*.019)
  c.fillStyle='#73909b';c.fillRect(w*(j%2?.056:.24),h*(.196+j*.084),.118*w,h*.011)
 }
 for(let j=0;j<42;j++){
  c.fillStyle=j%8?'#b2b6b4':'#748589'
  c.fillRect(.502*w,(.11+j*.019)*h,w*(.25+.1*cos(j*294)),h*.007)
  c.fillRect(.871*w,(.11+j*.019)*h,.06*w,h*.008)
 }
 seal(c,.548*w,h*.944,w*.034)
}

// Painted front of the small ice cream chest beside the door.
export function iceCream(c,w,h){
 const color=c.createLinearGradient(0,0,w,h)
 color.addColorStop(0,'#961522');color.addColorStop(.6,'#ed3432');color.addColorStop(1,'#aa141d')
 c.fillStyle=color;c.fillRect(0,0,w,h)
 c.fillStyle='#fff4db';c.beginPath()
 c.moveTo(0,h*.71);c.bezierCurveTo(.38*w,h*.29,.54*w,h*1.1,w,h*.63)
 c.lineTo(w,h);c.lineTo(0,h);c.fill()
 lettering(c,'আইসক্রিম',w*.332,h*.276,w*.54,h*.244,'#fff7d6')
 c.translate(.74*w,.45*h);c.rotate(.26)
 c.fillStyle='#d28a46';c.beginPath()
 c.moveTo(-94,8);c.lineTo(94,8);c.lineTo(0,217);c.fill()
 c.strokeStyle='#ffdb90';c.lineWidth=6
 for(let i=0;i<6;i++)for(const s of [-1,1]){
  c.beginPath();c.moveTo(s*(92-12*i),i*27);c.lineTo(-s*(52-6*i),95+i*13);c.stroke()
 }
 for(let [x,y,b] of [[-45,-29,'#ffe9bb'],[44,-37,'#603325'],[2,-120,'#ff97a3']]){
  const g=c.createRadialGradient(x-17,y-29,9,x,y,70)
  g.addColorStop(0,'#fff2d7');g.addColorStop(1,b)
  c.fillStyle=g;c.beginPath();c.arc(x,y,69,0,2*PI);c.fill()
 }
}
