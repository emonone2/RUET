// Architecture (Academic Building 5), its gallery and the attached wing keep
// the coordinates they were modelled in. The whole group stands in the grove
// west of the academic wall, so everything it owns is placed with this offset.
export const archOffset=[-50,-56]
export const archX=x=>x+archOffset[0]
export const archZ=z=>z+archOffset[1]
export const archPoint=(x,z)=>[archX(x),archZ(z)]
// The broad west road runs right along the Architecture frontage, from the
// library road to the corner of Administration.
// Only its south end keeps the full width. Past `lawn` the eastern side is
// grass up to the Civil buildings, and the carriageway stays on the west.
export const westRoad={x:-85.5,width:11,south:-96,north:-253,mouth:{x:-82,width:18,south:-86.5}}
export const westLawn={west:-80,east:-73,south:-99,north:-249.5}
export const onWestRoad=(x,z)=>x>-95&&x<-80&&z<-68&&z>-250
// Second way in, level with the lawn. The first is on the portico axis.
export const archGate={z:-156}
// Short wall from the road edge to the Civil brick return.
export const wallReturn={z:-172.35,east:-92.9,west:-98.04}
export const inPark=(x,z)=>x>-138&&x<-81&&z<-172&&z>-248
// Two walking tracks meet near the outer wall.
export const groveTracks=[
 [[-90,-186.4],[-93.5,-188],[-102.5,-191.7],[-114.3,-195],[-124,-198.8],[-135,-202.8]],
 [[-135,-202.8],[-127.5,-206],[-114.3,-209.3],[-100.1,-213.2],[-90,-215.2]]
]
// Photocopy stalls stand in an opening of the wall opposite Zia Hall.
export const copyShops={x:-113,front:-244.2,width:4,depth:3.4,gap:.5,opening:[-119,-107]}
const nearTrack=(x,z)=>groveTracks.some(track=>track.some(([u,v],i)=>{
 if(!i)return false
 const [a,b]=track[i-1],dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
 return Math.hypot(a+dx*t-x,b+dz*t-z)<3.3
}))
// The unidentified house across the clearing in V05 P14.
export const westAnnex={x:-104,z:-225,w:8,d:14}
const inClearing=(x,z)=>x>westAnnex.x-westAnnex.w/2-1&&x<-90&&Math.abs(z-westAnnex.z)<westAnnex.d/2+2
export const keepClear=(x,z)=>inClearing(x,z)||nearTrack(x,z)||Math.abs(x-copyShops.x)<8&&z<-235&&z>-248||onWestRoad(x,z)
// Clearing around the group. On foot it is reached through the gate.
export const archCourt={west:-127,east:-81,north:-182,south:-117}
export const inArchCourt=(x,z)=>x>archCourt.west&&x<archCourt.east&&z>archCourt.north&&z<archCourt.south

// The new academic building stands in the cleared yard west of the road bend.
// Its dirt drive passes the opening in the tin fence. `lane` is the end of the
// north-south stretch of the west road, level with the tower's former plot.
export const towerSite={x:-120.25,z:-79,w:32.5,d:49,lane:-43.6}
export const towerPlant=(x,z)=>[x-50.3,z+towerSite.z+24]
// The academic wall and its trees are gone south of the bend. The strip is open
// lawn, and the grove behind it can be walked up to the outer wall.
export const openStrip=(x,z)=>x>-93.5&&x<-76.5&&z>-92&&z<0
export const inSouthGrove=(x,z)=>x>-138.2&&x<-80&&z>-50.6||x>-92.6&&x<-80&&z>-70
export const inGroveCourt=inArchCourt

export function archKit(kit){
 const point=([x,y,z])=>[archX(x),y,archZ(z)]
 const at=fn=>(x,y,z,...args)=>fn(archX(x),y,archZ(z),...args)
 return {...kit,
  box:(c,x,y,z,...args)=>kit.box(c,archX(x),y,archZ(z),...args),
  add:(g,c,x,y,z,...args)=>kit.add(g,c,archX(x),y,archZ(z),...args),
  rod:(c,a,b,...args)=>kit.rod(c,point(a),point(b),...args),
  block:(x,z,...args)=>kit.block(archX(x),archZ(z),...args),
  label:at(kit.label),panel:at(kit.panel),vehicleWindow:at(kit.vehicleWindow),
  shadeSpots:{push:(...spots)=>kit.shadeSpots.push(...spots.map(([x,z,...rest])=>[...archPoint(x,z),...rest]))}
 }
}
