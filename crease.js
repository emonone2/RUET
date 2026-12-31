import {BufferAttribute} from 'three'
// Smooth normals that keep edges sharper than `angle`. The same result as
// toCreasedNormals of three.js, several times faster: the guns and the logo
// are shaped while the player waits.
export function creased(geometry,angle){
 const g=geometry.index?geometry.toNonIndexed():geometry,p=g.attributes.position.array,count=p.length/3,limit=Math.cos(angle)
 const scale=(1+1e-10)*100,face=new Float64Array(count),out=new Float32Array(count*3),spots=new Map(),at=new Array(count)
 for(let i=0;i<count;i+=3){
  const k=i*3,ax=p[k]-p[k+3],ay=p[k+1]-p[k+4],az=p[k+2]-p[k+5],cx=p[k+6]-p[k+3],cy=p[k+7]-p[k+4],cz=p[k+8]-p[k+5]
  const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax,l=Math.sqrt(x*x+y*y+z*z)||1
  face[i]=x/l;face[i+1]=y/l;face[i+2]=z/l
  for(let n=i;n<i+3;n++){
   const key=((~~(p[3*n]*scale)+65536)*131072+~~(p[3*n+1]*scale)+65536)*131072+~~(p[3*n+2]*scale)+65536
   let list=spots.get(key);if(!list)spots.set(key,list=[])
   list.push(i);at[n]=list
  }
 }
 for(let n=0;n<count;n++){
  const i=n-n%3,a=face[i],b=face[i+1],c=face[i+2];let x=0,y=0,z=0
  for(const j of at[n]){const u=face[j],v=face[j+1],w=face[j+2];if(a*u+b*v+c*w>limit){x+=u;y+=v;z+=w}}
  const l=Math.sqrt(x*x+y*y+z*z)||1;out[3*n]=x/l;out[3*n+1]=y/l;out[3*n+2]=z/l
 }
 g.setAttribute('normal',new BufferAttribute(out,3));return g
}
