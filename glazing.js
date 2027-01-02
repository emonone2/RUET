import * as T from 'three'
import {mirrorCode,mirrorUniforms} from './mirror.js'

// Shared by every pane. Rooms light up at night while the reflections fade.
export const glassLight={night:{value:0},shade:{value:new T.Vector3(1,1,1)},sunFrom:{value:new T.Vector3(.47,.72,.51)},sunTone:{value:new T.Vector3(1,.95,.85)}}
// A wide window is a row of sliding sashes, and each holds a sheet of its own.
// shards.js breaks them one by one, so both files count them in the same way.
export const sashes=(w,h,vehicle)=>vehicle?[Math.min(6,Math.max(1,Math.ceil(w/2.6))),Math.min(2,Math.max(1,Math.ceil(h/3.4)))]
 :[w<1.1?1:2*Math.min(4,Math.max(1,Math.floor(w/2.7+.5))),Math.min(3,Math.max(1,Math.floor(h/1.9+.5)))]
// Width of the aluminium round each sheet.
export const rim=(w,h)=>Math.min(.042,.1*Math.min(w,h))
// Where a bullet went through, in one number a float holds exactly. The odd
// ones are the breaks that run on to the frame once the sheet is cracked.
export const pack=(u,v,runs)=>{const a=Math.round(Math.min(1,Math.max(0,u))*2047)*2;return a+(runs?1:2)+Math.round(Math.min(1,Math.max(0,v))*4095)*4096}

const common=`
 float hash1(float x){return fract(sin(x*12.9898+4.137)*43758.5453);}
 float hash2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec2 unpackHole(float e){e-=1.;float y=floor(e/4096.);return vec2(e-y*4096.,y)/vec2(4094.,4095.);}
 float holeIn(int k){return k<4?brokeA[k]:brokeB[k-4];}
 vec2 grid(){
  return `
const fields={
 building:'vec2(paneSize.x<1.1?1.:2.*clamp(floor(paneSize.x/2.7+.5),1.,4.),clamp(floor(paneSize.y/1.9+.5),1.,3.));',
 vehicle:'clamp(ceil(paneSize/vec2(2.6,3.4)),vec2(1.),vec2(6.,2.));'
}
// The break around one bullet hole, in metres from it. Spokes run outwards and
// short straight cracks join them; every splinter between leans a little, so
// each catches another bit of sky. Adds to x: bright cracks, y: crushed glass,
// z: the hole itself, and to `lean` the tilt of the splinter.
const cracks=`
 void fracture(vec2 v,float seed,float reach,float aa,inout vec3 broken,inout vec2 lean){
  float r=length(v),a=atan(v.y,v.x)*.1591549+.5,n=floor(9.+5.*hash1(seed));
  float s=a*n+.27*sin(6.28319*(2.*a+seed))+.1*sin(6.28319*(5.*a+seed*3.))+.055*sin(r*5.+seed*50.)+.02*sin(r*17.+seed*9.)+.004*sin(r*71.);
  float cell=mod(floor(s),n),line=mod(floor(s+.5),n);
  float far=reach*(.4+.95*hash2(vec2(line,seed))),spoke=abs(fract(s+.5)-.5)*6.28319/n*r;
  float thin=min(1.,.0024/aa)*(.35+.65*hash2(vec2(line*3.1,seed+2.)));
  float bright=(1.-smoothstep(.0006,.0006+aa,spoke))*step(r,far)*thin;
  float straight=r*cos((fract(s)-.5)*6.28319/n),turns=log2(max(straight,.004)/.03)*1.15+.55*hash2(vec2(cell,seed+5.));
  float ring=floor(turns),web=abs(fract(turns+.5)-.5)*straight*.6,at=floor(turns+.5);
  float joined=step(.34,hash2(vec2(cell*7.+at,seed)))*step(straight,far*.85);
  bright=max(bright,(1.-smoothstep(.0006,.0006+aa,web))*joined*thin);
  float grains=hash2(floor(v*900.)+seed),ray=.011+.016*hash2(vec2(floor(a*n*3.),seed+8.));
  broken.x=max(broken.x,bright);
  broken.y=max(broken.y,(1.-smoothstep(ray-.004,ray+aa,r))*(.5+.5*grains));
  broken.z=max(broken.z,1.-smoothstep(.0062,.0066+aa,r));
  lean+=(vec2(hash2(vec2(cell,ring+seed)),hash2(vec2(ring*3.+seed,cell)))-.5)*.034*smoothstep(far,far*.6,r);
 }
 // What stays in the frame when a sheet has come out: pointed splinters along
 // its edges. Returns the gap in x and the bright broken edge in y.
 vec2 opening(vec2 q,vec2 sheet,float seed,float aa){
  vec2 d=min(q,sheet-q);float upright=step(d.x,d.y),along=mix(q.x,q.y,upright),edge=min(d.x,d.y);
  float which=upright*2.+step(.5,mix(q.y/sheet.y,q.x/sheet.x,upright)),size=min(.2,.2*min(sheet.x,sheet.y));
  // Long and short ones in no order; most of the edge is almost bare.
  float k=along*(2.6+2.*hash1(which+seed*7.))+.33*sin(along*7.+seed*9.)+which*.37,c=floor(k),f=fract(k),peak=.08+.84*hash2(vec2(c,which+seed));
  float rise=f<peak?f/peak:(1.-f)/(1.-peak),tall=hash2(vec2(c+9.,which+seed*3.));
  float tooth=size*(.03+1.25*pow(tall,4.))*pow(rise,1.+hash1(c+which)),k2=along*(13.+6.*hash1(which+seed)),c2=floor(k2),f2=fract(k2);
  tooth=max(tooth,size*.13*hash2(vec2(c2,which+seed*5.))*(f2<.35?f2/.35:(1.-f2)/.65))+.004;
  float held=step(.45,hash2(vec2(step(.5,q.x/sheet.x),step(.5,q.y/sheet.y))+seed)),corner=size*1.1*held-d.x-d.y*.8;
  float e=min(edge-tooth,-corner*.75),soft=max(aa*.7,.8*fwidth(e));
  return vec2(smoothstep(-soft,soft,e),(1.-smoothstep(.0008,.001+soft*1.3,abs(e)))*(.45+.55*hash2(vec2(c2,which))));
 }
`
// The same break for the curved glass of cars and buses (rides.js).
export const breakCode=`
 float hash1(float x){return fract(sin(x*12.9898+4.137)*43758.5453);}
 float hash2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec2 unpackHole(float e){e-=1.;float y=floor(e/4096.);return vec2(e-y*4096.,y)/vec2(4094.,4095.);}
`+cracks
// A room behind the window, found by following the line of sight to its
// walls: plaster over a painted dado, a door or a board, desks, tube lights,
// a fan and cloth curtains.
const rooms=`
 vec3 chamber(vec2 p,vec3 r,float lit,vec3 day,float aa){
  float count=max(1.,floor(paneSize.x/4.6+.5)),wide=paneSize.x/count,k=min(floor(p.x/wide),count-1.),seed=fract(tint*91.7+k*.377);
  float extra=max(0.,3.6-wide)*.5,sill=paneSize.y>2.4?.04:.95;
  vec3 room=vec3(wide+2.*extra,max(paneSize.y+sill+.35,2.95),3.8+2.2*fract(seed*7.3));
  vec3 o=vec3(p.x-k*wide+extra,p.y+sill,0.),inv=1./(r+vec3(1e-5));
  vec3 t=max(-o*inv,(room-o)*inv);float s=min(min(t.x,t.y),t.z);vec3 h=o+r*s;
  float kind=fract(seed*3.17);
  vec3 wall=kind<.4?vec3(.66,.61,.49):kind<.75?vec3(.47,.6,.62):vec3(.62,.64,.6),c=wall;
  vec2 q;
  if(s==t.y){
   if(r.y<0.){
    q=abs(fract(h.xz*2.5)-.5);c=vec3(.34,.27,.21)*(.85+.3*hash2(floor(h.xz*2.5)))*(1.-.35*smoothstep(.47,.49,max(q.x,q.y)));
   }else{
    c=vec3(.68);
    vec2 f=h.xz-vec2(room.x*.5,room.z*.45);float d=length(f);
    c*=1.-.75*step(d,.62)*step(.35,fract(atan(f.y,f.x)*.4775+.2))*step(.1,d)-.7*step(d,.1);
    c+=lit*3.5*step(abs(h.x-room.x*.5),.62)*step(abs(h.z-room.z*.78),.05);
   }
  }else{
   c=mix(c*vec3(.55,.5,.42),c,smoothstep(1.02,1.04,h.y));
   if(s==t.z){
    float u=h.x/room.x;
    if(kind<.5){ // door and a notice
     float door=step(abs(h.x-room.x*.72),.46)*step(h.y,2.08);
     c=mix(c,vec3(.24,.13,.07)*(.8+.3*step(abs(h.x-room.x*.72),.38)),door);
     c=mix(c,vec3(.55,.5,.38),step(abs(h.x-room.x*.3),.35)*step(abs(h.y-1.6),.26));
    }else{ // board with a chalk rail
     float board=step(abs(u-.5),.32)*step(abs(h.y-1.62),.52);
     c=mix(c,kind<.8?vec3(.03,.1,.07):vec3(.72,.74,.73),board);
     c=mix(c,vec3(.3,.2,.12),step(abs(u-.5),.335)*step(abs(h.y-1.62),.56)*(1.-board));
    }
   }else c*=.82;
  }
  // Light from the window dies away towards the back.
  vec3 glow=day*(.5*exp(-.5*h.z)+.07);
  vec3 lamp=(kind<.3?vec3(1.,.78,.5):vec3(.9,.97,1.))*lit*(.43-.035*abs(h.z-room.z*.6));
  c*=glow+lamp;
  // Rows of desks and chair backs in front of the far wall.
  for(int j=1;j>=0;j--){
   float z=1.25+1.3*float(j);if(z>room.z-.3)continue;
   vec3 b=o+r*(z/max(r.z,.02));float x=b.x*.72+seed*3.+float(j)*.4,cellx=fract(x)-.5;
   float desk=step(abs(b.y-.73),.035)+step(b.y,.72)*step(.42,abs(cellx))*step(abs(cellx),.47);
   desk+=step(abs(b.y-.9),.07)*step(abs(cellx),.2)*step(.3,hash1(floor(x)+seed))+step(b.y,.84)*step(abs(abs(cellx)-.17),.018);
   float inside=step(0.,b.x)*step(b.x,room.x)*step(0.,b.y)*step(z/max(r.z,.02),s);
   c=mix(c,vec3(.27,.16,.09)*(day*(.5*exp(-.5*z)+.05)+lamp*.8),min(1.,desk)*inside);
  }
  // Curtains hang just behind the glass.
  vec2 drop=p+r.xy*(.13/max(r.z,.06));float u=drop.x/wide-k,cloth=fract(seed*13.7),gather=cloth<.3?-1.:cloth<.88?.1+.2*fract(seed*29.):.62;
  float from=min(u,1.-u)+.012*sin(drop.y*5.+seed*20.)-.035*smoothstep(.5,0.,abs(drop.y/paneSize.y-.45))*step(0.,gather);
  float hangs=smoothstep(aa/wide+.002,0.,from-gather);
  float fold=.62+.3*sin(drop.x*46.+2.*sin(drop.x*13.+seed*9.)+.5*drop.y)+.1*sin(drop.x*131.);
  float dye=fract(seed*5.31);
  vec3 fabric=dye<.3?vec3(.42,.35,.23):dye<.5?vec3(.28,.06,.05):dye<.72?vec3(.1,.2,.28):dye<.86?vec3(.16,.27,.16):vec3(.5,.48,.43);
  return mix(c,fabric*fold*(day*.42+lamp*.75),hangs);
 }
`
// Real glass: dark where the room is dark, a mirror at a flat angle. The
// surroundings come from mirror.js. World-space normals serve the moving
// shuttles as well as the instanced panes.
export function glazing(stoneMap,vehicle=false){
 const mat=new T.MeshBasicMaterial()
 mat.name=vehicle?'Vehicle glazing':'Architectural glazing'
 mat.customProgramCacheKey=()=>vehicle?'vehicle-glass':'architectural-glass'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,mirrorUniforms,{grime:{value:stoneMap},night:glassLight.night,shade:glassLight.shade,sunFrom:glassLight.sunFrom,sunTone:glassLight.sunTone})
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
  s.fragmentShader='uniform sampler2D grime; uniform float night; uniform vec3 shade,sunFrom,sunTone;\n'+vary+mirrorCode+common+fields[vehicle?'vehicle':'building']+'\n }\n'+cracks+(vehicle?'':rooms)+s.fragmentShader.replace('#include <color_fragment>',`
    vec3 film=vec3(1.);
    #if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
     film=min(vec3(1.),sqrt(vColor.rgb)*1.15);
    #endif
    vec3 V=normalize(cameraPosition-windowPosition),N=normalize(windowNormal);
    vec3 U=normalize(cross(abs(N.y)>.9?vec3(0.,0.,1.):vec3(0.,1.,0.),N)),W=cross(N,U);
    vec2 p=pane*paneSize,n=grid(),cell=clamp(floor(pane*n),vec2(0.),n-1.),sash=paneSize/n,q=p-cell*sash;
    float aa=max(.0008,.6*(fwidth(p.x)+fwidth(p.y))),id=cell.y*n.x+cell.x,own=fract(tint*17.31+id*.377);
    vec2 inset=min(q,sash-q);float edge=min(inset.x,inset.y);
    bool gone=false;vec3 broken=vec3(0.);vec2 lean=vec2(0.);vec2 gap=vec2(0.);
    `+(vehicle?'float border=0.;':'float border=min(.042,.1*min(sash.x,sash.y));')+`
    if(brokeC.z>.5){
     uint bit=uint(id+.5);bool split=((uint(brokeC.x+.5)>>bit)&1u)==1u;gone=((uint(brokeC.w+.5)>>bit)&1u)==1u;
     float hits=0.;
     for(int k=0;k<8;k++){float e=holeIn(k);if(e>.5&&all(equal(clamp(floor(unpackHole(e)*n),vec2(0.),n-1.),cell)))hits+=1.;}
     if(gone)gap=opening(q-border,sash-2.*border,own*9.+3.,aa);
     else for(int k=0;k<8;k++){
      float e=holeIn(k);if(e<.5)continue;
      vec2 at=unpackHole(e);if(any(notEqual(clamp(floor(at*n),vec2(0.),n-1.),cell)))continue;
      fracture(p-at*paneSize,fract(e*.0137),split&&mod(e,2.)>.5?9.:.045+.04*hits,aa,broken,lean);
     }
     `+(vehicle?`// Toughened glass is crazed all over into little dice.
     if(split&&!gone){
      vec2 g=p*62.;vec2 c=floor(g),f=fract(g);float near=9.,next=9.;vec2 who=c;
      for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y)),j=c+o;float d=length(o+vec2(hash2(j),hash2(j+71.))*.8+.1-f);if(d<near){next=near;near=d;who=j;}else next=min(next,d);}
      float fine=min(1.,.006/aa);
      broken.x=max(broken.x,mix(.42,(1.-smoothstep(.03,.16,next-near))*.9,fine));lean+=(vec2(hash2(who),hash2(who+33.))-.5)*.16;
     }`:'')+`
     if(gone)lean=(vec2(hash1(own+floor(q.x*6.)),hash1(own*3.+floor(q.y*6.)))-.5)*.08;
    }
    // No sheet is quite flat, and no two sit quite alike in their frames.
    vec2 bow=(vec2(hash1(own),hash1(own+.37))-.5)*vec2(.02,.013)+(q/sash-.5)*vec2(.014,.02)*(hash1(own+.7)-.3);
    bow+=vec2(.0011*sin(q.y*8.3+own*40.+1.6*sin(q.x*4.7)),.0009*sin(q.x*9.7+own*61.+1.3*sin(q.y*5.9)));
    vec3 face=normalize(N+U*(bow.x+lean.x)+W*(bow.y+lean.y)),R=reflect(-V,face);
    float cosine=clamp(abs(dot(V,face)),0.,1.),fresnel=`+(vehicle?'.14':'.085')+`+.9*pow(1.-cosine,5.);fresnel=2.*fresnel/(1.+fresnel);
    vec3 reflection=surroundings(windowPosition,R);
    // The sun itself, where the sky it stands in can be seen.
    float toSun=max(0.,dot(R,sunFrom)),open=smoothstep(.16,.5,dot(reflection,vec3(.3,.5,.2)));
    vec3 glare=sunTone*(9.*pow(toSun,2200.)+.5*pow(toSun,160.))*open;
    vec3 dirt=texture2D(grime,p*.31+tint*7.).rgb,streak=texture2D(grime,vec2(p.x*1.7+tint,p.y*.13)).rgb;
    float film2=smoothstep(.45,.95,dirt.r*.6+streak.r*.5);
    float dusty=.012+.05*film2*(.35+.65*smoothstep(.5,0.,q.y/sash.y))+.05*smoothstep(.12,.0,edge-border)*dirt.r;
    vec3 sky=shade*(.5+.5*sunTone)*.62;
    `+(vehicle?`
     // Cloth curtains, vinyl seats and the opposite window across the aisle.
     vec2 drift=vec2(dot(V,U),dot(V,W))/(.46+cosine),inner=pane-.24*drift;
     float pleat=cos(inner.x*137.+inner.y*3.);
     float curtain=1.-smoothstep(.055,.135,min(inner.x,1.-inner.x)+.052*inner.y+.011*pleat);
     float seat=length(vec2((fract(inner.x*1.5)-.5)*1.63,max(0.,inner.y-.126)*2.2));
     vec3 cabin=mix(vec3(.012,.017,.024),vec3(.097,.124,.13),smoothstep(.31,.37,seat));
     cabin*=1.-.84*smoothstep(.66,.84,inner.y);
     cabin=mix(cabin,vec3(.12,.068,.04)*(.77+.28*pleat),curtain)*shade;
     vec3 bare=cabin,finish=cabin*vec3(.8,.95,.92)*(1.-fresnel)+reflection*fresnel+sky*dusty*.5+glare;
    `:`
     float occupied=step(.5,fract(tint*7.31+.13))*night;
     vec3 ray=vec3(-dot(V,U),-dot(V,W),max(dot(V,N),.03));
     vec3 bare=chamber(p,ray,occupied,shade*.5,aa);
     // The sash throws a soft shadow on what is just behind it.
     bare*=mix(.35,1.,smoothstep(0.,.07,edge-border+.02));
     vec3 finish=bare*vec3(.78,.93,.88)*film*(1.-fresnel)+reflection*fresnel*mix(vec3(1.),film,.4)+sky*dusty+glare;
    `)+`
    if(brokeC.z>.5){
     // Cracks catch the light; behind a hole or a gap lies the open room.
     vec3 white=(.45*sky+.75*surroundings(windowPosition,normalize(N+vec3(0.,.35,0.))))*vec3(.92,1.,.97)+glare;
     finish=mix(finish,white,clamp(broken.x*.95,0.,1.));
     finish=mix(finish,white*1.15+.03*shade,broken.y*.9);
     finish=mix(finish,bare*.5,broken.z);
     finish=mix(mix(finish,bare,gap.x),white*vec3(.75,1.,.9),gap.y*.9);
    }
    `+(vehicle?`
     finish*=mix(.6,1.,1.-smoothstep(.76,.94,pane.y));
     vec2 dist=min(pane,1.-pane);float soft=max(.002,min(.045,.48*fwidth(pane.x)));
     float gasket=length(max(vec2(.088)-dist,vec2(0.)));
     finish=mix(finish,vec3(.008,.012,.017),smoothstep(.052-soft,.052+soft,gasket));
     finish+=vec3(.29,.32,.31)*shade*(1.-smoothstep(.0,.006+soft,abs(gasket-.075)))*(.45+.55*pane.y);
    `:`
     // Aluminium sashes: a flat face, a bright lip and a black rubber seal.
     // Every second one slides behind its neighbour and lies in its shadow.
     float behind=mod(cell.x+cell.y,2.);
     vec3 sunlit=shade*(.42+.1*N.y)+sunTone*.5*max(0.,dot(N,sunFrom));
     vec3 metal=vec3(.47,.49,.49)*sunlit*mix(1.,.74,behind)*(.9+.2*dirt.g)+reflection*.1;
     metal*=1.-.45*(1.-smoothstep(.0015,.0025+aa,abs(edge-border*.45)));
     metal+=.14*sunlit*(1.-smoothstep(.0015,.003+aa,abs(edge-border*.86)));
     // The catch where two sashes meet.
     float meet=mix(q.x,sash.x-q.x,1.-mod(cell.x,2.));
     metal=mix(metal,vec3(.03)*shade,step(1.5,n.x)*step(abs(meet-border*.5),.011)*step(abs(q.y-sash.y*.47),.05));
     finish*=mix(.25,1.,smoothstep(0.,.006+aa,edge-border));
     finish=mix(metal,finish,smoothstep(-aa,aa,edge-border));
     if(min(paneSize.x,paneSize.y)<.3)finish=vec3(.3,.31,.31)*sunlit;
    `)+`
    diffuseColor.rgb=finish;
  `)
 }
 return mat
}
