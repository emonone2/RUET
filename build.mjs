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
const result=await build({entryPoints:['game.js'],bundle:true,minify:true,write:false,legalComments:'inline'})
const licenses=['three/LICENSE',...fonts.map(([,pkg])=>'@fontsource/'+pkg+'/LICENSE')].map(f=>read('node_modules/'+f,'utf8')).join('\n')
mkdirSync('docs',{recursive:true})
writeFileSync('docs/index.html',read('index.html','utf8').replace('/*CSS*/',()=>faces+read('style.css','utf8')).replace('/*JS*/',()=>result.outputFiles[0].text)+'<!--\n'+licenses+'\n-->')
