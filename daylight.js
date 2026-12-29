import * as T from 'three'

// Resolve only the world here. The first-person model uses a separate lens
// and depth range, and the DOM map and labels must stay pixel sharp.
export function daylight(renderer,lite,touch){
 const size=new T.Vector2()
 const target=new T.WebGLRenderTarget(1,1,{
  colorSpace:T.SRGBColorSpace,
  depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
  samples:lite||touch?0:Math.min(4,renderer.capabilities.maxSamples)
 })
 const shadeMap=new T.WebGLRenderTarget(1,1,{
  minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false
 })
 const uniforms={
  shadeMap:{value:shadeMap.texture},shadeSize:{value:new T.Vector2()},
  frame:{value:target.texture},depthMap:{value:target.depthTexture},
  pixel:{value:new T.Vector2()},lens:{value:new T.Vector2()},clip:{value:new T.Vector2()}
 }
 const ambient=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  defines:{TAPS:lite?14:touch?18:24},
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
   uniform sampler2D frame,depthMap,shadeMap;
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
    float shade=resolve();
    c=max(c,0.)*mix(vec3(shade),vec3(1.),vec3(.0,.036,.09));
    // Warm sun, cool open shade and a gentle roll-off at the white point.
    float y=dot(c,luma);
    c=mix(vec3(y),c,.95);
    c*=mix(vec3(.97,1.,1.055),vec3(1.055,1.032,.985),smoothstep(.06,.54,y));
    c=c*(1.055+.17*c)/(.974+.32*c)+vec3(.001,.0018,.003);
    vec2 v=coord-.5;
    c*=1.-.105*dot(v,v);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }
  `
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 return (scene,camera)=>{
  renderer.getDrawingBufferSize(size)
  target.setSize(size.x,size.y)
  uniforms.pixel.value.set(1/size.x,1/size.y)
  const projection=camera.projectionMatrix.elements
  uniforms.lens.value.set(1/projection[0],1/projection[5])
  uniforms.clip.value.set(camera.near,camera.far)
  renderer.setRenderTarget(target)
  renderer.clear();renderer.render(scene,camera)
  const w=Math.ceil(size.x/2),h=Math.ceil(size.y/2)
  shadeMap.setSize(w,h);uniforms.shadeSize.value.set(w,h)
  renderer.setRenderTarget(shadeMap)
  quad.material=ambient;renderer.render(quad,ortho)
  renderer.setRenderTarget(null)
  quad.material=material
  renderer.clear();renderer.render(quad,ortho)
 }
}
