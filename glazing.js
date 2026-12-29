import * as T from 'three'

// The same environment is sampled by the bus fleet and the facades.
// Use world-space normals for the moving shuttles and the instanced glass.
// A second, inset layer slides behind the frame with the viewing angle.
export function glazing(panorama,stoneMap,vehicle=false){
 const mat=new T.MeshBasicMaterial()
 mat.name=vehicle?'Vehicle glazing':'Architectural glazing'
 mat.customProgramCacheKey=()=>vehicle?'vehicle-glass':'architectural-glass'
 mat.onBeforeCompile=s=>{
  s.uniforms.horizon={value:panorama};s.uniforms.glazing={value:stoneMap}
  const vary='varying vec3 windowPosition,windowNormal; varying vec2 pane; varying float tint;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    mat4 paneMatrix=modelMatrix;
    #ifdef USE_INSTANCING
     paneMatrix*=instanceMatrix;
     tint=fract(sin(dot(instanceMatrix[3].xyz,vec3(13.1,27.3,5.2)))*345.87);
    #else
     tint=.5;
    #endif
    windowPosition=(paneMatrix*vec4(position,1.)).xyz;
    windowNormal=normalize(mat3(paneMatrix)*normal);
    pane=uv;
  `)
  s.fragmentShader='uniform sampler2D horizon,glazing;\n'+vary+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 V=normalize(cameraPosition-windowPosition);
    vec3 N=normalize(windowNormal);
    vec3 dir=reflect(-V,N);
    float cosine=clamp(abs(dot(V,N)),.0,1.);
    float grazing=pow(1.-cosine,3.);
    vec2 drift=vec2(dot(V,cross(vec3(0.,1.,0.),N)),V.y)/(.46+cosine);
    vec2 inner=pane-.24*drift;
    vec2 dist=min(pane,1.-pane);
    float edge=min(dist.x,dist.y);
    vec2 sampleUV=vec2(atan(dir.x,dir.z)*.159155+.5+dot(windowPosition.xz,vec2(.005,.007)),
                       .50+dir.y*.49+windowPosition.y*.006);
    sampleUV.x+=(tint-.5)*.004;
    float patina=texture2D(glazing,windowPosition.xy*.72+windowPosition.zy*.16).r;
    sampleUV.y+=.002*(patina-.69)+.002*sin(5.*pane.x);
    vec3 reflection=texture2D(horizon,sampleUV).rgb*(.72+.4*patina);
    float glint=pow(max(0.,dot(dir,normalize(vec3(59.,91.,64.)))),124.);
    reflection+=vec3(1.,.89,.67)*glint;
    reflection+=vec3(.21,.19,.16)*smoothstep(.72,.94,texture2D(glazing,sampleUV*4.).r)*smoothstep(.59,.81,sampleUV.y);
    float aa=max(.002,min(.045,.48*fwidth(pane.x)));
    `+(vehicle?`
     // Cloth curtains, vinyl seats and the opposite window across the aisle.
     float pleat=cos(inner.x*137.+inner.y*3.);
     float curtain=1.-smoothstep(.055,.135,min(inner.x,1.-inner.x)+.052*inner.y+.011*pleat);
     float seat=length(vec2((fract(inner.x*1.5)-.5)*1.63,max(0.,inner.y-.126)*2.2));
     vec3 cabin=mix(vec3(.009,.014,.021),vec3(.097,.124,.13),smoothstep(.31,.37,seat));
     cabin*=1.-.84*smoothstep(.66,.84,inner.y);
     cabin=mix(cabin,vec3(.12,.068,.04)*(.77+.28*pleat),curtain);
     vec3 finish=mix(cabin,reflection*vec3(.55,.79,.91),.41+.32*grazing);
     finish*=mix(.54,1.,1.-smoothstep(.76,.94,pane.y));
     float gasket=length(max(vec2(.088)-dist,vec2(0.)));
     finish=mix(finish,vec3(.008,.012,.017),smoothstep(.052-aa,.052+aa,gasket));
     finish+=vec3(.29,.32,.31)*(1.-smoothstep(.0,.006+aa,abs(gasket-.075)))*(.45+.55*pane.y);
    `:`
     vec2 reveal=min(inner,1.-inner);
     float jamb=smoothstep(-.025,.035,min(reveal.x,reveal.y));
     float blind=(1.-smoothstep(.57,.74,tint))*smoothstep(.17+tint,.19+tint,inner.y);
     float slat=.7+.3*cos(inner.y*119.)*(1.-smoothstep(.016,.062,fwidth(inner.y)));
     vec3 room=mix(vec3(.013,.021,.024),vec3(.075,.088,.093),1.-inner.y);
     room=mix(room,vec3(.177,.145,.102)*slat,blind);
     float folds=.72+.26*cos(81.*inner.x+inner.y*1.4);
     float curtain=step(.66,tint)*(1.-smoothstep(.05,.24,min(inner.x,1.-inner.x)-.09*inner.y));
     room=mix(room,vec3(.197,.18,.143)*folds,curtain);
     float lamp=(1.-smoothstep(.011,.027,abs(inner.y-.855)))*(1.-smoothstep(.16,.2,abs(inner.x-.51)));
     room+=vec3(.85,.68,.38)*lamp*step(.72,tint);
     vec3 inside=mix(vec3(.006,.013,.019),room,jamb);
     vec3 finish=mix(inside,reflection*vec3(.57,.81,.93),.31+.29*tint+.35*grazing);
     finish*=.68+.32*smoothstep(.02,.16,edge);
     finish=mix(vec3(.012,.017,.02),finish,smoothstep(.02-aa,.027+aa,edge));
     finish+=vec3(.185,.175,.15)*(1.-smoothstep(.002,.005+aa,abs(edge-.014)))*(.3+.67*pane.y);
    `)+`
    diffuseColor.rgb*=finish;
  `)
 }
 return mat
}
