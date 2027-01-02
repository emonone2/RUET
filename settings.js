// Player settings, kept between visits. A quality preset fills in the separate
// graphics values, and changing one of those afterwards makes it a custom mix.
export const presets={
 low:{pixels:900000,ratio:1,samples:0,taps:12,shadow:1024,range:.7,ao:false,effects:false,particles:.35},
 medium:{pixels:1620000,ratio:1.25,samples:0,taps:18,shadow:2048,range:.9,ao:true,effects:true,particles:.6},
 high:{pixels:2920000,ratio:1.85,samples:4,taps:24,shadow:3072,range:1,ao:true,effects:true,particles:1},
 max:{pixels:5200000,ratio:2,samples:4,taps:32,shadow:4096,range:1.35,ao:true,effects:true,particles:1.4},
 // Ultra draws more pixels than the screen shows and scales them down.
 ultra:{pixels:6400000,ratio:3,oversample:1.3,samples:4,taps:36,shadow:6144,range:1.6,ao:true,effects:true,particles:2}
}
export const levels=Object.keys(presets)
const defaults={
 quality:'auto',scale:100,shadows:'on',ao:'on',effects:'on',distance:100,particles:'on',fps:'off',
 time:'evening',look:1,weather:'clear',cinematic:'on',
 fov:0,sensitivity:100,invert:'off',ammo:'unlimited',shake:'on',gun:0,rack:2,
 volume:80,music:55
}
const key='ruet-skyguard'
function read(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
const stored=read()
// Evening became the opening light; visits saved before that move over once.
if(!stored.look)delete stored.time
// The first two guns left the rack; the one in hand keeps its place.
if(!stored.rack&&stored.gun)stored.gun-=2
export const fresh=!stored.quality
export const settings={...defaults}
for(const [name,value] of Object.entries(stored))
 if(name in defaults&&typeof value===typeof defaults[name])settings[name]=value
if(settings.quality!=='auto'&&!presets[settings.quality])settings.quality='auto'
settings.gun=Math.max(0,Math.min(6,Math.round(settings.gun)))
export function save(){try{localStorage.setItem(key,JSON.stringify(settings))}catch{}}
export const graphics=['scale','shadows','ao','effects','distance','particles']
export function reset(){
 Object.assign(settings,defaults)
}
// Values used by the renderer. `device` is the level chosen for this machine.
export function profile(device){
 const p=presets[settings.quality==='auto'?device:settings.quality],on=name=>settings[name]==='on'
 return {...p,scale:settings.scale/100,range:p.range*settings.distance/100,shadows:on('shadows'),
  ao:on('ao'),effects:on('effects'),particles:on('particles')?p.particles:0}
}
