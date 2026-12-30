import {atlasBounds} from './layout.js'
import {routes,walkSpeed} from './routes.js'

const $=id=>document.getElementById(id)
const bn=n=>Math.round(n).toLocaleString('bn-BD')
const solid='#8aead9',dashed='#ffbc78'

// Shared drawing for the north-up directory and the rotating mini-map.
export function trace(c,route,unit){
 c.save()
 c.lineCap='round';c.lineJoin='round'
 let previous=route.path[0]
 for(const {points,estimate} of route.steps){
  c.beginPath();c.moveTo(...previous)
  for(const p of points)c.lineTo(...p)
  c.setLineDash([]);c.lineWidth=5.8*unit;c.strokeStyle='#071d2e';c.stroke()
  if(estimate)c.setLineDash([4*unit,5*unit])
  c.lineWidth=3.2*unit;c.strokeStyle=estimate?dashed:solid;c.stroke()
  previous=points.at(-1)
 }
 c.restore()
}
function drawRoute(c,base,route){
 const xs=route.path.map(p=>p[0]),zs=route.path.map(p=>p[1])
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
 const scale=Math.min(2.6,196/(r-l||1),452/(b-t||1))
 c.save()
 c.fillStyle='#133b33';c.fillRect(...atlasBounds)
 const [x,z,w,h]=atlasBounds
 const cx=Math.max(x+w/2/scale,Math.min(x+w-w/2/scale,(l+r)/2))
 const cz=Math.max(z+h/2/scale,Math.min(z+h-h/2/scale,(t+b)/2))
 c.translate(x+w/2,z+h/2);c.scale(scale,scale);c.translate(-cx,-cz)
 c.drawImage(base,...atlasBounds)
 c.fillStyle='#021b2c54';c.fillRect(...atlasBounds)
 const unit=1/scale
 trace(c,route,unit*1.42)
 c.textAlign='center';c.textBaseline='middle';c.font=(16*unit)+'px UI'
 const stops=[]
 function node([x,z],label,color){
  // Stack neighbouring stops to the side rather than hiding short legs.
  let u=x,v=z
  for(const dx of [0,27,-27,54,-54]){
   u=x+dx*unit
   if(!stops.some(p=>Math.hypot(u-p[0],v-p[1])<25*unit))break
  }
  stops.push([u,v])
  c.lineWidth=2*unit;c.strokeStyle='#0a1c2b'
  c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
  c.fillStyle=color;c.beginPath();c.arc(u,v,11.7*unit,0,Math.PI*2);c.fill();c.stroke()
  c.fillStyle='#0a1c2b';c.fillText(label,u,v)
 }
 node(route.path[0],'A','#fff')
 route.steps.forEach(({points,estimate},i)=>node(points.at(-1),String(i+1),estimate?dashed:solid))
 c.restore()
}
export function guide(c,base,play){
 const select=$('routeChoice'),steps=$('routeSteps')
 for(const route of routes)select.add(new Option(route.title,route.id))
 const deepLink=routes.find(route=>location.hash==='#roads/'+route.id)
 if(deepLink)select.value=deepLink.id
 const selected=()=>routes[select.selectedIndex]
 function refresh(){
  const route=selected()
  drawRoute(c,base,route)
  $('roadLength').textContent=bn(route.total)+' মি'
  $('roadCount').textContent=bn(route.steps.length)+(route.duration?' পার্ট':' ধাপ')
  $('followRoad').textContent=route.duration?'▶ শুরু থেকে দেখুন':'▶ পথ ধরে চলুন'
  steps.replaceChildren()
  for(const [i,{place,text,estimate,ref,start,end}] of route.steps.entries()){
   const row=document.createElement('li')
   row.innerHTML='<b></b><div><strong></strong><span></span><div></div><small></small></div>'
   if(estimate)row.className='inferred'
   row.querySelector('b').textContent=i+1
   row.querySelector('strong').textContent=place
   row.querySelector('span').textContent=bn(end-start)+' মি'
   row.querySelector('div div').textContent=text
   row.querySelector('small').textContent=(estimate?'আনুমানিক · ':'')+ref
   const step=route.steps[i]
   if(step.part||route.id==='admin-civil'){
    const jump=document.createElement('button')
    jump.type='button'
    jump.textContent=step.part?'▶ পার্ট '+bn(i+1)+' থেকে দেখুন':'▶ এখান থেকে হাঁটুন'
    jump.onclick=()=>play(route,step.begin??step.start/walkSpeed)
    row.lastElementChild.append(jump)
   }
   steps.append(row)
  }
  $('roadsPanel').scrollTop=0
 }
 select.onchange=refresh
 $('followRoad').onclick=()=>play(selected())
 return refresh
}
