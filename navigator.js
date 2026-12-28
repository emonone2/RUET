import {adminBay,roads,pond,landmarks,buildings,views} from './layout.js'
import {walks} from './walks.js'
const $=id=>document.getElementById(id)
export function area(p){
 if(p.z>-5&&Math.abs(p.x)<23)return 'MAIN GATE'
 if(p.z>-45&&Math.abs(p.x)<10)return 'CENTRAL AVENUE'
 let best='CAMPUS',min=Infinity
 for(const [name,x,z] of landmarks){
  const dist=(p.x-x)**2+(p.z-z)**2
  if(dist<min){min=dist;best=name}
 }
 return best
}
function draw(c){
 c.fillStyle='#164136';c.fillRect(-120,-446,250,490)
 c.lineCap='round'
 for(const [x,z,u,v,w] of roads){
  c.strokeStyle=w<4?'#b89776':'#a8b7ac';c.lineWidth=w
  c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
 }
 c.fillStyle='#2d8caa';c.beginPath();c.ellipse(pond.x,pond.z,pond.rx,pond.rz,0,0,7);c.fill()
 c.fillStyle='#63954c';c.fillRect(21,-380,51,60)
 c.fillStyle='#e5caa0'
 for(const [,x,z,w,d,,type] of buildings){
  c.fillRect(x-w/2,z-d/2,w,d)
  if(type==='admin'){
   const {firstPost,width,length,postWidth}=adminBay
   c.fillRect(x-firstPost+postWidth/2,z-d/2,-2*width-postWidth,-length)
   c.fillRect(-16,-62,12,22)
   // The roadway continues under the administration building.
   c.save()
   c.fillStyle='#a8b7ac';c.fillRect(x-3,z-d/2,6,d)
   c.restore()
  }
 }
 c.fillRect(55,-68,26,24);c.fillRect(72,-28,19,14);c.fillRect(-22,-291,30,19)
 c.fillRect(-20,-33,12,26);c.fillRect(25,-13,22,8);c.fillRect(-24,-219,8,8);c.fillRect(-13,-2,26,4)
}
export function radarBackground(){
 const m=document.createElement('canvas');m.width=1000;m.height=1960
 const c=m.getContext('2d');c.scale(4,4);c.translate(120,446);draw(c)
 return m
}
export function directory(visit){
 const c=$('atlas').getContext('2d')
 c.scale(4,4);c.translate(120,446);draw(c)
 const pins=[]
 for(const [i,[name,x,,z]] of views.entries()){
  const match=landmarks.find(a=>a[0]===name)
  const offsets={1:[-50,17],4:[-16,-22],5:[0,-80],6:[-20,-98],16:[25,-246],18:[-44,-333],21:[56,-86],22:[89,-75],24:[0,-57],25:[1,-144],26:[19,-16],27:[-41,-262],29:[0,-349],30:[0,-173],31:[-39,-13]}
  const [u,v]=offsets[i]||(match?match.slice(1,3):[x,z])
  const btn=document.createElement('button'),pin=document.createElement('button')
  const num=String(i+1).padStart(2,'0')
  btn.innerHTML='<b>'+num+'</b>'+name
  if(walks[name]){
   btn.className='guided'
   const sec=Math.ceil(walks[name].duration)
   btn.innerHTML+='<span>▶ '+Math.floor(sec/60) + ':' + String(sec%60).padStart(2,'0')+'</span>'
  }
  pin.textContent=num;pin.title=pin.ariaLabel=name
  pin.style.left=(u+120)/2.5+'%';pin.style.top=(v+446)/4.9+'%'
  btn.onclick=pin.onclick=()=>visit(i)
  for(const [a,b] of [[btn,pin],[pin,btn]]){
   a.onmouseenter=a.onfocus=()=>b.classList.add('lit')
   a.onmouseleave=a.onblur=()=>b.classList.remove('lit')
  }
  $('stops').append(btn);$('plot').append(pin);pins.push([btn,pin])
 }
 return index=>pins.forEach(([btn,pin],i)=>{
  for(let el of [btn,pin])el.classList.toggle('selected',index===i)
 })
}
