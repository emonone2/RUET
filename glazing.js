import * as T from 'three'

// Shared by every pane. Rooms light up at night while the reflections fade.
export const glassLight={night:{value:0},shade:{value:new T.Vector3(1,1,1)}}

// The same environment is sampled by the bus fleet and the facades.
// Use world-space normals for the moving shuttles and the instanced glass.
// A second, inset layer slides behind the frame with the viewing angle.
export function glazing(panorama,stoneMap,vehicle=false){
 const mat=new T.MeshBasicMaterial()
 mat.name=vehicle?'Vehicle glazing':'Architectural glazing'
 mat.customProgramCacheKey=()=>vehicle?'vehicle-glass':'architectural-glass'
 mat.onBeforeCompile=s=>{
  s.uniforms.horizon={value:panorama};s.uniforms.glazing={value:stoneMap}
  s.uniforms.night=glassLight.night;s.uniforms.shade=glassLight.shade
  const vary='varying vec3 windowPosition,windowNormal; varying vec2 pane,paneSize; varying float tint; flat varying vec4 brokeA,brokeB,brokeC;\n'
  s.vertexShader='attribute vec4 breakA,breakB,breakC;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    mat4 paneMatrix=modelMatrix;
    #ifdef USE_INSTANCING
     paneMatrix*=instanceMatrix;
     tint=fract(sin(dot(instanceMatrix[3].xyz,vec3(13.1,27.3,5.2)))*345.87);
    #else
     tint=.5;
    #endif
    brokeA=breakA;brokeB=breakB;brokeC=breakC;
    windowPosition=(paneMatrix*vec4(position,1.)).xyz;
    windowNormal=normalize(mat3(paneMatrix)*normal);
    vec3 span=vec3(length(paneMatrix[0].xyz),length(paneMatrix[1].xyz),length(paneMatrix[2].xyz));
    paneSize=abs(normal.x)>.5?span.zy:abs(normal.y)>.5?span.xz:span.xy;
    pane=uv;
  `)
  s.fragmentShader='uniform sampler2D horizon,glazing; uniform float night; uniform vec3 shade;\n'+vary+`
   // Shot damage in metres on the pane: a hole with spokes and broken rings
   // that grow with every hit, until the sixth carries them to the frame.
   float fracture(vec2 at,float hits){
    if(at.x<=0.)return 0.;
    vec2 p=(pane-at)*paneSize;float r=length(p),a=atan(p.y,p.x)*.1591549+.5,n=11.,seed=fract(at.x*37.13+at.y*91.7)*10.;
    float aa=max(.0012,fwidth(p.x)+fwidth(p.y));
    float s=a*n+seed+.16*sin(r*13.+seed*5.)+.07*sin(r*41.);
    float cell=mod(floor(s),n),rnd=fract(sin(cell*91.7+floor(seed*13.)*7.3)*4375.5);
    float reach=(hits>5.5?30.:.06+.045*hits)*(.5+.6*rnd);
    float spoke=abs(fract(s)-.5)*6.2832/n*r;
    float line=(1.-smoothstep(.0011,.0009+aa*.75,spoke))*step(r,reach);
    float ring=r*(1.+.09*abs(fract(s)-.5))+.03*rnd,gap=hits>5.5?.19:.09;
    float web=abs(fract(ring/gap)-.5)*gap;
    line=max(line,(1.-smoothstep(.0011,.0009+aa*.75,web))*step(ring,reach*.75)*step(.38,fract(rnd*7.+floor(ring/gap)*.37)));
    return max(line,(1.-smoothstep(.012,.022+aa,r))*.9);
   }
   // Sheets that have fallen out leave jagged teeth in the frame. Returns the
   // gap in x and the bright broken edge in y. shards.js numbers the sheets.
   vec2 opening(uint gone){
    if(gone==0u)return vec2(0.);
    vec2 n=clamp(ceil(paneSize/vec2(2.6,3.4)),vec2(1.),vec2(6.,2.)),p=pane*paneSize;
    vec2 wave=.05*vec2(sin(p.y*17.)+sin(p.y*41.+2.),sin(p.x*19.)+sin(p.x*37.+1.));
    vec2 c=clamp(floor((p+wave)/paneSize*n),vec2(0.),n-1.);
    if(((gone>>uint(c.y*n.x+c.x+.5))&1u)==0u)return vec2(0.);
    vec2 d=min(p,paneSize-p);float along=(d.x<d.y?p.y+3.:p.x)*5.3,k=floor(along),rnd=fract(sin(k*12.9+floor(tint*99.)*3.1+(d.x<d.y?5.:0.)+step(.5,d.x<d.y?pane.x:pane.y)*2.7)*4375.5);
    float tooth=min(.16,.17*min(paneSize.x,paneSize.y))*(.16+rnd*rnd*(1.-abs(fract(along)-.2-.6*rnd)*1.3)),e=min(d.x,d.y)-tooth,aa=fwidth(d.x)+fwidth(d.y);
    return vec2(smoothstep(-aa,aa,e),1.-smoothstep(.003,.005+aa,abs(e)));
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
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
    finish*=shade;
    float occupied=step(.5,fract(tint*7.31+.13))*night;
    finish+=occupied*`+(vehicle?`vec3(.0)`:`mix(vec3(1.,.61,.27),vec3(.83,.92,1.),step(.86,tint))*jamb*(.34+.42*inner.y)*(blind>.5?.55*slat:1.)*(1.-.5*curtain)*smoothstep(.02,.05,edge)`)+`;
    if(brokeC.z>.5){
     // White fracture lines catch the light. Behind the gap is the dark room.
     float hits=brokeC.z,few=min(hits,5.),lines=max(max(max(fracture(brokeA.xy,few),fracture(brokeA.zw,few)),max(fracture(brokeB.xy,few),fracture(brokeB.zw,few))),fracture(brokeC.xy,hits));
     finish=mix(finish,vec3(.62,.72,.74)*shade+.05,lines*.62);
     vec2 gone=opening(uint(brokeC.w+.5));
     vec3 deep=vec3(.003,.0036,.0042)+vec3(.011,.0095,.008)*pane.y*pane.y+occupied*vec3(.5,.31,.14);
     finish=mix(mix(finish,deep,gone.x),vec3(.66,.8,.8)*shade,gone.y*.7);
    }
    diffuseColor.rgb*=finish;
  `)
 }
 return mat
}
