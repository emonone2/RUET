import * as T from 'three'
// Everything a shot leaves behind: brass, dust, chips, marks, smoke and tracer.
// All parts come from fixed pools, so holding the trigger never allocates more.
const V=T.Vector3,{random,min,max,exp}=Math
function picture(size,paint){
 const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
export function impacts(scene,ground,sounds){
 const root=new T.Group(),dummy=new T.Object3D(),none=new T.Matrix4().makeScale(0,0,0),front=new V(0,0,1);root.name='Shot effects';scene.add(root)
 function pool(g,m,n){
  const mesh=new T.InstancedMesh(g,m,n);mesh.frustumCulled=false
  for(let i=0;i<n;i++)mesh.setMatrixAt(i,none)
  root.add(mesh);return mesh
 }
 const brass=pool(new T.LatheGeometry([[.0001,-.018],[.0052,-.018],[.0054,-.0165],[.0054,-.0158],[.0044,-.0152],[.0044,-.0142],[.0052,-.0135],[.0049,.0175],[.0042,.018],[.004,.012]].map(p=>new T.Vector2(...p)),12),new T.MeshPhongMaterial({color:0xd9a441,specular:0xfff0b8,shininess:70}),48)
 const chips=pool(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),96)
 const hole=picture(64,(c,s)=>{
  const g=c.createRadialGradient(32,32,2,32,32,30)
  g.addColorStop(0,'#080706ff');g.addColorStop(.2,'#14110ff5');g.addColorStop(.27,'#5a524acc');g.addColorStop(.5,'#6f675d66');g.addColorStop(1,'#80786c00')
  c.fillStyle=g;c.fillRect(0,0,s,s);c.strokeStyle='#1b1714aa'
  for(let i=0;i<9;i++){const a=i*.7+i%3*.2,r=13+i*5%14;c.lineWidth=1.3;c.beginPath();c.moveTo(32+7*Math.cos(a),32+7*Math.sin(a));c.lineTo(32+r*Math.cos(a+.13),32+r*Math.sin(a+.13));c.stroke()}
 })
 // One sheet of marks: stone, brick, spalled plaster, dent, torn tin, wood, earth.
 const kinds=['stone','brick','spall','dent','tear','wood','earth','scorch']
 const atlas=picture(1024,c=>{
  let seed=77;const r=()=>(seed=seed*16807%2147483647)/2147483647
  const blot=(x,y,size,color,points,rough)=>{c.fillStyle=color;c.beginPath();for(let i=0;i<points;i++){const a=i*6.283/points,k=size*(1-rough*r());c.lineTo(x+k*Math.cos(a),y+k*Math.sin(a))}c.fill()}
  kinds.forEach((kind,i)=>{
   const x=i%4*256+128,y=Math.floor(i/4)*256+128
   if(kind==='stone'){c.drawImage(hole.image,x-120,y-120,240,240);return}
   if(kind==='brick'||kind==='spall'){
    const [a,b,d]=kind==='brick'?['#c98a70','#8d4a35','#6d3526']:['#efe7d8','#a89b88','#857866']
    blot(x,y,112,a,26,.42);blot(x+3,y+4,98,d,26,.4);blot(x+5,y+7,90,b,24,.38)
    for(let k=0;k<60;k++){c.fillStyle=k%2?'#0002':'#fff3';c.fillRect(x+r()*120-60,y+r()*120-60,2+r()*9,2+r()*7)}
    blot(x,y,13,'#15110e',12,.4)
   }
   if(kind==='dent'){
    const g=c.createRadialGradient(x,y,8,x,y,110);g.addColorStop(0,'#0b0b0c');g.addColorStop(.18,'#101113');g.addColorStop(.23,'#e6e8ea');g.addColorStop(.42,'#a4a8acdd');g.addColorStop(.6,'#3b3e4266');g.addColorStop(1,'#3b3e4200')
    c.fillStyle=g;c.fillRect(x-120,y-120,240,240)
   }
   if(kind==='tear'){
    // Petals of bent metal around the hole and split seams running away.
    for(let k=0;k<7;k++){const a=k*.9+r()*.5,l=70+r()*48;c.strokeStyle='#e4e6e6';c.lineWidth=7;c.beginPath();c.moveTo(x,y);let u=x,v=y;for(let q=1;q<5;q++){u=x+l*q/4*Math.cos(a+r()*.3);v=y+l*q/4*Math.sin(a+r()*.3);c.lineTo(u,v)}c.stroke();c.strokeStyle='#0d0e10';c.lineWidth=4;c.stroke()}
    blot(x,y,52,'#d6d9da',14,.5);blot(x,y,38,'#0a0b0c',12,.5)
   }
   if(kind==='wood'){
    for(let k=0;k<34;k++){c.fillStyle=k%3?'#dcb683':'#a87646';const h=26+r()*84,w=4+r()*9,u=x+(r()-.5)*74;c.fillRect(u,y-h*(.4+r()*.2),w,h)}
    blot(x,y,20,'#24150c',10,.5)
   }
   if(kind==='scorch'){
    const g=c.createRadialGradient(x,y,10,x,y,118);g.addColorStop(0,'#0b0908f2');g.addColorStop(.55,'#14100dee');g.addColorStop(.8,'#1d181499');g.addColorStop(1,'#1d181400');c.fillStyle=g;c.fillRect(x-122,y-122,244,244)
    for(let k=0;k<40;k++){const a=r()*6.283,l=60+r()*56;c.strokeStyle='#0e0b0988';c.lineWidth=2+r()*7;c.beginPath();c.moveTo(x+30*Math.cos(a),y+30*Math.sin(a));c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));c.stroke()}
   }
   if(kind==='earth'){const g=c.createRadialGradient(x,y,6,x,y,112);g.addColorStop(0,'#1f140b');g.addColorStop(.4,'#4a341ff0');g.addColorStop(.7,'#6b4d2f99');g.addColorStop(1,'#6b4d2f00');c.fillStyle=g;c.fillRect(x-120,y-120,240,240)}
  })
 })
 const quad=new T.PlaneGeometry(1,1),cell=new T.InstancedBufferAttribute(new Float32Array(260),1);quad.setAttribute('cell',cell)
 const decal=new T.MeshLambertMaterial({map:atlas,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})
 decal.onBeforeCompile=s=>{s.vertexShader='attribute float cell;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  vMapUv=(uv*.96+.02+vec2(mod(cell,4.),3.-floor(cell/4.)))*.25;`)}
 const marks=pool(quad,decal,260),owners=[]
 // Holes are drawn over printed signs, dust over both.
 marks.renderOrder=1
 // A pointed leaf, folded along its midrib.
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute([-1,0,0, -.35,.4,.13, .35,.3,.1, 1,0,.06, .35,-.3,.1, -.35,-.4,.13, 0,0,-.02],3));blade.setIndex([0,6,1, 1,6,2, 2,6,3, 3,6,4, 4,6,5, 5,6,0]);blade.computeVertexNormals()
 const LEAVES=3000,greenery=pool(blade,new T.MeshLambertMaterial({side:T.DoubleSide,emissive:0x0a1204}),LEAVES)
 const glints=pool(new T.BoxGeometry(.008,.008,.06),new T.MeshBasicMaterial({color:0xffc56a,fog:false}),60)
 for(const p of [chips,greenery])for(let i=0;i<p.count;i++)p.setColorAt(i,new T.Color(1,1,1))
 const cloud=picture(128,(c,s)=>{
  for(let i=0;i<26;i++){
   const x=64+(random()-.5)*52,y=64+(random()-.5)*52,r=16+random()*22,g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#ffffff30');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,s,s)
  }
 })
 const puffs=Array.from({length:36},()=>{
  const m=new T.Sprite(new T.SpriteMaterial({map:cloud,transparent:true,depthWrite:false}));m.renderOrder=2;m.visible=false;root.add(m)
  return {m,life:0,vel:new V()}
 })
 // A bullet is a burning point with a long coloured tail, turned to the eye;
 // some leave a straight thread of vapour that thins out at once.
 const comet=picture(256,(c,s)=>{
  const img=c.createImageData(s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const u=x/s,v=(y-s/2+.5)/(s/2),w=.16+.84*Math.min(1,(1-u)*14)*u**.7,k=exp(-((v/w)**2)*3.4)*u**.42*Math.min(1,u*30)*Math.min(1,(1-u)*40),i=(y*s+x)*4;img.data[i]=img.data[i+1]=img.data[i+2]=255;img.data[i+3]=255*Math.min(1,k*1.25)}c.putImageData(img,0,0)})
 const wisp=picture(256,(c,s)=>{
  for(let i=0;i<260;i++){const x=i/260*s,y=s/2,r=16+random()*22;for(const q of [-s,0,s]){const g=c.createRadialGradient(x+q,y,0,x+q,y,r);g.addColorStop(0,'#ffffff2c');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x+q-r,y-r,2*r,2*r)}}})
 wisp.wrapS=T.RepeatWrapping
 const usual={color:0xffb347,core:0xfff0c0,width:.05,length:8,speed:240,smoke:0},strip=new T.PlaneGeometry(1,1),axes=[new V(),new V(),new V()]
 const streaks=Array.from({length:16},()=>{
  const own=(map,add)=>{const m=new T.Mesh(strip,new T.MeshBasicMaterial({map,transparent:true,blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:false,fog:false,side:T.DoubleSide}));m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=3;root.add(m);return m}
  return {m:own(comet,false),core:own(comet,true),v:own(wisp.clone(),false),at:0,far:0,fade:0,from:new V(),dir:new V(),style:usual}
 })
 function ribbon(m,s,a,b,width,camera){
  const [x,y,z]=axes;x.copy(s.dir);z.copy(s.from).addScaledVector(x,(a+b)/2).sub(camera);y.crossVectors(x,z);if(y.lengthSq()<1e-8)y.set(0,1,0);y.normalize();z.crossVectors(x,y)
  m.matrix.makeBasis(x,y,z).scale(tmp.set(max(.05,b-a),width,1)).setPosition(tmp.copy(s.from).addScaledVector(x,(a+b)/2));m.matrixWorldNeedsUpdate=true
 }
 const make=n=>Array.from({length:n},()=>({life:0,p:new V(),v:new V(),r:new V(),w:new V(),size:1,hits:0}))
 const shells=make(48),bits=make(96),fronds=make(LEAVES),flares=make(60),tint=new T.Color(),counters={}
 const next=(name,list)=>list[counters[name]=((counters[name]??-1)+1)%list.length]
 let used=0
 function puff(p,vel,size,grow,life,opacity,color){
  const s=next('puff',puffs);Object.assign(s,{life,full:life,size,grow,opacity});s.m.position.copy(p);s.vel.copy(vel)
  s.tint=new T.Color(color);s.m.material.rotation=random()*6.28;s.m.visible=true
 }
 function shell(p,v,size=1){
  const s=next('shell',shells)
  s.p.copy(p);s.v.copy(v);s.r.set(random()*6,random()*6,random()*6);s.w.set(random()*24-12,random()*18-9,22+random()*16);s.life=9;s.hits=0;s.size=size;s.rest=false
 }
 function mark(p,normal,size,kind,mesh,index){
  const i=used++%260
  dummy.position.copy(p).addScaledVector(normal,.006+.0005*(i%6));dummy.quaternion.setFromUnitVectors(front,normal)
  // Splits in timber follow the grain, everything else lands at any angle.
  if(kind!=='wood')dummy.rotateZ(random()*6.28)
  dummy.scale.setScalar(size);dummy.updateMatrix();marks.setMatrixAt(i,dummy.matrix);marks.instanceMatrix.needsUpdate=true
  cell.setX(i,kinds.indexOf(kind));cell.needsUpdate=true;owners[i]=mesh&&[mesh,index]
 }
 // Remove the marks from a part that has moved or gone.
 function lift(mesh,index){
  owners.forEach((o,i)=>{if(o&&o[0]===mesh&&o[1]===index){marks.setMatrixAt(i,none);marks.instanceMatrix.needsUpdate=true;owners[i]=null}})
 }
 // Marks on a part that leans over go with it.
 function held(parts){
  const list=[]
  owners.forEach((o,i)=>{if(o&&parts.some(p=>p.mesh===o[0]&&p.i===o[1])){const m=new T.Matrix4();marks.getMatrixAt(i,m);list.push({i,o,m})}})
  return list
 }
 function carry(list,by){for(const e of list)if(owners[e.i]===e.o){marks.setMatrixAt(e.i,dummy.matrix.multiplyMatrices(by,e.m));marks.instanceMatrix.needsUpdate=true}}
 function dust(p,normal,color,size){
  for(let k=0;k<2;k++)puff(p.clone().addScaledVector(normal,.07),normal.clone().multiplyScalar(1.1+k*.9).add(new V(random()-.5,.35,random()-.5)),(.12+k*.08)*size,1.5*Math.sqrt(size),.75+random()*.4,.6,new T.Color(color).lerp(tint.set(0xd6c8b2),.5).getHex())
 }
 function throwOff(list,name,p,normal,force,life){
  const b=next(name,list);b.rest=false;b.p.copy(p).addScaledVector(normal,.03);b.life=life
  b.v.copy(normal).multiplyScalar(force*(.5+random())).add(new V(random()*2.4-1.2,random()*2.3,random()*2.4-1.2));b.r.set(random()*6,random()*6,random()*6);b.w.set(random()*20,random()*20,0);return b
 }
 function crumbs(p,normal,n,color){
  for(let k=0;k<n;k++){const b=throwOff(bits,'bit',p,normal,2.8,.8+random()*.7);b.size=.008+random()*.017;chips.setColorAt(bits.indexOf(b),tint.set(color).multiplyScalar(.75+random()*.4));chips.instanceColor.needsUpdate=true}
 }
 function sparks(p,normal,n){for(let k=0;k<n;k++)throwOff(flares,'flare',p,normal,5.5,.12+random()*.22).size=1}
 let turnLeaf=0
 const tmp=new V()
 // Take an unused leaf, or one that already lies on the ground, so that
 // none disappears in mid-air.
 function spare(){
  for(let k=0;k<LEAVES;k++){const i=turnLeaf++%LEAVES;if(fronds[i].life<=0)return i}
  for(let k=0;k<LEAVES;k++){const i=turnLeaf++%LEAVES;if(fronds[i].rest)return i}
  return turnLeaf++%LEAVES
 }
 function leaves(p,n,color,tree=false,spread=.2){
  for(let k=0;k<n;k++){
   const i=spare(),b=fronds[i];b.rest=false;b.p.copy(p).add(tmp.set(random()-.5,random()-.5,random()-.5).multiplyScalar(2*spread))
   b.v.set(random()*2.4-1.2,random()*1.6-.3,random()*2.4-1.2)
   b.size=tree?.07+random()*.06:.022+random()*.03;b.life=tree?20+random()*12:5+random()*3
   b.sway=random()*6.28;b.rate=3+random()*2.6;b.az=random()*6.28;b.turn=(random()-.5)*5;b.r.set(0,random()*6.28,0)
   // Broad leaves float, narrow ones spin and drop faster.
   b.drag=tree?3+random()*5:7
   greenery.setColorAt(i,tint.set(color).multiplyScalar(.7+random()*.7));greenery.instanceColor.needsUpdate=true
  }
 }
 function fly(from,to,style=usual){
  const s=next('streak',streaks);s.style=style;s.m.material.color.set(style.color);s.core.material.color.set(style.core);s.fade=style.smoke;s.v.visible=false;s.phase=random();s.from.copy(from);s.dir.subVectors(to,from);s.far=s.dir.length();s.dir.normalize();s.at=0;s.m.visible=s.core.visible=s.far>2.5;if(!s.m.visible)s.fade=0
 }
 function clear(){
  for(const s of [...shells,...bits,...fronds,...flares,...puffs])s.life=0
  owners.length=0
  for(const s of puffs)s.m.visible=false
  for(const s of streaks){s.m.visible=s.core.visible=s.v.visible=false;s.fade=0}
  for(const m of [brass,chips,marks,greenery,glints]){for(let i=0;i<m.count;i++)m.setMatrixAt(i,none);m.instanceMatrix.needsUpdate=true}
 }
 function loose(mesh,list,dt,shellCase,camera,right){
  let moved=false
  list.forEach((s,i)=>{
   if(s.life<=0)return
   moved=true;s.life-=dt
   if(s.life<=0){mesh.setMatrixAt(i,none);return}
   if(!s.rest){
    s.v.y-=9.8*dt;s.p.addScaledVector(s.v,dt);s.r.addScaledVector(s.w,dt)
    const floor=ground(s.p.x,s.p.z)+(shellCase?.052:.045)
    if(s.p.y<floor&&s.v.y<0){
     const speed=-s.v.y;s.p.y=floor;s.v.y=speed*(shellCase?.38:.25);s.v.x*=.62;s.v.z*=.62;s.w.multiplyScalar(.6)
     if(shellCase&&s.hits++<3&&speed>.5){
      const x=s.p.x-camera.x,z=s.p.z-camera.z
      sounds()?.brass((x*right.x+z*right.z)*.6,min(1,speed/4)/(1+.35*Math.hypot(x,z)))
     }
     if(speed<.45){s.v.set(0,0,0);s.w.set(0,0,0);s.r.x=Math.PI/2;s.rest=true}
    }
   }
   dummy.position.copy(s.p);dummy.rotation.set(s.r.x,s.r.y,s.r.z);dummy.scale.setScalar(s.size*min(1,s.life*3));dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
  })
  if(moved)mesh.instanceMatrix.needsUpdate=true
 }
 // Leaves drift down, sparks streak along their own path.
 function flutter(dt){
  let on=false
  fronds.forEach((s,i)=>{
   if(s.life<=0)return
   s.life-=dt
   if(s.rest&&s.life>1)return
   on=true
   if(s.life<=0){greenery.setMatrixAt(i,none);return}
   if(!s.rest){
    s.sway+=dt*s.rate;s.r.y+=s.turn*dt
    const tilt=.95*Math.sin(s.sway),flat=Math.cos(tilt),step=min(dt,.034)
    // Gravity against drag, which is greatest while the leaf lies flat; when
    // it tips, the air slides it sideways, so it falls in swings.
    s.v.x+=(Math.cos(s.az)*Math.sin(tilt)*8-s.v.x*2.8+.35)*step;s.v.z+=(Math.sin(s.az)*Math.sin(tilt)*8-s.v.z*2.8)*step
    s.v.y+=(-9.81-Math.sign(s.v.y)*s.drag*s.v.y*s.v.y*(.35+.65*flat*flat))*step;s.p.addScaledVector(s.v,step)
    const floor=ground(s.p.x,s.p.z)+.055
    if(s.p.y<=floor){s.p.y=floor;s.rest=true;s.r.x=-Math.PI/2+(random()-.5)*.3}else s.r.x=-Math.PI/2+tilt
   }
   dummy.position.copy(s.p);dummy.rotation.set(s.r.x,s.r.y,0,'YXZ');dummy.scale.setScalar(s.size*min(1,s.life));dummy.updateMatrix();greenery.setMatrixAt(i,dummy.matrix)
  })
  dummy.rotation.order='XYZ'
  if(on)greenery.instanceMatrix.needsUpdate=true
  on=false
  flares.forEach((s,i)=>{
   if(s.life<=0)return
   on=true;s.life-=dt;s.v.y-=9.8*dt;s.p.addScaledVector(s.v,dt)
   if(s.life<=0){glints.setMatrixAt(i,none);return}
   dummy.position.copy(s.p);dummy.quaternion.setFromUnitVectors(front,s.v.clone().normalize());dummy.scale.set(1,1,1);dummy.updateMatrix();glints.setMatrixAt(i,dummy.matrix)
  })
  if(on)glints.instanceMatrix.needsUpdate=true
 }
 function update(dt,camera,right,night){
  flutter(dt)
  loose(brass,shells,dt,true,camera,right);loose(chips,bits,dt,false,camera,right)
  for(const s of puffs)if(s.life>0){
   s.life-=dt;const k=max(0,s.life/s.full);s.m.visible=k>0
   s.vel.multiplyScalar(exp(-dt*3.2));s.vel.y+=dt*.12;s.m.position.addScaledVector(s.vel,dt)
   s.m.scale.setScalar(s.size+s.grow*(1-k*k)*.5);s.m.material.opacity=s.opacity*k*k;s.m.material.color.copy(s.tint).multiplyScalar(1-.8*night)
  }
  for(const s of streaks){
   const {style}=s
   if(s.m.visible){
    s.at+=min(dt,.05)*style.speed;const a=min(s.at,s.far),b=max(0,s.at-style.length)
    if(b>=s.far)s.m.visible=s.core.visible=false
    else{ribbon(s.m,s,b,a,style.width*2.1*(1+.075*a),camera);ribbon(s.core,s,b+(a-b)*.35,a,style.width*.8*(1+.075*a),camera);s.m.material.opacity=1}
   }
   if(s.fade>0){
    const q=1-s.fade/style.smoke;s.fade-=dt;s.v.visible=s.fade>0;ribbon(s.v,s,.4,min(max(.6,s.at),s.far),style.width*(1.6+2.2*q),camera)
    const map=s.v.material.map;map.repeat.x=min(max(1,s.at),s.far)/3.4;map.offset.x=s.phase+q*.12;s.v.material.opacity=.95*(1-q)*(1-q)*(style.smoke>.5?1:.6)*(1-.7*night)
   }
  }
 }
 return {falling:()=>fronds.filter(s=>s.life>0),held,carry,puff,shell,mark,lift,dust,chips:crumbs,sparks,leaves,fly,clear,update,count:()=>({shells:shells.filter(s=>s.life>0).length,marks:min(used,260)})}
}
