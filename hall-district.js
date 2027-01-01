// The three continuous hall walks share local coordinates. Align the start
// of their corridor with the western academic road at the library.
export const hallOffset=-43-14
export const hallX=x=>x+hallOffset
export const hallPoint=(x,z)=>[hallX(x),z]
export const boundary={academic:-82,residential:hallX(-82),turn:-246,north:-519}
export const westEdge=z=>z<boundary.turn?boundary.residential:boundary.academic

// Model roadside details in the local frame of the walks. Translate positions
// only, including obstacles, shadows and both ends of rods.
export function hallKit(kit){
 const point=([x,...rest])=>[hallX(x),...rest]
 const atX=fn=>(x,...args)=>fn(hallX(x),...args)
 return {...kit,
  box:(c,x,...args)=>kit.box(c,hallX(x),...args),
  add:(g,c,x,...args)=>kit.add(g,c,hallX(x),...args),
  rod:(c,a,b,...args)=>kit.rod(c,point(a),point(b),...args),
  block:atX(kit.block),label:atX(kit.label),panel:atX(kit.panel),
  vehicleWindow:atX(kit.vehicleWindow),
  shadeSpots:{push:(...spots)=>kit.shadeSpots.push(...spots.map(point))}
 }
}
