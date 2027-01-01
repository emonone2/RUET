import {hallX,westEdge,boundary} from './hall-district.js'
import {archX,archZ,archPoint,towerPlant,inGroveCourt,inPark,keepClear,openStrip,inSouthGrove,westRoad,westLawn} from './arch-site.js'
import {inYard} from './tin-fence.js'
import {median} from './gate-walk.js'
import {courtTreeBase} from './low-cg.js'
import {foliage} from './foliage.js'
import * as T from 'three'
import {cmeTrees,labTrees,bankTrees,soilTrees,lawnTrees,officeTrees,garageTrees,inGarageYard,onAdminDrive,onTowerApron,onOfficeDrive,civilWalk,studio,ziaHall,ceLab,eee,pond,parkingTrees,court,buildings,formerBlocks,roads,formerRoads,newRoads,inCentralField,sportsCentre,fittingShop,views} from './layout.js'
import {inHallNorth,hallPlants} from './hall-north.js'
import {nearAdda,addaGarden,underCanopy} from './charu-adda.js'
const {PI,sin,cos,hypot}=Math

export function plant(kit){
 const {leaf,stone,shadeSpots,texture,special,lite,finish}=kit
 let {rand,pick,add,rod,block}=kit
 const {tuft:spray,frond,grass}=foliage(kit)
 const wood=(color,a,b,r)=>rod(color,a,b,r,finish.trunk)
 const crown=new T.SphereGeometry(1,9,7)
 const v=crown.attributes.position
 for(let i=0;i<v.count;i++){
  const a=v.getX(i),b=v.getY(i),c=v.getZ(i)
  const d=1+sin(6*a+4*c)*cos(4*b+7*a)*.21+sin(12*c+6*b)*.08
  v.setXYZ(i,d*a,b*d,c*d)
 }
 crown.computeVertexNormals()
 // Small leaf clusters break the silhouette at the edge of the canopy.
 // Keep six seeded draws per leaf so later tree locations stay fixed.
 const leafTexture=texture(512,512,c=>{
   for(let i=0;i<4800;i++){
    const x=rand()*512,y=rand()*512
    const shade=pick(['#7a886d','#c7d3b5','#b7c3aa','#a6b28d','#959f80','#e7f2ca'])
    const l=3+rand()*10,w=1.4+rand()*3.3,angle=rand()*PI
    c.save();c.translate(x,y);c.rotate(angle)
    c.fillStyle=shade
    c.beginPath();c.moveTo(-l,0);c.quadraticCurveTo(.6*l,-2*w,l,0)
    c.quadraticCurveTo(-.6*l,2*w,-l,0);c.fill()
    c.fillStyle='#2e443455';c.beginPath();c.moveTo(-l,0)
    c.quadraticCurveTo(-.6*l,2*w,l,0);c.fill()
    c.restore()
   }
 })
 const canopy=new T.MeshLambertMaterial({map:leafTexture,alphaTest:.42})
 canopy.userData.canopy=true
 canopy.onBeforeCompile=s=>{
  s.vertexShader='varying float leafLight;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   leafLight=smoothstep(-.87,.87,position.y);
  `)
  s.fragmentShader='varying float leafLight;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   diffuseColor.rgb*=mix(vec3(.59,.71,.78),vec3(1.38,1.34,1.07),leafLight);
  `)
 }
 special.set(crown,canopy)
 // A cupped five-petal blossom for beds and flowering shrubs.
 const petals=[],indices=[]
 for(let j=0;j<5;j++){
  const a=j*PI*.4
  for(const [r,w,h] of [[.06,0,0],[.51,-.38,.19],[1,-.34,.44],[1.09,.13,.39],[.81,.43,.34],[.49,.38,.18]]){
   petals.push(r*cos(a)-w*sin(a),h,r*sin(a)+w*cos(a))
  }
  for(let i=1;i<5;i++)indices.push(j*6,j*6+i+1,j*6+i)
 }
 const blossom=new T.BufferGeometry()
 blossom.setAttribute('position',new T.Float32BufferAttribute(petals,3))
 blossom.setIndex(indices);blossom.computeVertexNormals()
 const petalMaterial=new T.MeshLambertMaterial({side:T.DoubleSide})
 petalMaterial.userData.range=48;special.set(blossom,petalMaterial)
 function bloom(c,x,y,z,rx,ry){
  add(blossom,c,x,y,z,.122,.127,.122,rx,ry)
  add(stone,0xffba3c,x,y+.013,z,.039,.04,.039)
 }
 // Cleared plants draw nothing but use up the same random numbers, so the
 // trees around them do not move.
 function unseen(place){
  const live=[add,rod,block],n=shadeSpots.length
  add=rod=block=()=>{}
  place();shadeSpots.length=n;[add,rod,block]=live
 }
 // The central field, Charu Adda and the two buildings beside it stay clear.
 const onPlot=(x,z,{x:a,z:b,w,d},m)=>Math.abs(x-a)<w/2+m&&Math.abs(z-b)<d/2+m
 const bare=(x,z,m=2.4)=>inGarageYard(x,z,m)||onAdminDrive(x,z,Math.min(m,.4))||onTowerApron(x,z,Math.min(m,1.1))||onOfficeDrive(x,z,Math.min(m,.6))||inCentralField(x,z,m/2)||nearAdda(x,z)||inHallNorth(x,z)||onPlot(x,z,sportsCentre,m)&&z<-311||onPlot(x,z,fittingShop,m+.6)
 const clearing=(plant,m)=>(x,z,...rest)=>bare(x,z,m)?unseen(()=>plant(x,z,...rest)):plant(x,z,...rest)
 const tree=clearing(growTree),palm=clearing(growPalm),pine=clearing(growPine),hedge=clearing(growHedge,.4),shrub=clearing(growShrub,.4)
 function growTree(x,z,size=1,kind='shade'){
  const gold=kind==='gold',painted=gold||kind==='whitewash'
  const lean=kind==='whitewash'?2.42:gold?-.72:0
  const far=kind==='far',flower=kind==='flower',marked=kind==='marked'||kind==='court'||painted
  const h=(6.8+rand()*2.64)*size,dx=gold?-1.39:(rand()-.5)*1.45
  const bark=pick([0x897561,0x9c8064,0x857665,0x846951]),joints=far?4:7
  const hue=rand()*.065+(marked?.268:.226)
  if(kind==='court')shadeSpots.push([x,z,4.86,5.27])
  else shadeSpots.push([x,z,1.65*h,1.53*h])
  if(kind!=='court')wood(bark,[x,0,z],[x+dx*.42,h*.47,z],h*(marked?.029:.041))
  wood(bark,[x+dx*.42,h*.46,z],[x+dx,h*.97,z],h*(marked?.019:.026))
  if(kind==='court'){
   courtTreeBase(kit,x,z,dx,h,bark)
  }else if(marked){
   const foot=y=>[x+dx*.42*y/(h*.47),y,z]
   rod(0xede1d2,foot(.026),foot(.869),h*.035)
   rod(gold?0x93312c:0x3679b8,foot(.862),foot(.989),h*.0353)
   if(kind==='whitewash')rod(0x262426,foot(.016),foot(.66),h*.0355)
   if(x>60&&!painted){
    const a=x+dx*.42*1.74/(h*.47)
    kit.box(0xe9e0b8,a,1.72,z+h*.031,.469,.357,.036)
    kit.label(a,1.73,z+h*.031+.022,.422,.115,'রুয়েট')
   }
  }
  if(!far){
   const width=kind==='court'?.84:h*(marked?.065:.082)
   block(x,z,width,width,h*.73)
   if(kind!=='court')for(let j=0;j<5;j++){
    const a=j*PI*.4+h
    wood(bark,[x+cos(a)*h*.08,-.03,z+sin(a)*h*.08],[x,h*(marked?.04:.091),z],h*.011)
   }
  }
  for(let j=0;j<joints;j++){
   const a=j*2.4,r=j*h*.53/joints,xx=x+dx+r*cos(a)
   const zz=z+r*sin(a)+lean,yy=h*(1.14-.34*j/joints)
   const scale=h*(.266+.087*rand())*(marked?.71:1),l=.23+.092*rand()+.066*(1-j/joints)
   const color=new T.Color().setHSL(hue,marked?.335:.4,l,T.SRGBColorSpace)
   if(!far){
    const elbow=[x+dx*.65+r*.54*cos(a),yy*.68,z+r*.54*sin(a)+lean*.72]
    wood(bark,[x+dx*.33,h*.34,z],elbow,h*(marked?.014:.02))
    wood(bark,elbow,[xx,yy,zz],h*(marked?.009:.013))
   }
   if(marked){
    // Smaller offshoots under the crown break up its silhouette against the sky.
    const fork=[x+dx*.66+r*.52*cos(a),yy*.68,z+r*.52*sin(a)+lean*.72]
    for(let k=-1;k<2;k++){
     const theta=a+k*.86
     const end=[fork[0]+h*.238*cos(theta),yy*(.76+.076*sin(a+k)),fork[2]+h*.238*sin(theta)]
     wood(bark,fork,end,h*.008)
     for(let m=-1;m<=1;m++){
      const t=theta+.82*m,tip=[end[0]+h*.119*cos(t),end[1]+.45*sin(3*t),end[2]+h*.119*sin(t)]
      wood(bark,end,tip,h*.0035)
      const c=new T.Color().setHSL(hue,.34,.36+.07*cos(3*t),T.SRGBColorSpace)
      add(spray,c,...tip,h*.193,h*.217,h*.14,.48*cos(t),PI/2-t,theta+m)
     }
    }
   }
   add(crown,color.multiplyScalar(far?1.55:1.78),xx,yy,zz,scale*.96,scale*.69,scale*.91,rand()*.25,a)
   if(far){
    wood(bark,[x+dx*.29,h*.36,z],[xx,yy,zz],h*.018)
    for(let k=0;k<5;k++){
     const t=a+k*PI*.4
     add(spray,color,xx+scale*.86*cos(t),yy+scale*.55*sin(t*3),zz+scale*.86*sin(t),scale*1.65,scale*1.34,scale,-.3,PI/2-t,t)
    }
   }else for(let k=0;k<(lite?9:14);k++){
    const angle=k*2.4+a,dy=rand()*1.46-.76
    const tint=new T.Color().setHSL(hue-.02,marked?.35:.41,.421+dy*.148,T.SRGBColorSpace)
    add(spray,tint,xx+scale*.89*cos(angle),yy+scale*dy,zz+scale*.89*sin(angle),scale*1.62,scale*1.28,scale*.97,-dy,PI/2-angle,rand()*3)
    if(gold&&k%2===0)for(let bud=0;bud<6;bud++){
     const bx=xx+scale*cos(angle)+.13*sin(bud*4),bz=zz+scale*sin(angle)+.17*cos(bud*4)
     add(stone,bud%2?0xffc42f:0xffeb48,bx,yy+scale*dy-bud*.066,bz,.094,.092,.086,angle,bud)
    }
    if(flower&&k%3===0)for(let bud=0;bud<6;bud++)
     add(stone,pick([0xe64c20,0xff7126,0xd33321]),xx+scale*1.02*cos(angle)+rand()*.62,yy+scale*.19+rand()*.49,zz+scale*sin(angle)+rand()*.61,.142,.108,.134,rand(),angle)
   }
  }
 }
 function growPalm(x,z,h,scale=1){
  const lean=rand()-.5
  wood(0x947859,[x,0,z],[x+lean,h,z],.185*scale);block(x,z,.39,.39,h)
  shadeSpots.push([x,z,4,4])
  for(let j=0;j<15;j++){
   const a=j*2.4,span=3.1+rand()*1.82,c=pick([0x458338,0x649034,0x84a935,0x3e7739])
   const q=new T.Quaternion().setFromEuler(new T.Euler(.15*sin(a),-a,.35-.042*j,'YXZ'))
   add(frond,c,x+lean,h,z,span,span*(.6+rand()*.4),1.6,q)
  }
  for(let i=1;i<15;i++)add(kit.cyl,0x967952,x+lean*i/15,h*i/15,z,(.236-i*.004)*scale,.059*scale,(.236-i*.004)*scale)
  for(let i=0;i<4;i++)add(leaf,0x997732,x+lean+.32*cos(i*2),h-.4,z+.32*sin(i*2),.21,.25,.2)
 }
 function growPine(x,z,h){
  const tilt=z===-49.35?1.31:0
  wood(0x795e46,[x,0,z],[x+tilt,h*.921,z],.14);block(x,z,.29,.29,h)
  for(let i=0;i<12;i++){
   let r=(1-i/13)*h*.144
   const dx=x+tilt*(.26+i*.062),y=h*(.26+i*.062)
   add(crown,0x2f6637,dx,y,z,r*.8,h*.084,r*.8,0,i*.8)
   for(let j=0;j<7;j++){
    const a=j*2.4+i
    add(spray,i%2?0x326231:0x537f42,dx+.63*r*cos(a),y,z+.63*r*sin(a),1.31*r,r*.89,.65,.6,PI/2-a,0)
   }
  }
 }
 function growHedge(x,z,n,dx,dz,flower=false){
  for(let i=0;i<n;i++){
   const xx=x+dx*i,zz=z+dz*i,h=.56+rand()*.23
   add(crown,pick([0x62872b,0x8b9e2d,0x638d35]),xx,h*.64,zz,.65,h*.7,.65,rand(),rand())
   for(let j=0;j<6;j++){
    const a=j*2.4
    add(spray,pick([0x64933a,0x96aa39,0x508435]),xx+.42*cos(a),h*(.48+.51*rand()),zz+.42*sin(a),1.13,.87,.7,-rand()*.8,PI/2-a,a)
   }
   if(flower)for(let j=0;j<5;j++)bloom(pick([0xd6225d,0xfe557a,0xff9f32]),xx+rand()-.5,h*1.25,zz+rand()-.5,.32+j*.31,i*.79+j)
  }
 }
 for(let side of [-1,1]){
   // End the grass before the benches and the turn into the west drive.
   grass(side>0?10.99:-18.7,side>0?-18.6:-4,side>0?29:49,0,side>0?-.73:-.58)
   grass(side>0?12:-19.7,side>0?-18.86:-5,side>0?26:44,0,side>0?-.77:-.62)
   for(let i=0;i<172;i++){
    const z=-85-i*.94
    if(side>0&&z< -124&&z> -165||[-133,-161,-165,-184,-202,-225].some(b=>Math.abs(b-z)<3.9))continue
    const x=58+Math.min(0,z+211)*4/42
    grass(x+side*(3.9+.75*sin(i)),z,1,0,0)
   }
   for(let i=0;i<204;i++){
    const z=-89-i*.78
    const junctions=side>0?[-133,-153.8,-164.7,-189,-225]:[-119,pond.z,-193]
    if(junctions.some(v=>Math.abs(v-z)<=3.25))continue
    // Leave the turn clear and put this strip between the path and lab.
    if(side>0&&z< -176.2&&z> -187)grass(7.32,-179.73+(z+176.2)*.64,1,0,0)
    // Tufts on the paved corner by the tower grow behind its fence instead.
    else if(side<0&&z>-109)grass(-8.1,z>-97?-194-z:z,1,0,0)
    else grass(5.17*side,z,1,0,0)
   }
   grass(36+side*6,-16,10,0,-.77)
   grass(36+side*11,-5,18,0,-.77)
   grass(55,-51+side*10,6,.65,0)
 }
 for(let i=0;i<48;i++){
   const a=i*PI/24
   if(cos(a)>.97)continue
   grass(pond.x+(pond.rx+.6)*cos(a),pond.z+(pond.rz+.6)*sin(a),5,-sin(a)*.57,cos(a)*.63)
 }
 // Entrance canopy, canteen lawn, auditorium garden.
 for(let [x,z,h] of [[-19,3,1.5],[22,2,1.34],[-26,-8,1.38],[-36,-5,1.27],[-36,-17,1.12],[-29,-29,1.43],[-36.92,-53,1.18],[54,-29,1],[57,-6,1.45],[90,-6,1.3],[-15,25,1.4],[25,28,1.35]])tree(x,z,h)
 for(let side of [-1,1]){
  for(let z of [-8,-19,-31,-36])if(side===1||z!==-36){
   const x=side*(11.46+rand()),h=(z===-8?.98:1.24)+rand()*.16
   if(side>0&&z===-8)tree(...court.trees[0],h,'court')
   else if(side<0&&z!==-36)tree(x+median.shift,z===-8?-8.5:z,h,'marked')
   else tree(x,z,h,'marked')
  }
  if(side===1){
   hedge(10.93,-4.28,8,.73,0)
   for(let z of [-22,-31])hedge(11,z,8,0,-.79)
  }
  // The gate walls take the place of the first few plants.
  const n=side<0?2:4
  unseen(()=>hedge(side*16,1.34,n,side*.83,0));hedge(side*(16+.83*n),1.34,77-n,side*.83,0)
 }
 for(let [x,z,h] of [[17.2,-2.39,12],[22.1,-3.83,9.6],[-20.2,-4,11.6],[22,-35.4,10.6],[52,-28,11],[52,-17,8],[93,-29,12],[5,-239,13],[5,-222,11],[-13,-218,12],[-27,-214,13],[-23,-205,12]])palm(x,z,h)
 for(let a of [-1,1]){
  hedge(53,-51+1.1*a,2,0,a*.72,true)
  hedge(56,-51+7*a,5,0,.53*a,true)
  pine(55,-51+a*10,7)

  for(let z of [a<0?-92:-89,-114,-137,-166,-202,-231])tree(a*5.65,z===-166?-169:z,1.04,z===-166||z===-231?'marked':'shade')
 }
 pine(53,-49.35,9.1)
 for(let x of [-37,-18.6,17,25,31])pine(x,-59,8+rand()*3)
 for(let x of [-11.61,-1])palm(x,-268,10.8)
 hedge(-16,-269,7,.71,0,true);hedge(-5,-271,8,.71,0,true)
 for(let [x,z] of [[-31,-12],[-23,-15],[-36.7,-46],[-42,-12],[62,-6],[50,-63],[89,-49],[93,-62],[19,-123],[33,-124],[-35,-116],[-32,-133],[-28,-199],[-31,-231],[22,-257.6],[32,-271],[85,-413],[22,-430]]){
  if(!views.some(([,u,,v])=>hypot(x-u,z-v)<6))tree(x,z,.97)
 }
 for(let i=0;i<2;i++){
   const zz=-51+(i?1:-1)*1.57
   wood(0x83604a,[53,.3,zz],[53,2,zz],.068)
   add(crown,0x416a1e,53,1.49,zz,.94,.94,.91)
   for(let j=0;j<25;j++){
    let a=j*2.4,y=1.1+rand()*.86
    add(spray,0x689344,53+.74*cos(a),y,zz+.74*sin(a),1.24,1.21,1,.32,PI/2-a,j)
    bloom(0xff5322,53+.89*cos(a),y+.12,zz+.94*sin(a),1.19,a)
   }
   hedge(55,-58+i*14,4,.72,0,true)
   hedge(...towerPlant(-47.7,-12-i*25),5,0,-.71,true)
   hedge(13+13*i,-83.86,5,0,.13)
   hedge(i?15:-18,-52,9,0,-.67,true)
   hedge(archX(-60.35+i*1.25),archZ(-105.56),6,0,-.61,true)

 }
 for(let j=0;j<52;j++){
  const a=PI*j/26
  // Rounded evergreens fill the island and part in front of the lettering.
  for(const [r,y,size] of [[5.35,1.25,1.5],[4.6,1.62,1.7],[3.8,1.5,1.5]]){
   const t=a+r,x=r*cos(t),z=1.45+r*.57*sin(t)
   if(z<1.2&&Math.abs(x)<4.7||Math.abs(x)<1.1&&z>2)continue
   add(crown,[0x3f6b2c,0x4d7a33,0x37602a][j%3],x,y-.28,z,.62,.6,.58,j,j*.7)
   add(spray,[0x4f7d35,0x62913f,0x44702f][j%3],x,y+.1,z,size,size*.72,1,-.71,PI/2-t,t)
  }
 }
 for(let j=0;j<16;j++){
  const a=j*PI/8
  if(j===0||j===2||j===5||j===8||j===12||j===15)continue
  // Keep the south bank trees off the road between the pond and tower.
  const z=pond.z+33*sin(a)
  tree(-21+16*cos(a),Math.min(z,pond.z+pond.rz+.25),1.15)
 }
 for(let i=0;i<2;i++)hedge(hallX(23+8*i),-434,8,0,-.75)
 for(let z of [-361,-374,-397,-407,-416,-424])tree(hallX(2.83),z,1.21,'marked')
 for(let z of [-358,-377,-383,-402,-412,-423])tree(hallX(13.74),z,1.26,'marked')
 for(let x=0;x>=-30;x-=1.65)for(let s of [-1,1])hedge(hallX(x),-368+2.69*s,1,0,0)
 for(let z=-360;z>=-422;z-=4.75)hedge(hallX(13.4),z,1,0,0)
 for(let z of [-354,-365,-405,-416])palm(hallX(19.2),z,9.8)
 for(const [x,z,h] of [[hallX(-2.4),-375,1.42],[hallX(-2.2),-395,1.31],[6.98,-247,1.73],[-30.2,-262.02,1.41],[-54.4,-258.79,1.16],[-52.63,-272.26,1.22],[7.3,-52.4,1.28],[8.7,-57,1.13],[-6.22,-8.36,1.24]])tree(x,z,h,'marked')
 for(let x=14;x<37;x+=4.6){tree(x,-39.26,1.02,'marked');palm(x,-49.14,9)}
 for(let x of [9,17,24,31,39,47,58.2]){
  palm(x,-248.42,10.2+rand()*3)
  if(x<28&&x>10)palm(x,-257.5,11+rand()*3)
 }
 for(let z of [-200,-213,-228,-242,-249])palm(-6.2,z,11.2)
 pine(-11,-267,6.35);pine(1,-266,5.72)
 for(let x of [-56,-58,-60,-62])hedge(x,-269,2,0,.77)
 // Narrow saplings with slender spreading branches under taller crowns.
 for(let [x,z,h] of [[-5.72,-160,2.03],[-6.17,-163.84,2.7],[-7.93,-141,3.9],[-6.21,-147,2.85],
  [-21.72,-262.9,2.84],[-22.1,-266.62,2.37],[-51.23,-260.42,2.33],[-27,-260.64,2.68],
  [5.37,-199,2.42],[6,-205,2.89],[hallX(13.72),-372.41,1.75],[hallX(2.22),-403,2.6]]){
  wood(0x836143,[x,0,z],[x,h*.72,z],.048)
  for(let i=0;i<9;i++){
   const a=i*2.4,r=.51+.16*sin(i*1.82),end=[x+r*cos(a),h*(.83+.167*cos(i)),z+r*sin(a)]
   wood(0x7d5944,[x,h*.39,z],end,.023)
   for(let j=0;j<4;j++){
    const b=a+j*1.571
    add(spray,j===1?0x9ba967:0x638854,end[0]+.2*cos(b),end[1]+.17*sin(b),end[2]+.21*sin(b),1.41,1.57,.9,-.33,PI/2-b,a)
   }
  }
 }
 for(let z of [-134,-151,-164,-178])tree(-37.9,z,1.14,'marked')
 for(let x of [-36.54,-38.47])for(let z of [-131,-144,-158,-172,-181])hedge(x,z,4,0,-1.04)
 // The former Architecture plot stays an open lawn. Keep its footprint, paths
 // and viewpoints out of the seeded planting below.
 const plots=[...formerBlocks,...buildings.filter(([name,,,,,,type])=>type!=='road'&&name!=='PHYSICAL EDUCATION'&&name!=='FITTING SHOP'&&name!=='BUS GARAGE'&&name!=='CHARU ADDA'),[,-32,-277,11,13],[,-67,-11,13.4,14.2],[,-31,-316,17,9],[,28,-349,20,15],[,-59,-77,22,17],[,-59,-110,22,18]]
 const spots=[...views.filter(([name])=>!['FITTING SHOP','BUS GARAGE','CHARU ADDA','RESIDENTIAL HALLS','FIELD GATE','SHER-E-BANGLA HALL','SHAHIDUL ISLAM HALL','RUET CANTEEN','WELDING SHOP'].includes(name)),...[[10.36,-389.45],[-34,-351],[6.3,-326.25]].map(([x,z])=>[,hallX(x),,z]),[,hallX(14.41),,-271.85],[,-47.25,,-5.81],[,6,,-350],...[[-41.8,-62.92],[-49,-92],[-53.6,-103.3],[-50.85,-106.1],[-53.2,-99]].map(([x,z])=>[,x,,z])]
 // The west road counts at its former width, which these trees were set out by.
 const lanes=[...formerRoads,...roads.filter(road=>!newRoads.includes(road)).filter(([a])=>a!==civilWalk.east&&a!==westRoad.x&&a!==westRoad.mouth.x).map(([a,b,u,v,w])=>[a,b,u,v,a===-75&&u===-75?4:w]),[-43,-122,-72.4,-122,3.8],[-75,-65,-75,-253,4],[-43,-108,-57,-108,2.8],[-57,-108,-57,-112,2.8],[-43,-76,-47,-76,2.7]]
 // Fill open verges while keeping the roads, lawns and camera approaches clear.
 function verge(x,z){
  if(x>3&&x<45&&z<-333&&z>-368||x>12&&x<41&&z<-255&&z>-270)return false
  if(x>=-127&&x<=-63&&z< -248&&z> -295)return false
  if(x< -40&&x> -72&&z< -127&&z> -273)return false
  if(x>31&&z< -84&&z> -261)return false
  if(x>hallX(-20)&&x<hallX(6)&&z< -357&&z> -404)return false
  if(x>hallX(-30)&&x<hallX(33)&&z< -254&&z> -357)return false
  if(x>0&&x<29&&z<-132&&z>-190)return false
  if(x> -9&&x<12&&z> -169)return false
  if(x>hallX(14)&&x<hallX(80)&&z<-352&&z>-430)return false
  if(x>64&&x<93&&(z>-130||z<-162&&z>-180))return false
  if(x<-40&&z>-102||x<-44&&z<-221&&z>-249||x< -44&&z> -156&&z< -127||x>5&&x<30&&z< -190&&z>-211)return false
  if(x>-40&&x<1&&z<-117&&z>-252)return false
  if(x>-41&&z<-255&&((x<28&&z>-265)||(x<10&&z>-303)))return false
  if(plots.some(([,u,v,w,d])=>Math.abs(x-u)<w/2+3&&Math.abs(z-v-1.5)<d/2+4.8))return false
  if(spots.some(([,u,,v])=>hypot(x-u,z-v)<6))return false
  return !lanes.some(([a,b,u,v,w])=>{
   const dx=u-a,dz=v-b,t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
   return hypot(a+dx*t-x,b+dz*t-z)<w/2+2
  })
 }
 for(let x=-131;x<98;x+=9)for(let z=x< -82?-262:-91;z>-463;z-=9){
  const xx=x+rand()*5,zz=z+rand()*4
  if(verge(xx,zz)&&rand()<.8){
   const h=.81+rand()*.55,kind=rand()<.17?'flower':'shade'
   // Centre the canopies between the administration wing and the tower.
   if(xx> -35&&xx< -9&&zz> -95)tree(xx,-93.7,Math.min(.89,h),kind)
   else tree(xx,zz,h,kind)
  }
 }
 // Frame the new entry and leave the turning apron clear of trunks.
 for(const z of [-7.3,-10.8,-42.6])palm(...towerPlant(-47.9,z),9.2)
 for(const z of [-8,-21,-31,-58,-64])unseen(()=>tree(z< -40?-80.4:-78,z,1.08,'shade'))
 for(let x of [21,28,34,43,49])tree(x,1.72,1.57)
 // Canopy along the administration drive. Keep both road forks and bus bays clear.
 for(const [x,z,h] of [[-6.34,-98.12,1.13],[-7.6,-92.41,1.38],[16.9,-53,1.26]])tree(x,z,h)
 grass(5.38,-52,14,0,-.59)
 // Blue-and-white tree bases, red ixora and the leafy edges of the walk.
 for(const [x,z,h,kind='marked'] of [[65.44,-85.98,1.08],[71.2,-77.11,1.15],[77.12,-71.38,1.22],[96.28,-85.37,.97],
   [41.92,-70.74,1.14],[34.2,-69.6,1.22],[52.1,-70.3,.99],[...court.trees[1],1.28,'court'],
   [21.3,-6.32,1.2],[-30.45,-19.38,1.04],[-37.42,-22.64,1.21],[-26.71,-25.45,.87],
   [6.08,-77.85,1.1],[hallX(-1),-366.1,1.3],[hallX(-16),-363.38,1.23],[hallX(13.48),-367,1.06],[hallX(13.53),-382,1.24]])tree(x,z,h,kind)
 for(let [x,z] of [[65,-87.55],[74.18,-87.75],[68,-77.59],[70.95,-78.1],[67,-76.85],
                  [90.84,-88.93],[96.38,-87.64],[63.3,-78.67],[52.06,-70.25]]){
  hedge(x-1.2,z,4,.71,0,true)
  for(let j=0;j<12;j++){
   const a=x+rand()*2.65-1.28,b=z+rand()-.5,h=.82+rand()*.88
   wood(0x7e7352,[x,.1,z],[a,h,b],.014)
   for(let k=0;k<4;k++){
    const t=k*2.23+j
    add(spray,pick([0x8caf46,0x619142,0xb5c550,0x567640]),a+.19*cos(t),h-.13*k,b+.19*sin(t),1.12,1.09,.81,-.38,t,j)
   }
   if(j%2===0)for(let k=0;k<6;k++)add(stone,k%2?0xdf2734:0xb81b24,a+.083*sin(k),h+.09+.061*cos(k*3),b+.08*cos(k),.063,.067,.071)
  }
 }
 for(const [x,z] of [[61,-84.9],[61,-79.03],[72,-71.51],[34,-70.6],[49,-70.32]])grass(x,z,13,.51,0)
 for(let [x,z] of parkingTrees)tree(x,z,1.33)
 for(let x of [45.5,50.5])hedge(x-.72,-35.33,3,.72,0,true)
 for(let z of [-128,-145,-161.51,-172,-193.5])palm(z===-193.5?8.4:z===-161.51?6.47:6.1,z,10.27+rand()*3)
 for(let z of [-136,-147,-173,-193])hedge(6.13,z,5,0,-.82)
 hedge(hallX(1.8),-359,9,0,-.82);hedge(-35.8,-18.69,5,.71,0);hedge(-30.1,-20.5,4,.69,0)
 hedge(6.12,-217,10,0,-.82)
 // Painted trunks and small clipped shrubs frame the two hall entrances.
 for(const [x,z] of [[8.4,-262],[8.21,-271],[8.18,-280],[7.52,-288],[4.52,-298],
  [19.33,-259],[18.78,-267],[18.9,-285.1],[16.19,-290],[15.39,-297],
  [3.28,-307],[3.77,-318.7],[2.82,-327],[3.74,-335.91],[2.53,-345],[1.7,-351],
  [14.61,-302],[14.45,-313.3],[14.42,-320.37],[14.5,-330.7],[14.39,-338],[14.02,-349],
  [-7.8,-311.74],[-10,-319.7],[-13,-337.77],[-18,-344.62],[-26,-331.3]])tree(hallX(x),z,1.24,'marked')
 for(const z of [-317,-313,-339,-343])for(let x=-12;x<3;x+=2.4)hedge(hallX(x),z,1,0,0)
 for(const z of [-293,-297,-320,-332,-343,-351])hedge(hallX(15),z,2,0,-.84)
 for(const z of [-96,-104,-127,-138,-148])pine(-6.29,z,9.9)
 for(const z of [-98,-112,-141,-149])hedge(5.37,z,3,0,-1.2,true)
 for(const x of [15,20,25,30,35,40])pine(x,-41,9.6)
 for(let x=-92;x<106;x+=8)tree(x,34+rand()*9,1.22,'far')
 for(let z=-6;z>-464;z-=6){
  // Trees in front of the portico stand behind the building instead.
  const front=z<=-120&&z>=-144
  const x=westEdge(z)-4-rand()*4-(front?42:0)
  const gone=inYard(x,z)||keepClear(x,z)||openStrip(x,z)
  if(gone)unseen(()=>tree(x,z,1.3,'far'))
  else tree(x,z,1.3,'far')
  if(!gone&&!bare(x,z)&&(inGroveCourt(x,z)||inPark(x,z)))block(x,z,.8,.8,6)
  tree(101+rand()*2,z,1.1,'far')
 }
 for(let x=-142;x<99;x+=8)tree(x+rand()*4,-465,1.1,'far')
 for(let k=0;k<1250;k++){
  const x=rand()*58-29,z=k<470?rand()*13+4:rand()*-210
  if(z<0&&Math.abs(x)<3)continue
  add(stone,pick([0xe5a446,0xbb772d,0xd3b356,0x8e9b37]),x,.056,z,.04+rand()*.085,.012,.039,0,rand()*6)
 }
 // Painted tree bases flank the steps in the two cafeteria photographs.
 tree(66.58,-31.49,1.05,'gold')
 tree(65.96,-12.06,1.16,'whitewash')
 for(const [x,z] of [[61,-25.3],[63.2,-25.1],[64,-16.2],[62.5,-17.2],[60.1,-18.5],[61.2,-19.1]]){
  grass(x,z,3,.32,.24)
 }
 hedge(63.4,-10.1,4,.71,0)
 // Two tiers of clipped croton, variegated ground cover and the sparse,
 // horizontal whorls of the two Norfolk pines behind the white letters.
 for(const [x,z,h] of [[18.75,-160.6,9.67],[19.7,-162.16,6.88],[72.3,eee.z,9.52],[82.1,eee.z,5.27]]){
  wood(0x715841,[x,0,z],[x,h,z],.088);block(x,z,.19,.19,h)
  for(let i=0;i<12;i++){
   const y=h*(.2+i*.069),r=.158*(h-y)+.14
   for(let j=0;j<7;j++){
    const a=j*2.4+i
    const arm=(k,dy)=>[x+cos(a)*k*r,y+dy,z+sin(a)*k*r]
    wood(0x3c5132,[x,y,z],arm(.93,r*.18),.023)
    add(crown,0x214531,...arm(.49,.07*r),.62*r,.075*r+.045,.149*r,0,-a,.21)
    add(spray,0x316444,...arm(.78,r*.18),.68*r,.21*r+.18,.27,.26,PI/2-a,-.33)
   }
  }
  add(crown,0x30603c,x,h*.945,z,.31,.88,.31)
 }
 // Keep the paired gates and the sightline to the arches open from the road.
 tree(63.39,eee.z,1.37)
 for(const s of [-1,1]){
  const a=[63.39,3.34,eee.z],b=[62.44,5.21,eee.z+s*1.51],c=[61.3,6.48,eee.z+s*3.65]
  wood(0x775747,a,b,.29);wood(0x775747,b,c,.19)
  wood(0x775747,b,[63.61,7.38,eee.z+s*2.6],.148)
 }
 tree(62.95,-130.98,1.39,'marked')
 for(const [x,z,size] of [
  [63,-91,1.12],[64,-95,.86],[62,-98,.75],[62.86,-104,1.26],[62.1,-114,1.21],[63.22,-122,1.4],
  [54.42,-93,1.25],[54.2,-107,1.31],[54.14,-122,1.31],[51.46,-138,1.4],[54.11,-152,1.15],
  [61.85,-158.56,1.31],[62,-170,1.32],[54,-173,1.27],[54.25,-187,1.32],[62.2,-188,1.39],
  [61.79,-193.98,1.31],[54,-211,1.11],[61.74,-211.8,1.22],[60.67,-220,1.38],[52.2,-220,1.34],
  [59.4,-232,1.46],[51.44,-234.8,1.21],[58.89,-244.39,1.32],[49.72,-244,1.26]
 ])tree(x,z,size,z> -180?'marked':'shade')
 for(let i=0;i<33;i++){
  grass(61.77,-89-i,5,.65,0)
  if(i<16)grass(68+i*1.46,-125.23,4,0,-.36)
 }
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const x=71.33+i*1.61,z=eee.z+s*.98
   shrub(x,z,1.24+.11*sin(i),.61,i%2?0x55772e:0x476638)
   if(i%2===1)bloom(0xd67b37,x,1.26,z,.58,i)
  }
  for(let i=0;i<4;i++){
   const x=75.91+i*3.18,z=eee.z+s*7.28
   shrub(x,z,1.36,.69,0x507638)
   hedge(x-.8,z+.8,3,.72,0,true)
   shrub(69.8+14.45*Math.floor(i/2),eee.z+s*(.48+.49*(i%2)),.76,.23,0x68843b)
  }
  for(let i=0;i<3;i++)shrub(63.06,eee.z+s*(7.41+i*3.07),1.27,.47,0x547335)
 }
 function growShrub(x,z,h,w,col){
  wood(0x70503b,[x,0,z],[x,h*.69,z],h*.042)
  add(crown,col,x,h*.6,z,w,h*.4,w,0,x)
  for(let i=0;i<22;i++){
   const a=i*2.4,y=i/22,r=w*.94*Math.sqrt(1-(y*2-1)**2)
   add(spray,col,x+cos(a)*r,h*(.25+.69*y),z+sin(a)*r,w*.99+.26,h*.46+.32,.63,.28-y*.6,PI/2-a,i)
  }
  shadeSpots.push([x,z,w*3.42,w*3.42])
 }
 for(let j=0;j<8;j++){
  shrub(13.52+rand()*1.2,-161.62+j*.71,1.13+rand()*.68,.61,[0x923f28,0x889a32,0xb7792a,0x527735][j%4])
  if(j<6)shrub(6.41+j*.99,-151.25,.92+rand()*1.31,.73,j%2?0x9f972e:0x719158)
 }
 for(const [x,z,h] of [[5.9,-161.75,.51],[6.51,-160.77,.42],[5.44,-162.08,.38],[6.3,-156.24,.42],
  [7.57,-156.32,.32],[8.7,-156.25,.46],[15.7,-161.61,.91],[16.5,-157.22,.85],
  [9.69,-168.3,.89],[7.72,-171.13,1.25],[20.48,-168.32,1.4],[15.5,-150.49,2.53]])
  shrub(x,z,h,h<.7?.54:.63,h<.7?0x97ac6d:0x799544)
 tree(16.06,-148.43,1.12)
 tree(8.4,-142.42,1.31)
 for(let z of [-149,-166.92,-180.03]){
  const x=z===-149?-5.55:-6.13
  palm(x,z,11.76)
  add(kit.cyl,0x2567a1,x,.97,z,.233,.104,.233)
 }
 for(let z of [-139.36,-149.25,-161.5,-168.14,-176.42]){
  shrub(-5.59,z,.91,.37,0x93a264)
 }
 // Three brick tree pits at the portico, then the palms on the lawn.
 for(const [i,z] of studio.planters.entries())palm(archX(studio.palmX),archZ(z),12.43+i*.88,.77)
 for(const [i,z] of [-90.49,-96.55,-101.96,-105.75].entries())palm(archX(-48.41),archZ(z),11.5+i%3,.79)
 for(let i=0;i<16;i++){
  const x=archX(-57.72+i*.267)
  for(let j=0;j<6;j++){
   const a=j*2.4+i
   add(spray,j%2?0x47762e:0x628f38,x+.12*cos(a),.34,archZ(-84.63)+.18*sin(a),.33,.65,.38,.37,a)
  }
 }
 for(const [x,z] of [[-60.7,-102.6],[-60.43,-99.6],[-60.35,-96.6],[-52.7,-106.1]]){
  shrub(...archPoint(x,z),1.11,.66,0x578437)
 }
 grass(...archPoint(-61.22,-97.3),13,0,-.68)
 grass(...archPoint(-56.69,-68.13),4,-.68,0)
 grass(...archPoint(-57.66,-85.69),6,.67,0)
 grass(...archPoint(-50.21,-90.04),4,-.57,-.18)
 // Paired trees frame the red gate and the approaches in part 2.
 for(let side of [-1,1]){
  pine(ceLab.gate-6.25,ceLab.z+side*4.52,8.71)
  hedge(hallX(26+side*1.84),-306.97,6,0,-.71)
  hedge(ziaHall.x+side*5.18,-266.1,9,.66*side,0,true)
  shrub(ziaHall.x+side*5.42,-266.99,1.48,.97,0x97ae3a)
  for(let i=0;i<10;i++)shrub(ziaHall.x+side*(4+i*2.24),-260.8,.6,.37,0x68823d)
  palm(ziaHall.x+side*14.9,-264.9,11.68)
  tree(ziaHall.x+side*31,-271,1.23,'shade')
  hedge(-59+side*4.1,-193,5,side*.8,0,true)
  shrub(20+side*2.44,-198.98,1.67,.87,side===1?0xc18f2d:0x9d4c20)
  shrub(88+side*3.54,-290.34,1.57,.88,0x629138)
 }
 for(let j=0;j<4;j++)shrub(24,-155.61+j*.96,.91,.32,0x508348)
 tree(20.2,-198.45,1.13,'marked')
 // Shade on the two sides of the URP footpath, clear of the screen and door.
 tree(-65.48,-190.82,1.04)
 // The big tree looks straight into the Civil gate. Keep gaps across
 // the pond path, behind the pump, and on the return to the cross street.
 for(const [x,z,s] of [[-41.9,-150.35,1.45],[-42.1,-163,1.04],[-41.32,-172,.9],[-44.3,-186,1.08],
  [-55.4,-178,1.19],[-44,-205,.91],[-41,-215,1.14],[-44.15,-228.3,.84],
  [-39.65,-236,1.21],[-55,-241.23,1.03],[-60.4,-172.03,.91],[-41.4,-247.26,.88]])tree(x,z,s,'marked')
 for(let j=0;j<26;j++){
  const z=-158.87-j*3.1
  if(Math.abs(z+193)<3)continue
  const h=(j<9?2.41:1.77)+.32*sin(j)
  const x=-45.88-.29*cos(j),color=[0x477032,0x375226,0x557936,0x6d8526][j%4]
  shrub(x,z,h,h*.355,color)
  shrub(x,z,h*1.09,h*.23,color)
  if(j%3===2)shrub(x+.31,z-1.5,h*.88,.55,j%2?0xaea43b:0xb66427)
  if(j<10||j>17)grass(x-.42,z,4,.23,.31)
 }
 for(let j=0;j<6;j++){
  shrub(-52.4,-165.1-j*3.52,1.61,.66,0x557a37)
  shrub(-52.29-j*2.57,-219.64,1.78,.79,0x43732d)
  shrub(-52,-238-j*1.91,1.59,.69,0x386327)
 }
 for(const [x,z] of [[-31,-247.6],[-32.45,-258.3],[-59.67,-260],[-57,-248.23]])palm(x,z,12)

 for(let i=0;i<9;i++)grass(-57.3+i*.67,-196.3,6,0,.41)
 for(let i=0;i<6;i++)shrub(-56.4+i*.89,-195.5,.68,.46,0x688a36)
 // The tree above the field hut fills the upward glance in V12.
 for(const x of [-18,-10.4,-2.5,4.4,10])tree(x,-356.58,x===10?1.41:1.13,'marked')

 // Overlapping crowns frame both sides of the footway behind CME.
 for(const [x,z,size,kind] of cmeTrees){
  tree(x,z,size,kind)
  grass(x-.93,z+.53,5,.45,-.1)
  shrub(x+.32,z-.62,.64,.45,0x729542)
 }
 for(const [x,z] of [[47.61,-163.07],[49.14,-158.72],[32.51,-136.81],[41.33,-136.82]])
  hedge(x,z,7,.8,0,true)
 // Two shaded clearings around Heat Engine Lab. Keep the old garden walk
 // and the path from Lab Road open between the groups of trees.
 for(const [x,z,size,kind] of [...labTrees,...bankTrees])tree(x,z,size,kind)
 for(const [x,z] of labTrees){
  grass(x-.95,z+.26,5,.49,.1)
  shrub(x-.56,z-.81,.66,.43,0x759437)
 }
 for(const [x,z] of [[18.4,-203.65],[27,-203.77],[36.8,-203.88],[39,-174.84],[47.64,-173.75]])
  hedge(x,z,5,.79,0,true)
 for(const [x,z] of [[28,-210],[32.86,-209.92],[42,-180],[40.73,-186.24],[47.9,-186.45]])
  shrub(x,z,1.32,.88,0x91a846)
 // The narrow eastern bank curves with the pond. Leave the steps free.
 for(let i=0;i<29;i++){
  const z=-146.8-i*1.43
  if(Math.abs(z-pond.z)<3.75)continue
  const edge=pond.x+pond.rx*Math.sqrt(Math.max(0,1-((z-pond.z)/pond.rz)**2))
  const x=Math.max(-9,edge+.5)
  shrub(x,z,.52+.37*Math.abs(sin(i*2)),.4,i%3?0x678438:0x98a950)
  grass(x+.11,z+.55,5,.056,-.27)
 }
 for(let i=0;i<16;i++){
  const x=-37.9+1.92*i
  shrub(x,-189.3+.33*sin(i),.86,.57,i%3?0x678438:0x95a552)
  grass(x,-189,5,.38,.07)
 }
 // V05.12: red-white posts threaded with two wires, dense topiary.
 for(const side of [-1,1])for(let j=0;j<19;j++){
  const x=-52-j*2.07,z=-253+side*4.98
  if(side>0&&x<-70)continue
  const h=2.74+.18*sin(j),col=j%3?0x355c35:0x476c3a
  shrub(x,z,h,.98,col);shrub(x,z,h*1.16,.63,col)
  if(j%2===0){
   const v=z-.97*side
   wood(0xefe6cc,[x,0,v],[x,.87,v],.056)
   for(const y of [.12,.52])wood(0xa73431,[x,y,v],[x,y+.23,v],.058)
   if(j!==0)for(const y of [.36,.72])wood(0x706a5a,[x,y,v],[x+4.14,y,v],.016)
  }
 }
 for(const s of [-1,1]){
  hedge(-94+s*4.02,-258.65,6,s*.73,0,true)
  shrub(-94+s*4.18,-258.14,1.1,.69,0x71892e)
 }
 shrub(-60.7,ceLab.z,2.08,.6,0x3d6f2a)
 for(const side of [-1,1]){
  hedge(-57.69,ceLab.z+side*2.07,10,.61,0,true)
  for(let j=0;j<10;j++){
   const x=-57.69+j*.61,z=ceLab.z+side*1.95
   for(let k=0;k<3;k++)bloom(k%2?0xc8224f:0xf47191,x+.16*cos(k*2),.83+.13*sin(j+k),z+.15*sin(k*2),.79,j)
  }
 }
 for(let i=0;i<14;i++){
  const z=-84.96-i*1.66
  if(Math.abs(z+93)<2.45)continue
  const h=1.68+.37*sin(i)
  shrub(...archPoint(-47.04,z),h,.68,[0x42682b,0x763822,0x758931,0xb54b1d][i%4])
  if(i%2===0)for(let k=0;k<13;k++)bloom(0xffc522,archX(-46.41-.51*cos(k)),h*(.72+.26*sin(k*2)),archZ(z+.51*sin(k)),.88,k)
 }
 for(let i=0;i<12;i++){
  const z=-70.45-i*3.04
  if(Math.abs(z+82)>3.5)shrub(-74.19,archZ(z),1.27+.26*sin(i),.56,[0x9d4d29,0x897122,0x577132][i%3])
 }
 for(const z of [-65,-72])unseen(()=>tree(-80.28,z,.92,'marked'))
 for(const [x,z] of [[-71.98,-89.7],[-72.06,-107.7],[-71.97,-116.6],[-63.8,-176.6]])tree(x,z,1.08,'marked')
 for(let i=0;i<15;i++){
  const z=-122.6-i*3.18
  if(Math.abs(z+132)>2.7&&Math.abs(z+156)>2.6&&Math.abs(z+149)>2.52){
   grass(-90.38,z,5,0,-.57)
   shrub(-90.57,z,.69+.21*cos(i),.38,i%4?0x667e29:0xa26319)
  }
  grass(-73.84,z,5,0,-.57)
 }
 for(let j=0;j<8;j++)shrub(-38.3,-169.88-2.33*j,1.63,.85,0x528439)
 for(const [x,z] of [[-33.2,-26.4],[-22.36,-28.4],[13.4,-340.8],[-6,-356.63],[-16,-356.7],[2,-349.41],[51.1,-224.3],[52.4,-215.88]])
  tree(x,z,1.1,'marked')
 shrub(-37,-235,1.65,.76,0x406527)
 hedge(-40,-233,6,.83,0)

 // Wooded strip between the academic and outer western walls. Its own seed
 // leaves every other tree and the rest of the scene exactly in place.
 let seed=4177
 rand=()=>(seed=seed*16807%2147483647)/2147483647
 pick=a=>a[Math.floor(rand()*a.length)]
 for(let z=-238,row=0;z<-7;z+=8.6,row++)for(let x=-131+row%2*4.3;x<-92;x+=8.6){
  const xx=x+rand()*3.6-1.8,zz=z+rand()*3.6-1.8,h=.95+rand()*.5,n=rand()
  const place=()=>tree(xx,zz,h,n<.62?'far':n<.9?'shade':'flower')
  if(inGroveCourt(xx,zz)||inYard(xx,zz)||keepClear(xx,zz)||openStrip(xx,zz))unseen(place)
  else{
   place()
   if(n<.62&&!bare(xx,zz)&&(inPark(xx,zz)||inSouthGrove(xx,zz)))block(xx,zz,.8,.8,6)
  }
 }
 // Sparse brush in the open lot before the unmarked house in V05 P14.
 for(let i=0;i<40;i++){
  const x=-98.8+rand()*6.5,z=-232.8+rand()*14
  grass(x,z,5,.21,.21)
  if(i%6===0)shrub(x,z,.33+rand()*.37,.39,i%2?0x728542:0x8e823f)
 }
 // Garden of the Civil court: a hedge along the fence and clipped domes.
 for(const s of [-1,1]){
  hedge(-52.6,ceLab.z+s*3.6,14,0,s*.8)
  shrub(-55.2,ceLab.z+s*7.2,3,1.35,0x3f6a30)
  shrub(-56.4,ceLab.z+s*10.4,2.3,1.1,0x4c7a35)
  tree(-59.5,ceLab.z+s*11.6,.62,'shade')
 }
 // Marked trees, and grass over the former east side of the west road.
 for(const [x,z,size,kind] of [...soilTrees,...lawnTrees])tree(x,z,size,kind)
 for(let z=westLawn.south;z>westLawn.north;z-=1.7)for(let x=westLawn.west+.5;x<westLawn.east;x+=1.75){
  // Tufts that would fall on the footpath grow beside it instead.
  const xx=x+rand()*1.1,zz=z-rand()*1.1,off=zz+.37-civilWalk.z
  grass(xx,Math.abs(off)<2.1?zz+Math.sign(off)*2.1-off:zz,2,.6*rand()-.3,.75)
 }
 for(const [x,z,size,kind] of officeTrees)tree(x,z,size,kind)
 // Marked trees and low wild growth in front of the bus garage.
 for(const [x,z,size,kind] of garageTrees)growTree(x,z,size,kind)
 for(let i=0;i<34;i++){
  const x=-103+i*.68,z=-28.6-3.4*Math.abs(sin(i*2.4))
  growShrub(x,z,.42+.3*Math.abs(cos(i*1.7)),.36,[0x5f8f35,0x74a03c,0x4d7a30][i%3])
 }
 // Garden along the office drive: painted trunks, dark slim trees between them,
 // clipped shrubs in the bare strip and yellow-green beds behind.
 for(const [z,h] of [[-43.4,1.12],[-49.6,1.2],[-55.8,1.1]])growTree(-25.1,z,h,'marked')
 for(const z of [-46.4,-52.8,-58.8])growPine(-25.4,z,9.4)
 for(let i=0;i<7;i++)growShrub(-24.7,-41.2-i*3.05,.62+.2*Math.abs(sin(i*2.3)),.36,i%2?0x4d7a30:0x5f8f35)
 for(let i=0;i<22;i++)growShrub(-27.3-.5*Math.abs(sin(i*2.7)),-41-i*.93,.6+.25*Math.abs(cos(i*1.9)),.46,[0xa3b83c,0x86a536,0xb9b244][i%3])
 growTree(-17.1,-41.2,.5,'shade')
 // Shade tree inside the opening in the tin fence.
 tree(-97,-91.5,1.1,'shade')
 // Charu Adda draws its own numbers, so everything placed after it stays put.
 let own=4127
 const shared=[rand,pick]
 rand=()=>(own=own*16807%2147483647)/2147483647;pick=a=>a[Math.floor(rand()*a.length)]
 const open=[add,rod],shade=(...a)=>{
  add=(g,c,x,y,z,...rest)=>underCanopy(x,y,z)||open[0](g,c,x,y,z,...rest)
  rod=(c,a,b,...rest)=>underCanopy(...a)||underCanopy(...b)||open[1](c,a,b,...rest)
  growTree(...a);[add,rod]=open
 }
 addaGarden({add,wood,rod,spray,frond,growTree:shade,growShrub,rand,quaternion:kit.quaternion,box:kit.box,panel:kit.panel})
 hallPlants({grass,growTree,growShrub,growHedge,growPalm,growPine});[rand,pick]=shared
}
