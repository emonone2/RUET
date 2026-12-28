// Regenerate the model-space table with node analysis/pairs.mjs > pairs.csv
import {sites,measure} from '../survey.js'
import assert from 'node:assert/strict'
assert.equal(new Set(sites.map(site=>site.name)).size,sites.length)
const records=[['from','to','direction_bn','bearing_deg_clockwise_from_north','straight_game_metres','east_delta_m','north_delta_m','from_floors_model','from_access_model_bn','to_floors_model','to_access_model_bn']]
for(const a of sites)for(const b of sites){
 if(a===b)continue
 const {distance,direction,bearing}=measure(a,b)
 const reverse=measure(b,a)
 assert.ok(distance>0&&distance===reverse.distance&&Math.abs(Math.abs(reverse.bearing-bearing)-180)<1e-7)
 records.push([a.name,b.name,direction,bearing.toFixed(1),distance.toFixed(1),(b.x-a.x).toFixed(1),(a.z-b.z).toFixed(1),a.floors||'',a.gate,b.floors||'',b.gate])
}
process.stdout.write('\uFEFF'+records.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
