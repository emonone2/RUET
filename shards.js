import * as T from 'three'
import {glassLight,pack,rim,sashes} from './glazing.js'
import {mirrorCode,mirrorUniforms} from './mirror.js'
// Panes of glass. A bullet drills a small hole with short cracks; the sixth
// cracks the sheet from edge to edge, and the next one brings it down. The
// sheet is cut along spokes and rings round that last hole, so the pieces fit
// together exactly, and each falls as a thin rigid plate with its own corners.
const V=T.Vector3,{random,min,max,abs,ceil,floor,hypot,PI,sqrt,cos,sin,exp}=Math
const SLOTS=1300,CORNERS=6,THICK=.005
export const CRACK=6
const none=new T.Matrix4().makeScale(0,0,0)

// Convex outlines, as lists of [x,y] in metres on the sheet.
const extent=p=>{let a=0;for(let i=0;i<p.length;i++){const [x,y]=p[i],[u,v]=p[(i+1)%p.length];a+=x*v-u*y}return a/2}
function centre(p){
 let a=0,x=0,y=0
 for(let i=0;i<p.length;i++){const [u,v]=p[i],[s,t]=p[(i+1)%p.length],k=u*t-s*v;a+=k;x+=(u+s)*k;y+=(v+t)*k}
 return abs(a)<1e-9?[p[0][0],p[0][1]]:[x/a/3,y/a/3]
}
// The part of an outline where a*x+b*y<=c.
function clip(p,a,b,c){
 const out=[]
 for(let i=0;i<p.length;i++){
  const u=p[i],v=p[(i+1)%p.length],s=a*u[0]+b*u[1]-c,t=a*v[0]+b*v[1]-c
  if(s<=0)out.push(u)
  if(s<0&&t>0||s>0&&t<0){const k=s/(s-t);out.push([u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k])}
 }
 return out
}
// Six corners are enough; the shortest sides go first.
function simple(p){
 while(p.length>CORNERS){
  let best=0,least=1e9
  for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],d=hypot(u[0]-v[0],u[1]-v[1]);if(d<least){least=d;best=i}}
  p.splice(best,1)
 }
 return p
}
function halve(p,x,y,angle){
 const a=cos(angle),b=sin(angle),c=a*x+b*y
 return [clip(p,a,b,c),clip(p,-a,-b,-c)].filter(q=>q.length>2&&abs(extent(q))>2e-6).map(simple)
}
// How a sheet of w by h metres breaks when it is struck at x, y.
export function pattern(w,h,x,y,vehicle){
 const out=[],frame=p=>{p=clip(p,-1,0,0);p=clip(p,1,0,w);p=clip(p,0,-1,0);p=clip(p,0,1,h);return p}
 const keep=p=>{if(p.length<3)return;if(extent(p)<0)p.reverse();if(extent(p)>6e-6)out.push(simple(p))}
 if(vehicle){
  // Toughened glass falls to dice all at once.
  const size=max(.055,sqrt(w*h/210)),nx=max(3,ceil(w/size)),ny=max(3,ceil(h/size)),at=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)at.push([w*(i+(i%nx?(random()-.5)*.66:0))/nx,h*(j+(j%ny?(random()-.5)*.66:0))/ny])
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;keep([at[k],at[k+1],at[k+nx+2],at[k+nx+1]])}
  return out
 }
 const n=10+floor(random()*5),turn=random()*6.28,spokes=[]
 for(let i=0;i<n;i++)spokes.push(turn+(i+(random()-.5)*.62)/n*2*PI)
 // Rings lie close round the hole and wide apart further out.
 const radii=[.03,.085,.19,.4,.78,1.5,9],rings=spokes.map(()=>radii.map((r,k)=>k===6?r:r*(.78+random()*.44)))
 const on=(i,k)=>{const a=spokes[i%n]+.05*sin(k*2.1+i),r=rings[i%n][k];return [x+r*cos(a),y+r*sin(a)]}
 for(let i=0;i<n;i++)for(let k=0;k<radii.length;k++){
  // Some sectors run on without a ring, which leaves the long blades.
  const skip=k>1&&k<5&&random()<.3?1:0
  keep(frame(k?[on(i,k-1),on(i,k+skip),on(i+1,k+skip),on(i+1,k-1)]:[[x,y],on(i,0),on(i+1,0)]))
  k+=skip
 }
 // No piece is left larger than a window blade would be.
 const limit=max(.05,w*h/26)
 for(let i=0;i<out.length&&out.length<170;i++){
  if(extent(out[i])<limit)continue
  const [u,v]=centre(out[i]),parts=halve(out[i],u,v,random()*PI);if(parts.length===2){out.splice(i,1,parts[0]);out.push(parts[1]);i--}
 }
 return out
}

// One plate with six movable corners; every instance brings its own outline.
function plates(){
 const at=[],n=[]
 const put=(k,z,nz)=>{at.push(k,nz?0:1,z);n.push(0,0,nz)}
 for(let k=1;k<CORNERS-1;k++){for(const j of [0,k,k+1])put(j,.5,1);for(const j of [0,k+1,k])put(j,-.5,-1)}
 // y marks a side wall; its normal is worked out from the two corners.
 for(let k=0;k<CORNERS;k++)for(const [j,z] of [[0,-.5],[1,-.5],[1,.5],[0,-.5],[1,.5],[0,.5]]){at.push((k+j)%CORNERS,1,z);n.push(k,0,0)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 const outline=['outA','outB','outC'].map(name=>{const e=new T.InstancedBufferAttribute(new Float32Array(SLOTS*4),4);e.setUsage(T.DynamicDrawUsage);g.setAttribute(name,e);return e})
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false})
 mat.customProgramCacheKey=()=>'glass-splinters'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,mirrorUniforms,{shade:glassLight.shade,sunFrom:glassLight.sunFrom,sunTone:glassLight.sunTone})
  s.vertexShader='attribute vec4 outA,outB,outC; varying vec3 splinterAt,splinterNormal; varying float side;\nvec2 cornerAt(float k){int i=int(k+.5);return i==0?outA.xy:i==1?outA.zw:i==2?outB.xy:i==3?outB.zw:i==4?outC.xy:outC.zw;}\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=vec3(cornerAt(position.x),position.z*${THICK});
   side=position.y;vec3 facing=normal;
   if(side>.5){vec2 run=cornerAt(mod(normal.x+1.,${CORNERS}.))-cornerAt(normal.x);facing=vec3(run.y,-run.x,0.)/max(1e-5,length(run));}
   splinterNormal=mat3(modelMatrix*instanceMatrix)*facing;
   splinterAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  `)
  s.fragmentShader='uniform vec3 shade,sunFrom,sunTone; varying vec3 splinterAt,splinterNormal; varying float side;\n'+mirrorCode+s.fragmentShader.replace('#include <color_fragment>',`
   vec3 V=normalize(cameraPosition-splinterAt),N=normalize(splinterNormal);if(dot(V,N)<0.)N=-N;
   float c=dot(V,N),f=.09+.9*pow(1.-c,5.);f=2.*f/(1.+f);
   vec3 R=reflect(-V,N),image=surroundings(splinterAt,R);
   float toSun=max(0.,dot(R,sunFrom));
   vec3 glare=sunTone*(14.*pow(toSun,420.)+.9*pow(toSun,40.));
   // Nearly clear on its face, sea-green where the light gathers in the cut.
   float body=mix(.075,.84,step(.5,side));
   vec3 tone=mix(vec3(.31,.38,.36),vec3(.34,.62,.52),step(.5,side))*(shade*.62+.18*sunTone);
   float alpha=clamp(body+f+dot(glare,vec3(.33)),0.,1.);
   diffuseColor=vec4((tone*body+image*f+glare)/max(alpha,.05),alpha);
  `)
 }
 const mesh=new T.InstancedMesh(g,mat,SLOTS);mesh.frustumCulled=false;mesh.visible=false;mesh.name='Broken glass'
 for(let k=0;k<SLOTS;k++)mesh.setMatrixAt(k,none)
 return {mesh,outline}
}

export function shards({scene,ground,ray,sounds}){
 const {mesh,outline}=plates();scene.add(mesh)
 const pool=new Array(SLOTS).fill(null),free=[];let oldest=0,moved=false,live=0,clock=0,ring=0,cracked=-1
 const refill=()=>{free.length=0;for(let i=SLOTS-1;i>=0;i--)free.push(i)};refill()
 const m=new T.Matrix4(),q=new T.Quaternion(),back=new T.Quaternion(),a=new V(),b=new V(),c=new V(),s=new V(),arm=new V(),hitAt=new V()
 function shape(i,p){
  for(let k=0;k<CORNERS;k++){const [x,y]=p[min(k,p.length-1)],e=outline[k>>1].array,j=i*4+(k&1)*2;e[j]=x;e[j+1]=y}
  for(const e of outline)e.needsUpdate=true
 }
 // A piece of glass: its outline is given about its own centre of mass.
 function spawn(p,at,r,v,spin,wait=0,out=null,low=null){
  let i=free.pop()
  if(i===undefined){
   // Pieces that already lie on the ground make room first.
   let t=0;do{i=oldest++%SLOTS}while(++t<SLOTS&&pool[i]&&!pool[i].rest)
  }
  let x0=9,x1=-9,y0=9,y1=-9;for(const [x,y] of p){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}
  const w=x1-x0,h=y1-y0
  const o=pool[i]={i,poly:p,p:at.clone(),r:r.clone(),w,h,area:abs(extent(p)),v:v.clone(),t:spin.clone(),wait,out,low,floor:null,rest:false,fresh:true,age:0,down:0,knocks:0,life:55+random()*30,
   // Resistance to turning about the two sides and the face of a thin plate.
   inertia:[max(h*h/12,1e-5),max(w*w/12,1e-5),max((w*w+h*h)/12,2e-5)]}
  shape(i,p);mesh.visible=true;live++;return o
 }
 function drop(o){pool[o.i]=null;free.push(o.i);mesh.setMatrixAt(o.i,none);moved=true}
 // Where a piece will land: a sill, a canopy, a car roof or the ground.
 const beneath=new V(0,-1,0),known=new Map()
 // Nothing comes to rest on the bars of a grille, or on glass that may be gone.
 const thin=(mesh,i)=>{if(/glazing/.test(mesh.material.name))return true;const e=mesh.instanceMatrix.array,k=i*16;return min(hypot(e[k],e[k+1],e[k+2]),hypot(e[k+8],e[k+9],e[k+10]))<.07}
 function landing(o,x=o.p.x,z=o.p.z){
  const low=ground(x,z)+.006;o.fx=x;o.fz=z;const key=Math.round(x*7)+' '+Math.round(z*7)+' '+Math.round(o.p.y*2)
  let y=known.get(key)
  if(y===undefined||y>o.p.y+.03){
   const hit=ray.solidHit(a.set(x,o.p.y+.02,z),beneath,max(.1,o.p.y-low+.05),thin);y=hit&&hit.normal.y>.7&&hit.point.y<o.p.y+.01?hit.point.y+.004:-9
   if(known.size>900)known.clear()
   known.set(key,y)
  }
  o.floor=max(low,y)
 }
 const ragged=e=>{const n=3+floor(random()*3),t=random()*6;return Array.from({length:n},(_,k)=>{const a=t+(k+random()*.5)/n*2*PI,r=e*(.55+random()*.6);return [r*cos(a),r*sin(a)]})}
 const anyTurn=()=>q.set(random()-.5,random()-.5,random()-.5,random()-.5).normalize()
 // Splinters and powder thrown back out of the hole.
 function crumb(p,out,power,e=.004+random()**3*.016){
  spawn(ragged(e),p,anyTurn(),b.copy(out).multiplyScalar(power*(.3+random()*1.3)).add(c.set((random()-.5)*power*1.1,random()*power*.75,(random()-.5)*power*1.1)),s.set(random()-.5,random()-.5,random()-.5).multiplyScalar(50))
 }

 // The struck face in world space: its centre, two edges and the way out.
 function facing({mesh,index:i,normal,face}){
  let origin,u,v,out
  const sheet=mesh.geometry.userData.pane
  if(sheet){
   // The window of a vehicle: its plane was measured with the model.
   const g=mesh.geometry,{n,u:a,w:b,o,s:[w,h]}=sheet,c=g.boundingBox.getCenter(new V());mesh.getMatrixAt(i,m);m.premultiply(mesh.matrixWorld)
   out=new V(...n);u=new V(...a);v=new V(...b);const deep=c.dot(out);origin=out.clone().multiplyScalar(deep).addScaledVector(u,o[0]+w/2).addScaledVector(v,o[1]+h/2).applyMatrix4(m)
   u.multiplyScalar(w).transformDirection(m).multiplyScalar(w*m.getMaxScaleOnAxis());v.transformDirection(m).multiplyScalar(h*m.getMaxScaleOnAxis());out.transformDirection(m);if(out.dot(normal)<0)out.negate()
   return {origin,u,v,out,w:u.length(),h:v.length()}
  }
  if(mesh.isInstancedMesh){
   mesh.getMatrixAt(i,m);m.premultiply(mesh.matrixWorld);const e=m.elements,axes=[0,4,8].map(k=>new V(e[k],e[k+1],e[k+2])),long=axes.map(x=>x.length())
   const area=[long[1]*long[2],long[0]*long[2],long[0]*long[1]],amount=axes.map((x,k)=>abs(x.dot(normal))/long[k]*area[k]),k=amount.indexOf(max(...amount)),side=axes[k].dot(normal)<0?-1:1
   // The same directions as the texture coordinates of a box.
   u=(k===0?axes[2].clone().multiplyScalar(-side):k===1?axes[0].clone():axes[0].clone().multiplyScalar(side));v=k===1?axes[2].clone().multiplyScalar(-side):axes[1].clone()
   out=axes[k].clone().multiplyScalar(side);origin=new V(e[12],e[13],e[14]).addScaledVector(out,.5);out.normalize()
  }else{
   const g=mesh.geometry.attributes,f=floor(face.a/4)*4,corner=k=>new V().fromBufferAttribute(g.position,f+k).applyMatrix4(mesh.matrixWorld),p=[0,1,2,3].map(corner)
   u=p[1].clone().sub(p[0]);v=p[0].clone().sub(p[2]);origin=p[0].clone().add(p[3]).multiplyScalar(.5);out=new V().crossVectors(u,v).normalize()
  }
  if(out.dot(normal)<0&&!mesh.isInstancedMesh)out.negate()
  return {origin,u,v,out,w:u.length(),h:v.length()}
 }
 // Per-pane damage lives in three attributes read by the glass shader: eight
 // holes, then the cracked sheets, the hits and the sheets that are gone.
 const marked=new Set()
 function record({mesh,index,face}){
  const single=!mesh.isInstancedMesh,quad=single?floor(face.a/4)*4:0
  if(!mesh.userData.panes){
   mesh.geometry=mesh.geometry.clone()
   const n=single?mesh.geometry.attributes.position.count:mesh.count
   mesh.userData.panes=['breakA','breakB','breakC'].map(name=>{const data=new Float32Array(n*4),e=single?new T.BufferAttribute(data,4):new T.InstancedBufferAttribute(data,4);e.setUsage(T.DynamicDrawUsage);mesh.geometry.setAttribute(name,e);return e})
   marked.add(mesh)
  }
  marked.add(mesh);const tag=mesh.userData.tags?.[index];if(tag)tag.touched=true;if(mesh.parent?.userData.mover)mesh.parent.userData.mover.cracked=true
  const e=mesh.userData.panes,first=single?quad:index,all=mesh.userData.shots??=new Map()
  let shots=all.get(first);if(!shots)all.set(first,shots={cells:[],next:0})
  return {shots,get:k=>e[k>>2].array[first*4+k%4],set(k,x){for(let j=0;j<(single?4:1);j++)e[k>>2].array[(first+j)*4+k%4]=x;e[k>>2].needsUpdate=true}}
 }
 function collapse(f,x0,y0,w,h,at,vehicle,drive){
  const x=f.u.clone().divideScalar(f.w),y=f.v.clone().divideScalar(f.h),r=new T.Quaternion().setFromRotationMatrix(m.makeBasis(x,y,new V().crossVectors(x,y)))
  const mirrored=new V().crossVectors(x,y).dot(f.out)<0?-1:1,sill=f.origin.y-f.h/2*abs(y.y)+y0*abs(y.y)
  const v=new V(),spin=new V(),p=new V(),reach=hypot(w,h)
  for(const piece of pattern(w,h,at.x-x0,at.y-y0,vehicle)){
   const [u,t]=centre(piece),dx=u-(at.x-x0),dy=t-(at.y-y0),far=hypot(dx,dy),near=max(0,1-far/.5),size=abs(extent(piece))
   // A good part of the smallest bits follow the bullet into the room.
   if(near>.6&&random()<.35&&!vehicle)continue
   p.copy(f.origin).addScaledVector(x,x0+u-f.w/2).addScaledVector(y,y0+t-f.h/2).addScaledVector(f.out,.008)
   // The blow throws the splinters round the hole. The rest only lose their
   // hold: they slip down in the plane of the window or tip out over the sill.
   v.copy(f.out).multiplyScalar(vehicle?.3+random()*.7:.08+random()*.4+near*near*(1.2+random()*3)).addScaledVector(x,(random()-.5)*.18+dx/max(far,.05)*near*(.4+random()*1.5)).addScaledVector(y,dy/max(far,.05)*near*(.4+random()*1.2))
   if(drive)v.add(drive)
   const tip=(random()<.78?1:-.5)*(.3+random()*1.3)
   spin.copy(x).multiplyScalar(tip*mirrored*(y.y<0?-1:1)).addScaledVector(f.out,(random()-.5)*(.7+5*near)).addScaledVector(y,(random()-.5)*(.5+4*near))
   // What hangs above the break comes down first; the lower part stands in
   // the frame a moment longer, and a few blades cling on and drop late.
   const above=max(0,dy)/reach,below=max(0,-dy)/reach
   let wait=far<.16?0:vehicle?random()*.1+far*.05:.02+far*.03+above*random()*.3+below*(.25+random()*.9)
   if(!vehicle&&!drive&&far>.3&&size>.003&&random()<.07)wait+=.7+random()*1.7
   spawn(piece.map(([a,b])=>[a-u,b-t]),p,r,v,spin,wait,f.out,{d:f.origin.dot(f.out),y:sill})
  }
  for(let j=0;j<(vehicle?26:34);j++)crumb(p.copy(f.origin).addScaledVector(x,at.x-f.w/2+(random()-.5)*.3).addScaledVector(y,at.y-f.h/2+(random()-.5)*.3).addScaledVector(f.out,.03),f.out,2.4)
 }
 function hit(h,dir,drive){
  const f=facing(h),e=record(h),uv=h.uv||new T.Vector2(.5,.5),ride=h.mesh.geometry.userData.pane,vehicle=!!ride||h.mesh.material.name==='Vehicle glazing',[nx,ny]=ride?[1,1]:sashes(f.w,f.h,vehicle)
  const i=min(nx-1,max(0,floor(uv.x*nx))),j=min(ny-1,max(0,floor(uv.y*ny))),cell=j*nx+i,gone=e.get(11),{cells}=e.shots
  // Through a gap that is already open.
  if(gone>>cell&1)return true
  const w=f.w/nx,hh=f.h/ny,edge=vehicle?0:rim(w,hh);cells[cell]=(cells[cell]||0)+1
  // The sheets beside it share the frame: shots there have shaken this one.
  let shaken=0;for(const [a,b] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]])if(a>=0&&b>=0&&a<nx&&b<ny){const c=b*nx+a;shaken+=gone>>c&1?3:cells[c]||0}
  const split=e.get(8)>>cell&1,k=split?CRACK+1:min(CRACK,cells[cell]+shaken)
  e.set(10,max(e.get(10),k))
  // A shot on the frame still goes through the sheet beside it.
  const at=new T.Vector2(min((i+1)*w-edge-.02,max(i*w+edge+.02,uv.x*f.w)),min((j+1)*hh-edge-.02,max(j*hh+edge+.02,uv.y*f.h)))
  if(k<=CRACK){
   e.set(e.shots.next++%8,pack(at.x/f.w,at.y/f.h,k===CRACK||cells[cell]===3))
   if(k===CRACK)e.set(8,e.get(8)|1<<cell)
   const p=h.point.clone().addScaledVector(f.out,.02)
   for(let n=0;n<(k<CRACK?9:16);n++)crumb(p,f.out,k<CRACK?1.5:1.8)
   // A blast strikes many times in one moment, which is heard once.
   if(cracked!==clock||k===CRACK){cracked=clock;sounds('crack',h.point,1,1.12-.1*min(2,w*hh))}
   if(k===CRACK)sounds('split',h.point,1,1.1-.12*min(2,w*hh))
   return false
  }
  e.set(11,gone|1<<cell);collapse(f,i*w+edge,j*hh+edge,w-edge*2,hh-edge*2,at,vehicle,drive)
  sounds('shatter',h.point,1,vehicle?1.16:1.14-.14*min(2.2,w*hh))
  return true
 }
 const world=(o,[x,y],to)=>to.set(x,y,0).applyQuaternion(o.r)
 // An impulse j along n at the arm from the centre of mass, per unit of mass.
 function push(o,n,j){
  o.v.addScaledVector(n,j)
  b.crossVectors(arm,n).multiplyScalar(j).applyQuaternion(back.copy(o.r).invert())
  b.set(b.x/o.inertia[0],b.y/o.inertia[1],b.z/o.inertia[2]).applyQuaternion(o.r);o.t.add(b)
 }
 function give(o,n){
  b.crossVectors(arm,n).applyQuaternion(back.copy(o.r).invert());b.set(b.x/o.inertia[0],b.y/o.inertia[1],b.z/o.inertia[2]).applyQuaternion(o.r)
  return 1/(1+n.dot(b.cross(arm)))
 }
 const way=new V(),speed=new V()
 // One corner meets a surface with the given normal: bounce and friction.
 function contact(o,n,bounce,grip){
  speed.crossVectors(o.t,arm).add(o.v);const into=speed.dot(n);if(into>=0)return 0
  const j=-(1+(into<-.5?bounce:0))*into*give(o,n);push(o,n,j)
  way.copy(speed).addScaledVector(n,-into);const slip=way.length()
  if(slip>.001){way.divideScalar(slip);push(o,way,-min(grip*j,slip*give(o,way)))}
  return -into
 }
 const up=new V(0,1,0)
 function shatter(o,hard,corner){
  // The piece breaks again from the corner it came down on.
  let parts=[o.poly];const n=min(o.area>.06?5:o.area>.015?3:1,1+floor(hard*.6))
  for(let k=0;k<n;k++){
   parts.sort((u,v)=>abs(extent(v))-abs(extent(u)));const big=parts.shift(),[x,y]=centre(big),t=.25+random()*.5
   const cut=halve(big,x*t+corner[0]*(1-t)*.6,y*t+corner[1]*(1-t)*.6,random()*PI);if(cut.length<2){parts.push(big);break}
   parts.push(...cut)
  }
  if(parts.length<2)return
  const from=o.p.clone(),r=o.r.clone(),v=o.v.clone(),spin=o.t.clone()
  for(const p of parts){
   const [x,y]=centre(p);s.set(x,y,0).applyQuaternion(r)
   const e=spawn(p.map(([a,b])=>[a-x,b-y]),c.copy(from).add(s),r,a.crossVectors(spin,s).add(v).add(way.set((random()-.5)*hard*.34,random()*hard*.16,(random()-.5)*hard*.34)).clone(),s.set((random()-.5)*hard*3,(random()-.5)*hard*2,(random()-.5)*hard*3).add(spin).clone(),0,o.out,o.low)
   e.floor=o.floor;e.fx=o.fx;e.fz=o.fz;e.knocks=1;e.fresh=false
  }
  if(o.area>.012)for(let k=0;k<2;k++)crumb(a.copy(hitAt).setY(o.floor+.01).clone(),up,min(1.6,hard*.3))
  drop(o);o.dead=true
 }
 // Grains are too small to have corners: they fly, hop and stay.
 function grain(o,dt){
  o.age+=dt;o.v.y-=9.81*dt;o.v.multiplyScalar(exp(-dt*.5));o.p.addScaledVector(o.v,dt)
  const spin=o.t.length();if(spin>.01)o.r.premultiply(q.setFromAxisAngle(a.copy(o.t).divideScalar(spin),min(spin,45)*dt)).normalize()
  if(o.floor===null&&(ring++<9||o.p.y<ground(o.p.x,o.p.z)+.5)){const time=(o.v.y+sqrt(max(0,o.v.y*o.v.y+19.6*max(0,o.p.y-ground(o.p.x,o.p.z)))))/9.81;landing(o,o.p.x+o.v.x*time*.9,o.p.z+o.v.z*time*.9)}
  if(o.floor===null||o.p.y>o.floor+.004)return
  const hard=-o.v.y;o.p.y=o.floor+.004
  if(hard>.7&&o.knocks++<4){o.v.y=hard*(.2+random()*.2);o.v.x=o.v.x*.6+(random()-.5)*hard*.2;o.v.z=o.v.z*.6+(random()-.5)*hard*.2;if(hypot(o.p.x-o.fx,o.p.z-o.fz)>.16&&ring<5){ring++;landing(o)}}
  else{s.set(0,0,1).applyQuaternion(o.r);b.copy(up).multiplyScalar(s.y<0?-1:1);o.r.premultiply(q.setFromUnitVectors(s,b)).normalize();o.rest=true}
 }
 function step(o,dt){
  o.age+=dt
  // Gravity, and air that holds back a flat blade far more than one on edge.
  s.set(0,0,1).applyQuaternion(o.r)
  const across=o.v.dot(s);o.v.addScaledVector(s,-min(.5,.09*abs(across)*dt)*across);o.v.y-=9.81*dt;o.t.multiplyScalar(exp(-dt*.25))
  const spin=o.t.length();if(spin>45)o.t.multiplyScalar(45/spin)
  o.p.addScaledVector(o.v,dt)
  if(spin>.001)o.r.premultiply(q.setFromAxisAngle(a.copy(o.t).divideScalar(spin),min(spin,45)*dt)).normalize()
  const size=.5*hypot(o.w,o.h)
  // Against the wall under the opening.
  if(o.out&&o.p.y-size<o.low.y&&o.p.dot(o.out)-o.low.d<size)for(const k of o.poly){
   world(o,k,arm);const y=o.p.y+arm.y,deep=(o.p.x+arm.x)*o.out.x+(o.p.y+arm.y)*o.out.y+(o.p.z+arm.z)*o.out.z-o.low.d
   if(y<o.low.y&&deep<.004&&deep>-.4){o.p.addScaledVector(o.out,min(.02,.004-deep));contact(o,o.out,.15,.25)}
  }
  if(o.floor===null){
   // Look once where the fall will end, and again only if it ends elsewhere.
   // A few pieces at a time, unless the ground is close.
   if(ring>8&&o.p.y-size>ground(o.p.x,o.p.z)+.6)return
   ring++
   const time=(o.v.y+sqrt(max(0,o.v.y*o.v.y+19.6*max(0,o.p.y-ground(o.p.x,o.p.z)))))/9.81
   landing(o,o.p.x+o.v.x*time*.9,o.p.z+o.v.z*time*.9)
  }else if(o.p.y-size<o.floor+.25&&hypot(o.p.x-o.fx,o.p.z-o.fz)>.14&&ring<5){ring++;landing(o)}
  if(o.p.y-size>o.floor)return
  let low=0,hard=0,corner=null
  for(const k of o.poly){
   world(o,k,arm);const deep=o.floor-o.p.y-arm.y;if(deep<0)continue
   low=max(low,deep);hitAt.copy(o.p).add(arm);const blow=contact(o,up,.16+.1*random(),.42);if(blow>hard){hard=blow;corner=k}
  }
  if(!corner&&!low)return
  // A piece that reaches over an edge from above is not lifted on to it.
  if(low>.3&&o.age>.05){landing(o,o.p.x,o.p.z);if(o.p.y<o.floor-.25)o.floor=ground(o.p.x,o.p.z)+.006;return}
  o.p.y+=low;o.down+=dt
  if(hard>.8){
   const loud=min(1,sqrt(o.area)*hard*1.1);tinkle(o,loud,hard)
   if(hard>1.9&&o.area>.004&&o.knocks<2&&free.length>150&&random()<hard*.3){o.knocks++;shatter(o,hard,corner);return}
   o.knocks++
  }
  // Thin plates soon lie flat; nothing balances on its edge.
  s.set(0,0,1).applyQuaternion(o.r);b.copy(up).multiplyScalar(s.y<0?-1:1);const lean=s.angleTo(b)
  if(lean>.01&&o.down>.05){o.t.multiplyScalar(exp(-dt*5));a.crossVectors(s,b);const e=a.length();if(e>1e-5)o.t.addScaledVector(a,(8+14*min(1,o.down))*dt*min(1,lean*3)/e)}
  const rub=exp(-dt*(3+5*min(1,o.down)));o.v.x*=rub;o.v.z*=rub
  if(lean<.09&&hypot(o.v.x,o.v.y,o.v.z)<.14&&o.t.length()<1.6||o.down>2.2&&lean<.5){
   q.setFromUnitVectors(s,b);o.r.premultiply(q).normalize();o.p.y=o.floor+THICK*.5+random()*.003;o.rest=true
  }
 }
 // Every landing is heard, as far as the ear could tell them apart.
 let noise=0
 function tinkle(o,loud,hard){
  if(loud<.02||noise>2.2)return
  noise+=.5+loud;sounds('tinkle',o.p,min(1,.16+loud),1.3-.5*min(1,sqrt(o.area)*2.4))
 }
 function draw(o,k=1){mesh.setMatrixAt(o.i,m.compose(o.p,o.r,s.set(k,k,1)));moved=true}
 const list=()=>pool.filter(Boolean)
 return {hit,list,
  get active(){return live},
  hits:(mesh,i)=>mesh.userData.panes?.[2].array[i*4+2]||0,
  gone:(mesh,i)=>mesh.userData.panes?.[2].array[i*4+3]||0,
  // Is there broken glass under a shoe?
  under(x,y,z){for(const o of pool)if(o?.rest&&o.area>6e-5&&abs(o.p.y-y)<.3&&hypot(o.p.x-x,o.p.z-z)<.34)return true;return false},
  update(dt){
   clock++
   if(!live)return
   dt=min(dt,.034);noise=max(0,noise-dt*9);live=0;ring=0
   for(let i=0;i<SLOTS;i++){
    const o=pool[i];if(!o)continue
    live++
    if(o.rest){
     o.life-=dt
     if(o.life<=0)drop(o);else if(o.life<1)draw(o,o.life);else if(o.fresh!==null){draw(o);o.fresh=null}
     continue
    }
    // Still held by its neighbours in the frame.
    if(o.wait>0){if(o.fresh){draw(o);o.fresh=false}o.wait-=dt;continue}
    if(o.area<2e-4)grain(o,dt);else for(let k=0;k<3&&!o.rest&&!o.dead;k++)step(o,dt/3)
    if(!o.dead)draw(o)
   }
   mesh.visible=live>0
   if(moved){mesh.instanceMatrix.needsUpdate=true;moved=false}
  },
  reset(){
   for(const e of marked){for(const list of e.userData.panes){list.array.fill(0);list.needsUpdate=true}e.userData.shots.clear();if(e.parent?.userData.mover)e.parent.userData.mover.cracked=false}
   pool.fill(null);refill();known.clear();oldest=live=noise=0;mesh.visible=false
   for(let i=0;i<SLOTS;i++)mesh.setMatrixAt(i,none);mesh.instanceMatrix.needsUpdate=true
  }}
}
