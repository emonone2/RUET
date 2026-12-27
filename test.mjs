// Run the real simulation with a fixed time step, without waiting for a GPU
// presentation on every tick. No test hooks are included in the shipping HTML.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const bundle=await build({stdin:{contents:read('game.js')+`
 window.inspectGame=()=>({step,world,scene,worldCamera,enemies,ammo,hp,state,points,wave,reload,alt,fire,tour,free})
`,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:true})
 const errors=[];page.on('pageerror',e=>errors.push(e))
 await page.evaluate(()=>{window.requestAnimationFrame=f=>window.draw=f;Math.random=(()=>{let x=107;return ()=>((x=x*16807%2147483647)/2147483647)})()})
 await page.setContent(read('index.html').replace('/*CSS*/',()=>read('style.css')).replace('/*JS*/',()=>bundle.outputFiles[0].text))
 await page.waitForFunction(()=>typeof window.draw==='function',null,{polling:100,timeout:60000})
 console.log(await page.evaluate(()=>{
  const check=(pass,message)=>{if(!pass)throw Error(message)}
  const get=window.inspectGame, el=id=>document.getElementById(id), click=id=>el(id).click()
  const wait=n=>{for(let i=0;i<n;i++)get().step(.04)}
  function key(code,on=true){document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))}
  function ceaseFire(){window.dispatchEvent(new PointerEvent('pointerup',{pointerType:'mouse'}))}
  click('guide');check(get().state==='guide','controls');click('resume')
  click('openMap')
  check(get().state==='map'&&el('stops').children.length>=21,'campus directory')
  const visited=new Set()
  for(const btn of el('stops').children){
   btn.click();wait(1)
   const {worldCamera:p,free,state,tour}=get()
   check(state==='run'&&tour&&free(p,.36,true),'obstructed camera at '+btn.textContent)
   visited.add(p.toArray().join('/'))
   key('KeyM')
  }
  check(visited.size===el('stops').children.length,'distinct camera views')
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
  const canWalk=(x,z)=>get().free({x,y:1.72,z},.37,false)
  check(!canWalk(-21,-155)&&canWalk(41,-111),'pond relocated')
  check(!canWalk(-59,-110)&&!canWalk(80,-147),'academic wing collision')
  for(let z=-87;z>=-250;z--)check(canWalk(0,z),'central road blocked at '+z)
  for(let z=-87;z>=-249;z--)check(canWalk(58,z),'lab road blocked at '+z)
  for(let z=-255;z>=-388;z--)check(canWalk(9,z),'residential road blocked at '+z)
  key('Space');wait(5);check(get().alt>.1,'jump')
  click('pause');const pos=p.clone();wait(60);check(p.equals(pos)&&get().state==='pause','pause')
  click('resume');wait(4)
  el('scene').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',button:0}))
  wait(1);ceaseFire();check(get().ammo===23,'fire')
  key('KeyR');wait(40);check(get().ammo===24,'reload')
  wait(1000);check(get().hp===0&&get().state==='end','loss')
  click('resume');wait(1);check(get().hp===100&&get().wave===1,'retry')
  // Track visible drones using the arrow keys, exercising the normal hit tests.
  let ry=.015,rx=.103
  for(let i=0;i<5500&&get().state==='run';i++){
   let e=get().enemies[0]
   let x=0,y=0
   if(e){
    const d=e.m.position.clone().sub(p)
    const dy=Math.atan2(-d.x,-d.z)-ry,dx=Math.atan2(d.y,Math.hypot(d.x,d.z))-rx
    x=Math.atan2(Math.sin(dy),Math.cos(dy));y=dx
   }
   // Small steps for precise keyboard aiming.
   const delta=.008,angle=720*.0045*delta
   key('ArrowLeft',x>angle/2);key('ArrowRight',x<-angle/2)
   key('ArrowUp',y>angle/2);key('ArrowDown',y<-angle/2)
   if(Math.abs(x)>angle/2)ry+=Math.sign(x)*angle
   if(Math.abs(y)>angle/2)rx+=Math.sign(y)*angle
   if(e&&Math.abs(x)<.038&&Math.abs(y)<.038){
    if(!get().fire)el('scene').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',button:0}))
   }else ceaseFire()
   get().step(delta)
  }
  check(get().state==='end'&&get().points===1200,'wave completion, score '+get().points)
  return 'Campus map, viewpoints, routes, memorial steps, moving shuttle, leaf animation, controls, free flight, jump, pause, shooting, reload, loss, restart and all 3 waves passed.'
 }))
 if(errors.length)throw errors[0]
}finally{await browser.close()}
