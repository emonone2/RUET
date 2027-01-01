import * as T from 'three'
import {HEAD,HR,PL,PR,SL,SR} from './crew.js'
// The last guard of a building falls in slow motion: the camera rides behind
// the bullet, waits beside the guard for it to strike and circles the fall.
const V=T.Vector3,{min,max,sin,cos,PI,abs}=Math,ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
export function cinema({scene,cam,ray,panel,sound}){
 // The bullet, larger than life so that it can be seen, and the air behind it.
 const bullet=new T.Group(),copper=new T.MeshStandardMaterial({color:0xd98a4a,metalness:.55,roughness:.3,emissive:0x6a3410}),brass=new T.MeshStandardMaterial({color:0xe8c060,metalness:.6,roughness:.3,emissive:0x5a4210})
 const turned=(list,mat)=>new T.Mesh(new T.LatheGeometry(list.map(p=>new T.Vector2(...p)),22).rotateX(-PI/2),mat)
 bullet.add(turned([[0,-.03],[.0085,-.03],[.0095,-.026],[.0095,.004],[.0084,.016],[.0058,.027],[.002,.0345],[0,.036]],copper),turned([[.0097,-.014],[.0101,-.013],[.0101,-.008],[.0097,-.007]],brass))
 for(let i=0;i<6;i++){const m=new T.Mesh(new T.BoxGeometry(.0012,.0012,.02),brass);m.position.set(.0095*cos(i*PI/3),.0095*sin(i*PI/3),.006);m.rotation.z=i*PI/3;bullet.add(m)}
 const air=o=>new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false})
 const wake=new T.Mesh(new T.CylinderGeometry(.006,.0005,1.5,12,1,true).rotateX(-PI/2).translate(0,0,.78),air(.2)),rings=[0,1,2,3].map(()=>new T.Mesh(new T.TorusGeometry(1,.05,6,40),air(.2)))
 const path=new T.Mesh(new T.CylinderGeometry(.004,.004,1,6,1,true).rotateX(PI/2).translate(0,0,.5),new T.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:.6,depthWrite:false,fog:false}))
 // A mark over the place that was struck, seen through everything.
 const over=()=>new T.MeshBasicMaterial({color:0xff5a1e,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}),mark=new T.Group();mark.add(new T.Mesh(new T.RingGeometry(.085,.094,48),over()),new T.Mesh(new T.RingGeometry(.93,1,64),over()))
 for(let i=0;i<4;i++){const m=new T.Mesh(new T.PlaneGeometry(.035,.007).translate(.11,0,0).rotateZ(i*PI/2),over());mark.add(m)}
 const all=[bullet,wake,path,mark,...rings];for(const m of all){m.visible=false;m.frustumCulled=false;m.renderOrder=m===mark?9:3;scene.add(m)}
 const struck=new V(),tmp2=new V(),at=new V(),look=new V(),side=new V(),up=new V(0,1,0),tmp=new V(),body=new V(),shift=new V(),home=new V(),homeTurn=new T.Euler()
 let f=null
 // The best place to watch a point from: nothing solid and few leaves between,
 // as level as can be, and near the wanted side.
 function room(p,d,n,turns){
  let best=null,least=99
  for(const [j,rise] of [.14,.5,1,1.9].entries())for(const [i,a] of turns.entries()){
   const cost=j*.9+i*.25;if(cost>=least)continue
   const s=d.clone().setY(0).normalize().applyAxisAngle(up,a).setY(rise).normalize(),far=clear(p,s,n),from=p.clone().addScaledVector(s,far),back=s.clone().negate()
   const h=ray().solidHit(from,back,far-.35),sum=cost+(n-far)*5+(h?6:0)+ray().leaves(from,back,far-.2).length*1.5+min(6,ray().near(from,.7).length)
   if(sum<least){least=sum;best=s}
  }
  return best
 }
 // How far the camera can back off. What touches the body itself is passed over.
 const clear=(from,dir,n)=>{const h=ray().solidHit(tmp2.copy(from).addScaledVector(dir,.6),dir,n-.35);return h?max(.6,min(n,h.distance+.35)):n}
 // The struck place on the body as it is now.
 function spot(){const w=f.who.world;return f.trunk<0?struck.copy(w[f.joint]):struck.addVectors(w[SL],w[SR]).lerp(tmp.addVectors(w[PL],w[PR]),f.trunk).multiplyScalar(.5)}
 function words(big,small){panel.children[1].innerHTML='<b></b><span></span>';panel.children[1].children[0].textContent=big;panel.children[1].children[1].textContent=small;panel.classList.toggle('on',!!big)}
 const place=()=>{const w=f.who.world;return f.part==='head'?'মাথায়':f.part!=='body'?f.joint<=HR?'হাতে':'পায়ে':f.b.y-w[PL].y<.45*(w[SL].y-w[PL].y)?'পেটে':'বুকে'}
 const film={
  get on(){return !!f},
  // a: muzzle, b: where it strikes, strike(): lets the blow fall. Without a
  // bullet (a knife, a blast) the film opens at the blow itself.
  start({a,b,who,joint,part,how='',gun='',strike}){
   f={t:0,a:a?.clone(),b:b.clone(),who,joint,part,how,gun,strike,hit:false};home.copy(cam.position);homeTurn.copy(cam.rotation)
   f.dir=a?b.clone().sub(a):b.clone().sub(home);f.far=f.dir.length()||1;f.dir.normalize();if(a){f.b.addScaledVector(f.dir,.1);f.far+=.1}f.side=room(f.b,f.dir,1.35,[1.45,-1.45,1.1,-1.1,1.9,-1.9,.7,-.7,2.4,-2.4]);f.rest=room(tmp.copy(f.b).addScaledVector(f.dir,.5).setY(who.y+.3).clone(),f.side,2.7,[-.5,.5,0,-1,1,-1.5,1.5,2.2,-2.2,3.1]);f.ride=a&&f.far>3?min(2.3,1+f.far*.03):0;f.near=a?1.05:0;f.end=f.ride+f.near+3.4
   // How far down the trunk it struck, so that the mark stays there.
   const w=who.world,high=(w[SL].y+w[SR].y)/2,low=(w[PL].y+w[PR].y)/2;f.trunk=a&&part==='body'?min(1,max(0,(high-f.b.y)/max(.1,high-low))):-1
   shift.copy(f.b).sub(spot());side.crossVectors(f.dir,up).normalize();who.blend=true
   document.body.classList.add('film');words('','');if(a)sound()?.part('glide')
  },
  // Taps may still be meant for the trigger until the blow has been seen.
  skip(sure){if(f&&f.t>(sure?.5:f.ride+f.near+.8))f.t=max(f.t,f.end-.12)},
  stop(){
   if(!f)return
   if(!f.hit){f.hit=true;f.strike?.()}
   f.who.blend=false;f=null;cam.position.copy(home);cam.rotation.copy(homeTurn);for(const m of all)m.visible=false;document.body.classList.remove('film');words('','')
  },
  // Moves the camera on by real time and tells how much time the world gets.
  update(dt){
   f.t+=dt;if(f.t>=f.end){film.stop();return dt}
   const {t,ride,near}=f,since=t-ride-near;let rate=.02,view=46
   if(since<0){
    const riding=t<ride,u=riding?t/ride:(t-ride)/near
    // It leaves the muzzle slowly, rushes over the ground and slows again.
    const s=riding?max(.25,(f.far-1.5)*ease(u*.92+.04)):f.far-1.5*min(1,f.far/1.5)*(1-u**1.25)
    at.copy(f.a).addScaledVector(f.dir,s);bullet.position.copy(at);bullet.quaternion.setFromUnitVectors(tmp.set(0,0,-1),f.dir);bullet.rotateZ(t*26);bullet.scale.setScalar(riding?1:.85)
    wake.position.copy(at);wake.quaternion.setFromUnitVectors(tmp.set(0,0,-1),f.dir);path.position.copy(f.a);path.quaternion.setFromUnitVectors(tmp.set(0,0,1),f.dir);path.scale.set(.5,.5,max(.01,s-.03))
    rings.forEach((m,i)=>{const k=(t*2.4+i/4)%1;m.position.copy(at).addScaledVector(f.dir,-.03-k*.75);m.quaternion.copy(wake.quaternion);m.scale.setScalar(.014+.06*k);m.material.opacity=.3*(1-k)})
    bullet.visible=wake.visible=path.visible=true;for(const m of rings)m.visible=true
    if(riding){
     const a=.9-1.5*u;cam.position.copy(at).addScaledVector(f.dir,-.34-.12*u).addScaledVector(side,.13*sin(a)).addScaledVector(up,.055+.05*cos(a));look.copy(at).addScaledVector(f.dir,.9);view=52-8*u
    }else{
     const n=clear(f.b,f.side,1.35);cam.position.copy(f.b).addScaledVector(f.side,n).addScaledVector(f.dir,-.25);look.copy(at).lerp(f.b,.45+.4*u);view=44
    }
   }else{
    if(!f.hit){
     const where=f.a&&place();f.hit=true;f.strike?.();sound()?.part('impact');bullet.visible=wake.visible=false;for(const m of rings)m.visible=false
     const d=f.who.front,k=d.x*f.dir.x+d.z*f.dir.z,from=k<-.45?'সামনে থেকে':k>.45?'পেছন থেকে':'পাশ থেকে'
     words(f.how||where+' গুলি লেগেছে',[f.a&&f.joint===HEAD&&'HEADSHOT',f.a&&from,f.gun,f.a&&Math.round(f.far)+' মিটার দূর থেকে'].filter(Boolean).join('  •  '))
    }
    // Hardly any time at first, then more of it as the body goes down.
    rate=since<.55?.05:.05+.37*ease((since-.55)/1.6)
    body.set(0,0,0);for(const p of f.who.world)body.addScaledVector(p,1/f.who.world.length)
    mark.visible=!!f.a;mark.position.copy(spot()).addScaledVector(shift,max(0,1-since*1.5))
    const k=ease((since-.25)/2.6);look.copy(f.b).lerp(body,k);const goal=1.35+1.35*k;tmp.copy(f.side).lerp(f.rest,k);if(tmp.lengthSq()<.1)tmp.y+=.5
    tmp.normalize();f.back=min(clear(look,tmp,goal),(f.back??1.35)+dt*2.2);const n=f.back;cam.position.copy(look).addScaledVector(tmp,n).addScaledVector(f.dir,-.25*(1-k));view=44+6*k
    mark.quaternion.copy(cam.quaternion);const r=min(1,since/.35);mark.children[1].scale.setScalar(.05+.5*ease(r));mark.children[1].material.opacity=.5*(1-r);mark.scale.setScalar(1+.06*sin(since*9));path.material.opacity=.6*max(0,1-since/1.6);path.visible=!!f.a&&since<1.6
   }
   if(since<0)path.material.opacity=.45
   cam.up.set(0,1,0);cam.lookAt(look);if(mark.visible)mark.quaternion.copy(cam.quaternion)
   cam.fov=cam.aspect<.8?view+18:view;cam.near=.06;cam.updateProjectionMatrix();return dt*rate
  }
 }
 return film
}
