import * as T from 'three'
// Ground floors that can be entered. The buildings are made of solid boxes,
// so every room and doorway is cut out of them and what is left between two
// rooms is the wall. The rooms are then plastered, lit and furnished.
const {min,max,abs,floor,ceil,PI}=Math,V=T.Vector3
const TOP=3.02,DOOR=2.3,FLOOR=.07
// rooms: [x0,z0,x1,z1,kind]. doors: [x,z,the axis one walks along,length,width].
export const interiors=[
 {id:'cse',entrance:[80,-91],rooms:[
  [76.5,-99.5,83.5,-92.8,'hall'],[68.8,-102.4,91.2,-99.9,'corridor'],[68.8,-99.5,76.1,-92.8,'class'],[83.9,-99.5,91.2,-92.8,'lab'],
  [68.8,-111,79.6,-102.8,'class'],[80,-111,91.2,-102.8,'lab']],
  doors:[[80,-91.3,'z',3.4,2.2],[80,-99.7,'z',.9,3],[73.5,-99.7,'z'],[76.3,-95.5,'x'],[86.5,-99.7,'z'],[83.7,-95.5,'x'],[71.5,-102.6,'z'],[77.5,-102.6,'z'],[82.5,-102.6,'z'],[88.5,-102.6,'z']]},
 {id:'eee',entrance:[89.4,-146.5],rooms:[
  [90.5,-161.4,92.6,-131.6,'corridor'],[93,-161.4,96.6,-152,'lab'],[93,-151.6,96.6,-142,'office'],[93,-141.6,96.6,-131.6,'class'],
  [66.6,-161.5,90.1,-157.8,'lab'],[66.6,-135.2,90.1,-131.5,'class']],
  doors:[[90.1,-146.5,'x',1.5,2],[92.8,-156.5,'x'],[92.8,-146.5,'x'],[92.8,-136.5,'x'],[90.3,-159.5,'x'],[90.3,-133.5,'x'],[78.5,-157.3,'z',1.8],[78.5,-135.6,'z',1.6]]},
 {id:'architecture',entrance:[-108.5,-167.8],rooms:[
  [-119.6,-174.6,-112.2,-169.1,'studio'],[-111.8,-174.6,-105.2,-169.1,'hall'],[-104.8,-174.6,-98.4,-169.1,'office'],[-119.6,-166,-115.4,-151.7,'studio']],
  doors:[[-108.5,-168.6,'z',1.6,2],[-112,-171.5,'x'],[-105,-171.5,'x'],[-115.1,-158.5,'x',1.2]]},
 {id:'civil',entrance:[-65,-144.5],rooms:[
  [-72.6,-164.6,-66.7,-156,'class'],[-72.6,-155.6,-66.7,-148,'lab'],[-72.6,-147.6,-66.7,-141,'hall'],[-72.6,-140.6,-66.7,-132,'workshop'],[-72.6,-131.6,-66.7,-123.9,'class']],
  doors:[[-66.2,-144.5,'x',1.7,2],[-66.2,-160.5,'x',1.7],[-66.2,-127.5,'x',1.7],[-69.5,-155.8,'z'],[-69.5,-147.8,'z'],[-69.5,-140.8,'z'],[-69.5,-131.8,'z']]},
 {id:'mechanical',entrance:[20.5,-83.6],rooms:[
  [16.5,-92.2,24.5,-85,'hall'],[9.2,-95.2,52.8,-92.6,'corridor'],[9.2,-92.2,16.1,-85,'office'],[24.9,-92.2,38,-85,'workshop'],[38.4,-92.2,52.8,-85,'class'],
  [9.2,-102,30,-95.6,'workshop'],[30.4,-102,52.8,-95.6,'lab']],
  doors:[[20.5,-84,'z',2.6,2.2],[20.5,-92.4,'z',.9,3],[12.5,-92.4,'z'],[28.5,-92.4,'z'],[35.5,-92.4,'z'],[42.5,-92.4,'z'],[49.5,-92.4,'z'],[13.5,-95.4,'z'],[25.5,-95.4,'z'],[34.5,-95.4,'z'],[47.5,-95.4,'z']]},
 {id:'library',entrance:[-5.5,-271],rooms:[
  [-14.6,-288.8,6.4,-276.4,'reading'],[-21.6,-288.8,-15,-276.4,'stacks']],
  doors:[[-5.5,-274,'z',5.4,2.2],[-14.8,-280.5,'x'],[-14.8,-286.5,'x']]},
 {id:'zia',entrance:[-93.5,-271.5],rooms:[
  [-97.5,-279.5,-89,-273,'hall'],[-120.4,-282.4,-67.6,-279.9,'corridor'],
  [-120.4,-279.5,-113,-273,'dorm'],[-112.6,-279.5,-105.4,-273,'dorm'],[-105,-279.5,-97.9,-273,'dorm'],[-88.6,-279.5,-82,-273,'dorm'],[-81.6,-279.5,-75,-273,'dorm'],[-74.6,-279.5,-67.6,-273,'dorm'],
  [-120.4,-289,-107,-282.8,'dining'],[-106.6,-289,-98,-282.8,'dorm'],[-97.6,-289,-89,-282.8,'office'],[-88.6,-289,-80,-282.8,'dorm'],[-79.6,-289,-67.6,-282.8,'reading']],
  doors:[[-93.5,-272.2,'z',2,2.2],[-93.5,-279.7,'z',.9,3],[-116.5,-279.7,'z'],[-109.5,-279.7,'z'],[-101.5,-279.7,'z'],[-85.5,-279.7,'z'],[-78.5,-279.7,'z'],[-71.5,-279.7,'z'],
   [-117.5,-282.6,'z'],[-110.5,-282.6,'z'],[-102.5,-282.6,'z'],[-93.5,-282.6,'z'],[-84.5,-282.6,'z'],[-73.5,-282.6,'z']]},
 {id:'admin',entrance:[-28,-81.5],rooms:[
  [-36,-87.2,-29.3,-77,'hall'],[-66.2,-76.6,-29.3,-74.2,'corridor'],[-48,-87.2,-36.4,-77,'office'],[-66.2,-87.2,-48.4,-77,'reading'],
  [-41,-73.8,-29.5,-62.6,'office'],[-53.5,-73.8,-41.4,-62.6,'class'],[-66.2,-73.8,-53.9,-62.6,'lab']],
  doors:[[-28.9,-81.5,'x',1.7,2],[-28.9,-75.5,'x',1.7,1.6],[-32.5,-76.8,'z'],[-36.2,-82.5,'x'],[-42.5,-76.8,'z'],[-51.5,-76.8,'z'],[-61.5,-76.8,'z'],[-35.5,-74,'z'],[-46.5,-74,'z'],[-58.5,-74,'z']]}
]
for(const o of interiors)o.cuts=[...o.rooms.map(([a,b,c,d])=>[a,b,c,d,TOP+.12]),...o.doors.map(([x,z,way,long=.9,wide=1.5])=>way==='x'?[x-long/2,z-wide/2,x+long/2,z+wide/2,DOOR]:[x-wide/2,z-long/2,x+wide/2,z+long/2,DOOR])]
// The building whose rooms hold a point, for the marker and the small map.
export const indoors=(x,z)=>interiors.find(o=>o.cuts.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d))
const LOW=.03

// Split a box around a volume that is taken out of it.
function without(b,c){
 if(b[0]>=c[3]||b[3]<=c[0]||b[1]>=c[4]||b[4]<=c[1]||b[2]>=c[5]||b[5]<=c[2])return null
 const out=[],r=[...b],e=.004
 // From the top down, so that the storeys above stay in one piece.
 for(const k of [1,0,2]){
  if(r[k+3]>c[k+3]+e)out.push([...r].map((v,i)=>i===k?c[k+3]:v))
  if(r[k]<c[k]-e)out.push([...r].map((v,i)=>i===k+3?c[k]:v))
  r[k]=max(r[k],c[k]);r[k+3]=min(r[k+3],c[k+3])
 }
 return out
}
const split=(list,cuts)=>cuts.reduce((l,c)=>l.flatMap(b=>without(b,c)||[b]),list)

export function carve({batches,blockers,solid}){
 const cuts=interiors.flatMap(o=>o.cuts.map(([a,b,c,d,h],i)=>({c:[a,LOW,b,c,h,d],door:i>=o.rooms.length}))),m=new T.Matrix4()
 const hits=b=>cuts.filter(({c})=>b[0]<c[3]&&b[3]>c[0]&&b[1]<c[4]&&b[4]>c[1]&&b[2]<c[5]&&b[5]>c[2])
 // Most of the campus is nowhere near a room and is passed over quickly.
 const near=Array.from({length:6},(_,k)=>(k<3?min:max)(...cuts.map(o=>o.c[k])))
 const flat=Float64Array.from(cuts.flatMap(o=>o.c))
 const clear=(e,s)=>{for(let r=0;r<3;r++){const half=(abs(e[r])*s[0]+abs(e[4+r])*s[1]+abs(e[8+r])*s[2])/2;if(e[12+r]-half>=near[r+3]||e[12+r]+half<=near[r])return true}
  const x=e[12],y=e[13],z=e[14],a=(abs(e[0])*s[0]+abs(e[4])*s[1]+abs(e[8])*s[2])/2,b=(abs(e[1])*s[0]+abs(e[5])*s[1]+abs(e[9])*s[2])/2,d=(abs(e[2])*s[0]+abs(e[6])*s[1]+abs(e[10])*s[2])/2
  for(let i=0;i<flat.length;i+=6)if(x+a>flat[i]&&x-a<flat[i+3]&&z+d>flat[i+2]&&z-d<flat[i+5]&&y+b>flat[i+1]&&y-b<flat[i+4])return false
  return true}
 for(const {g,list} of batches.values()){
  if(!g.boundingBox)g.computeBoundingBox()
  const size=g.boundingBox.getSize(new V()).toArray(),cube=g.type==='BoxGeometry',tube=g.type==='CylinderGeometry',extra=[]
  for(let i=list.length-1;i>=0;i--){
   const [matrix,color,tag]=list[i],e=matrix.elements;if(tag||clear(e,size))continue
   const half=[0,1,2].map(r=>(abs(e[r])*size[0]+abs(e[4+r])*size[1]+abs(e[8+r])*size[2])/2),b=[0,1,2].map(r=>e[12+r]-half[r]).concat([0,1,2].map(r=>e[12+r]+half[r])),cut=hits(b)
   if(!cut.length)continue
   const square=[0,4,8].every(k=>[0,1,2].filter(r=>abs(e[k+r])>1e-4).length===1)
   let parts=null
   if(square&&cube)parts=split([b],cut.map(o=>o.c))
   else if(square&&tube){
    // Bars and rails are shortened along their own length only.
    const r=[0,1,2].find(r=>abs(e[4+r])>1e-4);parts=[b]
    for(const {c} of cut)parts=parts.flatMap(p=>{if(p[r]>=c[r+3]||p[r+3]<=c[r]||[0,1,2].some(k=>k!==r&&(e[12+k]<=c[k]||e[12+k]>=c[k+3])))return [p];const l=[];if(p[r+3]>c[r+3]+.02)l.push(p.map((v,k)=>k===r?c[r+3]:v));if(p[r]<c[r]-.02)l.push(p.map((v,k)=>k===r+3?c[r]:v));return l})
   }else if(cube&&abs(e[4])+abs(e[6])+abs(e[1])+abs(e[9])<1e-3){
    // A wall at an angle: whole above the opening, slices beside it below.
    const lx=Math.hypot(e[0],e[2]),lz=Math.hypot(e[8],e[10]),X=[e[0]/lx,e[2]/lx],Z=[e[8]/lz,e[10]/lz],W=size[0]*lx,D=size[2]*lz,H=max(...cut.map(o=>o.c[4])),n=ceil(D/.5),pieces=[]
    const piece=(u0,u1,v0,v1,y0,y1)=>{if(u1-u0<.01||y1-y0<.01)return;const u=(u0+u1)/2,v=(v0+v1)/2,q=matrix.clone(),k=q.elements;for(const r of [0,2]){k[r]*=(u1-u0)/W;k[8+r]*=(v1-v0)/D}k[5]*=(y1-y0)/(b[4]-b[1]);k[12]+=X[0]*u+Z[0]*v;k[14]+=X[1]*u+Z[1]*v;k[13]=(y0+y1)/2;pieces.push([q,color,tag])}
    if(b[4]>H)piece(-W/2,W/2,-D/2,D/2,max(b[1],H),b[4])
    let touched=false
    for(let i=0;i<n;i++){
     const v0=-D/2+D*i/n,v1=v0+D/n;let free=[[-W/2,W/2]]
     for(const {c} of cut){
      // The part of the opening that lies within this slice.
      let poly=[[c[0],c[2]],[c[3],c[2]],[c[3],c[5]],[c[0],c[5]]].map(([x,z])=>[(x-e[12])*X[0]+(z-e[14])*X[1],(x-e[12])*Z[0]+(z-e[14])*Z[1]])
      for(const [s,l] of [[1,v0],[-1,-v1]]){const o=[];for(let j=0;j<poly.length;j++){const p=poly[j],q=poly[(j+1)%poly.length],a=s*p[1]-l,g=s*q[1]-l;if(a>=0)o.push(p);if(a*g<0){const t=a/(a-g);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}poly=o;if(!poly.length)break}
      if(!poly.length)continue
      const a=min(...poly.map(p=>p[0])),g=max(...poly.map(p=>p[0]));if(a>=W/2||g<=-W/2)continue;touched=true
      free=free.flatMap(([l,r])=>a>=r||g<=l?[[l,r]]:[[l,a],[g,r]].filter(q=>q[1]>q[0]))
     }
     for(const [l,r] of free)piece(l,r,v0,v1,b[1],min(b[4],H))
    }
    if(!touched)continue
    list.splice(i,1);extra.push(...pieces);continue
   }else if(cut.some(({c})=>[0,1,2].every(k=>e[12+k]>c[k]-.05&&e[12+k]<c[k+3]+.05)))parts=[]
   if(!parts||parts.length===1&&parts[0]===b)continue
   list.splice(i,1)
   for(const p of parts){
    m.copy(matrix);const q=m.elements
    for(const [j,k] of [0,4,8].entries()){const r=[0,1,2].find(r=>abs(e[k+r])>1e-4),s=(p[r+3]-p[r])/(2*half[r]);q[k]*=s;q[k+1]*=s;q[k+2]*=s}
    for(let r=0;r<3;r++)q[12+r]=(p[r]+p[r+3])/2
    extra.push([m.clone(),color,tag])
   }
  }
  list.push(...extra)
 }
 // The same for what stops the player: on foot by plan, in flight by volume.
 const boxOf=b=>[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z],toBox=p=>new T.Box3(new V(p[0],p[1],p[2]),new V(p[3],p[4],p[5]))
 for(const flat of [true,false]){
  const list=flat?blockers:solid,extra=[]
  for(let i=list.length-1;i>=0;i--){
   const b=boxOf(list[i]),cut=hits(flat?[b[0],1,b[2],b[3],1.5,b[5]]:b);if(!cut.length)continue
   list.splice(i,1);extra.push(...split([b],cut.map(({c})=>flat?[c[0],-1,c[2],c[3],99,c[5]]:c)).filter(p=>!flat||p[3]-p[0]>.02&&p[5]-p[2]>.02).map(toBox))
  }
  list.push(...extra)
 }
}

const coat={hall:[0xf1ead9,0x8fae9f],corridor:[0xf1ead9,0x8fae9f],class:[0xf3eedd,0x9db6c4],lab:[0xeef0ea,0x9aa8b8],office:[0xf4ecd8,0xb79f7d],studio:[0xf6f3ea,0xb5a695],workshop:[0xe9e6da,0x8b9a88],reading:[0xf5eedb,0xa98f6b],stacks:[0xf5eedb,0xa98f6b],dorm:[0xf0ecdd,0x9fb79a],dining:[0xf3ecd9,0xb59a7a]}
const tiles={hall:0xcfc6b4,corridor:0xc3bdae,class:0xb8b3a6,lab:0xbcc3c6,office:0xb99f7e,studio:0xc9c0ae,workshop:0x9b9c98,reading:0xb58f66,stacks:0xb58f66,dorm:0xc2b49d,dining:0xc9bda6}

export function furnish({batches,blockers,scene,finish,add,cyl,block,label,lite},outside){
 let seed=71;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647},pick=a=>a[floor(rand()*a.length)]
 // Light panels, screens and windows shine by themselves.
 const glow=new Map([['lamp',[]],['day',[]],['screen',[]],['ceiling',[]]]),mats={lamp:new T.MeshBasicMaterial({color:0xfff6df}),day:new T.MeshBasicMaterial({color:0xc4dcea}),screen:new T.MeshBasicMaterial({color:0x6fb7d8}),ceiling:new T.MeshBasicMaterial({color:0xcfccc2})}
 const m=new T.Matrix4(),box=(c,x,y,z,w,h,d,ry=0)=>add(finish.generic,c,x,y,z,w,h,d,0,ry,0),shine=(kind,x,y,z,w,h,d)=>glow.get(kind).push(m.makeScale(w,h,d).setPosition(x,y,z).clone())
 const wood=0x8a5f3a,dark=0x3a3532,steel=0x8d969c
 for(const o of interiors){
  const doors=o.cuts.slice(o.rooms.length),clear=(x,z,w,d,gap=1.45)=>!doors.some(([a,b,c,e])=>x+w/2>a-gap&&x-w/2<c+gap&&z+d/2>b-gap&&z-d/2<e+gap)
  // Floor and lining of the doorways.
  for(const [i,[a,b,c,d]] of doors.entries()){
   const way=o.doors[i][2],x=(a+c)/2,z=(b+d)/2
   box(0xaaa597,x,FLOOR/2,z,c-a,FLOOR,d-b)
   for(const s of [-1,1]){
    if(way==='x')box(wood,x,DOOR/2,s<0?b+.03:d-.03,min(c-a,.7),DOOR,.06);else box(wood,s<0?a+.03:c-.03,DOOR/2,z,.06,DOOR,min(d-b,.7))
   }
   if((way==='x'?c-a:d-b)>2.5)for(const s of [-1,1])way==='x'?box(0xe9e2d0,x,DOOR/2,s<0?b-.06:d+.06,c-a,DOOR,.12):box(0xe9e2d0,s<0?a-.06:c+.06,DOOR/2,z,.12,DOOR,d-b)
   if((way==='x'?c-a:d-b)>2.5)box(0xe9e2d0,x,DOOR+.05,z,c-a+(way==='x'?0:.24),.1,d-b+(way==='x'?.24:0))
   if(way==='x')box(wood,x,DOOR-.03,z,min(c-a,.7),.06,d-b);else box(wood,x,DOOR-.03,z,c-a,.06,min(d-b,.7))
  }
  for(const [x0,z0,x1,z1,kind] of o.rooms){
   const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,[upper,lower]=coat[kind],long=w>=d
   box(tiles[kind],cx,FLOOR/2,cz,w,FLOOR,d);shine('ceiling',cx,TOP+.05,cz,w,.1,d)
   // Tile joints keep a large floor from looking bare.
   for(let x=x0+1.2;x<x1-.3;x+=1.2)box(0x8f8a7e,x,FLOOR+.001,cz,.014,.006,d);for(let z=z0+1.2;z<z1-.3;z+=1.2)box(0x8f8a7e,cx,FLOOR+.001,z,w,.006,.014)
   const walls=[]
   for(const [side,at,from,to] of [['z',z0,x0,x1],['z',z1,x0,x1],['x',x0,z0,z1],['x',x1,z0,z1]]){
    const inward=at===z0&&side==='z'||at===x0&&side==='x'?1:-1,gaps=doors.filter(([a,b,c,e])=>side==='z'?b<at&&e>at&&a<to&&c>from:a<at&&c>at&&b<to&&e>from).map(([a,b,c,e])=>side==='z'?[a,c]:[b,e]).sort((p,q)=>p[0]-q[0])
    const put=(c,u0,u1,y0,y1,t=.05,off=0)=>{if(u1-u0<.02)return;const u=(u0+u1)/2,v=at+inward*(t/2+off);side==='z'?box(c,u,(y0+y1)/2,v,u1-u0,y1-y0,t):box(c,v,(y0+y1)/2,u,t,y1-y0,u1-u0)}
    const runs=[];let u=from
    for(const [a,b] of gaps){runs.push([u,a]);put(upper,a,b,DOOR,TOP);u=b
     // The leaf stands open, folded back against the wall.
     if(b-a<1.9&&b+1.2<to)put(0x6d4a2f,b+.05,b+b-a-.2,.09,DOOR-.08,.045,.05)}
    runs.push([u,to])
    for(const [a,b] of runs){put(lower,a,b,FLOOR,1.15);put(upper,a,b,1.15,TOP);put(dark,a,b,FLOOR,.19,.07);put(0xe8e2d0,a,b,1.13,1.19,.065)}
    const mid=side==='z'?[cx,at-inward*1.3]:[at-inward*1.3,cz],open=outside(mid[0],mid[1])
    walls.push({side,at,inward,runs,put,open})
    // Windows on the outer walls, with frames and grilles.
    if(open)for(const [a,b] of runs){const n=floor((b-a)/2.6);for(let i=0;i<n;i++){
     const c=a+(b-a)*(i+.5)/n,v=at+inward*.055;side==='z'?shine('day',c,1.75,v,1.4,1.1,.012):shine('day',v,1.75,c,.012,1.1,1.4)
     for(const k of [-1,0,1])put(0xe9e7dd,c+k*.7-.03,c+k*.7+.03,1.17,2.33,.05,.05);for(const y of [1.17,2.3])put(0xe9e7dd,c-.73,c+.73,y,y+.06,.07,.05);for(let k=1;k<6;k++)put(dark,c-.7,c+.7,1.2+k*.18,1.215+k*.18,.015,.075)
    }}
   }
   // Tube lights, and fans where people sit.
   const nx=max(1,Math.round(w/3.6)),nz=max(1,Math.round(d/3.6))
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=x0+w*(i+.5)/nx,z=z0+d*(j+.5)/nz;long?(shine('lamp',x,TOP-.05,z,1.3,.05,.13),box(0xdfddd2,x,TOP-.015,z,1.4,.04,.2)):(shine('lamp',x,TOP-.05,z,.13,.05,1.3),box(0xdfddd2,x,TOP-.015,z,.2,.04,1.4))
    if(!lite&&['class','reading','dorm','studio','dining','office'].includes(kind)&&(i+j)%2===0){
     const X=x+(long?0:.95),Z=z+(long?.95:0);add(cyl,0x5b4a3a,X,TOP-.17,Z,.014,.34,.014);add(cyl,0x6a5644,X,TOP-.35,Z,.12,.09,.12);for(let k=0;k<3;k++){const a=k*2*PI/3+i;box(0x77614c,X+.36*Math.cos(a),TOP-.36,Z-.36*Math.sin(a),.56,.012,.13,a)}
    }
   }
   const things=[],set=(x,z,W,D,h,draw,gap)=>{
    if(x-W/2<x0+.06||x+W/2>x1-.06||z-D/2<z0+.06||z+D/2>z1-.06||!clear(x,z,W,D,gap)||things.some(t=>abs(t[0]-x)<(t[2]+W)/2+.05&&abs(t[1]-z)<(t[3]+D)/2+.05))return false
    things.push([x,z,W,D]);draw();if(h)block(x,z,W,D,h);return true
   }
   const chair=(x,z,c=0x2f5f8a)=>{box(c,x,.5,z,.4,.05,.4);for(const a of [-.17,.17])for(const b of [-.17,.17])box(dark,x+a,.28,z+b,.03,.42,.03)}
   const table=(x,z,W,D,c=wood,h=.76)=>{box(c,x,h,z,W,.05,D);for(const a of [-1,1])for(const b of [-1,1])box(dark,x+a*(W/2-.06),h/2+.03,z+b*(D/2-.06),.05,h-.06,.05)}
   const cupboard=(x,z,W,D,c=0x6f7a80,h=1.9)=>{box(c,x,h/2+FLOOR,z,W,h,D);const f=W>D;for(const s of [-1,1])f?box(0x2f3336,x+s*.06,1.05,z,.02,.18,D+.03):box(0x2f3336,x,1.05,z+s*.06,W+.03,.18,.02)}
   const shelf=(x,z,W,D)=>{
    const f=W>D,L=max(W,D),t=min(W,D);box(0x7a5636,x,1.08,z,f?.05:t,2,f?t:.05);for(const s of [-1,1])box(0x7a5636,x+(f?s*L/2:0),1.08,z+(f?0:s*L/2),f?.05:t,2.02,f?t:.05)
    for(let k=0;k<5;k++){const y=.16+k*.44;box(0x7a5636,x,y,z,f?L:t,.04,f?t:L);if(k<4)for(let u=-L/2+.08;u<L/2-.12;){const b=.18+rand()*.42,q=min(b,L/2-.06-u),h=.24+rand()*.1;if(rand()<.88)box(pick([0x8c2f2b,0x2d4f7c,0x3f6b4a,0xc0a062,0x5b3a5e,0xd8cfb8,0x274047]),x+(f?u+q/2:0),y+.02+h/2,z+(f?0:u+q/2),f?q-.02:t*.8,h,f?t*.8:q-.02);u+=q}}
   }
   const solidWall=side=>walls.filter(q=>!side||q.side===side).filter(q=>!q.open).sort((a,b)=>max(...b.runs.map(r=>r[1]-r[0]))-max(...a.runs.map(r=>r[1]-r[0])))[0]
   const board=(q,c,W=2.6,H=1.15)=>{if(!q)return;const r=[...q.runs].sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0],u=(r[0]+r[1])/2;W=min(W,r[1]-r[0]-.5);if(W<.8)return;q.put(0x8a6a48,u-W/2-.05,u+W/2+.05,1.28,1.38+H,.03,.05);q.put(c,u-W/2,u+W/2,1.33,1.33+H,.04,.055);return u}
   if(kind==='class'||kind==='studio'){
    const end=long?walls[2]:walls[0];board(end.open?solidWall():end,kind==='class'?0x20382e:0xf4f4ee,3)
    const along=long?w:d,wide=long?d:w,cols=max(1,floor((wide-1)/2.35));set(...(long?[x0+1.5,cz+wide*.22]:[cx+wide*.22,z0+1.5]),long?.6:1.2,long?1.2:.6,.8,()=>table(...(long?[x0+1.5,cz+wide*.22,.6,1.2]:[cx+wide*.22,z0+1.5,1.2,.6])))
    for(let i=0;i<floor((along-4)/1.75);i++)for(let j=0;j<cols;j++){
     const u=3.4+i*1.75,v=(wide-cols*2.35)/2+(j+.5)*2.35,x=long?x0+u:x0+v,z=long?z0+v:z0+u,L=1.35
     if(kind==='class')set(x,z,long?.85:L,long?L:.85,.8,()=>{long?(box(wood,x-.18,.74,z,.38,.05,L),box(wood,x+.28,.46,z,.28,.05,L)):(box(wood,x,.74,z-.18,L,.05,.38),box(wood,x,.46,z+.28,L,.05,.28));for(const s of [-1,1])long?(box(dark,x-.18,.4,z+s*(L/2-.08),.34,.68,.04),box(dark,x+.28,.26,z+s*(L/2-.08),.24,.4,.04)):(box(dark,x+s*(L/2-.08),.4,z-.18,.04,.68,.34),box(dark,x+s*(L/2-.08),.26,z+.28,.04,.4,.24))})
     else if(i%2===0)set(x,z,1.3,.9,.95,()=>{table(x,z,1.3,.9,0xd8c7a4,.9);box(0xfafaf4,x-.1,.93,z,.7,.01,.5);for(let k=0;k<4;k++){const h=.08+rand()*.24;box(pick([0xe8e3d6,0xc9b48c,0xd9d9d4]),x+.2+rand()*.3,.93+h/2,z-.3+rand()*.5,.12,h,.12)}})
    }
   }else if(kind==='lab'){
    const rows=max(1,floor((d-1.2)/2.1)),cols=floor((w-1.4)/1.9),gz=d<4.2?null:d/rows
    for(let j=0;j<(gz?rows:1);j++)for(let i=0;i<cols;i++){
     const x=x0+(w-cols*1.9)/2+(i+.5)*1.9,z=gz?z0+gz*(j+.5):z0+.5
     if(cols>3&&i%4===3)continue
     set(x,z,1.6,.7,1.15,()=>{table(x,z,1.6,.7,0xd9d6cc);for(const s of [-.4,.4]){box(0x17191c,x+s,1.03,z-.05,.5,.32,.03);shine('screen',x+s,1.035,z-.032,.45,.26,.004);box(0x17191c,x+s,.83,z-.08,.05,.12,.05);box(0x2a2d31,x+s,.795,z+.17,.4,.02,.14)}
      if(gz)for(const s of [-.4,.4])chair(x+s,z+.62)})
    }
    set(x1-.4,z1-1.2,.5,1.2,1.9,()=>cupboard(x1-.4,z1-1.2,.5,1.2));board(solidWall(),0xf4f4ee,2.2,.9)
   }else if(kind==='workshop'){
    // Lathes with their chucks, work benches, a tool board.
    for(let x=x0+1.8;x<x1-1;x+=3.1)for(let z=z0+1.5;z<z1-.8;z+=2.4)set(x,z,1.9,.7,1.25,()=>{
     const c=pick([0x3f6f5c,0x4b6580,0x5e7064]);box(c,x-.65,.62,z,.5,1.1,.66);box(c,x+.7,.42,z,.4,.72,.6);box(0x565d60,x+.1,.86,z,1.5,.14,.4);box(c,x-.65,1.28,z,.52,.3,.56);add(cyl,0xb3b9bb,x-.33,1.27,z,.14,.14,.14,0,0,PI/2);add(cyl,0xc9cdcf,x+.1,1.27,z,.035,.75,.035,0,0,PI/2);box(0x474d50,x+.68,1.14,z,.26,.42,.26);add(cyl,0xd8a63a,x+.3,1,z+.33,.09,.03,.09,PI/2)
    })
    for(const x of [x0+.5,x1-.5])set(x,cz,.7,1.8,.95,()=>{table(x,cz,.7,1.8,0x7b5a3a,.88);box(0x3b6ea5,x,1,cz-.4,.3,.18,.3);add(cyl,steel,x,1,cz+.4,.09,.22,.09)});const u=board(solidWall(),0x5e6a55,2.4,.9)
   }else if(kind==='stacks'||kind==='reading'){
    if(kind==='stacks')for(let z=z0+1.4;z<z1-1;z+=1.9)for(const x of [x0+1.65,x1-1.85])set(x,z,2.3,.42,2.1,()=>shelf(x,z,2.3,.42))
    else{
     for(let x=x0+2.4;x<x1-1.5;x+=3.4)for(let z=z0+2.4;z<z1-1.2;z+=2.9)set(x,z,2.2,1,.8,()=>{table(x,z,2.2,1,0x94683f);for(const a of [-.6,.1,.7]){chair(x+a,z+.72,0x5d3b2a);chair(x+a,z-.72,0x5d3b2a)}for(let k=0;k<3;k++)box(pick([0x8c2f2b,0x2d4f7c,0x3f6b4a,0xf4f1e6]),x-.8+k*.75,.81,z-.2+rand()*.4,.24,.05,.32,rand())})
     for(let x=x0+1.6;x<x1-1.4;x+=2.7)set(x,z0+.32,2.4,.4,2.1,()=>shelf(x,z0+.32,2.4,.4))
    }
   }else if(kind==='dorm'){
    for(const s of [0,1])for(let z=z0+1.2;z<z1-1;z+=2.4){const x=s?x1-.6:x0+.6;set(x,z,.95,2,.6,()=>{box(dark,x,.36,z,.95,.08,2);for(const k of [-1,1]){box(dark,x,.45,z+k*.97,.95,.75,.05)}box(pick([0x9c4a4a,0x476b8f,0x6d8a55,0xb48b4a]),x,.48,z,.9,.16,1.9);box(0xf2efe6,x,.6,z-.7,.6,.1,.34)})}
    set(cx,z0+.45,1.1,.6,.8,()=>{table(cx,z0+.45,1.1,.6);box(0x2d4f7c,cx+.2,.82,z0+.4,.3,.08,.22)});set(cx+1.1,z0+.4,.8,.5,1.9,()=>cupboard(cx+1.1,z0+.4,.8,.5,0x7a5a3e))
   }else if(kind==='dining'){
    for(let x=x0+1.8;x<x1-1.2;x+=2.9)for(let z=z0+1.5;z<z1-1;z+=2.4)set(x,z,2,1.5,.8,()=>{table(x,z,2,.75,0xb9b4a6);for(const s of [-1,1])box(wood,x,.46,z+s*.6,1.9,.05,.26);for(let k=0;k<4;k++)add(cyl,0xd9dcdd,x-.7+k*.45,.8,z+(k%2?.18:-.18),.11,.02,.11)})
   }else if(kind==='office'){
    for(let x=x0+1.9;x<x1-1.2;x+=3.4)for(let z=z0+1.7;z<z1-1;z+=3)set(x,z,1.7,1.7,1,()=>{table(x,z-.25,1.7,.8,0x6b4427);box(0x6b4427,x,.42,z-.6,1.6,.66,.04);box(0x17191c,x+.4,1.03,z-.2,.5,.32,.04);shine('screen',x+.4,1.035,z-.178,.45,.26,.004);box(0xf6f4ea,x-.35,.8,z-.2,.24,.05,.32);chair(x,z+.55,0x26282c);box(0x26282c,x,.8,z+.74,.42,.6,.05)})
    for(let z=z0+.8;z<z1-.6;z+=1.3)set(x0+.35,z,.5,1.1,1.9,()=>cupboard(x0+.35,z,.5,1.1));board(solidWall(),0x7c5b3a,1.8,.9)
   }else if(kind==='hall'){
    set(x0+1.3,cz,.7,2.2,1.1,()=>{box(0x7d5735,x0+1.3,.58,cz,.6,1.02,2.2);box(0xe4dcc8,x0+1.3,1.11,cz,.74,.05,2.3);box(0x17191c,x0+1.3,1.32,cz+.5,.05,.32,.5)})
    for(const z of [z0+1.4,z1-1.4])set(x1-.45,z,.5,1.7,.5,()=>{box(0x4a6b86,x1-.45,.46,z,.5,.06,1.7);box(0x4a6b86,x1-.24,.75,z,.05,.5,1.7);for(const s of [-1,1])box(steel,x1-.45,.24,z+s*.7,.42,.4,.05)})
    for(const [x,z] of [[x0+.45,z0+.45],[x1-.45,z0+.45]])set(x,z,.5,.5,1,()=>{add(cyl,0x9a4f32,x,.3,z,.2,.46,.2);for(let k=0;k<9;k++){const a=k*.7;add(finish.generic,pick([0x3f7a3a,0x2f6631,0x5a9147]),x+.17*Math.cos(a),.85+.05*(k%3),z+.17*Math.sin(a),.07,.62,.015,.3*Math.sin(a),a,-.3*Math.cos(a))}})
    board(solidWall('x')||solidWall(),0x7c5b3a,2,1)
   }else{
    // Corridor: notice boards, a fire extinguisher by each door.
    for(const q of walls)for(const [a,b] of q.runs)if(b-a>2.6&&max(w,d)>12&&(q.side==='z')===long){const u=(a+b)/2;q.put(0x7c5b3a,u-.75,u+.75,1.3,2.2,.03,.05);q.put(0x9b7f58,u-.7,u+.7,1.35,2.15,.035,.055);for(let k=0;k<5;k++){const e=u-.55+k*.24;q.put(pick([0xf7f5ec,0xf2e3a4,0xcfe3ef,0xf1cfc6]),e-.09,e+.09,1.5+.1*(k%2),1.78+.1*(k%2),.01,.09)}q.put(0xc22a1e,a+.25,a+.4,.75,1.2,.13,.05)}
   }
  }
 }
 const unit=new T.BoxGeometry(),meshes=[]
 for(const [kind,list] of glow)for(const o of interiors){
  const mine=list.filter(e=>{const x=e.elements[12],z=e.elements[14];return o.rooms.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d)});if(!mine.length)continue
  const mesh=new T.InstancedMesh(unit,mats[kind],mine.length);mine.forEach((e,i)=>mesh.setMatrixAt(i,e));mesh.computeBoundingSphere();mesh.name='Interior '+kind;scene.add(mesh);meshes.push(mesh)
 }
 const day=new T.Color(0xc4dcea),dusk=new T.Color(0x18222f)
 return {list:interiors,cull(camera,night){mats.day.color.copy(day).lerp(dusk,night);for(const e of meshes)e.visible=e.boundingSphere.center.distanceTo(camera)<70}}
}
