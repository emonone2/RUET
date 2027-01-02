import {boundary,westEdge} from './hall-district.js'
import {inSouthGrove,inGroveCourt,inPark,onWestRoad} from './arch-site.js'
import {inYard} from './tin-fence.js'
import {addaHeight} from './charu-adda.js'
import {daylight} from './daylight.js'
import {cafeteriaHeight} from './cafeteria.js'
import {terraceHeight} from './gate-walk.js'
import {memorialHeight} from './landmarks.js'
import {views as demo,atlasBounds,pond,cme,benches,court} from './layout.js'
import {routes,followRoute} from './routes.js'
import {trace} from './route-guide.js'
import {walks} from './walks.js'
import {radarBackground,directory,area,overviewLabels} from './navigator.js'
import {mirror} from './mirror.js'
import {settings,save,presets,levels,graphics,profile,fresh} from './settings.js'
import {options} from './options.js'
import {atmosphere} from './atmosphere.js'
import {score} from './score.js'
import {shots as scenes,pose,curtain} from './cinema.js'
import * as T from 'three'
import {campus,leftover} from './campus.js'
import {prepare,painted,has} from './prints.js'
import {armory} from './armory.js'
import {cinema} from './film.js'
import {beats} from './arsenal.js'
import {ballistics} from './ballistics.js'
import {fetchRides,rides} from './rides.js'
import {fetchGreens,meadow} from './greens.js'
import {fetchProps,props} from './props.js'
import {traffic} from './traffic.js'
import {impacts} from './impacts.js'
import {destruction} from './destruction.js'
import {gunfire} from './gunfire.js'
import {rescue,HEALTH} from './mission.js'
import {landing} from './landing.js'
import {interiors,indoors} from './interior.js'
import {bombs} from './bombs.js'
import {awaken,life} from './life.js'
import {sunshade} from './sunshade.js'
const $=id=>document.getElementById(id), canvas=$('scene'), V=T.Vector3
const {sin,cos,PI,random,hypot,exp,abs}=Math,clamp=T.MathUtils.clamp
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
if(touch)document.body.classList.add('touch')
let lite=touch&&navigator.hardwareConcurrency<=6,renderer,pipeline
// The level that suits this machine, used while the quality is on Auto.
let device,quality
function grade(driver=''){
 if(/swiftshader|llvmpipe|software/i.test(driver))lite=true
 device=lite?'low':touch?'medium':'high';quality=profile(device);glint.castShadow=!lite
}
function probe(){
 const gl=document.createElement('canvas').getContext('webgl2'),info=gl?.getExtension('WEBGL_debug_renderer_info')
 const name=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'';gl?.getExtension('WEBGL_lose_context')?.loseContext();return name
}
// Opens the graphics card. The page would stand still until the card is
// awake, so a worker wakes it first (see prints.js).
function openCard(){
 try{
  renderer=new T.WebGLRenderer({canvas,antialias:!lite,powerPreference:'high-performance'})
 }catch(e){$('load').textContent='WebGL 2 required. Enable hardware acceleration or try another browser.';throw e}
 renderer.autoClear=false
 // Asking for the log of every shader takes long; keep that for the tests.
 renderer.debug.checkShaderErrors=!!lite
 pipeline=daylight(renderer)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 resize()
}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.045,480),worldCamera=cam.position
cam.rotation.order='YXZ'
const arms=new T.Scene(),eye=new T.PerspectiveCamera(59,1,.015,6)
const armSky=new T.HemisphereLight(0xe4f5ff,0xffd2bd,1.81);arms.add(armSky)
const glint=new T.DirectionalLight(0xfff2dc,2.04)
glint.position.set(-.55,1.2,.35);arms.add(glint)
// The guns are lit by a small studio of soft lights and shade themselves.
let store,gun,flash,guns
grade();glint.shadow.mapSize.set(1024,1024);Object.assign(glint.shadow.camera,{left:-.75,right:.75,top:.75,bottom:-.75,near:.01,far:3});glint.shadow.bias=-.0008;glint.shadow.normalBias=.0018
let cock=0,twirl=0,slash=0,slashSide=1,halt=false // drawing, knife play, cutting, magazine taken out
let held=0,arm,mags,swap=0,swapTo=null,shown=false,ejected=true
function resize(){
 cam.aspect=eye.aspect=innerWidth/innerHeight;eye.fov=cam.aspect<.8?78:59;cam.updateProjectionMatrix();eye.updateProjectionMatrix()
 if(!renderer)return
 const {ratio,oversample=1,scale}=quality,pixels=lite&&settings.quality==='auto'?640000:quality.pixels
 renderer.setPixelRatio(Math.min(devicePixelRatio*oversample,ratio,Math.sqrt(pixels/(innerWidth*innerHeight)))*scale)
 renderer.setSize(innerWidth,innerHeight,false)
}
resize();window.addEventListener('resize',resize)
// Menu camera: the running shot, or a viewpoint picked by hand for a while.
let scenery=0,sceneTime=.9,heldUntil=0,shade=0
const pointer=[0,0],drift=[0,0]
// Magnification set by the zoom buttons, the wheel and + / -.
let lens=1,lensGoal=1,torch=false,torchLevel=0
let air,music,panel,warming=false
let walkTime=null,walk=null,walkStart=0
let selected=1,world,throwing,view=0,state='menu',tour=false,audio,muted=false,t=0,last=0,yaw=0,pitch=0,fire=false,ads=false,zoom=0,recoil=0,bob=0
let ammo,delay,reload,shotsFired,trigger=0,notice,vy,alt,stamina,tired
// Motion on foot carries momentum. `run` blends from walking to sprinting.
let vx=0,vz=0,run=0,runToggle=false,stride=0,dip=0,climb=0,drift2=0,jolt=0,tremor=0,spread=0,blast=0,steps=0
let shades=null,whizAt=0,motorAt=0,film,sounds,marks,rubble,quest,untying=false,mirrors,reflected=9
const ear=new V()
// Everybody outside hears a shot, on foot, on wheels or on four legs.
const alarm=(x,z,r)=>{world.people.startle(x,z,r);world.traffic.startle(x,z,r)}
// Place a sound left or right of the player and fade it with distance.
function noise(kind,p,vol=1,material){
 if(kind==='blast')alarm(p.x,p.z,80)
 if(kind==='drop')kind={glass:'tinkle',tin:'tin',metal:'metal',wood:'wood'}[material]||'stone',vol*=.35
 ear.subVectors(p,worldCamera);const d=ear.length()
 if(d<75)gunSound()?.strike(kind,clamp(ear.dot(right)/Math.max(1,d),-1,1)*.8,vol/(1+d*.07),typeof material==='number'?material:1)
}
// An exploding vehicle shakes the ground and pushes back whoever is close.
function quake(p,power){
 const d=Math.max(1.5,ear.subVectors(worldCamera,p).setY(0).length())
 tremor=Math.max(tremor,Math.min(6,16*power/(d+1)))
 const before=quest?.phase;quest?.blast(p,power)
 if(before==='assault'&&quest.phase==='free'&&state==='run')roll({b:quest.last.who.world[1],who:quest.last.who,joint:1,how:'বিস্ফোরণে শেষ শত্রু পড়ে গেল'})
 if(!tour&&state==='run'&&d<9){const k=power*9/d;ear.normalize();vx+=ear.x*k;vz+=ear.z*k}
}
// Slow motion for the last guard; the player stands still meanwhile.
function roll(o){film.start(o);fire=ads=false;trigger=blast=recoil=0;vx=vz=run=0;halt=false}
let down={},stick=[0,0],drag=null,shadowAt=new V(0,0,-24)
const tmp=new V()
const map=$('radar').getContext('2d'),plot=()=>chart??=radarBackground();let chart
function beep(freq,duration=.08,vol=.04,to=freq,type='sine'){
 if(!audio||muted)return
 let osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime
 osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(to,at+duration)
 vol*=settings.volume/80;if(!vol)return
 gain.gain.setValueAtTime(vol,at);gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(at+duration)
}
function unlock(){
 if(!audio&&window.AudioContext)audio=new AudioContext()
 audio?.resume()
}
function gunSound(){
 if(!audio||muted)return
 return sounds??=gunfire(audio)
}
// A start asked for during loading can come too late for the browser to hand
// over the mouse. The first click in the game then asks again.
let activeLock=false,owed=false
function lock(){
 if(!touch&&canvas.requestPointerLock)try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
}
function ui(mode,auto=false){
 state=mode;document.body.dataset.mode=mode
 $('menu').hidden=mode!=='menu'
 $('tools').hidden=mode!=='menu'&&mode!=='pause'
 $('modal').hidden=['menu','run','map','settings'].includes(mode)
 $('settings').hidden=mode!=='settings'
 $('pauseSettings').hidden=mode!=='pause';$('modal').dataset.kind=mode;$('fromFirst').hidden=mode!=='pause'||!quest?.active||!quest.index
 $('quest').hidden=!quest?.active;untying=false
 if(mode==='menu')scoreboard()
 $('directory').hidden=mode!=='map'
 $('tourMap').hidden=!tour
 $('hud').hidden=mode!=='run'
 $('combat').hidden=tour
 $('action').innerHTML=tour?'↑':'<svg><use href="#target"/></svg>'
 $('extra').textContent=tour?'↓':'R'
 down={};fire=ads=false;drag=null;throwing?.cancel();stick=[0,0];$('stick').firstChild.style.transform=''
 if(mode==='run'){document.activeElement?.blur();if(!auto&&!(tour&&walkTime!==null))lock()}
 else if(document.pointerLockElement){activeLock=false;document.exitPointerLock()}
}
function popup(mode,title,detail,btn){
 ui(mode);$('modal').querySelector('h2').textContent=title;$('detail').innerHTML=detail
 $('resume').textContent=btn;$('back').hidden=mode==='guide'
}
let from
// Menu readouts and the settings panel.
function scoreboard(){
 if(quest){
  const {index,missions}=quest;$('stage').textContent=(index+1)+' / '+missions.length;$('rescueNext').textContent='লক্ষ্য: '+missions[index].bn+' মুক্ত করুন'
 }
 $('supply').textContent=settings.ammo==='unlimited'?'UNLIMITED':'MAGAZINE'
 $('endless').setAttribute('aria-pressed',settings.ammo==='unlimited')
}
function quick(){
 for(const b of document.querySelectorAll('#quick [data-set]'))b.setAttribute('aria-pressed',settings[b.dataset.set]===b.dataset.value)
 $('fps').hidden=settings.fps!=='on'
 scoreboard()
}
function applyGraphics(){
 quality=profile(device)
 pipeline.quality(quality)
 const {sun}=world,size=Math.min(quality.shadows?quality.shadow:512,renderer.capabilities.maxTextureSize)
 if(sun.shadow.mapSize.x!==size){
  sun.shadow.mapSize.setScalar(size);sun.shadow.map?.dispose();sun.shadow.map=null
  sun.shadow.radius=1.75*size/3072
 }
 sun.shadow.intensity=quality.shadows?1:0;renderer.shadowMap.needsUpdate=true
 world.range=quality.range;air.particles(quality.particles);mirrors?.quality(quality);resize()
}
function preset(){
 const p=presets[settings.quality==='auto'?device:settings.quality]
 Object.assign(settings,{scale:100,distance:100,shadows:'on',particles:'on',ao:p.ao?'on':'off',effects:p.effects?'on':'off'})
}
function changed(name){
 if(name==='quality'||name==='reset')preset()
 if(name==='quality'||name==='reset'||graphics.includes(name))applyGraphics()
 if(name==='time'||name==='weather'||name==='reset')air.choose(settings.time,settings.weather)
 if(name==='cinematic')heldUntil=0
 if(name==='volume')beep(620,.05,.05)
 quick()
}
function describe(){
 const {x,y}=renderer.getDrawingBufferSize(new T.Vector2())
 return (settings.quality==='auto'?'Auto is using '+device.toUpperCase()+'  •  ':'')+x+' × '+y+' pixels  •  shadow map '+(quality.shadows?quality.shadow:'off')
}
function openSettings(){
 if(state!=='menu'&&state!=='pause')return
 from=state;ui('settings');panel.refresh();$('closeSettings').focus({preventScroll:true})
}
function closeSettings(){
 if(from==='pause'){state='run';pause()}else ui('menu')
}
$('openSettings').onclick=$('menuSettings').onclick=$('pauseSettings').onclick=openSettings
$('closeSettings').onclick=closeSettings
for(const b of document.querySelectorAll('#quick [data-set]'))b.onclick=()=>{panel.set(b.dataset.set,b.dataset.value);beep(660,.05,.03)}
$('walks').onclick=()=>{openMap();$('roadsTab').click()}
// One zoom for the menu and for play.
function magnify(factor){
 if(state!=='menu'&&state!=='run')return
 lensGoal=clamp(factor?lensGoal*factor:1,1,4)
 if(lensGoal<1.03)lensGoal=1
}
for(const [id,factor] of [['zoomIn',1.25],['zoomOut',.8],['closer',1.25],['wider',.8]])$(id).onclick=()=>{magnify(factor);beep(factor>1?760:520,.05,.03)}
$('zoomValue').onclick=$('lensValue').onclick=()=>magnify(0)
window.addEventListener('wheel',e=>{if(!e.ctrlKey)magnify(Math.exp(-clamp(e.deltaY,-240,240)*.0016))},{passive:true})
function toggleTorch(){torch=!torch;$('torch').setAttribute('aria-pressed',torch);beep(torch?900:500,.04,.04,300,'square')}
$('torch').onclick=toggleTorch
function toggleAmmo(){panel.set('ammo',settings.ammo==='unlimited'?'magazine':'unlimited');say(settings.ammo==='unlimited'?'UNLIMITED AMMO':'MAGAZINE  •  RELOAD WITH R',1.6)}
$('endless').onclick=toggleAmmo
$('run').onclick=()=>{runToggle=!runToggle;if(runToggle)ads=false;$('run').setAttribute('aria-pressed',runToggle)}
window.addEventListener('pointermove',e=>{pointer[0]=e.clientX/innerWidth*2-1;pointer[1]=e.clientY/innerHeight*2-1})
$('menu').addEventListener('pointerover',e=>{
 const b=e.target.closest('button');if(b&&e.pointerType==='mouse'&&!b.contains(e.relatedTarget))beep(1150,.028,.012,900)
})
// Browsers allow sound only after the first touch or key.
for(const type of ['pointerdown','keydown'])window.addEventListener(type,()=>unlock(),{once:true})
$('guide').onclick=()=>{
 from=state
 const rows=touch?[['Move','Left joystick'],['Look','Swipe right side'],['Fire / reload','Target / R'],['Aim','AIM, tap again to lower'],['Throw a bomb','Hold BOMB, let go'],['Run','RUN'],['Unlimited ammo','∞'],['Fly up / down','↑ / ↓'],['Change gun','Tap a gun'],['Zoom','+ / −']]:
 [['Move','W A S D'],['Run','Hold Shift + W'],['Look','Mouse / drag / arrows'],['Fire / aim','Left / right click'],['Reload / jump','R / Space'],['Take the magazine out / in','X'],['Unlimited ammo','U'],['Change gun','1 – 5 / Q'],['Knives','6, 7 (R to twirl)'],['Throw a bomb','Hold G, let go'],['Look at the gun','F'],['Free students / travel','Hold E / T'],['Fly up / down','Space / C'],['Zoom','Wheel or + / −'],['Torch','L'],['Pause','Esc / P']]
 popup('guide','CONTROLS','Clear the masked guards from each building, then hold E beside the students to untie them.<p></p>'+rows.map(([a,b])=>'<div>'+a+'<span>'+b+'</span></div>').join('')+'<p><a href="credits.txt" target="_blank" rel="noopener" style="color:#9fb4c4;font-size:11px">Models and pictures: credits</a></p>','GOT IT')
}
$('sound').onclick=()=>{unlock();muted=!muted;$('sound').querySelector('use').setAttribute('href',muted?'#mute':'#vol');beep(600)}
// On a phone the page around the game takes the screen, see phone.html.
const outer=window.frameElement?parent.document:document
if(!outer.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>outer.fullscreenElement?outer.exitFullscreen():window.frameElement&&parent.wide?parent.wide():outer.documentElement.requestFullscreen().catch(()=>{})
function change(n){view=(view+n+demo.length)%demo.length;$('place').textContent=demo[view][0];beep(470,.06)}
function browse(n){
 heldUntil=t+25;shade=1;change(n)
}
$('prev').onclick=()=>browse(-1);$('next').onclick=()=>browse(1)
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
 if(state==='run')popup('pause','PAUSED',tour?'Free flight • Explore the campus':quest.active?'Mission '+(quest.index+1)+' of '+quest.missions.length+' • '+quest.here.name:'Free roam • '+shotsFired+' shots fired','RESUME')
}
$('pause').onclick=pause
$('resume').onclick=()=>{
 if(state==='guide'){if(from==='pause'){state='run';pause()}else ui('menu')}
 else if(state==='pause')ui('run')
 else if(state==='failed')startRescue()
 else if(state==='won')$('back').click()
 else start(false)
}
function clear(){film?.stop();marks.clear();rubble.reset();throwing.reset();world.traffic.reset();world.rooms.reset()}
$('back').onclick=()=>{clear();quest.stop();ui('menu');heldUntil=0;sceneTime=0;shade=1;lensGoal=1;flash.visible=false;zoom=recoil=0}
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
function start(explore,shot,auto=false,route=null,offset=0,mission=false){
 // The campus is made whole first: the guards take their places in it.
 clear();if(mission)quest.begin();else quest.stop()
 standingPosition=null;seat.hidden=true
 if(!auto)unlock()
 walkTime=walk=null;walkStart=offset
 tour=explore;flash.visible=false
 shade=auto?0:1;lens=lensGoal=1;torch=settings.time==='night';$('torch').setAttribute('aria-pressed',torch)
 mags=guns.map(g=>g.size);swap=0;swapTo=null;shown=false;ejected=true;store.hands(true);wield(settings.gun);halt=false;slash=0;draw();ammo=arm.size;stamina=1;tired=runToggle=false;$('run').setAttribute('aria-pressed',false)
 heft.fill(0);pace6.fill(0);before.shots=0
 delay=reload=trigger=shotsFired=notice=vy=alt=zoom=recoil=bob=vx=vz=run=stride=dip=climb=drift2=jolt=tremor=spread=blast=steps=0
 if(tour){
   selected=route?0:shot?view:view||1
   walk=route?followRoute(route):walks[demo[selected][0]]
   const [x,y,z,ry,rx]=route?walk.sample(offset):demo[selected].slice(1)
   worldCamera.set(x,y,z);yaw=ry;pitch=rx
   if(walk){walkTime=offset;say('',0)}
   $('status').textContent='FREE FLIGHT'
   if(walkTime===null)say(touch?'DRAG TO LOOK  •  ↑ ↓ ALTITUDE':'WASD TO FLY  •  SPACE / C ALTITUDE',4)
 }else{
   worldCamera.set(-5.8,1.72,20);yaw=.015;pitch=.103
   if(mission){travel();say(quest.here.bn+' মুক্ত করুন',3.5)}
   else say(touch?'':'SHIFT TO RUN  •  U FOR UNLIMITED AMMO',3)
 }
 ui('run',auto)
}
// The rescue mission. The logic lives in mission.js; this is what is shown.
const startRescue=()=>start(false,null,false,null,0,true)
function travel(){
 const {start:[x,z],hold}=quest.here
 worldCamera.set(x,1.72+ground(x,z),z);yaw=Math.atan2(x-hold[0],z-hold[1]);pitch=0;vx=vz=run=alt=vy=0;shade=1
}
// Straight to the next building, once this one is free.
function onward(){
 if(!quest.active||state!=='run'||$('travel').hidden)return
 if(quest.phase==='freed')quest.advance()
 travel();say(quest.here.bn+' মুক্ত করুন',3)
}
$('rescue').onclick=startRescue;$('travel').onclick=onward
$('fromFirst').onclick=()=>{quest.restart();startRescue()}
const set=(id,key,value)=>{const e=$(id);if(e[key]!==value)e[key]=value},spotAt=new V()
// A marker over a place in the world; out of view it waits at the screen's edge.
function point(mark,at,words){
 mark.hidden=!at;if(!at)return
 const behind=tmp.copy(at).sub(worldCamera).applyQuaternion(cam.quaternion.clone().invert()).z>0;at.project(cam)
 let mx=at.x,my=at.y;if(behind){mx=-mx;my=-1}if(behind||Math.abs(mx)>.92)mx=clamp(mx>0?9:-9,-.92,.92);my=clamp(my,-.62,.62)
 mark.style.transform='translate('+((mx*.5+.5)*innerWidth).toFixed(1)+'px,'+((.5-my*.5)*innerHeight).toFixed(1)+'px) translate(-50%,-50%)';mark.lastChild.textContent=words()
}
function questHud(dt){
 for(const e of quest.events.splice(0)){
  if(e==='kill')say('শত্রু বাকি '+quest.foes.filter(f=>!f.dead).length+(quest.rushed?'  •  ভেতর থেকে আরও বেরিয়ে আসছে!':''),quest.rushed?2.2:1.2)
  if(e==='clear')say('এলাকা নিরাপদ  •  বন্দীদের মুক্ত করুন',3)
  if(e==='hurt'){jolt=Math.min(1.5,jolt+.5);beep(150,.12,.09,70,'triangle')}
  if(e==='freed'){
   for(const [i,n] of [523,659,784,1047].entries())setTimeout(()=>beep(n,.28,.06),i*130)
   if(quest.index+1<quest.missions.length)say(quest.here.bn+' মুক্ত!',4)
   else{quest.finishing=5;say('পুরো ক্যাম্পাস মুক্ত!',5)}
  }
  if(e==='down'){popup('failed','MISSION FAILED','<p lang="bn">আপনার ২০০% health শেষ, আপনি মারা গেছেন। '+quest.here.bn+' এখনো শত্রুর দখলে।</p>','TRY AGAIN');return}
 }
 const {phase,here,foes,held,missions,index}=quest,left=foes.filter(f=>!f.dead).length,safe=phase!=='assault'
 if(phase==='freed'){
  if(index+1<missions.length){if(quest.time-(quest.since??=quest.time)>10){quest.since=undefined;quest.advance();say('পরের লক্ষ্য: '+quest.here.bn,3);return}}
  else if((quest.finishing-=dt)<=0){
   const {kills,heads}=quest;quest.advance()
   popup('won','CAMPUS FREE','<p lang="bn">অভিনন্দন! সব কটি ভবন শত্রুমুক্ত, সব ছাত্রছাত্রী নিরাপদ।</p><div>Enemies stopped<span>'+kills+'</span></div><div>Headshots<span>'+heads+'</span></div>','MAIN MENU');$('back').hidden=true;return
  }
 }else quest.since=undefined
 const far=Math.round(quest.distance)
 set('objective','className',safe?'safe':'')
 const [title,line,pips]=$('objective').children
 const words='মিশন '+(index+1)+'  •  '+here.bn,detail=phase==='assault'?'শত্রু বাকি '+left+' / '+quest.total+'  •  বন্দী '+held.length+' জন':phase==='free'?'বন্দীদের কাছে গিয়ে মুক্ত করুন':'মুক্ত হয়েছে '+held.length+' জন'+(index+1<missions.length?'  •  পরের লক্ষ্য: '+missions[index+1].bn:'')
 if(title.textContent!==words){title.textContent=words;pips.innerHTML=missions.map((m,i)=>'<u class="'+(i<index?'done':i===index?'now':'')+'"></u>').join('')}
 if(line.textContent!==detail)line.textContent=detail
 // The marker hangs over the students and waits at the edge of the screen.
 const nearest=quest.alert&&phase==='assault'?foes.filter(f=>!f.dead).sort((a,b)=>hypot(a.x-worldCamera.x,a.z-worldCamera.z)-hypot(b.x-worldCamera.x,b.z-worldCamera.z))[0]:null
 point($('foe'),nearest&&!film.on?spotAt.set(nearest.x,nearest.y+2.15,nearest.z):null,()=>'শত্রু '+Math.round(hypot(nearest.x-worldCamera.x,nearest.z-worldCamera.z))+' m')
 const mark=$('marker'),within=indoors(worldCamera.x,worldCamera.z)?.id===here.id,[hx,hz]=within||phase==='freed'?here.hold:here.gate;spotAt.set(hx,2.6+Math.min(3,far*.03)+(held[0]?.y||0),hz)
 mark.className=safe?'safe':''
 point(mark,phase==='freed'||far<5||nearest?null:spotAt,()=>within?far+' m':'প্রবেশপথ '+Math.round(hypot(hx-worldCamera.x,hz-worldCamera.z))+' m')
 $('life').style.transform='scaleX('+(quest.health/HEALTH).toFixed(3)+')';$('life').style.background=quest.health<.5?'#ff4530':'';set('lifeText','textContent',Math.ceil(quest.health*100)+'%')
 $('wounds').style.opacity=Math.min(1,quest.hurt*.5+Math.max(0,.55-quest.health)*1.4).toFixed(2)
 $('wound').style.opacity=quest.hurt>.05?Math.min(1,quest.hurt*1.6).toFixed(2):0
 $('wound').style.transform='rotate('+(PI-(quest.hurtFrom-yaw)).toFixed(3)+'rad)'
 $('hitmark').style.opacity=quest.kill>0?1:quest.hit>0?.9:0;set('hitmark','className',quest.kill>0?'kill':'')
 const untie=$('untie');untie.hidden=!quest.near;if(quest.near){untie.firstChild.style.transform='scaleX('+quest.progress.toFixed(3)+')';const text=(touch?'':'E  ')+'চেপে ধরে রাখুন  •  বাঁধন খুলুন';if(untie.lastChild.textContent!==text)untie.lastChild.textContent=text}
 const go=$('travel');go.hidden=!(phase==='freed'&&index+1<missions.length||phase==='assault'&&far>105&&!foes.some(f=>f.seen&&!f.dead))
 if(!go.hidden){const text=(touch?'':'T  •  ')+(phase==='freed'?missions[index+1].bn:here.bn)+'-এ দ্রুত যান';if(go.textContent!==text)go.textContent=text}
}
$('play').onclick=()=>start(false);$('tour').onclick=()=>start(true)
// Bombs: taken in the hand while the key is down, thrown when it comes up.
let toss2=0
function ready(){
 if(tour||state!=='run'||swap)return
 if(!throwing.hold()){if(!throwing.state.left)say('বোমা শেষ  •  NO BOMBS LEFT',1.6);return}
 ads=false;runToggle=false;beep(300,.05,.04,420,'triangle')
}
function toss(){
 if(tour||state!=='run'||!throwing.release(cam,[vx,vz]))return
 toss2=.32;gunSound()?.swap();if(!throwing.state.left)say('শেষ বোমা!',1.4)
}
// A reload by hand works at any time; a knife is twirled instead.
const span=()=>arm.time||1.95
function load(byHand=false){
 if(tour||swap)return
 if(arm.blade){if(byHand&&!twirl&&!slash)twirl=.001;return}
 if(halt){halt=false;return}
 if(!reload&&(byHand||ammo<arm.size&&settings.ammo!=='unlimited')){reload=span();cock=0;if(shown){shown=false;store.hands(true)}}
}
// Takes the magazine out and leaves it out, or puts a fresh one in.
function unload(){
 if(tour||swap||arm.blade)return
 if(halt)halt=false;else if(!reload){load(true);halt=true}
}
// What the hands do right after a weapon is taken out.
function draw(){cock=arm.blade?0:.78;twirl=arm.blade?.001:0}
function turn(dx,dy){
 if(dx||dy)walkTime=null
 const speed=(touch?.0045:.00245)*(1-zoom*.44)*settings.sensitivity/100/lens/scoping()
 if(settings.invert==='on')dy=-dy
 yaw-=dx*speed;pitch=clamp(pitch-dy*speed,-1.48,1.48)
}
document.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(film?.on&&state==='run'&&!['Escape','KeyP'].includes(e.code)){if(['Space','Enter'].includes(e.code)){e.preventDefault();film.skip(true)}else down[e.code]=true;return}
 if(state==='map'){
  if(e.target.tagName==='SELECT')return
  if(e.code==='Escape'||e.code==='KeyM')ui(returnTo)
  return
 }
 if(state==='settings'){
  if(e.code==='Escape')closeSettings()
  return
 }
 if(e.code==='KeyM'){openMap();return}
 if(['Equal','NumpadAdd'].includes(e.code))magnify(1.25)
 if(['Minus','NumpadSubtract'].includes(e.code))magnify(.8)
 if(['Digit0','Numpad0'].includes(e.code))magnify(0)
 if(state==='menu'){
   if(e.code==='ArrowLeft'||e.code==='ArrowRight')browse(e.code==='ArrowLeft'?-1:1)
   if(e.code==='Enter'&&document.activeElement===document.body)startRescue()
   return
 }
 if(state!=='run')return
 down[e.code]=true
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()
 if(['KeyP','Escape'].includes(e.code))pause()
 if(e.code==='KeyE')toggleSeat()
 if(e.code==='KeyL')toggleTorch()
 if(e.code==='KeyT')onward()
 if(e.code==='KeyU'&&!tour)toggleAmmo()
 if(!tour&&!e.repeat){
  const n=guns.findIndex((g,i)=>e.code==='Digit'+(i+1));if(n>=0)change1(n);if(e.code==='KeyQ')change1((settings.gun+1)%guns.length)
  if(e.code==='KeyG')ready()
  if(e.code==='KeyX')unload()
  if(e.code==='KeyF'&&arm.blade)load(true)
  else if(e.code==='KeyF'&&!swap&&!reload){swap=SWAP;swapTo=null;shown=!shown;gunSound()?.swap()}
 }
 if(e.code==='KeyR'){
  if(tour&&walk){standingPosition=null;walkTime=walkStart}
  else load(true)
 }
 if(e.code==='Space'&&!tour&&alt===0)vy=5.7
})
document.addEventListener('keyup',e=>{down[e.code]=false;if(e.code==='KeyG')toss()})
document.addEventListener('pointerlockchange',()=>{
 const locked=document.pointerLockElement===canvas
 if(activeLock&&!locked)pause()
 activeLock=locked
 if(locked&&state!=='run'){activeLock=false;document.exitPointerLock()}
})
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
canvas.oncontextmenu=e=>e.preventDefault()
// Pointer events report only the first button held, so firing while aiming
// needs the mouse events, which report each button on its own.
canvas.onmousedown=e=>{
 if(state!=='run')return
 if(owed){owed=false;if(!document.pointerLockElement){lock();return}}
 if(e.button===0){fire=true;trigger=.3}
 if(e.button===2)ads=true
}
window.addEventListener('mouseup',e=>{if(e.button===0)fire=false;if(e.button===2)ads=false})
canvas.onpointerdown=e=>{
 if(state!=='run')return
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
 if(e.type==='pointercancel')fire=ads=false
 if(e.pointerId===drag?.id)drag=null
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
function hold(id,fn){
 let el=$(id)
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);fn(true,e)}
 el.onlostpointercapture=e=>fn(false,e)
}
// Let one thumb steer the aim while holding fire.
let fireDrag
hold('action',(v,e)=>{
 if(tour)down.Space=v
 else {
  fire=v;if(v)trigger=.3
  fireDrag=v?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
 }
})
// A tap brings the sight up and the next one lowers it, so the thumb is free to
// steer and fire. Dragging from the button steers as well.
hold('aim',(v,e)=>{
 if(v&&!tour){ads=!ads;if(ads)runToggle=false,$('run').setAttribute('aria-pressed',false)}
 fireDrag=v?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
})
$('bomb').onpointermove=$('aim').onpointermove=$('action').onpointermove=e=>{
 if(state==='run'&&e.pointerId===fireDrag?.id){
  turn(e.clientX-fireDrag.x,e.clientY-fireDrag.y)
  fireDrag.x=e.clientX;fireDrag.y=e.clientY
 }
}
hold('untie',v=>{untying=v})
// Hold to see where it will land, drag to steer, let go to throw.
hold('bomb',(v,e)=>{fireDrag=v?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;if(v)ready();else toss()})
$('bomb').onpointercancel=()=>throwing.cancel()
hold('extra',v=>{if(tour)down.KeyC=v;else if(v)load(true)})
function moveStick(e){
 const r=$('stick').getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
 let k=Math.max(32,hypot(x,y));stick=[x/k,-y/k]
 $('stick').firstChild.style.transform='translate('+x/k*30+'px,'+y/k*30+'px)'
}
hold('stick',(v,e)=>{if(v)moveStick(e);else{stick=[0,0];$('stick').firstChild.style.transform=''}})
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))moveStick(e)}
// A vehicle on the road is as solid as one that is parked.
const stuck=p=>p.y<3.4&&world.traffic.blocks(p.x,p.z,.3)
function free(v,r=.38,fly=false,list=fly?world.solid:world.blockers){
 if(fly?(v.x>113||v.x<boundary.residential-13||v.z>82||v.z<boundary.north-17):(v.x>98||v.x<westEdge(v.z)+1&&!inGroveCourt(v.x,v.z)&&!inSouthGrove(v.x,v.z)&&!inYard(v.x,v.z)&&!inPark(v.x,v.z)&&!onWestRoad(v.x,v.z)||v.z>28||v.z<boundary.north+1))return false
 if(!fly&&(((v.x-pond.x)/pond.rx)**2+((v.z-pond.z)/pond.rz)**2<1||v.x**2/41+(v.z-1.45)**2/14<1))return false
 return !list.some(b=>b.min.x-r<v.x&&b.max.x+r>v.x&&b.min.z-r<v.z&&b.max.z+r>v.z&&(!fly||v.y+r>b.min.y&&v.y-r<b.max.y))
}
function ground(x,z){return addaHeight(x,z)+memorialHeight(x,z)+terraceHeight(x,z)+cafeteriaHeight(x,z)+(rubble?rubble.pitAt(x,z):0)}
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
 let dx,dz
 if(tour){
  const speed=dt*(p.y-base<4?6:21)*(k('ShiftLeft')?1.65:1)/Math.max(1,hypot(r,f))
  dx=(r*cos(yaw)-f*sin(yaw))*speed;dz=(-f*cos(yaw)-r*sin(yaw))*speed
 }else [dx,dz]=onFoot(dt,f,r)
 if(tour){
  let prev=p.y;p.y=clamp(p.y+(k('Space')-k('KeyC'))*dt*13,1.65+base,215)
  if(!free(p,.36,true))p.y=prev
 }else{
  const airborne=alt>0
  vy-=dt*15;alt=Math.max(0,alt+vy*dt)
  if(!alt){if(airborne){dip=Math.min(.16,-vy*.022);gunSound()?.land(Math.min(1,-vy/6))}vy=0}
  dip*=exp(-dt*7.5)
  p.y=1.72+base+alt-dip-(.5+.5*cos(stride))*(.026+.05*run)*pace01()
 }
 const sub=Math.max(1,Math.ceil(hypot(dx,dz)/.45))
 for(let i=0;i<sub;i++){
  p.x+=dx/sub;if(!free(p,.37,tour)||stuck(p)){p.x-=dx/sub;vx=0}
  p.z+=dz/sub;if(!free(p,.37,tour)||stuck(p)){p.z-=dz/sub;vz=0}
 }
 const step=ground(p.x,p.z)-base
 if(!tour||p.y<=1.65+base+.01)p.y+=step
 // The view climbs with the recoil, trembles briefly and rolls with each stride.
 const shake=settings.shake==='on'?jolt+tremor:0,sway=tour?0:pace01()*(.0025+.009*run)
 cam.rotation.set(clamp(pitch+climb+shake*.0088*sin(t*97),-1.5,1.5),yaw+drift2+shake*.0026*sin(t*83+1.7),shake*.0125*sin(t*71+.6)+sway*sin(stride/2),'YXZ')
}
// The weight of the gun in the hands. Six springs, for place and turn: they are
// pulled by looking round, by steps and jumps and by every shot, and a heavy
// gun answers later and swings on for longer than a light one.
const heft=new Float32Array(6),pace6=new Float32Array(6),pulled=new Float32Array(6),home=new V(),before={yaw:0,pitch:0,vx:0,vz:0,vy:0,shots:0}
const mass=()=>arm.blade?.45:arm.small?.6:{dragon:1.25,night:1.15,storm:1.75,carbon:.85}[arm.id]||1
function weigh(dt,k){
 const b=before,side=vx*cos(yaw)-vz*sin(yaw),ahead=-vx*sin(yaw)-vz*cos(yaw),loose=1-.86*zoom
 let dy=yaw-b.yaw,dp=pitch-b.pitch;if(abs(dy)>1||abs(dp)>1)dy=dp=0
 if(dt<=0)return
 const ax=side-b.vx,az=ahead-b.vz,ay=vy-b.vy,shots=shotsFired>b.shots?1:0
 b.yaw=yaw;b.pitch=pitch;b.vx=side;b.vz=ahead;b.vy=vy;b.shots=shotsFired
 const m=mass(),stiff=150/m,damp=2*.52*Math.sqrt(stiff),n=Math.sin(shotsFired*12.9898)*43758.5453,luck=(n-Math.floor(n))*2-1
 // Blows come as changes of speed.
 pace6[0]+=(dy*.85-ax*.02)*loose;pace6[1]+=(-dp*.7-clamp(ay,-6,6)*.022)*loose;pace6[2]+=az*.016*loose
 pace6[3]+=-dp*5.2*loose+shots*k*(.85-.55*zoom);pace6[4]+=-dy*5.4*loose+shots*luck*k*.3*loose;pace6[5]+=(-dy*3.4-ax*.05)*loose+shots*luck*k*.75*loose
 if(shots)pace6[2]+=.2*k*(1-.55*zoom)/m
 // Leaning into a side step and holding on in the air.
 pulled[0]=-side*.0011*loose;pulled[1]=alt>0?-clamp(vy,-5,5)*.0028*loose:0;pulled[3]=alt>0?clamp(vy,-5,5)*.009*loose:0;pulled[5]=-side*.0095*loose
 // A breath, and the small tremble of hands that hold a weight.
 pulled[3]+=.0022*sin(t*1.7)*loose;pulled[4]=.0016*sin(t*1.13+.6)*loose
 const steps=Math.max(1,Math.ceil(Math.min(dt,.1)*240)),h=Math.min(dt,.1)/steps
 for(let s=0;s<steps;s++)for(let i=0;i<6;i++){pace6[i]+=((pulled[i]-heft[i])*stiff-pace6[i]*damp)*h;heft[i]+=pace6[i]*h}
 for(let i=0;i<6;i++){const most=i<3?.045:.2,x=clamp(heft[i],-most,most);if(x!==heft[i]){heft[i]=x;pace6[i]*=.4}}
}
// How much of a full walking pace the player moves at.
const pace01=()=>Math.min(1,hypot(vx,vz)/4.6)
function onFoot(dt,f,r){
 const size=Math.max(1,hypot(f,r)),grounded=alt<=0
 // Running needs breath and a forward direction, and gives way to the trigger.
 const wants=(down.ShiftLeft||down.ShiftRight||runToggle)&&f>.3&&!ads&&!fire&&trigger<=0&&!reload&&!tired
 run+=((wants?1:0)-run)*Math.min(1,dt*(wants?4.2:7.5))
 if(run<.002)run=0
 if(wants&&pace01()>.5)stamina-=dt/16;else stamina+=dt/(pace01()>.2?11:6)
 stamina=clamp(stamina,0,1)
 if(!stamina)tired=true;else if(tired&&stamina>.3)tired=false
 // Speed builds up and bleeds off, slower at a run and hardly at all in the air.
 const top=(5.2+4*run)*(f<0?.72:1)*(f===0?.88:1)*(1-.45*zoom)
 const gx=(r*cos(yaw)-f*sin(yaw))/size*top,gz=(-f*cos(yaw)-r*sin(yaw))/size*top
 const moving=f||r,grip=grounded?(moving?9.5-4.5*run:8-3.2*run):1.1,k=1-exp(-dt*grip)
 vx+=(gx-vx)*k;vz+=(gz-vz)*k
 const speed=hypot(vx,vz)
 if(!moving&&speed<.04)vx=vz=0
 if(grounded){
  stride+=speed*dt*(2.25-.35*run);bob=stride/2
  // One foot lands every full cycle.
  const n=Math.floor(stride/(2*PI))
  if(n>steps){steps=n;if(speed>1.2){gunSound()?.step(run>.4,n%2);if(rubble.panes.under(worldCamera.x,ground(worldCamera.x,worldCamera.z),worldCamera.z))gunSound()?.strike('crunch',n%2?-.16:.16,.7+.3*run)}}
 }
 return [vx*dt,vz*dt]
}
const right=new V(),SWAP=.56,ease=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
function wield(n){held=n;arm=store.use(n);const info=$('gun').firstChild;info.textContent=arm.name+' / '+(arm.blade?'KNIFE':arm.auto?'AUTO':arm.scope?'BOLT':'SEMI');$('clip').textContent=' / '+arm.size;for(const [i,b] of [...$('rack').children].entries())b.setAttribute('aria-pressed',i===n)}
// Put one gun away and take out another.
function change1(n){
 if(tour||swap&&swapTo===n||n===held&&!swap)return
 settings.gun=n;save();swap=swap||SWAP;if(swap<SWAP/2)swap=SWAP-swap;swapTo=n;reload=cock=twirl=slash=0;halt=false;trigger=0;say(guns[n].name+'  •  '+guns[n].bn,1.4);gunSound()?.swap()
}
// How far the telescopic sight has taken over the view.
const scoped=()=>arm.scope&&!swap&&!shown?clamp((zoom-.72)/.24,0,1):0,scoping=()=>1+((arm.scope||1)-1)*scoped()
function eject(){
 const dir=new V(0,0,-1).applyQuaternion(cam.quaternion),top=new V(0,1,0).applyQuaternion(cam.quaternion);right.set(1,0,0).applyQuaternion(cam.quaternion)
 const port=worldCamera.clone().addScaledVector(dir,.47).addScaledVector(right,.15*(1-.6*zoom)).addScaledVector(top,-.12)
 marks.shell(port,right.clone().multiplyScalar(1.7+random()*.9).addScaledVector(top,1.5+random()*.8).addScaledVector(dir,random()*.5-.35).add(new V(vx,0,vz)),arm.small?.75:arm.id==='storm'?1.05:.85)
}
// A knife cuts once in the middle of its swing.
function cut(){
 const dir=new V(0,0,-1).applyQuaternion(cam.quaternion),origin=worldCamera.clone(),foe=quest.active?quest.shoot(origin,dir,arm.reach,true):null,wall=world.ballistics.solidHit(origin,dir,arm.reach)
 if(!foe&&world.rooms.shot(origin,dir,Math.min(wall?.distance??9,arm.reach+.25),.55)){jolt=Math.min(1.5,jolt+.4);return}
 if(wall&&!(foe&&foe.distance<wall.distance)){marks.sparks(wall.point,dir.clone().negate(),7);gunSound()?.strike('metal',0,1.4);jolt=Math.min(1.5,jolt+.5)}
 else if(foe){const last=quest.lethal(foe,arm.power),at=origin.addScaledVector(dir,foe.distance);quest.wound(foe,at,dir,arm.power);if(last)roll({b:at,who:foe.who,joint:foe.joint,how:'চাকুর কোপে শেষ শত্রু পড়ে গেল',gun:arm.name});jolt=Math.min(1.5,jolt+.4)}
}
function shoot(){
 if(shown&&!swap){swap=SWAP;swapTo=null;shown=false}
 if(halt&&reload&&trigger>0){trigger=0;gunSound()?.empty();say('ম্যাগাজিন খোলা  •  R',1.2)}
 if(reload||swap||delay>0||run>.35||throwing.state.charge>=0||toss2>0)return
 cock=0
 if(arm.blade){delay=arm.gap;twirl=0;slash=.001;slashSide=-slashSide;trigger=0;gunSound()?.part('slash');return}
 const endless=settings.ammo==='unlimited'
 if(!ammo&&!endless){load();return}
 // Keep the rhythm exact when a frame is longer than the gap between shots.
 delay=Math.max(delay,-.05)+arm.gap;if(!endless)ammo--
 shotsFired++;recoil=1;blast=1;jolt=Math.min(1.5,jolt+.75*arm.kick);gunSound()?.shot(arm.id)
 store.burst()
 // The bullet follows the middle of the picture as it is seen, shaking or not.
 const dir=new V(0,0,-1).applyQuaternion(cam.quaternion),origin=worldCamera.clone(),wide=arm.wide*(spread*.0035+pace01()*.004)*(1-.85*zoom),a=random()*6.28,q=wide*Math.sqrt(random())
 right.set(1,0,0).applyQuaternion(cam.quaternion);const top=new V(0,1,0).applyQuaternion(cam.quaternion)
 dir.addScaledVector(right,cos(a)*q).addScaledVector(top,sin(a)*q).normalize()
 spread=Math.min(1,spread+.16)
 climb=Math.min(.075,climb+arm.kick*(.006+random()*.0025)*(1-.35*zoom)*(1-.55*scoped()));drift2=clamp(drift2+(random()-.5)*.0016*arm.kick,-.008,.008)
 // The road and lawns lie flat. Raised floors are part of the solid campus.
 let range=180,floor=false,from=origin,surface=null
 const y=ground(origin.x,origin.z)>.2?-1:.05
 if(dir.y<0&&y>0&&(y-origin.y)/dir.y<range){range=(y-origin.y)/dir.y;floor=true}
 const {ballistics:aim}=world
 // A guard in the line of fire stops the bullet unless a wall does first.
 let foe=quest.active?quest.shoot(origin,dir,range,arm.quiet):null
 if(foe){range=foe.distance;floor=false}
 // In a room the furniture is met first. What is heavy stops the bullet.
 const open=aim.solidHit(origin,dir,range)?.distance??range,halted=world.rooms.shot(origin,dir,open,Math.min(1.7,.75+arm.power*.25))
 if(!arm.quiet&&indoors(origin.x,origin.z))world.rooms.glow(origin.clone().addScaledVector(dir,.9),.7)
 if(halted){range=halted;foe=null;floor=false}
 // Thin sheet does not stop a bullet, so follow it through up to two panels.
 for(let i=0,start=0;i<3&&!halted;i++){
  surface=aim.solidHit(from,dir,range-start)
  if(!surface)break
  surface.distance+=start
  const {point,distance}=surface
  if(!rubble.strike(surface,dir)){range=distance;foe=null;break}
  start=distance+.22;from=point.clone().addScaledVector(dir,.22);surface=null
  if(start>=range)break
 }
 if(quest.active)world.traffic.startle(origin.x,origin.z,arm.quiet?16:48);else alarm(origin.x,origin.z,arm.quiet?16:48)
 const passing=!halted&&rubble.traffic(origin,dir,range)
 if(passing){range=passing;floor=false;foe=null}
 const end=origin.clone().addScaledVector(dir,range)
 for(const e of aim.leaves(origin,dir,range))rubble.leaf(e,origin.clone().addScaledVector(dir,e.distance))
 if(!surface&&floor)rubble.floor(end.clone())
 const muzzle=new V(0,0,arm.muzzle).applyEuler(gun.rotation).add(gun.position),same=Math.tan(cam.fov*PI/360)/Math.tan(eye.fov*PI/360)
 muzzle.x*=same;muzzle.y*=same;muzzle.applyQuaternion(cam.quaternion).add(origin)
 const finale=foe&&quest.lethal(foe,arm.power),{power,name}=arm
 if(foe&&!finale)quest.wound(foe,end,dir,power)
 if(!finale)marks.fly(muzzle,end,arm.trail)
 if(arm.scope)for(const s of [-1,1])marks.puff(muzzle,right.clone().multiplyScalar(s*2.6).addScaledVector(dir,1.1),.08,1,.75,.3,0xd5d8da)
 if(arm.quiet||shotsFired%2)marks.puff(muzzle,dir.clone().multiplyScalar(1.6).addScaledVector(right,.2),.05,arm.quiet?.9:.7,arm.quiet?.8:.55,arm.quiet?.27:.2,arm.fire?new T.Color(arm.fire).lerp(new T.Color(0xd9dcde),.45).getHex():0xd9dcde)
 if(!arm.quiet)marks.sparks(muzzle,dir,arm.scope?7:3)
 if(arm.scope)ejected=false;else eject()
 if(!ammo&&!endless)load()
 if(finale)roll({a:muzzle,b:end,who:foe.who,joint:foe.joint,part:foe.part,gun:name,strike:()=>quest.wound(foe,end,dir,power)})
}
const feet=new V(),reticle=$('reticle')
function combat(dt){
 if(swap>0){
  const before=swap;swap=Math.max(0,swap-dt)
  if(before>=SWAP/2&&swap<SWAP/2){if(swapTo!==null){mags[held]=ammo;wield(swapTo);ammo=mags[held];shown=false;delay=0;ejected=true;swapTo=null;draw()}store.hands(!shown)}
 }else if(held!==settings.gun)change1(settings.gun)
 delay-=dt;toss2=Math.max(0,toss2-dt)
 set('bombs','textContent',String(throwing.state.left));set('bombsTouch','textContent',String(throwing.state.left))
 // Each step of the work is heard as it happens.
 const heard=(list,from,to)=>{for(const [at,kind] of list)if(at>from&&at<=to)gunSound()?.part(kind,arm.id==='storm')}
 if(reload>0){
  const from=1-reload/span();reload-=dt;if(halt)reload=Math.max(reload,span()*.6);const to=1-reload/span()
  heard(beats.reload,from,to);if(from<.2&&to>=.2&&halt)ammo=0;if(from<.64&&to>=.64)ammo=arm.size
  if(reload<=0){reload=0;ammo=arm.size;halt=false}
 }
 if(cock>0){const from=1-cock/.78;cock=Math.max(0,cock-dt);heard(beats.draw,from,1-cock/.78)}
 if(twirl>0){const from=twirl;twirl+=dt/1.2;heard(beats[arm.id]||[],from,twirl);if(twirl>=1)twirl=0}
 if(slash>0){const from=slash;slash+=dt/.38;if(from<.34&&slash>=.34)cut();if(slash>=1)slash=0}
 if(!ejected&&delay<arm.gap-.42){ejected=true;eject()}
 if(arm.scope&&delay>0&&delay<=arm.gap-.3&&delay+dt>arm.gap-.3)gunSound()?.bolt()
 // A quick tap still fires once, even when the rifle first has to come up.
 trigger-=dt
 if(arm.auto&&fire||arm.scope&&fire&&delay<=0||trigger>0){const n=shotsFired;shoot();if(shotsFired>n)trigger=0}
 if(delay<-.05)delay=-.05
 // The muzzle settles once the trigger is released.
 jolt*=exp(-dt*9);tremor*=exp(-dt*2.6);blast*=exp(-dt*34);spread*=exp(-dt*(fire?.8:5))
 const settle=exp(-dt*(fire?1.6:6.5));climb*=settle;drift2*=settle
 const endless=settings.ammo==='unlimited'
 $('status').textContent='FREE ROAM  •  '+shotsFired+' SHOTS'
 $('meter').style.width=(stamina*100).toFixed(0)+'%';$('meter').style.background=tired?'#ff8a4a':''
 $('rounds').textContent=arm.blade?'\u00a0':halt&&reload?'00':endless?'∞':String(ammo).padStart(2,'0');$('clip').hidden=endless||!!arm.blade
 $('info').textContent=halt?'MAGAZINE OUT  •  R':reload>0?'RELOADING…':arm.blade?'':!endless&&ammo<arm.size*.25?'LOW AMMO':''
 reticle.style.setProperty('--gap',(1+spread*.9+pace01()*.5+run).toFixed(2));reticle.style.opacity=shown||scoped()>.4?0:Math.max(0,1-run*.8);reticle.classList.toggle('aimed',zoom>.55)
}
function radar(){
 const p=worldCamera,c=map
 c.clearRect(0,0,260,260);c.save();c.translate(130,130)
 c.fillStyle='#09212cc9';c.fillRect(-130,-130,260,260)
 c.rotate(yaw)
 let s=tour?1.32:3.5
 c.globalAlpha=.64
 const [left,top,w,h]=atlasBounds
 c.drawImage(plot(),(left-p.x)*s,(top-p.z)*s,w*s,h*s)
 c.globalAlpha=1
 if(tour&&walk?.route){
  c.save();c.scale(s,s);c.translate(-p.x,-p.z);trace(c,walk.route,1.75);c.restore()
 }
 if(!tour||tour&&indoors(p.x,p.z)){
  // Rooms and doorways of the buildings that can be entered.
  c.fillStyle='#d9cfae';for(const o of interiors)if(hypot(o.entrance[0]-p.x,o.entrance[1]-p.z)<95)for(const [x0,z0,x1,z1] of o.cuts)c.fillRect((x0-p.x)*s,(z0-p.z)*s,(x1-x0)*s,(z1-z0)*s)
 }
 if(quest.active){
  const dot=(x,z,color,r)=>{let a=(x-p.x)*s,b=(z-p.z)*s;const d=hypot(a,b);if(d>116){a*=116/d;b*=116/d}c.fillStyle=color;c.beginPath();c.arc(a,b,r,0,7);c.fill();c.lineWidth=2;c.strokeStyle='#041018';c.stroke()}
  for(const f of quest.foes)if(!f.dead&&(quest.alert||hypot(f.x-p.x,f.z-p.z)<40))dot(f.x,f.z,'#ff3b24',7)
  if(quest.phase!=='freed')dot(...quest.here.hold,quest.phase==='free'?'#43e597':'#ffb03a',10)
 }
 c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(130,111);c.lineTo(143,145);c.lineTo(130,139);c.lineTo(117,145);c.fill()
 const [name,x,y,z]=demo[selected],zone=area(p,yaw)
 $('zone').textContent=tour&&!walk?.route&&name!==court.name&&zone!==court.name&&name!==cme.name&&name!=='POND'&&hypot(x-p.x,z-p.z)<9?name:zone
 if(tour){
  const stamp=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  $('status').textContent=standingPosition?'SEATED':walkTime!==null?(walk.route?walk.stepAt(walkTime).place.toUpperCase():name)+'  •  '+stamp(Math.floor(walkTime))+' / '+stamp(Math.ceil(walk.duration)):'FREE FLIGHT  •  '+Math.round(p.y)+' M'
 }
}
function showcase(dt){
 const cine=settings.cinematic==='on'&&t>=heldUntil&&state!=='guide'
 let x,y,z,a,b,fov
 if(cine){
  sceneTime+=dt
  if(sceneTime>scenes[scenery].length){scenery=(scenery+1)%scenes.length;sceneTime=0}
  if(view!==scenes[scenery].view){view=scenes[scenery].view;$('place').textContent=demo[view][0]}
  ;[x,y,z,a,b,fov]=pose(scenes[scenery],sceneTime);shade=curtain(scenes[scenery],sceneTime)
 }else{
  [,x,y,z,a,b,fov]=demo[view];shade=Math.max(0,shade-dt*1.6)
  x+=sin(t*.24)*.38;y+=sin(t*.61)*.055
 }
 const portrait=cam.aspect<1&&y<190,panelOpen=state==='settings'
 // The view leans towards the pointer.
 for(let i=0;i<2;i++)drift[i]+=((touch||panelOpen?0:pointer[i])-drift[i])*Math.min(1,dt*2.4)
 worldCamera.set(x,y,z)
 cam.rotation.set(b-(portrait?.185:0)-drift[1]*.022,a+sin(t*.22)*.01-(portrait&&view===0?.196:0)-drift[0]*.045,sin(t*.31)*.0035,'YXZ')
 cam.fov=fov+(portrait?16:0)
}
const onMenu=()=>state==='menu'||(state==='guide'||state==='settings')&&from==='menu'
let pulse=0
function step(dt){
 t+=dt;pulse=dt
 lens+=(lensGoal-lens)*Math.min(1,dt*9)
 const menu=onMenu()
 if(menu)showcase(dt)
 else if(state==='run'&&film.on){
  shade=Math.max(0,shade-dt*3);const slow=pulse=film.update(dt),eyes=right.set(1,0,0).applyQuaternion(cam.quaternion);quest.update(slow,0,false);rubble.update(slow,worldCamera,air.look.night);marks.update(slow,worldCamera,eyes,air.look.night)
  if(!film.on){fire=false;trigger=0;shade=.75;move(.001);return true}
  return true
 }
 else if(state==='run'){
  zoom+=((ads&&!tour&&!arm.blade&&!reload?1:0)-zoom)*Math.min(dt*14,1)
  recoil*=exp(-dt*21)
  move(dt)
  if(!tour)combat(dt)
  else seatHint()
  if(quest.active){quest.update(dt,pace01(),down.KeyE||untying);questHud(dt);if(state!=='run')return true}
  throwing.update(dt,cam,[vx,vz]);rubble.update(dt,worldCamera,air.look.night);marks.update(dt,worldCamera,right.set(1,0,0).applyQuaternion(cam.quaternion),air.look.night)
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
  cam.fov=clamp(fov+(settings.fov&&!(tour&&walkTime!==null)?settings.fov:0)+(tour?0:7*run*pace01()),40,110)-zoom*26
  shade=Math.max(0,shade-dt*1.7)
  if((notice-=dt)<=0)$('notice').textContent=''
 }else if(state!=='settings')return false
 if(!menu&&!tour&&scoped()>0)cam.fov=2*T.MathUtils.radToDeg(Math.atan(Math.tan(cam.fov*PI/360)/scoping()))
 if(lens>1.001&&(menu||state==='run'))cam.fov=2*T.MathUtils.radToDeg(Math.atan(Math.tan(cam.fov*PI/360)/lens))
 cam.near=clamp(worldCamera.y*.018,.19,2.5)
 cam.updateProjectionMatrix()
 return true
}
// Count frames, and step Auto down when this machine cannot keep up.
let paces=[],soundAt=0,settle=0,counted=0
function pace(ms){
 if(document.hidden||ms>400){paces=[];return}
 paces.push(ms);counted+=ms
 if(paces.length<80)return
 const middle=paces.sort((a,b)=>a-b)[40];paces=[]
 $('fps').textContent=Math.round(1000/middle)+' FPS'
 if(settle++<1||settings.quality!=='auto'||middle<31||!['menu','run'].includes(state))return
 const i=levels.indexOf(device)
 if(i>0){device=levels[i-1];settle=0;preset();applyGraphics()}
}
const forge=landing($('menu'))
const focus=new V(),veil=$('veil'),lensText=[$('zoomValue'),$('lensValue')]
function readouts(){
 if(touch&&$('aim').getAttribute('aria-pressed')!==String(ads))$('aim').setAttribute('aria-pressed',ads)
 const o=Math.round(shade*50)/50,words=lens.toFixed(1)+'×'
 if(veil.style.opacity!==String(o))veil.style.opacity=o
 for(const e of lensText)if(e.textContent!==words)e.textContent=words
 const dark=air.look.night>.4;if($('torch').hidden===dark)$('torch').hidden=!dark
}
function frame(ms){
 requestAnimationFrame(frame)
 const dt=Math.min(.08,(ms-last)*.001);pace(ms-last);last=ms;forge.frame(ms)
 if(audio&&ms>soundAt){soundAt=ms+200;music??=score(audio);music(onMenu(),muted||document.hidden,{night:air.look.night,rain:settings.weather==='rain'?1:0})}
 if(step(dt))picture(dt)
}
function picture(dt){
 const menu=onMenu()
 world.sky.position.copy(worldCamera);world.cull(worldCamera,t,!quest.active,menu?undefined:walk?.id,menu?null:walkTime)
 const walking=!menu&&tour&&walkTime!==null
 world.traffic.update(pulse,worldCamera,!menu&&state==='run'&&!walking&&worldCamera.y<3.6?worldCamera:null,!walking)
 world.garage.update(worldCamera,dt,cam)
 if(audio&&t>motorAt){motorAt=t+.07;gunSound()?.motors(world.traffic.loud(worldCamera).map(e=>({...e,pan:clamp(((e.c.x-worldCamera.x)*Math.cos(yaw)-(e.c.z-worldCamera.z)*Math.sin(yaw))/Math.max(2,e.d),-1,1)*.8})),muted||menu||film.on)}
 if(air.update(dt,worldCamera)){world.sunlight(shadowAt.x,shadowAt.z);renderer.shadowMap.needsUpdate=true}
 // The windows show the light and weather of the moment.
 const {night,gloom,direction}=air.look,mood=night*3+gloom*2+direction.x+direction.y;if(Math.abs(mood-reflected)>.04){reflected=mood;mirrors.renew()}
 readouts();lawns?.update(worldCamera,cam,world.rooms.within);world.rooms.cull(worldCamera);world.rooms.update(pulse,worldCamera,cam,!menu&&state==='run'&&!walking&&held[0]?.y!==99?feet.set(worldCamera.x,ground(worldCamera.x,worldCamera.z),worldCamera.z):null)
 focus.copy(worldCamera)
 // Aerial menu shots look far ahead, so light the ground they show.
 if(menu&&focus.y>20){cam.getWorldDirection(tmp);focus.addScaledVector(tmp,Math.min(75,focus.y*1.25)/Math.max(.3,hypot(tmp.x,tmp.z)))}
 if(focus.distanceToSquared(shadowAt)>28*28&&(worldCamera.y<35||menu)){
  shadowAt.copy(focus);world.sunlight(shadowAt.x,shadowAt.z);renderer.shadowMap.needsUpdate=true
 }
 scene.fog.density=.0069-.00285*clamp((worldCamera.y-10)/54,0,1)-.00265*clamp((worldCamera.y-82)/90,0,1)
 scene.fog.density*=air.look.haze/(1+(quality.range-1)*.35)
 torchLevel+=((torch&&!menu?air.look.night:0)-torchLevel)*Math.min(1,dt*12)
 // Each shot throws a little warm light on what is close.
 if(!warming)mirrors.update(worldCamera,dt)
 if(shades&&quality.shadows){
  for(const g of [world.people.casts,world.garage.casts,world.traffic.casts,...(quest.casts||[]),world.rooms.casts])if(g&&g.parent!==shades.cast)shades.cast.add(g)
  shades.frame(worldCamera)
 }
 pipeline.world(scene,cam,air.look,torchLevel+(menu||tour?0:blast*(.012+.3*air.look.night)))
 showLabels(tour&&!menu&&demo[selected][0]==='CAMPUS OVERVIEW',cam)
 if((!tour||menu)&&!(film.on&&!menu)){
  const dark=air.look.night,scope=menu?0:scoped();armSky.intensity=.85*(1-.7*dark);glint.intensity=2.7*(1-.8*dark)
  arms.environmentIntensity=1.9*(1-.78*dark);arms.environmentRotation.y=-yaw*.6
  store.lit.intensity=menu?0:blast*arm.flash*.9
  const work=reload>0&&!menu?1-reload/span():-1,lift=work<0?0:ease(0,.13,work)*(1-ease(.88,1,work)),drawn=cock>0&&!menu?1-cock/.78:-1,tilt=drawn<0?0:sin(PI*Math.min(1,drawn*1.08)),away=menu?0:Math.max(swap>0?sin(PI*swap/SWAP):0,throwing.state.charge>=0?.3*Math.min(1,throwing.state.charge*7):0,toss2>0?.3*toss2/.32:0),cycle=arm.scope&&!menu?clamp((arm.gap-delay-.3)/.68,0,1):0
  store.pose(menu?0:recoil,cycle,ammo??arm.size,settings.ammo==='unlimited'&&!halt||menu,{reload:work,draw:drawn,twirl:menu?-1:twirl||-1,show:shown&&!menu?1:0,t})
  const compact=Math.min(cam.aspect/1.55,1),bolt=cycle>0&&cycle<1?sin(cycle*PI):0
  // At a run the rifle is carried low across the body and swings with the arms.
  const carry=menu?0:run,swing=menu?0:pace01()*(1-zoom*.8)*(1+1.9*carry)
  const [hx,hy,hz]=arm.hip,k=arm.kick**.6
  if(shown&&!menu){
   // Turned side-on in front of the eyes, slowly moving in the light.
   const small=arm.small;gun.position.set(small?-.04:.02,(small?.05:.025)-away*.6,small?-.42:-.86);gun.rotation.set(.12+.05*sin(t*.7),PI/2-.38+.3*sin(t*.45),0)
  }else{
   gun.position.set((hx+(menu?.05:0)+sin(bob)*.0085*swing-.04*carry-lift*.07-tilt*.03)*compact*(1-zoom),hy+(-arm.sight-hy)*zoom+(menu?-.03:0)+.004*sin(t*2)*(1-.8*zoom)-.0065*cos(2*bob)*swing+lift*.085-tilt*.02-.045*carry-dip*.3-away*.42-bolt*.02,hz+(arm.aim-hz)*zoom+(.036-.012*zoom)*recoil*k+.03*carry)
   // At rest the barrel is parallel to the line of sight, so a shot leaves along it.
   gun.rotation.set(recoil*(.016-.008*zoom)*k+lift*.2+tilt*.1-.2*carry-away*.75,.62*carry+.026*swing*sin(bob)+bolt*.05+lift*.1,-.035*(1-zoom)-lift*.5-tilt*.34+recoil*.01*sin(shotsFired*2.4)+.17*carry+away*.3-bolt*.12)
   if(arm.blade){
    // The swing goes across the view and leans the blade into it.
    const q=slash>0?sin(PI*slash):0,w=slash>0?Math.cos(PI*slash):0
    gun.position.x+=slashSide*(.1*w*(slash>0?1:0)-.05*q)-.07*q;gun.position.y+=.1*q;gun.position.z-=.13*q
    gun.rotation.set(-1.05*q-away*.75-.25*carry,.1+.3*carry,.16+slashSide*(.85*w*Math.min(1,slash*8)*(slash>0?1:0))*Math.min(1,(1-slash)*6)-.3*carry+away*.5)
   }
  }
  if(menu||shown)heft.fill(0);else weigh(dt,k)
  gun.position.x+=heft[0];gun.position.y+=heft[1];gun.position.z+=heft[2];gun.rotation.x+=heft[3];gun.rotation.y+=heft[4];gun.rotation.z+=heft[5]
  // The elbows stay by the body, wherever the gun goes.
  store.limbs(home.set(hx*compact*(1-.75*zoom),hy+(-arm.sight-hy)*zoom*.55,hz+(arm.aim-hz)*zoom*.8),menu?0:fire&&!reload?1:Math.min(1,recoil*2))
  flash.visible=warming||!menu&&!shown&&blast>.22
  const glass=scope>.5;if($('scope').hidden===glass)$('scope').hidden=!glass;if(glass)$('scope').style.transform='translate('+(drift2*900).toFixed(1)+'px,'+(climb*700+recoil*16).toFixed(1)+'px)'
  if(warming||!menu||cam.aspect>=1&&view===0&&state!=='settings'){
    if(!glass){
     renderer.clearDepth();renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.needsUpdate=!lite;renderer.render(arms,eye);renderer.toneMapping=T.NoToneMapping
    }
  }
 }
}
// The menu is on screen from the first moment (see index.html) and the game is
// built behind it in short steps, so that the page stays alive meanwhile.
const channel=new MessageChannel(),resting=[]
channel.port1.onmessage=()=>resting.shift()()
// Drawing the page has its own cost, so it gets a turn a few times a second.
let rested=0
async function breathe(){
 if(performance.now()-rested<300)return
 await new Promise(done=>{resting.push(done);channel.port2.postMessage(0)});ahead();rested=performance.now()
}
// Hands work to the graphics card as soon as it is awake.
let awake=false,surfaces
function ahead(){
 if(!awake)return
 if(!renderer)openCard()
 if(!lite&&surfaces&&has('ground')&&has('walls')){early(surfaces);surfaces=null}
}
async function stageLoad(part,text){
 document.body.style.setProperty('--load',part);if(text)$('loadText').textContent=text
 await breathe()
}
async function build(job,from,to,steps){
 for(let n=1,r;;n++){
  if((r=job.next()).done)return r.value
  await stageLoad(from+(to-from)*Math.min(1,n/steps))
 }
}
// The graphics card starts on the surfaces of the campus, the shadows and the
// picture effects while the buildings are still being put together. The lights
// must be of the same kinds as in the campus, or other shaders would be made.
function early(special){
 const s=new T.Scene(),sun=new T.DirectionalLight(),spots=new T.PointLight(0xffffff,0),one=new T.Matrix4().makeScale(.01,.01,.01).setPosition(0,0,-3),white=new T.Color(1,1,1),look={warm:new V(1,1,1),color:new V(1,1,1),direction:new V(0,0,-1),rays:1,night:0}
 s.fog=new T.FogExp2(0xd3e0ef,.0083);sun.castShadow=true;sun.position.set(0,5,0);s.add(new T.HemisphereLight(),sun,sun.target,spots)
 const plain=new T.BoxGeometry(),meshes=[[plain,new T.MeshLambertMaterial()],...special].map(([g,m])=>{
  const o=new T.InstancedMesh(g,m,1);o.setMatrixAt(0,one);o.setColorAt(0,white);o.frustumCulled=false
  o.castShadow=!!m.userData.canopy||!m.alphaTest&&!m.userData.range;o.receiveShadow=true;s.add(o);return o
 })
 const eye=new T.PerspectiveCamera(66,1,.1,50)
 renderer.patient=true;renderer.waiting=0;renderer.shadowMap.needsUpdate=true
 pipeline.quality(quality);pipeline.world(s,eye,look)
 for(const {material:m} of meshes)if(m.map)renderer.initTexture(m.map)
 renderer.patient=false;renderer.shadowMap.needsUpdate=true
 for(const o of meshes)o.dispose();sun.dispose()
}
// Every shader is handed to the driver at once and drawn when it is ready.
// Drawing them one by one would wait for each in turn, several seconds in all.
// `patient` and `waiting` are added to the renderer by build.mjs.
async function warm(){
 const end=performance.now()+9000;pipeline.compile(scene,cam)
 warming=renderer.patient=true;throwing.warm(true)
 do{
  renderer.waiting=0;renderer.shadowMap.needsUpdate=true;picture(0)
  if(forge.warm()&&!renderer.waiting)break
  await new Promise(done=>setTimeout(done,12))
 }while(performance.now()<end)
 warming=renderer.patient=false;flash.visible=false;throwing.warm(false);renderer.shadowMap.needsUpdate=true
}
// What the first picture can do without: lettering that is not in view and the
// other guns. Done in the moments a frame leaves over.
function* leftovers(){
 while(leftover.length){
  const n=leftover.findIndex(draw=>draw.seen),t=leftover.splice(Math.max(0,n),1)[0]()
  if(t){renderer.initTexture(t);yield}
 }
 plot();yield
 yield* store.rest()
 if(lite)return
 // Their surfaces are made ready too, so that the first change does not halt.
 const tone=renderer.toneMapping;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.patient=true;renderer.compile(arms,eye);renderer.patient=false;renderer.toneMapping=tone
}
function tidy(){
 const job=leftovers(),wait=window.requestIdleCallback?.bind(window)||(f=>setTimeout(()=>{const end=performance.now()+7;f({timeRemaining:()=>end-performance.now()})},30))
 const go=idle=>{const end=performance.now()+4;do{if(job.next().done)return}while(idle.timeRemaining()>5||performance.now()<end);wait(go,{timeout:25})};wait(go,{timeout:25})
}
// The people come in a file of their own, behind the menu. Until they are here
// the campus has simpler figures.
let moved=()=>{}
async function company(){
 if(!await awaken('life.bin',{small:lite,plain:lite}))return
 life.ready=false;while(!renderer)await new Promise(f=>setTimeout(f,120))
 for(const k of life.kinds.values())for(const t of [k.map,k.bump])if(t){renderer.initTexture(t);await new Promise(f=>setTimeout(f,12))}
 life.ready=true;moved()
}
company()
// The vehicles come the same way.
async function wheels(){
 if(!await fetchRides('rides.bin',{small:lite}))return
 rides.ready=false;while(!renderer||!world)await new Promise(f=>setTimeout(f,120))
 if(rides.atlas)renderer.initTexture(rides.atlas);rides.ready=true;renderer.shadowMap.needsUpdate=true
}
// And so do the furniture and machines of the rooms.
async function fittings(){
 if(!await fetchProps('rooms.bin',{small:lite}))return
 props.ready=false;while(!renderer||!world)await new Promise(f=>setTimeout(f,150))
 renderer.initTexture(props.atlas);props.ready=true
}
// Then the photographs of the ground and the leaves, and the grass itself.
let lawns=null
async function greenery(){
 while(!renderer||!world||!awake)await new Promise(f=>setTimeout(f,150))
 if(await fetchGreens('ground.bin',{small:lite,renderer})){renderer.shadowMap.needsUpdate=true;lawns=meadow(renderer,scene,world,{lite})}
}
wheels().then(fittings).then(greenery)
async function init(){
 const card=prepare();if(!card){grade(probe());awake=true}
 card?.then(driver=>{grade(driver??probe());awake=true})
 await stageLoad(.06,'LOADING FONTS')
 await Promise.all(['UI','Bangla','Display','Text'].map(f=>document.fonts.load('24px '+f)))
 await stageLoad(.1,'PREPARING THE GEAR')
 store=await build(armory(settings.gun),.1,.3,16);({rack:gun,flash,list:guns}=store);arms.add(gun)
 arm=guns[settings.gun];mags=guns.map(g=>g.size)
 await stageLoad(.3,'BUILDING THE CAMPUS')
 world=await build(campus(scene,lite,special=>{surfaces=special}),.3,.8,16)
 await stageLoad(.8,'SETTING THE LIGHT')
 if(!lite){forge.make();await breathe()}
 air=atmosphere(scene,world,world.clock);world.garage.shadows(renderer,world.sun);if(!lite)shades=sunshade(renderer,world.sun);mirrors=mirror(renderer,scene,world);mirrors.quality(quality);await breathe()
 world.ballistics=ballistics(world.tiles);marks=impacts(scene,ground,gunSound)
 rubble=destruction(world,scene,ground,marks,noise,()=>{renderer.shadowMap.needsUpdate=true},quake)
 await breathe()
 world.rooms.hear({marks,sounds:noise,ground});world.people.seats?.(world.rooms.kept)
 world.traffic=traffic({scene,world,lite,height:ground});world.traffic.hear((kind,p)=>noise(kind,p,1));world.people.roads(()=>world.traffic.list)
 throwing=bombs({scene,arms,ray:world.ballistics,ground,rubble,marks,pond,foes:()=>quest?.active?quest.foes:[]})
 film=cinema({scene,cam,ray:()=>world.ballistics,panel:$('film'),sound:gunSound})
 document.addEventListener('pointerdown',()=>film.skip(),true)
 quest=rescue({scene,world,ground,free,marks,noise,lite,pierce:(s,d)=>rubble.strike(s,d),whiz:(p,gap)=>{if(t>whizAt){whizAt=t+.07;noise('whiz',p,.9-.35*gap)}},camera:worldCamera,shot:p=>noise('rifle',p,1.7)})
 world.traffic.company(()=>quest.active?[...quest.foes.filter(f=>!f.dead),...quest.held]:[])
 // Work for the graphics card comes last: it may still be waking up before.
 await card;await painted;ahead();surfaces=null
 arms.environment=store.studio(renderer);await breathe()
 if(fresh)preset()
 panel=options(changed,describe);applyGraphics()
 air.choose(settings.time,settings.weather,true);world.sunlight(shadowAt.x,shadowAt.z)
 // Small pictures of the guns for the selection bar.
 $('rack').innerHTML=[...$('rack').children].map(e=>e.src).map((src,i)=>'<button aria-label="'+guns[i].name+'"><b>'+(i+1)+'</b><img alt="" src="'+src+'"><small>'+guns[i].kind+'</small></button>').join('')
 for(const [i,b] of [...$('rack').children].entries()){b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{change1(i);b.blur()}}
 wield(settings.gun);quick();change(0);ui('menu')
 if(!lite){
  await stageLoad(.9,'PREPARING GRAPHICS')
  await warm()
 }
 forge.ready();document.body.style.setProperty('--load',1)
 const destination=({
  '#east-construction':'#east-lobby','#electrical-machines':'#east-block','#electrical-measurements':'#east-block',
  '#lab-annex':'#heat-engine-lab','#gce-mte':'#lab-gardens','#new-block':'#me-east-front','#west-tower':'#east-tower','#urp-ce-lab':'#urp'})[location.hash]||location.hash
 const take=/^#film\/(\d{2})\/(\d{2})$/.exec(destination)
 const route=take&&routes.find(r=>r.id==='video-'+take[1])
 const step=route?.steps[Number(take?.[2])-1]
 const initial=demo.findIndex(([name])=>'#'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')===destination)
 if(destination==='#admin-civil')start(true,null,true,routes.find(r=>r.id==='admin-civil'))
 else if(step)start(true,null,true,route,step.begin)
 else if(initial>=0){view=initial;change(0);start(true,demo[initial],true)}
 else if(destination==='#roads'||destination.startsWith('#roads/')){openMap();$('roadsTab').click()}
 else if(location.hash==='#distances'){openMap();$('compareTab').click()}
 $('load').hidden=true;document.body.classList.add('ready');requestAnimationFrame(frame);tidy()
 // A button pressed while the campus was still being built.
 window.wanted?.classList.remove('wanted');if(window.wanted){window.wanted.click();window.wanted=null;owed=state==='run'&&walkTime===null}
}
init().catch(e=>{$('load').textContent='Load error: '+e.message;console.error(e)})
