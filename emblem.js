// The RUET RESCUE logo as real metal: each letter is a bevelled solid that
// flies in, strikes a steel plate and then hangs in moving light.
import * as T from 'three'
import {creased} from './crease.js'
import {shapes} from './logo-shapes.js'
const {sin,cos,PI,min,max,exp}=Math
export const SPAN=4.6,TALL=2.35
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
const outline=([outer,...holes])=>{
 const path=r=>{const p=[];for(let i=0;i<r.length;i+=2)p.push(new T.Vector2(r[i],r[i+1]));return p}
 const s=new T.Shape(path(outer));s.holes=holes.map(h=>new T.Path(path(h)));return s
}
function solid(rings,depth,bevel,rise,steps=1){
 const g=creased(new T.ExtrudeGeometry(outline(rings),{depth,bevelEnabled:true,bevelSize:bevel,bevelOffset:-bevel,bevelThickness:rise,bevelSegments:steps,curveSegments:1}),.5)
 g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3());g.translate(-c.x,-c.y,0)
 // The finish is mapped straight on from the front, letter by letter.
 const p=g.attributes.position,uv=new Float32Array(p.count*2),b=g.boundingBox
 for(let i=0;i<p.count;i++){uv[2*i]=(p.getX(i)+c.x)*.5;uv[2*i+1]=clamp((p.getY(i)-b.min.y)/(b.max.y-b.min.y))}
 g.setAttribute('uv',new T.BufferAttribute(uv,2));return [g,c]
}
function finish(stops,seed,wear){
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512)
 for(const [at,ink] of stops)g.addColorStop(at,ink)
 x.fillStyle=g;x.fillRect(0,0,512,512)
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 // Brushing along the letters, then a few honest scratches.
 for(let i=0;i<1500;i++){const y=rnd()*512,l=60+rnd()*300;x.fillStyle=rnd()<.5?`rgba(255,255,255,${rnd()*.05})`:`rgba(0,10,25,${rnd()*.06})`;x.fillRect(rnd()*600-90,y,l,1)}
 for(let i=0;i<wear;i++){x.strokeStyle=rnd()<.6?'rgba(255,255,255,.35)':'rgba(0,8,20,.4)';x.lineWidth=.6+rnd()*.8;x.beginPath();const a=rnd()*512,b=rnd()*512;x.moveTo(a,b);x.lineTo(a+rnd()*70-20,b+rnd()*46-30);x.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.MirroredRepeatWrapping;t.anisotropy=4;return t
}
// A small studio to be mirrored in the metal: strip lights over a dark floor.
function studio(renderer){
 const s=new T.Scene(),lamp=(ink,power,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(ink).multiplyScalar(power),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 s.background=new T.Color('#0a1626')
 lamp('#eaf4ff',9,9,2.2,0,7,3);lamp('#ffffff',5,1.2,7,-7,2,4);lamp('#5fa8ff',5,2.5,6,-6,-3,2);lamp('#ff7a35',9,2.5,6,7,-2,2);lamp('#ffd2a8',4,7,1.2,2,-6,4);lamp('#b9d4f2',.75,9,3.4,0,3.2,9);lamp('#0c1a2c',1,20,8,0,-4.5,10)
 const maker=new T.PMREMGenerator(renderer),map=maker.fromScene(s,.03).texture;maker.dispose();return map
}
export function emblem(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.debug.checkShaderErrors=false
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.setClearColor(0,0)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,60),logo=new T.Group();scene.add(logo);scene.environment=studio(renderer)
 const steel=new T.MeshPhysicalMaterial({color:'#e4f0ff',envMapIntensity:1.45,metalness:.6,roughness:.24,clearcoat:.5,clearcoatRoughness:.12,map:finish([[0,'#ffffff'],[.46,'#dce9f7'],[.5,'#ffffff'],[.51,'#5d7896'],[.72,'#a9bfd6'],[1,'#f3f8fd']],11,60)})
 const paint=finish([[0,'#ffd257'],[.44,'#ff9a26'],[.5,'#ffd27a'],[.51,'#e84a00'],[.75,'#ff7a14'],[1,'#ffb03a']],29,42)
 const navy=new T.MeshPhysicalMaterial({color:'#1b3654',metalness:.8,roughness:.38,clearcoat:.35,clearcoatRoughness:.3}),line=new T.MeshBasicMaterial({color:'#ff6a22'})
 const parts=[]
 const add=(rings,kind,i,n)=>{
  const bar=kind==='bars',[g,c]=solid(rings,.2,bar?.034:.05,bar?.05:.075)
  // Orange parts carry their own material, so each can glow by itself.
  const m=new T.Mesh(g,kind==='steel'?steel:new T.MeshPhysicalMaterial({metalness:.55,roughness:.3,clearcoat:.6,clearcoatRoughness:.12,map:paint,emissive:'#ff4a08',emissiveIntensity:0}))
  logo.add(m);parts.push({m,kind,home:[c.x,c.y,0],i,at:0,struck:false,bend:kind==='hot'?1:-1});return m
 }
 shapes.steel.forEach((r,i)=>add(r,'steel',i));shapes.hot.forEach((r,i)=>add(r,'hot',i));shapes.bars.forEach((r,i)=>add(r,'bars',i))
 // Letters land one after another, the stripes last.
 parts.forEach((p,k)=>{p.at=.3+k*.085+(p.kind==='bars'?.1:0)})
 const plates=[[shapes.plate,.16,-.24,navy],[shapes.rim,.05,-.3,line]].map(([r,d,z,mat])=>{const [g,c]=solid(r,d,.022,.022);const m=new T.Mesh(g,mat);m.position.set(c.x,c.y,z);m.userData.z=z;logo.add(m);return m})
 const key=new T.DirectionalLight('#f6faff',3.3);key.position.set(-2,4,5);scene.add(key)
 const sweep=new T.PointLight('#ffffff',0,5,1.6),warm=new T.PointLight('#ff6a22',5,7,1.6);scene.add(sweep,warm)
 const done=parts.at(-1).at+.42
 // From here on a part waits, unseen, until its shader is ready.
 renderer.patient=true
 let per=1
 return {
  done,
  warm(){renderer.waiting=0;this.draw(done,0,0,true);return !renderer.waiting},
  // Centre the view on the logo itself, so it is never seen askew.
  resize(W,H,cx,cy,w){
   per=w/SPAN;const d=H/per/2/Math.tan(cam.fov*PI/360);cam.position.z=d;cam.aspect=W/H;cam.near=.3;cam.far=d+12
   cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio||1,1.6));renderer.setSize(W,H,false)
  },
  // Returns where letters have just struck, in pixels from the centre.
  draw(t,px=0,py=0,still=false){
   const hits=[]
   let jar=0
   for(const p of parts){
    const T0=.42,k=still?1:clamp((t-p.at)/T0),far=1-k*k*(3-2*k)*.35-k**3*.65,since=t-p.at-T0,[x,y,z]=p.home,m=p.m
    m.visible=k>0
    if(k===1&&!p.struck){p.struck=true;if(!still)hits.push([x*per,-y*per,p.kind])}
    if(k<1)p.struck=false
    const ring=since>0&&!still?exp(-since*9)*sin(since*38):0;if(since>0&&!still)jar+=exp(-since*8)
    m.position.set(x+far*p.bend*2.6,y+far*(p.i%2?1.3:-1.1),z+far*5.2-ring*.1);m.rotation.set(far*1.5,far*p.bend*-2.2,far*.7*p.bend)
    // Struck metal is white hot for a moment; the stripes then run in turn.
    if(p.kind==='hot')m.material.emissiveIntensity=since>0&&!still?2.6*exp(-since*2.6)+.1:.1
    if(p.kind==='bars'){const run=(t*1.15-p.i*.17)%1.6;m.material.emissiveIntensity=.12+(still?.25:1.5*exp(-(((run-.3)/.13)**2)))}
   }
   const base=still?1:clamp((t-.12)/.45),up=1-(1-base)**3
   for(const m of plates){m.scale.set(up,.02+.98*up,1);m.visible=base>0}
   const flare=still?0:exp(-max(0,t-done)*2.4)*(t>done)
   line.color.setRGB(1+1.6*flare,.17+.09*sin(t*2.2)+.75*flare,.03+.4*flare)
   jar=min(jar,1.6)*.012
   logo.rotation.set(still?-.05:-.04+sin(t*.8)*.035-py*.1+jar*sin(t*71),still?-.16:-.05+sin(t*.55)*.13+px*.22,.052+(still?0:sin(t*.7)*.008+jar*sin(t*57)))
   logo.position.set(jar*sin(t*83),(still?0:sin(t*1.1)*.03)+jar*cos(t*77),0);logo.scale.setScalar(1+.05*flare)
   const q=((t-done)%4.6)/1.25;sweep.intensity=still?0:t>done&&q<1?15*sin(PI*q):0;sweep.position.set(-2.6+5.2*q,1.1-1.5*q,.95)
   warm.position.set(2.1*cos(t*.9),-1.5,1.5)
   renderer.render(scene,cam);return hits
  }
 }
}
