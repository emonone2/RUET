import * as T from 'three'
// Signs, billboards, banners and lettering under fire. A board first takes
// holes, then loses a fixing and swings from the other corner, and at last
// breaks into printed pieces. A board on posts topples when a post is shot
// through. Letters fixed straight to a wall drop off one by one.
const V=T.Vector3,{random,min,max,abs,PI}=Math
const up=new V(0,1,0)
// Lettering not seen so far may still have to be drawn.
function picture(o){const {map}=o.material;map.draw?.();return map.image}
export function signs({world,scene,panels,marks,sounds,keep,put,hide,detach,lean,tilts,open,bodies,hidden,paint,changed,plain}){
 const m=new T.Matrix4(),q=new T.Quaternion(),a=new V(),b=new V(),caster=new T.Raycaster()
 const list=[],swinging=new Set(),nodes=[],letters=new Map(),trash=[]
 const bent=o=>(o.geometry.parameters.widthSegments||1)>1

 // Every small part near a printed panel, as an oriented box.
 function nearby(){
  const cells=new Set(),found=new Map(),size=9
  for(const {position:p} of panels)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)cells.add((Math.floor(p.x/size)+i)+' '+(Math.floor(p.z/size)+j))
  const seen=new Map(),inside=(x,z)=>{const i=Math.floor(x/size),j=Math.floor(z/size),k=i*4096+j;let v=seen.get(k);if(v===undefined)seen.set(k,v=cells.has(i+' '+j));return v}
  for(const [mesh] of world.tiles){
   const s=mesh.material;if(s.alphaTest||s.transparent||s.userData.canopy||/glazing/.test(s.name)||mesh.geometry===world.finish.trunk)continue
   const g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox()
   const mid=g.boundingBox.getCenter(new V()),half=g.boundingBox.getSize(new V()).multiplyScalar(.5),e=mesh.instanceMatrix.array
   for(let i=0;i<mesh.count;i++){
    const k=i*16;if(!inside(e[k+12],e[k+14])||mesh.userData.tags?.[i])continue
    mesh.getMatrixAt(i,m)
    const axes=[0,1,2].map(j=>new V().setFromMatrixColumn(m,j)),h=axes.map((x,j)=>{const l=x.length();x.divideScalar(l||1);return l*half.getComponent(j)})
    if(max(...h)>7.5||min(...h)>.2)continue
    const c=mid.clone().applyMatrix4(m),key=Math.floor(c.x/size)*4096+Math.floor(c.z/size)
    if(!found.has(key))found.set(key,[]);found.get(key).push({mesh,i,c,axes,h,box:g.type==='BoxGeometry'})
   }
  }
  return p=>{const out=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)out.push(...found.get((Math.floor(p.x/size)+i)*4096+Math.floor(p.z/size)+j)||[]);return out}
 }
 const reach=(o,x)=>o.axes.reduce((t,e,j)=>t+abs(e.dot(x))*o.h[j],0)
 function frame(x,y,z,c){return new T.Matrix4().makeBasis(x,y,z).setPosition(c)}
 function create(X,Y,N,c,W,H,thick){
  const s={kind:'sign',turn:0,parts:[],blocks:[],planes:[],at:c.clone().setY(0),hits:0,X,Y,N,W,H,thick,base:null,home:frame(X,Y,N,c),now:frame(X,Y,N,c),colour:0xd9d6cc,postHits:0}
  s.start=()=>{s.remember();for(const p of s.planes){p.o.updateMatrix();p.from=p.o.matrix.clone()}s.was=s.now.clone();s.held=marks.held([...s.parts,...s.planes.map(p=>({mesh:p.o,i:0}))])}
  s.follow=by=>{for(const p of s.planes)m.multiplyMatrices(by,p.from).decompose(p.o.position,p.o.quaternion,p.o.scale);s.now.multiplyMatrices(by,s.was)}
  s.remember=()=>{for(const p of s.planes)p.first??={p:p.o.position.clone(),q:p.o.quaternion.clone()}}
  list.push(s);return s
 }
 function build(){
  const near=nearby(),boards=new Map()
  for(const o of panels){
   if(bent(o))continue
   o.updateMatrixWorld();const {width:w,height:h}=o.geometry.parameters
   const X=new V().setFromMatrixColumn(o.matrixWorld,0),Y=new V().setFromMatrixColumn(o.matrixWorld,1),N=new V().setFromMatrixColumn(o.matrixWorld,2),c=o.position
   let best=null
   for(const e of near(c)){
    if(!e.box||plain.has(e.mesh.geometry))continue
    const k=[0,1,2].find(j=>abs(e.axes[j].dot(N))>.97);if(k===undefined||e.h[k]>.2)continue
    const d=a.copy(c).sub(e.c).dot(N),gap=d-e.h[k];if(d<0||gap<-.03||gap>.17)continue
    const W=reach(e,X),H=reach(e,Y);if(abs(a.dot(X))>W||abs(a.dot(Y))>H)continue
    if(w<.6*W||w>2.6*W||H>3.6||4*W*H>w*h*11)continue
    if(!best||gap<best.gap)best={e,k,W,H,gap}
   }
   if(!best){o.userData.loose=true;continue}
   const key=best.e.mesh.id+' '+best.e.i;let s=boards.get(key)
   if(!s){
    s=create(X,Y,N,best.e.c.clone(),best.W,best.H,2*best.e.h[best.k]);s.board=best.e;s.colour=paint(best.e.mesh,best.e.i).getHex();boards.set(key,s)
   }
   const off=a.copy(c).sub(s.board.c);s.planes.push({o,side:off.dot(s.N)<0?-1:1,x:off.dot(s.X),y:off.dot(s.Y),d:abs(off.dot(s.N)),w,h})
  }
  const claimed=new Set([...boards.keys()])
  const claim=(s,e,role)=>{
   const key=e.mesh.id+' '+e.i;if(role!=='board'&&claimed.has(key))return
   claimed.add(key);s.parts.push({mesh:e.mesh,i:e.i,role});(e.mesh.userData.tags??=[])[e.i]=s
  }
  for(const s of boards.values()){
   claim(s,s.board,'board');const c=s.board.c,stand=[]
   for(const e of near(c)){
    if(e===s.board||plain.has(e.mesh.geometry))continue
    a.copy(e.c).sub(c);const x=abs(a.dot(s.X)),y=a.dot(s.Y),d=abs(a.dot(s.N)),ex=reach(e,s.X),ey=reach(e,s.Y),ed=reach(e,s.N),tall=reach(e,up)
    const low=e.c.y-tall,top=e.c.y+tall
    if(tall>.4&&ex<.15&&ed<.3&&low<.35&&top>c.y-s.H-.12&&top<c.y+s.H+.8&&x<s.W+.12&&d<.4)stand.push(e)
    else if(x<s.W+.2&&abs(y)<s.H+.2&&d<.26&&ex<s.W+.3&&ey<s.H+.3&&ed<.26)claim(s,e,'trim')
   }
   // More uprights than this belong to a fence, not to the sign.
   if(stand.length<5)for(const e of stand)claim(s,e,'post')
   s.posts=s.parts.filter(p=>p.role==='post').length
   if(s.posts)for(const box of world.solid){
    const mid=box.getCenter(a).sub(c),z=box.getSize(b)
    if(abs(mid.dot(s.X))<s.W+.35&&abs(mid.dot(s.N))<.5&&max(z.x,z.z)<2*s.W+.9&&min(z.x,z.z)<1.3&&z.y<c.y+s.H+1.2)s.blocks.push(box)
   }
   world.groups.push(s)
  }
 }
 // Printed posters without a board of their own act as thin sheets. Clear
 // lettering is split at the gaps between its characters.
 function solidPrint(o){
  const c=picture(o),k=document.createElement('canvas');k.width=k.height=24
  const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0,24,24)
  const d=g.getImageData(0,0,24,24).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>150;return n>24*24*.8
 }
 function poster(o){
  o.updateMatrixWorld();const {width:w,height:h}=o.geometry.parameters,e=o.matrixWorld
  const s=create(new V().setFromMatrixColumn(e,0),new V().setFromMatrixColumn(e,1),new V().setFromMatrixColumn(e,2),o.position.clone(),w/2,h/2,.012)
  s.planes.push({o,side:1,x:0,y:0,d:0,w,h});s.posts=0;s.paper=true;return s
 }
 function split(o){
  const map=picture(o),H=map.height,W=map.width,ranges=[],curve=bent(o)
  if(!curve){
   const d=map.getContext('2d').getImageData(0,0,W,H).data,full=x=>{for(let y=0;y<H;y+=2)if(d[(y*W+x)*4+3]>70)return true}
   let from=-1,blank=0;const gap=max(2,H*.03)
   for(let x=0;x<=W;x++){
    const ink=x<W&&full(x)
    if(ink){if(from<0)from=x;blank=0}else if(from>=0&&(++blank>gap||x===W)){ranges.push([from,x-blank+1]);from=-1}
   }
  }else ranges.push([0,W])
  const cuts=ranges.flatMap(([x,y])=>{const n=max(1,Math.round((y-x)/(H*(curve?.75:1.35))));return Array.from({length:n},(_,i)=>[(x+(y-x)*i/n)/W,(x+(y-x)*(i+1)/n)/W])})
  const pos=o.geometry.attributes.position,n=o.geometry.parameters.widthSegments||1
  const at=(u,row)=>{const f=min(n-1e-6,max(0,u*n)),i=Math.floor(f);return new V().fromBufferAttribute(pos,row*(n+1)+i).lerp(b.fromBufferAttribute(pos,row*(n+1)+i+1),f-i).applyMatrix4(o.matrixWorld)}
  const pieces=cuts.map(([u,v])=>{
   const us=[u];for(let i=1;i<n;i++)if(i/n>u&&i/n<v)us.push(i/n);us.push(v)
   const X=at(v,1).sub(at(u,1)),wide=X.length();X.normalize()
   const Y=at(u,0).sub(at(u,1)),tall=Y.length();Y.normalize()
   const N=X.clone().cross(Y),c=at(u,0).add(at(v,1)).multiplyScalar(.5),inv=frame(X,Y,N,c).invert(),p=[],uv=[],index=[]
   us.forEach((t,i)=>{for(const row of [0,1]){p.push(...at(t,row).applyMatrix4(inv).toArray());uv.push(t,1-row)}if(i)index.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)})
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
   const node=new T.Mesh(g,o.material);node.position.copy(c);node.quaternion.setFromRotationMatrix(frame(X,Y,N,c));scene.add(node);trash.push(g)
   return {u,v,node,half:new V(wide/2,tall/2,.012),N,hits:0}
  })
  o.material.side=T.DoubleSide;o.material.needsUpdate=true;o.visible=false;hidden.push(o)
  const state={o,pieces};letters.set(o,state);for(const p of pieces)nodes.push(p.node);return state
 }
 function body(node,half,v,kind){
  const o={node,own:false,life:0,half,p:node.position.clone(),r:node.quaternion.clone(),v,w:new V(random()-.5,random()-.5,random()-.5).multiplyScalar(min(11,2.6/max(.2,half.length()))),thin:'z',rest:false,age:0,knocks:0,kind,loud:min(1,half.length()*1.4)}
  bodies.push(o);return o
 }
 const push=(dir,k)=>new V(dir.x*k,.15+random()*.5,dir.z*k).add(a.set(random()-.5,random()*.4,random()-.5))
 // The printed surface in front of a wall, if the bullet passed through one.
 function printed(h,dir){
  const from=a.copy(h.point).addScaledVector(dir,-.7).clone();caster.set(from,dir);caster.far=.78;let best=null
  for(const o of panels){
   if(!o.userData.loose&&!bent(o))continue
   const state=letters.get(o);if(!state&&!o.visible)continue
   const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere()
   if(b.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld).distanceTo(h.point)>g.boundingSphere.radius+.7)continue
   const hit=[];T.Mesh.prototype.raycast.call(o,caster,hit);if(hit[0]&&(!best||hit[0].distance<best.hit.distance))best={o,hit:hit[0]}
  }
  return best
 }
 function letter(o,hit,dir){
  const state=letters.get(o)||split(o),near=state.pieces.find(p=>!p.gone&&hit.uv.x>=p.u-.004&&hit.uv.x<=p.v+.004)
  if(!near)return false
  near.hits++;sounds('metal',hit.point,.8);marks.sparks(hit.point,near.N,4)
  if(near.hits===1){
   // One pin has gone: the letter turns a little about the other.
   const turn=(random()<.5?-1:1)*min(.16,.05/max(.05,near.half.x));near.node.quaternion.multiply(q.setFromAxisAngle(a.set(0,0,1),turn));near.node.position.addScaledVector(near.N,.012)
  }else{
   near.gone=true;near.node.position.addScaledVector(near.N,.05)
   body(near.node,near.half,near.N.clone().multiplyScalar(.7+random()*.8).add(a.set((random()-.5)*.6,random()*.4,(random()-.5)*.6)),'metal')
  }
  changed();return true
 }
 function swing(s,h){
  // The fixing nearest the shot fails, so the board hangs from the far corner.
  const side=a.copy(h.point).applyMatrix4(m.copy(s.now).invert()).x>0?-1:1
  const corner=new V(side*s.W,s.H,0).applyMatrix4(s.now);let rest=min(.46,Math.atan2(s.W,s.H)*.5)
  while(rest>.02&&corner.y-2*s.W*Math.sin(rest)-2*s.H*Math.cos(rest)<.06)rest-=.02
  s.start();s.swing={corner,axis:new V().setFromMatrixColumn(s.now,2),rest:side*max(0,rest),angle:0,speed:0}
  s.base=s.parts.filter(p=>!p.gone&&p.role!=='post').map(p=>{keep(p.mesh,p.i);const e=new T.Matrix4();p.mesh.getMatrixAt(p.i,e);return {p,e}})
  swinging.add(s);sounds('snap',h.point,.8)
 }
 const by=new T.Matrix4()
 function sway(s,dt){
  const w=s.swing;w.speed+=(-17*(w.angle-w.rest)-1.5*w.speed)*dt;w.angle+=w.speed*dt
  const done=abs(w.speed)<.012&&abs(w.angle-w.rest)<.004
  by.makeTranslation(w.corner.x,w.corner.y,w.corner.z).multiply(m.makeRotationAxis(w.axis,w.angle)).multiply(m.makeTranslation(-w.corner.x,-w.corner.y,-w.corner.z))
  for(const {p,e} of s.base)if(!p.gone)put(p.mesh,p.i,m.multiplyMatrices(by,e))
  s.follow(by);marks.carry(s.held,by)
  if(done)settle(s)
 }
 function settle(s){
  if(!swinging.delete(s))return
  for(const {p} of s.base)if(!p.gone)world.ballistics.moved(p.mesh,p.i)
  changed()
 }
 function topple(s,dir){
  settle(s);s.fallen=true
  const posts=s.parts.filter(p=>p.role==='post'&&!p.gone),foot=new V()
  for(const p of posts){p.mesh.getMatrixAt(p.i,m);foot.add(a.setFromMatrixPosition(m).multiplyScalar(1/posts.length))}
  const out=s.N.clone().setY(0).normalize().multiplyScalar(s.N.dot(dir)<0?-1:1)
  for(const p of s.parts)keep(p.mesh,p.i)
  lean(s,new V().crossVectors(up,out),foot.setY(.06),PI/2-.05,.22);open(s)
 }
 // One printed picture for each side of the board, from all its labels.
 function face(s,side){
  const planes=s.planes.filter(p=>p.side===side);if(!planes.length)return null
  const k=min(420,1024/max(2*s.W,2*s.H)),c=document.createElement('canvas');c.width=max(8,2*s.W*k);c.height=max(8,2*s.H*k)
  const g=c.getContext('2d');g.fillStyle='#'+new T.Color(s.colour).getHexString();g.fillRect(0,0,c.width,c.height)
  for(const p of planes)g.drawImage(picture(p.o),(side*p.x-p.w/2+s.W)*k,(s.H-p.y-p.h/2)*k,p.w*k,p.h*k)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const mat=new T.MeshLambertMaterial({map});trash.push(map,mat);return mat
 }
 function shatter(s,h,dir){
  settle(s);tilts.delete(s);s.broken=true
  const {W,H}=s,t=max(.014,min(.05,s.thick))/2,hit=a.copy(h.point).applyMatrix4(m.copy(s.now).invert()).clone()
  const edge=new T.MeshLambertMaterial({color:s.colour});trash.push(edge)
  const front=face(s,1)||edge,back=face(s,-1)||edge
  const seeds=Array.from({length:Math.round(min(15,max(6,W*H*9)))},(_,i)=>i%3?[(random()*2-1)*W,(random()*2-1)*H]:[max(-W,min(W,hit.x+(random()-.5)*W*.7)),max(-H,min(H,hit.y+(random()-.5)*H*.9))])
  const turn=new T.Quaternion().setFromRotationMatrix(s.now),N=new V().setFromMatrixColumn(s.now,2)
  seeds.forEach((e,i)=>{
   let poly=[[-W,-H],[W,-H],[W,H],[-W,H]]
   seeds.forEach((f,j)=>{
    if(i===j||!poly.length)return
    const nx=f[0]-e[0],ny=f[1]-e[1],lim=(f[0]**2+f[1]**2-e[0]**2-e[1]**2)/2,out=[],d=p=>p[0]*nx+p[1]*ny-lim
    poly.forEach((p,k)=>{const r=poly[(k+1)%poly.length],u=d(p),v=d(r);if(u<=0)out.push(p);if(u*v<0){const f=u/(u-v);out.push([p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f])}})
    poly=out
   })
   if(poly.length<3)return
   const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),cx=(min(...xs)+max(...xs))/2,cy=(min(...ys)+max(...ys))/2,hx=(max(...xs)-min(...xs))/2,hy=(max(...ys)-min(...ys))/2
   if(hx*hy<.0004)return
   const pos=[],uv=[],g=new T.BufferGeometry(),n=poly.length
   const add=(p,z,side)=>{pos.push(p[0]-cx,p[1]-cy,z);uv.push((side*p[0]+W)/(2*W),(p[1]+H)/(2*H))}
   for(let k=1;k<n-1;k++){add(poly[0],t,1);add(poly[k],t,1);add(poly[k+1],t,1)}
   for(let k=1;k<n-1;k++){add(poly[0],-t,-1);add(poly[k+1],-t,-1);add(poly[k],-t,-1)}
   for(let k=0;k<n;k++){const p=poly[k],r=poly[(k+1)%n];for(const [v,z] of [[p,-t],[r,-t],[r,t],[p,-t],[r,t],[p,t]])add(v,z,1)}
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
   const cap=3*(n-2);g.addGroup(0,cap,0);g.addGroup(cap,cap,1);g.addGroup(2*cap,6*n,2);trash.push(g)
   const node=new T.Mesh(g,[front,back,edge]);node.castShadow=node.receiveShadow=true
   node.position.set(cx,cy,0).applyMatrix4(s.now);if(s.paper)node.position.addScaledVector(N,.05);node.quaternion.copy(turn);scene.add(node);nodes.push(node)
   // The struck pieces fly on, those further away simply drop.
   const close=max(.15,1-Math.hypot(cx-hit.x,cy-hit.y)/max(.6,W)),v=push(dir,2.3*close)
   if(s.paper)v.addScaledVector(N,max(0,-v.dot(N))+.5+random()*.6)
   body(node,new V(hx,hy,t),v,s.paper?'wood':'metal')
  })
  for(const p of s.planes)if(p.o.visible){p.o.visible=false;hidden.push(p.o);marks.lift(p.o,0)}
  for(const p of s.parts){
   if(p.gone||p.role==='post'&&!s.fallen)continue
   p.gone=true;if(p.role==='board')hide(p.mesh,p.i);else detach(p.mesh,p.i,push(dir,.8)).kind='metal'
  }
  // Old pieces make room for new ones.
  while(nodes.length>130){const old=nodes.shift(),k=bodies.findIndex(o=>o.node===old);if(k>=0)bodies.splice(k,1);else if([...letters.values()].some(l=>l.pieces.some(p=>p.node===old))){nodes.push(old);break}scene.remove(old)}
  sounds('fall',h.point,1);marks.sparks(h.point,h.normal,9);changed()
 }
 function board(s,h,dir){
  const role=s.parts.find(p=>p.mesh===h.mesh&&p.i===h.index)?.role
  if(role==='post'){
   s.postHits++;sounds('metal',h.point,1);marks.sparks(h.point,h.normal,6);marks.mark(h.point,h.normal,.05,'dent',h.mesh,h.index)
   if(s.postHits>=4&&!s.fallen)topple(s,dir)
   return
  }
  if(s.broken)return
  const k=++s.hits;sounds(s.paper?'wood':'tin',h.point,1);marks.sparks(h.point,h.normal,s.paper?1:5)
  if(k>=6){shatter(s,h,dir);return}
  // Holes go on top of the print, which stands slightly off the board.
  const N=b.setFromMatrixColumn(s.now,2),out=N.dot(h.normal),wide=min(.1+.045*k,min(s.W,s.H)*1.1)
  const p=h.point.clone();if(abs(out)>.9){const depth=a.copy(p).sub(new V().setFromMatrixPosition(s.now)).dot(N)*Math.sign(out);p.addScaledVector(h.normal,max(0,max(0,...s.planes.map(e=>e.side===Math.sign(out)?e.d:0))-depth)+.004)}
  const owner=s.paper?[s.planes[0].o,0]:[h.mesh,h.index];marks.mark(p,h.normal,wide,k===1?'dent':'tear',...owner)
  if(k===3&&!s.fallen&&!tilts.has(s))swing(s,h)
  else if(s.swing&&swinging.has(s)){s.held=null;s.swing.speed+=(random()<.5?-1:1)*.5;swingAgain(s)}
 }
 // A new hole joins a board that is still moving.
 function swingAgain(s){
  const w=s.swing,left=w.rest-w.angle;s.start();w.rest=left;w.angle=0
  s.base=s.parts.filter(p=>!p.gone&&p.role!=='post').map(p=>{const e=new T.Matrix4();p.mesh.getMatrixAt(p.i,e);return {p,e}})
 }
 build()
 const posters=new Map()
 return {
  // True when the shot was taken up by a sign.
  strike(h,dir,tag){
   if(tag){board(tag,h,dir);return true}
   const p=printed(h,dir);if(!p)return false
   const {o,hit}=p,curve=bent(o);let s=posters.get(o)
   if(s===undefined&&!curve)posters.set(o,s=letters.has(o)?null:solidPrint(o)?poster(o):null)
   if(s){if(s.broken)return false;board(s,{mesh:o,index:0,point:hit.point.clone(),normal:h.normal.dot(s.N)>.5?h.normal:s.N.clone()},dir);return true}
   letter(o,hit,dir);return false
  },
  // A blast tears down every board inside the box.
  smash(box){for(const s of list)if(!s.broken&&s.board&&box.distanceToPoint(a.setFromMatrixPosition(s.now))<.2)shatter(s,{point:new V().setFromMatrixPosition(s.now),normal:s.N},s.N)},
  update(dt){for(const s of swinging)sway(s,min(dt,.034))},
  reset(){
   swinging.clear();for(const o of nodes)scene.remove(o);nodes.length=0
   for(const {o} of letters.values()){o.material.side=T.FrontSide;o.material.needsUpdate=true}letters.clear()
   for(const x of trash)x.dispose();trash.length=0
   for(const s of list){
    if(s.home&&(s.hits||s.postHits)){for(const p of s.planes)if(p.first){p.o.position.copy(p.first.p);p.o.quaternion.copy(p.first.q);p.o.scale.set(1,1,1)}s.now.copy(s.home)}
    s.hits=s.postHits=0;s.fallen=s.broken=false;s.swing=null
   }
  },
  list,
  state:()=>({swinging:swinging.size,pieces:nodes.length,letters:letters.size})}
}
