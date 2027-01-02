import * as T from 'three'
// An engine that has taken fifteen hits smokes, burns, and goes up at twenty.
// Light parts are thrown out, the shell is lifted, drops back and burns out.
const V=T.Vector3,{random,min,max,exp,sin,PI}=Math
const up=new V(0,1,0)
export const SMOKE=15,BLAST=20
// Air conditioners give out sooner: smoke from eight hits, gone at eleven.
const smokes=tag=>tag.kind==='ac'?8:SMOKE,bursts=tag=>tag.kind==='ac'?11:BLAST
export function blasts({world,scene,panels,marks,sounds,keep,put,hide,detach,tilts,hidden,paint,changed,boards,glass,shard,sheet,glassy,size,middle,knock,quake}){
 const root=new T.Group();root.name='Fire and smoke';scene.add(root)
 const picture=paint=>{const c=document.createElement('canvas');c.width=c.height=128;paint(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
 let seed=41;const r=()=>(seed=seed*16807%2147483647)/2147483647
 const billow=picture(c=>{for(let i=0;i<34;i++){const x=64+(r()-.5)*64,y=64+(r()-.5)*64,s=12+r()*21,g=c.createRadialGradient(x-s*.2,y-s*.25,0,x,y,s),l=170+r()*85|0;g.addColorStop(0,`rgba(${l},${l},${l},.42)`);g.addColorStop(1,`rgba(${l*.7|0},${l*.7|0},${l*.7|0},0)`);c.fillStyle=g;c.fillRect(0,0,128,128)}})
 const flame=picture(c=>{for(let i=0;i<22;i++){const x=64+(r()-.5)*52,y=64+(r()-.5)*52,s=14+r()*24,g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}})
 const make=(n,map,extra,order)=>Array.from({length:n},()=>{const m=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,...extra}));m.visible=false;m.renderOrder=order;root.add(m);return {m,life:0,v:new V(),tint:new T.Color()}})
 const smoke=make(200,billow,{},3),fire=make(80,flame,{blending:T.AdditiveBlending,fog:false},4)
 let turnS=0,turnF=0
 function emit(hot,p,v,from,to,life,opacity,color){
  const s=hot?fire[turnF++%fire.length]:smoke[turnS++%smoke.length]
  s.life=s.full=life;s.from=from;s.to=to;s.opacity=opacity;s.v.copy(v);s.tint.set(color);s.spin=(random()-.5)*.9
  s.m.position.copy(p);s.m.material.rotation=random()*6.28;s.m.visible=true
 }
 const near=(p,k)=>p.clone().add(new V((random()-.5)*k,(random()-.5)*k*.6,(random()-.5)*k))
 const active=new Set(),flying=new Set(),fuses=[],colours=new Map()
 const m=new T.Matrix4(),by=new T.Matrix4(),q=new T.Quaternion(),a=new V(),tone=new T.Color(),warm=[new T.Color(0xfff3c4),new T.Color(0xff9a2e),new T.Color(0xb52408)]
 function char(mesh,i,k){
  let list=colours.get(mesh);if(!list)colours.set(mesh,list=new Map())
  if(!list.has(i))list.set(i,paint(mesh,i).getHex())
  tone.set(list.get(i)).multiplyScalar(k).lerp(warm[2],.02);mesh.setColorAt(i,tone);mesh.instanceColor.needsUpdate=true
 }
 function bounds(tag){
  const box=new T.Box3(),b=new T.Box3()
  for(const p of tag.parts)if(!p.gone){const g=p.mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();p.mesh.getMatrixAt(p.i,m);box.union(b.copy(g.boundingBox).applyMatrix4(m))}
  return box
 }
 function smoulder(tag,point){
  if(tag.burn)return
  const box=bounds(tag),c=box.getCenter(new V())
  // It comes from inside, between the middle and the last hit.
  const at=point?c.clone().lerp(point,.55):c;at.y=box.min.y+(box.max.y-box.min.y)*.8
  tag.burn={at,next:0,age:0};active.add(tag);sounds('hiss',at,1)
 }
 // Called for each hit. True when the vehicle has blown up.
 function hit(tag,h){
  if(tag.wrecked)return true
  if(tag.pedal)return false
  if(tag.hits>=smokes(tag))smoulder(tag,h.point)
  if(tag.hits<bursts(tag))return false
  tag.kind==='ac'?burst(tag):explode(tag);return true
 }
 function explode(tag){
  if(tag.wrecked)return
  const box=bounds(tag),c=box.getCenter(new V()),floor=box.min.y,bike=tag.kind==='bike',bus=tag.kind==='bus',scale=bike?.62:bus?1.5:1
  tag.wrecked=true;tilts.delete(tag)
  const hull=[],crowd=tag.parts.length>90
  for(const p of tag.parts){
   if(p.gone)continue
   const {mesh,i}=p,s=size(mesh,i),long=max(s.x,s.y,s.z);const at=middle(mesh,i),role=mesh.geometry.userData.role
   if(glassy(mesh)){
    p.gone=true;hide(mesh,i)
    for(let j=0;j<(bus?2:4);j++){const e=.05+random()*.12;shard(near(at,long*.6),new V(e,e,e),at.clone().sub(c).normalize().multiplyScalar(3+random()*4).add(new V(0,2+random()*2,0)),0xffffff,16,'glass')}
    continue
   }
   if(role?role==='hull'||role==='fitting'||role==='wheel'&&(bike||bus)||role==='panel'&&random()<.5:long>(bus?.9:.5)&&(bike||mesh.geometry.type==='BoxGeometry')&&(!bike||random()<.86)){keep(mesh,i);marks.lift(mesh,i);char(mesh,i,.09+random()*.1);const e=new T.Matrix4();mesh.getMatrixAt(i,e);hull.push({p,e});continue}
   p.gone=true
   if(role==='lamp'||long<.09||crowd&&random()<.45){hide(mesh,i);continue}
   char(mesh,i,.14+random()*.3)
   const out=at.sub(c);out.y=0;if(out.length()<.05)out.set(random()-.5,0,random()-.5);out.normalize()
   const speed=(2.2+random()*4.6)*(bike?.8:1)/(1+long*.5)
   const o=detach(mesh,i,out.multiplyScalar(speed).add(new V((random()-.5)*2,3+random()*4.4/(1+long),(random()-.5)*2)));o.kind='metal';o.base=floor
  }
  if(hull.some(h=>h.p.mesh.geometry.userData.ride))for(let j=0;j<16*scale;j++){const e=.05+random()*.22,at=near(c,1.3*scale);sheet(at,new V(e,e*(.5+random()*.8),e),at.clone().sub(c).normalize().multiplyScalar(2+random()*5).add(new V(0,2.5+random()*4,0)),[0x2b2927,0x4a443e,0x8a857c][j%3],0,'metal')}
  for(const p of panels)if(p.visible&&box.distanceToPoint(p.position)<.25){p.visible=false;hidden.push(p)}
  boards.smash(box)
  // Without its wheels the shell comes down onto its belly.
  const belly=bounds({parts:hull.map(h=>h.p)}).min.y-floor,rest=hull.length?-max(0,belly-.02):0
  const lift=bike?4.2:bus?1.7:3.5
  flying.add(tag);tag.flight={hull,pivot:c.clone().setY(floor),y:0,low:rest,v:lift,time:0,axis:new V(random()-.5,0,random()-.5).normalize(),yaw:(random()-.5)*(bike?.9:bus?.03:.2),amp:bike?.6:bus?.05:.24,rest:bike?.05:bus?.012:.045,drops:0}
  // Fireball, then a dark column that keeps rising from the wreck.
  c.y=floor+.75*scale
  emit(true,c,new V(),2.5*scale,7*scale,.16,1,0xffffff)
  for(let j=0;j<20;j++){const v=new V(random()-.5,random()*.9,random()-.5).normalize().multiplyScalar((2+random()*4.5)*scale);emit(true,near(c,1.2*scale),v,(.8+random())*scale,(2.2+random()*1.8)*scale,.45+random()*.6,.95,0)}
  for(let j=0;j<20;j++){const v=new V(random()-.5,.35+random()*.9,random()-.5).normalize().multiplyScalar((1.3+random()*3.2)*scale);emit(false,near(c,1.6*scale),v,(1+random())*scale,(3.2+random()*2.6)*scale,2.6+random()*2.8,.95,[0x1c1a19,0x2b2826,0x3a3633][j%3])}
  for(let j=0;j<5;j++)marks.sparks(near(c,.8),new V(random()-.5,1,random()-.5).normalize(),11)
  marks.mark(new V(c.x,floor+.055,c.z),up,(bike?4.6:bus?13:8),'scorch')
  tag.burn={at:c.clone().setY(floor+(bike?.35:bus?1.4:.8)),next:0,age:0,dead:true};active.add(tag)
  sounds('blast',c,1);quake(c,scale)
  // The pressure wave: cracked panes, bikes pushed over, engines nearby alight.
  crack(c,7)
  for(const g of world.groups)if(g!==tag&&!g.wrecked&&(g.kind==='car'||g.kind==='bike'||g.kind==='bus')){
   const d=g.at.distanceTo(tag.at);if(d>(bus?7:4.6)*min(1,scale*1.15))continue
   const away=g.at.clone().sub(tag.at).normalize()
   if(g.kind==='bike'&&!g.down)knock(g,away)
   if(!g.pedal&&d<(bus?6:3.4)*min(1,scale*1.15)){g.hits=max(g.hits||0,SMOKE);fuses.push({g,time:.5})}
  }
  changed()
 }
 // A compressor bursts: the case is blown off the wall and drops, burning.
 function burst(tag){
  const n=tag.front,c=tag.centre.clone(),side=new V(n.z,0,-n.x)
  tag.wrecked=true
  for(const p of tag.parts){
   if(p.gone)continue
   p.gone=true;const s=size(p.mesh,p.i),long=max(s.x,s.y,s.z);char(p.mesh,p.i,.12+random()*.25)
   const heavy=min(s.x,s.y,s.z)>.2,o=detach(p.mesh,p.i,n.clone().multiplyScalar(heavy?1.5+random()*.7:2.5+random()*4).addScaledVector(side,(random()-.5)*(heavy?.8:5)).add(new V(0,heavy?1.2:random()*4,0)));o.kind='metal'
   if(heavy)tag.case=o
  }
  // Torn sheet from the case and the soot it leaves on the wall.
  for(let j=0;j<9;j++){const e=.07+random()*.17;sheet(near(c,.5),new V(e,e*(.6+random()*.7),e),n.clone().multiplyScalar(1.5+random()*4).addScaledVector(side,(random()-.5)*5).add(new V(0,random()*4,0)),[0x2b2927,0x8f8b82,0x4c4945][j%3],0,'metal')}
  const wall=world.ballistics.solidHit(c.clone().addScaledVector(n,-tag.half.z*.6),n.clone().negate(),1)
  if(wall)marks.mark(wall.point,n,2.3,'scorch',wall.mesh,wall.index)
  emit(true,c,new V(),1.2,3.2,.13,1,0xffffff)
  for(let j=0;j<13;j++)emit(true,near(c,.5),n.clone().multiplyScalar(1+random()*2.4).add(new V((random()-.5)*2.4,random()*1.8,(random()-.5)*2.4)),.35+random()*.4,1+random()*.9,.35+random()*.5,.95,0)
  for(let j=0;j<12;j++)emit(false,near(c,.7),n.clone().multiplyScalar(.6+random()*1.5).add(new V((random()-.5)*1.6,.4+random(),(random()-.5)*1.6)),.45,1.6+random()*1.3,1.8+random()*2,.9,[0x1f1d1c,0x34302e,0x57524e][j%3])
  for(let j=0;j<5;j++)marks.sparks(near(c,.3),n,10)
  tag.burn={at:c.clone().addScaledVector(n,-tag.half.z*.5),next:0,age:0,dead:true};active.add(tag)
  sounds('blast',c,.55);quake(c,.42)
  crack(c,3);changed()
 }
 // Phones get a thinner cloud, which is quicker to draw.
 const full=matchMedia('(pointer:coarse)').matches?.6:1
 // A bomb: flash, fireball and a cloud in the colour of what it has hit.
 function boom(c,n,k,kind=''){
  const dust={wall:[0xa89684,0x8d6f5c,0xc2b5a4],earth:[0x6b4d31,0x50381f,0x7f6243],road:[0x6d6963,0x565250,0x8a847b]}[kind]||[0x3a3633,0x2b2826,0x5a544e]
  const out=(s,rise)=>new V(random()-.5,random()-.5,random()-.5).normalize().multiplyScalar(s*random()).addScaledVector(n,s*(.35+random()*.6)).addScaledVector(up,rise)
  emit(true,c,new V(),2.2*k,6.5*k,.15,1,0xffffff)
  for(let j=0;j<24*full;j++)emit(true,near(c,.7*k),out(5.5*k,.6),(.6+random()*.7)*k,(1.8+random()*1.6)*k,.35+random()*.55,.95,0)
  for(let j=0;j<16*full;j++)emit(false,near(c,1.1*k),out(4*k,.8),(.8+random()*.6)*k,(2.6+random()*2)*k,2.2+random()*2.2,.92,[0x1f1d1b,0x302c29,0x433d38][j%3])
  for(let j=0;j<20*full;j++)emit(false,near(c,1.2*k),out(6.5*k,kind==='earth'?2.6:.5),(.6+random()*.6)*k,(2.4+random()*2.2)*k,1.6+random()*2.4,.85,dust[j%3])
  // Dust runs out along the ground.
  if(c.y<3)for(let j=0;j<12;j++){const t=j*.524+random()*.3;emit(false,new V(c.x,.35+max(0,c.y-1)*.3,c.z),new V(Math.cos(t)*(4+random()*3),.25,sin(t)*(4+random()*3)),.5*k,(2+random())*k,1.3+random()*1.2,.6,dust[j%3])}
  for(let j=0;j<6;j++)marks.sparks(near(c,.3),n,11)
 }
 // Water stands up in a white column and falls back as spray.
 function splash(c){
  for(let j=0;j<26;j++){const t=random()*6.283,r=random();emit(false,new V(c.x+Math.cos(t)*r*.6,c.y+.1,c.z+sin(t)*r*.6),new V(Math.cos(t)*r*3.2,7.5*(1-r*.7)+random()*2,sin(t)*r*3.2),.4+random()*.4,1.5+random()*1.3,.9+random()*.9,.8,[0xe8f1f2,0xcfdde0,0xffffff][j%3])}
  for(let j=0;j<4;j++)marks.chips(c,up,24,0xdfeef2)
 }
 // The pressure wave through the windows around.
 function crack(c,reach){
  for(const e of world.ballistics.near(c,reach,world.tiles.map(t=>t[0]).filter(glassy)).slice(0,7)){
   e.mesh.getMatrixAt(e.index,m);const p=new V().setFromMatrixPosition(m),d=p.distanceTo(c),n=c.clone().sub(p).setY(0).normalize(),uv=new T.Vector2(.3+random()*.4,.3+random()*.4)
   for(let j=0;j<(d<reach*.65?7:4);j++)glass({mesh:e.mesh,index:e.index,uv,point:p,normal:n},n)
  }
 }
 function fly(tag,dt){
  const f=tag.flight;f.time+=dt;f.v-=9.81*dt;f.y+=f.v*dt
  let done=false
  if(f.y<=f.low&&f.v<0){
   f.y=f.low;if(f.v<-1.1&&f.drops<3){sounds('fall',tag.at,min(1,-f.v/4));f.v*=-.26;f.drops++;for(let j=0;j<3;j++)emit(false,near(f.pivot,1.4),new V((random()-.5)*2,.5,(random()-.5)*2),.4,1.7,.9,.35,0x6d645a)}else done=true
  }
  const k=min(1,f.time*2.2),{pivot:p}=f
  by.makeTranslation(p.x,p.y+f.y,p.z).multiply(m.makeRotationAxis(f.axis,f.amp*max(0,f.y)+f.rest*k)).multiply(m.makeRotationY(f.yaw*k)).multiply(m.makeTranslation(-p.x,-p.y,-p.z))
  for(const {p,e} of f.hull)if(!p.gone)put(p.mesh,p.i,m.multiplyMatrices(by,e))
  if(done){flying.delete(tag);for(const {p} of f.hull)if(!p.gone)world.ballistics.moved(p.mesh,p.i);changed()}
 }
 function feed(tag,dt,eye){
  const b=tag.burn;b.age+=dt;b.next-=dt
  const ac=tag.kind==='ac',hole=tag.kind==='hole',pit=tag.kind==='pit',level=tag.hits-smokes(tag),end=hole?30:pit?9:ac?22:44
  if(b.dead&&b.age>end-2){active.delete(tag);return}
  if(b.next>0)return
  const far=eye?eye.distanceTo(b.at):0,bike=tag.kind==='bike',k=ac?.5:hole?.62:pit?.42:bike?.65:tag.kind==='bus'?1.4:1
  b.next=far>70?.6:b.dead?(b.age<20?.13:.26):max(.07,.13-.015*level);if(far>120)return
  const heat=b.dead?b.age<(hole?6:pit?1.2:ac?7:16):tag.hits>=bursts(tag)-(ac?1:2)
  const shade=b.dead?b.age<20?0x262322:0x57534f:[0x8d8985,0x6f6b67,0x524e4b,0x3a3735,0x292624][min(4,ac?level*2:level)]
  const fade=b.dead?max(.15,1-b.age/end):.85+.05*min(5,level)
  emit(false,near(b.at,.5*k),new V(.35+(random()-.5)*.4,1.15+random()*.7,(random()-.5)*.4).addScaledVector(tag.front||up,hole?.9:0),(.45+random()*.25)*k,(b.dead?2.7:2)*(.8+random()*.5)*k,2.2+random()*1.3,.95*fade,shade)
  // A short circuit spits sparks, and the fallen case goes on smoking.
  if(ac&&!b.dead&&random()<.3)marks.sparks(near(b.at,.3),tag.front,4)
  if(ac&&b.dead&&tag.case&&random()<.6)emit(false,near(tag.case.p,.3),new V(.2,.8+random()*.4,0),.2,.9,1.6,.8*fade,shade)
  if(heat)for(let j=0;j<2;j++)emit(true,near(b.at,.8*k).addScaledVector(up,-.12),new V((random()-.5)*.3,1+random()*.9,(random()-.5)*.3),(.42+random()*.3)*k,.16*k,.35+random()*.3,.85*(b.dead?1-b.age/20:1),1)
 }
 return {hit,explode,boom,splash,crack,bounds,burn:tag=>{active.add(tag)},cool:tag=>{active.delete(tag)},
  update(dt,eye,night=0){
   for(let i=fuses.length-1;i>=0;i--)if((fuses[i].time-=dt)<=0){const {g}=fuses.splice(i,1)[0];if(!g.wrecked)smoulder(g)}
   for(const t of flying)fly(t,dt);for(const t of active)feed(t,dt,eye)
   for(const s of smoke)if(s.life>0){
    s.life-=dt;const k=max(0,s.life/s.full),e=1-k;s.m.visible=k>0
    s.v.multiplyScalar(exp(-dt*1.5));s.v.y+=dt*.9;s.v.x+=dt*.35;s.m.position.addScaledVector(s.v,dt);s.m.material.rotation+=s.spin*dt
    s.m.scale.setScalar(s.from+(s.to-s.from)*(1-(1-e)**2));s.m.material.opacity=s.opacity*min(1,e*9)*k**.8;s.m.material.color.copy(s.tint).multiplyScalar(1-.72*night)
   }
   for(const s of fire)if(s.life>0){
    s.life-=dt;const k=max(0,s.life/s.full),e=1-k;s.m.visible=k>0
    s.v.multiplyScalar(exp(-dt*2.6));s.v.y+=dt*1.6;s.m.position.addScaledVector(s.v,dt);s.m.material.rotation+=s.spin*dt*2
    s.m.scale.setScalar(s.from+(s.to-s.from)*sin(e*PI/2));s.m.material.opacity=s.opacity*k**.7
    s.m.material.color.copy(warm[0]).lerp(warm[1],min(1,e*2.6)).lerp(warm[2],max(0,e*1.7-.7))
   }
  },
  reset(){
   for(const s of [...smoke,...fire]){s.life=0;s.m.visible=false}
   active.clear();flying.clear();fuses.length=0
   for(const [mesh,list] of colours){for(const [i,c] of list)mesh.setColorAt(i,tone.set(c));mesh.instanceColor.needsUpdate=true}colours.clear()
   for(const g of world.groups)if(g.burn||g.wrecked){g.burn=g.flight=g.case=null;g.wrecked=false}
  },
  state:()=>({smoking:active.size,flying:flying.size,smoke:smoke.filter(s=>s.life>0).length,fire:fire.filter(s=>s.life>0).length})}
}
