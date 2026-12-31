import {settings} from './settings.js'
// A slow synthesised pad for the menu, with wind, birds and night insects
// outdoors. Everything is generated, so nothing has to be downloaded.
const chords=[[110,164.81,220,277.18],[92.5,138.59,220,277.18],[73.42,146.83,220,293.66],[82.41,164.81,207.65,246.94]]
export function score(audio){
 const master=audio.createGain(),pad=audio.createGain(),air=audio.createGain(),filter=audio.createBiquadFilter()
 master.gain.value=0;pad.gain.value=0;air.gain.value=0
 filter.type='lowpass';filter.frequency.value=620;filter.Q.value=.8
 const echo=audio.createDelay(1),feed=audio.createGain();echo.delayTime.value=.43;feed.gain.value=.36
 filter.connect(pad);pad.connect(master);pad.connect(echo);echo.connect(feed);feed.connect(echo);feed.connect(master)
 master.connect(audio.destination)
 const voices=chords[0].flatMap((f,i)=>[-1,1].map(side=>{
  const o=audio.createOscillator(),g=audio.createGain()
  o.type=i?'triangle':'sawtooth';o.frequency.value=f;o.detune.value=side*5;g.gain.value=i?.052:.028
  o.connect(g);g.connect(filter);o.start();return [o,i]
 }))
 const noise=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),data=noise.getChannelData(0)
 for(let i=0,last=0;i<data.length;i++)data[i]=(last=last*.985+(Math.random()*2-1)*.05)*2
 const wind=audio.createBufferSource(),band=audio.createBiquadFilter()
 wind.buffer=noise;wind.loop=true;band.type='lowpass';band.frequency.value=480
 wind.connect(band);band.connect(air);air.connect(master);wind.start()
 let step=0,next=0,call=0
 function chirp(at,night){
  const n=night?5:2+Math.floor(Math.random()*4),base=night?4300:2300+Math.random()*1500,where=audio.createStereoPanner()
  where.pan.value=Math.random()*1.6-.8;where.connect(master)
  for(let i=0;i<n;i++){
   const o=audio.createOscillator(),g=audio.createGain(),t=at+i*(night?.055:.13+Math.random()*.05)
   o.frequency.setValueAtTime(base,t)
   if(!night)o.frequency.exponentialRampToValueAtTime(base*(1.12+Math.random()*.35),t+.05)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(night?.011:.026,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+(night?.045:.1))
   o.connect(g);g.connect(where);o.start(t);o.stop(t+.15)
  }
 }
 return (menu,muted,{night=0,rain=0}={})=>{
  const now=audio.currentTime,ease=(p,v,s=.8)=>p.setTargetAtTime(v,now,s)
  ease(master.gain,muted?0:settings.music/100,.25)
  ease(pad.gain,menu?.5:.07);ease(air.gain,.5+rain*1.6);ease(band.frequency,480+rain*3400)
  ease(filter.frequency,menu?560+260*Math.sin(now*.17):340)
  if(now>next){
   next=now+7.5;const c=chords[step++%chords.length]
   for(const [o,i] of voices)o.frequency.setTargetAtTime(c[i],now,.9)
  }
  if(now>call){call=now+(night>.5?.7+Math.random():1.8+Math.random()*5);if(rain<.5)chirp(now+.05,night>.5)}
 }
}
