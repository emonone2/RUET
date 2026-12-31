// The opening screen: the metal logo is struck together letter by letter over
// searchlights, embers and welding sparks, with a rescue helicopter passing.
// Driven from the game's frame, and it draws only while the menu is open.
import {emblem} from './emblem.js'
const {sin,cos,PI,min,max}=Math
const clamp=(v,a,b)=>v<a?a:v>b?b:v

export function landing(menu){
 const hero=menu.querySelector('.hero'),ring=hero.querySelector('.ring'),sky=menu.querySelector('#sky'),metal=menu.querySelector('#emblem'),front=menu.querySelector('#sparks')
 const back=sky.getContext('2d'),top=front.getContext('2d')
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(pointer:coarse)').matches
 let seed=90210;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,span=(a,b)=>a+(b-a)*rnd()
 let logo,W=0,H=0,box,time=0,last=0,open=false,whole=false,px=0,py=0,tx=0,ty=0
 const sparks=[],embers=[]
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1})
 addEventListener('resize',()=>{W=0})
 // One soft dot per colour; drawing pictures is far cheaper than gradients.
 const dot=(r,g,b)=>{
  const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),q=x.createRadialGradient(16,16,0,16,16,16)
  q.addColorStop(0,'rgba(255,250,235,1)');q.addColorStop(.25,`rgba(${r},${g},${b},.85)`);q.addColorStop(1,`rgba(${r},${g},${b},0)`)
  x.fillStyle=q;x.fillRect(0,0,32,32);return c
 }
 const inks=[dot(255,110,30),dot(255,185,80),dot(130,190,255)]
 // If a second WebGL picture is refused, the drawn logo stays in its place.
 function make(){
  if(logo!==undefined)return
  try{logo=emblem(metal);layout();logo.warm()}catch(e){logo=null;console.warn('Logo picture used instead:',e.message)}
 }
 function ready(){
  make();if(logo)hero.classList.add('live')
 }
 function layout(){
  W=menu.clientWidth;H=menu.clientHeight
  for(const c of [sky,front]){c.width=W;c.height=H}
  const r=hero.getBoundingClientRect();box={x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}
  logo?.resize(W,H,box.x,box.y,box.w)
 }
 function burst(x,y,n,power,cool){
  for(let i=0;i<n&&sparks.length<(small?140:300);i++){
   const a=span(0,2*PI),v=span(.15,1)*power,life=span(.3,1)
   sparks.push({x,y,vx:cos(a)*v,vy:sin(a)*v-power*.2,life,full:life,w:span(1,2.6),cool:cool&&rnd()<.6})
  }
 }
 function beam(x,a,wide,ink){
  const L=H*1.25,g=back.createLinearGradient(x,H,x+sin(a)*L,H-cos(a)*L)
  g.addColorStop(0,`rgba(${ink},.3)`);g.addColorStop(.55,`rgba(${ink},.09)`);g.addColorStop(1,`rgba(${ink},0)`)
  back.fillStyle=g;back.beginPath();back.moveTo(x-4,H+6);back.lineTo(x+sin(a-wide)*L,H-cos(a-wide)*L);back.lineTo(x+sin(a+wide)*L,H-cos(a+wide)*L);back.lineTo(x+4,H+6);back.fill()
 }
 function helicopter(t){
  const every=17,q=((t-3.5)%every)/11;if(t<3.5||q>1)return
  const k=clamp(W/1440,.55,1.2)*.8,x=W*(1.08-q*.86),y=H*(.172+.012*sin(q*9)),c=back,fade=min(1,(1-q)*6)
  c.save();c.globalAlpha=fade
  const L=H*.62,a=.32*sin(t*.8)-.12,g=c.createLinearGradient(x,y,x+sin(a)*L,y+cos(a)*L)
  g.addColorStop(0,'rgba(225,240,255,.42)');g.addColorStop(1,'rgba(225,240,255,0)');c.fillStyle=g
  c.beginPath();c.moveTo(x-12*k,y+9*k);c.lineTo(x+sin(a-.13)*L,y+cos(a-.13)*L);c.lineTo(x+sin(a+.13)*L,y+cos(a+.13)*L);c.fill()
  c.translate(x,y);c.scale(k,k);c.rotate(-.07);c.fillStyle='#050d18';c.strokeStyle='#050d18'
  c.beginPath();c.moveTo(-34,3);c.bezierCurveTo(-32,-10,-18,-14,-4,-14);c.lineTo(10,-13);c.bezierCurveTo(18,-11,22,-5,34,-5);c.lineTo(70,-8);c.lineTo(78,-21);c.lineTo(84,-21);c.lineTo(80,-3);c.lineTo(32,4);c.bezierCurveTo(22,13,-2,14,-18,12);c.bezierCurveTo(-28,11,-34,9,-34,3);c.fill()
  c.lineWidth=2;c.beginPath();c.moveTo(-26,19);c.lineTo(20,19);c.moveTo(-14,12);c.lineTo(-17,19);c.moveTo(9,12);c.lineTo(12,19);c.moveTo(1,-14);c.lineTo(1,-20);c.stroke()
  const r=56*Math.abs(cos(t*31));c.globalAlpha=fade*.85;c.fillRect(1-r,-22,2*r,2);c.globalAlpha=fade*.3;c.fillRect(-56,-22,114,2)
  c.globalAlpha=fade*.8;c.fillStyle='#ff6a22';c.fillRect(-6,-3,20,3);c.fillStyle='#7fb0dc';c.beginPath();c.moveTo(-30,0);c.lineTo(-19,-9);c.lineTo(-11,-9);c.lineTo(-11,0);c.fill()
  c.globalCompositeOperation='lighter';if(t%1.1<.16){c.globalAlpha=fade;c.drawImage(inks[0],70,-34,24,24)}
  c.restore()
 }
 function frame(ms){
  if(menu.hidden){open=false;return}
  const dt=clamp((ms-last)*.001,0,.05);last=ms
  if(!open){open=true;time=0;whole=calm;W=0;sparks.length=embers.length=0;menu.classList.remove('jolt');ring.classList.remove('go')}
  if(!W)layout()
  time+=dt;px+=(tx-px)*min(1,dt*4);py+=(ty-py)*min(1,dt*4)
  const per=box.w/1000,hits=logo?.draw(time,px,py,calm)??[]
  if(calm)return
  for(const [x,y,kind] of hits)burst(box.x+x,box.y+y,small?9:20,620*per+160,kind==='steel')
  if(!whole&&time>(logo?.done??.5)){
   whole=true;void ring.offsetWidth;ring.classList.add('go');menu.classList.add('jolt')
   for(let i=0;i<9;i++)burst(box.x+(i/8-.5)*box.w*.86,box.y+box.h*(i%2?.36:-.36),small?5:11,820*per+160)
  }
  // Searchlights rise from behind the campus.
  back.globalCompositeOperation='source-over';back.globalAlpha=1;back.clearRect(0,0,W,H)
  back.globalCompositeOperation='lighter';back.globalAlpha=min(1,time*1.2)
  beam(W*.5,.16+.34*sin(time*.42),.075,'150,195,255');beam(W*.97,-.42+.3*sin(time*.35+2),.085,'150,195,255');beam(W*.74,.05+.42*sin(time*.29+4),.06,'255,150,80')
  back.globalAlpha=1;back.globalCompositeOperation='source-over';helicopter(time)
  // Embers drift up on the warm air.
  back.globalCompositeOperation='lighter'
  if(embers.length<(small?35:80)&&rnd()<dt*(small?8:18)){const life=span(4,8);embers.push({x:span(.2,1.05)*W,y:H+8,vx:-span(4,34),vy:-span(35,115),life,full:life,s:span(2,6),i:rnd()<.7?0:1,p:rnd()*7})}
  for(let i=embers.length;i--;){
   const b=embers[i];b.life-=dt;if(b.life<=0){embers.splice(i,1);continue}
   b.x+=(b.vx+22*sin(time*1.3+b.p))*dt;b.y+=b.vy*dt;back.globalAlpha=min(1,b.life/b.full*2)*(.55+.4*sin(time*6+b.p));back.drawImage(inks[b.i],b.x-b.s,b.y-b.s,2*b.s,2*b.s)
  }
  // A few late sparks where the plate has been welded.
  if(whole&&rnd()<dt*.55)burst(box.x+span(-.44,.44)*box.w,box.y+(rnd()<.5?-.38:.38)*box.h,small?6:13,330*per+110)
  top.clearRect(0,0,W,H);top.globalCompositeOperation='lighter';top.lineCap='round'
  for(let i=sparks.length;i--;){
   const b=sparks[i];b.life-=dt;if(b.life<=0){sparks[i]=sparks.at(-1);sparks.pop();continue}
   b.vy+=900*dt;b.vx*=1-1.4*dt;b.x+=b.vx*dt;b.y+=b.vy*dt
   const k=b.life/b.full;top.globalAlpha=min(1,k*1.8);top.strokeStyle=b.cool?'#cfe6ff':k>.6?'#fff0c8':k>.3?'#ffb04a':'#ff6a22';top.lineWidth=b.w
   top.beginPath();top.moveTo(b.x,b.y);top.lineTo(b.x-b.vx*.03,b.y-b.vy*.03);top.stroke()
  }
 }
 return {make,ready,frame,warm:()=>!logo||logo.warm()}
}
