import * as T from 'three'
const {cos,sin,PI,abs}=Math
const tire=0x23242a,iron=0x373638,grey=0xb7b4a8,glass=0x284550,white=0xeeeade,red=0xad2a28
// Parked vehicles use the same instanced parts as the campus. Local +Z is forward.
const rim=new T.TorusGeometry(.262,.055,6,20)
function vehicle({box,add,rod,block,shadeSpots,vehicleWindow},x,z,angle,w,d,h){
 const u=cos(angle),v=sin(angle)
 const point=(a,b,c)=>[x+u*a+v*c,b,z-v*a+u*c]
 const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle)
 function part(color,a,b,c,l,m,n,tilt=0){
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(tilt,angle,0,'YXZ'))
  if(color===glass)vehicleWindow(...point(a,b,c),l,m,n,rotation)
  else box(color,...point(a,b,c),l,m,n,rotation)
 }
 const bar=(a,b,r=.027,color=grey)=>rod(color,point(...a),point(...b),r)
 const shape=(g,color,a,b,c,l,m,n,rx=0,ry=0,rz=0)=>add(g,color,...point(a,b,c),l,m,n,q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))))
 const wide=w*abs(u)+d*abs(v),deep=d*abs(u)+w*abs(v)
 block(x,z,wide,deep,h);shadeSpots.push([x,z,wide*1.76,deep*1.65])
 return {part,bar,shape}
}
export const car=(kit,x,z,angle,paint)=>kit.group('car',()=>carParts(kit,x,z,angle,paint),angle)
function carParts(kit,x,z,angle,paint){
 const {part,shape}=vehicle(kit,x,z,angle,1.81,4.43,1.56)
 const {cyl,round}=kit
 part(paint,0,.642,0,1.83,.61,4.38)
 part(iron,0,.324,0,1.79,.11,4.23)
 part(paint,0,.953,1.59,1.806,.134,1.18,.068)
 part(glass,0,1.178,-.29,1.7,.557,2.19)
 part(paint,0,1.511,-.34,1.71,.125,2.06)
 for(let s of [-1,1]){
  part(glass,0,1.202,-.286+s*1.35,1.68,.103,.843,s*.75)
  part(paint,s*.85,1.202,-.286+s*1.35,.081,.149,.86,s*.75)
  part(iron,s*.86,1.22,-.221,.051,.57,.092)
  part(paint,s*.955,1.094,.779,.282,.13,.193)
  part(tire,s*.921,.64,-.221,.017,.57,.016)
  part(iron,0,.58,s*2.201,1.817,.139,.094)
  part(s>0?iron:paint,0,.813,s*2.196,.93,.19,.047)
  part(white,0,.67,s*2.249,.54,.159,.017)
  for(let k of [-1,1]){
   part(s>0?0xfff8ce:red,k*.649,.83,s*2.201,.442,.198,.074)
   part(iron,s*.92,.878,k*.58-.51,.026,.046,.168)
   for(const [r,l,c] of [[.36,.23,tire],[.232,.239,grey],[.178,.25,0x64666d],[.085,.26,grey]])
    shape(round,c,s*.833,.387,k*1.413,r,l,r,0,0,PI/2)
   for(let j=0;j<5;j++)shape(cyl,grey,s*.963,.387,k*1.413,.018,.397,.019,j*PI/5)
  }
 }
}
export const motorcycle=(kit,x,z,angle,paint,cycle=false)=>kit.group('bike',()=>motorcycleParts(kit,x,z,angle,paint,cycle),angle,cycle)
function motorcycleParts(kit,x,z,angle,paint,cycle=false){
 const {shape,bar,part}=vehicle(kit,x,z,angle,.57,1.93,1.17)
 const {cyl,leaf}=kit
 for(let s of [-1,1]){
  shape(rim,tire,0,.36,.65*s,1,1,cycle?.52:1.42,0,PI/2)
  shape(cyl,grey,0,.36,.65*s,cycle?.04:.125,.175,cycle?.04:.125,0,0,PI/2)
  for(let j=0;j<6;j++)shape(cyl,grey,0,.36,.65*s,cycle?.008:.017,.523,.009,j*PI/6)
  bar([.09*s,.36,.65],[.09*s,1.02,.37],.035)
  bar([.06*s,.36,-.65],[.06*s,.42,.1],.032,iron)
  bar([.06*s,.36,-.65],[.06*s,.78,-.23],.026,paint)
  bar([s*.255,1,.39],[s*.345,1.013,.326],.039,tire)
 }
 bar([0,.43,0],[0,.97,.394],.04,paint)
 bar([0,.43,0],[0,.87,-.284],.045,paint)
 bar([0,.788,-.244],[0,.885,.422],.033,paint)
 bar([-.271,1,.39],[.271,1,.39])
 part(tire,0,.888,-.315,.23,.083,cycle?.28:.76)
 if(cycle)return
 part(iron,0,.53,-.015,.396,.386,.53)
 shape(leaf,paint,0,.832,.15,.255,.222,.41)
 shape(leaf,paint,0,.735,-.468,.215,.176,.42)
 shape(leaf,iron,0,.932,.492,.23,.226,.193)
 part(0xffefe0,0,.937,.661,.269,.134,.07)
 part(red,0,.755,-.862,.199,.103,.043)
 part(white,0,.612,-.872,.216,.122,.025)
 for(let s of [-1,1]){
  bar([s*.194,1,.43],[s*.321,1.22,.43],.016,iron)
  shape(leaf,tire,s*.321,1.218,.431,.097,.067,.051)
  bar([s*.179,.36,-.81],[s*.179,.286,.066],.064)
  for(let j=0;j<5;j++)part(grey,s*.204,.458+j*.035,.037,.037,.019,.241)
 }
}
export function shelter({box,block,rod,shadeSpots},x,z,w,d,count){
 box(0x686d6c,x,3.01,z,w+.52,.089,d+.44,-.059)
 block(x,z,w+.52,d+.44,.36,2.84)
 shadeSpots.push([x,z,w*1.52,d*2])
 for(let j=0;j<=count;j++){
  const a=x+w*(j/count-.5)
  for(let s of [-1,1]){
   const b=z+s*d/2
   rod(iron,[a,0,b],[a,3+s*.13,b],.043)
   block(a,b,.084,.084,3.16)
   box(white,a,.22,b,.137,.445,.137)
   if(j===0)box(iron,x,2.943+s*.124,b,w,.107,.093)
  }
  rod(iron,[a,2.66,z-d/2],[a,2.66,z+d/2],.032)
  for(let k=0;k<8;k++){
   const node=i=>[a,i%2?2.66:2.959+(i-4)*.032,z+d*(i/8-.5)]
   rod(iron,node(k),node(k+1),.022)
  }
 }
 for(let a=x-w/2;a<x+w/2;a+=.363)box(0x555c5e,a,3.069,z,.042,.036,d+.412,-.059)
}
export function parking(kit){
 const {box,add,finish,shadeSpots,block,rod,round}=kit
 add(finish.pavers,0xe3dbd7,83.41,.001,-82.27,27.6,.052,14.4)
 for(let j=0;j<72;j++)box(j%3?0xd1ae91:0xc3a288,70+j*.379,.033,-82.31,.368,.016,.23)
 box(0xb0a397,87.8,.005,-74.93,20.4,.049,7.68)
 box(0xb5b3ab,87.8,.255,-71.3,20.4,.513,.18)
 block(87.8,-71.3,20.4,.18,.52)
 shelter(kit,85,-74.62,13.9,5.34,4)
 shelter(kit,94.91,-76.24,5.32,8.53,1)
 car(kit,94.9,-78.85,PI/2,white);car(kit,94.9,-75.21,PI/2,0x222634)
 for(let i=0;i<9;i++)motorcycle(kit,79+i*1.47,-74.34,.18+i*.08,[0x136593,iron,red,0x22222e][i%4],i>=6)
 for(const [x,z,a,color,bike] of [[68.91,-84.52,1.25,iron],[71.23,-84.51,1.22,0x552327],[78.8,-78.35,.43,0x235375],[80.54,-78.29,.32,red],[82.54,-78.65,.72,iron],[78.62,-76.5,1.69,grey],[86.72,-85.64,-1.3,red],[77.55,-85.6,.39,iron,true],[88.56,-86.53,1.38,iron,true]])
  motorcycle(kit,x,z,a,color,bike)
 // Stainless ramp rail by the red bin.
 for(let y of [.54,.81,1.06])rod(grey,[84,y,-87.89],[90,y-.29,-87.89],.026)
 for(let i=0;i<=4;i++)rod(grey,[84+i*1.5,.03,-87.89],[84+i*1.5,1.06-i*.072,-87.89],.036)
 add(round,red,90.73,.51,-87.68,.35,.96,.35);add(round,white,90.73,.93,-87.68,.365,.042,.365)
 shadeSpots.push([72,-84,6,1.8],[82,-87.23,12,6])
}

// Three-wheeler with a curved hood, open sides, spare tyre and painted tail.
export const rickshaw=(kit,x,z,angle,paint,driver=false)=>kit.group('car',()=>rickshawParts(kit,x,z,angle,paint,driver),angle)
function rickshawParts(kit,x,z,angle,paint,driver=false){
 const {part,shape,bar}=vehicle(kit,x,z,angle,1.47,2.68,2.05)
 const {cyl,round}=kit,trim=0xe2ab4c,hood=0x203233
 part(paint,0,.513,-.12,1.41,.36,2.07)
 part(iron,0,.31,-.12,1.373,.12,2.09)
 part(paint,0,.967,-1.089,1.43,.69,.168)
 part(0x653329,0,.781,-.86,1.251,.175,.442)
 part(0x532b29,0,1.049,-.99,1.221,.444,.091)
 part(0x482627,0,.781,.41,.89,.149,.38)
 part(hood,0,1.991,-.06,1.29,.106,2.26)
 part(0x427474,0,2.034,-.06,1.07,.064,2.184)
 for(const side of [-1,1]){
  part(paint,side*.67,.744,-.67,.087,.32,.921)
  part(hood,side*.679,1.53,-.761,.075,.861,.612)
  part(trim,side*.714,1.53,-.51,.024,.855,.049)
  for(let v of [-1.06,.04])bar([.67*side,.61,v],[.67*side,1.94,v],.022)
  bar([.56*side,.71,.816],[.621*side,1.94,1.024],.028,iron)
  bar([.67*side,.969,-.41],[.67*side,.97,.463],.031,grey)
  part(hood,side*.648,1.929,-.06,.16,.13,2.26)
  part(red,side*.609,.65,-1.186,.15,.181,.048)
  part(trim,side*.602,.799,-1.186,.156,.071,.046)
  for(let k=0;k<11;k++){
   const u=k*.195-1.04
   bar([side*.719,1.915,u],[side*.718,1.826+.025*(k%2),u],.017,k%2?trim:0xc74327)
  }
 }
 for(let [a,b,c] of [[.646,.33,-.73],[-.646,.33,-.73],[0,.33,1.054],[.691,.893,.019]]){
  for(let [r,l,col] of [[.304,.147,tire],[.19,.152,grey],[.15,.156,paint],[.067,.16,iron]])
   shape(round,col,a,b,c,r,l,r,0,0,PI/2)
 }
 bar([0,.33,1.05],[0,1.124,.831],.067,grey)
 bar([-.35,1.137,.814],[.35,1.137,.814],.035,iron)
 shape(cyl,0xffebb9,0,.89,1.043,.123,.13,.123,PI/2)
 part(0x62afbc,0,.967,-1.181,1.211,.378,.02)
 for(let j=-2;j<=2;j++){
  shape(cyl,j%2?0xffc154:0xe7e6a1,.215*j,.914,-1.2,.113,.022,.112,PI/2)
  part(trim,j*.239,1.226,-1.194,.163,.048,.032)
 }
 for(let y of [.411,.519,1.361])bar([-.72,y,-1.248],[.72,y,-1.248],.024)
 if(driver){
  // Merged into the moving three-wheeler. Hands follow its handlebar.
  const sphere=new T.SphereGeometry(1,12,8),skin=0xb2764f
  shape(sphere,0x245581,0,1.116,.388,.222,.343,.148,.071)
  shape(cyl,skin,0,1.445,.42,.067,.126,.069)
  shape(sphere,skin,0,1.597,.442,.11,.141,.12)
  shape(sphere,0x282324,0,1.662,.42,.119,.107,.128)
  shape(sphere,0x553d34,0,1.505,.498,.079,.052,.064)
  shape(sphere,skin,0,1.573,.558,.022,.03,.017)
  for(let s of [-1,1]){
   shape(sphere,skin,s*.103,1.589,.447,.019,.031,.022)
   shape(sphere,0x262222,s*.041,1.616,.553,.013,.008,.008)
   shape(sphere,0x245581,s*.166,1.309,.411,.078,.103,.088)
   bar([s*.166,1.31,.41],[s*.252,1.128,.572],.07,0x276b94)
   bar([s*.252,1.128,.57],[s*.28,1.145,.81],.048,skin)
   shape(sphere,skin,s*.28,1.145,.81,.052,.052,.062)
   bar([s*.114,.879,.43],[s*.21,.738,.782],.091,0x4c453e)
   bar([s*.21,.738,.782],[s*.22,.511,.659],.067,0x4c453e)
  }
 }
}
