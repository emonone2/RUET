// Draws the pictures that ship with the page: the guns of the selection bar
// and the campus behind the menu while the game loads. Run it after changing a
// gun or the first menu view, then build. Needs a Chromium with WebGL 2.
import {chromium} from 'playwright-core'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {bundle} from './build.mjs'
const js=(await bundle({stdin:{contents:read('game.js','utf8')+'\nwindow.inspectGame=()=>({store,renderer,arms,armSky,glint})',resolveDir:process.cwd()}})).outputFiles[0].text
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--use-angle=d3d11']})
const page=await browser.newPage({viewport:{width:1280,height:720}})
const html=read('docs/index.html','utf8'),tag='<script type="text/plain" id="game">',at=html.indexOf(tag)+tag.length,rest=html.slice(html.indexOf('</script>',at))
await page.route('**/*',r=>r.fulfill({body:html.slice(0,at)+js.replace(/<\/script/g,'<\\/script')+rest,contentType:'text/html; charset=utf-8'}))
await page.goto('http://bake.local/');await page.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:60000})
const webp=(url,w,h,quality)=>page.evaluate(async([url,w,h,q])=>{const i=new Image();i.src=url;await i.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);return c.toDataURL('image/webp',q)},[url,w,h,quality])
const save=(file,url)=>write('art/'+file,Buffer.from(url.split(',')[1],'base64'))
const guns=await page.evaluate(()=>{const {store,renderer,arms,armSky,glint}=inspectGame()
 // Plain light, with the gun held still at the origin.
 store.rack.position.set(0,0,0);store.rack.rotation.set(0,0,0);armSky.intensity=1.81;glint.intensity=2.04;arms.environmentIntensity=1;arms.environmentRotation.y=0;store.lit.intensity=0
 return store.portraits(renderer,arms)})
// `node bake.mjs 6` draws the guns from the seventh on and nothing else.
const first=+process.argv[2]||0
for(const [i,g] of guns.entries())if(i>=first)save('gun-'+i+'.webp',await webp(g,280,120,.86))
if(!first){await page.addStyleTag({content:'body>*:not(#scene){display:none!important}'});await page.waitForTimeout(700)
save('campus.webp',await webp('data:image/png;base64,'+(await page.screenshot()).toString('base64'),1280,720,.5))}
await browser.close()
