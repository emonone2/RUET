import {build} from 'esbuild'
import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs'
const fonts=[
 ['Display','barlow-condensed','latin-900-italic'],
 ['UI','barlow','latin-800-normal'],
 ['Text','barlow','latin-600-normal'],
 ['Bangla','noto-sans-bengali','bengali-700-normal']
]
const faces=fonts.map(([name,pkg,file])=>{
 const data=read('node_modules/@fontsource/'+pkg+'/files/'+pkg+'-'+file+'.woff2').toString('base64')
 return '@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+data+') format("woff2")}'
}).join('')
// three.js waits for each new shader in turn. With `renderer.patient` set it
// skips a part whose shader is not ready yet and counts it in `waiting`.
const patient={name:'patient',setup(b){b.onLoad({filter:/three\.module\.js$/},({path})=>{
 let contents=read(path,'utf8')
 for(const [a,b] of [
  [/program = getProgram\( material, scene, object \);\s*\}/,'$&\nif(_this.patient&&!program.isReady()){_this.waiting++;return null}'],
  [/const program = setProgram\( camera, scene, geometry, material, object \);/,'$&\nif(program===null)return;'],
  // What moves is sent anew every frame. Handing the card a fresh buffer keeps
  // it from waiting until the last frame has done with the old one.
  [/gl\.bufferSubData\( bufferType, 0, array \);/,'if(attribute.usage===35048)gl.bufferData(bufferType,array,35048);else $&'],
  // Tiles that share one shape each keep their own list of buffers, so the
  // lists need not be told to the card anew for every tile in every frame.
  [/const state = getBindingState\( geometry, program, material \);/,'const state = getBindingState( geometry, object.isInstancedMesh?{id:program.id+"_"+object.id}:program, material );']
 ]){
  if(contents.match(new RegExp(a,'g'))?.length!==1)throw Error('three.js has changed: '+a)
  contents=contents.replace(a,b)
 }
 return {contents,loader:'js'}
})}}
export const bundle=(entry,minify=true)=>build({...entry,plugins:[patient],loader:{'.mp3':'base64'},bundle:true,minify,write:false,legalComments:'inline'})
const result=await bundle({entryPoints:['game.js']})
// The painters set to work while the rest of the page is still on its way.
// Their results wait in `mail` until the game picks them up (prints.js).
const painter=(await build({entryPoints:['painter.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
const crew='if(!window.leaving&&window.Worker&&window.OffscreenCanvas)try{const u=URL.createObjectURL(new Blob(['+JSON.stringify(painter).replace(/</g,'\\x3c')+'],{type:"text/javascript"}));window.crew=[["ground"],["walls"],["sky"],["metal","earth"],"wake"].map(job=>{const w=new Worker(u),mail=[];w.onmessage=e=>mail.push(e.data);w.onerror=()=>mail.push({failed:1});if(job!=="wake")w.postMessage(job);return {w,mail,job}})}catch{window.crew=null}'
// Let the menu reach the screen before the game takes the processor. The game
// is plain text at first and becomes a script file of its own, which the
// browser reads and compiles beside the page. It starts after the first paint.
const later='(()=>{if(window.leaving)return;let on,play;const go=()=>{on=1;play?.();play=null};window.begin=f=>{play=f;if(on)go()};const paint=()=>{if(on)return;window.crew?.[4].w.postMessage("wake");go()};const s=document.createElement("script");s.src=URL.createObjectURL(new Blob(["begin((function(){",document.getElementById("game").textContent,"}))"],{type:"text/javascript"}));document.body.append(s);try{new PerformanceObserver(paint).observe({type:"paint",buffered:true})}catch{}setTimeout(paint,document.hidden?50:1500)})()'
const licenses=['three/LICENSE',...fonts.map(([,pkg])=>'@fontsource/'+pkg+'/LICENSE')].map(f=>read('node_modules/'+f,'utf8')).join('\n')
mkdirSync('docs',{recursive:true})
// Pictures travel inside the page, so it stays a single file.
const art=text=>text.replace(/art\/([\w-]+)\.(webp|png)/g,(f,name,type)=>'data:image/'+type+';base64,'+read(f).toString('base64'))
writeFileSync('docs/index.html',art(read('index.html','utf8')).replace('/*CSS*/',()=>art(read('style.css','utf8'))).replace('/*FONTS*/',()=>faces).replace('/*CREW*/',()=>crew).replace('/*JS*/',()=>later).replace('<!--GAME-->',()=>'<script type="text/plain" id="game">'+result.outputFiles[0].text+'</script>')+'<!--\n'+licenses+'\n-->')
writeFileSync('docs/phone.html',art(read('phone.html','utf8')))
