import * as T from 'three'
import {lightCode,lightUniforms} from './roomlight.js'
import {grainCode} from './props.js'
import {glassLight} from './glazing.js'
// Plaster, floor tiles and painted wood of the rooms. All of it is boxes like
// the rest of the campus, so bombs break it the same way; only the light and
// the surface are worked out here.
export function roomshell(special,lite){
 const geo=new T.BoxGeometry(),mat=new T.MeshBasicMaterial({name:'Room shell'})
 mat.customProgramCacheKey=()=>'room-shell'+lite
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,lightUniforms)
  const vary='varying vec3 vAt,vFace;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n   mat4 whole=modelMatrix*instanceMatrix;vAt=(whole*vec4(position,1.)).xyz;vFace=mat3(whole)*normal;')
  s.fragmentShader=vary+grainCode+lightCode+`
   float pick(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.55);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
    vec3 N=normalize(vFace),E=normalize(cameraPosition-vAt),p=vAt,own=vColor.rgb;float gloss=.12,bump=0.,soft=grain(p*2.3)*.6+grain(p*9.)*.4;
    float near=1.-smoothstep(4.,16.,length(cameraPosition-vAt));
    if(N.y>.5&&p.y<.35){
     // Tiles of 60 cm, laid with thin joints, a little different each.
     vec2 g=p.xz/.6,c=floor(g),f=fract(g);float aa=max(.004,fwidth(g.x)+fwidth(g.y)),e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),joint=1.-smoothstep(.0045,.0045+aa,e);
     float tone=pick(c),vein=grain(vec3(p.xz*(3.+tone*2.),tone*40.)),fleck=step(.72,grain(vec3(p.xz*90.,tone*9.)))*near;
     own*=.9+.1*tone+.14*(vein-.5);own=mix(own,own*mix(.72,1.18,tone),fleck*.35);own=mix(own,own*.45,joint*mix(.18,.62,near));
     float walked=grain(vec3(p.xz*.8,3.));own*=.93+.1*walked;gloss=mix(.78,.58,walked)*(1.-joint*.8);
     N=normalize(N+near*.012*vec3(grain(vec3(p.xz*5.,1.))-.5,0.,grain(vec3(p.xz*5.,7.))-.5)+.01*vec3(tone-.5,0.,pick(c+7.)-.5));
    }else if(N.y<-.5&&p.y>2.9){own*=.97+.05*soft;gloss=.05;}
    else if(p.y<4.&&abs(N.y)<.5){
     // Painted plaster: brushed, a little stained, scuffed along the floor.
     float u=abs(N.x)>abs(N.z)?p.z:p.x,brush=grain(vec3(u*2.2,p.y*26.,1.));own*=.965+.05*brush*near+.05*(soft-.5);
     float low=smoothstep(.6,.1,p.y),scuff=step(.66,grain(vec3(u*7.,p.y*19.,5.)))*low;own*=1.-.2*low*soft-.16*scuff;
     float drip=smoothstep(.62,.9,grain(vec3(u*1.7,p.y*.16,9.)));own*=1.-.07*drip;gloss=p.y<1.14?.42:.16;
     N=normalize(N+near*.03*vec3(grain(p*14.)-.5,grain(p*14.+9.)-.5,grain(p*14.+4.)-.5));
    }
    vec3 lit=roomLight(p,normalize(vFace)),shown=own*lit;
    ${lite?'':`vec3 R=reflect(-E,N);float edge=pow(1.-clamp(dot(N,E),0.,1.),5.),g2=gloss*gloss,f=mix(.035,.42,edge)*g2*1.6;
    vec3 gleam=lampGlare(p,R,gloss)*(.5+.5*texture2D(shadeMap,roomSpot(p)).r);
    shown=mix(shown,lit*.62,min(.6,f*.8))+gleam*f*1.1;`}
    diffuseColor.rgb=shown;
  `)
 }
 special.set(geo,mat);return geo
}
// What is seen through the windows of a room: bright sky over blurred trees.
// It moves against the frame as one walks past.
export function view(){
 const mat=new T.MeshBasicMaterial({name:'Room view'})
 mat.customProgramCacheKey=()=>'room-view'
 mat.onBeforeCompile=s=>{
  s.uniforms.shade=glassLight.shade;s.uniforms.night=glassLight.night
  s.vertexShader='varying vec3 vAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n   vAt=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 vAt;uniform vec3 shade;uniform float night;\n'+grainCode+s.fragmentShader.replace('#include <color_fragment>',`
   vec3 d=normalize(vAt-cameraPosition);float a=abs(d.x)>abs(d.z)?d.z/abs(d.x):d.x/abs(d.z),h=d.y/max(abs(d.x),abs(d.z));
   vec3 q=vec3(vAt.xz*.16+a*3.6,h*9.);float tree=grain(q)*.55+grain(q*2.3+4.)*.3+grain(q*5.1)*.15,top=.02+.2*grain(vec3(vAt.xz*.1+a*2.4,2.))+.07*grain(vec3(a*11.,h*6.,5.));
   vec3 sky=mix(vec3(.95,.97,1.),vec3(.5,.7,.95),smoothstep(.1,1.,h)),leaf=mix(vec3(.02,.06,.015),vec3(.34,.5,.13),tree*tree*1.3),wall=vec3(.62,.52,.44)*(.8+.3*tree);
   vec3 c=mix(sky,leaf,smoothstep(top+.03,top-.03,h-tree*.09));c=mix(c,wall,smoothstep(-.02,-.3,h)*.7);c=mix(c,vec3(.85,.9,.92),.16);
   c=c*shade*mix(1.5,.16,night);vec2 g=vAt.xz*3.+vAt.y*2.;c*=.95+.08*grain(vec3(g,1.));diffuseColor.rgb=c;
  `)
 }
 return mat
}
