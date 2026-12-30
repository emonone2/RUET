import {boundary,westEdge} from './hall-district.js'
import {inGroveCourt,inPark,onWestRoad} from './arch-site.js'
import {inYard} from './tin-fence.js'
import {daylight} from './daylight.js'
import {cafeteriaHeight} from './cafeteria.js'
import {gateTowerHeight} from './west-approach.js'
import {terraceHeight} from './gate-walk.js'
import {memorialHeight} from './landmarks.js'
import {views as demo,atlasBounds,pond,pondHeight,cme,benches,court} from './layout.js'
import {routes,followRoute} from './routes.js'
import {trace} from './route-guide.js'
import {walks} from './walks.js'
import {radarBackground,directory,area,overviewLabels} from './navigator.js'
import * as T from 'three'
import {campus} from './campus.js'
import {drone,weapon} from './models.js'
const $=id=>document.getElementById(id), canvas=$('scene'), V=T.Vector3
const {sin,cos,PI,random,hypot}=Math,clamp=T.MathUtils.clamp
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
if(touch)document.body.classList.add('touch')
const testGL=document.createElement('canvas').getContext('webgl2')
const driver=testGL?.getExtension('WEBGL_debug_renderer_info')
const lite=(touch&&navigator.hardwareConcurrency<=6)||driver&&/swiftshader|llvmpipe|software/i.test(testGL.getParameter(driver.UNMASKED_RENDERER_WEBGL))
testGL?.getExtension('WEBGL_lose_context')?.loseContext()
let renderer
try{
 renderer=new T.WebGLRenderer({canvas,antialias:!lite,powerPreference:'high-performance'})
}catch(e){$('load').textContent='WebGL 2 required. Enable hardware acceleration or try another browser.';throw e}
renderer.autoClear=false
const drawWorld=daylight(renderer,lite,touch)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.045,480),worldCamera=cam.position
cam.rotation.order='YXZ'
const arms=new T.Scene(),eye=new T.PerspectiveCamera(59,1,.015,6)
arms.add(new T.HemisphereLight(0xe4f5ff,0xffd2bd,1.81))
const glint=new T.DirectionalLight(0xfff2dc,2.04)
glint.position.set(-3,6,2);arms.add(glint)
const {root:gun,flash}=weapon();arms.add(gun)
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.85,Math.sqrt((lite?640000:touch?1620000:2920000)/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false)
 cam.aspect=eye.aspect=innerWidth/innerHeight;eye.fov=cam.aspect<.8?78:59;cam.updateProjectionMatrix();eye.updateProjectionMatrix()
}
resize();window.addEventListener('resize',resize)
const hero=drone();scene.add(hero)
let walkTime=null,walk=null,walkStart=0
let selected=1,world,view=0,state='menu',tour=false,audio,muted=false,t=0,last=0,yaw=0,pitch=0,fire=false,ads=false,zoom=0,recoil=0,bob=0
let hp,ammo,delay,reload,damage,mark,wave,points,rest,notice,vy,alt,elapsed
let down={},enemies=[],shots=[],effects=[],stick=[0,0],drag=null,shadowAt=new V(0,0,-24)
const ray=new T.Ray(),tmp=new V(),axis=new V()
const map=$('radar').getContext('2d'),chart=radarBackground()
function beep(freq,duration=.08,vol=.04,to=freq,type='sine'){
 if(!audio||muted)return
 let osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime
 osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(to,at+duration)
 gain.gain.setValueAtTime(vol,at);gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(at+duration)
}
function unlock(){
 if(!audio&&window.AudioContext)audio=new AudioContext()
 audio?.resume()
}
function soundShot(){beep(152,.18,.21,28,'triangle');beep(1300,.078,.044,82,'sawtooth');beep(370,.096,.072,44,'square')}
let activeLock=false
function lock(){
 if(!touch&&canvas.requestPointerLock)try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
}
function ui(mode,auto=false){
 state=mode
 $('menu').hidden=mode!=='menu'
 $('tools').hidden=mode!=='menu'&&mode!=='pause'
 $('modal').hidden=['menu','run','map'].includes(mode)
 $('directory').hidden=mode!=='map'
 $('tourMap').hidden=!tour
 $('hud').hidden=mode!=='run'
 $('combat').hidden=tour
 $('action').innerHTML=tour?'↑':'<svg><use href="#target"/></svg>'
 $('extra').textContent=tour?'↓':'R'
 down={};fire=ads=false;drag=null;stick=[0,0];$('stick').firstChild.style.transform=''
 if(mode==='run'){document.activeElement?.blur();if(!auto&&!(tour&&walkTime!==null))lock()}
 else if(document.pointerLockElement){activeLock=false;document.exitPointerLock()}
}
function popup(mode,title,detail,btn){
 ui(mode);document.querySelector('h2').textContent=title;$('detail').innerHTML=detail
 $('resume').textContent=btn;$('back').hidden=mode==='guide'
}
let from
$('guide').onclick=()=>{
 from=state
 const rows=touch?[['Move','Left joystick'],['Look','Swipe right side'],['Fire / reload','Target / R'],['Fly up / down','↑ / ↓']]:
 [['Move / sprint','W A S D / Shift'],['Look','Mouse / drag / arrows'],['Fire / aim','Left / right click'],['Reload / jump','R / Space'],['Fly up / down','Space / C'],['Pause','Esc / P']]
 popup('guide','CONTROLS','Destroy three waves of drones. Dodge their red bolts. Use M or the map icon to pick a free-flight viewpoint.<p></p>'+rows.map(([a,b])=>'<div>'+a+'<span>'+b+'</span></div>').join(''),'GOT IT')
}
$('sound').onclick=()=>{unlock();muted=!muted;$('sound').querySelector('use').setAttribute('href',muted?'#mute':'#vol');beep(600)}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})
function change(n){view=(view+n+demo.length)%demo.length;$('place').textContent=demo[view][0];beep(470,.06)}
$('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1)
let returnTo='menu'
const showLabels=overviewLabels()
const markView=directory(i=>{view=i;change(0);start(true,demo[i])},(route,offset)=>start(true,null,false,route,offset))
function openMap(){
 if(state!=='menu'&&!(state==='run'&&tour))return
 returnTo=state;markView(state==='run'?selected:view);ui('map')
 $('stops').scrollTop=0
}
$('openMap').onclick=$('tourMap').onclick=openMap
$('closeMap').onclick=()=>ui(returnTo)
function pause(){
 if(state==='run')popup('pause','PAUSED',tour?'Free flight • Explore the campus':'Wave '+wave+' of 3 &nbsp; / &nbsp; '+points+' points','RESUME')
}
$('pause').onclick=pause
$('resume').onclick=()=>{
 if(state==='guide'){if(from==='pause'){state='run';pause()}else ui('menu')}
 else if(state==='pause')ui('run')
 else start(false)
}
function clear(){
 for(let a of [...enemies,...shots,...effects])scene.remove(a.m)
 enemies=[];shots=[];effects=[]
}
$('back').onclick=()=>{clear();ui('menu');hero.visible=true;flash.visible=false;zoom=recoil=0}
function say(text,time=2){$('notice').textContent=text;notice=time}
// Only offer a seat during manual exploration, within reach of the slab.
let standingPosition=null
const seat=$('seat')
function nearestSeat(){
 const {x,y,z}=worldCamera
 if(!tour||walkTime!==null||y>2.24||Math.abs(x-court.x)>4||Math.abs(z-court.z)>4)return
 let closest,distance=1.38
 for(const b of benches){
  const dx=Math.max(0,Math.abs(x-b.x)-(b.dx?b.width:b.length)/2)
  const dz=Math.max(0,Math.abs(z-b.z)-(b.dx?b.length:b.width)/2)
  const d=hypot(dx,dz)
  if(d<distance){closest=b;distance=d}
 }
 return closest
}
function seatHint(){
 const show=standingPosition||nearestSeat()
 if(!show){if(!seat.hidden)seat.hidden=true;return}
 const label=(touch?'':'E  ·  ')+(standingPosition?'STAND UP':'SIT DOWN')
 if(seat.textContent!==label)seat.textContent=label
 if(seat.hidden)seat.hidden=false
}
function toggleSeat(){
 if(state!=='run'||!tour)return
 if(standingPosition){
  worldCamera.copy(standingPosition);standingPosition=null
 }else{
  const b=nearestSeat()
  if(!b)return
  standingPosition=worldCamera.clone()
  worldCamera.set(b.x,1.29,b.z)
  yaw=Math.atan2(b.dx,b.dz);pitch=-.045
  say('',0)
 }
 seatHint()
}
seat.onclick=toggleSeat
function start(explore,shot,auto=false,route=null,offset=0){
 standingPosition=null;seat.hidden=true
 if(!auto)unlock()
 walkTime=walk=null;walkStart=offset
 clear();tour=explore;hero.visible=false;flash.visible=false
 hp=100;ammo=24;delay=reload=damage=mark=wave=points=rest=notice=vy=alt=elapsed=zoom=recoil=bob=0
 if(tour){
   selected=route?0:shot?view:view||1
   walk=route?followRoute(route):walks[demo[selected][0]]
   const [x,y,z,ry,rx]=route?walk.sample(offset):demo[selected].slice(1)
   worldCamera.set(x,y,z);yaw=ry;pitch=rx
   if(walk){walkTime=offset;say('',0)}
   $('status').textContent='FREE FLIGHT'
   if(walkTime===null)say(touch?'DRAG TO LOOK  •  ↑ ↓ ALTITUDE':'WASD TO FLY  •  SPACE / C ALTITUDE',4)
 }else{
   worldCamera.set(-5.8,1.72,20);yaw=.015;pitch=.103;nextWave()
 }
 ui('run',auto)
}
$('play').onclick=()=>start(false);$('tour').onclick=()=>start(true)
function finish(win){
 beep(win?390:160,.63,.1,win?1200:35,'triangle')
 popup('end',win?'CAMPUS CLEAR':'SIGNAL LOST','Wave '+wave+' / 3 &nbsp; • &nbsp; '+points+' points &nbsp; • &nbsp; '+Math.round(elapsed)+'s','PLAY AGAIN')
}
function load(){
 if(!tour&&!reload&&ammo<24){reload=1.32;beep(261,.2,.05,63,'square')}
}
function turn(dx,dy){
 if(dx||dy)walkTime=null
 const speed=(touch?.0045:.00245)*(1-zoom*.44)
 yaw-=dx*speed;pitch=clamp(pitch-dy*speed,-1.48,1.48)
}
document.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(state==='map'){
  if(e.target.tagName==='SELECT')return
  if(e.code==='Escape'||e.code==='KeyM')ui(returnTo)
  return
 }
 if(e.code==='KeyM'){openMap();return}
 if(state==='menu'){
   if(e.code==='ArrowLeft'||e.code==='ArrowRight')change(e.code==='ArrowLeft'?-1:1)
   if(e.code==='Enter'&&document.activeElement===document.body)start(false)
   return
 }
 if(state!=='run')return
 down[e.code]=true
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()
 if(['KeyP','Escape'].includes(e.code))pause()
 if(e.code==='KeyE')toggleSeat()
 if(e.code==='KeyR'){
  if(tour&&walk){standingPosition=null;walkTime=walkStart}
  else load()
 }
 if(e.code==='Space'&&!tour&&alt===0)vy=5.7
})
document.addEventListener('keyup',e=>down[e.code]=false)
document.addEventListener('pointerlockchange',()=>{
 const locked=document.pointerLockElement===canvas
 if(activeLock&&!locked)pause()
 activeLock=locked
 if(locked&&state!=='run'){activeLock=false;document.exitPointerLock()}
})
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(state!=='run')return
 if(e.pointerType==='mouse'){
  if(e.button===0)fire=true
  if(e.button===2)ads=true
 }
 if(e.isTrusted&&!document.pointerLockElement){
  canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 }
}
document.addEventListener('mousemove',e=>{if(state==='run'&&document.pointerLockElement)turn(e.movementX,e.movementY)})
canvas.onpointermove=e=>{
 if(state!=='run'||document.pointerLockElement||e.pointerId!==drag?.id)return
 turn(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY
}
function release(e){
 if(e.pointerType==='mouse'){if(e.button===0)fire=false;if(e.button===2)ads=false}
 if(e.pointerId===drag?.id)drag=null
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
function hold(id,fn){
 let el=$(id)
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);fn(true,e)}
 el.onlostpointercapture=e=>fn(false,e)
}
// Let one thumb track a moving drone while holding fire.
let fireDrag
hold('action',(v,e)=>{
 if(tour)down.Space=v
 else {
  fire=v
  fireDrag=v?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
 }
})
$('action').onpointermove=e=>{
 if(state==='run'&&e.pointerId===fireDrag?.id){
  turn(e.clientX-fireDrag.x,e.clientY-fireDrag.y)
  fireDrag.x=e.clientX;fireDrag.y=e.clientY
 }
}
hold('extra',v=>{if(tour)down.KeyC=v;else if(v)load()})
function moveStick(e){
 const r=$('stick').getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
 let k=Math.max(32,hypot(x,y));stick=[x/k,-y/k]
 $('stick').firstChild.style.transform='translate('+x/k*30+'px,'+y/k*30+'px)'
}
hold('stick',(v,e)=>{if(v)moveStick(e);else{stick=[0,0];$('stick').firstChild.style.transform=''}})
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))moveStick(e)}
// Ray tests use the same bounds for enemy visibility, shots and body movement.
function limit(origin,dir,max){
 ray.set(origin,dir)
 for(let b of world.solid)if(ray.intersectBox(b,tmp))max=Math.min(max,tmp.distanceTo(origin))
 return max
}
function free(v,r=.38,fly=false){
 if(fly?(v.x>113||v.x<boundary.residential-13||v.z>82||v.z< -477):(v.x>98||v.x<westEdge(v.z)+1&&!inGroveCourt(v.x,v.z)&&!inYard(v.x,v.z)&&!inPark(v.x,v.z)&&!onWestRoad(v.x,v.z)||v.z>28||v.z< -459))return false
 if(!fly&&(((v.x-pond.x)/pond.rx)**2+((v.z-pond.z)/pond.rz)**2<1||v.x**2/41+(v.z-1.45)**2/14<1))return false
 return !(fly?world.solid:world.blockers).some(b=>b.min.x-r<v.x&&b.max.x+r>v.x&&b.min.z-r<v.z&&b.max.z+r>v.z&&(!fly||v.y+r>b.min.y&&v.y-r<b.max.y))
}
function ground(x,z){return gateTowerHeight(x,z)+memorialHeight(x,z)+terraceHeight(x,z)+cafeteriaHeight(x,z)+pondHeight(x,z)}
function move(dt){
 const k=c=>down[c]?1:0
 turn((k('ArrowRight')-k('ArrowLeft'))*dt*720,(k('ArrowDown')-k('ArrowUp'))*dt*600)
 let f=k('KeyW')-k('KeyS')+stick[1],r=k('KeyD')-k('KeyA')+stick[0]
 if(standingPosition){
  if(f||r||k('Space')||k('KeyC'))toggleSeat()
  else {cam.rotation.set(pitch,yaw,0,'YXZ');return}
 }
 if(walkTime!==null){
  if(f||r||k('Space')||k('KeyC'))walkTime=null
  else {
   walkTime+=dt
   const [x,y,z,a,b]=walk.sample(walkTime)
   worldCamera.set(x,y,z);yaw=a;pitch=b;cam.rotation.set(b,a,0,'YXZ')
   if(walkTime>=walk.duration)walkTime=null
   return
  }
 }
 const p=worldCamera,base=ground(p.x,p.z)
 let speed=dt*(tour?(p.y-base<4?6:21):6.9)*(k('ShiftLeft')?1.65:1)*(1-.45*zoom)/Math.max(1,hypot(r,f))
 let dx=(r*cos(yaw)-f*sin(yaw))*speed,dz=(-f*cos(yaw)-r*sin(yaw))*speed
 if(tour){
  let prev=p.y;p.y=clamp(p.y+(k('Space')-k('KeyC'))*dt*13,1.65+base,215)
  if(!free(p,.36,true))p.y=prev
 }else{
  bob+=hypot(dx,dz)*1.67
  vy-=dt*15;alt=Math.max(0,alt+vy*dt);if(!alt)vy=0
  p.y=1.72+base+alt+sin(bob)*.036
 }
 const sub=Math.max(1,Math.ceil(hypot(dx,dz)/.45))
 for(let i=0;i<sub;i++){
  p.x+=dx/sub;if(!free(p,.37,tour))p.x-=dx/sub
  p.z+=dz/sub;if(!free(p,.37,tour))p.z-=dz/sub
 }
 const step=ground(p.x,p.z)-base
 if(!tour||p.y<=1.65+base+.01)p.y+=step
 cam.rotation.set(pitch+recoil*.009,yaw,0,'YXZ')
}
const pool=Array.from({length:6},drone)
function deploy(e,angle){
 let v=e.m.position
 for(let i=0;i<64;i++){
   let d=i<36?12+random()*14:5+random()*6
   let a=yaw+angle+(i===0?0:(random()-.5)*Math.min(6.28,i*.26))
   v.set(worldCamera.x-d*sin(a),2.7+random()*2.8,worldCamera.z-d*cos(a))
   if(!free(v,1.1,true))continue
   let dir=axis.subVectors(v,worldCamera),length=dir.length()
   if(limit(worldCamera,dir.normalize(),length)<length-.4)continue
   if(enemies.every(o=>o===e||o.m.position.distanceTo(v)>3))break
 }
 e.m.scale.setScalar(1);e.origin=v.clone();e.lost=0;e.cd=2.3+random()*2.4
}
function nextWave(){
 wave++;hp=Math.min(100,hp+24);ammo=24;reload=0;rest=0
 for(let i=0;i<wave+2;i++){
   let e={m:pool[i],life:wave===3?4:3,id:i,lost:0}
   deploy(e,[0,.52,-.58,1.1,-1.22][i])
   scene.add(e.m);enemies.push(e)
 }
 say('WAVE 0'+wave+'  /  03',1.75);beep(310,.44,.08,610)
}
const spark=new T.Mesh(new T.IcosahedronGeometry(.09),new T.MeshBasicMaterial({color:0xffad38}))
const bolt=new T.Mesh(new T.SphereGeometry(.154,8,6),new T.MeshBasicMaterial({color:0xff270a}))
const line=new T.Mesh(new T.BoxGeometry(.022,.022,1),new T.MeshBasicMaterial({color:0xffe688}))
function burst(p,count){
 for(let i=0;i<count;i++){
   let m=spark.clone();m.position.copy(p);scene.add(m)
   effects.push({m,life:.13+random()*.26,vel:new V(random()-.5,random()-.25,random()-.5).multiplyScalar(8)})
 }
}
function tracer(a,b,life){
 let m=line.clone();m.position.lerpVectors(a,b,.5);m.scale.z=a.distanceTo(b);m.lookAt(b)
 scene.add(m);effects.push({m,life})
}
function shoot(){
 if(reload||delay>0)return
 if(!ammo){load();return}
 delay=.102;ammo--;recoil=1;flash.visible=true;soundShot()
 const dir=cam.getWorldDirection(new V()),origin=worldCamera
 let range=limit(origin,dir,99),target
 if(dir.y<0)range=Math.min(range,-origin.y/dir.y)
 for(let e of enemies){
  let dif=e.m.position.clone().sub(origin),along=dir.dot(dif)
  if(along<0||along>range)continue
  let radius=(touch?1.27:.97)+along*.006
  if(dif.addScaledVector(dir,-along).lengthSq()<radius*radius){range=along;target=e}
 }
 let end=origin.clone().addScaledVector(dir,range)
 let start=new V(.18*(1-zoom),-.17,-.95).applyQuaternion(cam.quaternion).add(origin)
 tracer(start,end,.049)
 if(range<95)burst(end,3)
 if(target){
  mark=.135;target.life--;beep(720,.065,.075,1260)
  if(!target.life){
    burst(target.m.position,26);scene.remove(target.m);enemies.splice(enemies.indexOf(target),1)
    points+=100;beep(115,.41,.21,24,'sawtooth')
    if(!enemies.length){
      if(wave===3){finish(true);return}
      rest=3.1;say('WAVE CLEAR   +'+Math.min(24,100-hp)+' HP')
    }
  }
 }
 if(!ammo)load()
}
function animateDrone(m,time){
 m.userData.spin.forEach((b,i)=>b.rotation.y=time*38*(i%2?1:-1))
 m.lookAt(worldCamera);m.rotateZ(sin(time*2.7)*.106);m.rotateX(.08)
}
function combat(dt){
 elapsed+=dt;delay-=dt;damage-=dt;mark-=dt
 if(rest>0&&(rest-=dt)<=0)nextWave()
 if(reload>0&&(reload-=dt)<=0){ammo=24;beep(340,.13,.05,820,'square')}
 if(fire)shoot()
 if(state!=='run')return
 for(let e of enemies){
   let p=e.m.position,a=elapsed+e.id*7
   let test=e.origin.clone().add(new V(sin(a*1.07)*1.72,cos(a*1.42)*.61,sin(a*.7)*1.35))
   if(free(test,.73,true))p.copy(test)
   animateDrone(e.m,a)
   let dir=new V().subVectors(worldCamera,p),d=dir.length();dir.normalize()
   if(d>38||limit(p,dir,d)<d-.16){
    e.lost+=dt;if(e.lost>3.2)deploy(e,(random()-.5)*2.5)
    continue
   }
   e.lost=0;e.cd-=dt
   if(e.cd<.48)e.m.scale.setScalar(1+.12*Math.sin(e.cd*9))
   else e.m.scale.setScalar(1)
   if(e.cd<0){
    e.cd=4.6-wave*.48+random()*1.45
    let m=bolt.clone();m.position.copy(p);m.scale.z=2.84;m.lookAt(worldCamera);scene.add(m)
    shots.push({m,dir,life:5});beep(430,.18,.05,114,'triangle')
   }
 }
 shots=shots.filter(b=>{
   let p=b.m.position,step=dt*(8+wave*1.25)
   if((b.life-=dt)<=0||limit(p,b.dir,step)<step){scene.remove(b.m);return false}
   p.addScaledVector(b.dir,step)
   if(p.distanceTo(worldCamera)<.82){
    hp=Math.max(0,hp-10);damage=.44;beep(143,.19,.13,42,'sawtooth');scene.remove(b.m);return false
   }
   return true
 })
 if(hp<=0){finish(false);return}
 effects=effects.filter(e=>{
  if((e.life-=dt)<=0){scene.remove(e.m);return false}
  if(e.vel){e.vel.y-=dt*12;e.m.position.addScaledVector(e.vel,dt);e.m.scale.setScalar(e.life*3)}
  return true
 })
 $('status').textContent='WAVE 0'+wave+' / 03　 •　'+points+' PTS'
 $('hp').textContent=hp;$('meter').style.width=hp+'%'
 $('rounds').textContent=String(ammo).padStart(2,'0')
 $('info').textContent=reload>0?'RELOADING…':ammo<6?'LOW AMMO':''
 $('hit').style.opacity=mark>0?1:0
 $('hurt').style.opacity=Math.max(0,damage*2.2)
}
function radar(){
 const p=worldCamera,c=map
 c.clearRect(0,0,260,260);c.save();c.translate(130,130)
 c.fillStyle='#09212cc9';c.fillRect(-130,-130,260,260)
 c.rotate(yaw)
 let s=tour?1.32:3.5
 c.globalAlpha=.64
 const [left,top,w,h]=atlasBounds
 c.drawImage(chart,(left-p.x)*s,(top-p.z)*s,w*s,h*s)
 c.globalAlpha=1
 if(tour&&walk?.route){
  c.save();c.scale(s,s);c.translate(-p.x,-p.z);trace(c,walk.route,1.75);c.restore()
 }
 for(let e of enemies){
  let x=e.m.position.x-p.x,z=e.m.position.z-p.z,r=Math.min(s,115/hypot(x,z))
  c.fillStyle='#ff512c';c.beginPath();c.arc(x*r,z*r,9,0,7);c.fill()
 }
 c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(130,111);c.lineTo(143,145);c.lineTo(130,139);c.lineTo(117,145);c.fill()
 const [name,x,y,z]=demo[selected],zone=area(p,yaw)
 $('zone').textContent=tour&&!walk?.route&&name!==court.name&&zone!==court.name&&name!==cme.name&&name!=='POND'&&hypot(x-p.x,z-p.z)<9?name:zone
 if(tour){
  const stamp=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  $('status').textContent=standingPosition?'SEATED':walkTime!==null?(walk.route?walk.stepAt(walkTime).place.toUpperCase():name)+'  •  '+stamp(Math.floor(walkTime))+' / '+stamp(Math.ceil(walk.duration)):'FREE FLIGHT  •  '+Math.round(p.y)+' M'
 }
}
function showcase(){
 const [,x,y,z,a,b,fov]=demo[view],portrait=cam.aspect<1&&y<190
 worldCamera.set(x+sin(t*.24)*.38,y+sin(t*.61)*.055,z)
 cam.rotation.set(b-(portrait?.185:0),a+sin(t*.22)*.01-(portrait&&view===0?.196:0),0,'YXZ')
 cam.fov=fov+(portrait?16:0)
 const d=portrait?13:9.8,h=Math.tan(cam.fov*PI/360)*d
 hero.position.set(h*cam.aspect*(portrait?.41:.569)+.19*cos(t*.61),h*(portrait?.62:.45)+sin(t*1.6)*.19,-d).applyQuaternion(cam.quaternion).add(worldCamera)
 animateDrone(hero,t);hero.rotateY(.32);hero.rotateZ(-.14)
}
function step(dt){
 t+=dt
 const menu=state==='menu'||state==='guide'&&from==='menu'
 if(menu)showcase()
 else if(state==='run'){
  zoom+=((ads&&!tour?1:0)-zoom)*Math.min(dt*14,1)
  recoil*=Math.exp(-dt*21)
  move(dt)
  if(!tour)combat(dt)
  else {$('hurt').style.opacity=0;seatHint()}
  radar()
  const portrait=cam.aspect<.8?14:0
  let fov=72+portrait
  if(tour){
   // Ease back to the usual wide field of view as the player leaves a close-up.
   const [name,x,y,z,,,,entryFov]=demo[selected]
   const offset=walk?0:hypot(worldCamera.x-x,worldCamera.y-y,worldCamera.z-z)
   // Keep the landmarks and their foreground details together on phones.
   let entry=entryFov+portrait
   if(walk?.fov&&walkTime!==null)entry=walk.fov(walkTime)+portrait
   if(name==='ZIA HALL'||name==='URP'||name==='GATE TOWER'||name==='BUS GARAGE'||name==='WEST APPROACH'||name==='EEE'||name==='EEE COURTYARD'||name==='CAFETERIA'||name===court.name||name===cme.name)entry=clamp(2*T.MathUtils.radToDeg(Math.atan(.58/cam.aspect)),entry,105)
   fov=T.MathUtils.lerp(entry,69+portrait,T.MathUtils.smoothstep(offset,1,12))
  }
  cam.fov=fov-zoom*26
  if((notice-=dt)<=0)$('notice').textContent=''
 }else return false
 cam.near=clamp(worldCamera.y*.018,.19,2.5)
 cam.updateProjectionMatrix()
 return true
}
function frame(ms){
 requestAnimationFrame(frame)
 const dt=Math.min(.08,(ms-last)*.001);last=ms
 if(!step(dt))return
 const menu=state==='menu'||state==='guide'&&from==='menu'
 world.sky.position.copy(worldCamera);world.cull(worldCamera,t,tour&&!menu,walk?.id,walkTime)
 if(worldCamera.distanceToSquared(shadowAt)>28*28&&worldCamera.y<35){
  shadowAt.copy(worldCamera);world.sunlight(shadowAt.x,shadowAt.z);renderer.shadowMap.needsUpdate=true
 }
 scene.fog.density=.0069-.00285*clamp((worldCamera.y-10)/54,0,1)-.00265*clamp((worldCamera.y-82)/90,0,1)
 drawWorld(scene,cam)
 showLabels(tour&&!menu&&demo[selected][0]==='CAMPUS OVERVIEW',cam)
 if(!tour||menu){
  const lift=reload>0&&!menu?sin(reload/1.32*PI):0
  const compact=Math.min(cam.aspect/1.55,1)
  gun.position.set(((menu?.312:.257)+sin(bob*.5)*.009)*compact*(1-zoom),(menu?-.339:-.296)+.11*zoom+.005*sin(t*2)+.006*cos(bob)-lift*.2,-.551+.048*recoil)
  gun.rotation.set(.083*(1-zoom)+recoil*.064+lift*.4,.193*(1-zoom)*compact,-.085*(1-zoom)+lift*.84)
  flash.visible=!menu&&delay>.052
  if(!menu||cam.aspect>=1&&view===0){
    renderer.clearDepth();renderer.render(arms,eye)
  }
 }
}
async function init(){
 await Promise.all(['UI','Bangla','Display'].map(f=>document.fonts.load('24px '+f)))
 world=campus(scene,lite);change(0);ui('menu')
 const destination=({
  '#east-construction':'#east-lobby','#electrical-machines':'#east-block','#electrical-measurements':'#east-block',
  '#lab-annex':'#heat-engine-lab','#gce-mte':'#lab-gardens','#new-block':'#me-east-front','#west-tower':'#east-tower','#urp-ce-lab':'#urp'})[location.hash]||location.hash
 const film=/^#film\/(\d{2})\/(\d{2})$/.exec(destination)
 const route=film&&routes.find(r=>r.id==='video-'+film[1])
 const step=route?.steps[Number(film?.[2])-1]
 const initial=demo.findIndex(([name])=>'#'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')===destination)
 if(destination==='#admin-civil')start(true,null,true,routes.find(r=>r.id==='admin-civil'))
 else if(step)start(true,null,true,route,step.begin)
 else if(initial>=0){view=initial;change(0);start(true,demo[initial],true)}
 else if(destination==='#roads'||destination.startsWith('#roads/')){openMap();$('roadsTab').click()}
 else if(location.hash==='#distances'){openMap();$('compareTab').click()}
 $('load').hidden=true;requestAnimationFrame(frame)
}
init().catch(e=>{$('load').textContent='Load error: '+e.message;console.error(e)})
