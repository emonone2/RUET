import {sets} from './paints.js'
// Runs in a worker. One worker wakes the graphics card, which takes seconds
// on a laptop that had it switched off; the others paint the pictures.
let awake
onmessage=({data})=>{
 try{
  if(data==='wake'){
   awake=new OffscreenCanvas(1,1).getContext('webgl2',{powerPreference:'high-performance'})
   const info=awake?.getExtension('WEBGL_debug_renderer_info')
   postMessage({driver:awake?String(info?awake.getParameter(info.UNMASKED_RENDERER_WEBGL):''):null});return
  }
  for(const set of data){
   const images=[]
   sets[set]((name,w,h,draw)=>{
    const c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});draw(g,w,h)
    // Rows run upwards on the graphics card. Plain bytes, turned over here,
    // travel fastest: nothing has to be asked of the card on the way.
    const {data}=g.getImageData(0,0,w,h),rows=new Uint32Array(data.buffer),flipped=new Uint32Array(w*h)
    for(let y=0;y<h;y++)flipped.set(rows.subarray(y*w,y*w+w),(h-1-y)*w)
    images.push([name,w,h,flipped.buffer])
   },size=>new OffscreenCanvas(size,size))
   postMessage({set,images},images.map(i=>i[3]))
  }
 }catch(e){postMessage({failed:String(e)})}
}
