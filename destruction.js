import * as T from 'three'
import {signs} from './signs.js'
import {blasts,SMOKE,BLAST} from './blasts.js'
import {shards} from './shards.js'
import {breaches} from './breach.js'
import {indoors} from './interior.js'
// How the campus gives way under fire. Every part stays in its own instanced
// tile. A part that breaks off is moved there by a small rigid body, so
// nothing new is created during play, and a restart puts everything back.
const V=T.Vector3,{random,min,max,abs,exp,hypot,PI}=Math
const up=new V(0,1,0),none=new T.Matrix4().makeScale(0,0,0)
const jitter=k=>new V((random()-.5)*k,(random()-.5)*k,(random()-.5)*k)
export function destruction(world,scene,ground,marks,sounds,changed,quake=()=>{}){
 const {finish,tiles,groups,solid,blockers}=world
 const ray=world.ballistics
 const originals=new Map(),hits=new Map(),bodies=[],tilts=new Set(),craters=new Map(),hidden=[],removed=[]
 const m=new T.Matrix4(),n=new T.Matrix4(),q=new T.Quaternion(),turn=new T.Quaternion(),a=new V(),b=new V(),color=new T.Color()
 const panels=scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry.type==='PlaneGeometry'&&o.material.map&&o.material.isMeshBasicMaterial)
 const street=scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&(o.material===finish.road||o.material===finish.walkway))
 const down=new T.Raycaster()
 const brick=new Set([finish.masonry,finish.terrace,finish.pavers]),stoneLike=new Set([finish.render,finish.mosaic,finish.marble,finish.slabs])
 const glassy=mesh=>/glazing/.test(mesh.material.name)
 const mapped=new Set([...brick,...stoneLike,finish.skyline])
 const paint=(mesh,i)=>{if(mesh.instanceColor)mesh.getColorAt(i,color);else color.set(0xffffff);return color}
 const count=(mesh,i,add=1)=>{let list=hits.get(mesh);if(!list)hits.set(mesh,list=new Map());const k=(list.get(i)||0)+add;list.set(i,k);return k}
 function keep(mesh,i){
  const t=mesh.userData.tags?.[i];if(t)t.touched=true
  let list=originals.get(mesh);if(!list)originals.set(mesh,list=new Map())
  if(!list.has(i))list.set(i,mesh.instanceMatrix.array.slice(i*16,i*16+16))
 }
 function put(mesh,i,matrix){mesh.setMatrixAt(i,matrix);mesh.instanceMatrix.needsUpdate=true}
 function hide(mesh,i){keep(mesh,i);put(mesh,i,none);ray.moved(mesh,i,true);marks.lift(mesh,i)}
 function size(mesh,i){
  const g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox()
  mesh.getMatrixAt(i,m);const box=g.boundingBox.getSize(new V()),s=new V().setFromMatrixScale(m)
  return box.multiply(s)
 }
 // Keep a mark inside the face it sits on, so none hangs over an edge.
 function stamp(h,wide,kind){
  const {mesh,index:i,point,normal}=h
  if(mesh.geometry.type==='BoxGeometry'){
   mesh.getMatrixAt(i,m);n.copy(m).invert();a.copy(point).applyMatrix4(n);b.setFromMatrixScale(m)
   const e=m.elements
   for(const [k,j] of [['x',0],['y',4],['z',8]]){
    const across=abs(e[j]*normal.x+e[j+1]*normal.y+e[j+2]*normal.z)/b[k]
    if(across<.7)wide=min(wide,max(.05,(.5-abs(a[k]))*b[k]*2.3))
   }
  }
  marks.mark(point,normal,wide,kind,mesh,i)
 }
 const tagOf=(mesh,i)=>mesh.userData.tags?.[i]

 // Rigid bodies: gravity, bounce, tumbling, then settling on the flat side.
 function detach(mesh,i,push,own=false,life=0){
  if(!own){
   keep(mesh,i);ray.moved(mesh,i,true);marks.lift(mesh,i)
   // Printed lettering would be left hanging in the air.
   const half=size(mesh,i).multiplyScalar(.5);mesh.getMatrixAt(i,m);a.setFromMatrixPosition(m)
   for(const p of panels)if(p.visible&&!tagOf(mesh,i)?.planes&&p.position.distanceTo(a)<max(half.x,half.y,half.z)*.5+.12){p.visible=false;hidden.push(p)}
  }
  const g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox()
  const o={mesh,i,own,life,centre:g.boundingBox.getCenter(new V()),half:g.boundingBox.getSize(new V()).multiplyScalar(.5),p:new V(),r:new T.Quaternion(),s:new V(),v:push.clone(),rest:false,age:0,knocks:0}
  mesh.getMatrixAt(i,m);m.decompose(o.p,o.r,o.s);o.p.add(a.copy(o.centre).multiply(o.s).applyQuaternion(o.r))
  o.half.multiply(o.s);for(const k of ['x','y','z'])o.half[k]=abs(o.half[k])
  const reach=max(o.half.x,o.half.y,o.half.z,.05)
  o.w=jitter(min(16,3.2/reach));o.thin=o.half.x<=o.half.y&&o.half.x<=o.half.z?'x':o.half.y<=o.half.z?'y':'z'
  o.loud=min(1,reach*1.6);bodies.push(o)
  // Old pieces make room for new ones.
  if(bodies.length>900){const k=bodies.findIndex(e=>e.rest&&e.own);const e=bodies.splice(k<0?0:k,1)[0];if(e.own)put(e.mesh,e.i,none)}
  return o
 }
 function place(o){
  if(o.node){o.node.position.copy(o.p);o.node.quaternion.copy(o.r);return}
  a.copy(o.centre).multiply(o.s).applyQuaternion(o.r)
  put(o.mesh,o.i,m.compose(b.copy(o.p).sub(a),o.r,o.s))
 }
 const row=new V()
 // The floor, canopy or roof that is under a piece.
 const deck=o=>{let y=-9;for(const d of o.decks)if(d.y>y&&o.p.y>d.y-.35&&o.p.x>d.box.min.x&&o.p.x<d.box.max.x&&o.p.z>d.box.min.z&&o.p.z<d.box.max.z)y=d.y;return y}
 function step(o,dt){
  o.age+=dt
  if(o.own&&o.life&&o.age>o.life){put(o.mesh,o.i,none);o.dead=true;return}
  if(o.rest)return
  o.v.y-=9.81*dt;o.v.multiplyScalar(exp(-dt*.12));o.p.addScaledVector(o.v,dt)
  const w=o.w.length();if(w>.01)o.r.premultiply(turn.setFromAxisAngle(a.copy(o.w).divideScalar(w),w*dt)).normalize()
  row.set(0,1,0).applyQuaternion(q.copy(o.r).invert())
  const support=abs(row.x)*o.half.x+abs(row.y)*o.half.y+abs(row.z)*o.half.z,floor=max(ground(o.p.x,o.p.z)+.045,o.base??-9,o.decks?.length?deck(o):-9)
  if(o.p.y-support>floor)return
  const speed=-o.v.y;o.p.y=floor+support
  if(speed>.7){
   o.v.y=speed*.27;o.v.x*=.6;o.v.z*=.6;o.w.multiplyScalar(.5).add(jitter(speed*.7/max(.12,o.half.length())))
   if(o.knocks++<2)sounds('drop',o.p,min(1,speed/5)*o.loud,o.kind)
  }else{
   o.v.y=0;const drag=exp(-dt*6);o.v.x*=drag;o.v.z*=drag;o.w.multiplyScalar(exp(-dt*9))
   // Roll over the nearest edge until the broad side lies flat.
   a.set(o.thin==='x'?1:0,o.thin==='y'?1:0,o.thin==='z'?1:0).applyQuaternion(o.r)
   b.copy(up).multiplyScalar(a.y<0?-1:1)
   const angle=a.angleTo(b)
   if(angle>.012){q.setFromUnitVectors(a,b);turn.identity().slerp(q,min(1,dt*(3+5*(1-angle/PI))/max(.35,angle)*.6));o.r.premultiply(turn).normalize()}
   else if(hypot(o.v.x,o.v.z)<.03){o.rest=true;changed()}
  }
 }

 // Loose pieces of sheet, glass, timber and masonry, reused in turn.
 function scraps(geometry,material,total){
  const mesh=new T.InstancedMesh(geometry,material,total);mesh.frustumCulled=false;mesh.receiveShadow=true
  for(let i=0;i<total;i++){mesh.setMatrixAt(i,none);mesh.setColorAt(i,color.set(0xffffff))}
  scene.add(mesh);let next=0
  const make=(p,s,v,c,life,kind)=>{
   const i=next++%total,old=bodies.findIndex(o=>o.mesh===mesh&&o.i===i)
   if(old>=0)bodies.splice(old,1)
   q.set(random()-.5,random()-.5,random()-.5,random()-.5).normalize()
   put(mesh,i,m.compose(p,q,s));mesh.setColorAt(i,color.set(c));mesh.instanceColor.needsUpdate=true
   const o=detach(mesh,i,v,true,life);o.kind=kind;return o
  }
  make.clear=()=>{for(let i=0;i<total;i++)mesh.setMatrixAt(i,none);mesh.instanceMatrix.needsUpdate=true}
  return make
 }
 // A torn, creased polygon for sheet metal and flat splinters for glass.
 function plate(points,folds){
  const v=[],t=[]
  points.forEach(([x,y],i)=>{const [u,w]=points[(i+1)%points.length];v.push(0,0,folds,x,y,i%2?-folds:folds*.4,u,w,(i+1)%2?-folds:folds*.4);t.push(i)})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g
 }
 const sheet=scraps(plate([[-.5,-.4],[-.1,-.5],[.42,-.31],[.5,.12],[.16,.29],[.21,.5],[-.36,.41],[-.29,.07]],.13),new T.MeshPhongMaterial({side:T.DoubleSide,shininess:45,specular:0x777777}),150)
 const shard=scraps(plate([[-.5,-.35],[.38,-.5],[.5,.1],[-.08,.5]],.004),new T.MeshPhongMaterial({side:T.DoubleSide,color:0x9fc4cc,transparent:true,opacity:.62,shininess:120,specular:0xffffff}),170)
 const splinter=scraps(new T.CylinderGeometry(.15,.5,1,4),new T.MeshLambertMaterial(),70)
 const chunk=scraps(new T.DodecahedronGeometry(.5,0),new T.MeshLambertMaterial(),90)

 // Lean a whole object about a line on the ground, until it meets `limit`.
 function lean(tag,axis,pivot,limit,bounce=.3){
  tag.lean={axis:axis.clone().normalize(),pivot:pivot.clone(),limit,bounce,angle:0,speed:.35}
  tag.base=tag.parts.filter(p=>!p.gone).map(p=>{p.mesh.getMatrixAt(p.i,n);return {...p,part:p,m:n.clone()}});tag.held=marks.held(tag.base);tag.start?.();tilts.add(tag)
 }
 function leaning(tag,dt){
  const l=tag.lean;l.speed+=dt*(l.limit>.5?7.5*Math.sin(min(1.5,l.angle+.12)):5);l.angle+=l.speed*dt
  let done=false
  if(l.angle>=l.limit){
   l.angle=l.limit
   if(l.speed>.6&&l.bounce){if(l.limit>.5)sounds('fall',tag.at,min(1,l.speed/4));l.speed*=-l.bounce;l.bounce*=.5}else done=true
  }
  n.makeTranslation(l.pivot.x,l.pivot.y,l.pivot.z).multiply(m.makeRotationAxis(l.axis,l.angle)).multiply(m.makeTranslation(-l.pivot.x,-l.pivot.y,-l.pivot.z))
  for(const p of tag.base)if(!p.part.gone)put(p.mesh,p.i,m.multiplyMatrices(n,p.m))
  marks.carry(tag.held,n);tag.follow?.(n)
  if(done){tilts.delete(tag);for(const p of tag.base)if(!p.part.gone)ray.moved(p.mesh,p.i);changed()}
 }
 function touch(tag){for(const p of tag.parts)keep(p.mesh,p.i)}
 function open(tag){
  // A gap in the fence can be walked through.
  for(const box of tag.blocks)for(const list of [solid,blockers]){const k=list.indexOf(box);if(k>=0){list.splice(k,1);removed.push([list,box])}}
 }
 const gone=(tag,mesh,i)=>{const p=tag?.parts.find(p=>p.mesh===mesh&&p.i===i);if(p)p.gone=true}

 const panes=shards({scene,ground,ray,sounds,size}),glass=panes.hit
 function tin(tag,h,dir){
  const k=tag.hits=(tag.hits||0)+1
  sounds('tin',h.point,1);marks.sparks(h.point,h.normal,4)
  if(k<6){
   // The tear spans several ribs, so it lies just proud of them.
   marks.mark(h.point.clone().addScaledVector(h.normal,.03),h.normal,k===1?.13:.2+.08*k,'tear',h.mesh,h.index)
   if(k===2||k===4){touch(tag);lean(tag,a.crossVectors(up,b.set(dir.x,0,dir.z).normalize()),new V(tag.at.x,.05,tag.at.z),k===2?.045:.07,.45)}
   return
  }
  touch(tag);tilts.delete(tag);open(tag);sounds('fall',tag.at,1)
  for(const p of tag.parts){
   if(p.gone)continue
   p.gone=true;const s=size(p.mesh,p.i),c=paint(p.mesh,p.i).getHex();p.mesh.getMatrixAt(p.i,m);const matrix=m.clone()
   const large=[s.x,s.y,s.z].sort((x,y)=>y-x),near=a.setFromMatrixPosition(matrix).distanceTo(h.point)
   const push=()=>new V(dir.x,.1,dir.z).multiplyScalar(.8+random()*2.2).add(jitter(1.8))
   if(large[1]>.7){
    // The sheet itself is torn to pieces, the ribs bend away whole.
    for(let j=0;j<16;j++){
     const g=p.mesh.geometry.boundingBox,at=new V(T.MathUtils.lerp(g.min.x,g.max.x,random()),T.MathUtils.lerp(g.min.y,g.max.y,random()),T.MathUtils.lerp(g.min.z,g.max.z,random())).applyMatrix4(matrix),r=.28+random()*.5
     sheet(at,new V(r,r*(.7+random()*.8),r*.5),push(),c,0,'tin')
    }
    hide(p.mesh,p.i)
   }else if(random()<.72||near<.6)detach(p.mesh,p.i,push()).kind='tin'
   else hide(p.mesh,p.i)
  }
  changed()
 }
 function knock(tag,dir){
  tag.down=true;touch(tag)
  const bike=b.set(Math.sin(tag.turn),0,Math.cos(tag.turn)),across=new V(bike.z,0,-bike.x),s1=across.dot(dir)<0?-1:1
  lean(tag,new V().crossVectors(up,across.multiplyScalar(s1)),new V(tag.at.x,.05,tag.at.z).addScaledVector(across,.1),1.36);open(tag)
 }
 // The middle of a part: the parts of one vehicle all start from its centre.
 const middle=(mesh,i)=>{const g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();mesh.getMatrixAt(i,m);return g.boundingBox.getCenter(new V()).applyMatrix4(m)}
 // Windows that sit in a door go with it.
 function fall(tag,mesh,i,push){
  gone(tag,mesh,i);const at=middle(mesh,i),half=size(mesh,i).multiplyScalar(.5),e=m.clone().invert(),box=mesh.geometry.boundingBox
  if(mesh.geometry.userData.role==='panel')for(const p of tag.parts){
   if(p.gone||p.mesh.geometry.userData.role!=='glass')continue
   a.copy(middle(p.mesh,p.i)).applyMatrix4(e);if(a.x<box.min.x-.12||a.x>box.max.x+.12||a.z<box.min.z||a.z>box.max.z||a.y<box.min.y-.1||a.y>box.max.y+.35)continue
   p.gone=true;const c=middle(p.mesh,p.i);hide(p.mesh,p.i);for(let j=0;j<16;j++){const r=.02+random()*.05;shard(c.clone().add(jitter(.6)),new V(r,r,r),push.clone().multiplyScalar(.5).add(jitter(1.2)),0xffffff,20,'glass')}sounds('shatter',c,.8,1.1)
  }
  detach(mesh,i,push).kind='metal';sounds('tin',at,min(1,.3+half.length()*.5));changed()
 }
 const holds={small:2,lamp:2,bumper:5,panel:7,fitting:6}
 function ride(tag,h,dir){
  const {mesh,index:i}=h,{role}=mesh.geometry.userData,cycle=tag.kind==='bike',k=tag.hits=(tag.hits||0)+1,own=count(mesh,i)
  if(role==='wheel'&&mesh.geometry.userData.name!=='crank')sounds('hiss',h.point,1)
  else if(role==='lamp'){sounds(own>1?'shatter':'crack',h.point,.7,1.3);for(let j=0;j<7;j++){const r=.012+random()*.03;shard(h.point.clone(),new V(r,r,r),h.normal.clone().multiplyScalar(1+random()*1.6).add(jitter(1.5)),0xffffff,14,'glass')}}
  else{sounds('metal',h.point,1);marks.sparks(h.point,h.normal,6);stamp(h,.05,'dent')}
  if(blast.hit(tag,h))return
  // Three hits are enough to push a parked bike over its wheels.
  if(cycle&&k===3&&!tag.down){knock(tag,dir);return}
  if(role==='wheel'&&!cycle&&own===2&&!tag.flat){
   // A flat tyre lets that corner down.
   tag.flat=true;touch(tag);const out=middle(mesh,i).setY(0).sub(new V(tag.at.x,0,tag.at.z))
   lean(tag,new V().crossVectors(up,out),new V(tag.at.x,.05,tag.at.z).sub(out),.03,.4);return
  }
  if(tilts.has(tag))return
  const kick=new V(dir.x,.25,dir.z).multiplyScalar(1.3).addScaledVector(h.normal,.5)
  if(role==='lamp'&&own===2){gone(tag,mesh,i);hide(mesh,i);return}
  if(own>=(holds[role]||99)){fall(tag,mesh,i,kick.add(jitter(.9)));return}
  if(tag.pedal&&k===10){for(const p of tag.parts)if(!p.gone&&p.mesh.geometry.userData.role!=='hull')fall(tag,p.mesh,p.i,kick.clone().multiplyScalar(.6).add(jitter(2)));return}
  // Flakes of paint and torn sheet where the same place is hit again.
  if(own%4===0)for(let j=0;j<3;j++)sheet(h.point.clone().addScaledVector(h.normal,.06),new V(.05+random()*.09,.04+random()*.08,.05),h.normal.clone().multiplyScalar(1.4).add(jitter(1.6)),paint(mesh,i).getHex(),25,'metal')
 }
 function vehicle(tag,h,dir){
  if(h.mesh.geometry.userData.ride){ride(tag,h,dir);return}
  const {mesh,index:i}=h,k=tag.hits=(tag.hits||0)+1,s=size(mesh,i),long=max(s.x,s.y,s.z),own=count(mesh,i)
  const cycle=tag.kind==='bike',tyre=paint(mesh,i).getHex()===0x23242a
  sounds(tyre?'hiss':'metal',h.point,1);if(!tyre)marks.sparks(h.point,h.normal,5)
  stamp(h,long>1?.085:.05,'dent')
  if(blast.hit(tag,h))return
  const kick=new V(dir.x,.25,dir.z).multiplyScalar(cycle?1.6:1.2)
  if(cycle&&k===3&&!tag.down){
   // Three hits are enough to push a parked bike over its wheels.
   knock(tag,dir);return
  }
  if(!cycle&&tyre&&long>.6&&own===2&&!tag.flat){
   // A flat tyre lets that corner of the car down.
   tag.flat=true;touch(tag);mesh.getMatrixAt(i,m);const wheel=new V().setFromMatrixPosition(m).setY(0),out=wheel.clone().sub(new V(tag.at.x,0,tag.at.z))
   lean(tag,new V().crossVectors(up,out),new V(tag.at.x,.05,tag.at.z).sub(out),.032,.4);return
  }
  if(tilts.has(tag))return
  // A motorcycle keeps its engine and frame until the tank goes.
  const motor=cycle&&!tag.pedal
  if(long<=(cycle?1.1:1.3)&&own>=(motor?long<.35?3:99:long<.35?1:cycle?2:3)||tag.pedal&&k>9){
   gone(tag,mesh,i);detach(mesh,i,kick.add(jitter(1.4))).kind='metal'
   if(tag.pedal&&k>9){
    // Past ten hits the frame comes apart.
    for(const p of tag.parts)if(!p.gone&&random()<.3){p.gone=true;detach(p.mesh,p.i,kick.clone().multiplyScalar(.5).add(jitter(2.4))).kind='metal'}
   }
  }else if(long>1.3&&own%5===0&&own<=20){
   // Large body panels buckle a little further each time.
   keep(mesh,i);mesh.getMatrixAt(i,m);const p=new V(),r=new T.Quaternion(),z=new V();m.decompose(p,r,z)
   r.premultiply(turn.setFromAxisAngle(jitter(1).normalize(),.022));p.addScaledVector(dir,.025);put(mesh,i,m.compose(p,r,z));ray.moved(mesh,i)
   for(let j=0;j<3;j++)sheet(h.point.clone().addScaledVector(h.normal,.08),new V(.1+random()*.14,.08+random()*.14,.08),h.normal.clone().multiplyScalar(1.4).add(jitter(1.6)),paint(mesh,i).getHex(),25,'metal')
  }
 }
 // An air conditioner dents, works loose on its bracket, smokes, then bursts.
 function cooler(tag,h,dir){
  const {mesh,index:i}=h,k=tag.hits=(tag.hits||0)+1,s=size(mesh,i),long=max(s.x,s.y,s.z)
  sounds(k%3?'metal':'tin',h.point,1);marks.sparks(h.point,h.normal,5)
  if(blast.hit(tag,h))return
  if(long<.7&&count(mesh,i)>=2){gone(tag,mesh,i);detach(mesh,i,tag.front.clone().multiplyScalar(1+random()).add(jitter(1.2))).kind='metal';return}
  stamp(h,.06,'dent')
  if(k===4||k===7){
   const held=marks.held(tag.parts),turned=new T.Matrix4().makeRotationAxis(tag.front,k===4?.07:-.13),c=tag.centre
   turned.premultiply(n.makeTranslation(c.x,c.y,c.z)).multiply(n.makeTranslation(-c.x,-c.y,-c.z))
   for(const p of tag.parts)if(!p.gone){keep(p.mesh,p.i);p.mesh.getMatrixAt(p.i,m);put(p.mesh,p.i,m.premultiply(turned));ray.moved(p.mesh,p.i)}
   marks.carry(held,turned);sounds('snap',h.point,.6);changed()
  }
 }
 function wood(h,dir){
  const {mesh,index:i}=h,s=size(mesh,i),thick=min(s.x,s.z),own=count(mesh,i)
  sounds('wood',h.point,1);stamp(h,.08+random()*.04,'wood')
  for(let j=0;j<3;j++)splinter(h.point.clone().addScaledVector(h.normal,.05),new V(.012,.05+random()*.1,.012),h.normal.clone().multiplyScalar(1.3+random()*2).add(jitter(1.8)),0xd2ab78,20,'wood')
  if(thick<.24&&own>=4){
   // The branch snaps and brings down the leaves around its middle and tip.
   mesh.getMatrixAt(i,m);const tip=new V(0,.5,0).applyMatrix4(m),mid=new V().setFromMatrixPosition(m)
   for(const at of [tip,mid])for(const e of ray.near(at,1.1).slice(0,9))leaf(e,at,true)
   detach(mesh,i,new V(dir.x,0,dir.z).multiplyScalar(.6)).kind='wood';sounds('snap',h.point,1)
  }else if(own%6===0)stamp(h,.3,'wood')
 }
 const b0=new T.Color(0x7fa84a)
 function shrink(mesh,i,k){keep(mesh,i);mesh.getMatrixAt(i,m);put(mesh,i,m.multiply(n.makeScale(k,k,k)));ray.moved(mesh,i)}
 // Sprigs are small copies of the leaf card itself, falling like a loose sail.
 const sprigs=new Map(),cards=tiles.map(t=>t[0]).filter(o=>o.material.alphaTest&&!o.material.userData.canopy&&o.material.userData.range>50&&o.geometry.parameters?.widthSegments===2)
 const span=g=>{if(!g.boundingBox)g.computeBoundingBox();const s=g.boundingBox.getSize(new T.Vector3());return max(s.x,s.y,s.z)}
 function sprig(from,i,at){
  const src=cards.includes(from)?from:cards.find(o=>o.geometry.parameters.heightSegments===2);if(!src)return
  let s=sprigs.get(src.geometry)
  if(!s){
   const mesh=new T.InstancedMesh(src.geometry,src.material,70);mesh.frustumCulled=false;mesh.receiveShadow=true
   for(let j=0;j<70;j++){mesh.setMatrixAt(j,none);mesh.setColorAt(j,color.set(0xffffff))}
   scene.add(mesh);sprigs.set(src.geometry,s={mesh,next:0,list:[]})
  }
  const j=s.next++%70;s.mesh.setColorAt(j,paint(from,i));s.mesh.instanceColor.needsUpdate=true
  s.list[j]={p:at.clone().add(jitter(.3)),v:jitter(1.2),az:random()*6.28,swing:random()*6.28,rate:2.3+random()*1.2,yaw:random()*6.28,spin:(random()-.5)*2.4,size:(.45+random()*.4)/span(src.geometry),life:22+random()*8,rest:false}
 }
 const euler=new T.Euler()
 function drift(dt){
  for(const {mesh,list} of sprigs.values()){
   let moving=false
   list.forEach((s,j)=>{
    if(s.life<=0||s.rest&&(s.life-=dt)>1)return
    moving=true
    if(!s.rest){
     s.swing+=s.rate*dt;s.yaw+=s.spin*dt;const tilt=.75*Math.sin(s.swing)
     // Lift slides the sail sideways while it is tilted, drag holds it back.
     s.v.x+=(Math.cos(s.az)*Math.sin(tilt)*7-s.v.x*2.2+.4)*dt;s.v.z+=(Math.sin(s.az)*Math.sin(tilt)*7-s.v.z*2.2)*dt
     s.v.y+=(-9.81+4.1*s.v.y*s.v.y*Math.cos(tilt)**2*(s.v.y<0?1:-1))*dt;s.p.addScaledVector(s.v,dt)
     const low=ground(s.p.x,s.p.z)+.07;if(s.p.y<=low){s.p.y=low;s.rest=true}
     euler.set(-PI/2+(s.rest?0:tilt),0,s.yaw,'YXZ')
    }else euler.set(-PI/2,0,s.yaw,'YXZ')
    const k=s.size*min(1,max(0,s.life));put(mesh,j,s.life<=0?none:m.compose(s.p,q.setFromEuler(euler),b.set(k,k,k*(s.rest?.25:1))))
   })
   if(moving)mesh.instanceMatrix.needsUpdate=true
  }
 }
 function leaf({mesh,index:i},at,torn=false){
  const s=size(mesh,i),low=s.y<.75&&mesh.material.userData.range<50,k=count(mesh,i),crown=mesh.material.userData.canopy
  if(low)marks.leaves(at,5,0x7c9a45)
  else{
   // Torn leaves flutter down, and whole sprigs come away with them.
   const c=paint(mesh,i).clone().lerp(b0,.5).multiplyScalar(1.5),last=!crown&&(torn||k>=6)
   marks.leaves(at,last?34:17,c,true,min(.8,max(s.x,s.y)*.35))
   // The shock shakes more loose from the boughs around.
   marks.leaves(at,7,c,true,1.5)
   if(last||random()<.8)sprig(mesh,i,at)
   if(last)sprig(mesh,i,at)
   if(crown){
    // A crown thins out as it is shot, down to the bare branches.
    if(k>=22)hide(mesh,i)
    else if(k%3===0)shrink(mesh,i,.91)
    return
   }
   if(!last)shrink(mesh,i,.92)
  }
  if(low&&k<=2){
   // Grass is cut down to stubble.
   keep(mesh,i);mesh.getMatrixAt(i,m);const p=new V(),r=new T.Quaternion(),z=new V();m.decompose(p,r,z)
   p.y-=z.y*.27;z.y*=.45;put(mesh,i,m.compose(p,r,z));ray.moved(mesh,i)
  }else if(torn||k>=3)hide(mesh,i)
 }
 function wall(h,dir,kind,c){
  const {mesh,index:i,point:p}=h
  const place=[Math.round(p.x/.3),Math.round(p.y/.3),Math.round(p.z/.3)].join(' '),k=(craters.get(place)||0)+1;craters.set(place,k)
  sounds('stone',p,1);stamp(h,.085+random()*.045,'stone')
  marks.dust(p,h.normal,c,1);marks.chips(p,h.normal,5,c)
  // Repeated hits knock the plaster off around one spot.
  if(k===4||k===9||k===16){
   stamp(h,k===4?.34:k===9?.55:.75,kind==='brick'?'brick':'spall');marks.dust(p,h.normal,c,2.2)
   for(let j=0;j<7;j++){const r=.025+random()*.05;chunk(p.clone().addScaledVector(h.normal,.08).add(jitter(.2)),new V(r,r*.7,r*1.2),h.normal.clone().multiplyScalar(1+random()*1.8).add(jitter(1.4)),color.set(c).multiplyScalar(.78).getHex(),0,'stone')}
  }
 }
 const boards=signs({world,scene,panels,marks,sounds,keep,put,hide,detach,lean,tilts,open,bodies,hidden,paint,changed,plain:mapped})
 const blast=blasts({world,scene,panels,marks,sounds,keep,put,hide,detach,tilts,hidden,paint,changed,boards,glass,shard,sheet,glassy,size,middle,knock,quake})
 // Decide what was struck. Returns true when the bullet flies on through it.
 // A burst wanders, and pipes, rails and grilles stand before many units. A
 // bullet that passes through or right beside one still counts against it.
 const coolers=world.groups.filter(g=>g.kind==='ac')
 function beside(h,dir){
  const slack=.24+min(.36,.013*(h.distance||0));let best=null,near=1.7
  for(const u of coolers){
   if(u.wrecked||dir.dot(u.front)>.25)continue
   const x=h.point.x-u.centre.x,y=h.point.y-u.centre.y,z=h.point.z-u.centre.z;if(x*x+y*y+z*z>9)continue
   const f=u.front;let from=-2,to=near
   for(const [p,d,r] of [[x*f.z-z*f.x,dir.x*f.z-dir.z*f.x,u.half.x+slack],[y,dir.y,u.half.y+slack],[x*f.x+z*f.z,dir.x*f.x+dir.z*f.z,u.half.z+.1]]){
    if(Math.abs(d)<1e-5){if(Math.abs(p)>r)to=-9;continue}
    const a=(-r-p)/d,b=(r-p)/d;from=max(from,min(a,b));to=min(to,max(a,b))
   }
   if(from<=to){best=u;near=max(from,0)}
  }
  if(!best)return
  const shell=best.parts.filter(p=>!p.gone).sort((a,b)=>size(b.mesh,b.i).lengthSq()-size(a.mesh,a.i).lengthSq())[0]
  if(shell)cooler(best,{mesh:shell.mesh,index:shell.i,point:best.centre.clone().addScaledVector(best.front,best.half.z).add(new V((random()-.5)*.4,(random()-.5)*.3,(random()-.5)*.4).projectOnPlane(best.front)),normal:best.front.clone()},dir)
 }
 function strike(h,dir){
  const {mesh,index:i}=h,tag=tagOf(mesh,i),g=mesh.geometry
  if(!tag||tag.kind==='sign'||tag.kind==='tin')beside(h,dir)
  if(tag?.kind==='sign'||!tag){if(boards.strike(h,dir,tag))return}
  if(glassy(mesh)){
   if(tag){tag.hits=(tag.hits||0)+1;if(blast.hit(tag,h))return}
   return glass(h,dir)
  }
  if(tag?.kind==='tin'){tin(tag,h,dir);return true}
  if(tag?.kind==='ac'){cooler(tag,h,dir);return}
  if(tag){vehicle(tag,h,dir);return}
  if(g===finish.trunk||mesh.material.map===finish.bark){wood(h,dir);return}
  const s=size(mesh,i),long=max(s.x,s.y,s.z),volume=s.x*s.y*s.z
  mesh.getMatrixAt(i,m);const y=m.elements[13],flat=y<.2&&s.y<.2
  let c=paint(mesh,i).getHex()
  if(brick.has(g))c=0xa9583f;else if(stoneLike.has(g)&&c===0xffffff)c=0xcfc6b8
  // A bullet that clips a window grille or mullion still reaches the pane.
  if(!mapped.has(g)&&[s.x,s.y,s.z].sort((x,y)=>x-y)[1]<.09){
   const pane=ray.solidHit(h.point,dir,.6,o=>!glassy(o))
   if(pane&&!tagOf(pane.mesh,pane.index))glass(pane,dir)
  }
  const loose=!mapped.has(g)&&!flat&&long<=1.35&&volume<.2
  if(loose){
   const own=count(mesh,i)
   if(own>=(long<.4?2:4)){detach(mesh,i,new V(dir.x,.2,dir.z).multiplyScalar(1.5).add(jitter(1.3))).kind='stone';marks.dust(h.point,h.normal,c,.7);sounds('stone',h.point,1);return}
  }
  // Thin rods and rails ring, everything else is masonry.
  if(!mapped.has(g)&&min(s.x,s.y,s.z)<.09&&long>.3&&!flat){sounds('metal',h.point,.8);stamp(h,min(.05,min(s.x,s.z)*.9),'dent');marks.sparks(h.point,h.normal,4);return}
  wall(h,dir,brick.has(g)?'brick':'stone',c)
 }
 // Traffic keeps moving while it is shot at. Its engine smokes and goes up
 // after as many hits as that of a parked one; bicycles have none.
 const live=(p,r)=>world.garage.movers.filter(e=>!e.broken&&e.group.visible&&e.group.parent&&(!p||e.group.position.distanceTo(p)<r+e.reach)).map(e=>e.group),owner=o=>{while(o&&!o.userData.mover)o=o.parent;return o}
 function wound(o,p){
  const e=o.userData.mover;if(/cycle|rickshaw/.test(e.id))return
  e.hits=(e.hits||0)+1
  if(e.hits>=SMOKE&&!e.tag){e.tag={kind:/bus|coach/.test(e.id)?'bus':/commuter|tourer/.test(e.id)?'bike':'car',hits:0,burn:{at:p.clone(),next:0,age:0}};blast.burn(e.tag);sounds('hiss',p,1);e.soot=.3}
  if(e.tag)e.tag.hits=e.hits
  if(e.hits>=BLAST)wreckMover(o)
 }
 function wreckMover(o){const e=o.userData.mover;if(e.tag)blast.cool(e.tag);e.tag=null;breach.bomb(o.position.clone().setY(o.position.y+.8),up,{on:o})}
 function traffic(origin,dir,far){
  down.set(origin,dir);down.far=far
  const near=live(origin,far).filter(o=>down.ray.distanceSqToPoint(a.copy(o.position).setY(o.position.y+1))<(o.userData.mover.reach+.3)**2);if(!near.length)return
  const open=h=>glassy(h.object)&&h.object.userData.panes[2].array[3]>0
  const h=down.intersectObjects(near,true).find(h=>!open(h));if(!h)return
  const normal=h.face.normal.clone().transformDirection(h.object.matrixWorld),o=owner(h.object);if(normal.dot(dir)>0)normal.negate()
  world.traffic?.struck(o.userData.mover)
  // The windows of a moving bus break too, and the pieces keep its speed.
  let through=false
  if(glassy(h.object))through=glass({mesh:h.object,index:h.instanceId,face:h.face,uv:h.uv,point:h.point,normal},dir,o.userData.speed)
  else{marks.sparks(h.point,normal,6);sounds('metal',h.point,1)}
  wound(o,h.point);if(through)return
  return h.distance
 }
 const breach=breaches({world,scene,marks,sounds,keep,hide,detach,paint,size,changed,blast,boards,glassy,tagOf,scraps,tin,leaf,lean,quake,ground,shard,sheet,splinter,panels,hidden,removed,middle})
 // Moving traffic in the way of a thrown bomb.
 function sweep(origin,dir,far){
  const thing=world.rooms.meet(origin,dir,far),near=live(origin,3);if(thing)far=thing.distance;if(!near.length)return thing&&{point:thing.point,normal:thing.normal,distance:far}
  down.set(origin,dir);down.far=far;const h=down.intersectObjects(near,true)[0];if(!h)return thing&&{point:thing.point,normal:thing.normal,distance:far}
  const on=owner(h.object)
  return {point:h.point,normal:h.face.normal.clone().transformDirection(h.object.matrixWorld),distance:h.distance,on}
 }
 function bomb(p,n,hit){
  if(n.y>.7&&!hit?.on){down.set(a.set(p.x,p.y+1,p.z),b.set(0,-1,0));down.far=2;p.hard=!!down.intersectObjects(street,false)[0]||!!hit?.h&&p.y<.32||!!indoors(p.x,p.z);const k=p.hard;p=p.clone();p.hard=k}
  breach.bomb(p,n,hit)
  // Whatever drives past close by goes up as well.
  for(const o of live(p,2)){if(o===hit?.on||!o.parent)continue;o.updateMatrixWorld(true);if(new T.Box3().setFromObject(o).distanceToPoint(p)<1.7)wreckMover(o)}
  world.rooms.blast(p);world.rooms.opened(p)
 }
 function floor(p){
  down.set(a.set(p.x,p.y+1,p.z),b.set(0,-1,0));down.far=2
  const at=down.intersectObjects(street,false)[0],hard=!!at
  const dug=breach.pitAt(p.x,p.z)<-.05;p.y=dug?ground(p.x,p.z):max(p.y,at?at.point.y:0)
  marks.mark(p,up,hard?.1:.16,hard?'stone':'earth')
  marks.dust(p,up,hard?0x9a958c:0x7a6244,1.2);marks.chips(p,up,hard?4:7,hard?0x77736c:0x5a4226)
  if(!hard)marks.leaves(p,3,0x7c9a45)
  sounds(hard?'stone':'earth',p,.9)
 }
 function reset(){
  blast.reset();boards.reset();for(const e of world.garage.movers){e.hits=e.soot=0;e.tag=null}
  for(const s of sprigs.values()){s.list.length=0;for(let j=0;j<70;j++)s.mesh.setMatrixAt(j,none);s.mesh.instanceMatrix.needsUpdate=true}
  bodies.length=0;tilts.clear();craters.clear();hits.clear()
  for(const [mesh,list] of originals){for(const [i,data] of list){mesh.instanceMatrix.array.set(data,i*16);ray.moved(mesh,i)}mesh.instanceMatrix.needsUpdate=true}
  originals.clear();breach.reset()
  panes.reset()
  for(const make of [sheet,shard,splinter,chunk])make.clear()
  for(const g of groups){g.hits=0;g.down=g.flat=g.touched=false;g.lean=null;for(const p of g.parts)p.gone=false}
  for(const p of hidden)p.visible=true;hidden.length=0
  while(removed.length){const [list,box]=removed.pop();list.push(box)}
  changed()
 }
 return {breach,bomb,sweep,pitAt:breach.pitAt,boards,blast,panes,strike,floor,traffic,leaf,reset,
  update(dt,eye,night){
   blast.update(dt,eye,night);breach.update(dt)
   for(const o of bodies)step(o,dt),o.dead||o.rest&&o.still||place(o),o.still=o.rest
   for(let k=bodies.length-1;k>=0;k--)if(bodies[k].dead)bodies.splice(k,1)
   for(const g of tilts)leaning(g,dt)
   drift(min(dt,.034));panes.update(dt)
   for(const {group:o} of world.garage.movers){
    const e=o.userData.mover;if(e.tag)e.tag.burn.at.set(0,e.tag.kind==='bus'?1.5:.85,e.s.size[2]*(e.tag.kind==='bike'?0:.3)).applyQuaternion(o.quaternion).add(o.position)
    const was=o.userData.was??=o.position.clone(),v=o.userData.speed??=new V();v.copy(o.position).sub(was).divideScalar(max(dt,.001));if(v.length()>40)v.set(0,0,0);was.copy(o.position)
   }
   boards.update(dt)
  },
  state:()=>({bodies,moved:[...originals.values()].reduce((n,l)=>n+l.size,0),removed:removed.length})}
}
