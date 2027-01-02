import * as T from 'three'
// What the glass of the campus reflects. The surroundings of the player are
// drawn into a small cube, a little in every frame, and blended over the last
// picture when it is complete. So every pane shows the trees, walls and sky
// that stand in front of it.
const probe={cubeA:{value:null},cubeB:{value:null},fromA:{value:new T.Vector3()},fromB:{value:new T.Vector3()},fade:{value:1}}
export const mirrorUniforms=probe
// A ray leaving the glass is taken to meet something about 22 m away.
export const mirrorCode=`
 uniform samplerCube cubeA,cubeB; uniform vec3 fromA,fromB; uniform float fade;
 vec3 surroundings(vec3 at,vec3 dir){
  vec3 far=at+dir*22.;
  return mix(texture(cubeA,far-fromA).rgb,texture(cubeB,far-fromB).rgb,fade);
 }
`
export function mirror(renderer,scene,world){
 const make=()=>{
  const t=new T.WebGLCubeRenderTarget(64,{colorSpace:T.SRGBColorSpace,generateMipmaps:false,minFilter:T.LinearFilter})
  t.centre=new T.Vector3(1e6,0,0);return t
 }
 const eye=new T.CubeCamera(.25,480,make()),was=new T.Vector3()
 eye.coordinateSystem=renderer.coordinateSystem;eye.updateCoordinateSystem()
 let front=make(),back=make(),side=-1,part=0,stale=true,edge=384,step=9,parts=3,reach=150
 probe.cubeA.value=probe.cubeB.value=front.texture
 const hidden=[],hide=o=>{o.visible=false;hidden.push(o)}
 let order=null
 // One side of the cube, or only a share of it, so that no frame has to wait.
 // The first share holds the sky and everything that is not a tile.
 function draw(target,k,part=0,parts=1){
  order??=new Map(world.tiles.map(([mesh],i)=>[mesh,i]))
  for(const o of scene.children){if(!o.visible)continue;const i=order.get(o);if(i===undefined?part>0&&!o.isLight:i%parts!==part)hide(o)}
  // Fine fittings are too small to be made out in a reflection, and what is
  // far off lies in the haze.
  for(const [mesh,range] of world.tiles)if(mesh.visible){const {center,radius}=mesh.boundingSphere;if(range<120||center.distanceTo(target.centre)>radius+reach)hide(mesh)}
  const old=renderer.getRenderTarget(),paper=scene.background;was.copy(world.sky.position)
  world.sky.position.copy(target.centre);eye.position.copy(target.centre);eye.updateMatrixWorld(true)
  renderer.setRenderTarget(target,k);if(part)scene.background=null;else renderer.clear()
  renderer.render(scene,eye.children[k])
  scene.background=paper;renderer.setRenderTarget(old);world.sky.position.copy(was)
  for(const mesh of hidden)mesh.visible=true
  hidden.length=0
 }
 function show(){
  [front,back]=[back,front]
  probe.cubeA.value=back.texture;probe.fromA.value.copy(back.centre)
  probe.cubeB.value=front.texture;probe.fromB.value.copy(front.centre);probe.fade.value=0
 }
 // Nothing may look at the picture that is being drawn.
 function begin(at){probe.cubeA.value=front.texture;probe.fromA.value.copy(front.centre);back.centre.copy(at);back.centre.y+=.9;stale=false;side=part=0}
 return {
  // Weaker machines get a smaller picture that is renewed less often.
  quality(p){const small=p.range<.8;edge=small?192:p.range<1?320:512;step=small?24:9;parts=small?5:3;reach=small?90:150;stale=true},
  renew(){stale=true},
  update(at,dt){
   if(probe.fade.value<1){probe.fade.value=Math.min(1,probe.fade.value+dt*3);return}
   if(side<0){
    const d=front.centre.distanceTo(at)
    // A jump to another place needs the whole picture at once.
    if(d>60){back.setSize(edge,edge);begin(at);for(let k=0;k<6;k++)draw(back,k);side=-1;show();probe.fade.value=1;return}
    if(stale||d>step){back.setSize(edge,edge);begin(at)}
    return
   }
   draw(back,side,part,parts);if(++part<parts)return
   part=0;side++
   if(side===6){side=-1;show()}
  }}
}
