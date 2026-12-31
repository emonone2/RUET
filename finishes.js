import {hallOffset} from './hall-district.js'
import {glazing} from './glazing.js'
import * as T from 'three'

// Tileable grain at several scales. Generate it once at startup so neither
// asphalt nor stone needs per-pixel fractal noise during play.
export function finishes(texture,special,lite,clock){
 let seed=4873
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function tile(size,draw){
  const m=texture(size,size,draw)
  m.wrapS=m.wrapT=T.RepeatWrapping
  m.anisotropy=lite?2:8
  return m
 }
 function cloudy(c,n,amount,freq=4){
  const stamp=document.createElement('canvas')
  stamp.width=stamp.height=freq+1
  const noise=stamp.getContext('2d'),p=noise.createImageData(freq+1,freq+1)
  for(let y=0;y<=freq;y++)for(let x=0;x<=freq;x++){
   const i=(y*(freq+1)+x)*4
   const value=x===freq?p.data[i-freq*4]:y===freq?p.data[x*4]:random()*255
   p.data[i]=p.data[i+1]=p.data[i+2]=value;p.data[i+3]=255
  }
  noise.putImageData(p,0,0)
  c.globalAlpha=amount;c.drawImage(stamp,.5,.5,freq,freq,0,0,n,n);c.globalAlpha=1
 }
 function grit(c,n,count){
  for(let j=0;j<count;j++){
   const w=random()**4*2+.6
   c.fillStyle=random()<.5?'rgba(21,15,11,.25)':'rgba(255,249,222,.29)'
   c.fillRect(random()*n,random()*n,w,w*.7)
  }
 }
 const stoneMap=tile(512,(c,n)=>{
  c.fillStyle='#faf9f6';c.fillRect(0,0,n,n)
  for(let f of [6,12,42,100,380])cloudy(c,n,.055,f)
  for(let i=0;i<450;i++){
   c.fillStyle='rgba(92,80,61,.046)'
   c.fillRect(random()*n,random()*n,random()*2+.5,random()*38)
  }
  grit(c,n,9200)
 })
 function paving(w,h,colors,stagger=true){
  return tile(512,(c,n)=>{
   c.fillStyle='#706966';c.fillRect(0,0,n,n)
   for(let y=0;y<n;y+=h)for(let j=-w;j<n;j+=w){
    const x=j+(stagger&&(y/h)%2?w/2:0)
    c.fillStyle=colors[Math.floor(random()*colors.length)]
    c.fillRect(x,y,w-1.2,h-1.2)
    c.fillStyle='#fff2d548';c.fillRect(x,y,w-2,1.3);c.fillRect(x,y+1,1,h-3)
    c.fillStyle='#190e0a39';c.fillRect(x,y+h-3,w-1,1.5);c.fillRect(x+w-3,y+2,1.4,h-4)
   }
   for(let f of [4,21,128,432])cloudy(c,n,.077,f)
   grit(c,n,20000)
  })
 }
 const clay=paving(48+16,32,['#b35a43','#a14b37','#b6593d','#bb6847','#97432d','#c16d52'])
 const path=paving(32,16,['#d9ae8b','#bb896c','#c79978','#d5aa89','#b98663'])
 const flagstone=paving(64,64,['#c98167','#ad6857','#b37060','#aa6255','#b5705c'],false)
 const granite=paving(128,64,['#e5dccb','#ece4d1','#d8cfbd','#d6cabb'],false)
 const concrete=paving(128,128,['#cabeaf','#d3c8b3','#cabca3','#c8bdab'],false)
 const grass=tile(512,(c,n)=>{
   c.fillStyle='#759434';c.fillRect(0,0,n,n)
   for(let f of [5,12,60,240])cloudy(c,n,.185,f)
   for(let i=0;i<60000;i++){
    const x=random()*n,y=random()*n
    c.strokeStyle=['#1c4807a6','#b2bf4699','#71782f99','#3362269c'][i%4]
    c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*4-2,y-1-random()*4);c.stroke()
   }
 })
 const asphalt=tile(1024,(c,n)=>{
  c.fillStyle='#716e68';c.fillRect(0,0,n,n)
  for(let f of [5,10,32,148,400,960])cloudy(c,n,f>300?.21:.093,f)
  grit(c,n,62000)
  function fracture(x,y,a,steps,width){
   c.beginPath();c.moveTo(x,y)
   const fork=[]
   for(let i=0;i<steps;i++){
    a+=random()*.98-.49
    x+=5*Math.cos(a);y+=5*Math.sin(a)
    c.lineTo(x+random()*3,y+random()*3)
    if(random()>.94&&width>1)fork.push([x,y,a+1.1])
   }
   c.strokeStyle='#211d1b4a';c.lineWidth=width;c.stroke()
   for(let p of fork)fracture(...p,12,.69)
  }
  for(let j=0;j<8;j++)fracture(n*random(),n*random(),random()*6.28,20+random()*48,1.28)
 })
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
 const mosaic=project(paving(16,16,["#eeeeeb","#c0c9cd","#c6d5d9","#e2e2de","#b7bcbc"],false),1.74)
 const render=project(stoneMap,3.8),masonry=project(clay,2.1),pavers=project(path,3.45),terrace=project(flagstone,3.1),marble=project(granite,4.5),slabs=project(concrete,4.9)
 const bark=tile(512,(c,n)=>{
  c.fillStyle='#b5a58d';c.fillRect(0,0,n,n)
  for(let i=0;i<2400;i++){
   const x=random()*n,y=random()*n-40
   c.strokeStyle=random()<.6?'#3e271d63':'#f9e8c75d';c.lineWidth=.4+random()*2.7
   c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*7-3,y+random()*36);c.lineTo(x+random()*5,y+45);c.stroke()
  }
  cloudy(c,n,.19,80);grit(c,n,27000)
  // Split bark and the fine pale lip on either side of a fissure.
  for(let i=0;i<840;i++){
   let x=random()*n,y=random()*n-61
   c.beginPath();c.moveTo(x,y)
   for(let k=0;k<8;k++){
    x+=random()*4-2;y+=1+random()*8;c.lineTo(x,y)
   }
   c.lineWidth=.4+random()*1.61;c.strokeStyle='#341f15a3';c.stroke()
   c.save();c.translate(1.6,0);c.strokeStyle='#fcead95a';c.stroke();c.restore()
  }
  for(let j=0;j<28;j++){
   const x=random()*n,y=random()*n,r=2+random()*5
   c.strokeStyle='#634230a4'
   for(let k=0;k<3;k++){c.beginPath();c.ellipse(x,y,r+k*2,r*2+k*3,.11,0,2*Math.PI);c.stroke()}
  }
 })
 const trunk=new T.CylinderGeometry(.78,1.2,1,9)
 const wood=new T.MeshLambertMaterial({map:bark})
 wood.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vMapUv.y*=max(1.,length(instanceMatrix[1].xyz)*.68);
   vMapUv.x+=fract(instanceMatrix[3].x*.169);
  `)
 }
 special.set(trunk,wood)
 // A distant skyline reflected in the tinted panes. Shading uses the actual
 // reflected sight line, including curved windows, without per-window cameras.
 const panorama=texture(2048,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#4c9bd9'],[.35,'#a3d5f9'],[.48,'#ffefd5'],[.54,'#91a883'],[1,'#6a604e']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let j=0;j<240;j++){
   c.fillStyle='#fff9eb30';c.beginPath();c.ellipse(random()*w,80+random()*151,random()*68,random()*10,0,0,Math.PI*2);c.fill()
  }
  for(let i=0;i<15;i++){
   let x=random()*w,y=162+random()*57,b=56+random()*84
   c.fillStyle=i%2?'#a99580':'#b8c0bd';c.fillRect(x,y,b,300-y)
   for(let yy=y+5;yy<300;yy+=15)for(let xx=x+6;xx<x+b-10;xx+=11){
    c.fillStyle='#526566';c.fillRect(xx,yy,7,8);c.fillStyle='#c1bcab';c.fillRect(xx+3,yy,.65,8);c.fillRect(xx-1,yy+8,9,1.25)
   }
  }
  for(let i=0;i<74;i++){
   const x=random()*w,y=166+random()*85
   c.fillStyle='#413e31';c.fillRect(x-1.7,y,3.4,312-y)
   for(let j=0;j<128;j++){
    c.fillStyle=['#344534','#466048','#273831','#546842','#67824a'][j%5]
    const u=x+random()*93-46,v=y+random()*53-26
    c.beginPath();c.arc(u,v,1+random()*3,0,Math.PI*2);c.fill()
    for(let k=0;k<11;k++)c.fillRect(u+random()*17-8,v+random()*17-8,.87+random()*2,1.51)
   }
  }
 })
 panorama.wrapS=T.RepeatWrapping
 const glass=glazing(panorama,stoneMap)
 const vehicleGlass=glazing(panorama,stoneMap,true)
 const busWindow=new T.BoxGeometry()
 special.set(busWindow,vehicleGlass)
 const windowBox=new T.BoxGeometry(),bowWindow=new T.CylinderGeometry(1,1,1,64)
 special.set(windowBox,glass);special.set(bowWindow,glass)
 const clayColors=new Set([0xad543b,0xae4931,0xa45b45,0xa64532])
 const tileColors=new Set([0xbd8c70,0xad7860,0xc89779,0xbb866e,0xd3ab8b,0xc7a480,0xb9896d,0xc8b5a2,0xd2bd9f])
 const paneColors=new Set([0x2c4450,0x41565c,0x45565a,0x354953,0x32424b,0x284550,0x284757])
 const plaster=new Set([0xf3ecda,0xebece5,0xc8d9dc,0xe6e7e1,0xd9cbb4,0xf2f1e8,0xd7d9d4,0xe3e2dd,0xd4d5cb,0xf3f2e9,0xaba69b,0x879188,0xb5b3ab,0xe7dccb,0xb3a99a,0xccbfae,0xd3c3ae])
 // Surrounding blocks are seen above and through the boundary trees.
 // Keep their repetitive shaded windows in one small, instanced print.
 const skyline=new T.BoxGeometry()
 const blocks=tile(512,(c,n)=>{
  c.fillStyle='#ddd6c8';c.fillRect(0,0,n,n)
  for(let j=0;j<5;j++){
   const x=13+100*j
   c.fillStyle='#77746d';c.fillRect(x,11,84,479)
   const sky=c.createLinearGradient(0,12,0,490)
   sky.addColorStop(0,j%2?'#3b515f':'#2e424a')
   sky.addColorStop(.48,j%2?'#829dad':'#728682')
   sky.addColorStop(1,'#445559')
   c.fillStyle=sky;c.fillRect(x+2,20,78,461)
   c.fillStyle='#baafa4';c.fillRect(x+41,11,3,483);c.fillRect(x,128,83,11)
   c.fillStyle='#efdfc9';c.fillRect(x-5,489,91,16)
  }
 })
 special.set(skyline,new T.MeshLambertMaterial({map:blocks}))
 const generic=new T.BoxGeometry(),fittings=new T.BoxGeometry()
 const detail=new T.MeshLambertMaterial()
 detail.userData.range=lite?48:80
 special.set(fittings,detail)
 function surface(c,w,h,d){
  if(c===0x638090)return skyline
  if(paneColors.has(c))return windowBox
  if(clayColors.has(c))return masonry
  if(tileColors.has(c))return pavers
  if(c===0xba5a48||c===0xb65b49)return terrace
  if(c===0xb0a397||c===0xbcae98||c===0xc4a58d)return slabs
  if(plaster.has(c)&&Math.max(w,d,h)>1)return render
  return generic
 }
 // Project small patches of moving light onto the road below tree rows.
 const gaps=tile(512,(c,n)=>{
  c.fillStyle='#fff';c.fillRect(0,0,n,n)
  for(let i=0;i<97;i++){
   const x=random()*n,y=random()*n
   c.fillStyle='rgba(0,0,0,.55)'
   for(let j=0;j<68;j++){
    let u=x+random()*72-36,v=y+random()*66-33
    const a=random()*Math.PI,r=2.3+random()*7
    for(let dx of [-n,0,n])for(let dy of [-n,0,n]){
     if(u+dx< -12||v+dy< -12||u+dx>524||v+dy>524)continue
     c.beginPath();c.ellipse(u+dx,v+dy,r,r*.58,a,0,Math.PI*2);c.fill()
    }
   }
  }
 })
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
   s.fragmentShader='varying vec3 ground; uniform float uTime; uniform sampler2D stone,gaps;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 g=ground.xz;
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
     float fieldLane=(1.-smoothstep(3.6,5.1,abs(hallX-hallAxis)))*smoothstep(-431.,-414.,g.y)*(1.-smoothstep(-254.,-247.,g.y));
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
    `:`
     vec3 grassDetail=texture2D(map,g.yx*.67).rgb;
     diffuseColor.rgb*=mix(vec3(.87,1.,.94),grassDetail*vec3(6.,4.,12.),.34);
     diffuseColor.rgb*=.37+.87*texture2D(stone,g.yx*.084).r;
     diffuseColor.rgb+=vec3(.026,.015,.003)*smoothstep(.62,.85,variation);
     float verge=1.-smoothstep(3.,5.4,lane+2.*(shoulder-.53)+1.7*(variation-.62));
     float apron=(1.-smoothstep(8.,10.,abs(g.y+146.5)))*smoothstep(59.,62.,g.x)*(1.-smoothstep(72.,75.,g.x));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.239,.173)*(.37+shoulder)*(.77+variation*.34),max(east*verge,apron)*.96);
    `}
   `)
  }
 }
 groundShading(road,true);groundShading(lawn,false)
 return {masonry,slabs,skyline,bark,panorama,generic,fittings,busWindow,vehicleGlass,surface,mosaic,marble,pavers,terrace,render,trunk,road,lawn,bowWindow,windowBox,
  walkway:new T.MeshLambertMaterial({map:path}),stoneMap,
  textured:g=>g!==generic&&g!==render}
}
