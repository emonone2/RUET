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
  [/const program = setProgram\( camera, scene, geometry, material, object \);/,'$&\nif(program===null)return;']
 ]){
  if(contents.match(new RegExp(a,'g'))?.length!==1)throw Error('three.js has changed: '+a)
  contents=contents.replace(a,b)
 }
 return {contents,loader:'js'}
})}}
export const bundle=(entry,minify=true)=>build({...entry,plugins:[patient],bundle:true,minify,write:false,legalComments:'inline'})
const result=await bundle({entryPoints:['game.js']})
// Let the menu reach the screen before the game takes the processor.
const later=js=>'(()=>{if(window.leaving)return;let on;const go=()=>{if(on)return;on=1;setTimeout(()=>{'+js+'\n})};try{new PerformanceObserver(go).observe({type:"paint",buffered:true})}catch{}setTimeout(go,document.hidden?50:1500)})()'
const licenses=['three/LICENSE',...fonts.map(([,pkg])=>'@fontsource/'+pkg+'/LICENSE')].map(f=>read('node_modules/'+f,'utf8')).join('\n')
mkdirSync('docs',{recursive:true})
// Pictures travel inside the page, so it stays a single file.
const art=text=>text.replace(/art\/([\w-]+)\.(webp|png)/g,(f,name,type)=>'data:image/'+type+';base64,'+read(f).toString('base64'))
writeFileSync('docs/index.html',art(read('index.html','utf8')).replace('/*CSS*/',()=>art(read('style.css','utf8'))).replace('/*FONTS*/',()=>faces).replace('/*JS*/',()=>later(result.outputFiles[0].text))+'<!--\n'+licenses+'\n-->')
writeFileSync('docs/phone.html',art(read('phone.html','utf8')))
