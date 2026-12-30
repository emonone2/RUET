// Run the real simulation with a fixed time step, without waiting for a GPU
// presentation on every tick. No test hooks are included in the shipping HTML.
import assert from 'node:assert/strict'
import {buildings,roads,landmarks,atlasBounds,cmeTrees,labTrees,bankTrees,pond} from './layout.js'
import {gateTowerHeight} from './west-approach.js'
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
assert.ok(-43<siteX('FOOD COURT')&&siteX('FOOD COURT')<siteX('CENTRAL LIBRARY'))
for(const name of ['STUDENT SHOPS','TINSHED HALL','TINSHED ANNEX','SHAHID ABDUL HAMID HALL','ZIA HALL'])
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
for(const [x,step] of [[-97,0],[-98.2,1],[-98.8,2],[-99.5,3]])
 assert.equal(gateTowerHeight(x,-44),.129*step)
assert.equal(gateTowerHeight(-99.5,-49),0)
assert.ok(tower[1]<-43&&garage[1]<-43&&tower[1]+tower[3]/2<garage[1]-garage[3]/2)
assert.ok(hasLane(-43,-33.6,-43,-65))
assert.ok(roads.some(([x,z,u,v,w])=>x===-20&&z===-36.2&&u===-43&&v===-33.6&&w>=6))

assert.equal(buildings.filter(b=>b[0]==='ME & METROLOGY').length,1)
assert.ok(!buildings.some(b=>b[0]==='NEW BLOCK'))
assert.deepEqual(buildings.find(b=>b[0]==='ACADEMIC TOWER').slice(1),[-21,-109,23,19,9,'tower'])
assert.deepEqual(buildings.filter(b=>b[6]==='heat'),[['HEAT ENGINE LAB',21.25,-182.4,26,7.6,2,'heat']])
assert.ok(!landmarks.some(([name])=>name==='LAB ANNEX'||name==='GCE & MTE'))
assert.ok(labTrees.filter(([x,z])=>x>17&&x<43&&Math.abs(z+207)<3.8).length>=5)
assert.ok(labTrees.filter(([x,z])=>Math.abs(x-43)<8.5&&Math.abs(z+183.8)<8).length>=6)
for(const [x,z] of bankTrees)assert.ok(((x-pond.x)/pond.rx)**2+((z-pond.z)/pond.rz)**2>1)
assert.deepEqual(buildings.filter(b=>b[1]>64&&b[2]<-165&&b[2]>-223),
 [['EAST BLOCK',80.75,-194.25,31.5,49.5,10,'eastBlock']])
assert.ok(!landmarks.some(([name])=>['EAST CONSTRUCTION','ELECTRICAL MACHINES','ELECTRICAL MEASUREMENTS'].includes(name)))
assert.ok(cmeTrees.filter(([,z])=>z< -155).length>=10&&cmeTrees.filter(([,z])=>z> -150).length>=10)
const read=f=>readFileSync(f,'utf8')
const bundle=await build({stdin:{contents:read('game.js')+`
 window.inspectGame=()=>({step,world,scene,worldCamera,enemies,ammo,hp,state,points,wave,reload,alt,fire,tour,free,walk,walkTime,pitch,yaw,limit})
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
 await page.evaluate(()=>{window.requestAnimationFrame=f=>window.draw=f;Math.random=(()=>{let x=107;return ()=>((x=x*16807%2147483647)/2147483647)})()})
 await page.setContent(read('index.html').replace('/*CSS*/',()=>read('style.css')).replace('/*JS*/',()=>bundle.outputFiles[0].text))
 await page.waitForFunction(()=>typeof window.draw==='function',null,{polling:100,timeout:60000})
 console.log(await page.evaluate(({times,filmPTS,trees})=>{
  const check=(pass,message)=>{if(!pass)throw Error(message)}
  const get=window.inspectGame, el=id=>document.getElementById(id), click=id=>el(id).click()
  const wait=n=>{for(let i=0;i<n;i++)get().step(.04)}
  function key(code,on=true){document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))}
  function ceaseFire(){window.dispatchEvent(new PointerEvent('pointerup',{pointerType:'mouse'}))}
  click('guide');check(get().state==='guide','controls');click('resume')
  click('openMap')
  check(get().state==='map'&&el('stops').children.length===79,'campus directory')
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
  check(!el('measurePanel').hidden&&el('siteA').options.length===51&&el('bearing').textContent.startsWith('পশ্চিম'),'CME to pond')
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
  check(pond?.isReflector && pond.scale.x===14.5 && pond.position.z===-155,'pond surface')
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
  check(get().walkTime>0&&el('seat').hidden&&viewer.x<0,'return to Gate Walk')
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
   const id=Number(String(clip).replace('.','')),auto=scene.getObjectByName('Passing auto'),mini=scene.getObjectByName('Library minibus')
   world.cull(worldCamera,0,true,id,3)
   check(mini.visible===(id===3),'minibus follows the library clip')
   world.cull(worldCamera,0,true,id,id===1?36:id===22?35:id===21?26:id===4?2:8)
   check(auto.visible===(id!==6),'timed auto on walk '+stop)
   if([1,21,22].includes(id))check(auto.position.x< -40&&auto.position.x> -52,'hall traffic '+id)
   if(id===4){
    world.cull(worldCamera,0,true,id,56.4)
    check(auto.visible,'second passing auto')
    world.cull(worldCamera,0,true,id,110)
    check(mini.visible&&mini.position.z< -180,'CME approach minibus')
    const crowd=scene.getObjectByName('Campus life')
    for(const m of crowd.children)check(m.count<=m.instanceMatrix.count,'traffic pool capacity')
   }
   world.cull(worldCamera,0,false,id,8)
   check(!mini.visible&&!auto.visible,'no tour traffic during combat')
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
   check(scene.getObjectByName('Passing auto').visible,'auto on '+clip)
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
  const life=get().scene.getObjectByName('Campus life')
  get().world.cull(get().worldCamera,1,true)
  const before=life.children[0].instanceMatrix.array[12]
  get().world.cull(get().worldCamera,2,true)
  check(life.visible&&life.children[0].count>0&&before!==life.children[0].instanceMatrix.array[12],'tour animation')
  get().world.cull(get().worldCamera,3,false)
  check(!life.visible,'no people during combat')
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
  const shuttle=scene.getObjectByName('Highway shuttle')
  const panes=object=>object.children.filter(m=>m.material?.name==='Vehicle glazing')
  const shared=panes(shuttle)[0]?.material
  check(shared&&panes(scene.getObjectByName('Library minibus'))[0]?.material===shared,'moving vehicle glass')
  check(panes(scene).some(m=>m.isInstancedMesh&&m.count>=20&&m.material===shared),'parked vehicle glass')
  for(const [x,z] of [[70,-82],[58,-143],[5,-16],[0,-154],[-47,-367]]){
   for(let i=0;i<=12;i++){
    world.cull(walk.clone().set(x,1.72,z),i*2.51,true)
    for(const m of life.children)check(m.count<=m.instanceMatrix.count,'campus life buffer capacity')
   }
  }
  const leaves=scene.getObjectByName('Falling leaves')
  world.cull(walk,1)
  const busX=shuttle.position.x,leafY=leaves.instanceMatrix.array[13]
  world.cull(walk,2)
  check(shuttle.visible&&shuttle.position.x>busX&&shuttle.position.z>29.5,'shuttle in outer lane')
  check(leaves.visible&&leaves.instanceMatrix.array[13]!==leafY,'leaf animation')
  key('KeyM')
  el('stops').children[1].click();wait(1)
  const p=get().worldCamera,z=p.z,y=p.y
  key('KeyW');key('Space');wait(30);key('KeyW',false);key('Space',false)
  check(p.z<z-10&&p.y>y+10,'flight movement')
  click('pause');click('back');click('play');wait(2)
  check(get().enemies.length===3&&get().ammo===24,'first wave')
  check(el('seat').hidden,'no seat prompt during combat')
  const canWalk=(x,z)=>get().free({x,y:1.72,z},.37,false)
  for(const [x,z] of [[11.4,-10],[15.6,-10],[13.5,-12.1],[13.5,-7.9],[11.6,-6.65],[11.36,-13.32]])
   check(!canWalk(x,z),'missing Low CG Chottor seat or tree '+[x,z])
  for(let t=0;t<=2.5;t+=.025)for(let s of [-1,1])for(let d of [-1,1])
   check(canWalk(13.5+t*s,-10+t*d),'bench corner blocked '+[s,d,t])
  for(let z=-5;z>=-17;z-=.25)check(canWalk(10,z),'gate footway blocked '+z)
  check(!canWalk(-21,-155)&&canWalk(-4,-155),'pond and landing')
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
  check(!canWalk(-59,-145)&&!canWalk(-59,-163)&&!canWalk(-68,-154),'CE lab wings and west block')
  check(!canWalk(-60.7,-154),'Civil round planter')
  for(let x=-40;x>=-64;x-=.25)for(const dz of [-1.26,0,1.26])
   if(dz||Math.abs(x+60.7)>1)check(canWalk(x,-154+dz),'pond-side CE gate blocked '+[x,dz])
  for(let floor=0;floor<5;floor++)for(const [x,z] of [[-69,-133],[-69,-155],[-110,-171]])
   check(!get().free({x,y:1.65+floor*3.52,z},.32,true),'Civil floors '+[floor,x,z])
  for(let x=-93;x>=-123;x-=.25)for(const dz of [-1.45,0,1.45])
   check(canWalk(x,-149+dz),'passage under Civil gallery '+[x,dz])
  check(!canWalk(-116,-143)&&!canWalk(-102.46,-144.58),'studio room and courtyard bus')
  check(!canWalk(-109.69,-145)&&!canWalk(-98.98,-135.15),'return stair and brick tree pit')
  for(let x=-75;x>=-109;x-=.25)check(canWalk(x,-132),'Architecture entrance '+x)
  for(let z=-142;z>=-165;z-=.25)check(canWalk(-113.92,z),'west colonnade '+z)
  check(!get().free({x:-104,y:5,z:-132},.36,true)&&!get().free({x:-104,y:9,z:-132},.36,true)&&get().free({x:-104,y:12,z:-132},.36,true),'three-storey Architecture portico')
  for(let x=-46;x>=-71;x--)for(let z=-90;z>=-120;z--)check(canWalk(x,z),'former Architecture plot '+[x,z])
  for(let x=-54;x>=-74;x--)for(let z=-20;z>=-39;z--)check(canWalk(x,z),'former tower plot '+[x,z])
  for(let x=-43;x>=-96;x-=.5)check(canWalk(x,-43.6),'tower drive '+x)
  check(!canWalk(-113,-44)&&!canWalk(-64,-64)&&!canWalk(-64,-85)&&!canWalk(-36,-68),'moved tower and administration west wing')
  for(let z=-55;z>=-95;z-=.5)for(const x of [-46,-43,-40])check(canWalk(x,z),'avenue under administration '+[x,z])
  check(!get().free({x:-43,y:6,z:-70},.36,true)&&get().free({x:-43,y:10,z:-70},.36,true),'administration bridge over the avenue')
  check(!canWalk(-82,-60)&&!canWalk(-128,-150),'academic wall and grove')
  // Broad road past Architecture, clear from edge to edge.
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
  check(!canWalk(-6.61,-82)&&!canWalk(-11.13,-82)&&!canWalk(15.85,-44.1),'administration buses')
  for(let x=-16;x<0;x+=.25)check(canWalk(x,-76.2),'foot passage behind buses at '+x)
  for(let z=-87;z>=-250;z--)check(canWalk(0,z),'central road blocked at '+z)
  for(let z=-87;z>=-249;z--)check(canWalk(58+Math.min(0,z+211)*4/42,z),'lab road blocked at '+z)
  // The marked L must be open across both halves, including the bend.
  for(let x=0;x>=-43;x-=.25){
   const z=-36.2+Math.max(0,-20-x)*2.6/23
   for(const dz of [-2.4,0,2.4])check(canWalk(x,z+dz),'gate turn blocked '+[x,z+dz])
  }
  for(let z=-33.6;z>=-88;z-=.25)for(const dx of [-3,0,3])
   check(canWalk(-43+dx,z),'west drive blocked '+[dx,z])
  for(let floor=0;floor<10;floor++)check(!get().free({x:-113,y:2+floor*3.46,z:-44},.3,true),'tower floor '+floor)
  check(canWalk(-99,-44)&&canWalk(-50,-33.6),'tower entry')
  for(const z of [-15.6,-11,-6.4]){
   check(!canWalk(-67,z),'missing parked bus '+z)
   for(let x=-48;x>=-60;x-=.25)check(canWalk(x,z),'garage access '+[x,z])
  }
  // West road, its bend and the straight run back to the gate drive.
  for(let z=-43.6;z>=-88;z-=.5)for(const dx of [-2.4,0,2.4])check(canWalk(-75+dx,z),'west road '+[dx,z])
  for(let x=-75;x<=-43;x+=.5)for(const dz of [-2.4,0,2.4])check(canWalk(x,-43.6+dz),'road to the gate '+[x,dz])
  for(let z=-5;z>=-43;z-=.5)check(canWalk(-49.6,z),'garage road '+z)
  for(let x=-54;x>=-70;x--)for(let z=-48;z>=-60;z--)check(canWalk(x,z),'former garage plot '+[x,z])
  // Tin fence: closed along the line, open at the drive, clear inside.
  for(let z=-49;z>=-70;z-=.5)check(!canWalk(-83.6,z),'gap in tin fence '+z)
  for(let z=-88;z>=-105;z-=.5)check(!canWalk(-93,z),'gap in roadside tin fence '+z)
  for(let z=-72;z>=-86;z-=.5)check(!canWalk(-83.6-(-71-z)*9.4/16,z),'gap in stepped tin fence '+z)
  for(let x=-137;x<=-93;x+=.5)check([...Array(40)].some((_,i)=>!get().free({x,y:1.5,z:-103-i*.35},.2,true)),'gap in slanting fence '+x)
  for(let x=-95;x>=-130;x-=2)for(let z=-93;z>=-100;z--)check(canWalk(x,z),'trees left in the yard '+[x,z])
  check(!canWalk(-88,-35.2)&&!canWalk(-94.5,-27),'fence beside the tower')
  check(!canWalk(-30.2,-262.02)&&!canWalk(-7,-282),'library tree court and library retained')
  check(!canWalk(-28,-277)&&!canWalk(-57,-296),'food counters and student shops moved')
  check(canWalk(-43,-282)&&canWalk(-48,-282),'former residence cleared')
  const flyAt=(x,y,z)=>get().free({x,y,z},.32,true)
  for(const x of [9,20,33])check(!canWalk(x,-182)&&!flyAt(x,6,-182),'Heat Engine Lab '+x)
  for(const x of [9,14,23,33])check(canWalk(x,-177.6),'lab entrance blocked '+x)
  for(const [x,z] of [[21,-207],[32,-207],[38,-208],[39,-184],[43,-183.8],[47,-184]]){
   check(canWalk(x,z),'old lab footprint '+[x,z])
   check(flyAt(x,6,z)&&flyAt(x,14,z),'removed building '+[x,z])
  }
  for(const [x,z] of trees)check(!canWalk(x,z),'missing tree '+[x,z])
  for(let x=-43;x<=0;x+=.25)check(canWalk(x,-193),'pond north road '+x)
  for(let x=14;x<=42;x+=.25)check(canWalk(x,-201.2),'garden path '+x)
  // Sample every storey across both former labs, the old gap and the tower.
  for(let i=0;i<10;i++)for(const x of [75,82.5,91,96])for(let z=-170;z>=-218;z-=.5)
   check(!flyAt(x,(i+.5)*3.22,z),'gap in East Block '+[x,i,z])
  for(const z of [-171,-183.8,-202,-217])check(flyAt(82,33.5,z),'East Block roof height '+z)
  for(let x=58;x<=84;x+=.25)check(canWalk(x,-165),'EEE lane '+x)
  for(let x=58;x<=72.25;x+=.25)check(canWalk(x,-202),'east lobby entrance '+x)
  for(let x=42;x<=58;x+=.25)check(canWalk(x,-161),'CME garden entrance '+x)
  for(let z=-161;z>=-176;z-=.25)check(canWalk(45,z),'CME garden bend '+z)
  // The former slot is solid right up to the shared roof on every floor.
  for(let i=0;i<9;i++)for(let x=10;x<=52;x+=.5)
   check(!flyAt(x,1.69+i*3.38,-98),'ME split at '+[x,i])
  check(flyAt(31,32,-98)&&canWalk(19,-80),'ME roof and front drive')
  for(let x=-33;x<=-5;x+=.5){
   for(let z=-73;z>=-87;z-=.5)check(!flyAt(x,6,z),'administration join '+[x,z])
   if(x<=-15)check(canWalk(x,-82),'drive under west offices '+x)
  }
  for(let z=-82;z>=-98;z-=.25)check(canWalk(-21,z),'tower access '+z)
  check(flyAt(-21,15,-92)&&!flyAt(-21,15,-117),'tower relocated north')
  for(let x=-43;x<=0;x+=.5)check(canWalk(x,-122),'pond south road '+x)
  check(flyAt(-20,17,-215)&&!flyAt(-20,17,-241),'water tank moved to library road')
  check(canWalk(-16.55,-215)&&!canWalk(-16.55,-241),'water tower supports moved')
  check(flyAt(-101,9,-409)&&!flyAt(-94,15,-281)&&flyAt(-94,18,-281),'only five floors at new hall site')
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
  click('pause');const pos=p.clone();wait(60);check(p.equals(pos)&&get().state==='pause','pause')
  click('resume');wait(4)
  el('scene').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',button:0}))
  wait(1);ceaseFire();check(get().ammo===23,'fire')
  key('KeyR');wait(40);check(get().ammo===24,'reload')
  wait(1000);check(get().hp===0&&get().state==='end','loss')
  click('resume');wait(1);check(get().hp===100&&get().wave===1,'retry')
  // Track visible drones using the arrow keys, exercising the normal hit tests.
  let obscured=0
  for(let i=0;i<5500&&get().state==='run';i++){
   // A moving drone may duck behind a gate post. Check the actual sight
   // line and strafe out from behind cover when all remaining targets hide.
   const e=get().enemies.find(({m})=>{
    const d=m.position.clone().sub(p),range=d.length()
    return get().limit(p,d.normalize(),range)>=range
   })
   obscured=(!e&&get().enemies.length)?obscured+1:0
   key('KeyD',obscured>50)
   let x=0,y=0
   if(e){
    const d=e.m.position.clone().sub(p)
    const dy=Math.atan2(-d.x,-d.z)-get().yaw,dx=Math.atan2(d.y,Math.hypot(d.x,d.z))-get().pitch
    x=Math.atan2(Math.sin(dy),Math.cos(dy));y=dx
   }
   // The two axes use different keyboard speeds. Read the actual camera
   // angles each step so vertical tracking errors cannot accumulate.
   const delta=.008,angle=720*.0045*delta,vertical=600*.0045*delta
   key('ArrowLeft',x>angle/2);key('ArrowRight',x<-angle/2)
   key('ArrowUp',y>vertical/2);key('ArrowDown',y<-vertical/2)
   if(e&&Math.abs(x)<.038&&Math.abs(y)<.038){
    if(!get().fire)el('scene').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',button:0}))
   }else ceaseFire()
   get().step(delta)
  }
  check(get().state==='end'&&get().points===1200,'wave completion, score '+get().points+', HP '+get().hp+', state '+get().state)
  return 'West Hall Road, food court, campus map, gate tower and three-bus garage, 30 walking routes, 30660 source timestamps across 59 parts, 79 viewpoints, relocated Heat Engine Lab, lab gardens and planted pond banks, Academic Building 5 and its courtyard, Zia Hall, URP and relocated water tower, east-facing CE Lab gate and Civil link, 51-site distances, ten-storey East Block and both CME groves, unified ME, west administration return and pondside tower, twin EEE gates, CME courtyard, gallery and reflective pond, Low CG Chottor benches and paths, 20224 guided walk frames, timed traffic, CSE walk, tour activity, parking, construction frontage, routes, memorial steps, cafeteria steps and bank staircase, moving shuttle, leaf animation, controls, free flight, jump, pause, shooting, reload, loss, restart and all 3 waves passed.'
 },{times,filmPTS,trees:[...labTrees,...bankTrees,...cmeTrees]}))
 if(errors.length)throw errors[0]
}finally{await browser.close()}
