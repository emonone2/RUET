import * as T from 'three'
// The player's hands: bare fingers in a half-fingered glove. The glove is one
// smooth skin drawn round its bones; every finger is swept along its own
// curve, with joints, creases, a soft tip and a nail.
const {PI,sin,cos,min,max,abs,sqrt,exp,floor,ceil}=Math,V=T.Vector3
const mix=(a,b,t)=>a+(b-a)*t,step=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},bell=(x,w)=>exp(-x*x/(w*w))
// Two distances joined with a soft fillet of width k.
const join=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}
// Distance to a bone that is thicker at one end: [ax,ay,az,bx,by,bz,ra,rb].
function bone(s,x,y,z){
 const bx=s[3]-s[0],by=s[4]-s[1],bz=s[5]-s[2],px=x-s[0],py=y-s[1],pz=z-s[2],t=min(1,max(0,(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz||1)))
 return sqrt((px-bx*t)**2+(py-by*t)**2+(pz-bz*t)**2)-mix(s[6],s[7],t)
}
const rod=(a,b,ra,rb=ra)=>[a.x,a.y,a.z,b.x,b.y,b.z,ra,rb]
// Surface nets: one corner in every cell the surface passes, joined to quads.
// Blocks of cells that lie clear of the surface are passed over.
function skinned(field,lo,hi,h,color){
 const nx=ceil((hi.x-lo.x)/h)+2,ny=ceil((hi.y-lo.y)/h)+2,nz=ceil((hi.z-lo.z)/h)+2,f=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>(k*ny+j)*nx+i,B=4,hot=new Uint8Array(nx*ny*nz)
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
  const d=field(lo.x+(i+1.5)*h,lo.y+(j+1.5)*h,lo.z+(k+1.5)*h),near=abs(d)<h*B*1.2
  for(let c=k;c<min(nz,k+B);c++)for(let b=j;b<min(ny,j+B);b++)for(let a=i;a<min(nx,i+B);a++){const o=id(a,b,c);if(near){const v=f[o]=field(lo.x+a*h,lo.y+b*h,lo.z+c*h);hot[o]=abs(v)<h*2?1:0}else f[o]=d}
 }
 const at=new Int32Array(nx*ny*nz).fill(-1),pos=[],index=[],steps=[1,nx,nx*ny]
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const o=id(i,j,k);if(!hot[o])continue;let n=0,x=0,y=0,z=0,inside=0;for(let c=0;c<8;c++)if(f[o+(c&1)+(c>>1&1)*nx+(c>>2)*nx*ny]<0)inside++
  if(!inside||inside===8)continue
  for(let c=0;c<8;c++)for(let a=0;a<3;a++)if(!(c>>a&1)){const d=c|1<<a,u=f[o+(c&1)+(c>>1&1)*nx+(c>>2)*nx*ny],v=f[o+(d&1)+(d>>1&1)*nx+(d>>2)*nx*ny];if(u<0===v<0)continue;const t=u/(u-v);x+=(c&1)+(a===0?t:0);y+=(c>>1&1)+(a===1?t:0);z+=(c>>2)+(a===2?t:0);n++}
  at[o]=pos.length/3;pos.push(lo.x+(i+x/n)*h,lo.y+(j+y/n)*h,lo.z+(k+z/n)*h)
 }
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
  const o=id(i,j,k);if(!hot[o])continue
  for(let a=0;a<3;a++){const inA=f[o]<0;if(inA===f[o+steps[a]]<0)continue;const u=steps[(a+1)%3],v=steps[(a+2)%3],q=[at[o],at[o-u],at[o-u-v],at[o-v]];if(q.some(n=>n<0))continue;if(!inA)q.reverse();index.push(q[0],q[1],q[2],q[0],q[2],q[3])}
 }
 const count=pos.length/3,normal=new Float32Array(count*3),colors=new Float32Array(count*3),c=new T.Color(),e=h*.35
 for(let i=0;i<count;i++){
  const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];const A=field(x+e,y-e,z-e),B=field(x-e,y-e,z+e),C=field(x-e,y+e,z-e),D=field(x+e,y+e,z+e);let a=A-B-C+D,b=C+D-A-B,d=B+D-A-C;const l=sqrt(a*a+b*b+d*d)||1;a/=l;b/=l;d/=l
  normal[i*3]=a;normal[i*3+1]=b;normal[i*3+2]=d
  // Folds and the gaps between fingers keep light out.
  const open=min(1,max(0,field(x+a*.007,y+b*.007,z+d*.007)/.007));color(c,x,y,z);c.multiplyScalar(.3+.7*open);c.toArray(colors,i*3)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));g.setAttribute('color',new T.BufferAttribute(colors,3));g.setIndex(index);return g
}
// A surface of rings: `at(u,v)` with u along and v round gives place and colour.
function sheet(n,m,at,closed=true){
 const pos=new Float32Array((n+1)*(m+(closed?0:1))*3),col=pos.slice(),index=[],w=m+(closed?0:1),p=new V(),c=new T.Color()
 for(let i=0;i<=n;i++)for(let j=0;j<w;j++){at(i/n,j/m,p,c);p.toArray(pos,(i*w+j)*3);c.toArray(col,(i*w+j)*3)}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*w+j,b=i*w+(j+1)%w,q=a+w,r=b+w;index.push(a,b,q,b,r,q)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals();return g
}
const tone=new T.Color(0x85583a),warm=new T.Color(0x7d4531),pale=new T.Color(0xa27355),deep=new T.Color(0x43261a),nailPink=new T.Color(0x9c6a58),nailEdge=new T.Color(0xb59c86)
// A finger on its way: `dorsal` tells the side of the nail.
function finger(points,dorsal,joints,size){
 const curve=new T.CatmullRomCurve3(points),N=40,pts=curve.getSpacedPoints(N),L=curve.getLength(),frames=pts.map((p,i)=>{const t=pts[min(N,i+1)].clone().sub(pts[max(0,i-1)]).normalize(),d=dorsal(p,t);d.addScaledVector(t,-d.dot(t)).normalize();return {p,t,d,s:new V().crossVectors(t,d)}})
 const [a,b]=joints
 const frame=u=>{const x=min(1,max(0,u))*N,i=min(N-1,floor(x)),k=x-i,f=frames[i],g=frames[i+1];return {p:f.p.clone().lerp(g.p,k),t:f.t.clone().lerp(g.t,k).normalize(),d:f.d.clone().lerp(g.d,k).normalize(),s:f.s.clone().lerp(g.s,k).normalize()}}
 // Thick at the root, waisted between the joints, slim towards the tip.
 const thick=u=>size*(mix(1.03,.83,u)+.07*bell(u-a,.07)+.05*bell(u-b,.05)+.035*bell(u-.93,.06)-.03*bell(u-(a+b)/2,.07))
 return {L,frame,thick,joints,pts}
}
function flesh(f,from){
 const {L,frame,thick,joints:[a,b]}=f,round=.0098/L,radius=(u,v)=>{
  const q=v*2*PI,up=cos(q),r=thick(u),end=u>1-round?sqrt(max(0,1-((u-1+round)/round)**2)):1,bent=bell(u-a,.055)+.8*bell(u-b,.04)
  // Flatter on the back, full on the pads, wrinkled over the joints.
  const pad=max(0,-up)*(.05*bell(u-.9,.07)+.05*bell(u-(a+b)/2,.07)+.05*bell(u-a*.55,.12)),ridge=max(0,up)**.7*bent*sin(u*L*3900)*.00032-max(0,-up)*.0006*(bell(u-a,.012)+bell(u-b,.012))
  return (r*(1-.055*up*up+pad)+ridge)*end
 }
 const skin=sheet(64,18,(k,v,p,c)=>{
  const u=mix(from,1,1-(1-k)**1.12),{p:o,t,d,s}=frame(u),q=v*2*PI,up=cos(q),r=radius(u,v);p.copy(o).addScaledVector(d,r*up).addScaledVector(s,r*sin(q))
  if(u>.93)p.addScaledVector(d,-.0012*step(.93,1,u))
  const bent=bell(u-a,.06)+.8*bell(u-b,.045),line=max(0,up)*bent*max(0,-sin(u*L*3900))
  c.copy(tone).lerp(pale,.55*max(0,-up)).lerp(warm,min(.75,.4*max(0,up)*bent+.5*step(.86,1,u))).lerp(deep,min(.8,.55*line+.5*max(0,-up)*(bell(u-a,.014)+bell(u-b,.014))))
  // Neighbours and the hem of the glove shade it.
  c.multiplyScalar((1-.42*abs(sin(q))**3*(1-.5*step(.8,1,u)))*(.45+.55*step(from,from+.11,u))*(1+.05*sin(u*41+q*3)))
 })
 const nail=sheet(9,10,(k,v,p,c)=>{
  const w=v*2-1,u=1-(mix(.0142-.0016*w*w,.0012+.0022*w*w,k))/L,{p:o,d,s,t}=frame(u),q=w*.86,r=f.thick(u)*.965*sqrt(max(.05,1-max(0,(u-1+round*.72)/round)**2)),rise=.00075*(1-w**6)*step(0,.14,k)-.0005*(1-step(0,.1,k))-.0006*abs(w)**8
  p.copy(o).addScaledVector(d,r*cos(q)+rise-.0007*step(.93,1,u)).addScaledVector(s,(r+.0002)*sin(q)*.93).addScaledVector(t,.0008*k)
  c.copy(nailPink).lerp(nailEdge,max(step(.84,.93,k),.45*bell(k-.06+.12*w*w,.12))).multiplyScalar(1-.35*abs(w)**6)
 },false)
 return {skin,nail}
}
const made=new Map()
const glove=new T.Color(0x25282b),rubber=new T.Color(0x101113),hem=new T.Color(0x3d4246),cloth=new T.Color(0x555b4e)
// A hand closed round a handle. U runs along the handle towards the thumb,
// A points to the palm and F to where the fingers go round.
export function hand(b,{at,U,A,F,ra,rf,elbow,thumb,wraps,point,spread=.0205,wrist}){
 const O=new V(...at),u=new V(...U).normalize(),a=new V(...A).normalize(),f=new V(...F).normalize(),place=(t,y,k=0)=>O.clone().addScaledVector(a,(ra+k)*cos(t)).addScaledVector(f,(rf+k)*sin(t)).addScaledVector(u,y)
 const w=wrist?new V(...wrist):place(-1.15,-.05,.022),e=new V(...elbow),along=e.clone().sub(w),l=along.length(),d=along.clone().normalize(),name=b.at
 // The forearm turns about the wrist and the first finger works the trigger.
 const arm=name+'Arm',pull=point?name+'Finger':null
 b.part(arm,()=>{},name);if(pull)b.part(pull,()=>{},name);(b.root.userData.arms??=[]).push({name:arm,pull,w,e})
 if(b.twin)return
 // Most guns are held alike, so a hand is shaped once for each hold.
 const near=p=>p&&p.map((x,i)=>+(x-at[i]).toFixed(5)),key=JSON.stringify([U,A,F,ra,rf,near(elbow),thumb,wraps,point?.map(near),spread,near(wrist)]);let kept=made.get(key)
 if(!kept){kept=[];made.set(key,kept);shape((part,mat,g)=>kept.push([part,mat,g.translate(-O.x,-O.y,-O.z)]))}
 for(const [part,mat,g] of kept){const draw=()=>b.put(mat,null,g.clone().translate(O.x,O.y,O.z));part==='hand'?draw():b.part(part==='arm'?arm:pull,draw,name)}
 function shape(put){
 const fingers=[]
 for(let i=0;i<4;i++){
  const size=[.0095,.0099,.0095,.0084][i],y=(1.5-i)*spread;let pts
  if(point&&i===0)pts=point.map(p=>new V(...p))
  else{const [t0,t1]=wraps?.[i]||[-.15,2.75-(i===3?.25:0)];pts=[];for(let k=0;k<=8;k++){const q=k/8,t=t0+(t1-t0)*q;pts.push(place(t,y*(1-.05*q),size*.93+.0022*bell(q-.47,.1)+.0012*bell(q-.76,.08)+(k===0?.004:0)))}}
  const T0=pts[1].clone().sub(pts[0]),side=new V().crossVectors(T0,u).dot(pts[0].clone().sub(O))<0?-1:1
  fingers.push(finger(pts,(p,t)=>new V().crossVectors(t,u).multiplyScalar(side),[.47,.76],size))
 }
 const th=(thumb||[[-1.2,.022,.012],[-1.7,.036,.013],[-2.3,.044,.0115],[-2.85,.047,.0105]]).map(([t,y,k])=>place(t,y,k+.0006)),out=(p,t)=>{const r=p.clone().sub(O);return r.addScaledVector(u,-r.dot(u))}
 const big=finger(th,out,[.3,.66],.0112);fingers.push(big)
 const cuts=[.37,.37,.37,.36,.34]
 // Bare fingers from a little inside the glove onwards.
 fingers.forEach((g,i)=>{const {skin,nail}=flesh(g,cuts[i]-.07),part=point&&i===0?'pull':'hand';put(part,'skin',skin);put(part,'nail',nail)})
 // Bones of the glove.
 const across=u.clone().addScaledVector(d,-u.dot(d)).normalize(),palm=[],sleeves=[],roots=[]
 const push=(p,k)=>{const r=p.clone().sub(O);r.addScaledVector(u,-r.dot(u)).normalize();return p.clone().addScaledVector(r,k)}
 for(let i=0;i<4;i++){
  const root=fingers[i].pts[0],y=(1.5-i)*spread,mid=place(-.72,y*.9,.0105),from=w.clone().addScaledVector(across,(1.5-i)*.0085);roots.push(push(root,.0012))
  palm.push(rod(from,mid,.0135,.0112),rod(mid,root,.0112,.0108))
 }
 palm.push(rod(w,th[0],.0165,.0155),rod(th[0],big.pts[8],.015,.0122),rod(w,place(-.55,-.026,.005),.016,.0125))
 for(const s of [-1,1]){const o=across.clone().multiplyScalar(.0075*s);palm.push(rod(w.clone().add(o),w.clone().add(o).addScaledVector(d,.03),.0195,.0205))}
 fingers.forEach((g,i)=>{
  const end=cuts[i],n=4,list=[];for(let k=0;k<n;k++){const p=g.frame(end*k/n),q=g.frame(end*(k+1)/n);list.push(rod(p.p,q.p,g.thick(end*k/n)+.0011,g.thick(end*(k+1)/n)+.0012))}
  const {p,t}=g.frame(end),o=g.frame(end-.0022/g.L);const c=g.frame(end/2).p;sleeves.push({list,p,t,hem:o.p,r:g.thick(end)+.0014,c,far:max(c.distanceTo(p),c.distanceTo(g.pts[0]))+.014})
 })
 const guard=[0,1,2].map(i=>rod(push(roots[i],.0068),push(roots[i+1],.0068),.0062)),
  fingerField=(s,x,y,z)=>{const away=sqrt((x-s.c.x)**2+(y-s.c.y)**2+(z-s.c.z)**2)-s.far;if(away>.006)return away;let n=1;for(const q of s.list)n=min(n,bone(q,x,y,z));const h=(x-s.p.x)*s.t.x+(y-s.p.y)*s.t.y+(z-s.p.z)*s.t.z;
   // The turned edge: a thin ring round the finger.
   const c=(x-s.hem.x)*s.t.x+(y-s.hem.y)*s.t.y+(z-s.hem.z)*s.t.z,r=sqrt(max(0,(x-s.hem.x)**2+(y-s.hem.y)**2+(z-s.hem.z)**2-c*c));return min(max(n,h),sqrt((r-s.r)**2+c*c)-.0017)}
 const padField=(x,y,z)=>min(bone(guard[0],x,y,z),bone(guard[1],x,y,z),bone(guard[2],x,y,z))
 const field=(x,y,z)=>{let n=1;for(const q of palm)n=join(n,bone(q,x,y,z),.009);let m=1;for(const s of sleeves)m=join(m,fingerField(s,x,y,z),.0012);return join(join(n,m,.007),padField(x,y,z),.0022)}
 const box=new T.Box3();for(const q of [...palm,...guard,...sleeves.flatMap(s=>s.list)])for(const o of [0,3])box.expandByPoint(new V(q[o],q[o+1],q[o+2]));box.expandByScalar(.026)
 put('hand','glove',skinned(field,box.min,box.max,.0023,(c,x,y,z)=>{c.copy(glove);if(padField(x,y,z)<.0009)c.copy(rubber);for(const s of sleeves)if((x-s.hem.x)**2+(y-s.hem.y)**2+(z-s.hem.z)**2<.0155**2){const k=(x-s.hem.x)*s.t.x+(y-s.hem.y)*s.t.y+(z-s.hem.z)*s.t.z;if(abs(k)<.0019)c.copy(hem)}}))
 // Strap of the glove, then the sleeve, which creases where it is pushed up.
 const X=across,Y=new V().crossVectors(d,X),tube=(part,mat,n,m,y0,y1,at)=>put(part,mat,sheet(n,m,(k,v,p,c)=>{const y=mix(y0,y1,k),q=v*2*PI,r=at(k,q,y,c);p.copy(w).addScaledVector(d,y).addScaledVector(X,r*cos(q)).addScaledVector(Y,r*sin(q))}))
 tube('hand','glove',8,30,.002,.021,(k,q,y,c)=>{c.copy(rubber);return (.0285+.0026*sqrt(max(0,1-(2*k-1)**6)))*(1+.05*cos(2*q))})
 tube('arm','fabric',118,36,.016,l,(k,q,y,c)=>{
  const s=y-.016,cuff=s<.02,lip=step(0,.0025,s),tight=exp(-s/.085)
  // Slanting folds, close together by the wrist and wider up the arm.
  const wave=sin(s*(150-190*min(s,.25))+1.9*sin(q+1.1)+.9*sin(2*q-s*30)),fold=1.12/(1+7*wave*wave)-.12,soft=sin(s*41+2*sin(q*2+s*17)),depth=cuff?0:min(1,(s-.02)/.012)
  const r=.0315+.0035*step(0,.05,s)+.066*max(0,s-.02)+(cuff?.0016*lip:0)+depth*((.0034+.0026*tight)*fold-.0016+.0011*soft)
  c.copy(cloth).multiplyScalar((cuff?.88:.56+.5*min(1,.3+fold*.9)+.05*soft)*(s<.0012?.3:1)*(cuff&&abs(s-.0165)<.0014?.6:1))
  return s<=0?.027:r*(1+.03*cos(2*q))
 })
 }
}
// Turns each forearm about its wrist so that the elbow stays by the body while
// the gun moves. `home` is where the gun rests, in front of the eyes.
const p=new V(),q=new T.Quaternion(),from=new V(),to=new V(),none=new T.Quaternion()
export function limbs(root,groups,home,pull,stiff=.62){
 root.updateWorldMatrix(true,true)
 for(const o of root.userData.arms||[]){
  const g=groups[o.name],up=g.parent;if(!up.visible)continue
  p.copy(o.e).applyMatrix4(up.matrixWorld);to.copy(o.e).add(home);p.lerp(to,stiff);up.worldToLocal(p)
  from.copy(o.e).sub(o.w).normalize();to.copy(p).sub(o.w).normalize();q.setFromUnitVectors(from,to)
  const turn=2*Math.acos(min(1,abs(q.w)));if(turn>.55)q.slerpQuaternions(none,q.clone(),.55/turn)
  g.quaternion.copy(q);g.position.copy(o.w).sub(p.copy(o.w).applyQuaternion(q))
  if(o.pull)groups[o.pull].position.set(-.0008*pull,0,.0042*pull)
 }
}
