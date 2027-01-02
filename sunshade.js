import * as T from 'three'
// The sun's shadow of the campus is drawn only when the light or the place
// changes. Whatever moves is added here every frame: the part of the map near
// the player is copied, depth and all, and the moving bodies are drawn into
// the copy, which the campus then uses in place of the first.
export function sunshade(renderer,sun,reach=34){
 const shadows=renderer.shadowMap,base=shadows.render.bind(shadows),cast=new T.Scene(),blit=new T.Scene(),flat=new T.Camera(),at=new T.Vector3(),eye=new T.Vector3()
 let first=null,copy=null,due=false,busy=false,old=null
 const mat=new T.ShaderMaterial({uniforms:{map:{value:null}},depthFunc:T.AlwaysDepth,blending:T.NoBlending,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'#include <packing>\nuniform sampler2D map;void main(){vec4 c=texelFetch(map,ivec2(gl_FragCoord.xy),0);gl_FragColor=c;gl_FragDepth=unpackRGBAToDepth(c);}'})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;blit.add(quad)
 cast.matrixWorldAutoUpdate=true
 shadows.render=(lights,scene,camera)=>{
  if(busy)return
  const mine=lights.includes(sun);if(!mine||!sun.castShadow){base(lights,scene,camera);return}
  if(!sun.shadow.map){first=null;copy?.dispose();copy=null}else if(copy&&sun.shadow.map===copy)sun.shadow.map=first
  const fresh=shadows.needsUpdate;base(lights,scene,camera);first=sun.shadow.map;if(!first)return
  if(!due||!cast.children.length){if(copy&&!fresh)sun.shadow.map=copy;return}
  due=false
  const size=first.width;if(!copy||copy.width!==size){copy?.dispose();copy=new T.WebGLRenderTarget(size,size,{minFilter:first.texture.minFilter,magFilter:first.texture.magFilter});old=null}
  // Where the player stands on the map, in texels.
  at.copy(eye).applyMatrix4(sun.shadow.matrix);const half=reach/112*size,box=[at.x*size-half,at.y*size-half,at.x*size+half,at.y*size+half].map(v=>Math.round(Math.min(size,Math.max(0,v)))),all=fresh||!old?[0,0,size,size]:[Math.min(box[0],old[0]),Math.min(box[1],old[1]),Math.max(box[2],old[2]),Math.max(box[3],old[3])];old=box
  const target=renderer.getRenderTarget(),clear=renderer.autoClear,tone=renderer.toneMapping;busy=true;renderer.autoClear=false;renderer.toneMapping=T.NoToneMapping;mat.uniforms.map.value=first.texture
  copy.scissorTest=true;copy.scissor.set(all[0],all[1],all[2]-all[0],all[3]-all[1]);renderer.setRenderTarget(copy);renderer.render(blit,flat)
  copy.scissor.set(box[0],box[1],box[2]-box[0],box[3]-box[1]);renderer.setRenderTarget(copy);renderer.render(cast,sun.shadow.camera)
  busy=false;renderer.autoClear=clear;renderer.toneMapping=tone;renderer.setRenderTarget(target);sun.shadow.map=copy
 }
 return {cast,sun,frame(camera){due=true;eye.copy(camera)},get map(){return copy}}
}
