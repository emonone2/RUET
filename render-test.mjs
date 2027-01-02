// Smoke-test the bundled HTML. The simulation test alone cannot catch a GLSL
// compile error or an omitted asset. Run this with a WebGL 2 capable Chromium.
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

const browser=await chromium.launch({
 executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
 args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-rasterization']
})
try{
 const page=await browser.newPage({viewport:{width:960,height:565}})
 const errors=[]
 page.on('console',entry=>{if(entry.type()==='error')errors.push(entry.text())})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{window.requestAnimationFrame=handler=>window.renderNext=handler})
 await page.route('http://campus.test/**',route=>{const f=new URL(route.request().url()).pathname.slice(1);return route.fulfill({contentType:f.endsWith('.bin')?'application/octet-stream':'text/html',body:readFileSync('docs/'+(f.endsWith('.bin')?f:'index.html'))})})
 await page.goto('http://campus.test/',{timeout:120000})
 await page.waitForFunction(()=>window.renderNext||document.getElementById('load').textContent.includes('error'),null,{polling:200,timeout:120000})
 for(let n of [0,5,7,3,2,4,9,15,13,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,42,43,50,51,52,64,65,66,8,40,59,67,10,41,53,68,69,70,11,71,72,44,57,73,46,47,62,74,75,76]){
  if(errors.length)throw Error(errors.join('\n'))
  await page.evaluate(n=>{
   const ui=id=>document.getElementById(id)
   if(n){
    ui(ui('menu').hidden?'tourMap':'openMap').click()
    ui('stops').children[n].click()
   }
   window.renderNext(performance.now())
  },n)
  // Compositing waits for the GPU work and flushes driver diagnostics.
  const path=process.env.RENDER_DIR&&join(process.env.RENDER_DIR,'campus-'+n+'.jpg')
  await page.screenshot({type:'jpeg',quality:94,path,timeout:240000})
  if(errors.length)throw Error(errors.join('\n'))
  console.log('Rendered view',n)
 }
 console.log('Rendered the menu, administration building, architecture building, memorial, auditorium, cafeteria, Low CG Chottor, avenue, CME, pond, library and new street-level stops without browser or shader errors.')
}finally{await browser.close()}
