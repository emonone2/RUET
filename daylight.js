import * as T from 'three'

// Resolve only the world here. The first-person model uses a separate lens
// and depth range, and the DOM map and labels must stay pixel sharp.
export function daylight(renderer){
 const size=new T.Vector2()
 const target=new T.WebGLRenderTarget(1,1,{
  colorSpace:T.SRGBColorSpace,
  depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
  samples:0
 })
 const shadeMap=new T.WebGLRenderTarget(1,1,{
  minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false
 })
 // Glow and sun rays are soft, so a quarter of the resolution is enough.
 const small=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const bright=small(),blurred=small(),bloom=small(),beams=small()
 const uniforms={
  brightMap:{value:bright.texture},bloomMap:{value:bloom.texture},rayMap:{value:beams.texture},
  along:{value:new T.Vector2()},sunAt:{value:new T.Vector2()},aspect:{value:1},
  rays:{value:0},rayColor:{value:new T.Vector3(1,1,1)},glowing:{value:0},threshold:{value:.86},
  warm:{value:new T.Vector3(1,1,1)},torch:{value:0},shading:{value:1},seed:{value:0},
  shadeMap:{value:shadeMap.texture},shadeSize:{value:new T.Vector2()},
  frame:{value:target.texture},depthMap:{value:target.depthTexture},
  pixel:{value:new T.Vector2()},lens:{value:new T.Vector2()},clip:{value:new T.Vector2()}
 }
 const ambient=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  defines:{TAPS:24},
  vertexShader:`
   varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
   varying vec2 coord;
   uniform sampler2D depthMap;
   uniform vec2 pixel, lens, clip;
   vec3 point(vec2 uv){
    // The AO target is half size. Snap both the sampled depth and
    // its reconstructed position to the same full-resolution texel.
    vec2 ij=clamp(floor(uv/pixel),vec2(0.),vec2(textureSize(depthMap,0)-1));
    float d=texelFetch(depthMap,ivec2(ij),0).x;
    uv=(ij+.5)*pixel;
    float z=clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
    return vec3((uv*2.-1.)*lens,-1.)*z;
   }
   float contact(vec3 p){
    vec3 n=cross(dFdx(p),dFdy(p));
    if(p.z < -82. || dot(n,n)<1.e-17)return 1.;
    n=normalize(n);
    // Golden-angle disk in view space. Reject samples outside a local
    // neighbourhood, e.g. sky behind a railing or a tree across the road.
    float radius=clamp(.37/(-p.z*lens.y*pixel.y),3.,50.);
    float a=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    vec2 offset=vec2(cos(a),sin(a))*pixel*radius;
    float occlusion=0.;
    for(int i=0;i<TAPS;i++){
     float t=(float(i)+.75)/float(TAPS);
     vec2 q=coord+offset*mix(.027,1.,t*t);
     vec3 v=point(q)-p;
     float r2=dot(v,v);
     occlusion+=max(0.,(dot(n,v)-.002)*inversesqrt(r2+.00003)-.085)
       *(1.-smoothstep(.012,1.22,r2));
     offset=(mat2(-.73737,.67549,-.67549,-.73737)*(offset/pixel))*pixel;
    }
    return 1.-min(.58,occlusion*(2.85/float(TAPS)))*(1.-smoothstep(22.,82.,-p.z));
   }
   void main(){
    vec3 p=point((2.*floor(gl_FragCoord.xy)+.5)*pixel);
    float z=clamp(-p.z/84.,0.,1.);
    gl_FragColor=vec4(contact(p),floor(z*255.)/255.,fract(z*255.),1.);
   }
  `
 })
 const material=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  defines:{SMOOTH_EDGES:target.samples?0:1},
  vertexShader:`
   varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
   varying vec2 coord;
   uniform vec2 pixel,clip,shadeSize;
   uniform sampler2D frame,depthMap,shadeMap,bloomMap,rayMap;
   uniform vec3 warm,rayColor; uniform vec2 lens; uniform float rays,glowing,torch,shading,seed;
   // Depth-guided reconstruction keeps the soft contact shadow on its
   // own surface instead of spreading it across railings and skylines.
   float resolve(){
    float d=texture2D(depthMap,coord).x;
    float z=clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
    if(z>=82.)return 1.;
    vec2 st=coord*shadeSize;
    float sum=.02,weight=.02;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     vec2 q=floor(st)+.5+vec2(float(x),float(y));
     vec3 tap=texture2D(shadeMap,q/shadeSize).rgb;
     float dz=(z-84.*(tap.g+tap.b/255.))/(.035+.011*z);
     float w=exp2(-.84*dot(st-q,st-q)-dz*dz);
     sum+=tap.r*w; weight+=w;
    }
    return sum/weight;
   }
   void main(){
    vec3 c=texture2D(frame,coord).rgb;
    vec3 a=texture2D(frame,coord+pixel*vec2(.68,.68)).rgb;
    vec3 b=texture2D(frame,coord+pixel*vec2(.68,-.68)).rgb;
    vec3 d=texture2D(frame,coord+pixel*vec2(-.68,.68)).rgb;
    vec3 e=texture2D(frame,coord-pixel*.68).rgb;
    vec3 local=(a+b+d+e)*.25;
    vec3 luma=vec3(.25,.65,.1);
    float delta=abs(dot(c-local,luma));
    #if SMOOTH_EDGES
     // Blend along high-contrast diagonals without blurring brickwork.
     vec2 slope=vec2(dot(a+b-d-e,luma),dot(a+d-b-e,luma));
     vec2 tangent=.57*pixel*vec2(slope.y,-slope.x)/max(length(slope),.01);
     vec3 edge=.5*(texture2D(frame,coord+tangent).rgb+texture2D(frame,coord-tangent).rgb);
     c=mix(c,edge,smoothstep(.035,.17,length(slope)));
    #endif
    c+=clamp((c-local)*.28,-.008,.016)*(1.-smoothstep(.02,.08,delta));
    float shade=shading>0.?resolve():1.;
    if(torch>0.){
     // A hand torch: a bright core, a wide spill and falloff with distance.
     float d=texture2D(depthMap,coord).x,z=clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
     float r=length((coord*2.-1.)*lens-vec2(.03,-.05));
     float beam=(1.-smoothstep(.05,.4,r)+.3*(1.-smoothstep(.2,.85,r)))/(1.+.004*z*z)*(1.-step(.99999,d));
     c+=(mix(c,vec3(dot(c,luma)),.55)*17.+.006)*beam*torch*vec3(1.,.9,.7);
    }
    c=max(c,0.)*mix(vec3(shade),vec3(1.),vec3(.0,.036,.09));
    // Warm sun, cool open shade and a gentle roll-off at the white point.
    float y=dot(c,luma);
    c=mix(vec3(y),c,.95);
    c*=mix(vec3(.97,1.,1.055),vec3(1.055,1.032,.985),smoothstep(.06,.54,y));
    c=c*(1.055+.17*c)/(.974+.32*c)+vec3(.001,.0018,.003);
    c*=warm;
    if(glowing>0.){
     vec3 g=texture2D(bloomMap,coord).rgb*glowing;
     c+=g*(1.-.6*min(c,1.));
     c+=rayColor*texture2D(rayMap,coord).r*rays*(1.-.5*min(c,1.));
     // Fine noise hides the steps of the soft gradients.
     c+=(fract(52.98*fract(dot(gl_FragCoord.xy+seed,vec2(.0671,.00584))))-.5)*.0035;
    }
    vec2 v=coord-.5;
    c*=1.-.105*dot(v,v);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }
  `
 })
 const pass=fragmentShader=>new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader})
 const pick=pass(`
  varying vec2 coord; uniform sampler2D frame,depthMap; uniform vec2 pixel,sunAt; uniform float threshold,aspect;
  void main(){
   vec3 c=vec3(0.);float open=0.;
   for(int y=0;y<2;y++)for(int x=0;x<2;x++){
    vec2 q=coord+(vec2(float(x),float(y))*2.-1.)*pixel;
    vec3 s=texture2D(frame,q).rgb;
    float far=step(.9999,texture2D(depthMap,q).x);
    c+=s*smoothstep(threshold,threshold+.3,max(s.r,max(s.g,s.b)))*(1.-.8*far);
    open+=far*max(s.r,s.g);
   }
   float r=length((coord-sunAt)*vec2(aspect,1.));
   gl_FragColor=vec4(c*.25,open*.25*exp(-r*r*3.4));
  }`)
 const blur=pass(`
  varying vec2 coord; uniform sampler2D brightMap; uniform vec2 along;
  void main(){
   vec3 c=vec3(0.);float n=0.;
   for(int i=-7;i<=7;i++){float w=exp(-float(i*i)*.042);c+=w*textureLod(brightMap,coord+along*float(i)*1.6,0.).rgb;n+=w;}
   gl_FragColor=vec4(c/n,1.);
  }`)
 const streak=pass(`
  varying vec2 coord; uniform sampler2D brightMap; uniform vec2 sunAt;
  void main(){
   vec2 stride=(sunAt-coord)*(.92/36.);
   vec2 q=coord+stride*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
   float sum=0.,w=1.,n=0.;
   for(int i=0;i<36;i++){sum+=w*textureLod(brightMap,clamp(q,0.,1.),0.).a;n+=w;w*=.975;q+=stride;}
   gl_FragColor=vec4(vec3(sum/n),1.);
  }`)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let ao=true,effects=true
 const toSun=new T.Vector3(),ahead=new T.Vector3()
 function draw(to,shader){renderer.setRenderTarget(to);quad.material=shader;renderer.render(quad,ortho)}
 function quality(p){
  ao=p.ao;effects=p.effects;uniforms.shading.value=ao?1:0
  const samples=Math.min(p.samples,renderer.capabilities.maxSamples)
  if(samples!==target.samples){
   target.samples=samples;target.dispose()
   material.defines.SMOOTH_EDGES=samples?0:1;material.needsUpdate=true
  }
  if(ambient.defines.TAPS!==p.taps){ambient.defines.TAPS=p.taps;ambient.needsUpdate=true}
 }
 // Start building every shader of the world, for the target it draws to.
 function compile(scene,camera){
  const old=renderer.getRenderTarget()
  renderer.setRenderTarget(target);renderer.compile(scene,camera);renderer.setRenderTarget(old)
 }
 function world(scene,camera,look,torch=0){
  renderer.getDrawingBufferSize(size)
  target.setSize(size.x,size.y)
  uniforms.pixel.value.set(1/size.x,1/size.y)
  const projection=camera.projectionMatrix.elements
  uniforms.lens.value.set(1/projection[0],1/projection[5])
  uniforms.clip.value.set(camera.near,camera.far)
  renderer.setRenderTarget(target)
  renderer.clear();renderer.render(scene,camera)
  if(ao){
   const w=Math.ceil(size.x/2),h=Math.ceil(size.y/2)
   shadeMap.setSize(w,h);uniforms.shadeSize.value.set(w,h)
   draw(shadeMap,ambient)
  }
  uniforms.torch.value=torch;uniforms.warm.value.copy(look.warm)
  uniforms.glowing.value=effects?.16+.5*look.night:0
  if(effects){
   const w=Math.ceil(size.x/4),h=Math.ceil(size.y/4)
   for(const t of [bright,blurred,bloom,beams])t.setSize(w,h)
   uniforms.seed.value=(uniforms.seed.value+7.3)%97
   uniforms.threshold.value=.9-.5*look.night;uniforms.aspect.value=size.x/size.y
   // The rays fade out as the sun leaves the picture.
   camera.getWorldDirection(ahead)
   const facing=T.MathUtils.smoothstep(ahead.dot(look.direction),.12,.6)
   toSun.copy(look.direction).multiplyScalar(200).add(camera.position).project(camera)
   uniforms.sunAt.value.set(toSun.x*.5+.5,toSun.y*.5+.5)
   uniforms.rays.value=facing*look.rays;uniforms.rayColor.value.copy(look.color)
   draw(bright,pick)
   uniforms.brightMap.value=bright.texture;uniforms.along.value.set(1/w,0);draw(blurred,blur)
   uniforms.brightMap.value=blurred.texture;uniforms.along.value.set(0,1/h);draw(bloom,blur)
   uniforms.brightMap.value=bright.texture
   if(uniforms.rays.value>.004)draw(beams,streak)
  }
  renderer.setRenderTarget(null)
  quad.material=material
  renderer.clear();renderer.render(quad,ortho)
 }
 return {world,quality,compile}
}
