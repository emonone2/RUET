import {settings} from './settings.js'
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
 const play=fn=>(...a)=>{level.gain.value=settings.volume/80;if(settings.volume)fn(audio.currentTime+.002,...a)}
 return {
  shot:play((at,kind)=>{
   if(kind==='pistol'){
    const k=.95+Math.random()*.1
    hiss(at,'highpass',3100*k,.5,.62,.03);hiss(at,'bandpass',1250*k,.6,.95,.1);hiss(at,'lowpass',520*k,.7,.7,.2);tone(at,'triangle',215*k,48,.7,.13);hiss(at+.05,'bandpass',2800*k,5,.12,.03);return
   }
   const k=.94+Math.random()*.12
   hiss(at,'highpass',2600*k,.5,.5,.035)
   hiss(at,'bandpass',900*k,.6,.85,.13)
   hiss(at,'lowpass',420*k,.7,.75,.26)
   tone(at,'triangle',168*k,38,.75,.17)
   // The bolt moving back and forward.
   hiss(at+.034,'bandpass',3300*k,5,.13,.025)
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
  strike:play((at,kind,pan,vol)=>{
   const to=side(pan),k=.85+Math.random()*.3
   const ring=(list,v,t)=>list.forEach((f,i)=>tone(at,'sine',f*k,f*k*.99,v*vol/(1+i*.5),t/(1+i*.3),to))
   if(kind==='stone'){hiss(at,'bandpass',1300+Math.random()*900,1.2,.22*vol,.07,to);hiss(at+.03,'highpass',3000,.7,.045*vol,.16,to)}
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
   else if(kind==='rifle'){hiss(at,'bandpass',1500*k,.6,.5*vol,.06,to);hiss(at,'lowpass',620*k,.7,.9*vol,.22,to);tone(at,'triangle',130*k,42,.5*vol,.14,to)}
   else if(kind==='fall'){hiss(at,'bandpass',700,.7,.4*vol,.35,to);for(let i=0;i<5;i++)hiss(at+.05+Math.random()*.4,'bandpass',900+Math.random()*2200,2,.16*vol,.1,to);ring([310,520,870],.07,.6)}
  }),
  reload:play(at=>{
   for(const [t,f,v] of [[.1,1500,.2],[.16,700,.16],[.72,900,.22],[.76,1900,.2],[1.08,2500,.22],[1.16,1700,.24]])hiss(at+t,'bandpass',f,3,v,.05)
  }),
  empty:play(at=>hiss(at,'bandpass',2900,4,.16,.03))
 }
}
