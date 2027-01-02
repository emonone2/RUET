import * as T from 'three'
import {photo,photoCode,onPhoto} from './greens.js'
// Roofs of straw. A roof is made of six wedges; each has four layers that
// overlap, a thick cut edge below, loose ends that hang over it, and the dark
// underside one sees from a bench. One unit wide from the middle, one high.
const {PI,sin,cos,max}=Math
export function thatch({special,lite}){
 const made=(wide,layers,hang,ends)=>{
  let seed=1789+ends;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const pos=[],uv=[],tone=[],index=[],turns=lite?6:12,A=PI/3
  const sheet=(rows,inside)=>{const base=pos.length/3
   rows.forEach(([r,y,v,t,rough],j)=>{for(let k=0;k<=turns;k++){const a=k/turns*A,w=rough?sin(k/turns*PI)*(rand()-.5)*rough:0,q=max(0,r+w);pos.push(q*sin(a),y+w*.4,q*cos(a));uv.push(k/turns*wide*1.4,v);const u=t*(.93+.14*rand());tone.push(u,u,u)}})
   for(let j=1;j<rows.length;j++)for(let k=0;k<turns;k++){const p=base+(j-1)*(turns+1)+k,q=p+turns+1;inside?index.push(p,q,p+1,p+1,q,q+1):index.push(p,p+1,q,p+1,q+1,q)}}
  for(let i=0;i<layers;i++){
   const r0=1-i/layers,r1=max(.004,1-(i+1.14)/layers),y0=i/layers,y1=(i+1.14)/layers,lip=i?.035:.06,f=1.9/layers
   sheet([[r0-.05,y0-lip,0,.34,.0],[r0,y0-lip*.7,.05,.55,.03],[r0+.006,y0+.012,.1,.95,.028],[r0*.72+r1*.28,y0+(y1-y0)*.31,.1+f*.3,1.06,.012],[r0*.35+r1*.65,y0+(y1-y0)*.67,.1+f*.66,1,.01],[r1,y1,.1+f,.8,0]])
  }
  sheet([[1-.05,-.06,0,.34,0],[.55,.4,.9,.26,0],[.02,.97,1.8,.2,0]],true)
  // Loose ends along every edge.
  for(let i=0;i<layers;i++){const r0=1-i/layers,n=Math.round(ends*r0*(lite?.45:1)*(i?.5:1));for(let k=0;k<n;k++){
   const a=rand()*A,l=hang*(i?.55:1)*(.35+rand()*.9),w=(.0035+rand()*.005)/r0,y=i/layers-(i?.01:.03),b=a+(rand()-.5)*.05,t=.5+rand()*.75,base=pos.length/3,o=.012+rand()*.02
   for(const [q,h,d] of [[a-w,y+.01,0],[a+w,y+.01,0],[b,y-l,o]]){pos.push((r0+d)*sin(q),h,(r0+d)*cos(q));uv.push(q*3,h*1.7);tone.push(t,t,t*.97)}
   index.push(base,base+2,base+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(tone,3));g.setIndex(index);g.computeVertexNormals();return g
 }
 const mat=new T.MeshLambertMaterial({name:'Thatch',vertexColors:true,side:T.DoubleSide,map:photo.straw.value})
 onPhoto(got=>{if(got.strawN&&!lite){mat.normalMap=got.strawN;mat.normalScale.set(1.1,1.1)}mat.map=got.straw;mat.needsUpdate=true})
 mat.onBeforeCompile=s=>{s.uniforms.real=photo.real;s.fragmentShader=photoCode+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=real>.5?texture2D(map,vMapUv).rgb*4.:vec3(1.);')}
 const roof=made(3,4,.13,210),cap=made(1,1,.2,70);special.set(roof,mat);special.set(cap,mat)
 return {roof,cap}
}
