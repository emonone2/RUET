import * as T from 'three'
import {glassLight} from './glazing.js'
// The light inside the building one is in. Two small pictures seen from above
// hold, for every spot of its rooms, how much light falls there from the
// tubes and the windows, and what shade the furniture casts. When a tube goes
// out its room is worked out again, so the room really becomes darker.
const {max,min,abs,exp,hypot,sqrt}=Math,V4=T.Vector4
export const SIZE=512,CELL=.125,HIGH=2.97
const picture=()=>{const t=new T.DataTexture(new Uint8Array(SIZE*SIZE*4),SIZE,SIZE);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
const lampMap=picture(),shadeMap=picture(),N=8
export const lightUniforms={lampMap:{value:lampMap},shadeMap:{value:shadeMap},roomArea:{value:new T.Vector3(1e5,1e5,1/(SIZE*CELL))},tubes:{value:Array.from({length:N},()=>new V4(0,-99,0,0))},tubeWay:{value:Array.from({length:N},()=>new T.Vector2(1,0))},dayTone:{value:new T.Color(1,1,1)},flashAt:{value:new V4(0,0,0,0)}}
export const lightCode=`
 uniform sampler2D lampMap,shadeMap;uniform vec3 roomArea,dayTone;uniform vec4 tubes[${N}],flashAt;uniform vec2 tubeWay[${N}];
 vec2 roomSpot(vec3 p){return (p.xz-roomArea.xy)*roomArea.z;}
 vec3 roomLight(vec3 p,vec3 N){
  vec2 s=roomSpot(p+N*.14);vec3 flash=vec3(1.,.72,.4)*flashAt.w/(.35+dot(p-flashAt.xyz,p-flashAt.xyz))*(.35+.65*max(0.,dot(N,normalize(flashAt.xyz-p))));
  if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return vec3(.2)+dayTone*.35;
  vec4 a=texture2D(lampMap,s);vec4 b=texture2D(shadeMap,s);a*=a*4.;
  float y=p.y,up=max(0.,N.y),down=max(0.,-N.y),side=1.-up-down;
  float rise=1.+.24*clamp(y,0.,2.2),under=mix(b.r,1.,smoothstep(.04,.74,y));
  float wall=a.g*(.72+.34*smoothstep(0.,2.6,y))*mix(.62,1.,smoothstep(0.,.5,y));
  float lamp=up*a.r*rise*under+side*wall*mix(under,1.,.45)+down*a.b*mix(.5,1.,smoothstep(.6,2.9,y));
  float day=a.a*(up*.95*under+side*.9+down*.45)*b.b*2.;
  return (vec3(1.,.965,.89)*lamp+dayTone*day)*b.g+flash+vec3(.004,.005,.007);
 }
 // The tubes mirrored in whatever is smooth.
 vec3 lampGlare(vec3 p,vec3 R,float gloss){
  if(R.y<.05)return vec3(0.);vec3 q=p+R*((${HIGH}-p.y)/R.y);float g=0.,k=mix(1.2,90.,gloss*gloss),w=mix(.25,2.6,gloss);
  for(int i=0;i<${N};i++){vec2 d=q.xz-tubes[i].xz;float u=dot(d,tubeWay[i]);d-=tubeWay[i]*clamp(u,-.6,.6);g+=tubes[i].w*exp(-dot(d,d)*k);}
  return vec3(1.,.97,.9)*g*w;
 }
`
const clampByte=v=>v<0?0:v>255?255:v
// Light is kept as a root, so that dark corners keep their steps.
const code=v=>clampByte(sqrt(max(0,v)/4)*255)
export function roomlight(){
 let home=null,x0=0,z0=0,dirtyLamp=false,dirtyShade=false
 const lamps=lampMap.image.data,shades=shadeMap.image.data
 const span=([a,b,c,d])=>[max(0,Math.floor((a-x0)/CELL)-1),max(0,Math.floor((b-z0)/CELL)-1),min(SIZE-1,Math.ceil((c-x0)/CELL)+1),min(SIZE-1,Math.ceil((d-z0)/CELL)+1)]
 function room(r){
  const [i0,j0,i1,j1]=span(r.rect),[a,b,c,d]=r.rect,area=(c-a)*(d-b),on=r.lamps.filter(l=>l.power>.003),total=on.reduce((s,l)=>s+l.power,0),spread=.27*total*12/(area+18),H=HIGH-.07,h2=H*H
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const x=min(c,max(a,x0+(i+.5)*CELL)),z=min(d,max(b,z0+(j+.5)*CELL));let floor=spread,wall=spread*1.05,top=spread*.95
   for(const l of on){
    // The nearest point of the tube stands for all of it.
    const u=max(-.5,min(.5,l.long?x-l.x:z-l.z)),dx=x-l.x-(l.long?u:0),dz=z-l.z-(l.long?0:u),r2=dx*dx+dz*dz,q=r2+h2,w=r2+1.9
    floor+=l.power*4.1*h2/(q*q);wall+=l.power*.86/w*min(1,.35+r2*.35);top+=l.power*.11/(r2+.16)
   }
   const k=(j*SIZE+i)*4;lamps[k]=code(floor);lamps[k+1]=code(wall);lamps[k+2]=code(top)
  }
  dirtyLamp=true
 }
 // Daylight through the windows and open doors, and the corners of the room.
 function still(r){
  const [i0,j0,i1,j1]=span(r.rect),[a,b,c,d]=r.rect
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const x=min(c-.01,max(a+.01,x0+(i+.5)*CELL)),z=min(d-.01,max(b+.01,z0+(j+.5)*CELL));let day=.018
   for(const w of r.windows){const dx=x-w.x,dz=z-w.z,deep=max(.05,dx*w.nx+dz*w.nz),q=dx*dx+dz*dz+.55;day+=w.size*deep/(q*sqrt(q))*.34+w.size*.012/(1+q*.2)}
   const k=(j*SIZE+i)*4,e=min(x-a,c-x),f=min(z-b,d-z);lamps[k+3]=code(day);shades[k+1]=clampByte(255*(1-.3*exp(-e/.28))*(1-.3*exp(-f/.28))*1.1);shades[k+2]=128;shades[k+3]=255
  }
  dirtyLamp=dirtyShade=true
 }
 // The shade under tables and cupboards, soft at the edge.
 function shade(r,boxes){
  const [i0,j0,i1,j1]=span(r.rect),w=i1-i0+1,h=j1-j0+1,f=new Float32Array(w*h).fill(1)
  for(const [a,b,c,d,low,dark] of boxes){
   const soft=.1+low*.42,pad=soft*1.2
   for(let j=max(0,Math.floor((b-pad-z0)/CELL)-j0);j<=min(h-1,Math.ceil((d+pad-z0)/CELL)-j0);j++)for(let i=max(0,Math.floor((a-pad-x0)/CELL)-i0);i<=min(w-1,Math.ceil((c+pad-x0)/CELL)-i0);i++){
    const x=x0+(i+i0+.5)*CELL,z=z0+(j+j0+.5)*CELL,e=max(a-x,x-c),g=max(b-z,z-d),o=e>0&&g>0?hypot(e,g):max(e,g),s=min(1,max(0,.5-o/soft*.5));f[j*w+i]*=1-dark*s*s*(3-2*s)
   }
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)shades[((j+j0)*SIZE+i+i0)*4]=clampByte(255*f[j*w+i])
  dirtyShade=true
 }
 return {
  enter(house){
   home=house;const [a,b,c,d]=house.bounds;x0=(a+c)/2-SIZE*CELL/2;z0=(b+d)/2-SIZE*CELL/2;lightUniforms.roomArea.value.set(x0,z0,1/(SIZE*CELL));lamps.fill(0);shades.fill(255)
  },
  part(r){still(r);room(r)},
  // A doorway takes its light from both sides.
  doors(house){
   for(const [a,b,c,d] of house.cuts.slice(house.rooms.length)){const [i0,j0,i1,j1]=span([a,b,c,d]);for(let j=j0+1;j<j1;j++)for(let i=i0+1;i<i1;i++){const k=(j*SIZE+i)*4;if(!lamps[k]&&!lamps[k+3]){lamps[k]=130;lamps[k+1]=125;lamps[k+2]=95;lamps[k+3]=70;shades[k]=225;shades[k+1]=235;shades[k+2]=128}}}
   dirtyLamp=dirtyShade=true
  },
  room,shade,home:()=>home,
  // The tubes nearest to the eye are the ones that can be seen mirrored.
  glare(list,eye){
   const near=list.filter(l=>l.power>.02).map(l=>[hypot(l.x-eye.x,l.z-eye.z),l]).sort((a,b)=>a[0]-b[0])
   for(let i=0;i<N;i++){const l=near[i]?.[1],t=lightUniforms.tubes.value[i];if(!l){t.set(0,-99,0,0);continue}t.set(l.x,HIGH,l.z,l.power);lightUniforms.tubeWay.value[i].set(l.long?1:0,l.long?0:1)}
  },
  send(){if(dirtyLamp){lampMap.needsUpdate=true;dirtyLamp=false}if(dirtyShade){shadeMap.needsUpdate=true;dirtyShade=false}
   const s=glassLight.shade.value,n=glassLight.night.value;lightUniforms.dayTone.value.setRGB(s.x*.93,s.y*.98,s.z*1.06).multiplyScalar(1-.93*n)},
  at:(x,z)=>{const i=Math.floor((x-x0)/CELL),j=Math.floor((z-z0)/CELL);if(i<0||j<0||i>=SIZE||j>=SIZE)return null;const k=(j*SIZE+i)*4;return [...lamps.subarray(k,k+4)]}
 }
}
