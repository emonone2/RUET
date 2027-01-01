import {hallX,hallPoint} from './hall-district.js'
import {archOffset,archX,archZ,archPoint,copyShops,westAnnex} from './arch-site.js'
import {towerApron,centralField,fieldEast,inCentralField,officeTrees,garageTrees,soilTrees,lawnTrees,laneBuildings,civilLane,cmeTrees,eastBlock,labTrees,bankTrees,heatLab,me,meOutline,academicTower,studio,waterTower,ziaHall,civilLink,gateTurn,busBays,atlasBounds,labSheds,eee,cme,court,benches,cafe,adminBay,adminWest,roads,pond,landmarks,buildings,views} from './layout.js'
import {nearAdda} from './charu-adda.js'
import {fenceRuns} from './tin-fence.js'
import {sites,measure} from './survey.js'
import {guide} from './route-guide.js'
import {walks} from './walks.js'
const [left,top,width,height]=atlasBounds
const $=id=>document.getElementById(id)
export function area(p,yaw=0){
 if(p.x>-74&&p.x< -57&&p.z<-33&&p.z>-62)return 'ENGINEERING OFFICE'
 if(p.x>=5&&p.x<=38&&p.z< -306&&p.z> -324)return 'FITTING SHOP'
 if(inCentralField(p.x,p.z))return 'SPORTS FIELD'
 if(nearAdda(p.x,p.z))return 'CHARU ADDA'
 if(p.x>=16&&p.x<46&&p.z<=-249&&p.z>=-257)return 'INSTITUTE ROAD'
 if(p.x>=20&&p.x<59&&p.z< -270&&p.z> -301)return 'INSTITUTE BUILDING'
 if(p.x>=eastBlock.west-4&&p.x<=eastBlock.east&&p.z>=eastBlock.north&&p.z<=eastBlock.south+5)return 'EAST BLOCK'
 if(p.z<=-212&&p.z>=-252&&Math.abs(p.x-54-(p.z+253)*4/42)<3.1)return 'LAB ROAD'
 if(p.x>=3.5&&p.x<=heatLab.x+heatLab.w/2&&Math.abs(p.z-heatLab.z)<=6.6)return 'HEAT ENGINE LAB'
 if(p.x>16&&p.x<44&&p.z<=-202&&p.z>=-212)return 'LAB GARDENS'
 if(p.x>=me.west&&p.x<=me.east&&p.z<=-74&&p.z>=(p.x<=me.shoulder?me.north:me.rear))return 'ME & METROLOGY'
 if(p.x>=-33.5&&p.x<=-4.1&&p.z>=-74-adminBay.length&&p.z<=-62)return 'ADMINISTRATION · IPE'
 if(Math.abs(p.x-copyShops.x)<8&&p.z<-240&&p.z>-251)return 'PHOTOCOPY SHOPS'
 if(Math.abs(p.x-ziaHall.x)<=ziaHall.w/2&&p.z<=-250&&p.z>=ziaHall.z-ziaHall.d/2)return 'ZIA HALL'
 if(p.x>=-adminWest.far&&p.x<=-33.5&&p.z>=-74-adminBay.length&&p.z<=-62)return 'ADMINISTRATION · IPE'
 if(p.x>=-138&&p.x<=-84&&p.z<=-51&&p.z>=-106)return 'GATE TOWER'
 if(p.x<=-68&&p.x>=-105&&p.z<=-3&&p.z>=-29)return 'BUS GARAGE'
 if(Math.abs(p.x-civilLane)<5.4){
  if(p.z<=-129&&p.z>=-165)return 'CE LAB'
  if(p.z< -165&&p.z>=-185)return 'POND WALK'
  if(p.z< -185&&p.z>=-217)return 'URP'
  if(p.z< -217&&p.z>=-238)return 'BECM'
  if(p.z< -238&&p.z>=-251)return 'PUMP CORNER'
 }
 if(p.x>=-85&&p.x<=-66&&p.z<=-123&&p.z>=-165)return 'CIVIL EAST'
 if(p.x<-8&&p.x>-43&&Math.abs(p.z+35)<4.6)return 'WEST APPROACH'
 if(p.x>=55&&p.x<97&&Math.abs(p.z-eee.z)<14)return p.x>eee.gate&&Math.abs(p.z-eee.z)<9?'EEE COURTYARD':'EEE'
 if(p.x>=56&&p.x<=93&&p.z< -86&&p.z>=-124)return 'CSE & ETE'
 // From the shared road, the pond lies to the left and CME to the right.
 if(Math.abs(p.z-cme.z)<9&&p.x>=-3.5&&p.x<cme.front){
  if(p.x>3.5||Math.sin(yaw)<-.23)return cme.name
  if(Math.sin(yaw)>.23)return 'POND'
  return 'POND WALK'
 }
 if(p.x< -3.5&&p.x>pond.x-pond.rx-1&&Math.abs(p.z-pond.z)<pond.rz-2)return 'POND'
 if(p.x>8.6&&p.x<18&&Math.abs(p.z-court.z)<4.44)return court.name
 if(p.z>-5&&Math.abs(p.x)<23)return 'MAIN GATE'
 if(p.z>-45&&Math.abs(p.x)<10)return 'CENTRAL AVENUE'
 if(p.z<=-249&&p.z>=-516&&Math.abs(p.x-hallX(9+5*Math.max(0,Math.min(1,(p.z+299)/16))))<4.5)return 'HALL ROAD'
 if(p.x>=archX(-70)&&p.x<=archX(-39)&&p.z>=archZ(-91)&&p.z<=archZ(-61))return 'ARCHITECTURE'
 if(p.x>=archX(-62)&&p.x<archX(-47)&&p.z>=archZ(-107)&&p.z<archZ(-91))return 'ARCHITECTURE COURT'
 if(p.x>=-26&&p.x<=7&&p.z<=-249&&p.z>=-269)return 'CENTRAL LIBRARY'
 let best='CAMPUS',min=Infinity
 for(const [name,x,z] of landmarks){
  const dist=(p.x-x)**2+(p.z-z)**2
  if(dist<min){min=dist;best=name}
 }
 return best
}
function draw(c){
 c.fillStyle='#164136';c.fillRect(...atlasBounds)
 for(const [x,z,size,kind] of [...labTrees,...bankTrees,...cmeTrees,...soilTrees,...lawnTrees,...officeTrees,...garageTrees]){
  c.fillStyle=kind==='marked'?'#477c4c':'#356c47'
  c.beginPath();c.arc(x,z,3.33*size,0,2*Math.PI);c.fill()
 }
 c.lineCap='round'
 for(const [x,z,u,v,w] of roads){
  c.strokeStyle=w<4?'#b89776':'#a8b7ac';c.lineWidth=w
  c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
 }
 c.strokeStyle='#c3ced2';c.lineWidth=1.1
 for(const run of fenceRuns){c.beginPath();run.forEach(p=>c.lineTo(...p));c.stroke()}
 // Mark the bare patch and the four benches by the main gate.
 c.fillStyle='#b89776';c.beginPath();c.ellipse(court.x,court.z,4.6,4.1,0,0,2*Math.PI);c.fill()
 c.fillStyle='#fff2d9'
 for(const {x,z,dx,length,width} of benches){
  const w=dx?width:length,d=dx?length:width
  c.fillRect(x-w/2,z-d/2,w,d)
 }
 c.fillStyle='#2d8caa';c.beginPath();c.ellipse(pond.x,pond.z,pond.rx,pond.rz,0,0,7);c.fill()
 c.fillStyle='#f4efe0';c.fillRect(cme.lettersX,cme.z-2.9,1.9,5.8)
 c.fillStyle='#63954c';c.beginPath()
 c.moveTo(centralField.west,centralField.south);c.lineTo(fieldEast(centralField.south),centralField.south);c.lineTo(centralField.east,-353)
 c.lineTo(centralField.east,centralField.north);c.lineTo(centralField.west,centralField.north);c.fill()
 c.fillStyle='#e5caa0'
 c.fillRect(copyShops.x-copyShops.width-.3,copyShops.front,copyShops.width*2+.6,copyShops.depth)
 for(const [,x,z,w,d] of laneBuildings)c.fillRect(x-w/2,z-d/2,w,d)
 c.fillRect(westAnnex.x-westAnnex.w/2,westAnnex.z-westAnnex.d/2,westAnnex.w,westAnnex.d)
 for(const [x,z,w,d] of labSheds)c.fillRect(x-w/2,z-d/2,w,d)
 for(const [,x,z,w,d,,type] of buildings){
  if(type==='institute'){
   c.fillRect(x-w/2,z-d/2,w,10)
   for(const s of [-1,1])c.fillRect(x+s*(w/2-4)-4,z-d/2,8,d)
   continue
  }
  if(type==='metrology'){
   c.beginPath()
   for(const [u,v] of meOutline)c.lineTo(u,v)
   c.closePath();c.fill()
   continue
  }
  if(type==='busGarage'){
   c.fillStyle='#7998a5';c.fillRect(x-w/2,z-d/2,w,d)
   c.fillStyle='#fff0cd'
   for(const u of busBays)c.fillRect(u-1.35,z-4.65,2.7,9.6)
   c.fillStyle='#e5caa0'
   continue
  }
  if(type==='eee'){
   c.fillRect(x+w/2-eee.back,z-d/2,eee.back,d)
   for(const s of [-1,1])c.fillRect(x-w/2,z+s*d/2,w,-s*eee.wing)
   c.fillStyle='#52814a';c.fillRect(70,z-1.68,14,3.36)
   c.fillStyle='#e5caa0'
   continue
  }
  if(type==='cse')c.fillRect(x-w/2-2,z-d/2,2,d-7)
  if(type==='architecture5'){
   c.fillRect(x-w/2,z-d/2,archX(studio.face)-x+w/2,d)
   c.fillRect(archX(-61.63),z-d/2-5.2,3.88,5.2)
   const [bx,bz]=studio.bus
   c.save();c.translate(...archPoint(bx,bz));c.rotate(-studio.busYaw);c.scale(studio.busScale,studio.busScale)
   c.fillStyle='#60b2a6';c.fillRect(-4.8,-1.35,9.6,2.7);c.restore()
   c.fillStyle='#e5caa0'
   continue
  }
  if(type==='civil'){
   c.fillRect(x-w/2,z-d/2,w,8.4)
   const {west,east,north,south}=civilLink
   c.save();c.translate(...archOffset)
   c.fillRect(west,z-d/2+8-archOffset[1],east-west,d-8)
   c.fillRect(west,north,east-west,south-north)
   // The ground-level lane continues beneath the upper gallery.
   c.fillStyle='#a8b7ac';c.fillRect(west,-94,east-west,2)
   c.restore()
   c.fillStyle='#e5caa0'
   continue
  }
  if(type==='civilCourt'){
   c.fillRect(x-w/2,z-d/2,8.4,d)
   for(const s of [-1,1])c.fillRect(x-w/2+8,z+s*(d/2-2)-2,w-8,4)
   continue
  }
  if(type==='eastBlock'){
   c.fillRect(x-w/2+15,z-d/2,w-15,d)
   for(const s of [-1,1])c.fillRect(x-w/2,z+s*(d/2-5.2)-5.2,w,10.4)
   continue
  }
  if(type==='westTower'){
   // Two wings around the court.
   c.fillRect(x-w/2,z-d/2,w-15,d)
   for(const s of [-1,1])c.fillRect(x-w/2,z+s*(d/2-5.2)-5.2,w,10.4)
   continue
  }
  c.fillRect(x-w/2,z-d/2,w,d)
  if(type==='cme'){
   c.fillStyle='#a8b7ac';c.fillRect(x-w/2,z-2.25,w,4.5)
   c.fillStyle='#e5caa0'
  }
  if(type==='admin'){
   const {firstPost,length,postWidth}=adminBay
   const {near,far,infill}=adminWest
   c.fillRect(-far,z-d/2-length,far-near,d+length)
   c.fillRect(x-w/2,z-d/2,w/2-firstPost+postWidth/2,-length)
   c.fillRect(-16,-62,12,22)
   c.fillRect(-35,-62,10,22)
   // The roadway continues under the administration building.
   c.save()
   c.fillStyle='#a8b7ac';c.fillRect(x-3,z-d/2,6,d)
   c.fillRect(-infill,-84,infill-15,4)
   c.fillRect(-23.7,-80,6,18.5)
   c.beginPath();for(const p of [...towerApron.outer,...towerApron.inner.toReversed()])c.lineTo(...p)
   c.fill()
   c.restore()
  }
 }
 c.fillRect(59,-64,24,26);c.fillRect(cafe.front,cafe.axis-11.84,16.72,23.5);c.fillRect(-22,-290,29,18)
 c.fillRect(-20,-33,12,26);c.fillRect(25,-13,22,8);c.beginPath();c.arc(waterTower.x,waterTower.z,4.69,0,2*Math.PI);c.fill();c.fillRect(-13,-2,26,4)
}
export function radarBackground(){
 const m=document.createElement('canvas');m.width=4*width;m.height=4*height
 const c=m.getContext('2d');c.scale(4,4);c.translate(-left,-top);draw(c)
 return m
}
export function directory(visit,follow){
 const c=$('atlas').getContext('2d')
 c.scale(4,4);c.translate(-left,-top);draw(c)
 // Preview a guided route with the same camera samples used by the game.
 const base=radarBackground()
 let focus=-1,comparing=false
 const from=$('siteA'),to=$('siteB'),panel=$('measurePanel')
 const bn=n=>n.toLocaleString('bn-BD',{maximumFractionDigits:1})
 for(const site of [...sites].sort((a,b)=>a.name.localeCompare(b.name))){
  for(const select of [from,to])select.add(new Option(site.name,site.name))
 }
 from.value='CME';to.value='POND'
 function compare(){
  const a=sites.find(s=>s.name===from.value),b=sites.find(s=>s.name===to.value)
  const {direction,bearing,distance}=measure(a,b)
  c.drawImage(base,...atlasBounds)
  c.beginPath();c.moveTo(a.x,a.z);c.lineTo(b.x,b.z)
  c.strokeStyle='#06162b';c.lineWidth=5;c.stroke()
  c.strokeStyle='#ffd69f';c.lineWidth=2.6;c.stroke()
  c.save()
  c.font='12px UI';c.textAlign='center';c.textBaseline='middle'
  $('facts').replaceChildren()
  for(const [site,letter,color] of [[a,'A','#8aead9'],[b,'B','#ffb174']]){
   if(a===b&&letter==='A')continue
   const {x,z,name,floors,detail,gate,ref}=site
   c.fillStyle=color;c.strokeStyle='#091c2a';c.lineWidth=1.7
   c.beginPath();c.arc(x,z,Math.min(9,(distance||24)/2.23),0,Math.PI*2);c.fill();c.stroke()
   c.fillStyle='#091c2a';c.fillText(letter,x,z)
   const card=document.createElement('div'),head=document.createElement('strong')
   head.textContent=letter+'  ·  '+name
   head.style.color=color
   const spec=document.createElement('div'),body=document.createElement('div')
   spec.textContent=(floors?bn(floors)+' তলা  ·  ':'')+'প্রবেশ — '+gate
   body.textContent=detail
   body.className='fine'
   const clip=document.createElement('small')
   clip.textContent=ref?'PART '+ref:'ম্যাপ ও আগের রেফারেন্স'
   card.append(head,spec,body,clip)
   $('facts').append(card)
  }
  c.restore()
  $('range').textContent=bn(distance)+' মি'
  $('bearing').textContent=direction+(bearing===null?'':'  ·  '+bn(bearing)+'°')
  $('seeSite').hidden=b.view<0
  $('seeSite').onclick=()=>visit(b.view)
 }
 from.onchange=to.onchange=compare
 $('reverse').onclick=()=>{
  const old=from.value;from.value=to.value;to.value=old;compare()
 }
 const showRoad=guide(c,base,follow)
 const zoom=$('zoomRoad')
 function magnify(expanded){
  $('atlasPanel').classList.toggle('magnified',expanded)
  zoom.setAttribute('aria-expanded',expanded)
  zoom.setAttribute('aria-label',expanded?'ছোট ম্যাপে ফিরুন':'পথের ম্যাপ বড় করুন')
  zoom.textContent=expanded?'×':'⛶'
 }
 zoom.onclick=()=>magnify(zoom.getAttribute('aria-expanded')==='false')
 $('atlas').onclick=()=>{if(!zoom.hidden)zoom.click()}
 function switchMode(mode){
  magnify(false);zoom.hidden=mode!=='roads'
  comparing=mode!=='views'
  $('atlasPanel').classList.toggle('measuring',comparing)
  for(const tab of ['views','roads','compare'])$(tab+'Tab').setAttribute('aria-pressed',tab===mode)
  $('stops').hidden=comparing;panel.hidden=mode!=='compare';$('roadsPanel').hidden=mode!=='roads'
  if(mode==='roads')showRoad()
  else if(mode==='compare'){panel.scrollTop=0;compare()}
  else highlight(focus)
 }
 for(const mode of ['views','roads','compare'])$(mode+'Tab').onclick=()=>switchMode(mode)
 function highlight(i){
  if(comparing)return
  const tour=walks[views[i]?.[0]]
  c.drawImage(base,...atlasBounds)
  if(!tour)return
  c.beginPath()
  for(let t=0;t<=tour.duration;t+=.25){
   const [x,,z]=tour.sample(t)
   if(!t)c.moveTo(x,z)
   else c.lineTo(x,z)
  }
  c.strokeStyle='#122c3a';c.lineWidth=7;c.stroke()
  c.strokeStyle='#ffb174';c.lineWidth=3.8;c.stroke()
  const [x,,z]=tour.sample(tour.duration)
  c.beginPath();c.arc(x,z,4,0,7);c.fillStyle='#ffbe87';c.fill()
 }
 const pins=[]
 for(const [i,[name,x,,z]] of views.entries()){
  const match=landmarks.find(a=>a[0]===name)
  const offsets={0:[-3,4],1:[-50,17],2:[38,-9],4:[-15,-24],5:[0,-80],6:[academicTower.x,academicTower.z],16:[61,-239],18:hallPoint(-44,-373),21:[60,-79],23:[39,-83],22:[89,-75],24:[0,-56],25:[1,-147],26:[15,-31],27:[-24,-261],28:hallPoint(9,-275),29:hallPoint(0,-389),30:[0,-173],31:[-36,-11],
   32:hallPoint(10,-252),33:hallPoint(7,-302),34:[0,-122],35:[48,-56],36:hallPoint(-9,-341),37:hallPoint(-45,-324),
   38:hallPoint(28,-281),39:hallPoint(32,-315),50:[-91,16],51:[16,-5],54:hallPoint(-17,-440),58:hallPoint(9,-323.5),79:hallPoint(-23,-361),81:hallPoint(-16,-290),55:[67,-300],56:[48,-262],57:[30,-207],59:archPoint(-39,-99),
   14:[69,-140],60:[58,-115],61:[91,-146],46:[82,-174],47:[92,-205],62:[67,-202],63:[50,-219],66:gateTurn,67:[-39,-132],68:[-76,-245],69:archPoint(-77,-94),70:archPoint(-34,-62),71:[20,-68],72:[-21,-86],77:[-62,-122]}
  const [u,v]=offsets[i]||(match?match.slice(1,3):[x,z])
  const btn=document.createElement('button'),pin=document.createElement('button')
  const num=String(i+1).padStart(2,'0')
  btn.innerHTML='<b>'+num+'</b>'+name
  if(name===court.name)btn.innerHTML+='<span lang="bn">লো সিজি চত্বর</span>'
  if(walks[name]){
   btn.className='guided'
   const sec=Math.ceil(walks[name].duration)
   btn.innerHTML+='<span>▶ '+Math.floor(sec/60) + ':' + String(sec%60).padStart(2,'0')+'</span>'
  }
  pin.textContent=num;pin.title=pin.ariaLabel=name
  pin.style.left=(u-left)*100/width+'%';pin.style.top=(v-top)*100/height+'%'
  btn.onclick=pin.onclick=()=>visit(i)
  for(const [a,b] of [[btn,pin],[pin,btn]]){
   a.onmouseenter=a.onfocus=()=>{b.classList.add('lit');highlight(i)}
   a.onmouseleave=a.onblur=()=>{b.classList.remove('lit');highlight(focus)}
  }
  $('stops').append(btn);$('plot').append(pin);pins.push([btn,pin])
 }
 return index=>{
  focus=index;switchMode('views')
  pins.forEach(([btn,pin],i)=>{
   for(let el of [btn,pin])el.classList.toggle('selected',index===i)
  })
 }
}

// Project real landmark positions onto the overhead view. The callouts recede
// as soon as the player leaves the survey position or looks away.
export function overviewLabels(){
 const layer=$('overview'),marks=[]
 for(const [side,names] of [
  [-1,['SHAHID ABDUL HAMID HALL','CHARU ADDA','WATER TOWER','POND','CIVIL ENGINEERING','ADMINISTRATION · IPE','MAIN GATE']],
  [1,['SPORTS FIELD','PHYSICAL EDUCATION','CENTRAL LIBRARY','ELECTRONICS LAB','CME','CSE & ETE','AUDITORIUM','SHAHEED MINAR']]
 ]){
  for(const name of names){
   const [,x,z]=landmarks.find(l=>l[0]===name)
   const label=document.createElement('div')
   label.className=side<0?'west':'east'
   const text=document.createElement('b')
   text.textContent=name.replace('SHAHID ABDUL HAMID HALL','HAMID HALL').split(' ·')[0]
   label.append(text);layer.append(label);marks.push([x,z,side,label])
  }
 }
 let last=''
 return (active,camera)=>{
  const {position:p,rotation:r}=camera
  const show=active&&p.y>210&&Math.abs(p.x-7)<3&&Math.abs(p.z+197)<3&&Math.abs(r.y)<.04&&r.x< -1.42
  layer.hidden=!show
  if(!show)return
  const key=[innerWidth,innerHeight,...p.toArray(),r.x,r.y,camera.fov].join('/')
  if(key===last)return
  last=key
  const v=p.clone()
  for(const [x,z,side,label] of marks){
   v.set(x,1,z).project(camera)
   const start=innerWidth*(1+v.x)*.5
   const target=innerWidth*.5+side*innerHeight*.247
   label.style.top=(1-v.y)*50+'%'
   label.style.left=Math.min(start,target)+'px'
   label.style.width=Math.abs(target-start)+'px'
  }
 }
}
