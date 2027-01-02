import * as T from 'three'
import {onPhoto} from './greens.js'
const {PI,cos,sin}=Math

// Branch silhouettes with pointed blades, veins and pale new growth. The
// same atlas is shared by every tuft. Only the tips respond to small gusts.
export function foliage({texture,special,clock,add,lite}){
 let seed=8831
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 function leaf(c,x,y,a,len,thick,v){
  c.save();c.translate(x,y);c.rotate(a)
  const w=thick*len
  const g=c.createLinearGradient(0,-w,0,w)
  const green=Math.round(v)
  g.addColorStop(0,'rgb('+green+',255,'+green+')')
  g.addColorStop(.48,'rgb('+(green-10)+','+green+','+(green-36)+')')
  g.addColorStop(.51,'rgb('+(green-61)+','+(green-28)+','+(green-70)+')')
  g.addColorStop(1,'rgb('+(green-23)+','+(green-13)+','+(green-64)+')')
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.38*len,-w,len*.8,-w,len,0)
  c.bezierCurveTo(len*.65,w,len*.38,w,0,0);c.fillStyle=g;c.fill()
  c.strokeStyle='#fffdcfab';c.lineWidth=1.1;c.beginPath();c.moveTo(0,0);c.lineTo(.92*len,0);c.stroke()
  if(len>27)for(let i=1;i<5;i++){
   c.strokeStyle='#f8ffbb70';c.lineWidth=.78;c.beginPath()
   c.moveTo(i*len*.155,0);c.lineTo((i+1)*len*.155,w*.55);c.stroke()
  }
  c.restore()
 }
 const sprayTex=texture(1024,1024,c=>{
  c.scale(2,2)
  const twig=(x,y,l,a,depth)=>{
   const endX=x+l*cos(a),endY=y+l*sin(a)
   c.lineWidth=.7+depth*1.25;c.strokeStyle=depth>1?'#7d5839':'#a5a159'
   c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);c.stroke()
   if(depth>0){
    for(let i=-1;i<2;i++){
     const t=i===0?1:.44+r()*.41
     twig(x+(endX-x)*t,y+(endY-y)*t,l*(.57+r()*.17),a+i*(.52+r()*.5)+r()*.32-.16,depth-1)
    }
   }else for(let i=1;i<=7;i++){
    const t=i/7
    leaf(c,x+l*t*cos(a),y+l*t*sin(a),a+(i%2?1:-1)*(.31+r()*.84),19+r()*24,.16+r()*.12,164+r()*91)
   }
  }
  for(let i=0;i<7;i++)twig(256,267,74+r()*16,i*PI*2/7,2)
 })
 const strap=texture(256,1024,c=>{
  c.fillStyle='#98a666';c.fillRect(125,5,6,1019)
  for(let i=1;i<54;i++)for(const s of [-1,1]){
   const t=i/54,l=57+109*sin(PI*t)
   leaf(c,128,1017-t*980,-PI/2+s*(.39+.41*sin(PI*t)),l,.104,163+r()*82)
  }
 })
 const blade=texture(512,256,c=>{
  c.scale(2,2)
  for(let i=0;i<192;i++){
   let x=r()*256,h=8+105*r()**2,y=128-h
   const grad=c.createLinearGradient(0,128,0,y)
   grad.addColorStop(0,'#35491f');grad.addColorStop(.55,['#649130','#879c53','#466729','#659442','#aaba68'][i%5])
   grad.addColorStop(1,'#d2cd88');c.fillStyle=grad
   c.beginPath();c.moveTo(x-1.4,128);c.quadraticCurveTo(x,128-h*.6,x+sin(x)*h*.35,y);c.quadraticCurveTo(x+3.1,128-h*.53,x+1.6,128);c.fill()
  }
 })
 function foliageMaterial(g,map,strength,range){
  const m=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.35,emissive:0x090e03})
  map.anisotropy=lite?1:2
  if(map===blade)m.alphaTest=.21
  m.userData.range=range
  m.customProgramCacheKey=()=>'sway'+strength
  m.onBeforeCompile=s=>{
   s.uniforms.time=clock
   s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec3 centre=instanceMatrix[3].xyz;
    float phase=dot(centre.xz,vec2(.46,.31));
    float gust=sin(time*1.6+phase)+.37*sin(time*3.4+phase*1.51);
    float flex=${strength.toFixed(4)}*uv.y*gust;
    transformed.x+=flex;
    transformed.z+=flex*.57;
    transformed.y+=.19*flex*sin(phase+time*4.6);
    #include <project_vertex>
   `)
   // Light filtering through the thin side of a leaf.
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 sunlight=normalize(mat3(viewMatrix)*vec3(59.,91.,64.));
    float thin=max(0.,-dot(normal,sunlight));
    float rim=1.-abs(dot(normal,normalize(vViewPosition)));
    outgoingLight+=diffuseColor.rgb*(.31*thin+.16*rim*rim)*vec3(1.38,1.04,.63);
    #include <opaque_fragment>
   `)
  }
  special.set(g,m);return m
 }
 const tuft=new T.PlaneGeometry(1,1,2,2),pos=tuft.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,.19-.81*(pos.getX(i)**2+pos.getY(i)**2))
 tuft.computeVertexNormals()
 const spray=foliageMaterial(tuft,sprayTex,.029,lite?59:103)
 // Photographed mango leaves take the place of the drawn ones.
 onPhoto(got=>{spray.map=got.spray;if(got.sprayN){spray.normalMap=got.sprayN;spray.normalScale.set(.8,.8)}spray.needsUpdate=true})
 const frond=new T.PlaneGeometry(1,1,2,9),p=frond.attributes.position
 for(let j=0;j<p.count;j++){
  const t=p.getY(j)+.5
  p.setXYZ(j,t,1.03*t-1.64*t*t-Math.abs(p.getX(j))*.12,p.getX(j))
 }
 frond.computeVertexNormals()
 foliageMaterial(frond,strap,.016,170)
 // Bow the base in plan to avoid card-like straight edges along the road.
 const herbs=new T.PlaneGeometry(1,1,6,2)
 const root=herbs.attributes.position
 for(let i=0;i<root.count;i++){
  const x=root.getX(i)
  root.setZ(i,.14*sin(7*x)+.07*cos(16*x))
  root.setY(i,root.getY(i)+.083*sin(15*x+1.6))
 }
 herbs.computeVertexNormals()
 foliageMaterial(herbs,blade,.084,46)
 function grass(x,z,n,dx,dz){
  for(let i=0;i<n;i++){
   const xx=x+i*dx,zz=z+i*dz,h=.176+r()*.28
   for(let j=0;j<2;j++)add(herbs,0xf0f3db,xx,h*.47,zz,.94+r()*.33,h,1,0,j*1.37+r()*.67)
  }
 }
 return {tuft,frond,grass}
}
