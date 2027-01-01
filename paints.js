import {court} from './layout.js'
// Pictures made by drawing alone, without three.js, so that they can be
// painted beside the main thread (painter.js) while the campus is built.
// `sheet(name,width,height,draw)` receives them, `blank(size)` gives a canvas.
// Every set keeps its own random numbers; the order of its pictures counts.
export const sets={ground,walls,sky,earth,metal}
// Tileable grain at several scales. Generate it once at startup so neither
// asphalt nor stone needs per-pixel fractal noise during play.
function kit(sheet,blank,seed){
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function cloudy(c,n,amount,freq=4){
  const stamp=blank(freq+1)
  const noise=stamp.getContext('2d',{willReadFrequently:true}),p=noise.createImageData(freq+1,freq+1)
  for(let y=0;y<=freq;y++)for(let x=0;x<=freq;x++){
   const i=(y*(freq+1)+x)*4
   const value=x===freq?p.data[i-freq*4]:y===freq?p.data[x*4]:random()*255
   p.data[i]=p.data[i+1]=p.data[i+2]=value;p.data[i+3]=255
  }
  noise.putImageData(p,0,0)
  c.globalAlpha=amount;c.drawImage(stamp,.5,.5,freq,freq,0,0,n,n);c.globalAlpha=1
 }
 function grit(c,n,count){
  for(let j=0;j<count;j++){
   const w=random()**4*2+.6
   c.fillStyle=random()<.5?'rgba(21,15,11,.25)':'rgba(255,249,222,.29)'
   c.fillRect(random()*n,random()*n,w,w*.7)
  }
 }
 const tile=(name,size,draw)=>sheet(name,size,size,draw)
 function paving(name,w,h,colors,stagger=true){
  tile(name,512,(c,n)=>{
   c.fillStyle='#706966';c.fillRect(0,0,n,n)
   for(let y=0;y<n;y+=h)for(let j=-w;j<n;j+=w){
    const x=j+(stagger&&(y/h)%2?w/2:0)
    c.fillStyle=colors[Math.floor(random()*colors.length)]
    c.fillRect(x,y,w-1.2,h-1.2)
    c.fillStyle='#fff2d548';c.fillRect(x,y,w-2,1.3);c.fillRect(x,y+1,1,h-3)
    c.fillStyle='#190e0a39';c.fillRect(x,y+h-3,w-1,1.5);c.fillRect(x+w-3,y+2,1.4,h-4)
   }
   for(let f of [4,21,128,432])cloudy(c,n,.077,f)
   grit(c,n,20000)
  })
 }
 return {random,cloudy,grit,tile,paving}
}
function ground(sheet,blank){
 const {random,cloudy,grit,tile,paving}=kit(sheet,blank,4873)
 tile('stoneMap',512,(c,n)=>{
  c.fillStyle='#faf9f6';c.fillRect(0,0,n,n)
  for(let f of [6,12,42,100,380])cloudy(c,n,.055,f)
  for(let i=0;i<450;i++){
   c.fillStyle='rgba(92,80,61,.046)'
   c.fillRect(random()*n,random()*n,random()*2+.5,random()*38)
  }
  grit(c,n,9200)
 })
 paving('clay',48+16,32,['#b35a43','#a14b37','#b6593d','#bb6847','#97432d','#c16d52'])
 paving('path',32,16,['#d9ae8b','#bb896c','#c79978','#d5aa89','#b98663'])
 paving('flagstone',64,64,['#c98167','#ad6857','#b37060','#aa6255','#b5705c'],false)
 paving('granite',128,64,['#e5dccb','#ece4d1','#d8cfbd','#d6cabb'],false)
 paving('concrete',128,128,['#cabeaf','#d3c8b3','#cabca3','#c8bdab'],false)
 tile('grass',512,(c,n)=>{
   c.fillStyle='#759434';c.fillRect(0,0,n,n)
   for(let f of [5,12,60,240])cloudy(c,n,.185,f)
   for(let i=0;i<60000;i++){
    const x=random()*n,y=random()*n
    c.strokeStyle=['#1c4807a6','#b2bf4699','#71782f99','#3362269c'][i%4]
    c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*4-2,y-1-random()*4);c.stroke()
   }
 })
 tile('asphalt',1024,(c,n)=>{
  c.fillStyle='#716e68';c.fillRect(0,0,n,n)
  for(let f of [5,10,32,148,400,960])cloudy(c,n,f>300?.21:.093,f)
  grit(c,n,62000)
  function fracture(x,y,a,steps,width){
   c.beginPath();c.moveTo(x,y)
   const fork=[]
   for(let i=0;i<steps;i++){
    a+=random()*.98-.49
    x+=5*Math.cos(a);y+=5*Math.sin(a)
    c.lineTo(x+random()*3,y+random()*3)
    if(random()>.94&&width>1)fork.push([x,y,a+1.1])
   }
   c.strokeStyle='#211d1b4a';c.lineWidth=width;c.stroke()
   for(let p of fork)fracture(...p,12,.69)
  }
  for(let j=0;j<8;j++)fracture(n*random(),n*random(),random()*6.28,20+random()*48,1.28)
 })
}
function walls(sheet,blank){
 const {random,cloudy,grit,tile,paving}=kit(sheet,blank,1033247749)
 paving('mosaic',16,16,["#eeeeeb","#c0c9cd","#c6d5d9","#e2e2de","#b7bcbc"],false)
 tile('bark',512,(c,n)=>{
  c.fillStyle='#b5a58d';c.fillRect(0,0,n,n)
  for(let i=0;i<2400;i++){
   const x=random()*n,y=random()*n-40
   c.strokeStyle=random()<.6?'#3e271d63':'#f9e8c75d';c.lineWidth=.4+random()*2.7
   c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*7-3,y+random()*36);c.lineTo(x+random()*5,y+45);c.stroke()
  }
  cloudy(c,n,.19,80);grit(c,n,27000)
  // Split bark and the fine pale lip on either side of a fissure.
  for(let i=0;i<840;i++){
   let x=random()*n,y=random()*n-61
   c.beginPath();c.moveTo(x,y)
   for(let k=0;k<8;k++){
    x+=random()*4-2;y+=1+random()*8;c.lineTo(x,y)
   }
   c.lineWidth=.4+random()*1.61;c.strokeStyle='#341f15a3';c.stroke()
   c.save();c.translate(1.6,0);c.strokeStyle='#fcead95a';c.stroke();c.restore()
  }
  for(let j=0;j<28;j++){
   const x=random()*n,y=random()*n,r=2+random()*5
   c.strokeStyle='#634230a4'
   for(let k=0;k<3;k++){c.beginPath();c.ellipse(x,y,r+k*2,r*2+k*3,.11,0,2*Math.PI);c.stroke()}
  }
 })
 sheet('panorama',2048,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#4c9bd9'],[.35,'#a3d5f9'],[.48,'#ffefd5'],[.54,'#91a883'],[1,'#6a604e']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let j=0;j<240;j++){
   c.fillStyle='#fff9eb30';c.beginPath();c.ellipse(random()*w,80+random()*151,random()*68,random()*10,0,0,Math.PI*2);c.fill()
  }
  for(let i=0;i<15;i++){
   let x=random()*w,y=162+random()*57,b=56+random()*84
   c.fillStyle=i%2?'#a99580':'#b8c0bd';c.fillRect(x,y,b,300-y)
   for(let yy=y+5;yy<300;yy+=15)for(let xx=x+6;xx<x+b-10;xx+=11){
    c.fillStyle='#526566';c.fillRect(xx,yy,7,8);c.fillStyle='#c1bcab';c.fillRect(xx+3,yy,.65,8);c.fillRect(xx-1,yy+8,9,1.25)
   }
  }
  for(let i=0;i<74;i++){
   const x=random()*w,y=166+random()*85
   c.fillStyle='#413e31';c.fillRect(x-1.7,y,3.4,312-y)
   for(let j=0;j<128;j++){
    c.fillStyle=['#344534','#466048','#273831','#546842','#67824a'][j%5]
    const u=x+random()*93-46,v=y+random()*53-26
    c.beginPath();c.arc(u,v,1+random()*3,0,Math.PI*2);c.fill()
    for(let k=0;k<11;k++)c.fillRect(u+random()*17-8,v+random()*17-8,.87+random()*2,1.51)
   }
  }
 })
 tile('blocks',512,(c,n)=>{
  c.fillStyle='#ddd6c8';c.fillRect(0,0,n,n)
  for(let j=0;j<5;j++){
   const x=13+100*j
   c.fillStyle='#77746d';c.fillRect(x,11,84,479)
   const sky=c.createLinearGradient(0,12,0,490)
   sky.addColorStop(0,j%2?'#3b515f':'#2e424a')
   sky.addColorStop(.48,j%2?'#829dad':'#728682')
   sky.addColorStop(1,'#445559')
   c.fillStyle=sky;c.fillRect(x+2,20,78,461)
   c.fillStyle='#baafa4';c.fillRect(x+41,11,3,483);c.fillRect(x,128,83,11)
   c.fillStyle='#efdfc9';c.fillRect(x-5,489,91,16)
  }
 })
 tile('gaps',512,(c,n)=>{
  c.fillStyle='#fff';c.fillRect(0,0,n,n)
  for(let i=0;i<97;i++){
   const x=random()*n,y=random()*n
   c.fillStyle='rgba(0,0,0,.55)'
   for(let j=0;j<68;j++){
    let u=x+random()*72-36,v=y+random()*66-33
    const a=random()*Math.PI,r=2.3+random()*7
    for(let dx of [-n,0,n])for(let dy of [-n,0,n]){
     if(u+dx< -12||v+dy< -12||u+dx>524||v+dy>524)continue
     c.beginPath();c.ellipse(u+dx,v+dy,r,r*.58,a,0,Math.PI*2);c.fill()
    }
   }
  }
 })
}
// Sky dome with fractal cloud banks
function sky(sheet){
 let seed=1265960105
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 sheet('sky',2048,512,(ctx,w,h)=>{
  const data=ctx.createImageData(w,h),n=Float32Array.from({length:65536},rand)
  function noise(x,y){
   const a=Math.floor(x),b=Math.floor(y),dx=x-a,dy=y-b
   const u=dx*dx*(3-2*dx),v=dy*dy*(3-2*dy),f=(i,j)=>n[(i&255)+(j&255)*256]
   return ((1-u)*f(a,b)+u*f(a+1,b))*(1-v)+((1-u)*f(a,b+1)+u*f(a+1,b+1))*v
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let t=Math.max(0,(y/h-.22)/.78),p=t**2.4,c=0
   for(let i=1;i<=64;i*=2)c+=noise(x/99*i,y/58*i)/i
   let a=Math.min(1,Math.max(0,(c-1.03)*2.4))*.91
   let l=(x+w*y)*4
   data.data[l]=(58+189*p)*(1-a)+255*a
   data.data[l+1]=(134+107*p)*(1-a)+253*a
   data.data[l+2]=(208+36*p)*(1-a)+249*a
   data.data[l+3]=255
  }
  ctx.putImageData(data,0,0)
 })
}
// Worn ground beneath the benches of the Low CG Chottor.
function earth(sheet){
 const width=19,depth=18
 sheet('earth',1024,1024,(c,n)=>{
  const pixels=c.createImageData(n,n)
  let seed=831
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const field=Float32Array.from({length:65536},rand)
  function noise(x,y){
   const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
   const f=(i,j)=>field[(i&255)+(j&255)*256]
   return (1-u)*((1-v)*f(a,b)+v*f(a,b+1))+u*((1-v)*f(a+1,b)+v*f(a+1,b+1))-.5
  }
  const clamp=v=>Math.min(1,Math.max(0,v))
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=9+i/n*width,z=-21+j/n*depth,k=4*(j*n+i)
   const coarse=noise(x*1.72,z*1.72),fine=noise(x*15,z*15),grit=rand()-.5
   const patch=4.72-Math.hypot((x-court.x)*.99,(z-court.z)*.884)
   const fork=1.03-Math.abs(z+6.93+1.23*(x-15))
   const main=1.28-Math.abs(z+15.1+Math.max(0,x-13)*16.9/21)
   const dist=Math.max(patch,Math.min(x-12,24.5-x,fork),Math.min(20-x,main))
   const mix=clamp(.5+dist+coarse*.95+fine*.82+grit*.67)
   const shade=28*coarse+33*fine+50*grit-54*(1-mix)
   pixels.data[k]=222+shade;pixels.data[k+1]=188+shade;pixels.data[k+2]=152+shade
   pixels.data[k+3]=255*mix*clamp((z+21)*1.2)*clamp((-3-z)*1.9)
  }
  c.putImageData(pixels,0,0)
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<1170;i++){
   c.fillStyle=i%3?'#502a1040':'#fff7d670'
   c.beginPath()
   c.ellipse(rand()*n,rand()*n,rand()*3+.65,rand()+.45,5*rand(),0,2*Math.PI)
   c.fill()
  }
 })
}
// Turns a grey height picture into a normal map that repeats.
function relief(c,force){
 const n=c.width,src=c.getContext('2d').getImageData(0,0,n,n).data,img=c.getContext('2d').createImageData(n,n),h=new Float32Array(n*n)
 for(let i=0;i<n*n;i++)h[i]=src[4*i]/255*force
 for(let y=0;y<n;y++)for(let x=0,up=(y+n-1)%n*n,row=y*n,down=(y+1)%n*n;x<n;x++){
  const dx=h[row+(x+n-1)%n]-h[row+(x+1)%n],dy=h[down+x]-h[up+x],l=Math.sqrt(dx*dx+dy*dy+1),i=(row+x)*4
  img.data[i]=127.5+127.5*dx/l;img.data[i+1]=127.5+127.5*dy/l;img.data[i+2]=127.5+127.5/l;img.data[i+3]=255
 }
 return img
}
// Surfaces of the guns.
function metal(sheet,blank){
 let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,{floor,cos,sin,PI}=Math
 const draw=(size,paint)=>{const c=blank(size);paint(c.getContext('2d',{willReadFrequently:true}),size);return c}
 const keep=(name,c)=>sheet(name,c.width,c.height,g=>g.drawImage(c,0,0)),normals=(name,c,force)=>sheet(name,c.width,c.height,g=>g.putImageData(relief(c,force),0,0))
 const fill=(c,s,v)=>{c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(0,0,s,s)}
 const speck=(c,s,n,lo,hi,r)=>{for(let i=0;i<n;i++){const v=floor(lo+rnd()*(hi-lo));c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(rnd()*s,rnd()*s,r,r)}}
 // Bead-blasted metal with handling marks.
 const grain=draw(256,(c,s)=>{fill(c,s,128);speck(c,s,26000,96,160,1)})
 const wear=draw(512,(c,s)=>{
  fill(c,s,176);speck(c,s,30000,150,200,1)
  for(let i=0;i<26;i++){const x=rnd()*s,y=rnd()*s,r=20+rnd()*70,g=c.createRadialGradient(x,y,0,x,y,r),v=rnd()<.5?'120,120,120':'215,215,215';g.addColorStop(0,'rgba('+v+',.35)');g.addColorStop(1,'rgba('+v+',0)');c.fillStyle=g;c.fillRect(0,0,s,s)}
  for(let i=0;i<70;i++){const x=rnd()*s,y=rnd()*s,a=rnd()*6.28,l=6+rnd()*46;c.strokeStyle='rgba(95,95,95,'+(.15+rnd()*.4)+')';c.lineWidth=.6+rnd();c.beginPath();c.moveTo(x,y);c.lineTo(x+l*cos(a),y+l*sin(a));c.stroke()}
 })
 const tint=draw(512,(c,s)=>{fill(c,s,236);speck(c,s,16000,220,252,1);for(let i=0;i<34;i++){const x=rnd()*s,y=rnd()*s,a=rnd()*6.28,l=5+rnd()*24;c.strokeStyle='rgba(255,255,255,'+(.1+rnd()*.5)+')';c.lineWidth=.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+l*cos(a),y+l*sin(a));c.stroke()}for(let i=0;i<14;i++){const x=rnd()*s,y=rnd()*s,r=20+rnd()*60,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(150,145,138,.3)');g.addColorStop(1,'rgba(150,145,138,0)');c.fillStyle=g;c.fillRect(0,0,s,s)}})
 // Moulded grip texture: small pebbles packed closely together.
 const pebble=draw(256,(c,s)=>{fill(c,s,40);for(let i=0;i<1500;i++){const x=rnd()*s,y=rnd()*s,r=3+rnd()*4;for(const u of [-s,0,s])for(const v of [-s,0,s]){const g=c.createRadialGradient(x+u,y+v,0,x+u,y+v,r);g.addColorStop(0,'rgba(225,225,225,.95)');g.addColorStop(1,'rgba(120,120,120,0)');c.fillStyle=g;c.fillRect(x+u-r,y+v-r,2*r,2*r)}}})
 // Two by two twill.
 const twill=(a,b)=>draw(128,(c,s)=>{const q=s/8;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const warp=(i+j)%4<2,g=warp?c.createLinearGradient(i*q,0,i*q+q,0):c.createLinearGradient(0,j*q,0,j*q+q);const [lo,hi]=warp?a:b;g.addColorStop(0,lo);g.addColorStop(.5,hi);g.addColorStop(1,lo);c.fillStyle=g;c.fillRect(i*q,j*q,q,q)}})
 const weave=draw(128,(c,s)=>{fill(c,s,70);for(let i=0;i<16;i++)for(let j=0;j<16;j++){const v=(i+j)%2?190:130;c.fillStyle='rgb('+v+','+v+','+v+')';(i+j)%2?c.fillRect(i*8+1,j*8,6,8):c.fillRect(i*8,j*8+1,8,6)}})
 const knurl=draw(128,(c,s)=>{fill(c,s,40);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=i*16+8,y=j*16+8,g=c.createRadialGradient(x,y,0,x,y,9);g.addColorStop(0,'#fff');g.addColorStop(1,'#222');c.fillStyle=g;c.beginPath();c.moveTo(x-8,y);c.lineTo(x,y-8);c.lineTo(x+8,y);c.lineTo(x,y+8);c.fill()}})
 normals('fine',grain,.55);keep('rough',wear);keep('shade',tint);normals('pebbles',pebble,2.2);normals('cloth',weave,1.6);normals('diamonds',knurl,2)
 keep('twill',twill(['#4a4c50','#9b9ea4'],['#26272a','#55575c']))
 // Muzzle flash: burning gas in ragged tongues, with a hot core.
 sheet('star',256,256,(c,s)=>{
  c.globalCompositeOperation='lighter';const tongue=(a,l,w,hot)=>{c.save();c.translate(128,128);c.rotate(a);const g=c.createLinearGradient(0,0,l,0);g.addColorStop(0,'rgba(255,248,220,'+hot+')');g.addColorStop(.3,'rgba(255,196,96,'+hot*.8+')');g.addColorStop(.7,'rgba(255,110,30,'+hot*.32+')');g.addColorStop(1,'rgba(200,50,10,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,-w*.4);c.quadraticCurveTo(l*.45,-w,l,0);c.quadraticCurveTo(l*.45,w,0,w*.4);c.fill();c.restore()}
  for(let i=0;i<6;i++)for(let k=0;k<5;k++)tongue(i*PI/3+(rnd()-.5)*.34,60+rnd()*62,7+rnd()*9,.42);for(let i=0;i<22;i++)tongue(rnd()*6.28,30+rnd()*38,4+rnd()*6,.3)
  const g=c.createRadialGradient(128,128,0,128,128,52);g.addColorStop(0,'rgba(255,255,245,1)');g.addColorStop(.4,'rgba(255,220,140,.65)');g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(0,0,s,s)
 })
 sheet('jet',256,256,(c,s)=>{c.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const x=10+rnd()*150,y=128+(rnd()-.5)*(24+x*.32),r=10+rnd()*26,g=c.createRadialGradient(x,y,0,x,y,r),h=1-x/210;g.addColorStop(0,'rgba(255,'+floor(150+100*h)+','+floor(50+160*h*h)+','+.34*h+')');g.addColorStop(1,'rgba(255,90,20,0)');c.fillStyle=g;c.fillRect(0,0,s,s)}})
}
