// Run the real simulation with a fixed time step, without waiting for a GPU
// presentation on every tick. No test hooks are included in the shipping HTML.
import assert from 'node:assert/strict'
import {buildings,roads,landmarks,atlasBounds,cmeTrees,labTrees,bankTrees,soilTrees,lawnTrees,officeTrees,garageTrees,pond,centralField,fieldEast,fittingShop,sportsCentre,adminDrive,towerFence,eastFence,westFence} from './layout.js'
import {adda} from './charu-adda.js'
import {routes} from './routes.js'
import {footage} from './film-routes.js'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
// The west academic road must continue through the removed residence.
const hasLane=(x,z,u,v)=>roads.some(([a,b,c,d,w])=>a===x&&b===z&&c===u&&d===v&&w>=7)
assert.ok(hasLane(-43,-253,-43,-283)&&!hasLane(14,-253,14,-283))
assert.ok(!buildings.some(([,x,z,w,d])=>Math.abs(x+43)<w/2&&Math.abs(z+282)<d/2))
const siteX=name=>landmarks.find(([n])=>n===name)[1]
assert.equal(siteX('CENTRAL LIBRARY'),-7)
assert.ok(-43<siteX("CHARU ADDA")&&siteX("CHARU ADDA")<siteX('CENTRAL LIBRARY'))
for(const name of ['WELDING SHOP','SHER-E-BANGLA HALL','SHAHIDUL ISLAM HALL','TINSHED HALL','TINSHED ANNEX','SHAHID ABDUL HAMID HALL','ZIA HALL'])
 assert.ok(siteX(name)<-48,name+' should be west of Hall Road')
const [left,top,width,height]=atlasBounds
for(const [name,x,z,w,d] of buildings)
 assert.ok(x-w/2>left&&x+w/2<left+width&&z-d/2>top&&z+d/2<top+height,name+' off map')
assert.deepEqual(routes.find(r=>r.id==='halls').path.slice(0,3),[[0,-253],[-43,-253],[-43,-273]])
const ziaRoute=routes.find(r=>r.id==='zia')
assert.deepEqual(ziaRoute.path.slice(0,3),[[0,-253],[-43,-253],[-75,-253]])
assert.deepEqual(ziaRoute.path.at(-1),[-94,-270.5])
assert.deepEqual(buildings.filter(b=>b[0]==='ZIA HALL').map(b=>[b[1],b[2],b[5]]),[[-94,-281,5]])
assert.deepEqual(buildings.find(b=>b[0]==='ARCHITECTURE').slice(5),[3,'architecture5'])
assert.deepEqual(routes.find(r=>r.id==='architecture').path.at(-1),[-104,-132])
assert.deepEqual(buildings.find(b=>b[0]==='URP').slice(5),[2,'urp'])
assert.deepEqual(landmarks.find(b=>b[0]==='WATER TOWER').slice(1),[-20,-241])

const tower=buildings.find(([name])=>name==='GATE TOWER')
const garage=buildings.find(([name])=>name==='BUS GARAGE')
assert.equal(tower[5],10)
assert.deepEqual(tower.slice(1,5),[-120.25,-79,32.5,49])
assert.ok(tower[1]<-43&&garage[1]<-43&&tower[1]+tower[3]/2<garage[1]-garage[3]/2)
assert.ok(!roads.some(([x,z,u])=>x===-49.6&&u===-49.6),'former garage lane')
assert.ok(!roads.some(([x,z,u,v])=>x===-43&&u===-43&&Math.max(z,v)>-60),'closed avenue')
assert.ok(roads.some(([x,z,u,v,w])=>x===-46.4&&z===-120.2&&u===-80.6&&v===z&&w<=3),'Civil footpath')
assert.ok(roads.some(([x,z,u,v,w])=>x===-20&&z===-36.2&&u===-43&&v===-33.6&&w>=6))

assert.equal(buildings.filter(b=>b[0]==='ME & METROLOGY').length,1)
assert.ok(!buildings.some(b=>b[0]==='NEW BLOCK'))
assert.deepEqual(buildings.find(b=>b[0]==='ACADEMIC TOWER').slice(1),[-21,-109,23,19,9,'tower'])
assert.deepEqual(buildings.filter(b=>b[6]==='heat'),[['HEAT ENGINE LAB',21.25,-182.4,26,7.6,2,'heat']])
assert.ok(!landmarks.some(([name])=>name==='LAB ANNEX'||name==='GCE & MTE'))
assert.ok(labTrees.filter(([x,z])=>x>17&&x<43&&Math.abs(z+207)<3.8).length>=5)
assert.ok(labTrees.filter(([x,z])=>Math.abs(x-43)<8.5&&Math.abs(z+183.8)<8).length>=6)
for(const [x,z] of [...bankTrees,...soilTrees])assert.ok(((x-pond.x)/pond.rx)**2+((z-pond.z)/pond.rz)**2>1)
assert.deepEqual(buildings.filter(b=>b[1]>64&&b[2]<-165&&b[2]>-223),
 [['EAST BLOCK',80.75,-194.25,31.5,49.5,10,'eastBlock']])
assert.ok(!landmarks.some(([name])=>['EAST CONSTRUCTION','ELECTRICAL MACHINES','ELECTRICAL MEASUREMENTS'].includes(name)))
assert.ok(cmeTrees.filter(([,z])=>z< -155).length>=10&&cmeTrees.filter(([,z])=>z> -150).length>=10)
const read=f=>readFileSync(f,'utf8')
const bundle=await build({loader:{'.mp3':'base64'},stdin:{contents:read('game.js')+`
 window.inspectGame=()=>({film,heft,weigh,look:(a,b)=>{yaw=a;pitch=b},fireOnce:()=>{swap=delay=reload=run=0;swapTo=null;shown=halt=false;ammo=9;trigger=1;shoot();trigger=0},twirl,slash,halt,cock,picture,arm,held,shown,store,cam,step,world,scene,worldCamera,ammo,settings,run,stamina,vx,vz,shotsFired,climb,jolt,marks,rubble,throwing,ground,quest,presets,air,scenery,view,lens,menuPoses:()=>scenes.map(s=>[demo[s.view]?.[0],...pose(s,s.length/2)]),state,reload,alt,fire,tour,free,walk,walkTime,pitch,yaw,life,rides,props})
`,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
// Source frame indices are local to each part. The camera follows the actual
// presentation timestamps, including the variable frame rate segments.
const filmPTS={}
for(const line of read('analysis/film-frames.csv').trimEnd().split('\n').slice(1)){
 const [v,p,f,t]=line.split(',',4)
 const pts=filmPTS[v+p]??=[]
 assert.equal(pts.length,+f)
 assert.ok(pts.length?+t>pts.at(-1):+t===0)
 pts.push(+t)
}
const films=routes.filter(r=>r.duration)
assert.equal(films.length,13)
const civilFilm=films[4].steps
assert.ok(civilFilm.slice(3,11).flatMap(s=>s.points).every(([x])=>x===-48.8))
assert.ok(civilFilm[11].points.at(-1)[0]<-48.8&&films[5].steps[0].points.at(-1)[0]>-48.8)
assert.equal(new Set(films.flatMap(r=>r.steps.map(s=>s.part))).size,59)
assert.equal(Object.keys(filmPTS).length,59)
assert.equal(Object.values(filmPTS).flat().length,30660)
for(const [i,r] of films.entries()){
 let elapsed=0
 for(const [j,s] of r.steps.entries()){
  const pts=filmPTS[s.part],keys=footage[i][j+2][3]
  assert.equal(s.frames,pts.length)
  assert.equal(s.begin,elapsed)
  assert.ok(s.until>elapsed+pts.at(-1))
  assert.deepEqual(s.turns.map(k=>k[0]),keys.map(k=>pts[k[0]]))
  assert.ok(s.turns.every(([t],n)=>!n||t>s.turns[n-1][0]))
  elapsed=s.until
 }
 assert.equal(r.duration,elapsed)
}
const times={}
for(const line of read('analysis/walk-frames.csv').trimEnd().split('\n').slice(1)){
 const [clip,f,time]=line.split(',')
 const list=times[clip]??=[]
 if(list.length!==Number(f))throw Error('Missing frame '+line)
 list.push(Number(time))
}
for(const line of read('analysis/east-frames.csv').trimEnd().split('\n').slice(1)){
 const [source,,,time]=line.split(',')
 const list=times[source==='video2.mp4'?72:71]??=[]
 list.push(Number(time))
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-rasterization']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:true})
 const errors=[];page.on('pageerror',e=>{console.error(e);errors.push(e)})
 // People and vehicles come as files next to the page. The touch screen of
 // this browser must not send it on to the page for phones.
 await page.route('http://campus.test/**',route=>{const f=new URL(route.request().url()).pathname.slice(1);return f.endsWith('.bin')?route.fulfill({contentType:'application/octet-stream',body:readFileSync('docs/'+f)}):route.fulfill({contentType:'text/html',body:f?'':read('index.html').replace("startsWith('http')","startsWith('no')").replace('/*CSS*/',()=>read('style.css')).replace('/*JS*/',()=>bundle.outputFiles[0].text)})})
 await page.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;Math.random=(()=>{let x=107;return ()=>((x=x*16807%2147483647)/2147483647)})()})
 await page.goto('http://campus.test/')
 await page.waitForFunction(()=>typeof window.draw==='function'&&window.inspectGame().life.ready&&window.inspectGame().rides.ready&&window.inspectGame().props.ready&&window.inspectGame().world.traffic,null,{polling:100,timeout:90000})
 console.log(await page.evaluate(({times,filmPTS,trees,lawnTrees,officeTrees,field,shop,sports,tong,drive,fences})=>{
  const check=(pass,message)=>{if(!pass)throw Error(message)}
  const get=window.inspectGame, el=id=>document.getElementById(id), click=id=>el(id).click()
  const wait=n=>{for(let i=0;i<n;i++)get().step(.04)}
  function key(code,on=true){document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))}
  function ceaseFire(){window.dispatchEvent(new MouseEvent('mouseup',{button:0}))}
  click('guide');check(get().state==='guide','controls');click('resume')
  // The menu flies through its shots. Picking a view by hand holds it.
  {
  const {settings,air,presets,step,world,worldCamera}=get(),shot=get().scenery
  step(.1);for(let i=0;i<130;i++)step(.1)
  check(get().scenery===shot+1&&get().view!==0,'menu camera tour')
  click('prev');click('next');const held=get().view;for(let i=0;i<150;i++)step(.1)
  check(get().view===held,'menu view held after a click')
  for(const [name,...pose] of get().menuPoses())check(pose.every(Number.isFinite)&&pose[1]>1,'menu shot '+name)
  // Settings: presets, single values, time of day and closing with Escape.
  const pick=(name,value)=>document.querySelector('[data-name='+name+'] [data-value='+value+']').click()
  click('menuSettings');check(get().state==='settings'&&!el('settings').hidden,'settings open')
  for(const q of Object.keys(presets)){
   pick('quality',q)
   check(settings.quality===q&&world.range===presets[q].range&&world.sun.shadow.mapSize.x<=presets[q].shadow,'quality '+q)
   check(document.querySelector('#quick [data-value='+q+']').getAttribute('aria-pressed')==='true','quick quality '+q)
  }
  pick('shadows','off');check(world.sun.shadow.intensity===0,'shadows off');pick('quality','low');check(world.sun.shadow.intensity===1,'preset restores shadows')
  const daySun=world.sun.intensity
  for(const time of ['morning','evening','night']){
   pick('time',time);for(let i=0;i<40;i++)air.update(.1,worldCamera)
   check(world.sun.position.y>world.sun.target.position.y,'sun above the ground at '+time)
  }
  check(world.sun.intensity<daySun/2&&air.look.night===1&&world.lamps.length>10,'night light')
  pick('time','cycle');for(let i=0;i<2000;i++){air.update(.1,worldCamera);if(!Number.isFinite(world.sun.intensity)){check(false,'day cycle');break}}
  pick('weather','rain');pick('weather','mist');click('resetOptions')
  for(let i=0;i<40;i++)air.update(.1,worldCamera)
  check(settings.time==='evening'&&Math.abs(world.sun.intensity-2.7)<1e-6&&world.sunFrom.distanceTo({x:-98,y:38,z:52})<1e-6,'reset returns to evening')
  pick('time','day');for(let i=0;i<40;i++)air.update(.1,worldCamera)
  check(Math.abs(world.sun.intensity-2.57)<1e-6&&world.sunFrom.distanceTo({x:59,y:91,z:64})<1e-6,'day light')
  pick('quality','low');key('Escape');check(get().state==='menu','settings close')
  click('zoomIn');for(let i=0;i<60;i++)step(1/60)
  check(Math.abs(get().lens-1.25)<.02,'menu zoom');click('zoomValue');for(let i=0;i<90;i++)step(1/60)
  check(get().lens<1.01,'menu zoom reset')
  }
  click('openMap')
  check(get().state==='map'&&el('stops').children.length===82,'campus directory')
  const pins=[...el('plot').querySelectorAll('button:not(#zoomRoad)')].map(btn=>btn.getBoundingClientRect())
  check(pins.length===el('stops').children.length,'one pin per stop')
  for(const [i,pin] of pins.entries()){
   check(pin.width>5,'empty map pin')
   for(const other of pins.slice(0,i)){
    check(Math.hypot(pin.x-other.x,pin.y-other.y)>=pin.width-.1,'overlapping pins '+i+' and '+pins.indexOf(other))
   }
  }
  click('roadsTab')
  const choice=el('routeChoice')
  check(choice.options.length===30&&!el('roadsPanel').hidden,'walking guide')
  click('zoomRoad')
  check(el('atlasPanel').classList.contains('magnified'),'expand route map')
  click('atlas')
  check(!el('atlasPanel').classList.contains('magnified'),'restore route map')
  for(const option of choice.options){
   choice.value=option.value;choice.dispatchEvent(new Event('change'))
   const id=choice.value
   click('followRoad');wait(1)
   const {walk,worldCamera:pos,free}=get()
   check(get().tour&&walk.route.id===id&&get().walkTime>0,'start '+id)
   const {path,steps,distances,total}=walk.route
   check(steps.length===el('routeSteps').childElementCount&&total>0,'route steps '+id)
   check(distances.every((d,i)=>!i||d>distances[i-1]),'positive lengths '+id)
   for(let i=0;i<=Math.ceil(total*8);i++){
    const [x,y,z,yaw,pitch]=walk.sample(Math.min(i/8/total,1)*walk.duration)
    const point={x,y,z}
    check([x,y,z,yaw,pitch].every(Number.isFinite)&&free(point,.38,true)&&free(point,.38),'obstacle on '+id+' at '+x+','+z)
   }
   if(walk.route.duration){
    const buttons=el('routeSteps').querySelectorAll('button')
    check(buttons.length===steps.length,'part links '+id)
    for(const step of steps){
     for(const pts of filmPTS[step.part]){
      const t=step.begin+pts
      const [x,y,z,yaw,pitch]=walk.sample(t)
      check(walk.stepAt(t)===step&&[x,y,z,yaw,pitch].every(Number.isFinite)&&free({x,y,z},.38,true),'film frame '+step.part+' at '+pts)
     }
    }
   }
   key('ArrowLeft');wait(1);key('ArrowLeft',false)
   check(get().walkTime===null,'stop '+id)
   key('KeyR');wait(1);key('KeyR',false)
   check(get().walkTime>0,'replay '+id)
   // Check the actual final step without simulating every intervening tick.
   get().step(walk.duration)
   const [x,z]=path.at(-1)
   check(get().walkTime===null&&Math.hypot(x-pos.x,z-pos.z)<.001,'arrival '+id)
   key('KeyM');click('roadsTab')
   if(walk.route.duration)for(const [j,step] of steps.entries()){
    el('routeSteps').querySelectorAll('button')[j].click()
    check(get().walkTime===step.begin&&get().walk.stepAt(get().walkTime).part===step.part,'part jump '+step.part)
    wait(2);key('KeyR');key('KeyR',false)
    check(get().walkTime===step.begin,'part replay '+step.part)
    key('KeyM');click('roadsTab')
   }
  }
  click('compareTab')
  check(!el('measurePanel').hidden&&el('siteA').options.length===50&&el('bearing').textContent.startsWith('পশ্চিম'),'CME to pond')
  click('reverse')
  check(el('bearing').textContent.startsWith('পূর্ব')&&el('siteB').value==='CME','reverse comparison')
  el('siteA').value='CME';el('siteA').dispatchEvent(new Event('change'))
  check(el('bearing').textContent==='একই জায়গা','same location')
  el('siteA').value='ARCHITECTURE';el('siteB').value='CIVIL ENGINEERING'
  el('siteB').dispatchEvent(new Event('change'))
  check(el('bearing').textContent.startsWith('উত্তর')&&el('range').textContent==='৩৩ মি','north on map')
  click('seeSite');wait(1)
  check(get().state==='run'&&get().tour&&el('zone').textContent==='CIVIL ENGINEERING','visit compared building')
  key('KeyM')
  check(el('measurePanel').hidden&&!el('stops').hidden,'map resets after comparison')
  const visited=new Set()
  for(const btn of el('stops').children){
   btn.click();wait(1)
   const {worldCamera:p,free,state,tour}=get()
   check(state==='run'&&tour&&free(p,.36,true),'obstructed camera at '+btn.textContent)
   visited.add(p.toArray().join('/'))
   key('KeyM')
  }
  check(visited.size===el('stops').children.length,'distinct camera views')
  // The two opposite sides of the same road have distinct entrances.
  el('stops').children[52].click();wait(1)
  check(el('zone').textContent==='CME','CME road view')
  const pond=get().scene.getObjectByName('Campus pond')
  check(pond?.isReflector && pond.scale.x===12.5 && pond.position.z===-155,'pond surface')
  check(pond.material.uniforms.slopeMap.value?.isDataTexture,'water surface slope field')
  const time=pond.material.uniforms.time
  get().world.cull(get().worldCamera,8)
  check(time.value===8,'water animation clock')
  const cme=get().worldCamera
  cme.set(-5.4,1.88,-155);wait(1)
  check(el('zone').textContent==='POND','crossing from CME to the pond')
  key('KeyM')
  el('stops').children[9].click();wait(1)
  check(el('zone').textContent==='POND'&&cme.x>pond.position.x+pond.scale.x,'pond landing')
  key('KeyM')
  // The four seats border an open court on the east side of the entrance.
  el('stops').children[51].click();wait(1)
  check(el('zone').textContent==='LOW CG CHOTTOR','named gate seating stop')
  check(el('seat').hidden,'seat prompt outside reach')
  key('KeyW');wait(8);key('KeyW',false)
  check(!el('seat').hidden,'seat prompt after approaching on foot')
  const viewer=get().worldCamera
  for(const [x,z] of [[11.4,-10],[15.6,-10],[13.5,-12.1],[13.5,-7.9]]){
   viewer.set(x+.5*(13.5-x),1.65,z+.5*(-10-z));wait(1)
   const before=viewer.clone()
   click('seat');wait(2)
   check(Math.hypot(viewer.x-x,viewer.z-z)<.01&&viewer.y<1.32&&get().free(viewer,.37,true),'sit on '+[x,z])
   key('ArrowLeft');wait(1);key('ArrowLeft',false)
   check(el('status').textContent==='SEATED','look around while seated')
   key('KeyE');key('KeyE',false);wait(1)
   check(viewer.distanceTo(before)<.001,'stand safely '+[x,z])
  }
  key('KeyE');key('KeyE',false);wait(1)
  key('KeyS');wait(1);key('KeyS',false)
  check(viewer.y>=1.65&&el('status').textContent!=='SEATED','moving stands up')
  key('KeyM')
  // A walk interrupted for a seat can still be replayed.
  el('stops').children[31].click()
  key('ArrowLeft');wait(1);key('ArrowLeft',false)
  viewer.set(13.5,1.65,-9);wait(1);click('seat');wait(1)
  check(el('status').textContent==='SEATED','sit during manual tour')
  key('KeyR');wait(1);key('KeyR',false)
  check(get().walkTime>0&&el('seat').hidden&&Math.abs(viewer.x-6)<2,'return to Gate Walk')
  key('KeyM')
  // Approach the cafeteria from the lawn, follow the two exterior runs
  // around the middle guardrail, and return by the same route.
  el('stops').children[20].click()
  key('KeyC');wait(2);key('KeyC',false)
  const cafe=get().worldCamera
  function walkBy(code,distance){
   key(code)
   for(let i=0;i<Math.round(distance*10);i++){
    get().step(.1/6)
    check(get().free(cafe,.36,true),'blocked at cafeteria '+cafe.toArray())
   }
   key(code,false)
  }
  walkBy('KeyW',14.6);walkBy('KeyD',9.6);walkBy('KeyW',2.9)
  check(Math.abs(cafe.y-2.42)<.02,'cafeteria forecourt '+cafe.toArray())
  walkBy('KeyA',4.9)
  check(Math.abs(cafe.y-4.1)<.02,'cafeteria mid landing '+cafe.toArray())
  walkBy('KeyW',1.5);walkBy('KeyD',4.8)
  check(Math.abs(cafe.y-5.78)<.02,'cafeteria bank landing '+cafe.toArray())
  walkBy('KeyA',4.8);walkBy('KeyS',1.5);walkBy('KeyD',4.9);walkBy('KeyS',4.1)
  check(Math.abs(cafe.y-1.65)<.02,'cafeteria stair descent '+cafe.toArray())
  key('KeyM')
  // At every source timestamp the reconstructed camera has to clear the
  // same tree trunks, benches, gates and parked vehicles as free flight.
  for(const [stop,clip,frames] of [[29,1,1495],[30,3,2837],[31,5,2026],[32,2.2,1915],[33,2.1,1938],[34,4,3375],[35,6,1722]]){
   el('stops').children[stop].click()
   const {world,worldCamera,scene}=get()
   const pts=times[clip]
   check(pts.length===frames,'frame count '+clip)
   const id=Number(String(clip).replace('.','')),there=n=>world.actors.has(n),auto=()=>world.actors.get('Passing auto'),mini=()=>world.actors.get('Library minibus')
   world.cull(worldCamera,0,true,id,3)
   check(there('Library minibus')===(id===3),'minibus follows the library clip')
   world.cull(worldCamera,0,true,id,id===1?36:id===22?35:id===21?26:id===4?2:8)
   check(there('Passing auto')===(id!==6),'timed auto on walk '+stop)
   if([1,21,22].includes(id))check(auto().x< -40&&auto().x> -52,'hall traffic '+id)
   if(id===4){
    world.cull(worldCamera,0,true,id,56.4)
    check(there('Passing auto'),'second passing auto')
    world.cull(worldCamera,0,true,id,110)
    check(there('Library minibus')&&mini().z< -180,'CME approach minibus')
    const crowd=scene.getObjectByName('Campus life')
    for(const m of crowd.children)check(m.count<=m.instanceMatrix.count,'traffic pool capacity')
   }
   world.cull(worldCamera,0,false,id,8)
   check(!there('Library minibus')&&!there('Passing auto'),'no tour traffic during combat')
   for(let f=0;f<frames;f++){
    const {worldCamera:p,free,step,walkTime}=get()
    check(walkTime!==null && Math.abs(walkTime-(pts[f]-pts[0]))<.00001,'unexpected walk end at '+stop+' '+f)
    check(Number.isFinite(p.y)&&free(p,.37,true),'blocked walk '+stop+' at frame '+f+' '+p.toArray())
    if(id===4&&f===2911)check(el('zone').textContent==='CME','CME turn at frame 2911')
    if(id===4&&f===3053)check(el('zone').textContent==='POND','across the water at frame 3053')
    step(f===frames-1?.036:pts[f+1]-pts[f])
   }
   wait(1)
   check(get().walkTime===null,'finish walk '+stop)
   key('KeyR');wait(2)
   check(get().walkTime>0,'replay walk '+stop)
   key('ArrowRight');wait(1);key('ArrowRight',false)
   check(get().walkTime===null,'manual turn on walk '+stop)
   key('KeyM')
  }
  for(const [stop,clip,count] of [[60,71,3308],[63,72,1608]]){
   el('stops').children[stop].click()
   const {walk,free,world,scene,worldCamera:p}=get()
   check(walk.id===clip&&walk.frames===count&&times[clip].length===count,'east source count')
   for(let i=0;i<count;i++){
    const time=times[clip][i],next=times[clip][i+1]??walk.duration
    check(Math.abs(get().walkTime-time)<.00001,'east walk timestamp '+i)
    check(free(p,.38,true)&&free(p,.38)&&Number.isFinite(walk.fov(time)),'obstructed walk '+clip+' '+i+' at '+p.toArray())
    if(clip===71&&i===2452)check(walk.fov(time)<39&&el('zone').textContent==='EEE','EEE close-up')
    if(clip===72&&i===605)check(Math.cos(walk.sample(time)[3])<-.94,'turn back on the same road')
    get().step(next-time)
   }
   wait(1);check(get().walkTime===null,'end of '+clip)
   world.cull(p,0,true,clip,clip===71?38:49)
   check(world.actors.has('Passing auto'),'auto on '+clip)
   key('KeyR');wait(1);key('KeyR',false)
   check(get().walkTime>0,'restart '+clip)
   key('KeyM')
  }
  for(const s of [-1,1])for(let x=58;x<84.2;x+=.18){
   check(get().free({x,y:1.7,z:-146.5+3.55*s},.38),'EEE gate blocked at '+x)
  }
  check(!get().free({x:63.39,y:1.7,z:-146.5},.38),'EEE island tree')
  const enterWalk=()=>el('stops').children[21].click()
  enterWalk()
  const life=get().scene.getObjectByName('Campus life'),{people}=get().world,where=()=>people.walkers.map(w=>(w.f.x+w.f.z).toFixed(3)).join()
  get().world.cull(get().worldCamera,1,true)
  const before=where()
  get().world.cull(get().worldCamera,2,true)
  check(people.group.visible&&people.walkers.length>40&&before!==where(),'tour animation')
  get().world.cull(get().worldCamera,3,false)
  check(!people.group.visible,'no people during combat')
  for(let i=0;i<313;i++){
   wait(1)
   check(get().free(get().worldCamera,.37,true),'blocked at CSE walk step '+i)
  }
  check(get().walkTime===null&&get().pitch>.55&&get().worldCamera.x>72,'walk ends with tilt up')
  key('KeyM');enterWalk();wait(9)
  key('KeyW');wait(1);key('KeyW',false)
  check(get().walkTime===null,'manual control interrupts walk')
  key('KeyM')
  // At ground level the free camera should follow both flights and landings.
  el('stops').children[2].click();wait(1)
  const {worldCamera:walk,scene,world}=get()
  key('KeyC');wait(6);key('KeyC',false)
  key('KeyW');wait(48)
  check(walk.z>-16&&walk.z< -13&&Math.abs(walk.y-2.23)<.03,'first memorial landing')
  wait(23);key('KeyW',false)
  check(walk.z>-10.55&&walk.y>2.79,'memorial platform')
  key('KeyS');wait(71);key('KeyS',false)
  check(Math.abs(walk.y-1.65)<.02,'memorial descent')
  // Traffic: everybody keeps to the road, clear of each other and of people.
  {
   const {traffic,garage}=world;world.cull(walk,0,true);traffic.update(.05,walk,null,true);const list=traffic.list;check(list.length>16&&garage.parked.length>40,'vehicles '+list.length+' '+garage.parked.length)
   for(const id of ['auto','rickshaw','cycle','commuter','saloon','hatch','bus','coach'])check(list.some(c=>c.id===id)&&list.every(c=>c.driver),'on the road: '+id)
   const gone=list.map(()=>0),corners=c=>[-.46,-.2,0,.2,.46].flatMap(k=>[-.42,.42].map(e=>[c.x+Math.sin(c.yaw)*c.l*k+Math.cos(c.yaw)*c.w*e,c.z+Math.cos(c.yaw)*c.l*k-Math.sin(c.yaw)*c.w*e])),inside=(c,x,z)=>{const dx=x-c.x,dz=z-c.z,s=Math.sin(c.yaw),k=Math.cos(c.yaw);return Math.abs(dx*s+dz*k)<c.l/2-.06&&Math.abs(dx*k-dz*s)<c.w/2-.06}
   const offRoad=[],walls=world.blockers.filter(b=>b.min.y<1.4&&b.max.y>.3);let seenOn=0;
   for(let i=0;i<900;i++){people.update(1000+i*.06,walk,true);traffic.update(.06,walk,null,true);list.forEach((c,n)=>{if(!c.high&&i%5===0)for(const [x,z] of corners(c).filter((q,j)=>j<2||j>7)){seenOn++;if(!traffic.paved(x,z)||walls.some(b=>b.min.x<x&&b.max.x>x&&b.min.z<z&&b.max.z>z))offRoad.push(c.id+' '+c.line+' '+x.toFixed(1)+','+z.toFixed(1)+' side '+c.side.toFixed(2))}gone[n]+=Math.max(0,c.v)*.06;if(i%5===0)for(const o of list)if(o!==c&&Math.hypot(o.x-c.x,o.z-c.z)<12)for(const [x,z] of corners(o))check(!inside(c,x,z),c.id+' drives into '+o.id)})}
   check(gone.reduce((a,d)=>a+d,0)/gone.length>110&&gone.filter(d=>d<15).length<4,'traffic flows '+gone.map(Math.round))
   check(offRoad.length<seenOn*.004,'vehicles leave the road '+offRoad.length+' of '+seenOn+' '+offRoad.filter((v,j)=>j%Math.ceil(offRoad.length/8)===0).join(' | '))
   // It stops for whoever stands in front of it, and goes on afterwards.
   const c=list.find(c=>c.id==='saloon'&&!c.high),spot={x:0,z:0};c.side=c.want=0;c.p.place(c.s+21,0,spot);for(const o of list)if(o!==c&&!o.high&&Math.hypot(o.x-c.x,o.z-c.z)<34)o.s=(o.s+90)%o.p.length
   let close=99;for(let i=0;i<260;i++){for(const [x,z] of [[0,0]]){const me=walk.clone().set(spot.x,1.7,spot.z);traffic.update(.05,me,me,true)}const s=Math.sin(c.yaw),k=Math.cos(c.yaw),dx=spot.x-c.x,dz=spot.z-c.z;if(Math.abs(dx*k-dz*s)<c.w/2+.2)close=Math.min(close,Math.abs(dx*s+dz*k)-c.l/2)}
   check(close>.6,'car keeps off the player '+close);check(!traffic.list.some(o=>!Number.isFinite(o.x+o.z+o.yaw+o.v)),'finite traffic')
  }
  for(const [x,z] of [[70,-82],[58,-143],[5,-16],[0,-154],[-47,-367]]){
   for(let i=0;i<=12;i++){
    world.cull(walk.clone().set(x,1.72,z),i*2.51,true)
    for(const m of life.children)check(m.count<=m.instanceMatrix.count,'campus life buffer capacity')
   }
  }
  const leaves=scene.getObjectByName('Falling leaves')
  world.cull(walk,1)
  const shuttle=world.traffic.list.find(c=>c.id==='coach'&&c.line==='west2'),busX=shuttle.x,leafY=leaves.instanceMatrix.array[13]
  world.cull(walk,2);world.traffic.update(.1,walk,null,true)
  check((shuttle.x<busX||shuttle.x>busX+200)&&shuttle.z>24,'coach in the outer lane')
  check(leaves.visible&&leaves.instanceMatrix.array[13]!==leafY,'leaf animation')
  key('KeyM')
  el('stops').children[1].click();wait(1)
  const p=get().worldCamera,z=p.z,y=p.y
  key('KeyW');key('Space');wait(30);key('KeyW',false);key('Space',false)
  check(p.z<z-10&&p.y>y+10,'flight movement')
  click('pause');click('back');click('play');wait(2)
  check(get().state==='run'&&!get().tour&&get().ammo===30,'play starts')
  check(get().scene.getObjectByName('Campus life'),'people group')
  check(el('seat').hidden,'no seat prompt during combat')
  // Rooms count as building here; the interiors have their own test below.
  const roomed=(x,z)=>get().world.rooms.list.some(o=>o.rooms.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d))
  const doorway=(x,z)=>get().world.rooms.list.some(o=>o.cuts.some(([a,b,c,d])=>x>a-.4&&x<c+.4&&z>b-.4&&z<d+.4))
  const canWalk=(x,z)=>!roomed(x,z)&&get().free({x,y:1.72,z},.37,false)
  for(const [x,z] of [[11.4,-10],[15.6,-10],[13.5,-12.1],[13.5,-7.9],[11.6,-6.65],[11.36,-13.32]])
   check(!canWalk(x,z),'missing Low CG Chottor seat or tree '+[x,z])
  for(let t=0;t<=2.5;t+=.025)for(let s of [-1,1])for(let d of [-1,1])
   check(canWalk(13.5+t*s,-10+t*d),'bench corner blocked '+[s,d,t])
  for(let z=-5;z>=-17;z-=.25)check(canWalk(10,z),'gate footway blocked '+z)
  check(!canWalk(-21,-155)&&canWalk(-4,-155)&&canWalk(-9.8,-151.6),'pond and filled bank')
  for(let z=-1;z>=-34;z-=.25)for(const x of [-16.5,-13,-10,-7.2])if(z<-6||x<-7.2&&x>-10.4)check(canWalk(x,z),'west road from the gate '+[x,z])
  for(let z=8;z>=-14;z-=.25)for(const x of [-10.8,-9.4,-8.2])check(canWalk(x,z),'IN opening blocked '+[x,z])
  for(let z=8;z>=-14;z-=.25)for(const x of [8,9,10])check(canWalk(x,z),'OUT opening blocked '+[x,z])
  for(const x of [-15.5,-13,0,12,14.5,17])check(!canWalk(x,1.8),'main gate wall missing at '+x)
  for(let z=-6;z>=-34;z-=.25)for(const x of [3.4,6,8.4])check(canWalk(x,z),'east road from the gate '+[x,z])
  for(const z of [-8.5,-19,-31])check(!canWalk(-.8,z),'planted median '+z)
  check(!canWalk(41,-111)&&canWalk(56,-111),'annex opposite CSE and open verge')
  check(!canWalk(67,-106)&&!canWalk(80,-133)&&!canWalk(80,-160)&&!canWalk(91,-146.5),'CSE and three EEE wings')
  for(let x=58;x<92;x+=.5)check(canWalk(x,-128),'CSE and EEE lane '+x)
  check(!canWalk(11,-159.2)&&!canWalk(35,-163),'CME letters and building')
  for(let x=-6.35;x<0;x+=.1)check(canWalk(x,-155),'blocked pond access '+x)
  for(let x=26.2;x<42;x+=.1)check(canWalk(x,-159.2),'CME passage '+x)
  for(const line of [[[0,-164.7],[15.9,-164.7],[22,-163.9],[26.2,-159.2]],
                     [[0,-153.8],[16.5,-153.8],[22,-154.5],[26.2,-159.2]]]){
   for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i]
    for(let f=0;f<1;f+=.01)check(canWalk(x+(u-x)*f,z+(v-z)*f),'CME garden paths '+i+' '+f)
   }
  }
  check(canWalk(-109,-166)&&!canWalk(-109,-171)&&!canWalk(-118,-166)&&!canWalk(80,-147),'civil court and academic walls')
  check(!canWalk(-59,-127.5)&&canWalk(-57,-145)&&!canWalk(-59,-163)&&!canWalk(-68,-154)&&!canWalk(-57,-163),'CE lab wings and west block')
  check(!canWalk(-60.7,-144.6),'Civil round planter')
  for(let x=-45;x>=-64;x-=.25)for(const dz of [-1.26,0,1.26])
   if(dz||Math.abs(x+60.7)>1)check(canWalk(x,-144.6+dz),'pond-side CE gate blocked '+[x,dz])
  for(let floor=0;floor<5;floor++)for(const [x,z] of [[-69,-133],[-69,-155],[-110,-171]])if(floor<4||x<-100)
   check(!floor&&roomed(x,z)||!get().free({x,y:1.65+floor*3.52,z},.32,true),'Civil floors '+[floor,x,z])
  for(let x=-93;x>=-123;x-=.25)for(const dz of [-1.45,0,1.45])
   check(canWalk(x,-149+dz),'passage under Civil gallery '+[x,dz])
  check(!canWalk(-116,-143)&&!canWalk(-102.46,-144.58),'studio room and courtyard bus')
  check(!canWalk(-109.69,-145)&&!canWalk(-98.98,-135.15),'return stair and brick tree pit')
  for(let x=-75;x>=-109;x-=.25)check(canWalk(x,-132),'Architecture entrance '+x)
  for(let z=-142;z>=-165;z-=.25)check(canWalk(-113.92,z),'west colonnade '+z)
  check(!get().free({x:-104,y:5,z:-132},.36,true)&&!get().free({x:-104,y:9,z:-132},.36,true)&&get().free({x:-104,y:12,z:-132},.36,true),'three-storey Architecture portico')
  for(let x=-46;x>=-71;x--)for(let z=-90;z>=-120;z--)if(!lawnTrees.some(([u,v])=>Math.hypot(x-u,z-v)<1.2))check(canWalk(x,z),'former Architecture plot '+[x,z])
  for(let x=-54;x>=-74;x--)for(let z=-20;z>=-36;z--)check(canWalk(x,z),'former tower plot '+[x,z])
  for(let x=-80;x>=-115;x-=.5)for(const dz of [-2.4,0,2.4])check(canWalk(x,-79+dz),'tower drive '+[x,dz])
  for(const z of [-60,-98])for(let x=-105;x>=-135;x-=5)check(!canWalk(x,z),'tower wing '+[x,z])
  check(!get().free({x:-113,y:20,z:-60},.3,true)&&get().free({x:-110,y:20,z:-79},.3,true),'open court between the wings')
  for(let x=-47;x>=-88;x-=.25)for(const dz of [-.6,0,.6])check(canWalk(x,-120.2+dz),'Civil footpath '+[x,dz])
  // The central field is open grass from edge to edge.
  for(const [z,a,b] of field)for(let x=a;x<=b;x+=1.5)check(canWalk(x,z),'central field blocked '+[x,z])
  for(const s of [shop,sports])for(const k of [-.4,0,.4])check(!canWalk(s.x+k*s.w,s.z),'building missing '+[s.x+k*s.w,s.z])
  for(const [z,front] of [[-292.9,-40.6],[-285.9,-38]])for(let x=front-.8;x<=-28.4;x+=.2)check(canWalk(x,z),'way into Charu Adda '+[x,z])
  for(const [x,z] of [[-32.7,-296.4],[-33.1,-289.9],[-32.4,-283.3],[-26.15,-295.75],[-26.15,-289.95],[-26.55,-282.75]])check(!canWalk(x,z),'Charu Adda column or shop '+[x,z])
  for(const [x,z] of officeTrees)check(!canWalk(x,z)&&canWalk(x+1.6,z),'office tree '+[x,z])
  check(!canWalk(-113,-60)&&!canWalk(-64,-64)&&!canWalk(-64,-85)&&!canWalk(-36,-68),'moved tower and administration west wing')
  // The west offices are solid from the ground, and the avenue starts north of them.
  for(let z=-62.5;z>=-87.5;z-=.5)for(let x=-29;x>=-66;x--)check(doorway(x,z)||!canWalk(x,z),'gap in the west offices '+[x,z])
  for(let z=-89;z>=-120;z-=.5)for(const x of [-46,-43,-40])check(canWalk(x,z),'avenue north of administration '+[x,z])
  check(!get().free({x:-43,y:6,z:-70},.36,true)&&get().free({x:-43,y:10,z:-70},.36,true),'administration upper floor')
  check(!canWalk(-128,-150),'grove behind Architecture')
  // South of this the strip holds the bus garage and the trees before it.
  for(let z=-34;z>=-88;z--)for(const x of [-79,-82,-85,-88,-91])if(Math.hypot(x+80.7,z+55.3)>1&&Math.hypot(x+79.6,z+68.4)>1)check(canWalk(x,z),'strip where the wall stood '+[x,z])
  // Road past Architecture and the grass beside it, clear from edge to edge.
  for(let z=-88;z>=-252;z-=.5)for(let x=-90.5;x<=-74;x+=1.5)check(canWalk(x,z),'broad west road '+[x,z])
  for(let x=-75;x>=-94;x-=.25)for(const dz of [-1.6,0,1.6])check(canWalk(x,-156+dz),'Architecture drive '+[x,dz])
  for(let z=-156;z<=-132;z+=.25)check(canWalk(-94,z),'lane to the portico '+z)
  for(let x=-93;x>=-97;x-=.25)check(!canWalk(x,-172.8),'gap in the return wall '+x)
  for(let z=-175;z>=-245;z-=.5)check(canWalk(-81.9,z),'wall left beside the grove '+z)
  for(const path of [[[-90,-186.4],[-93.5,-188],[-102.5,-191.7],[-114.3,-195],[-124,-198.8],[-135,-202.8]],
                     [[-135,-202.8],[-127.5,-206],[-114.3,-209.3],[-100.1,-213.2],[-90,-215.2]]])
   for(let i=1;i<path.length;i++)for(let f=0;f<=1;f+=.03){
    const [a,b]=path[i-1],[u,v]=path[i]
    check(canWalk(a+(u-a)*f,b+(v-b)*f),'grove track '+[i,f])
   }
  for(const x of [-115.25,-110.75]){
   check(canWalk(x,-245.4)&&canWalk(x,-247.5)&&!canWalk(x,-243.8)&&!canWalk(x,-241),'photocopy stall '+x)
  }
  check(!canWalk(-125,-246)&&!canWalk(-100,-246),'wall beside the stalls')
  for(let z=-142;z>=-157;z-=.25)
   check(!get().free({x:-118,y:5,z},.36,true),'gap in Civil upper storey '+z)
  for(let x=58;x<=95;x++)check(canWalk(x,-82),'CSE forecourt blocked at '+x)
  check(!canWalk(45,-71.96)&&!canWalk(38,-73),'sheet-metal gate and mural hut')
  check(!canWalk(80.54,-78.29)&&!canWalk(94.9,-75.21),'cycle stand and car bay')
  for(let z=-40;z>=-82;z--)check(canWalk(0,z),'administration passage blocked at '+z)
  for(const x of [11.5,15.85,20,26.63,31])check(canWalk(x,-44.1),'both buses beside administration are gone '+x)
  // The bus bays and the corner room are open, with the offices still above.
  for(const x of [-6.61,-11.13])for(let z=-63.5;z>=-88;z-=.5)check(canWalk(x,z)&&!get().free({x,y:6,z},.32,true),'open ground floor '+[x,z])
  check(!canWalk(-25,-68)&&!canWalk(-17.45,-68)&&!canWalk(-4.35,-68),'offices and piers beside the opening')
  // Paved corner in front of the tower, closed by the sheet fence.
  for(const [x,z] of [[-14,-91.8],[-12.9,-91.6],[-8.6,-92.5],[-5.65,-92],[-5,-95],[-5.2,-100.5],[-4.6,-104.8],[-4.2,-106]])check(canWalk(x,z),'paved corner '+[x,z])
  for(const fence of fences)for(let i=1;i<fence.length;i++)for(let k=0;k<=10;k++){
   const [a,b]=fence[i-1],[u,v]=fence[i]
   check(!canWalk(a+(u-a)*k/10,b+(v-b)*k/10),'gap in the tower fence '+fence[i])
  }
  // The office drive runs from the west road under the building to the lawn before the tower.
  for(let z=-36;z>=-88;z-=.25)for(const x of z>-79?[-23,-20.75,-18.4]:[-21])check(canWalk(x,z),'office drive '+[x,z])
  for(let x=-18;x>=-24;x-=.5)check(!get().free({x,y:6,z:-68},.32,true),'offices over the drive '+x)
  for(let i=1;i<drive.length;i++)for(let k=0;k<=4;k++){
   const [a,b]=drive[i-1],[u,v]=drive[i]
   check(canWalk(a+(u-a)*k/4,b+(v-b)*k/4),'administration drive '+drive[i])
  }
  for(let x=0;x>=-6;x-=.25)for(const dz of [-1.3,0,1.3])check(canWalk(x,-89.75+dz),'drive mouth '+[x,dz])
  for(let x=-16;x<0;x+=.25)check(canWalk(x,-76.2),'foot passage behind buses at '+x)
  for(let z=-87;z>=-250;z--)check(canWalk(0,z),'central road blocked at '+z)
  for(let z=-87;z>=-249;z--)check(canWalk(58+Math.min(0,z+211)*4/42,z),'lab road blocked at '+z)
  // The marked L must be open across both halves, including the bend.
  for(let x=0;x>=-43;x-=.25){
   const z=-36.2+Math.max(0,-20-x)*2.6/23
   for(const dz of [-2.4,0,2.4])check(canWalk(x,z+dz),'gate turn blocked '+[x,z+dz])
  }
  for(let floor=0;floor<10;floor++)check(!get().free({x:-113,y:2+floor*3.4,z:-60},.3,true),'tower floor '+floor)
  check(canWalk(-99,-79)&&canWalk(-50,-33.6),'tower entry')
  // New garage: three buses, its open bays, apron and the road leading to it.
  for(const x of [-80.25,-90.58,-95.75])check(!canWalk(x,-11),'missing parked bus '+x)
  for(let z=-36;z>=-43;z-=.5)check(canWalk(-75,z),'road above the garage '+z)
  for(let z=-8;z>=-36;z-=.25)check(canWalk(-75.1,z),'garage approach '+z)
  for(let x=-102;x<=-71;x+=.5)check(canWalk(x,-21),'garage apron '+x)
  for(let x=-102;x<=-73;x++)check(!canWalk(x,-5.15),'garage back wall '+x)
  // The former garage and its lane are open lawn.
  for(let x=-66;x<=-46;x+=2)for(let z=-5;z>=-29;z-=2)check(canWalk(x,z),'former garage plot '+[x,z])
  // West road, its bend and the straight run back to the gate drive.
  for(let z=-43.6;z>=-88;z-=.5)for(const dx of [-2.4,0,2.4])check(canWalk(-75+dx,z),'west road '+[dx,z])
  for(let x=-72;x<=-50;x+=.5)for(const dz of [-2.4,0,2.4])check(canWalk(x,-33+dz),'road to the gate '+[x,dz])
  for(let x=-26;x>=-34;x--)for(let z=-42;z>=-57;z--)if(!officeTrees.some(([u,v])=>Math.hypot(x-u,z-v)<1.2))check(canWalk(x,z),'former office plot '+[x,z])
  for(let z=-41;z>=-61;z--)check(!canWalk(-64,z),'moved Engineering Office '+z)
  // Tin fence: closed along the line, open at the drive, clear inside.
  for(let z=-51;z>=-74;z-=.5)check(!canWalk(-93,z),'gap in tin fence '+z)
  for(let z=-84;z>=-105;z-=.5)check(!canWalk(-93,z),'gap in roadside tin fence '+z)
  for(let x=-137;x<=-93;x+=.5)check([...Array(40)].some((_,i)=>!get().free({x,y:1.5,z:-103-i*.35},.2,true)),'gap in slanting fence '+x)
  for(let x=-94;x>=-137;x--)check(!canWalk(x,-51),'gap in south fence '+x)
  check(!canWalk(-30.2,-262.02)&&!canWalk(-7,-282),'library tree court and library retained')
  check(canWalk(-28.6,-277.2)&&!canWalk(-57,-296),'food court cleared, student shops kept')
  check(canWalk(-43,-282)&&canWalk(-48,-282),'former residence cleared')
  const flyAt=(x,y,z)=>get().free({x,y,z},.32,true)
  for(const x of [9,20,33])check(!canWalk(x,-182)&&!flyAt(x,6,-182),'Heat Engine Lab '+x)
  for(const x of [9,14,23,33])check(canWalk(x,-177.6),'lab entrance blocked '+x)
  for(const [x,z] of [[21,-207],[32,-207],[38,-208],[39,-184],[43,-183.8],[47,-184]]){
   check(canWalk(x,z),'old lab footprint '+[x,z])
   check(flyAt(x,6,z)&&flyAt(x,14,z),'removed building '+[x,z])
  }
  for(const [x,z] of trees)check(!canWalk(x,z),'missing tree '+[x,z])
  for(let x=-43;x<=-6;x+=.25)if(!trees.some(([u,v])=>Math.hypot(x-u,-194.8-v)<1.2))check(canWalk(x,-194.8),'filled road north of the pond '+x)
  for(let x=14;x<=42;x+=.25)check(canWalk(x,-201.2),'garden path '+x)
  // Sample every storey across both former labs, the old gap and the tower.
  for(let i=0;i<10;i++)for(const x of [68,75,86.5,91,96])for(let z=-170;z>=-218;z-=.5)if((x>86||Math.abs(z+194.25)>17)&&(i<9||Math.abs(z+194.25)>8.5))
   check(!i&&doorway(x,z)||!flyAt(x,(i+.5)*3.4,z),'gap in East Block '+[x,i,z])
  for(const [z,y] of [[-173,36.6],[-183.8,37.4],[-194,31.6],[-215,36.6]])check(flyAt(90,y,z)&&!flyAt(90,y-2,z),'East Block roof height '+z)
  for(let x=64;x<=76;x+=.5)for(let z=-184;z>=-205;z--)check(canWalk(x,z)&&flyAt(x,20,z),'East Block court '+[x,z])
  for(let x=58;x<=84;x+=.25)check(canWalk(x,-165),'EEE lane '+x)
  for(let x=58;x<=72.25;x+=.25)check(canWalk(x,-202),'east lobby entrance '+x)
  for(let x=42;x<=58;x+=.25)check(canWalk(x,-161),'CME garden entrance '+x)
  for(let z=-161;z>=-176;z-=.25)check(canWalk(45,z),'CME garden bend '+z)
  // The former slot is solid right up to the shared roof on every floor.
  for(let i=0;i<9;i++)for(let x=10;x<=52;x+=.5)
   check(!i&&roomed(x,-98)||!flyAt(x,1.69+i*3.38,-98),'ME split at '+[x,i])
  check(flyAt(31,32,-98)&&canWalk(19,-80),'ME roof and front drive')
  for(let x=-33;x<=-5;x+=.5){
   for(let z=-73;z>=-87;z-=.5)check(!flyAt(x,6,z),'administration join '+[x,z])
   if(x<=-15&&x>=-28)check(canWalk(x,-82),'drive under west offices '+x)
  }
  for(let z=-82;z>=-98;z-=.25)check(canWalk(-21,z),'tower access '+z)
  check(flyAt(-21,15,-92)&&!flyAt(-21,15,-117),'tower relocated north')
  for(let x=-43;x<=0;x+=.5)check(canWalk(x,-122),'pond south road '+x)
  check(flyAt(-20,17,-215)&&!flyAt(-20,17,-241),'water tank moved to library road')
  check(canWalk(-16.55,-215)&&!canWalk(-16.55,-241),'water tower supports moved')
  check(!flyAt(-101,9,-409)&&flyAt(-80,9,-415)&&!flyAt(-94,15,-281)&&flyAt(-94,18,-281),'only five floors at new hall site')
  check(!flyAt(-60,6,-210)&&flyAt(-60,10,-210),'URP two-storey profile')
  for(let z=-253;z>=-271.5;z-=.25)check(canWalk(-94,z),'Zia entry '+z)
  for(let z=-139;z>=-253;z-=.25)for(const dx of [-.77,0,.77])
   check(canWalk(-48.8+dx,z),'Civil to Zia junction '+[dx,z])
  for(const [x,z] of [[-60,-229],[-44,-243],[-55,-267],[-104,-225]])
   check(!canWalk(x,z),'V05 building footprint '+[x,z])
  for(let z=-253;z>=-428;z-=.25){
   const x=-48+5*Math.max(0,Math.min(1,(299+z)/16))
   for(const dx of [-3,0,3])check(canWalk(x+dx,z),'residential road blocked at '+[x+dx,z])
  }
  for(let x=-48;x>=-72;x-=.25){
   check(canWalk(x,-341),'tinshed entrance '+x)
   check(canWalk(x,-315),'hall entrance '+x)
  }
  key('Space');wait(5);check(get().alt>.1,'jump')
  key('Equal');wait(60);check(Math.abs(get().lens-1.25)<.02,'zoom in play');key('Digit0');wait(90)
  click('pause');click('pauseSettings');check(get().state==='settings','settings while paused');click('closeSettings');check(get().state==='pause','back to pause');click('resume');wait(1)
  click('pause');const pos=p.clone();wait(60);check(p.equals(pos)&&get().state==='pause','pause')
  click('resume');wait(4)
  el('scene').dispatchEvent(new MouseEvent('mousedown',{button:0}))
  wait(1);ceaseFire();check(get().shotsFired===1&&get().ammo===30,'unlimited fire')
  check(get().jolt>.2&&get().climb>0&&get().marks.count().shells===1,'recoil, shake and brass')
  key('KeyU');check(get().settings.ammo==='magazine','ammo option')
  const hold=on=>on?el('scene').dispatchEvent(new MouseEvent('mousedown',{button:0})):ceaseFire()
  hold(true);wait(3);hold(false);check(get().ammo<30,'magazine counts down');key('KeyR');wait(55);check(get().ammo===30,'reload')
  hold(true);wait(105);hold(false);check(get().reload>0||get().ammo<30,'empty magazine reloads');wait(55)
  key('KeyU');hold(true);wait(200);hold(false);check(get().shotsFired>90&&get().reload===0,'no reload with unlimited ammo, '+get().shotsFired)
  wait(300);check(get().climb<.001&&get().jolt<.001&&get().marks.count().shells===0,'view settles and brass is cleared')
  // The plain guns: each comes to hand by its key and fires in its own way.
  check(document.querySelectorAll('#rack button img').length===7&&get().arm.id==='carbon','gun pictures')
  for(const [n,id] of [[2,'dragon'],[1,'carbon']]){
   key('Digit'+n);wait(30);check(get().arm.id===id&&get().settings.gun===n-1&&document.querySelector('#rack [aria-pressed=true] b').textContent===String(n),'gun '+id)
   const was=get().shotsFired;hold(true);wait(20);hold(false);const n1=get().shotsFired-was;check(n1>6,id+' fires '+n1);wait(60);wait(1)
  }
  el('scene').dispatchEvent(new MouseEvent('mousedown',{button:2}));wait(40);check(get().cam.fov<60,'aiming '+get().cam.fov);window.dispatchEvent(new MouseEvent('mouseup',{button:2}));wait(40);check(get().cam.fov>65,'sight lowered')
  key('KeyF');wait(30);check(get().shown,'gun held up to look at');key('KeyF');wait(30);check(!get().shown,'gun back in hand')
  const luck=Math.random;Math.random=(()=>{let x=11;return ()=>((x=x*16807%2147483647)/2147483647)})() // keeps the chances of what follows
  // The show pieces: every one has its own working, with the free hand on the magazine.
  for(const [k,id,i] of [['Digit2','dragon',1],['Digit3','night',2],['Digit4','storm',3],['Digit5','gold',4]]){
   key(k);wait(40);const g=get(),m=g.arm.groups;check(g.arm.id===id&&g.settings.gun===i,'gun '+id);check(m.left.visible&&!m.grab.visible&&!g.cock,'both hands on '+id)
   const was=g.shotsFired;hold(true);wait(20);hold(false);const n1=get().shotsFired-was;check(id==='gold'?n1===1:n1>5,id+' fires '+n1);wait(30)
   key('KeyR');check(get().reload>0,'reload by hand with endless rounds');const T=get().reload;let low=0;for(let q=0;q<80&&get().reload>0;q++){wait(1);get().picture(0);low=Math.min(low,m.mag.position.y);if(get().reload<T*.9&&get().reload>T*.1)check(m.grab.visible&&!m.left.visible,'free hand at work '+id)}
   check(low<-.25&&!get().reload&&m.mag.position.length()===0,'magazine out and in again, '+id+' '+low);wait(1);get().picture(0);check(m.left.visible,'hand back under '+id)
  }
  // The magazine can be left out: the gun is then empty until it is put back.
  key('KeyX');wait(60);check(get().halt&&get().reload>0&&get().ammo===0,'magazine taken out');{const was=get().shotsFired;hold(true);wait(6);hold(false);check(get().shotsFired===was,'no shot without a magazine')}
  key('KeyX');wait(40);check(!get().halt&&!get().reload&&get().ammo===get().arm.size,'magazine put back')
  // Knives are twirled and cut, and never spend a round.
  for(const [k,id] of [['Digit6','butterfly'],['Digit7','tiger']]){
   key(k);wait(20);check(get().arm.id===id&&get().twirl>0,'knife opened '+id);wait(40);check(!get().twirl,'knife at rest');key('KeyR');wait(8);check(get().twirl>.1&&!get().reload,'knife twirled');get().picture(0);wait(40)
   const was=get().shotsFired;hold(true);wait(2);hold(false);check(get().slash>0&&get().shotsFired===was,'cut '+id);get().picture(0);wait(20);check(!get().slash,'knife back')
  }
  key('KeyQ');wait(30);check(get().arm.id==='carbon','round to the first gun');Math.random=luck
  wait(300)
  // The bullet meets a real wall, not only its collision box.
  const down1=p.clone().set(0,-1,0)
  check(get().world.ballistics.solidHit(p.clone().set(-29,40,-68),down1,60)?.distance<38,'bullet hits a roof')
  // Things break in stages, and a new start puts them back.
  {
   const {world,rubble,marks,step}=get(),V3=p.constructor,aim=world.ballistics
   const fence=world.groups.filter(g=>g.kind==='tin'),bikes=world.groups.filter(g=>g.kind==='bike')
   rubble.reset()
   // Parked cars, motorcycles and buses stand clear of walls, posts and each other.
   {
    const of=(mesh,i)=>{const g=mesh.geometry;g.boundingBox||g.computeBoundingBox();const e=mesh.instanceMatrix.array.subarray(i*16,i*16+16),lo=g.boundingBox.min,hi=g.boundingBox.max
     const h=[(hi.x-lo.x)/2,(hi.y-lo.y)/2,(hi.z-lo.z)/2],m=[(hi.x+lo.x)/2,(hi.y+lo.y)/2,(hi.z+lo.z)/2],l=[0,1,2].map(k=>Math.hypot(e[k*4],e[k*4+1],e[k*4+2])||1e-9)
     return {c:[0,1,2].map(j=>e[12+j]+m[0]*e[j]+m[1]*e[4+j]+m[2]*e[8+j]),a:[0,1,2].map(k=>[0,1,2].map(j=>e[k*4+j]/l[k])),s:h.map((v,k)=>v*l[k])}}
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
    const overlap=(A,B)=>{const d=[0,1,2].map(j=>B.c[j]-A.c[j]);let best=9
     for(const x of [...A.a,...B.a,...A.a.flatMap(a=>B.a.map(b=>cross(a,b)))]){const n=Math.hypot(...x);if(n<.05)continue;let r=0;for(let k=0;k<3;k++)r+=A.s[k]*Math.abs(dot(A.a[k],x))+B.s[k]*Math.abs(dot(B.a[k],x));const o=(r-Math.abs(dot(d,x)))/n;if(o<=0)return 0;best=Math.min(best,o)}return best}
    const solidParts=[];for(const [mesh] of world.tiles)if(!mesh.material.alphaTest&&!mesh.material.userData.canopy)for(let i=0;i<mesh.count;i++)solidParts.push({o:of(mesh,i),g:mesh.userData.tags?.[i]})
    for(const q of solidParts){q.r=Math.hypot(...q.o.s);q.top=q.o.c[1]+q.o.a.reduce((t,a,k)=>t+Math.abs(a[1])*q.o.s[k],0)}
    for(const g of world.groups){if(['tin','sign','ac'].includes(g.kind))continue
     const mine=solidParts.filter(q=>q.g===g),reach=g.kind==='bus'?6:g.kind==='car'?4:1.6
     const near=solidParts.filter(q=>q.g!==g&&q.top>.2&&Math.hypot(q.o.c[0]-g.at.x,q.o.c[2]-g.at.z)<q.r+reach)
     for(const q of near)for(const w of mine)if(Math.hypot(...q.o.c.map((v,j)=>v-w.o.c[j]))<q.r+w.r)check(overlap(w.o,q.o)<.08,g.kind+' stands inside something at '+g.at.x.toFixed(1)+' '+g.at.z.toFixed(1))
    }
   }
   check(fence.length>100&&bikes.length>30&&world.groups.filter(g=>g.kind==='car').length>8&&world.groups.filter(g=>g.kind==='bus').length>4,'breakable objects')
   // Shoot from open ground at the first object of a kind that can be seen.
   const view=(list,y)=>{for(const g of list)for(let a=0;a<6.28;a+=.4){
    const from=new V3(g.at.x+2*Math.sin(a),y,g.at.z+2*Math.cos(a)),dir=new V3(-Math.sin(a),0,-Math.cos(a)),h=aim.solidHit(from,dir,4)
    if(h&&h.mesh.userData.tags?.[h.index]===g)return {g,from,dir}}}
   const shots=(v,n)=>{for(let i=0;i<n;i++){const h=aim.solidHit(v.from,v.dir,4);if(h)rubble.strike(h,v.dir);for(let k=0;k<4;k++)step(.03)}}
   const solidBefore=world.solid.length,tinView=view(fence,1.1),matrix=()=>{const {mesh,i}=tinView.g.parts[0];return mesh.instanceMatrix.array.slice(i*16,i*16+16).join()}
   const whole=matrix();shots(tinView,3);check(world.solid.length===solidBefore&&matrix()!==whole,'tin buckles after three shots')
   shots(tinView,4);check(world.solid.length<solidBefore&&rubble.state().bodies.length>8,'tin breaks up')
   for(let i=0;i<200;i++)step(.04)
   check(rubble.state().bodies.every(o=>o.rest&&o.p.y>-.05&&o.p.y<4),'pieces come to rest on the ground')
   const bike=view(bikes,.6);shots(bike,3);for(let i=0;i<80;i++)step(.03);check(bike.g.down&&Math.abs(bike.g.lean.angle-1.36)<.01,'bike falls over')
   let pane
   for(const [mesh] of world.tiles)if(!pane&&/Architectural/.test(mesh.material.name))for(let i=0;i<mesh.count&&!pane;i++){
    const e=mesh.instanceMatrix.array,c=new V3(e[i*16+12],e[i*16+13],e[i*16+14])
    for(let a=0;a<6.28;a+=1.5708){const from=new V3(c.x+2*Math.sin(a),c.y,c.z+2*Math.cos(a)),dir=new V3(-Math.sin(a),0,-Math.cos(a)),h=aim.solidHit(from,dir,3);if(h?.mesh===mesh&&h.index===i){pane={mesh,i,from,dir};break}}
   }
   shots(pane,5);const {panes}=rubble,breaks=()=>panes.hits(pane.mesh,pane.i);check(breaks()===5&&!panes.gone(pane.mesh,pane.i),'five holes')
   shots(pane,1);check(breaks()===6&&!panes.gone(pane.mesh,pane.i),'glass cracks at six')
   for(let i=0;i<120;i++)step(.03);const crumbs=panes.list().length
   shots(pane,1);check(panes.gone(pane.mesh,pane.i)>0&&panes.list().length>crumbs+30,'pane comes down at seven')
   {
    const big=panes.list().filter(o=>o.w>.09),top=Math.max(...big.map(o=>o.p.y));for(let i=0;i<9;i++)step(.03);check(big.some(o=>o.v.y<-1)&&Math.max(...big.map(o=>o.v.y))<4,'shards fall under gravity')
    for(let i=0;i<260;i++)step(.03);const lie=panes.list();check(lie.length>30&&lie.every(o=>o.rest&&o.p.y<=top&&o.p.y>-.05),'shards settle')
    check(rubble.strike({mesh:pane.mesh,index:pane.i,uv:panes.uv,point:pane.from.clone(),normal:pane.dir.clone().negate()},pane.dir)===true||panes.gone(pane.mesh,pane.i),'bullets pass the gap')
   }
   {
    // The windows of every hall are glass, and two sashes share their frame:
    // shots that fall now on one, now on the other, still bring one down.
    const all=world.tiles.filter(([m])=>/Architectural/.test(m.material.name)),number=all.reduce((n,[m])=>n+m.count,0);check(number>4000,'all windows are glass '+number)
    rubble.reset();let e,mesh,index=-1
    for([mesh] of all){e=mesh.instanceMatrix.array;for(let i=0;i<mesh.count&&index<0;i++){const k=i*16,l=j=>Math.hypot(e[k+j],e[k+j+1],e[k+j+2]);if(l(0)>1.6&&l(0)<2.6&&l(4)>1.2&&l(4)<2.2&&l(8)<.2)index=i}if(index>=0)break}
    const k=index*16,normal=new V3(e[k+8],e[k+9],e[k+10]).normalize(),point=new V3(e[k+12],e[k+13],e[k+14]),shoot=u=>panes.hit({mesh,index,uv:{x:u,y:.5},point,normal},normal.clone().negate())
    for(let i=0;i<5;i++)shoot(i%2?.3:.7);check(!panes.gone(mesh,index),'five shots leave two sashes standing');for(let i=5;i<9;i++)shoot(i%2?.3:.7);const gone=panes.gone(mesh,index);check(gone>0,'two sashes share the shock '+gone)
    for(let i=0;i<300;i++)step(.03);check(panes.list().every(o=>o.rest&&Number.isFinite(o.p.y)),'both sashes settle');check(panes.list().some(o=>panes.under(o.p.x,o.p.y,o.p.z)),'glass lies under foot')
   }
   // The windows of the moving shuttle follow the same rule.
   {
    const bus=world.traffic.list.find(c=>c.id==='coach').e.group,seen=bus.visible;bus.visible=true;bus.updateMatrixWorld(true)
    const e=bus.userData.mover,out=new V3(Math.cos(bus.rotation.y),0,-Math.sin(bus.rotation.y)),into=out.clone().negate(),n0=panes.list().length,sheets=bus.children.filter(m=>m.material.name==='Ride glazing'),state=()=>sheets.map(m=>[...m.userData.panes[2].array.slice(2,4)].join())
    const from=bus.position.clone().addScaledVector(out,e.reach).setY(bus.position.y+2.5),hit=()=>state().findIndex(s=>s!=='0,0'&&s!=='0,1');let n=-1
    for(let i=0;i<9&&n<0;i++){from.addScaledVector(new V3(Math.sin(bus.rotation.y),0,Math.cos(bus.rotation.y)),i?.35:0);rubble.traffic(from,into,e.reach+2);n=hit()}
    check(n>=0,'a coach window takes the shot');for(let i=0;i<5;i++)rubble.traffic(from,into,e.reach+2);check(state()[n]==='6,0','bus window cracks '+state()[n])
    rubble.traffic(from,into,e.reach+2);check(state()[n]==='7,1'&&panes.list().length>n0+40,'bus window breaks '+state()[n]+' '+(panes.list().length-n0));bus.visible=seen;world.traffic.reset()
   }
   // Fifteen hits set an engine smoking, twenty blow the vehicle up.
   {
    const from={},hitOn=(g,n)=>{const p=g.parts.find(p=>!p.gone&&!/glazing/.test(p.mesh.material.name)),e=p.mesh.instanceMatrix.array,at=new V3(e[p.i*16+12],e[p.i*16+13],e[p.i*16+14]);for(let i=0;i<n;i++){rubble.strike({mesh:p.mesh,index:p.i,point:at.clone(),normal:new V3(0,0,1)},new V3(0,0,-1));step(.03)}}
    const colour=g=>{const p=g.parts[0];return [...p.mesh.instanceColor.array.slice(p.i*3,p.i*3+3)].join()}
    for(const kind of ['car','bike','bus']){
     rubble.reset();const g=world.groups.filter(g=>g.kind===kind&&!g.pedal).sort((a,b)=>a.at.distanceTo(p)-b.at.distanceTo(p))[0],before=colour(g),place=[...g.parts[0].mesh.instanceMatrix.array.slice(g.parts[0].i*16,g.parts[0].i*16+16)].join()
     // Smoke is only drawn near the player, so watch from close by.
     const {worldCamera:eye}=get(),stood=eye.clone();eye.set(g.at.x+9,1.72,g.at.z+9)
     hitOn(g,14);check(!g.burn&&!g.wrecked,kind+' sound at 14')
     hitOn(g,1);check(g.burn&&!g.wrecked,kind+' smokes at 15');for(let i=0;i<30;i++)step(.03);check(rubble.blast.state().smoke>3,'smoke rises')
     hitOn(g,4);check(!g.wrecked,kind+' holds at 19');hitOn(g,1);check(g.wrecked&&rubble.blast.state().fire>8,kind+' blows up at 20')
     for(let i=0;i<260;i++)step(.03)
     check(!rubble.blast.state().flying&&rubble.state().bodies.every(o=>o.rest&&o.p.y>-.05&&o.p.y<5),kind+' wreck comes to rest')
     rubble.reset();check(!g.wrecked&&!g.burn&&colour(g)===before&&place===[...g.parts[0].mesh.instanceMatrix.array.slice(g.parts[0].i*16,g.parts[0].i*16+16)].join()&&!rubble.blast.state().smoke,kind+' restored');eye.copy(stood)
    }
    const cycle=world.groups.find(g=>g.pedal);check(cycle,'bicycles marked');hitOn(cycle,20);check(!cycle.burn&&!cycle.wrecked,'a bicycle has nothing to burn');rubble.reset()
   }
   // Air conditioners smoke from eight hits and burst at the eleventh.
   {
    const units=world.groups.filter(g=>g.kind==='ac');check(units.length>40,'air conditioners '+units.length)
    const g=units.sort((a,b)=>a.at.distanceTo(p)-b.at.distanceTo(p))[0],box=g.parts.find(p=>{const e=p.mesh.instanceMatrix.array,k=p.i*16;return Math.hypot(e[k+12]-g.centre.x,e[k+13]-g.centre.y,e[k+14]-g.centre.z)<.001}),e=()=>[...box.mesh.instanceMatrix.array.slice(box.i*16,box.i*16+16)].join(),was=e()
    const fire=n=>{for(let i=0;i<n;i++){rubble.strike({mesh:box.mesh,index:box.i,point:g.centre.clone().addScaledVector(g.front,g.half.z),normal:g.front.clone()},g.front.clone().negate());step(.03)}}
    fire(7);check(!g.burn&&e()!==was,'unit loose, no smoke at 7');fire(1);check(g.burn&&!g.wrecked,'unit smokes at 8');fire(2);check(!g.wrecked,'unit holds at 10');fire(1);check(g.wrecked,'unit bursts at 11')
    for(let i=0;i<260;i++)step(.03);check(g.case.rest&&g.case.p.y<g.centre.y-.5,'case drops to the ground')
    rubble.reset();check(!g.wrecked&&e()===was,'unit restored')
    // Bullets that land on the wall right beside a unit count as well.
    const side=new V3(g.front.z,0,-g.front.x),wall=g.centre.clone().addScaledVector(side,g.half.x+.15).addScaledVector(g.front,-g.half.z),other=world.tiles.find(([m])=>!m.userData.tags&&m.count)[0]
    for(let i=0;i<11;i++){rubble.strike({mesh:other,index:0,point:wall.clone(),normal:g.front.clone(),distance:8},g.front.clone().negate());step(.03)}
    check(g.wrecked,'near misses burst the unit');rubble.reset()
   }
   // Leaves: cards shrink and go, torn leaves swing down and settle.
   {
    const [mesh]=world.tiles.find(([m])=>m.material.alphaTest&&!m.material.userData.canopy&&m.material.userData.range>50&&m.instanceMatrix.array[13]>2),at=new V3(...mesh.instanceMatrix.array.slice(12,15)),size=()=>Math.hypot(...mesh.instanceMatrix.array.slice(0,3)),was=size()
    marks.clear();rubble.leaf({mesh,index:0},at);const one=marks.falling();check(size()<was&&one.length>4,'leaves torn')
    for(let i=0;i<12;i++)step(.03);const speed=marks.falling().map(s=>s.v.y);check(speed.every(v=>v>-2.4)&&speed.some(v=>v<-.4),'leaves float down')
    for(let i=0;i<5;i++)rubble.leaf({mesh,index:0},at);check(size()===0,'sprig cut away')
    for(let i=0;i<640;i++)step(.03);check(marks.falling().length>0&&marks.falling().every(s=>s.rest),'leaves lie on the ground')
    rubble.reset();marks.clear();world.rooms.reset();check(size()===was,'leaves back')
   }
   // Signs: holes, a swinging board, printed pieces, a post shot through.
   const all=rubble.boards.list,facing=(point,normal,n)=>{for(let i=0;i<n;i++){const from=point.clone().addScaledVector(normal,1.2),dir=normal.clone().negate(),h=aim.solidHit(from,dir,2);if(h)rubble.strike(h,dir);for(let k=0;k<4;k++)step(.03)}}
   check(all.length>80&&all.filter(s=>s.posts).length>15,'signs found '+all.length)
   const centre=s=>new V3().setFromMatrixPosition(s.now),out=s=>new V3().setFromMatrixColumn(s.now,2)
   const free=s=>{const h=aim.solidHit(centre(s).addScaledVector(out(s),1.2),out(s).negate(),2);return s.board&&h?.mesh.userData.tags?.[h.index]===s}
   const sign=all.find(s=>s.posts===2&&s.W>1.2&&free(s)),print=sign.planes[0].o,at0=print.position.clone()
   facing(centre(sign),out(sign),2);check(!sign.swing&&sign.hits===2,'holes in the sign')
   facing(centre(sign),out(sign),1);for(let i=0;i<240;i++)step(.03)
   check(sign.swing&&Math.abs(sign.swing.angle-sign.swing.rest)<.02&&print.position.distanceTo(at0)>.05,'sign hangs from one corner')
   facing(centre(sign),out(sign),3);check(sign.broken&&!print.visible&&rubble.boards.state().pieces>5,'sign breaks into printed pieces')
   const other=all.find(s=>s.posts===2&&s!==sign&&!s.hits),leg=other.parts.find(p=>p.role==='post'),foot=new V3(leg.mesh.instanceMatrix.array[leg.i*16+12],.4,leg.mesh.instanceMatrix.array[leg.i*16+14])
   for(let i=0;i<4;i++)rubble.strike({mesh:leg.mesh,index:leg.i,point:foot.clone(),normal:out(other)},out(other).negate())
   for(let i=0;i<160;i++)step(.03);check(other.fallen&&centre(other).y<.5,'sign topples off its post '+centre(other).y)
   for(let i=0;i<200;i++)step(.04)
   check(rubble.state().bodies.filter(o=>o.node).every(o=>o.rest&&o.p.y>-.05&&o.p.y<2),'printed pieces come to rest')
   rubble.reset();check(world.solid.length===solidBefore&&print.visible&&print.position.distanceTo(at0)<1e-6&&!sign.broken&&centre(other).y>.9&&!rubble.boards.state().pieces,'signs restored')
   check(world.solid.length===solidBefore&&matrix()===whole&&breaks()===0&&!panes.list().length&&!rubble.state().bodies.length,'campus restored')
  }
  // Twenty bombs: thrown like a ball, and each surface breaks in its own way.
  {
   const {world,rubble,marks,step,throwing,worldCamera:eye}=get(),V3=p.constructor,aim=world.ballistics,up=new V3(0,1,0)
   if(get().state!=='run')click('play');rubble.reset();marks.clear();world.rooms.reset();throwing.reset();step(.03)
   const sum=()=>{let n=0;for(const [mesh] of world.tiles){const a=mesh.instanceMatrix.array;for(let i=0;i<a.length;i++)n=(n*31+Math.round(a[i]*1e4))|0}return n},boxes=()=>[world.solid,world.blockers].map(l=>l.length+' '+l.reduce((n,b)=>n+b.min.x+b.max.z+b.max.y,0).toFixed(3)).join()
   const whole=sum(),walls=boxes(),settle=n=>{for(let i=0;i<n;i++)step(.03)}
   // The flight is a parabola with a little drag, and lands where the ring was.
   eye.set(-10,1.72,-228);key('KeyG');settle(20);const mark=throwing.end?.point.clone();key('KeyG',false);const ball=throwing.live.find(e=>e.on);check(ball&&mark&&throwing.state.left===19,'bomb thrown')
   const vy=ball.v.y,at=ball.age;let apex=0;step(.05);step(.05);step(.05);step(.05);check(Math.abs((ball.v.y-vy)/(ball.age-at)+9.81)<1,'gravity '+(ball.v.y-vy)/(ball.age-at))
   for(let i=0;i<200&&ball.on;i++){apex=Math.max(apex,ball.p.y);step(1/60)}check(!ball.on&&ball.p.distanceTo(mark)<1,'lands where shown '+ball.p.distanceTo(mark))
   settle(150);rubble.reset();marks.clear();world.rooms.reset();check(sum()===whole&&boxes()===walls,'thrown bomb undone')
   // Turf: a pit of bare earth that can be walked into.
   const lawn=new V3(-10,-.0,-229.5);rubble.bomb(lawn.clone(),up);check(get().ground(-10,-229.5)<-.35&&get().ground(-10,-225)===0,'pit in the lawn')
   check(rubble.state().bodies.length>40,'earth thrown up');settle(160);check(rubble.state().bodies.every(o=>o.p.y>-.7),'earth falls on the ground');rubble.reset();check(get().ground(-10,-229.5)===0,'lawn mended')
   // A wall: an opening right through it, bricks on the floor and smoke.
   const from=new V3(-88,2.38,-271),into=new V3(0,0,-1),h=aim.solidHit(from,into,12);rubble.bomb(h.point,h.normal,{h})
   /* a broken brick may hang in the way of one line */const open=[[0,0],[.12,0],[-.12,0],[0,.12],[0,-.12]].filter(([x,y])=>{const q=aim.solidHit(from.clone().add(new V3(x,y,0)),into,12);return !q||q.distance>h.distance+.15}).length;check(open>2,'hole in the wall '+open);check(rubble.breach.state().pieces>40&&rubble.state().bodies.length>25&&rubble.blast.state().smoke>10,'bricks and smoke')
   settle(170);check(rubble.state().bodies.every(o=>o.p.y>-.1),'bricks come to rest');check(rubble.blast.state().smoke>0,'the hole goes on smoking')
   rubble.reset();marks.clear();world.rooms.reset();check(sum()===whole&&boxes()===walls&&!rubble.breach.state().pieces&&Math.abs(aim.solidHit(from,into,12).distance-h.distance)<1e-6,'wall rebuilt')
   // Vehicles blow up, a bicycle only flies apart.
   for(const [kind,pedal] of [['car'],['bike'],['bus'],['bike',true]]){
    const g=world.groups.find(g=>g.kind===kind&&!!g.pedal===!!pedal);rubble.bomb(new V3(g.at.x,.9,g.at.z),up,{});settle(12);check(g.wrecked&&!!g.burn===!pedal,kind+' hit by a bomb');settle(120)
    rubble.reset();marks.clear();world.rooms.reset();check(!g.wrecked&&sum()===whole&&boxes()===walls,kind+' rebuilt after a bomb')
   }
   // Moving traffic, the pond, and bombs side by side.
   {const ride=world.traffic.list.find(c=>c.id==='coach').e.group,was=ride.parent;rubble.bomb(ride.position.clone().setY(1.5),up,{on:ride});check(ride.parent!==was&&rubble.breach.state().lost===1,'moving bus wrecked');settle(60);rubble.reset();world.traffic.reset();check(ride.parent===was&&!rubble.breach.state().lost&&!world.traffic.list.some(c=>c.gone),'bus back on the road')}
   // Bullets: smoke after fifteen hits, up in flames at twenty, and the shell
   // stays in the way of the others. A bomb close by is enough as well.
   for(const id of ['auto','saloon']){
    const c=world.traffic.list.find(c=>c.id===id&&!c.high),o=c.e.group;o.visible=true;o.updateMatrixWorld(true);const out=new V3(-Math.sin(c.yaw),0,-Math.cos(c.yaw)),from=o.position.clone().addScaledVector(out,5).setY(o.position.y+.7),into=out.clone().negate()
    let n=0;while(n<40&&!c.gone){rubble.traffic(from,into,9);n++;if(n===14)check(!c.e.tag,id+' smokes too soon');if(n===16)check(c.e.tag&&!c.gone,id+' smokes')}
    check(n===20&&!o.parent&&world.traffic.hulks.length===1,id+' blown up by bullets '+n);settle(60)
    const h=world.traffic.hulks[0];check(world.traffic.blocks(h.o.position.x,h.o.position.z,.3)||(world.traffic.update(.02,h.o.position,null,true),world.traffic.blocks(h.x,h.z,.3)),id+' shell is solid')
    rubble.reset();world.traffic.reset();check(!c.gone&&!c.e.hits&&!c.e.tag&&o.parent&&!world.traffic.hulks.length,id+' whole again')
   }
   {const c=world.traffic.list.find(c=>c.id==='cycle'),o=c.e.group;o.visible=true;o.updateMatrixWorld(true);const from=o.position.clone().add(new V3(Math.cos(c.yaw)*4,.5,-Math.sin(c.yaw)*4));for(let i=0;i<30;i++)rubble.traffic(from,new V3(-Math.cos(c.yaw),0,Math.sin(c.yaw)),8);check(!c.gone,'a bicycle has no engine')}
   {const c=world.traffic.list.find(c=>c.id==='auto'&&!c.high),o=c.e.group;o.visible=true;o.updateMatrixWorld(true);rubble.bomb(o.position.clone().add(new V3(Math.cos(c.yaw)*1.7,.05,-Math.sin(c.yaw)*1.7)),up);check(c.gone,'bomb beside a moving auto');settle(30);rubble.reset();world.traffic.reset();check(!c.gone,'auto back')}
   rubble.bomb(new V3(-23,.07,-155),up,{water:true});check(!rubble.breach.state().pits,'no pit in the pond')
   for(let i=0;i<4;i++){const h=aim.solidHit(from.clone().setX(-88+i*.9),into,12);rubble.bomb(h.point,h.normal,{h});rubble.bomb(new V3(-10+i*.8,0,-229.5),up);settle(4)}
   check(rubble.breach.state().pits===4,'four pits');rubble.reset();marks.clear();world.rooms.reset();check(sum()===whole&&boxes()===walls,'many bombs undone')
   // Twenty and no more; a new start hands out twenty again.
   throwing.reset();for(let i=0;i<22;i++){eye.set(-10,1.72,-228);key('KeyG');settle(3);key('KeyG',false);settle(50)}
   check(throwing.state.sent===20&&throwing.state.left===0&&el('bombs').textContent==='0','twenty bombs '+throwing.state.sent);click('pause');click('back');check(sum()===whole&&boxes()===walls,'campus restored after twenty bombs');click('play');step(.03);check(throwing.state.left===20,'twenty again')
  }
  // The rescue mission, building by building.
  {
   const {quest,step,worldCamera:eye}=get(),V3=p.constructor,press=(code,on)=>document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}))
   if(get().state==='run')click('pause');click('back');check(!quest.active,'no mission in the menu')
   quest.restart();click('rescue');step(.03);check(quest.active&&get().state==='run'&&quest.here.id==='cse'&&!el('quest').hidden,'mission starts at CSE')
   const order=[]
   for(const [n,mission] of quest.missions.entries()){
    order.push(mission.id);const {foes,held}=quest
    check(quest.index===n&&quest.phase==='assault'&&foes.length===mission.posts.length&&held.length===5,'guards and students at '+mission.id)
    for(const o of [...foes,...held])check(get().free(new V3(o.x,1.72,o.z),.3)&&o.y<1&&Math.hypot(o.x-mission.hold[0],o.z-mission.hold[1])<55,'figure stands clear at '+mission.id)
    check(eye.distanceTo(new V3(mission.start[0],eye.y,mission.start[1]))<2&&foes.every(o=>o.state==='guard'),'player starts unseen at '+mission.id+' '+eye.toArray()+foes.map(o=>o.state))
    // Nobody can be freed while guards remain.
    const beside=held[0];eye.set(beside.x,1.72,beside.z);quest.update(.01,0,true);check(!quest.near&&!quest.progress,'students guarded')
    for(const o of foes){
     quest.health=1;const chest=new V3(o.x,o.y+1.25,o.z),from=chest.clone().add(new V3(Math.sin(o.yaw)*3,0,Math.cos(o.yaw)*3)),dir=chest.clone().sub(from).normalize();let hits=0
     quest.update(.001,0,false)
     while(!o.dead&&hits<9){const h=quest.shoot(from,dir,20);check(h&&h.distance<3.6,'bullet meets the guard');quest.wound(h,from.clone().addScaledVector(dir,h.distance),dir);hits++}
     check(hits<=5,'guard falls after '+hits)
    }
    check(quest.phase==='free','area clear at '+mission.id);const heads=foes.map(o=>o.world[0].y)
    for(let i=0;i<50;i++)quest.update(.03,0,false);check(foes.every((o,i)=>o.world[0].y<heads[i]-.6&&o.world[0].y>o.y-.1),'fallen guards lie on the ground at '+mission.id+' '+foes.map((o,i)=>(o.world[0].y-o.y).toFixed(2)))
    eye.set(beside.x+1,1.72,beside.z+1);press('KeyE',true);for(let i=0;i<90&&quest.phase==='free';i++)step(.03);press('KeyE',false);check(quest.phase==='freed','students freed at '+mission.id+' '+quest.progress)
    for(let i=0;i<90;i++)step(.03);check(held.every(o=>!o.bound&&o.kneel<.2),'students stand up')
    if(n+1<quest.missions.length){press('KeyT',true);press('KeyT',false);step(.01)}
   }
   check(order.slice(0,3).join()==='cse,eee,architecture','order of the missions')
   for(let i=0;i<260&&get().state==='run';i++)step(.03);check(get().state==='won','campus free, '+get().state)
   click('back');click('rescue');step(.03);check(quest.index===0,'starts over')
   // Guards spot a player in the open, shoot, and can bring the player down.
   const foe=quest.foes[2];let time=0;eye.set(foe.x,1.72,foe.z+7)
   let low=2
   for(;time<600&&get().state==='run';time+=.03){step(.03);if(get().state==='run')low=quest.health=Math.min(low,quest.health);if(quest.health<1.999&&!quest.felt)quest.felt=time}
   check(get().state==='failed'&&time>20,'player falls after '+time.toFixed(1)+' s, first hit '+quest.felt+', health '+low);window.fellAfter=time.toFixed(1)
   // The ground floors: every room can be walked into through its doors.
   click('resume');step(.03)
   const {free,world}=get(),spots=world.rooms.list;check(spots.length===22&&quest.missions.every((m,i)=>m.id===spots[i].id),'twenty-two buildings with rooms '+spots.length)
   for(const [i,o] of spots.entries()){
    const m=quest.missions[i]||{start:o.entrance,hold:o.rooms[0]},N=200,x0=Math.floor((m.start[0]+m.hold[0])/2-N/2),z0=Math.floor((m.start[1]+m.hold[1])/2-N/2),far=new Int32Array(N*N).fill(-1),v=new V3(0,1.72,0),cell=(x,z)=>(Math.floor(z)-z0)*N+Math.floor(x)-x0,queue=[cell(...m.start)];far[queue[0]]=0
    for(let h=0;h<queue.length;h++)for(const a of [1,-1,N,-N]){const n=queue[h]+a;if(n<0||n>=N*N||far[n]>=0)continue;v.x=x0+n%N+.5;v.z=z0+Math.floor(n/N)+.5;if(free(v,.37)){far[n]=far[queue[h]]+1;queue.push(n)}}
    check(far.filter(v=>v>=0).length>1500,'one can walk up to '+o.id+' '+far.filter(v=>v>=0).length)
    if(i<8)check(far[cell(...o.entrance)]>0,'one can walk from the start to '+o.id)
    // Inside, in steps of a quarter of a metre between the furniture.
    const B=o.cuts.reduce((r,[a,b,c,d])=>[Math.min(r[0],a-2),Math.min(r[1],b-2),Math.max(r[2],c+2),Math.max(r[3],d+2)],[1e9,1e9,-1e9,-1e9]),W=Math.ceil((B[2]-B[0])*4)+24,H=Math.ceil((B[3]-B[1])*4)+24,X=B[0]-3,Z=B[1]-3,at=(x,z)=>Math.floor((z-Z)*4)*W+Math.floor((x-X)*4),near=world.blockers.filter(b=>b.max.x>X-1&&b.min.x<X+W/4+1&&b.max.z>Z-1&&b.min.z<Z+H/4+1),seen=new Uint8Array(W*H),line=[]
    for(let r=0;r<8&&!line.length;r++)for(const [u,w] of [[0,r],[0,-r],[r,0],[-r,0]])if(!line.length&&free({x:o.entrance[0]+u/4,y:1.72,z:o.entrance[1]+w/4},.37,false,near)){line.push(at(o.entrance[0]+u/4,o.entrance[1]+w/4));seen[line[0]]=1}
    for(let h=0;h<line.length;h++)for(const [u,w] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=line[h]%W+u,b=Math.floor(line[h]/W)+w;if(a<0||b<0||a>=W||b>=H||seen[b*W+a]||!free({x:X+(a+.5)/4,y:1.72,z:Z+(b+.5)/4},.37,false,near))continue;seen[b*W+a]=1;line.push(b*W+a)}
    for(const [a,b,c,d,kind] of o.rooms){let n=0,all=0;for(let x=a+.5;x<c-.4;x+=.25)for(let z=b+.5;z<d-.4;z+=.25){n+=seen[at(x,z)];all++}check(n>all*.18,kind+' of '+o.id+' can be entered '+n+' of '+all)}
    for(const [x,z] of o.doors){let n=0;for(let u=-1;u<2;u++)for(let w=-1;w<2;w++)n+=seen[at(x+u*.25,z+w*.25)];check(n>1,'door of '+o.id+' is open at '+[x,z])}
   }
   // What stands in the rooms: each thing breaks where it is hit, falls and
   // comes to rest, the lamps go out, and a new start puts all of it back.
   {
    const R=world.rooms,house=R.houses[0],near=house.rooms.find(r=>r.kind==='lab'),find=id=>near.items.find(o=>o.id===id),from=new V3(near.rect[0]+1,1.6,near.rect[3]-.6),feet=new V3(...[near.rect[0]+1,.07,near.rect[3]-.6]),run=n=>{for(let i=0;i<n;i++)R.update(.033,from,get().cam,feet)}
    world.rooms.reset();run(40);check(R.state().home==='cse'&&R.state().items>3500,'rooms are furnished '+R.state().items)
    const fire=(it,n=1)=>{for(let i=0;i<n;i++){const c=it.bodies?it.bodies[0].p:it.centre,d=c.clone().sub(from),l=d.length();d.normalize();R.shot(from,d,l+1,1.2);run(4)}}
    const screen=find('monitor'),lamp=find('tube'),chair=find('officechair'),before=R.state().touched
    fire(screen,4);check(R.state().touched>before,'a screen is hit');fire(lamp,2);run(20);check(lamp.hits>0||lamp.burst,'a tube is hit');fire(chair,3)
    R.blast(new V3((near.rect[0]+near.rect[2])/2,.3,(near.rect[1]+near.rect[3])/2),5);check(R.state().awake>12,'a blast throws the room about '+R.state().awake)
    for(let i=0;i<900&&R.state().awake;i++)run(1);check(R.state().awake<6,'things come to rest, still awake '+R.state().awake)
    check([...near.items].every(o=>!o.bodies||o.bodies.every(b=>Number.isFinite(b.p.y)&&b.p.y>-.2&&b.p.y<3.3)),'nothing falls through the floor')
    R.reset();run(20);check(!R.state().touched&&!R.state().awake&&near.items.every(o=>!o.bodies&&!o.holes),'the room is whole again')
   }
   // Shots outside bring the guards out of the building, and the freed
   // students find their own way out of it.
   for(const [i,m] of quest.missions.entries()){
    quest.begin(i);const inside=([x,z])=>spots[i].cuts.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d),within=quest.foes.filter(o=>inside([o.x,o.z]));check(within.length>=3&&inside(m.hold)&&within.some(o=>o.keep),'guards inside '+m.id+' '+within.length)
    const gate=quest.here.gate;eye.set(m.start[0],1.72,m.start[1]);for(const o of quest.foes.filter(o=>!within.includes(o)))quest.wound({who:o,part:'head',joint:0},new V3(o.x,1.6,o.z),new V3(0,0,-1))
    let out=0;for(let k=0;k<600&&!out;k++){quest.health=1;quest.update(.05,0,false);out=within.filter(o=>!inside([o.x,o.z])).length}check(out>0,'guards rush out of '+m.id)
    for(const o of quest.foes)if(!o.dead)quest.wound({who:o,part:'head',joint:0},new V3(o.x,1.6,o.z),new V3(0,0,-1));check(quest.phase==='free','clear '+m.id)
    eye.set(quest.held[0].x+.8,1.72,quest.held[0].z);for(let k=0;k<100;k++)quest.update(.03,0,true);check(quest.phase==='freed','freed '+m.id)
    for(let k=0;k<900;k++)quest.update(.05,0,false);check(quest.held.every(o=>!inside([o.x,o.z])),'students leave '+m.id+' '+quest.held.map(o=>[o.x.toFixed(1),o.z.toFixed(1)]).join(' ')+' gate '+gate)
   }
   // One guard who knows is enough: all of them come for the player, also
   // one who is shut in and cannot walk out.
   for(const [i,m] of quest.missions.entries()){
    quest.begin(i);eye.set(quest.here.gate[0],1.72,quest.here.gate[1]);const met=new Set(),shut=quest.foes.at(-1),walls=[[.9,0,.1,1],[-.9,0,.1,1],[0,.9,1,.1],[0,-.9,1,.1]].map(([u,w,a,b])=>({min:new V3(shut.x+u-a,0,shut.z+w-b),max:new V3(shut.x+u+a,1.9,shut.z+w+b)}))
    world.blockers.push(...walls);quest.wound({who:quest.foes[0],part:'leg',joint:9},new V3(quest.foes[0].x,.5,quest.foes[0].z),new V3(0,0,-1))
    check(quest.alert&&quest.foes.every(o=>o.state==='fight'),'all alarmed at '+m.id)
    for(let k=0;k<1000&&met.size<quest.foes.length;k++){quest.health=2;quest.events.length=0;quest.update(.05,0,false);for(const o of quest.foes)if(o.seen)met.add(o)}
    check(met.size===quest.foes.length,'every guard comes at '+m.id+' '+met.size+' of '+quest.foes.length);for(const b of walls)world.blockers.splice(world.blockers.indexOf(b),1)
   }
   quest.begin(0);const whole3=world.blockers.length
   for(let k=0;k<10;k++){const a=k*.63,d=new V3(Math.cos(a),0,Math.sin(a)),o=new V3(quest.here.hold[0],1.5,quest.here.hold[1]),h=world.ballistics.solidHit(o,d,16);if(h)get().rubble.bomb(h.point,h.normal,{h})}
   check(world.blockers.length<whole3,'walls blown open');quest.health=0;step(.03);if(get().state!=='failed')quest.events.push('down');step(.03)
   click('resume');step(.03);check(world.blockers.length===whole3&&[...quest.foes,...quest.held].every(o=>free(new V3(o.x,1.72,o.z),.3)),'nobody stands in a wall after a new try')
   check(get().state==='run'&&quest.health===2&&quest.foes.every(o=>!o.dead),'mission restarts')
   // Health starts at 200% and nothing gives it back during a building.
   check(el('lifeText').textContent==='200%','health reads '+el('lifeText').textContent)
   const end=new V3(0,0,-1),fell=o=>quest.wound({who:o,part:'head',joint:0},new V3(o.x,1.6,o.z),end)
   // The last guard falls in slow motion, and the blow lands with the bullet.
   const scene2=(skip)=>{
    quest.begin(0);const all=quest.foes,last=all[2];for(const o of all)if(o!==last&&o!==all[3])fell(o)
    const {free,world,look,fireOnce,film}=get(),aim=o=>{const to=o.world[1].clone().lerp(o.world[2],.5);to.y-=.12;for(let r=9;r>3;r--)for(let k=0;k<24;k++){const v=new V3(o.x+Math.sin(k*.2618)*r,1.72,o.z+Math.cos(k*.2618)*r),d=to.clone().sub(v),n=d.length();d.normalize();if(!free(v,.4)||world.ballistics.solidHit(v,d,n))continue;eye.copy(v);look(Math.atan2(-d.x,-d.z),Math.asin(d.y));get().cam.rotation.set(Math.asin(d.y),Math.atan2(-d.x,-d.z),0,'YXZ');get().cam.updateMatrixWorld();return}}
    all[3].hp=1;aim(all[3]);fireOnce();check(all[3].dead&&!film.on,'no slow motion while a guard stands')
    last.hp=100;aim(last);fireOnce();check(!last.dead&&!film.on&&last.hp<100,'a wound alone is not filmed '+last.hp)
    last.hp=1;aim(last);const stood=eye.clone(),health=quest.health;fireOnce();check(film.on&&!last.dead&&document.body.classList.contains('film'),'slow motion starts')
    let n=0;for(;film.on&&n<400;n++){step(.03);if(n===8)check(!last.dead,'the bullet is still flying');if(skip&&n===20)press('Space',true),press('Space',false)}
    check(last.dead&&quest.phase==='free'&&quest.kills>0,'the last guard fell');check(eye.distanceTo(stood)<.3&&!document.body.classList.contains('film'),'player stands where they stood '+eye.distanceTo(stood));check(quest.health===health,'nobody hurt meanwhile')
    return n
   }
   const whole=scene2(false),short=scene2(true);check(whole>100&&whole<260&&short<40,'slow motion lasts '+whole+', skipped '+short)
   quest.health=1.2;for(let i=0;i<400;i++)quest.update(.05,0,false);check(quest.health===1.2,'health stays lost '+quest.health);step(.03);check(el('lifeText').textContent==='120%','health reads '+el('lifeText').textContent)
  click('pause');click('back');click('play');step(.03);check(!quest.active&&el('quest').hidden,'free roam has no mission')
  }
  // Running: speed builds up, breath runs out, and momentum carries on.
  const pace=()=>Math.hypot(get().vx,get().vz),go=(x,z)=>{p.set(x,1.72,z)}
  go(-20,20);wait(2);key('KeyW');for(const c of ['ArrowLeft','ArrowRight'])key(c,false)
  get().step(.02);const first=pace();check(first>.2&&first<3,'speed builds up '+first)
  // The gun has weight: it trails a turn, leans into a side step, kicks up
  // with a shot and always comes back to rest.
  {
   key('KeyW',false);key('Digit1');wait(40);const {heft,weigh,look}=get(),rest=()=>{for(let i=0;i<240;i++)weigh(1/60,1);return heft.every(x=>Math.abs(x)<.006)}
   const {yaw,pitch}=get();go(-20,20);get().step(.02);check(rest(),'gun at rest '+[...heft])
   look(yaw+.5,pitch);weigh(1/60,1);for(let i=0;i<5;i++)weigh(1/60,1);check(heft[4]<-.02&&heft[4]>=-.2001,'gun trails a turn '+heft[4]);check(rest(),'gun catches up');look(yaw,pitch);check(rest(),'gun turns back')
   key('KeyD');for(let i=0;i<30;i++){get().step(1/60);weigh(1/60,1)}check(heft[5]<-.02,'gun leans into a side step '+heft[5]);key('KeyD',false);for(let i=0;i<60;i++)get().step(1/60);check(rest(),'gun upright again')
   get().fireOnce();weigh(1/60,1);weigh(1/60,1);check(heft[3]>.008,'shot kicks '+heft[3]);weigh(5,1);check(heft.every(Number.isFinite),'a long frame is harmless');check(rest(),'kick settles')
   const {arm}=get(),made=arm.root.userData.arms;check(made.length===3&&made.every(o=>arm.groups[o.name])&&made.some(o=>o.pull),'two hands and a free one');get().picture(0);key('KeyW');wait(2)
  }
  let jog=0,sprint=0
  for(let i=0;i<20;i++){go(-20,20);get().step(.04)}jog=pace()
  key('ShiftLeft');for(let i=0;i<60;i++){go(-20,20);get().step(.04)}sprint=pace()
  check(jog>4.5&&jog<5.5&&sprint>8.3&&sprint<9.5&&get().stamina<1,'walk '+jog+', run '+sprint)
  hold(true);for(let i=0;i<20;i++){go(-20,20);get().step(.04)}check(pace()<6,'firing slows to a walk');hold(false)
  for(let i=0;i<520;i++){go(-20,20);get().step(.04)}check(get().stamina<.6,'breath runs out')
  key('KeyW',false);key('ShiftLeft',false);go(-20,20);get().step(.04);check(pace()>1,'momentum');wait(60);check(pace()===0,'comes to rest')
  return 'player fell after '+window.fellAfter+' s; West Hall Road, food court, campus map, gate tower and three-bus garage, 30 walking routes, 30660 source timestamps across 59 parts, 82 viewpoints, relocated Heat Engine Lab, lab gardens and planted pond banks, Academic Building 5 and its courtyard, Zia Hall, URP and relocated water tower, east-facing CE Lab gate and Civil link, 50-site distances, ten-storey East Block and both CME groves, unified ME, west administration return and pondside tower, twin EEE gates, CME courtyard, gallery and reflective pond, Low CG Chottor benches and paths, 20224 guided walk frames, timed traffic, CSE walk, tour activity, parking, construction frontage, routes, memorial steps, cafeteria steps and bank staircase, moving shuttle, leaf animation, controls, free flight, jump, pause, shooting, reload, loss, restart and all 3 waves passed.'
 },{times,filmPTS,trees:[...labTrees,...bankTrees,...cmeTrees,...soilTrees,...lawnTrees,...officeTrees,...garageTrees],lawnTrees,officeTrees,
  field:Array.from({length:30},(_,i)=>-333-i*3).map(z=>[z,centralField.west+2,fieldEast(z)-2]),shop:fittingShop,sports:sportsCentre,tong:adda,drive:adminDrive,fences:[towerFence,eastFence,westFence]}))
 if(errors.length)throw errors[0]
}finally{await browser.close()}
