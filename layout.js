import {hallX,hallPoint} from './hall-district.js'
import {archX,archZ,archPoint,archGate,towerSite,westRoad,groveTracks} from './arch-site.js'
// Schematic local coordinates, with the main gate at the origin.
// North is -Z. Geometry, map, radar and the tour all use this same frame.
export const court={name:'LOW CG CHOTTOR',x:13.5,z:-10,trees:[[11.6,-6.65],[11.36,-13.32]]}
// Local +Z points outwards. The models, map and seating positions share these axes.
export const benches=[[0,1],[1,0],[0,-1],[-1,0]].map(([dx,dz])=>({
 x:court.x+dx*2.1,z:court.z+dz*2.1,dx,dz,length:2.04,width:.475
}))
export const cafe={front:73.5,axis:-21.5}
// V05. The garden gate, both blue cornices and the pump share one lane.
// The road past the food stalls starts slightly east of its T-junction.
export const civilLane=-48.8
// The gate is on the centre line of the blue Civil court, see civil-court.js.
export const ceLab={gate:-51.2,z:-144.6,depth:21.8,span:38.2}
// Studio and gallery measurements are local to the group, see arch-site.js.
export const studio={face:-51.7,palmX:-48.98,planters:[-73.9,-79.15,-83.74],bus:[-51.87,-88.5],busScale:.8,busYaw:Math.PI-.42}
export const civilLink={west:-70,east:-62,north:-101,south:-85.5}
// Marked plots along the western end of the library road.
export const ziaHall={x:-94,z:-281,w:54,d:17,front:-272.5}
export const urp={x:-60.6,z:-204.5,w:20,d:14,front:-197.5,lane:civilLane}
export const blueNorth={x:-60.6,z:-229,w:20,d:14,front:-222}
export const pump={x:-44,z:-243,w:4.6,d:5}
export const laneBuildings=[
 ['PUMP HOUSE',pump.x,pump.z,pump.w,pump.d],
 ['UTILITY ROOM',-35,-240,4.3,3.6],
 ['NORTH SHED',-56.9,-267.8,19.2,6.2],
 ['POND HUT',-40.1,-181.4,3.6,3.3]
]
export const waterTower={x:-20,z:-241}
// The east bank is filled in with earth, over the old landing.
export const pond={x:-23,z:-155,rx:12.5,rz:30,level:.065}
export const cme={name:'CME',front:28.5,z:-159.2,depth:25.92,width:12.6,lettersX:10.2}
// Heat Engine Lab keeps its full length and faces the CME parking court.
export const heatLab={x:21.25,z:-182.4,w:26,d:7.6,walkX:5.55}
// The former lab sites and two banks share the same trees on the map
// and in the 3D scene. Each entry is [x, z, scale, optional variety].
export const labTrees=[
 [18.86,-207.4,1.15,'marked'],[23.4,-204.58,.94],[25.69,-210.6,1.22],
 [30.23,-206.9,1.09,'flower'],[35.73,-209.35,1.14],[40.2,-205.13,1,'marked'],
 [36.2,-181.6,.83,'marked'],[39.92,-177.4,.97],[38.28,-188.77,1.16],
 [44.13,-185.19,1.3,'flower'],[48.83,-190.63,.93],[49.68,-180.66,1.15],
 [46.87,-176.02,.82,'marked'],[43.55,-192.74,.82,'marked']
]
// Trees on the filled ground: the former cross road north of the pond, then
// the east bank. Each entry is [x, z, scale, optional variety].
export const soilTrees=[
 [-40.6,-192.9,.98],[-34.2,-193.3,1.05,'flower'],[-27.6,-192.6,1.02],[-20.6,-193.2,1.08],
 [-14.2,-192.8,.98],[-7.6,-192.4,1.02],
 [-11.7,-176.3,1],[-9.9,-168,1.06],[-9,-161.4,.96,'flower'],[-8.7,-154.9,1.04],[-9.2,-148.3,.98],[-10.3,-141.8,1.02]
]
// Two open lawns: beside the water tower and south of the Civil lane.
export const lawnTrees=[
 [-31.6,-233.9,1.12],[-28.6,-230.6,1.02],[-14.1,-244.4,1.08],[-9.4,-233.6,1.12,'flower'],[-32.4,-225,1.05],[-24.6,-225.4,1.1],
 [-58.2,-114.6,1.05],[-61.4,-110,1.12],[-62,-101.8,1.02],[-51.4,-104,1.14,'flower'],[-55.2,-98.8,1.05]
]
// Trees over the closed south end of the avenue and beside both offices.
export const officeTrees=[
 [-55,-46,.86],[-54.2,-53.6,.9,'flower'],[-46.6,-48.8,1.06],[-42.4,-42.8,1],[-40.6,-52.4,.95],[-50,-58,.82],[-48.8,-41.2,.9],
 [-31,-44.6,.95],[-29.8,-51,1,'flower'],[-29,-57.4,.88]
]
export const bankTrees=[
 [-37.17,-187.27,1.11],[-31.64,-188.24,1.18,'marked'],[-28.52,-183.76,.98],
 [-23.58,-187.5,1.14,'flower'],[-18.86,-188.07,.9],[-10.63,-187.74,1.1,'marked'],
 [-6.73,-185.58,1.14],[-35.84,-197.92,.84,'marked'],[-22.24,-197.82,1.07],
 [-14.43,-198.03,.96,'marked'],[-8.5,-197.26,.83],
 [-12.45,-181.43,1.06],[-7.14,-175.97,.95,'flower'],[-7.74,-170.72,1.02],
 [-5.98,-164.37,.91,'marked'],[-5.86,-159.77,.86],[-5.86,-151.18,1.04,'marked'],
 [-6.37,-145.55,.84]
]
export const parkingTrees=[[18,-168.8],[22.7,-171.2],[11.6,-175.5]]
// The tower retains its 23 x 19 m plan, leaving room for the pond road.
export const academicTower={x:-21,z:pond.z+pond.rz+16,w:23,d:19,floors:9}
// One building, with a rear return alongside the low lab shed. Use the
// same outline for the model, its roof, the radar and the survey map.
export const me={west:8.5,east:53.5,north:-120,front:-84.5,shoulder:31.1,rear:-102.5,
 entrance:19,gate:43,floors:9,storey:3.38}
export const meOutline=[
 [me.west,me.front],[me.east,me.front],[me.east,me.rear],
 [me.shoulder,me.rear],[me.shoulder,me.north],[me.west,me.north]
]
// The administration return covers the western approach and both bus bays.
// It continues west to the far lane, solid from the ground up beyond `infill`.
// The two signs span `open`. Distances are measured west of x = 0.
export const adminWest={near:33.5,far:67,infill:28.75,open:[37.7,48.3]}
export const adminBay={firstPost:4.35,width:4.52,length:13.86,postWidth:.46}
// The ground floor is open from the passage to this wall, measured the same way.
export const adminOpen=24.2
// Drive beside the pillared offices. It passes under Administration, whose
// south face is at `front`, and meets the road below the upper floor.
export const officeDrive={x:-20.75,width:6,south:-39.4,front:-62,north:-79}
export const onOfficeDrive=(x,z,m=0)=>x>-23.75-m&&x<-16.5&&z<-38&&z>-80
// Short drive from the avenue along the north front of Administration, up to
// the sheet fence that closes off the ground in front of the tower.
export const adminDrive=[-5.2,-8,-11,-14,-16.5].map(x=>[x,-89.75])
export const onAdminDrive=(x,z,m=0)=>x<-3.3&&x>-5.2&&Math.abs(z+89.75)<2.6+m||adminDrive.some(([u,v],i)=>{
 if(!i)return false
 const [a,b]=adminDrive[i-1],t=Math.max(0,Math.min(1,((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2)))
 return Math.hypot(x-a-t*(u-a),z-b-t*(v-b))<1.8+m
})
// Widened corner of the avenue in front of the tower: the sheet fence behind it,
// and the edge of the paving that it meets.
export const towerFence=[[-17.2,-88.05],[-17.1,-91.4],[-16.2,-93],[-14.6,-93.6],[-9.6,-93.6],[-8,-94.4],[-7.2,-96.2],[-6.7,-106.7],[-4.94,-109.08]]
// The same sheets run along the east side of the avenue, from Administration to
// the older hoarding, and beside the west avenue along the tower's plot.
export const eastFence=[[6.2,-74.15],[6.65,-77],[6.65,-81],[6.2,-84.5],[5,-87.8],[4.95,-105.4],[6.46,-107.7]]
export const westFence=[[-38.25,-88.05],[-38.45,-101.6]]
export const towerApron={outer:[[-17.1,-93.5],[-9.6,-93.5],[-8,-94.3],[-7.15,-96.2],[-6.65,-106.7],[-4.9,-109]],
 inner:[[-17.1,-91.4],[-9.6,-91.4],[-5,-91.2],[-3.2,-92.4],[-3.2,-106.7],[-3.2,-109]]}
export const onTowerApron=(x,z,m=0)=>x<-3.3&&z<-91+m&&(x>-7.2-m&&z>-108.5-m||x>-17.2-m&&z>-93.6-m)
// A single block between the EEE lane and the Electronics Lab lane.
export const eastBlock={west:65,east:96.5,north:-219,south:-169.5,lobby:-202,entry:84,floors:10}
// Tree positions in the two marked strips. The first wraps the bend
// behind CME. The second leaves space for the shed and parked car.
export const cmeTrees=[
 [43.02,-173.8,.86,'marked'],[43.34,-168.85,.83],[43.04,-163.63,.77,'marked'],
 [48.29,-172.74,1.17],[51.6,-170.5,.89,'flower'],[48.83,-167.61,1.25,'marked'],
 [53.03,-165.13,1.17],[49.16,-163.54,.88],[46.36,-158.21,.95,'flower'],
 [51.42,-157.86,1.16,'marked'],[54.09,-158.69,.92],[43.29,-157.66,.82],
 [32.39,-143.96,.94,'marked'],[36.45,-144.17,1.08],[40.27,-145.39,.83,'marked'],
 [34.71,-140.86,1.13,'flower'],[32.33,-137.03,.81],[37.77,-137.29,1.17,'marked'],
 [42.21,-138.03,.96],[44.37,-141.61,.85,'marked'],[47.97,-140.1,1.05],
 [46.51,-136.86,.92,'flower']
]
// The two EEE driveways share a planted median. The same offsets are
// used for the 3D fence, map, route and planted beds.
export const eee={z:-146.5,gate:63.5,lane:3.55,wing:4.7,back:7}
// Unnamed buildings seen obliquely, shared by the scene and both maps.
export const labSheds=[
 [42,-114.51,20.38,21.89,4.48],
 [46.26,-148.84,9.16,9.3,4.31],
 [47.9,-204.8,8.09,10.59,3.15,true],
 [46.98,-228.5,3.17,3.66,3.48],
 [28.3,-262.51,23,6.85,3.7,true]
]
// Map rectangle in world coordinates, including the west hall district.
export const atlasBounds=[-150,-546,280,590]
// Gate drive runs between the raised terrace and the admin passage. It
// turns north along the existing west avenue, opposite Architecture.
export const gateTurn=[-43,-33.6]
// Shed at the south end of the west road, its floor in front, and the bays (x)
// where the three buses stand. The other bays are empty.
export const garage={x:-88,z:-11,w:31,d:12}
export const busBays=[-80.25,-90.58,-95.75]
export const inGarageYard=(x,z,m=0)=>x>-104.5-m&&x<-68.5+m&&z<-1&&z>-27-m||Math.abs(x+75)<3.6+m&&z<-20&&z>-36
// Old trees west of the road, in front of the garage.
export const garageTrees=[[-83,-31.4,1.12,'marked'],[-92.6,-33,1.2,'marked'],[-101.5,-31.2,1.05,'marked']]
export const civilWalk={z:-120.2,east:-46.4,west:-80.6,width:2.2}
export const roads=[]
// Roads that gave way to the central field. The seeded planting still counts
// them, so the trees outside the field stay where they were.
export const formerRoads=[],newRoads=[]
// Main gate: extent of the IN pillar, the two openings, and the centre line
// and width of the west road between the opening and its straight run.
export const gatePlan={pillar:[-16.5,-14.6],inEnd:-12.2,outStart:10.9,outEnd:15.5,
 drive:Array.from({length:15},(_,i)=>{const t=i/14,s=t*t*(3-2*t);return [-9.4-3.9*s,-.3-15.7*t,5.7+2.9*s]})}
export const gateDrive=[]
function route(width,...points){
 for(let i=1;i<points.length;i++)roads.push([...points[i-1].slice(0,2),...points[i].slice(0,2),width])
}
// Highway, campus frontage and avenue. The admin block ends the first axis.
route(26,[-190,18.5],[180,18.5])
route(10,[109,18.5],[109,-271],[120,-381],[159,-477])
route(18,[0,6],[0,-42])
// Second way in, through the west side of the gate past the planted median.
// It leaves the IN opening and eases out to its own line in one curve.
swap(()=>route(8.6,[-13.3,1],[-13.3,-34]),()=>{
 const {drive}=gatePlan
 drive.forEach(([x,z,w],i)=>{if(i)route((w+drive[i-1][2])/2,drive[i-1],[x,z])})
 gateDrive.push(...roads.slice(-drive.length+1))
 route(8.6,drive.at(-1),[-13.3,-34])
})
route(6.2,[0,-36.2],[-20,-36.2],gateTurn)
// The avenue starts at the north front of Administration.
swap(()=>route(8,[-43,-62.5],[-43,-122]),()=>route(8,[-43,-89.4],[-43,-122]))
route(5.4,[-43,-122],[civilLane,-139],[civilLane,-156])
route(3.15,[civilLane,-156],[civilLane,-253])
// The engineering wing closes the old cut-through. Use the west corner.
swap(()=>route(3,[-21,-36.1],[-21,-56]),()=>route(officeDrive.width,[officeDrive.x,-38],[officeDrive.x,-80]))
route(2.5,[-64,-34],[-64,-39.5])
// Footpath along the south side of the Civil court, out to the west road.
route(civilWalk.width,[civilWalk.east,civilWalk.z],[civilWalk.west,civilWalk.z])
route(7,[0,-41],[17,-41],[31,-54])
route(9,[31,-54],[42,-67],[50,-67],[56.5,-69],[58,-74],[58,-82])
route(4.9,[58,-82],[58,-211],[54,-253])
// The west spur now ends at the bus bays, with a foot passage along the wall.
swap(()=>route(6,[-43,-82],[-15,-82]),()=>route(6,[-27.6,-82],[-15,-82]))
route(2,[-16,-82],[-16,-76.2],[0,-76.2])
route(6,[0,-79.5],[29,-79.5])
route(7,[0,-82],[0,-256])
route(5,[-43,-122],[0,-122])
route(5,[0,-133],[58,-133])
// Two paved approaches split around the CME letters, then meet at the portico.
route(3.5,[0,-164.7],[15.9,-164.7],[22,-163.9],[26.2,cme.z])
route(3.3,[0,-153.8],[16.5,-153.8],[22,-154.5],[26.2,cme.z])
route(3.8,[25.2,cme.z],[30.6,cme.z])
route(4,[14,-164.7],[14,-173])
route(4,[14,-189],[14,-225],[0,-225])
route(4,[0,-189],[17,-189])
// Turn off the pond road onto the lab frontage, then north to the gardens.
route(2.1,[0,-178],[heatLab.walkX,-178],[heatLab.walkX,-189])
route(2.1,[heatLab.walkX,-178],[heatLab.x-heatLab.w/2+1,-178])
// Library junction. The sign in 3.mp4 (frame 1989) points east to
// Transport and the Guest House, west to Architecture, BECM and Zia Hall.
route(7,hallPoint(-75,-253),[95,-253])
// The library and the circular tree court stay east of the turn.
function swap(before,after){
 const n=roads.length
 before();formerRoads.push(...roads.splice(n))
 after();newRoads.push(...roads.slice(n))
}
function hallLane(w,...points){route(w,...points.map(([x,z])=>hallPoint(x,z)))}
route(2.6,[-24.2,-253],[-24.2,-287],[-23,-296],[-23,-305])
swap(()=>hallLane(7,[14,-253],[14,-283],[9,-299],[9,-432]),()=>hallLane(7,[14,-253],[14,-283],[9,-299],[9,-516]))
swap(()=>hallLane(4,[-28,-305],[9,-305],[42,-305]),()=>hallLane(4,[9,-305],[42,-305]))
// The sports centre now stands across this short spur.
swap(()=>hallLane(4,[42,-305],[42,-311]),()=>{})
hallLane(3,[-28,-305],[-28,-315])
hallLane(4,[9,-315],[-28,-315],[-28,-353])
hallLane(4,[9,-341],[-16,-341])
swap(()=>hallLane(3,[9,-326],[21,-326],[21,-357]),()=>hallLane(3,[9,-326],[21,-326],[21,-331]))
hallLane(3,[14,-264],[21,-264])
hallLane(3,[14,-279],[19,-279])
// The field gate faces the cross lane. Traffic skirts the workshop's south wall.
swap(()=>{
 route(6,hallPoint(-78,-353),[12,-353],[15,-345],[15,-337],[44,-337],[44,-353],[79,-353])
 route(3.8,[6,-353],[6,-350],[15,-345.75],[18,-345.75])
 route(3.6,[7.5,-353],[7.5,-357.5])
 route(4,[15,-305],[15,-337])
},()=>{
 route(6,hallPoint(-78,-353),hallPoint(9,-353))
 route(4,[15,-305],[15,-327])
 route(3.8,[15,-312.75],[18,-312.75])
})
route(4,[11,-253],[11,-305])
route(2.5,[27,-253],[27,-259])
// North of the field the cross road leaves Hall Road at the fork with the palms.
swap(()=>route(5,hallPoint(-76,-427),[84,-427]),()=>{
 route(5,hallPoint(9,-452),[84,-452])
 route(5,[84,-440],[84,-452])
 route(4,hallPoint(9,-368),hallPoint(-19,-368))
})
// The blue roof, shutters and guest-house approach form a single group
// southeast of the field in the drone view and the 11–16 min walking tour.
route(5,[61,-253],[61,-302],[84,-353],[84,-440])
route(4,[61,-284],[88,-284],[88,-292])
route(2.5,[71,-284],[71,-292])
route(3,[81,-253],[81,-260])
route(2.5,[45.4,-253],[45.4,-258])
route(4,[61,-302],[42,-305],hallPoint(42,-305))
// The west road narrows beside Administration, then turns east for the gate.
route(6,[-75,towerSite.lane],[-75,westRoad.mouth.south])
route(westRoad.mouth.width,[westRoad.mouth.x,westRoad.mouth.south],[westRoad.mouth.x,westRoad.south])
route(westRoad.width,[westRoad.x,westRoad.south],[westRoad.x,westRoad.north])
route(6,[-75,-68],[-87.5,-89])
route(7,[-76,-72],[-80,-88])
hallLane(4,[-75,-253],[-75,-427])
// The footpath passes north of the extended administration block.
route(3,[-75,-91],[-43,-91])
route(6,[0,-41],[0,-84])
route(3,[me.entrance,-79.5],[me.entrance,me.front-2])
route(3,[80,-82],[80,-90])
route(2.6,[64,-36],[64,-29],[67,-27])
route(3,[22,-133],[22,-139])
route(3,[58,-161],[45,-161],[45,-176])
route(3,[14,-195],[21,-195],[21,-201.2],[42,-201.2])
route(3,[14,-225],[33,-225],[33,-230])
swap(()=>route(3,[academicTower.x,-82],[academicTower.x,academicTower.z+academicTower.d/2]),()=>{})
route(3,[civilLane,-184],[-59,-184])

hallLane(3,[-42,-353],[-42,-365])
hallLane(3,[9,-310],[27,-310])
route(5,[9,-44],[24,-44],[49,-44],[54,-40],[57,-36],[88,-37])
route(4,[45,-67],[48,-59],[50,-51],[49,-44])
route(2,[50,-51],[58,-51])
route(3,[48,-44],[41,-35],[36,-32])
// The east lawn is crossed by narrow footpaths.
route(2,[9,-14.8],[13,-15.1],[34,-32],[51,-32],[67,-37])
route(1.8,[13,-41],[30,-23],[53,-23])
route(3,[53,-23],[66.7,-21.5])
route(2.1,[36,-32],[36,-14])
route(5,[58,-82],[94,-82])
route(3.2,[58,-128],[92,-128])
for(const side of [-1,1]){
 const z=eee.z+side*eee.lane
 route(3.65,[58,z],[84.2,z],[87,eee.z])
}
route(3,[87,eee.z],[91,eee.z])
route(2,[58,-165],[eastBlock.entry,-165],[eastBlock.entry,eastBlock.south])
route(3,[58,eastBlock.lobby],[eastBlock.west+4,eastBlock.lobby])
route(2,[56.67,-225],[82,-225])
route(3,[-43,ceLab.z],[ceLab.gate-ceLab.depth+8.4,ceLab.z])
route(4,[-72.4,-184],[-59,-184])
route(2,[civilLane,-176],[-63,-176])

// West academic side. The three approaches end in different courtyards.
route(4,archPoint(-62,-93),archPoint(-73,-93))
route(2.8,archPoint(-44,-108),archPoint(-57,-108),archPoint(-57,-112))
route(2.8,archPoint(-44,-76),archPoint(-44,-108))
route(2.8,archPoint(-44,-93),archPoint(-62,-93))
route(2.3,[civilLane,-217],[-72.6,-217])
route(2.8,[-59,-184],[-59,urp.front-1])
route(2.2,[-59,-217],[-59,blueNorth.front-1])
route(2.3,[0,-253],[0,-266])
route(2.3,[-5.7,-266],[-5.7,-270])
route(2.6,[82,-225],[82,-230])
hallLane(2.4,[26,-305],[26,-311])
hallLane(2.5,[15,-326],[30,-326])
swap(()=>hallLane(2.8,[9,-390],[24,-390]),()=>hallLane(2.8,[9,-390],[15.5,-390]))
route(4.4,[ziaHall.x,-253],[ziaHall.x,ziaHall.front+1])
route(2.2,[-43,-263],[ziaHall.x,-263],[ziaHall.x-26,-263])
route(3,[0,-266],[-14,-266])
hallLane(4,[9,-368],[-21,-368])
hallLane(4,[9,-388],[-6,-388])
hallLane(3,[-75,-391],[-44,-391])
hallLane(3,[-21,-391],[-21,-368])
// Openings from the west road to the portico and to the front lawn.
route(4,[-90,archZ(-76)],archPoint(-47,-76))
route(4,[-90,archGate.z],[-94,archGate.z])
for(const track of groveTracks)route(2,...track)
// The Engineering Office stands across the old lane. Go round its south end.
route(6,gateTurn,[-49.6,-33],[-72,-33],[-75,-36],[-75,towerSite.lane])
route(3.6,[-80,towerSite.z],[-104,towerSite.z])
// The garage lane beside the frontage is lawn again. The west road runs straight
// on to the apron of the new garage instead.
swap(()=>route(5,[-49.6,-4.5],[-49.6,-33]),()=>route(6,[-75,-36],[-75,-25.6]))
swap(()=>{},()=>{
 // The rounded corners at the avenue are added in grounds.js.
 route(3.6,[-3.2,-89.75],...adminDrive)
})
// Central field: open grass from the hall road fence to the east road, whose
// slanting stretch cuts off the south-east corner.
export const centralField={west:-36.5,south:-331,north:-446.5,east:80}
export const fieldEast=z=>z>-353?57+(-302-z)*23/51:centralField.east
export const inCentralField=(x,z,m=0)=>x>centralField.west-m&&x<fieldEast(z)+m&&z<centralField.south+m&&z>centralField.north-m
export const sportsCentre={x:-18.28,z:-320,w:42.44,d:8,door:-31}
export const fittingShop={x:28,z:-316,w:20,d:15}
// [name, x, z, width, depth, storeys, exterior family]
export const buildings=[
 ['ADMINISTRATION · IPE',0,-68,67,12,2,'admin'],
 ['ARCHITECTURE',archX(-59),archZ(-77),22,17,3,'architecture5'],
 ['CIVIL ENGINEERING',archX(-59),archZ(-110),22,18,5,'civil'],
 ['CE LAB',ceLab.gate-ceLab.depth/2,ceLab.z,ceLab.depth,ceLab.span,4,'civilCourt'],
 ['URP',urp.x,urp.z,urp.w,urp.d,2,'urp'],
 ['BECM',blueNorth.x,blueNorth.z,blueNorth.w,blueNorth.d,2,'becm'],
 ['ME & METROLOGY',(me.west+me.east)/2,(me.front+me.north)/2,me.east-me.west,me.front-me.north,me.floors,'metrology'],
 ['FLUID MECHANICS',22,-141.9,17,7.6,2,'lab'],
 [cme.name,cme.front+cme.width/2,cme.z,cme.width,cme.depth,5,'cme'],
 ['HEAT ENGINE LAB',heatLab.x,heatLab.z,heatLab.w,heatLab.d,2,'heat'],
 ['BOILER LAB',33,-237,22,15,1,'lab'],
 ['CSE & ETE',80,-106.75,24,34.5,4,'cse'],
 ['EEE',81.5,eee.z,31,31,4,'eee'],
 ['EAST BLOCK',(eastBlock.west+eastBlock.east)/2,(eastBlock.north+eastBlock.south)/2,
  eastBlock.east-eastBlock.west,eastBlock.south-eastBlock.north,eastBlock.floors,'eastBlock'],
 ['ELECTRONICS LAB',82,-239,23,16,2,'lab'],
 ['ACADEMIC TOWER',academicTower.x,academicTower.z,academicTower.w,academicTower.d,academicTower.floors,'tower'],
 ['GUEST HOUSE',88,-300,18,13,4,'guest'],
 ['PHYSICAL EDUCATION',sportsCentre.x,sportsCentre.z,sportsCentre.w,sportsCentre.d,1,'sports'],
 ['SERVICE BLOCK',50.5,-264,18,11,2,'service'],
 ['TRANSPORT',80.5,-269,33,17,2,'garage'],
 ['SHAHIDUL ISLAM HALL',hallX(-42),-370,40,18,4,'road'],
 ['ZIA HALL',ziaHall.x,ziaHall.z,ziaHall.w,ziaHall.d,5,'zia'],
 ['SHER-E-BANGLA HALL',hallX(-16.5),-446,31,13,5,'road'],
 ['SHER-E-BANGLA WEST WING',hallX(-44),-413,12,46,5,'road'],
 ['INSTITUTE BUILDING',39.5,-285,36,26,9,'institute'],
 ['FITTING SHOP',fittingShop.x,fittingShop.z,fittingShop.w,fittingShop.d,1,'fitting'],
 ['RUET CANTEEN',hallX(33),-502,36,8,1,'road'],
 ['SHAHID ABDUL HAMID HALL',hallX(-48),-325,34,27,4,'hall'],
 ['TINSHED HALL',hallX(-12),-330,20,12,1,'tin'],
 ['TINSHED ANNEX',hallX(-12),-348,20,8,1,'tin'],
 ['CHARU ADDA',-30.85,-289.4,12.5,21.6,1,'adda'],
 ['WELDING SHOP',hallX(-3.9),-291,8.6,19,1,'road'],
 ['EAST TOWER',71.5,-300,10.6,13,10,'eastTower'],
 ['GATE TOWER',towerSite.x,towerSite.z,towerSite.w,towerSite.d,10,'westTower'],
 ['BUS GARAGE',garage.x,garage.z,garage.w,garage.d,1,'busGarage'],
 // This street side continues behind the existing Civil garden.
 ['CIVIL EAST',-69.62,-144.25,6.76,41.5,4,'civilEast']
]
// Blocks that stood by Hall Road before. The planting still counts on them.
export const formerBlocks=[[,hallX(-13),-388,13,30],[,hallX(-42),-373,40,18],[,hallX(-2),-450,39,18],[,hallX(-46),-450,33,17],[,hallX(65),-446,29,16],[,hallX(-2.1),-296,12,6]]
export const landmarks=[
 ['ENGINEERING OFFICE',-64,-51],['MAIN GATE',0,1],['SHAHEED MINAR',36,-9],['AUDITORIUM',72,-51],
 ['CAFETERIA',82,-21],['POND',pond.x,pond.z],['WATER TOWER',waterTower.x,waterTower.z],
 ['POND BANK',-21,-187.5],['LAB GARDENS',43,-183.8],
 ['CENTRAL LIBRARY',-7,-282],['SPORTS FIELD',hallX(46),-391],
 ...buildings.map(([name,x,z])=>[name,x,z])
]
// Name, camera position, focus point, menu FOV and optional close-up tour FOV.
const shots=[
 ['MAIN GATE',-4,2.45,26,-5.05,6.51,0,57],
 ['CAMPUS AERIAL',-31,78,68,1,0,-53,63],
 ['SHAHEED MINAR',36,2.6,-27,36,4.29,-8,56],
 ['AUDITORIUM',43,2.1,-49,61,4.15,-51,59],
 ['CENTRAL AVENUE',5.9,1.8,-8,3,4.8,-57,62],
 ['ADMINISTRATION',-1.55,1.89,-106.2,-3,4.02,-74,49,49],
 ['ACADEMIC TOWERS',3,41,-40,0,14,-101,58],
 ['ARCHITECTURE',-88,1.73,-124,-102,4.73,-132,60,60],
 ['CIVIL ENGINEERING',-90,1.86,-153,-105,8,-167,67],
 ['POND',-5.71,1.85,pond.z,-22,.21,-160,60,60],
 ['WATER TOWER',-14.8,3,-217,waterTower.x,10,waterTower.z,58,58],
 ['ME & METROLOGY',17,24,-50,29,17,-96,58,58],
 ['LAB AVENUE',58,2,-158,57,5,-245,64],
 ['CSE & ETE',72.7,1.72,-81.86,80,5.9,-90,63,63],
 ['EEE',57.08,1.71,-141.19,85,4.52,-148.9,58,58],
 ['CENTRAL LIBRARY',-12,3,-250,-7,8,-282,58],
 ['NORTH CAMPUS',-22,65,-234,-23,3,-363,59],
 ['SPORTS FIELD',hallX(44),4,-358,hallX(43),4,-418,62],
 ['RESIDENTIAL HALLS',hallX(20),34,-372,hallX(-30),6,-425,66],
 ['TRANSPORT',62.8,2,-251,79,3,-266,65],
 ['CAFETERIA',53.1,1.82,-21.5,73.5,4.24,-21.5,55,55],
 ['CSE WALK',60.1,1.72,-81.95,90,4.79,-82.96,58,58],
 ['CYCLE PARKING',73.1,1.71,-82.26,89,2,-80.8,57,57],
 ['ME EAST FRONT',42,1.81,-60.52,42.06,8.5,-84.5,54,54],
 ['ADMIN PASSAGE',-.86,1.76,-35.2,0,3.69,-62,54,54],
 ['POND WALK',.11,1.76,-123,0,3.17,-168,58,58],
 ['GATE LAWN',26.5,1.78,-23,6,2.08,-4,56,56],
 ['TREE COURT',-22,1.68,-253,-39,3.45,-268,68,68],
 ['HALL ROAD',hallX(15.7),1.75,-248.9,hallX(14),2.92,-278,67,67],
 ['FIELD WALK',hallX(10.82),1.735,-355.9,hallX(4), .63,-375,56,56],
 ['LIBRARY WALK',-.72,1.735,-129,1.78,2.1,-149,55,55],
 ['GATE WALK',6,1.735,-11.61,10.66,3.31,-1.61,59,59],
 ['FOOD COURT WALK',hallX(13.46),1.735,-253.7,hallX(14),1.81,-270,59,59],
 ['TINSHED WALK',hallX(9.81),1.735,-299.1,hallX(9.2),1.38,-315,58,58],
 ['TOWER WALK',.17,1.735,-65.12,0,1.72,-83,60,60],
 ['AUDITORIUM WALK',42.72,1.735,-61.03,43,3.51,-79,60,60],
 ['TINSHED HALL',hallX(8.9),1.71,-340.94,hallX(-8),2.23,-341,56],
 ['SHAHID ABDUL HAMID HALL',hallX(7.99),1.85,-313.36,hallX(-5),2.62,-315,58],
 ['CHARU ADDA',hallX(12.9),1.71,-287.6,-30,3,-289.2,72,72],
 ['PHYSICAL EDUCATION',hallX(25.9),1.72,-304.3,hallX(26),2.08,-312,65],
 ['CE LAB',-45.33,1.82,ceLab.z,-65,3.7,ceLab.z,68,68],
 ['URP',-48.73,1.84,-191.8,-55.7,3.7,-198,64,64],
 ['FLUID MECHANICS',19,1.92,-131,22,3.6,-140,61],
 ['LAB GARDENS',45,1.8,-164.3,43,5,-180,69,69],
 ['HEAT ENGINE LAB',-.85,2.02,-177.05,8.1,3.42,-181.52,63,63],
 ['BOILER LAB',27,1.81,-223,33,2.91,-237,60],
 ['EAST BLOCK',38,41,-138,77,13,-190,62,62],
 ['EAST OVERVIEW',51.64,78,-125.99,59.34,0,-180.53,69,69],
 ['ELECTRONICS LAB',77,2,-223,82,4.1,-239,61],
 ['GUEST HOUSE',79.2,1.81,-278.5,87,5.35,-297,58],
 ['CAMPUS OVERVIEW',7,214,-197,7,0,-218,108,108],
 [court.name,8.75,1.68,-7.34,court.x,1.01,court.z,59,59],
 [cme.name,-.37,1.735,-154,16,2.86,-157.23,60,60],
 ['ZIA HALL',-73,2.13,-253,-98,7.2,-273,61,61],
 ['SHER-E-BANGLA HALL',hallX(1.5),1.8,-398.2,hallX(-30),7.5,-436,70,70],
 ['EAST TOWER',81,2.05,-279,72,13.7,-299,83,83],
 ['SERVICE BLOCK',53.91,1.85,-241,50.5,4.44,-260,60,60],
 ['LAB OVERVIEW',13,78,-161.06,26.67,0,-180.73,69,69],
 ['FIELD GATE',hallX(5.6),1.79,-322,hallX(15.32),2.2,-326,64],
 ['CIVIL GALLERY',archX(-53.6),1.71,archZ(-103.3),archX(-66),3.87,archZ(-108),68,68],
 ['CSE TO EEE',58.3,1.735,-70.21,35,3.05,-71.48,59,59],
 ['EEE COURTYARD',68.7,1.74,-150.04,90,5.36,-146.7,56,56],
 ['EAST LOBBY',57.8,1.9,eastBlock.lobby,76,9,-195.5,78,78],
 ['EAST ROAD WALK',57.2,1.735,-198,74.2,9.2,-202,69,69],
 ['GATE TOWER',-84.5,2,-79.6,-118,12.6,-79,84,84],
 ['BUS GARAGE',-75.4,2.07,-43,-83,3.1,-17,62,62],
 ['WEST APPROACH',11.88,78,-44,-44,0,-46,69,69],
 ['POND SIDE',-31.25,78,-96.59,-67.24,-7.5,-133.94,69,69],
 ['ZIA AND URP',7.88,78,-221.58,-55.99,3.27,-239.93,69,69],
 ['ARCHITECTURE COURT',archX(-50.85),1.74,archZ(-106.1),archX(-66.35),3.86,archZ(-85),55,55],
 ['STUDIO STAIR',archX(-53.2),1.75,archZ(-99),archX(-59.42),4.53,archZ(-86),60,60],
 ['ADMIN AND POND',58.41,78,-31.78,41.95,0,-122.5,69,69],
 ['PONDSIDE TOWER',-11.36,78,-50.86,-16.46,0,-103.76,69,69],
 ['POND BANK',-6,32,-144,-17,0,-185,65,65],
 ['ENGINEERING OFFICE',-74,1.75,-33.6,-64,5.4,-41,65,64],
 ['INSTITUTE BUILDING',26.1,2,-251,35,10,-278,64,62],
 ['FITTING SHOP',6,1.74,-317,18,3.52,-316.45,63,60],
 ['CIVIL EAST',-85,1.74,-129,-73,7.8,-139,67,67],
 ['BECM',-48.8,1.72,-215.75,-54.2,3.59,-222,64,64],
 ['SHAHIDUL ISLAM HALL',hallX(5.5),1.8,-368,hallX(-20),4,-368,62,62],
 ['RUET CANTEEN',hallX(17.5),1.8,-469,hallX(34),2.6,-500,68,68],
 ['WELDING SHOP',hallX(7),1.8,-281.5,hallX(-1),2.9,-286.5,64,64]
]
export const views=shots.map(([name,x,y,z,u,v,w,f,tourFov=69])=>
 [name,x,y,z,Math.atan2(x-u,z-w),Math.atan2(v-y,Math.hypot(x-u,z-w)),f,tourFov])

// Time along the walk in 20261228_123423. Preserve the final tilt and the
// rightward glance across the racks. A single input hands control to the player.
export const walkDuration=12.462
export function cseWalk(time){
 const t=Math.min(time,walkDuration)
 const ease=(a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)}
 const turn=ease(10.15,12.38),stride=t*10.66
 const x=60.1+1.077*t-.95*turn
 const z=-81.95+.32*ease(1,5)-.71*ease(6,11)+.031*Math.sin(stride*.5)
 const y=1.72+.019*Math.sin(stride)
 const yaw=-1.537-.081*ease(2,6)-.041*ease(7,9.9)+.919*turn
 const pitch=.102-.087*ease(2,7)+.578*turn+.003*Math.sin(stride)
 return [x,y,z,yaw,pitch]
}
