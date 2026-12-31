// Main gate after the user's photograph. The text pillar, 2.92 m wide, sets the
// scale: 44 photo pixels to the metre, measured from the pillar's axis. The IN
// side stands a little further out than in the photo to span the west road.
import * as T from 'three'
import {gatePlan} from './layout.js'
const {PI,cos,sin,atan2,hypot,sqrt}=Math
const grey=0xb3b8c2,pale=0xc3c8d1,ink='#3a3a3e',steel=0xc4c8ca,frame=0xf0efea,glass=0x284757,brick=0xae4931,plinth=0xc98a78
const at=([x,y])=>[(x-875)/44,(688-y)/44]
const outer=[[735,352],[939,355],[1060,362],[1200,380],[1310,405],[1400,435],[1500,476],[1580,520],[1640,567],[1675,610],[1682,645],[1655,688]].map(at)
const inner=[[735,383],[939,397],[1060,403],[1200,421],[1310,446],[1400,478],[1470,510],[1530,550],[1572,592],[1595,630],[1598,660],[1580,688]].map(at)
const island={z:1.45,flat:.57}
export function mainGate(kit){
 const {scene,finish,box,block,add,round,cyl,rod,panel}=kit
 const wall=(c,x,y,z,w,h,d,...turn)=>add(finish.render,c,x,y,z,w,h,d,...turn)
 // A closed outline in elevation, cast as one piece of concrete.
 function slab(top,under,depth,z){
  const curve=p=>new T.CatmullRomCurve3(p.map(([x,y])=>new T.Vector3(x,y,0)),false,'centripetal').getPoints(72)
  const shape=new T.Shape([...curve(top),...curve(under).reverse()].map(({x,y})=>new T.Vector2(x,y)))
  const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:1}),new T.MeshLambertMaterial({color:pale,map:finish.stoneMap}))
  const uv=mesh.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3)
  mesh.position.z=z-depth/2;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 slab(outer,inner,1.97,1.8)
 for(let i=1;i<outer.length;i++)for(let k=0;k<4;k++){
  const t=(k+.5)/4,mix=(p,j)=>p[i-1][j]+(p[i][j]-p[i-1][j])*t
  const a=mix(inner,0),b=mix(outer,0),low=Math.min(mix(inner,1),mix(outer,1)),high=Math.max(mix(inner,1),mix(outer,1))
  block((a+b)/2,1.8,Math.max(.5,b-a),1.97,high-low,low)
 }

 // Text pillar with its cap block over the arch.
 wall(pale,0,3.6,1.8,2.92,7.2,2.06);block(0,1.8,2.92,2.06,8.1)
 wall(pale,0,7.62,1.8,3,.93,2.24)
 box(0x9b9896,0,7.14,1.8,2.96,.035,2.1)
 // Cast metal lettering, heavier than the painted signs elsewhere.
 const raised=(x,y,z,w,h,text)=>panel(x,y,z,w,h,(c,W,H)=>{
  c.textAlign='center';c.textBaseline='middle';c.font=H*.78+'px UI,Bangla'
  c.fillStyle=c.strokeStyle=ink;c.lineWidth=H*.035;c.lineJoin='round'
  c.strokeText(text,W/2,H*.51,W*.96);c.fillText(text,W/2,H*.51,W*.96)
 })
 const face=2.845
 raised(0,6.43,face,2.62,.29,'ঐশী জ্যোতিই আমাদের পথপ্রদর্শক')
 panel(0,5.72,face,.84,.95,(c,w,h)=>{
  const m=w/2,r=w*.4
  for(const [k,color] of [[1,'#b4573a'],[.9,'#f6ead8'],[.8,'#b4573a'],[.72,'#e9e4da'],[.5,'#5a7f9b']]){
   c.fillStyle=color;c.beginPath();c.arc(m,r+w*.05,r*k,0,7);c.fill()
  }
  c.fillStyle='#d9803c'
  for(let i=0;i<12;i++){
   const a=i*PI/6;c.beginPath();c.arc(m+r*.6*cos(a),r+w*.05+r*.6*sin(a),r*.09,0,7);c.fill()
  }
  c.fillStyle='#f8f1df';c.beginPath();c.moveTo(m,r*.72);c.quadraticCurveTo(m+r*.34,r*1.1,m,r*1.6);c.quadraticCurveTo(m-r*.34,r*1.1,m,r*.72);c.fill()
  // Open book under the seal.
  c.fillStyle='#f3eee4';c.strokeStyle='#5b5552';c.lineWidth=w*.012
  c.beginPath();c.moveTo(m,h*.87);c.quadraticCurveTo(m-w*.2,h*.78,m-w*.42,h*.84);c.lineTo(m-w*.42,h*.95)
  c.quadraticCurveTo(m-w*.2,h*.89,m,h*.98);c.quadraticCurveTo(m+w*.2,h*.89,m+w*.42,h*.95);c.lineTo(m+w*.42,h*.84)
  c.quadraticCurveTo(m+w*.2,h*.78,m,h*.87);c.fill();c.stroke()
  c.fillStyle='#4b4a4c';c.font=h*.075+'px UI';c.textAlign='center';c.fillText('R U E T',m,h*.925)
 })
 ;['রাজশাহী','প্রকৌশল ও প্রযুক্তি','বিশ্ববিদ্যালয়'].forEach((a,i)=>raised(0,4.9-i*.56,face,[1.5,2.62,2.1][i],.56,a))

 // Guard house: flat canopy, parapet on the left, a sweeping fin on the right.
 wall(grey,.25,1.75,-.62,8.1,3.5,3.06);block(.25,-.62,8.1,3.06,4.2)
 wall(pale,-.1,3.36,-.42,9.2,.2,4.1)
 wall(grey,-1.35,3.85,-.42,5.3,.8,3.3)
 wall(grey,2.45,3.72,-.9,3.6,.55,2.3)
 const fin=.98
 slab([[1.3,4.2],[2.7,4.13],[3.8,3.68],[4.55,2.95],[4.82,2.3],[4.62,1.7],[4.05,1.25]],[[1.3,3.5],[2.6,3.5],[3.45,3.25],[4.05,2.75],[4.3,2.3],[4.2,1.85],[3.9,1.3]],.5,fin+.3)
 for(const s of [-1,1]){
  const x=s===-1?-2.75:3.05,w=1.72,z=.94
  box(glass,x,2.25,z,w,1.7,.07)
  for(const u of [-w/2,-w/6,w/6,w/2])box(frame,x+u,2.25,z+.05,.06,1.76,.07)
  for(const y of [1.4,2.55,3.1])box(frame,x,y,z+.05,w+.06,.06,.07)
  wall(pale,x,1.3,z+.08,w+.24,.1,.26)
  box(glass,.25+s*4.06,2.25,-.6,.05,1.6,1.9)
  for(const u of [-.95,0,.95])box(frame,.25+s*4.09,2.25,-.6+u,.05,1.66,.06)
 }

 // Planted island: a pink base step, the brick ring and a four-rail fence.
 for(const [r,y,h,c] of [[7.45,.08,.16,0xc99a88],[7.05,.2,.12,plinth],[6.42,.46,.72,brick],[6.5,.85,.07,0xd9a48d],[6.3,.88,.06,0x5a4632]])add(round,c,0,y,island.z,r,h,r*island.flat)
 const ring=(a,y,r=6.36)=>[r*cos(a),y,island.z+r*island.flat*sin(a)]
 for(let i=0;i<72;i++){
  const a=i*PI/36
  if(i%3===0)rod(steel,ring(a,.86),ring(a,1.62),.026)
  for(let j=0;j<4;j++)rod(steel,ring(a,1.03+j*.19),ring(a+PI/36,1.03+j*.19),j===3?.027:.016)
 }
 block(0,island.z,11.4,6,1.75);block(0,island.z,12.7,3,1.75)

 // IN side. The pillar carries the outer end of the truss on short struts.
 const {pillar,inEnd,outStart,outEnd}=gatePlan,[west,east]=pillar,mid=(west+east)/2,wide=east-west
 wall(pale,mid,2.9,1.75,wide,5.8,2.3);block(mid,1.75,wide,2.3,5.8)
 box(plinth,mid,.06,1.75,wide+.24,.12,2.54)
 ;[['RAJSHAHI',.62],['UNIVERSITY OF ENGINEERING',1.62],['&',.16],['TECHNOLOGY',.8]].forEach(([t,w],i)=>raised(mid,4.12-i*.24,2.915,w,.2,t))
 const screen=(a,b,h,z,c=grey)=>{
  wall(c,(a+b)/2,h/2,z,b-a,h,.46);block((a+b)/2,z,b-a,.46,h)
  box(plinth,(a+b)/2,.055,z,b-a+.12,.11,.7)
 }
 screen(east,east+.8,2.56,1.62);screen(east+.8,inEnd,2.46,1.92,pale)
 raised(inEnd-.62,2.1,2.165,.62,.36,'IN')
 screen(outStart,outStart+2.35,2.5,1.62,pale);screen(outStart+2.35,outEnd,2.62,1.92)
 raised(outStart+.72,2.13,1.865,.98,.36,'OUT')

 // Space truss between the pillar and the text column, with a raked tip.
 const lo=6.02,hi=6.84,tip=west-.55,end=-1.4,count=26,step=(end-tip)/count,sides=[1,2.6]
 for(const z of sides){
  rod(steel,[tip,hi,z],[end,hi,z],.05);rod(steel,[tip+.6,lo,z],[end,lo,z],.05)
  rod(steel,[tip,hi,z],[tip+.6,lo,z],.045)
  for(let i=1;i<count;i++){
   const x=tip+i*step
   rod(steel,[x,i%2?lo:hi,z],[x+step,i%2?hi:lo,z],.028)
   if(i>1)rod(steel,[x,i%2?hi:lo,z],[x+step,i%2?lo:hi,z],.02)
  }
 }
 for(let i=0;i<=count;i++){
  const x=tip+i*step,a=i%2?1:2.6,b=3.6-a
  rod(steel,[x,hi,1],[x,hi,2.6],.026)
  if(i<count)rod(steel,[x,hi,a],[x+step,hi,b],.02)
  if(i>1){rod(steel,[x,lo,1],[x,lo,2.6],.024);if(i<count)rod(steel,[x,lo,a],[x+step,hi,b],.018)}
 }
 for(const x of [west+.3,mid,east-.3])for(const z of sides){
  rod(steel,[x,5.78,z],[x,lo+.02,z],.045)
  box(0x8f9496,x,5.82,z,.24,.04,.24)
 }

 // Steel sliding gates. The leaves stand open, so both lanes stay clear.
 const line=-1.35
 function leaf(a,b){
  const w=b-a,x=(a+b)/2
  for(let i=0;i<=3;i++)box(steel,a+w*i/3,.92,line,.07,1.62,.07)
  for(let j=0;j<11;j++)box(steel,x,.2+j*.15,line,w,j%10?.045:.08,.05)
  for(const u of [a+.3,b-.3])add(cyl,0x3b4044,u,.1,line,.09,.06,.09,PI/2)
  block(x,line,w,.16,1.75)
 }
 leaf(-6.55,-3.85);leaf(inEnd-2.6,inEnd+.55)
 leaf(4.35,6.7);leaf(outStart-.4,outStart+2.5)
 box(0x6f7372,(inEnd-2.6-3.85)/2,.026,line,inEnd*-1-1.25,.02,.09)
 box(0x6f7372,(4.35+outStart+2.5)/2,.026,line,outStart-1.85,.02,.09)
 for(const x of [inEnd+.02,outStart-.02])box(0x8f9496,x,.95,line+.14,.1,1.9,.1)

 // Frontage: brick panels, white posts and louvres under a flat coping.
 for(const s of [-1,1]){
  const start=s<0?-west:outEnd
  const bay=(a,b)=>{
   const x=s*(a+b)/2,w=b-a
   box(brick,x,1,.3,w,2,.42);box(0xd7d9d4,x,2.54,.3,w+.05,.16,.55)
   box(0xf2f1e8,s*b,1.33,.31,.34,2.66,.6)
   for(let y=1.98;y<2.5;y+=.14)box(0x526475,x,y,.32,w,.04,.09)
  }
  bay(start,18.2)
  for(let j=1;j<17;j++)bay(13.8+j*4.4,18.2+j*4.4)
  block(s*(start+88)/2,.3,88-start,.57,2.6)
  // White pickets on a low brick planter, broken where the old trees stand.
  for(const [a,b] of s<0?[[17,18.1],[20,31]]:[[18.7,21],[23.1,31]]){
   const x=s*(a+b)/2,w=b-a,z=2.45
   box(brick,x,.2,z,w,.4,.26);box(0xd9a48d,x,.42,z,w+.05,.05,.32)
   for(const y of [.56,.76])box(frame,x,y,z,w,.04,.03)
   for(let q=a+.08;q<b;q+=.2)box(frame,s*q,.67,z+.025,.09,.46,.025)
   block(x,z,w,.3,.9)
  }
 }
 forecourt(kit)
}
// One sweep of asphalt from the highway to both openings, with curved kerbs.
function forecourt({scene,road,box,rod,finish,add}){
 const {inEnd,outStart,drive}=gatePlan
 const bend=(...p)=>new T.QuadraticBezierCurve(...p.map(([x,z])=>new T.Vector2(x,z))).getPoints(14)
 const left=bend([inEnd-4.1,5.52],[inEnd-.5,5.2],[inEnd,1.6]),right=bend([outStart+4.1,5.52],[outStart+.5,5.2],[outStart,1.4])
 const outline=[...left,new T.Vector2(inEnd,-.8),new T.Vector2(outStart,-.8),...right.slice().reverse(),new T.Vector2(outStart+4.1,6.2),new T.Vector2(inEnd-4.1,6.2)]
 const g=new T.ShapeGeometry(new T.Shape(outline.map(({x,y})=>new T.Vector2(x,-y))))
 g.rotateX(-PI/2)
 const p=g.attributes.position,uv=[],lane=[]
 for(let i=0;i<p.count;i++){p.setY(i,.016);uv.push(p.getX(i)/11,p.getZ(i)/11);lane.push(0,13,0,13)}
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('laneData',new T.Float32BufferAttribute(lane,4))
 const m=new T.Mesh(g,road);m.receiveShadow=true;scene.add(m)
 // Kerb stones, alternately white and dark like those on the main avenue.
 const kerb=(points,paved)=>{
  let i=0
  points.forEach(([x,z],k)=>{
   if(!k)return
   const [a,b]=points[k-1],l=hypot(x-a,z-b),n=Math.max(1,Math.round(l/.9)),turn=atan2(x-a,z-b)
   for(let j=0;j<n;j++,i++){
    const t=(j+.5)/n,u=a+(x-a)*t,v=b+(z-b)*t
    box(i%2?0xf2f1e8:0x465357,u,.1,v,.22,.2,l/n+.02,0,turn)
    if(paved)add(finish.pavers,0xffffff,u-paved*.72*cos(turn),.04,v+paved*.72*sin(turn),1.24,.13,l/n+.12,0,turn)
   }
  })
 }
 kerb(left.map(({x,y})=>[x,y]));kerb(right.map(({x,y})=>[x,y]))
 // Pavement edging follows the west road round to its straight run.
 const edge=s=>drive.map(([x,z,w],i)=>{
  const [a,b]=drive[Math.max(0,i-1)],[c,d]=drive[Math.min(drive.length-1,i+1)],l=hypot(c-a,d-b)
  return [x+s*(d-b)/l*w/2,z-s*(c-a)/l*w/2]
 })
 const outside=edge(1)
 kerb(outside.filter(([,z])=>z<-1.6),1)
}
