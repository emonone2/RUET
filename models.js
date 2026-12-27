import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const navy=0x202f41,dark=0x101923,grey=0x47566b,ivory=0xe9e5da,orange=0xff5920
const pi=Math.PI
function parts(){
 const root=new T.Group(),pieces=[[],[]]
 function put(g,c,x,y,z,a=0,b=0,d=0,lit=false){
   g=g.index?g.toNonIndexed():g
   g.rotateX(a);g.rotateY(b);g.rotateZ(d);g.translate(x,y,z)
   let colors=[],col=new T.Color(c)
   for(let i=0;i<g.attributes.position.count;i++)colors.push(col.r,col.g,col.b)
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));pieces[+lit].push(g)
 }
 const box=(c,x,y,z,w,h,l,r=.007,a=0,b=0,d=0,lit=false)=>put(r?new RoundedBoxGeometry(w,h,l,1,r):new T.BoxGeometry(w,h,l),c,x,y,z,a,b,d,lit)
 const tube=(c,x,y,z,r,l,a=pi/2,lit=false)=>put(new T.CylinderGeometry(r,r,l,16),c,x,y,z,a,0,0,lit)
 function finish(){
  pieces.forEach((arr,i)=>{
   if(!arr.length)return
   const m=i?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x323238})
   root.add(new T.Mesh(mergeGeometries(arr),m))
  })
  return root
 }
 return {box,tube,put,finish}
}
export function weapon(){
 const {box,tube,put,finish}=parts()
 // Barrel shroud, heat vents and long rail
 tube(dark,0,0,-.45,.039,.42)
 tube(orange,0,0,-.561,.044,.03)
 tube(navy,0,0,-.625,.052,.1)
 for(let j=0;j<5;j++)tube(grey,0,0,-.668+j*.017,.053,.006)
 box(navy,0,-.014,-.345,.137,.156,.37,.028)
 box(ivory,0,.016,-.318,.146,.098,.365,.021)
 for(let s of [-1,1]){
   box(dark,s*.073,.013,-.34,.008,.043,.256)
   for(let j=0;j<7;j++)box(navy,s*.08,.014,-.444+j*.034,.014,.046,.012,.002,-.29)
   box(orange,s*.072,-.041,-.344,.01,.011,.289,.002)
 }
 box(dark,0,.068,-.18,.079,.02,.59)
 for(let i=0;i<24;i++)box(grey,0,.081,-.463+i*.024,.086,.012,.014,.002)
 box(navy,0,0,.051,.172,.142,.41,.026)
 box(ivory,0,-.02,-.024,.184,.155,.293,.023)
 box(navy,0,-.092,.017,.177,.047,.35)
 box(grey,0,-.016,.173,.187,.154,.142,.017)
 box(orange,0,-.013,.138,.191,.15,.048,.014)
 box(dark,0,0,.246,.172,.139,.091,.022)
 for(let s of [-1,1]){
   box(navy,s*.092,.015,-.008,.012,.05,.214)
   box(0x4af7ff,s*.099,.015,-.018,.004,.009,.145,0,0,0,0,true)
   for(let j=0;j<3;j++)box(orange,s*.093,-.046,-.119+j*.026,.012,.052,.014,.002,-.38)
   for(let z of [-.145,.067,.201])box(dark,s*.095,-.051,z,.01,.016,.016,.006)
 }
 // Raised reflex sight
 box(dark,0,.1,.016,.127,.042,.151)
 box(orange,0,.121,.017,.13,.011,.139,.003)
 box(grey,0,.129,.017,.127,.014,.142)
 for(let s of [-1,1]){
   box(navy,.051*s,.17,.013,.018,.081,.053,.005)
   box(navy,.04*s,.22,.013,.019,.044,.053,.004,0,0,s*.67)
   box(0x5affff,s*.038,.116,.094,.017,.007,.004,0,0,0,0,true)
 }
 box(dark,0,.236,.013,.067,.014,.053)
 box(navy,0,.105,-.444,.029,.047,.022)
 box(orange,0,.126,-.444,.01,.014,.024,0,0,0,0,true)
 // Support arm, armored glove
 put(new T.CylinderGeometry(.076,.109,.56,12),0x314657,-.23,-.253,-.117,1.05,.51,-.3)
 box(dark,-.105,-.138,-.315,.173,.143,.196,.045,.13,.1,-.38)
 for(let i=0;i<4;i++)box(navy,-.076,-.076,-.403+i*.044,.081,.111,.043,.018,0,0,.35)
 box(0x47535a,-.134,-.034,-.289,.079,.073,.155,.028,.37)
 box(orange,-.149,-.118,-.193,.142,.038,.04,.009,0,0,.54)
 const root=finish()
 const flash=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffed9b}))
 flash.position.z=-.765;flash.scale.set(.1,.1,.246);flash.visible=false;root.add(flash)
 return {root,flash}
}
export function drone(){
 const {put,box,tube,finish}=parts()
 box(navy,0,0,0,1.17,.58,.92,.21)
 box(0xf34220,0,.142,-.03,1.24,.43,.86,.15)
 box(dark,0,.048,.379,1.09,.31,.22,.094)
 box(0xff3213,0,.065,.494,.83,.075,.022,.009,0,0,0,true)
 tube(dark,0,-.008,.505,.208,.123)
 tube(0xff1d0c,0,-.008,.576,.156,.041,pi/2,true)
 tube(0xffdb97,0,-.008,.601,.081,.022,pi/2,true)
 for(let s of [-1,1]){
   box(grey,.48*s,-.37,0,.073,.42,.125,.02,0,0,s*.46)
   box(dark,.577*s,-.56,.02,.093,.087,.54,.03)
   box(ivory,.416*s,.274,.022,.078,.197,.71,.02)
   for(let a of [-1,1]){
    box(navy,s*.763,.07,.39*a,.97,.131,.14,.038,0,-s*a*.46,s*.11)
    tube(dark,s*1.085,.173,.604*a,.183,.282,0)
    tube(0xff3d14,s*1.085,.192,.604*a,.19,.059,0,true)
    put(new T.TorusGeometry(.53,.04,6,24),navy,s*1.085,.305,.604*a,pi/2)
    tube(orange,s*1.085,.365,.604*a,.105,.113,0)
   }
 }
 const m=finish(),spin=[]
 for(let x of [-1.085,1.085])for(let z of [-.604,.604]){
  const blade=new T.Mesh(new T.BoxGeometry(1,.035,.098),new T.MeshBasicMaterial({color:dark}))
  blade.position.set(x,.332,z);spin.push(blade);m.add(blade)
 }
 m.userData.spin=spin
 return m
}
