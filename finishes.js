import {hallOffset} from './hall-district.js'
import {glazing} from './glazing.js'
import * as T from 'three'
import {print} from './prints.js'
import {photo,photoCode,turfCode,onPhoto} from './greens.js'

// The surfaces of the campus. Their pictures come from paints.js.
export function finishes(special,lite,clock){
 function tile(name){
  const m=print(name)
  m.wrapS=m.wrapT=T.RepeatWrapping
  m.anisotropy=lite?2:8
  return m
 }
 const stoneMap=tile('stoneMap')
 const clay=tile('clay'),path=tile('path'),flagstone=tile('flagstone'),granite=tile('granite'),concrete=tile('concrete')
 const grass=tile('grass')
 const asphalt=tile('asphalt')
 // Surface projection on the three major axes keeps all panels at the same scale.
 function project(map,scale){
  const geo=new T.BoxGeometry(),mat=new T.MeshLambertMaterial({map})
  mat.customProgramCacheKey=()=> 'world-scale-'+scale
  mat.onBeforeCompile=s=>{
   const vary='varying vec3 wall; varying float vertical;\n'
   s.vertexShader=vary+s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 a=abs(normalize(mat3(instanceMatrix)*normal));
    vMapUv=(a.y>.707?p.xz:(a.x>a.z?p.zy:p.xy))/${scale.toFixed(2)};
    wall=p; vertical=1.-a.y;
   `)
   s.uniforms.weather={value:stoneMap}
   s.fragmentShader=vary+'uniform sampler2D weather;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float h=wall.y;
    float distanceFromBase=1.-smoothstep(.05,1.14,h);
    float streak=texture2D(weather,vec2((wall.x+wall.z)*.57,h*.037)).r;
    float pores=texture2D(weather,vMapUv*4.91).r;
    float moss=distanceFromBase*smoothstep(.03,.55,.94-streak)*vertical;
    diffuseColor.rgb*=vec3(1.17,1.17,1.17)*(.84+.23*pores);
    diffuseColor.rgb*=1.-.19*vertical*(1.-smoothstep(.31,.8,streak));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.63,.66,.54),moss);
   `)
  }
  special.set(geo,mat)
  return geo
 }
 const mosaic=project(tile('mosaic'),1.74)
 const render=project(stoneMap,3.8),masonry=project(clay,2.1),pavers=project(path,3.45),terrace=project(flagstone,3.1),marble=project(granite,4.5),slabs=project(concrete,4.9)
 const bark=tile('bark')
 const trunk=new T.CylinderGeometry(.78,1.2,1,lite?9:13)
 const wood=new T.MeshLambertMaterial({map:bark})
 // Real bark, once its picture is there, in the brown of the tree.
 onPhoto(got=>{if(got.barkN){wood.normalMap=got.barkN;wood.normalScale.set(1.5,1.5)}wood.needsUpdate=true})
 wood.onBeforeCompile=s=>{
  s.uniforms.real=photo.real;s.uniforms.photoBark=photo.bark
  s.fragmentShader='uniform float real;uniform sampler2D photoBark;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec4 sampledDiffuseColor=texture2D(map,vMapUv);if(real>.5)sampledDiffuseColor.rgb=texture2D(map,vec2(.5),12.).rgb*texture2D(photoBark,vMapUv*vec2(2.,1.15)).rgb*4.3;
   diffuseColor*=sampledDiffuseColor;`)
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vMapUv.y*=max(1.,length(instanceMatrix[1].xyz)*.68);
   vMapUv.x+=fract(instanceMatrix[3].x*.169);
   #ifdef USE_NORMALMAP
    vNormalMapUv=vMapUv*vec2(2.,1.15);
   #endif
  `)
 }
 special.set(trunk,wood)
 const glass=glazing(stoneMap),vehicleGlass=glazing(stoneMap,true)
 const busWindow=new T.BoxGeometry()
 special.set(busWindow,vehicleGlass)
 const windowBox=new T.BoxGeometry(),bowWindow=new T.CylinderGeometry(1,1,1,64)
 special.set(windowBox,glass);special.set(bowWindow,glass)
 const clayColors=new Set([0xad543b,0xae4931,0xa45b45,0xa64532])
 const tileColors=new Set([0xbd8c70,0xad7860,0xc89779,0xbb866e,0xd3ab8b,0xc7a480,0xb9896d,0xc8b5a2,0xd2bd9f])
 const paneColors=new Set([0x2c4450,0x41565c,0x45565a,0x354953,0x32424b,0x284550,0x284757])
 // Colours of window panes that are also used for other parts: only a flat
 // box of the size of a window is taken for glass.
 const paneLike=new Map([[0x343b3c,.9]]);for(const c of [0x34414a,0x24343b,0x31444c,0x3b5a66,0x27414b,0x33454f,0x302e32,0x46505a,0x354857,0x394653,0x274469,0x23292c,0x253b47,0x4d6470])paneLike.set(c,.55)
 const flat=(c,...s)=>{const least=paneLike.get(c);if(!least)return false;s.sort((a,b)=>a-b);return s[0]<.37&&s[1]>=least}
 const plaster=new Set([0xf3ecda,0xebece5,0xc8d9dc,0xe6e7e1,0xd9cbb4,0xf2f1e8,0xd7d9d4,0xe3e2dd,0xd4d5cb,0xf3f2e9,0xaba69b,0x879188,0xb5b3ab,0xe7dccb,0xb3a99a,0xccbfae,0xd3c3ae])
 // Surrounding blocks are seen above and through the boundary trees.
 // Keep their repetitive shaded windows in one small, instanced print.
 const skyline=new T.BoxGeometry()
 const blocks=tile('blocks')
 special.set(skyline,new T.MeshLambertMaterial({map:blocks}))
 const generic=new T.BoxGeometry(),fittings=new T.BoxGeometry()
 const detail=new T.MeshLambertMaterial()
 detail.userData.range=lite?48:80
 special.set(fittings,detail)
 function surface(c,w,h,d){
  if(c===0x638090)return skyline
  if(paneColors.has(c)||flat(c,w,h,d))return windowBox
  if(clayColors.has(c))return masonry
  if(tileColors.has(c))return pavers
  if(c===0xba5a48||c===0xb65b49)return terrace
  if(c===0xb0a397||c===0xbcae98||c===0xc4a58d)return slabs
  if(plaster.has(c)&&Math.max(w,d,h)>1)return render
  return generic
 }
 // Project small patches of moving light onto the road below tree rows.
 const gaps=tile('gaps')
 const road=new T.MeshLambertMaterial({map:asphalt})
 const lawn=new T.MeshLambertMaterial({map:grass})
 function groundShading(mat,street){
  mat.customProgramCacheKey=()=>street?'avenue':'grass'
  mat.onBeforeCompile=s=>{
   s.uniforms.uTime=clock;s.uniforms.stone={value:stoneMap};s.uniforms.gaps={value:gaps}
   if(street){
    s.vertexShader='attribute vec4 laneData; varying vec4 roadCoord;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     roadCoord=laneData;`)
    s.uniforms.asphaltDetail={value:asphalt}
    s.fragmentShader='uniform sampler2D asphaltDetail; varying vec4 roadCoord;\n'+s.fragmentShader
   }
   s.vertexShader='varying vec3 ground;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    ground=(modelMatrix*vec4(position,1.)).xyz;
   `)
   s.uniforms.real=photo.real;s.uniforms.photoGround=street?photo.road:photo.turf;if(street)s.uniforms.photoBump=photo.roadN
   s.fragmentShader='varying vec3 ground; uniform float uTime; uniform sampler2D stone,gaps,photoGround'+(street?',photoBump':'')+';float pick=0.,tar=0.;\n'+photoCode+s.fragmentShader.replace('#include <normal_fragment_maps>',street&&!lite?`#include <normal_fragment_maps>
    if(real>.5){vec2 b=bump2(photoBump,ground.xz,3.,pick)*.8*(1.-.6*tar);normal=normalize(normal+(viewMatrix*vec4(b.x,0.,b.y,0.)).xyz);}`:'#include <normal_fragment_maps>').replace('#include <map_fragment>',`
    vec2 g=ground.xz;
    vec4 sampledDiffuseColor=texture2D(map,vMapUv);pick=smoothstep(.55,.85,texture2D(stone,g*.027).r);
    if(real>.5)sampledDiffuseColor.rgb=texture2D(map,vec2(.5),12.).rgb*photo2(photoGround,g,${street?'3.':'2.1'},pick);
    diffuseColor*=sampledDiffuseColor;
    float variation=texture2D(stone,g*.042).r;
    diffuseColor.rgb*=clamp(variation*1.75-.28,.59,1.23);
    float lane=abs(g.x-58.-clamp((g.y+211.)/42.,-1.,0.)*4.);
    float east=smoothstep(-254.,-248.,g.y)*(1.-smoothstep(-88.,-80.,g.y));
    float shoulder=texture2D(stone,g*.28).r;
    ${street?`
     float v=abs(g.x);
     float track=min(min(abs(v-3.2),abs(v-5.05)),abs(v-7.45));
     // Worn concrete covers the whole forecourt and fades out along the west road.
     float mouth=smoothstep(-24.,-8.,g.y)*step(v,20.);
     float across=mix(step(v,9.1),1.-smoothstep(7.,13.,v),step(g.x,0.));
     float entrance=step(-41.,g.y)*(1.-smoothstep(4.7,6.9,g.y))*max(across,mouth);
     float grit=texture2D(stone,g.yx*.12).r;
     float dust=smoothstep(7.3,9.,v+grit-.71)*(1.-smoothstep(9.,11.5,v))*entrance;
     diffuseColor.rgb*=1.-.14*(1.-smoothstep(.04,.74,track))*entrance;
     diffuseColor.rgb+=vec3(.112,.077,.042)*dust;
     float cseLane=smoothstep(48.,66.,g.x)*(1.-smoothstep(1.75,3.2,abs(g.y+82.)));
     float pondLane=(1.-smoothstep(3.,4.,v))*smoothstep(-208.,-164.,g.y)*(1.-smoothstep(-130.,-106.,g.y));
     float approach=smoothstep(-169.,-165.,g.y)*(1.-smoothstep(-153.,-150.,g.y))*smoothstep(1.,5.,g.x)*(1.-smoothstep(22.,27.,g.x));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.386,.345)*(.42+.82*grit),approach*.82);
     diffuseColor.rgb+=(vec3(.22,.159,.108)*cseLane+vec3(.167,.132,.101)*pondLane)*(.44+grit);
     float hallX=g.x-(${hallOffset.toFixed(1)});
     float hallAxis=9.+5.*smoothstep(-299.,-283.,g.y);
     float fieldLane=(1.-smoothstep(3.6,5.1,abs(hallX-hallAxis)))*smoothstep(-519.,-512.,g.y)*(1.-smoothstep(-254.,-247.,g.y));
     // The drive beside Administration carries the same sand off the avenue.
     float front=(1.-smoothstep(3.7,4.4,abs(g.y+91.)))*step(g.x,-3.)*smoothstep(-22.,-17.,g.x);
     front=max(front,step(g.x,-3.)*step(-8.6,g.x)*step(g.y,-89.)*smoothstep(-112.,-109.5,g.y));
     float site=max(front,(1.-smoothstep(3.4,5.,abs(g.x)))*smoothstep(-147.,-124.,g.y)*(1.-smoothstep(-81.,-70.,g.y)));
     float eastBend=smoothstep(31.,43.,g.x)*(1.-smoothstep(55.,61.,g.x))*smoothstep(-75.,-68.,g.y)*(1.-smoothstep(-44.,-38.,g.y));
     float sand=max(max(site,eastBend),smoothstep(11.,18.,hallX)*(1.-smoothstep(31.,41.,hallX))*(1.-smoothstep(2.,3.6,abs(g.y+305.))));
     diffuseColor.rgb+=sand*vec3(.26,.192,.145)*(.58+grit*.92);
     float drive=max(front,step(-261.,g.y)*(1.-smoothstep(-42.,-12.,g.y))*(1.-smoothstep(3.65,4.54,v)));
     float wear=max(max(fieldLane,sand),max(drive,entrance));
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.51+vec3(.32,.265,.224)*(.53+.68*grit),.83*wear);
     // Hall Road is old pale concrete, a little sandy at the edges.
     float hallSlab=fieldLane*(1.-smoothstep(3.3,3.75,abs(hallX-hallAxis)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.455,.41)*(.66+.5*grit)+vec3(.05,.035,.015)*smoothstep(2.,3.5,abs(hallX-hallAxis)),.8*hallSlab);
     float driveway=smoothstep(-69.,-57.,g.y)*(1.-smoothstep(-35.,-17.,g.y))*(1.-smoothstep(7.,12.,v));
     diffuseColor.rgb+=driveway*vec3(.145,.078,.037)*smoothstep(.51,.87,grit);
     float edge=smoothstep(1.61,2.65,lane+.63*(shoulder-.55));
     vec3 chalk=vec3(.425,.368,.33)*(.58+.76*grit);
     vec3 earth=vec3(.334,.231,.151)*(.33+shoulder);
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(chalk,earth,edge),east*(1.-smoothstep(2.5,3.6,lane))*.83);
     // Red earth from the office bend to Academic 5, then pale concrete.
     float westLane=abs(g.x+75.);
     float clayMask=(1.-smoothstep(2.5,4.,westLane))*smoothstep(-79.,-69.,g.y)*(1.-smoothstep(-43.,-39.,g.y));
     vec3 clay=vec3(.45,.198,.108)*(.48+.66*shoulder);
     diffuseColor.rgb=mix(diffuseColor.rgb,clay,clayMask*.91);
     float avenue=(1.-smoothstep(8.,10.,abs(g.x+82.)))*smoothstep(-187.,-180.,g.y)*(1.-smoothstep(-94.,-84.,g.y));
     float garden=smoothstep(-177.,-164.,g.y)*(1.-smoothstep(-123.,-109.,g.y));
     float access=max(1.-smoothstep(1.9,2.5,abs(g.y+132.)),1.-smoothstep(1.9,2.5,abs(g.y+156.)));
     float grassEdge=smoothstep(6.25,8.85,abs(g.x+82.)+1.35*(shoulder-.6))*garden*(1.-access);
     vec3 vergeGrass=vec3(.136,.18,.045)*(.21+grit*shoulder*1.7);
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(chalk,vergeGrass,grassEdge),avenue*.84);
     float quad=smoothstep(58.,63.,g.x)*(1.-smoothstep(89.,91.,g.x))*(1.-smoothstep(4.9,6.,abs(g.y+146.5)));
     float spur=smoothstep(31.,39.,g.x)*(1.-smoothstep(2.,3.,abs(g.y+133.)));
     vec3 dustLane=vec3(.37,.315,.273)*(.57+grit*.93);
     diffuseColor.rgb=mix(diffuseColor.rgb,dustLane,.91*max(quad,spur));
     diffuseColor.rgb+=vec3(.128,.104,.084)*east*(1.-smoothstep(2.24,2.63,lane));
     float breeze=.008*sin(uTime*1.08+g.y*.72+g.x*.36)+.004*sin(uTime*2.16+g.x);
     float lightGap=texture2D(gaps,g*.108+vec2(breeze,breeze*.69)).r;
     float canopy=texture2D(stone,g*.083).r;
     float treeLine=max(entrance*smoothstep(2.,7.6,abs(g.x-1.85)),step(g.y,-89.)*step(-247.,g.y));
     float shade=max(treeLine,fieldLane)*smoothstep(.62,.79,canopy);
     diffuseColor.rgb*=1.-shade*(.37-.56*lightGap);
     diffuseColor.rgb+=vec3(.054,.044,.022)*shade*lightGap;
     // Local coordinates turn with each lane. Fade ruts out before the
     // intersection so the world-aligned aggregate crosses it continuously.
     float lengthMask=smoothstep(.15,2.7,roadCoord.w-abs(roadCoord.z));
     float lateral=abs(roadCoord.x)+.18*(variation-.69);
     float border=roadCoord.y-lateral;
     float tyre=min(abs(lateral-.84),abs(lateral-2.22));
     float coarse=texture2D(stone,g*1.48).r;
     float gravel=texture2D(asphaltDetail,g*.414).r;
     float verge=1.-smoothstep(.01,.97,border+.46*(coarse-.7));
     float rut=1.-smoothstep(.06,.46,tyre+grit*.18);
     diffuseColor.rgb*=.73+.26*coarse+.48*gravel;
     diffuseColor.rgb*=1.-rut*lengthMask*.094;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.28,.18)*(.46+coarse*.61),verge*lengthMask*.49);
     diffuseColor.rgb*=1.-.24*lengthMask*(1.-smoothstep(0.,.169,border));
     // Mended squares of newer asphalt, and cracks that were closed with tar.
     if(real>.5){
      vec2 rc=floor(g/vec2(5.5,7.)),rf=g-(rc+.5)*vec2(5.5,7.);float rough=(coarse-.7)*.16;
      vec2 q=abs(rf-vec2(chance(rc+11.)-.5,chance(rc+13.)-.5)*2.6)-vec2(.3+.8*chance(rc+3.),.3+1.1*chance(rc+7.));float d=max(q.x,q.y)+rough,mended=step(chance(rc),.17);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.71,.74),mended*(1.-smoothstep(-.02,.025,d)));
      diffuseColor.rgb*=1.-.4*mended*(1.-smoothstep(.0,.04,abs(d)));
      float where=smoothstep(.56,.68,texture2D(stone,g*.0113+.4).r)*smoothstep(.45,.58,texture2D(stone,g.yx*.083+.2).r);
      if(where>.01&&distance(ground,cameraPosition)<60.){vec2 cp=g*.33,ce=vec2(.05,0.);float cm=wander(cp),slope=length(vec2(wander(cp+ce.xy)-cm,wander(cp+ce.yx)-cm))*20.;
      float line=abs(cm+.13*wander(g*2.3)+.06*wander(g*9.)-.6)/max(slope,.25);
      tar=where*(1.-smoothstep(.004,.0095,line));diffuseColor.rgb*=1.-.56*tar;}
      float stain=smoothstep(.72,.86,texture2D(stone,g*.061+.7).r)*.3;diffuseColor.rgb*=1.-stain;
     }
    `:`
     vec3 grassDetail=texture2D(map,g.yx*.67,real*12.).rgb;
     diffuseColor.rgb*=mix(vec3(.87,1.,.94),grassDetail*vec3(6.,4.,12.),.34);
     diffuseColor.rgb*=.37+.87*texture2D(stone,g.yx*.084).r;
     diffuseColor.rgb+=vec3(.026,.015,.003)*smoothstep(.62,.85,variation);
     float verge=1.-smoothstep(3.,5.4,lane+2.*(shoulder-.53)+1.7*(variation-.62));
     float apron=(1.-smoothstep(8.,10.,abs(g.y+146.5)))*smoothstep(59.,62.,g.x)*(1.-smoothstep(72.,75.,g.x));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.239,.173)*(.37+shoulder)*(.77+variation*.34),max(east*verge,apron)*.96);
     diffuseColor.rgb*=mix(1.,under(g),real*(1.-max(east*verge,apron)));
    `}
   `)
  }
 }
 groundShading(road,true);groundShading(lawn,false)
 const pits={value:Array.from({length:20},()=>new T.Vector4())}
 // The mown grass of the central field, laid in flat boxes.
 const turf=new T.BoxGeometry(),field=new T.MeshLambertMaterial({name:'Field turf'})
 field.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{real:photo.real,photoGround:photo.turf,stone:{value:stoneMap},painted:{value:grass},pits})
  s.vertexShader='varying vec3 ground;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ground=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 ground;uniform sampler2D stone,photoGround,painted;uniform vec4 pits[20];\n'+photoCode+turfCode+s.fragmentShader.replace('#include <color_fragment>',`
   vec2 g=ground.xz;for(int i=0;i<20;i++){if(pits[i].w<=0.)break;if(distance(g,pits[i].xy)<pits[i].z)discard;}
   float pick=smoothstep(.55,.85,texture2D(stone,g*.027).r);vec3 fine=real>.5?photo2(photoGround,g,2.1,pick):texture2D(painted,g/3.).rgb/vec3(.178,.296,.034);
   diffuseColor.rgb=turfTone(stone,g,1.)*mix(vec3(1.),fine,.85)*mix(1.,under(g),real);`)
 }
 special.set(turf,field)
 // Trodden sand and soil.
 function earthen(mat,size=2.4){
  const before=mat.onBeforeCompile
  mat.onBeforeCompile=(s,r)=>{
   before.call(mat,s,r);s.uniforms.real=photo.real;s.uniforms.photoGround=photo.sand;s.uniforms.photoBump=photo.sandN;s.uniforms.stoneAt={value:stoneMap}
   s.vertexShader='varying vec2 earthAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n earthAt=(modelMatrix*vec4(position,1.)).xz;')
   s.fragmentShader='varying vec2 earthAt;uniform sampler2D photoGround,photoBump,stoneAt;float pick=0.;\n'+photoCode+s.fragmentShader.replace('#include <map_fragment>',`
    vec4 sampledDiffuseColor=texture2D(map,vMapUv);pick=smoothstep(.55,.85,texture2D(stoneAt,earthAt*.06).r);
    if(real>.5)sampledDiffuseColor.rgb=mix(sampledDiffuseColor.rgb,texture2D(map,vec2(.5),12.).rgb,.6)*photo2(photoGround,earthAt,${size.toFixed(1)},pick);
    diffuseColor*=sampledDiffuseColor;`).replace('#include <normal_fragment_maps>',lite?'#include <normal_fragment_maps>':`#include <normal_fragment_maps>
    if(real>.5){vec2 b=bump2(photoBump,earthAt,${size.toFixed(1)},pick);normal=normalize(normal+(viewMatrix*vec4(b.x,0.,b.y,0.)).xyz);}`)
  }
  mat.customProgramCacheKey=()=>'earthen'+size;return mat
 }
 // Bomb pits are left out of the lawn and the roads (see breach.js).
 function pitted(mat){
  const before=mat.onBeforeCompile,key=mat.customProgramCacheKey.call(mat)
  mat.customProgramCacheKey=()=>key.length<40?key+'pits':'pits'
  mat.onBeforeCompile=(s,r)=>{
   before.call(mat,s,r);s.uniforms.pits=pits
   s.vertexShader='varying vec2 pitAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pitAt=(modelMatrix*vec4(position,1.)).xz;')
   s.fragmentShader='varying vec2 pitAt; uniform vec4 pits[20];\n'+s.fragmentShader.replace('void main() {','void main() {\n for(int i=0;i<20;i++){if(pits[i].w<=0.)break;if(distance(pitAt,pits[i].xy)<pits[i].z)discard;}')
  }
  return mat
 }
 pitted(road);pitted(lawn)
 return {pits,pitted,turf,earthen,masonry,slabs,skyline,bark,generic,fittings,busWindow,vehicleGlass,surface,mosaic,marble,pavers,terrace,render,trunk,road,lawn,bowWindow,windowBox,
  walkway:pitted(new T.MeshLambertMaterial({map:path})),stoneMap,
  textured:g=>g!==generic&&g!==render}
}
