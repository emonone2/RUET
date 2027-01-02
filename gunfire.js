import {settings} from './settings.js'
// Recordings of real guns and real window panes, see sounds/README.txt.
import dragon0 from './sounds/dragon-0.mp3'
import dragon1 from './sounds/dragon-1.mp3'
import dragon2 from './sounds/dragon-2.mp3'
import rifle0 from './sounds/rifle-0.mp3'
import rifle1 from './sounds/rifle-1.mp3'
import rifle2 from './sounds/rifle-2.mp3'
import night0 from './sounds/night-0.mp3'
import night1 from './sounds/night-1.mp3'
import carbon0 from './sounds/carbon-0.mp3'
import carbon1 from './sounds/carbon-1.mp3'
import carbon2 from './sounds/carbon-2.mp3'
import storm0 from './sounds/storm-0.mp3'
import storm1 from './sounds/storm-1.mp3'
import gold0 from './sounds/gold-0.mp3'
import gold1 from './sounds/gold-1.mp3'
import glass_break0 from './sounds/glass-break-0.mp3'
import glass_break1 from './sounds/glass-break-1.mp3'
import glass_break2 from './sounds/glass-break-2.mp3'
import glass_break3 from './sounds/glass-break-3.mp3'
import glass_hit0 from './sounds/glass-hit-0.mp3'
import glass_hit1 from './sounds/glass-hit-1.mp3'
import glass_hit2 from './sounds/glass-hit-2.mp3'
import glass_hit3 from './sounds/glass-hit-3.mp3'
import glass_crack0 from './sounds/glass-crack-0.mp3'
import glass_fall0 from './sounds/glass-fall-0.mp3'
import glass_fall1 from './sounds/glass-fall-1.mp3'
import glass_fall2 from './sounds/glass-fall-2.mp3'
import glass_fall3 from './sounds/glass-fall-3.mp3'
import glass_fall4 from './sounds/glass-fall-4.mp3'
import glass_fall5 from './sounds/glass-fall-5.mp3'
import glass_step0 from './sounds/glass-step-0.mp3'
const takes={dragon:[dragon0,dragon1,dragon2],rifle:[rifle0,rifle1,rifle2],night:[night0,night1],carbon:[carbon0,carbon1,carbon2],storm:[storm0,storm1],gold:[gold0,gold1],
 'glass-break':[glass_break0,glass_break1,glass_break2,glass_break3],'glass-hit':[glass_hit0,glass_hit1,glass_hit2,glass_hit3],'glass-crack':[glass_crack0],'glass-fall':[glass_fall0,glass_fall1,glass_fall2,glass_fall3,glass_fall4,glass_fall5],'glass-step':[glass_step0]}
// Voices of the guns: k raises the pitch, `low` and `thump` carry the weight
// (most of a close shot lies under 300 Hz), `crack` is the snap at the front,
// `tail` the seconds of air after it and `mech` the working of the bolt.
const voices={
 gold:{k:.9,crack:.66,body:.85,low:1.15,thump:1.3,from:128,tail:.5,mech:.16,rate:2600},
 dragon:{k:.82,crack:.55,body:.9,low:1.25,thump:1.35,from:112,tail:.5,mech:.15,rate:1900,roar:.3},
 night:{k:1.06,crack:.5,body:.72,low:.95,thump:1.05,from:138,tail:.26,mech:.12,rate:3400,hum:.07},
 storm:{k:.72,crack:.5,body:.95,low:1.35,thump:1.5,from:98,tail:.42,mech:.2,rate:1500,zap:.16},
 rifle:{k:1,crack:.52,body:.82,low:1.05,thump:1.15,from:128,tail:.32,mech:.13,rate:3200}
}
// What is played for glass, and how loud.
const glassy={crack:['glass-hit',.85],split:['glass-crack',1.25],shatter:['glass-break',1.65],tinkle:['glass-fall',1.25],crunch:['glass-step',.5]}
// Rifle, brass and footstep sounds, layered from filtered noise and tones.
export function gunfire(audio){
 const noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const out=audio.createDynamicsCompressor(),level=audio.createGain()
 out.threshold.value=-12;out.connect(level);level.connect(audio.destination)
 // Late, dull reflections from the buildings around.
 const echo=audio.createGain();echo.gain.value=.3
 for(const [time,cut,gain] of [[.11,1500,.5],[.23,900,.36],[.41,600,.22]]){
  const d=audio.createDelay(1),f=audio.createBiquadFilter(),g=audio.createGain()
  d.delayTime.value=time;f.type='lowpass';f.frequency.value=cut;g.gain.value=gain
  echo.connect(d);d.connect(f);f.connect(g);g.connect(out)
 }
 function fade(g,at,vol,time){g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0001,at+time)}
 function hiss(at,type,freq,q,vol,time,to=out){
  const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain()
  s.buffer=noise;f.type=type;f.frequency.value=freq;f.Q.value=q;fade(g,at,vol,time)
  s.connect(f);f.connect(g);g.connect(to);if(to===out&&vol>.25)g.connect(echo)
  s.start(at,Math.random()*.7);s.stop(at+time)
 }
 function tone(at,type,from,end,vol,time,to=out){
  const o=audio.createOscillator(),g=audio.createGain()
  o.type=type;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(end,at+time);fade(g,at,vol,time)
  o.connect(g);g.connect(to);o.start(at);o.stop(at+time)
 }
 function side(pan){const p=audio.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));p.connect(out);return p}
 // The shots have a limiter of their own, so a burst keeps its punch.
 const loud=audio.createDynamicsCompressor();loud.threshold.value=-7;loud.knee.value=5;loud.ratio.value=5;loud.attack.value=.002;loud.release.value=.07;loud.connect(level)
 // Turned into sound while the game goes on; until then a shot is made of noise.
 const ready={},last={}
 if(audio.decodeAudioData)for(const [kind,list] of Object.entries(takes))for(const text of list)try{
  const raw=atob(text),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  audio.decodeAudioData(bytes.buffer).then(b=>(ready[kind]??=[]).push(b)).catch(()=>{})
 }catch{}
 function take(at,kind,vol,pitch,to=loud,from=0){
  const list=ready[kind];if(!list?.length)return null
  // Never the same one twice in a row, and never at quite the same pitch.
  let n=Math.floor(Math.random()*list.length);if(n===last[kind]&&list.length>1)n=(n+1)%list.length;last[kind]=n
  const s=audio.createBufferSource(),g=audio.createGain();s.buffer=list[n];s.playbackRate.value=pitch*(.975+Math.random()*.05);g.gain.value=vol*(.94+Math.random()*.06);s.connect(g);g.connect(to);s.start(at,from);return g
 }
 const motors=[]
 const play=fn=>(...a)=>{level.gain.value=settings.volume/80;if(settings.volume)fn(audio.currentTime+.002,...a)}
 return {
  shot:play((at,kind)=>{
   const v=voices[kind]||voices.rifle,k=v.k*(.95+Math.random()*.1),real=take(at,takes[kind]?kind:'rifle',.95,1)
   if(real){
    // The push of air that a small microphone misses, and the walls around.
    hiss(at+.004,'lowpass',210*k,.8,v.low*.5,.2,loud);tone(at+.002,'sine',v.from*1.3*k,36,v.thump*.34,.15,loud);real.connect(echo)
    if(v.zap)for(let i=0;i<3;i++)hiss(at+.03+Math.random()*.09,'bandpass',3800+Math.random()*3600,7,v.zap*.7,.014)
    return
   }
   // The snap, the body, the blow in the chest and the air that rolls after it.
   hiss(at,'highpass',2700*k,.5,v.crack,.028);hiss(at,'bandpass',1050*k,.6,v.body*.62,.085)
   hiss(at,'bandpass',430*k,.7,v.body,.13);hiss(at,'lowpass',230*k,.8,v.low*1.25,.24)
   tone(at,'sine',v.from*1.5*k,40,v.thump,.16);tone(at,'triangle',v.from*k,32,v.thump*.55,.24)
   hiss(at+.03,'lowpass',620*k,.5,.24*v.low,v.tail);hiss(at+.05,'lowpass',170,.7,.5*v.low,v.tail*1.25)
   hiss(at+.032,'bandpass',v.rate*k,5,v.mech,.024);hiss(at+.055,'bandpass',v.rate*.62*k,4,v.mech*.7,.022)
   if(v.roar){hiss(at+.02,'bandpass',310*k,1.4,v.roar,.34);tone(at+.01,'sawtooth',88*k,46,v.roar*.3,.26)}
   if(v.hum)tone(at,'sine',920*k,210,v.hum,.14)
   if(v.zap)for(let i=0;i<4;i++)hiss(at+.02+Math.random()*.09,'bandpass',3800+Math.random()*3600,7,v.zap,.014)
  }),
  // One step of handling a gun or a knife.
  part:play((at,kind,heavy)=>{
   const k=(heavy?.8:1)*(.96+Math.random()*.08),dry=audio.createGain(),hit=(t,f,v,q=4,d=.04)=>hiss(at+t,'bandpass',f*k,q,v*6,d,dry),ring=(t,f,v,d)=>tone(at+t,'sine',f*k,f*k*.985,v*1.6,d);dry.connect(out)
   if(kind==='cloth')hiss(at,'bandpass',700,.7,.12,.16)
   else if(kind==='catch'){hit(0,2300,.24,5,.025);hit(.022,1250,.2)}
   else if(kind==='out'){hit(0,820,.2,1.6,.13);hit(.05,1900,.1,2,.09);ring(.02,410,.03,.09)}
   else if(kind==='in'){hit(0,640,.28,1.6,.07);hit(.05,1500,.24,3,.05);hit(.085,2600,.18,5,.03)}
   else if(kind==='slap'){hiss(at,'lowpass',420*k,.9,.55,.07);hit(.004,1700,.28,3,.035);ring(.006,520,.05,.07)}
   else if(kind==='pull'){for(let i=0;i<5;i++)hit(i*.016,1500+i*190,.13,4,.022);hit(.085,2200,.24,4,.035);ring(.085,1240,.025,.08)}
   else if(kind==='snap'){hiss(at,'lowpass',600*k,.9,.42,.05);hit(.002,2700,.34,3.4,.035);hit(.03,1500,.22,3.5,.04);ring(.004,1680,.035,.1)}
   else if(kind==='glide'){
    // A bullet followed through slowed air.
    hiss(at,'bandpass',240,1.1,.5,2.4);hiss(at+.1,'bandpass',900,5,.1,2);tone(at,'sine',74,38,.4,2.2);tone(at+.2,'sine',520,190,.05,2)
   }
   else if(kind==='impact'){hiss(at,'lowpass',330,.9,1,.16);tone(at,'sine',92,30,.9,.7);hiss(at+.02,'bandpass',1100,1.2,.3,.07);hiss(at+.05,'lowpass',160,.7,.5,1.3)}
   else if(kind==='click'){hit(0,3600,.2,7,.02);ring(0,4300,.022,.07)}
   else if(kind==='clack'){hit(0,2500,.3,4,.03);hit(.018,1400,.2,4,.03);ring(.002,3100,.04,.16)}
   else if(kind==='whoosh'||kind==='slash'){
    // A band of air that rises and falls.
    const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),d=kind==='slash'?.24:.17,v=kind==='slash'?.5:.24
    s.buffer=noise;f.type='bandpass';f.Q.value=1.5;f.frequency.setValueAtTime(500,at);f.frequency.exponentialRampToValueAtTime(kind==='slash'?2600:1900,at+d*.45);f.frequency.exponentialRampToValueAtTime(420,at+d)
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+d*.42);g.gain.exponentialRampToValueAtTime(.0001,at+d);s.connect(f);f.connect(g);g.connect(out);s.start(at,Math.random()*.6);s.stop(at+d)
    if(kind==='slash')ring(.05,3400,.018,.22)
   }
  }),
  bolt:play(at=>{for(const [t,f,v] of [[0,2100,.16],[.09,1200,.2],[.13,3200,.12],[.36,1500,.18],[.45,2500,.2],[.47,800,.18]])hiss(at+t,'bandpass',f,3.4,v,.05)}),
  swap:play(at=>{hiss(at,'lowpass',900,.8,.12,.16);for(const [t,f,v] of [[.24,1700,.15],[.3,2700,.13]])hiss(at+t,'bandpass',f,4,v,.04)}),
  // Hollow brass rings at a few unrelated high pitches.
  brass:play((at,pan,vol)=>{
   const to=side(pan),k=.9+Math.random()*.25
   for(const [f,v,t] of [[3150,.05,.13],[4870,.036,.1],[7240,.02,.07]])tone(at,'sine',f*k,f*k*.985,v*vol,t,to)
   hiss(at,'highpass',5200,1,.035*vol,.018,to)
  }),
  step:play((at,run,left)=>{
   const to=side(left?-.16:.16),k=.85+Math.random()*.3
   hiss(at,'lowpass',(run?430:320)*k,.8,run?.2:.1,.09,to);hiss(at+.018,'bandpass',1900*k,.9,run?.045:.022,.06,to)
  }),
  land:play((at,hard)=>{hiss(at,'lowpass',260,.8,.24*hard,.16);tone(at,'sine',95,42,.2*hard,.13)}),
  // What a struck or falling piece sounds like, by material.
  strike:play((at,kind,pan,vol,pitch=1)=>{
   if(glassy[kind]){
    // Glass is heard beside the shots, not under them. The encoder left a
    // short silence at the front of each take.
    const [name,gain]=glassy[kind],p=audio.createStereoPanner(),f=audio.createBiquadFilter();p.pan.value=Math.max(-1,Math.min(1,pan))
    f.type='lowpass';f.frequency.value=2600+17000*Math.min(1,vol*1.15);p.connect(f);f.connect(loud)
    const real=take(at+(kind==='shatter'?.012:0),name,gain*vol,pitch,p,.023)
    if(real){if(kind==='shatter'){real.connect(echo);if(pitch<1)take(at+.05,name,gain*vol*.55,pitch*.86,p,.023)}return}
    kind=kind==='shatter'?'shatter':'crack'
   }
   const to=side(pan),k=.85+Math.random()*.3
   const ring=(list,v,t)=>list.forEach((f,i)=>tone(at,'sine',f*k,f*k*.99,v*vol/(1+i*.5),t/(1+i*.3),to))
   if(kind==='stone'){hiss(at,'bandpass',1300+Math.random()*900,1.2,.22*vol,.07,to);hiss(at+.03,'highpass',3000,.7,.045*vol,.16,to)}
   else if(kind==='whiz'){hiss(at,'bandpass',5200*k,7,.5*vol,.05,to);hiss(at+.012,'bandpass',2300*k,5,.4*vol,.13,to)}
   else if(kind==='earth')hiss(at,'lowpass',520*k,.8,.3*vol,.12,to)
   else if(kind==='wood'){hiss(at,'bandpass',620*k,2.4,.32*vol,.07,to);tone(at,'triangle',240*k,120,.1*vol,.07,to)}
   else if(kind==='snap'){for(let i=0;i<5;i++)hiss(at+i*.035*Math.random()*2,'bandpass',900+Math.random()*1800,3,.24*vol,.04,to);hiss(at+.05,'highpass',2400,.6,.07*vol,.7,to)}
   else if(kind==='metal'){hiss(at,'highpass',2800,.8,.13*vol,.03,to);ring([1840,2710,4390],.05,.2)}
   else if(kind==='tin'){hiss(at,'bandpass',1500*k,1,.24*vol,.09,to);ring([410,690,1130,1870],.06,.4)}
   else if(kind==='hiss'){hiss(at,'lowpass',400,.8,.25*vol,.06,to);hiss(at+.03,'highpass',3600,.7,.05*vol,.9,to)}
   else if(kind==='crack'){hiss(at,'highpass',4200,.8,.22*vol,.04,to);ring([3900,5600],.03,.09)}
   else if(kind==='shatter'){hiss(at,'highpass',3400,.6,.27*vol,.22,to);for(let i=0;i<9;i++){const f=2600+Math.random()*5200;tone(at+Math.random()*.34,'sine',f,f*.98,.024*vol,.09+Math.random()*.12,to)}}
   else if(kind==='blast'){
    // A crack, the deep body of the blast, then debris and a long rumble.
    hiss(at,'highpass',1800,.5,.7*vol,.06);hiss(at,'lowpass',700,.6,1.3*vol,.4);hiss(at+.02,'lowpass',170,.8,1.6*vol,1.5)
    tone(at,'sine',92*k,24,1.1*vol,1.1);tone(at,'triangle',150*k,30,.6*vol,.45)
    for(let i=0;i<14;i++)hiss(at+.35+Math.random()*1.5,'bandpass',900+Math.random()*3200,3,.1*vol,.07,to)
    hiss(at+.3,'bandpass',420,.6,.22*vol,2.4)
   }
   else if(kind==='rifle'&&ready.dragon){
    // A guard's shot: duller with distance.
    const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=700+4200*Math.min(1,vol);f.connect(to);take(at,'dragon',.85*vol,1.06,f)
   }
   else if(kind==='rifle'){hiss(at,'bandpass',1500*k,.6,.5*vol,.06,to);hiss(at,'lowpass',620*k,.7,.9*vol,.22,to);tone(at,'triangle',130*k,42,.5*vol,.14,to)}
   // Horns: two reeds a third apart, sounded once or twice; and a bell.
   else if(kind==='horn'||kind==='beep'||kind==='toot'||kind==='air'){
    const [a,b,long,times]={horn:[408,512,.34,1+(Math.random()<.4)],beep:[620,784,.13,2],toot:[466,554,.2,1+(Math.random()<.6)],air:[233,311,.6,1]}[kind],f=audio.createBiquadFilter(),g=audio.createGain();f.type='lowpass';f.frequency.value=1500+1700*Math.min(1,vol);f.Q.value=1.2;f.connect(g);g.connect(to);g.gain.value=0
    for(let i=0;i<times;i++){const t=at+i*(long+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16*vol,t+.014);g.gain.setValueAtTime(.16*vol,t+long-.03);g.gain.linearRampToValueAtTime(0,t+long)}
    for(const [h,kind2] of [[a,'sawtooth'],[b,'sawtooth'],[a*1.004,'square']]){const o=audio.createOscillator();o.type=kind2;o.frequency.value=h*(.99+k*.01);o.connect(f);o.start(at);o.stop(at+times*(long+.07)+.05)}
   }
   else if(kind==='bell'){for(let i=0;i<7;i++){const t=at+i*.055;for(const [f,v] of [[2480,.05],[4170,.03],[6010,.018]])tone(t,'sine',f,f*.998,v*vol*(1-i*.08),i===6?.9:.16,to)}}
   else if(kind==='fall'){hiss(at,'bandpass',700,.7,.4*vol,.35,to);for(let i=0;i<5;i++)hiss(at+.05+Math.random()*.4,'bandpass',900+Math.random()*2200,2,.16*vol,.1,to);ring([310,520,870],.07,.6)}
  }),
  empty:play(at=>hiss(at,'bandpass',2900,4,.16,.03)),
  // Engines close by. Each is a row of firing strokes, duller with distance.
  motors(list,quiet){
   if(!motors.length&&!list.length)return
   while(motors.length<3){const o=audio.createOscillator(),u=audio.createOscillator(),f=audio.createBiquadFilter(),g=audio.createGain(),p=audio.createStereoPanner(),n=audio.createBufferSource(),h=audio.createGain(),w=audio.createBiquadFilter();o.type='sawtooth';u.type='square';n.buffer=noise;n.loop=true;f.type='lowpass';w.type='bandpass';w.frequency.value=700;w.Q.value=.5;g.gain.value=h.gain.value=0;o.connect(f);u.connect(f);f.connect(g);g.connect(p);n.connect(w);w.connect(h);h.connect(p);p.connect(out);o.start();u.start();n.start();motors.push({o,u,f,g,p,h})}
   level.gain.value=settings.volume/80;const at=audio.currentTime
   motors.forEach((m,i)=>{
    const e=quiet?null:list[i],soft=(p,x,t=.09)=>p.setTargetAtTime(x,at,t);if(!e){soft(m.g.gain,0);soft(m.h.gain,0);return}
    const [idle,rise,vol,cut]={bike:[34,13,.1,900],car:[28,7,.06,420],auto:[40,12,.085,1000],bus:[19,4.2,.13,360]}[e.kind],gear=e.v<.3?0:((e.v*.62)%2.3)/2.3*.55+.45,f=idle+rise*gear*(1.3+e.pull*.25)*2,far=1/(1+(e.d/5)**1.7)
    soft(m.o.frequency,f);soft(m.u.frequency,f*.5);soft(m.f.frequency,cut*(.55+gear*.6+e.pull*.3)*(.4+.6*far));soft(m.p.pan,e.pan||0);soft(m.g.gain,vol*far*(.55+.5*gear+.25*e.pull));soft(m.h.gain,.05*far*Math.min(1,e.v/9))
   })
  }
 }
}
