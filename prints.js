import * as T from 'three'
import {sets} from './paints.js'
// Textures whose pictures are painted by workers while the campus is built.
// They can be used at once and fill up later: wait for `painted` before
// drawing with them. Without workers everything is painted right here.
const textures=new Map(),images=new Map(),finished=new Set()
let settle
export const painted=new Promise(done=>{settle=done})
export const has=set=>finished.has(set)
export function print(name,color=true){
 let t=textures.get(name)
 if(!t){textures.set(name,t=new T.Texture());t.anisotropy=4;if(color)t.colorSpace=T.SRGBColorSpace;fill(name)}
 return t
}
function fill(name){
 const t=textures.get(name),i=images.get(name);if(!t||!i)return
 t.image=i;t.flipY=i instanceof HTMLCanvasElement;t.needsUpdate=true
}
function store(set,list){
 if(finished.has(set))return
 finished.add(set);for(const [name,image] of list){images.set(name,image);fill(name)}
 if(finished.size===Object.keys(sets).length)settle()
}
function here(){
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 for(const [set,paint] of Object.entries(sets))if(!finished.has(set)){
  const list=[];paint((name,w,h,draw)=>{const c=canvas(w,h);draw(c.getContext('2d',{willReadFrequently:true}),w,h);list.push([name,c])},size=>canvas(size,size));store(set,list)
 }
}
// Takes over the workers that index.html has started (see build.mjs). The
// result tells the name of the graphics driver once the card is awake (null:
// ask on the page itself), or is null when there are no workers.
export function prepare(){
 const {crew}=window
 if(!crew){here();return null}
 return new Promise(done=>{
  const fail=()=>{done(null);here()}
  for(const {w,mail,job} of crew){
   const read=d=>{if(d.failed)fail();else if(d.set)store(d.set,d.images.map(([name,w,h,bytes])=>[name,new ImageData(new Uint8ClampedArray(bytes),w,h)]));else done(d.driver)}
   w.onerror=fail;w.onmessage=e=>read(e.data);mail.splice(0).forEach(read)
   if(job!=='wake')painted.then(()=>w.terminate())
  }
 })
}
