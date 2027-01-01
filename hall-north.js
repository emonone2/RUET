// Hall Road after the walk of 1 January 2027: the workshop, the Shahidul Islam
// and Sher-e-Bangla halls, the thatched huts and the canteen at its north end.
// Everything here is in the local frame of the hall walks (see hall-district).
import * as T from 'three'
import {hallOffset,hallX} from './hall-district.js'
import {motorcycle,car,rickshaw} from './street.js'
import {directions,notices} from './walk-landmarks.js'
import {utility} from './streetscape.js'
const {PI,sin,cos,min,max,atan}=Math
const east=PI/2,west=-east
const ink=0x2e3337,ivory=0xe8e6da,iron=0x54524c,red=0xb8343a,blue=0x2367a1,brick=0x86412f,cement=0xb9b6ad,sand=0xd8c4a4
const sky=0x6fb9d6,skyDark=0x4f97b8,ledge=0xbf3f45,wood=0x6b4630,glass=0x24343b
// Centre of the carriageway at any z.
export const hallAxis=z=>{const t=min(1,max(0,(z+299)/16));return 9+5*t*t*(3-2*t)}
// Students on the red chairs, under the thatch and on the canteen deck:
// x, seat height, z, facing, shirt.
export const hallSeats=[]
for(const [x,z,n] of [[-12.6,-404.4,3],[-20,-411,2]])for(let i=0;i<n;i++){const a=i*PI/2+.4;hallSeats.push([hallX(x+.95*sin(a)),.47,z+.95*cos(a),a+PI,[0x3a2f5c,0x23324a,0x6b3a35][i]])}
for(const [x,y,z,a,c] of [[28.6,.52,-474.7,PI,0x47608a],[29.5,.52,-477.3,0,0x2b2f36],[42.3,.91,-478.68,PI,0x2b5a55],[43,.91,-478.68,PI,0x33415f],[47.4,.91,-474.5,PI,0x6b6f58],[42.7,.91,-471.9,0,0x8a3a35],[52.5,.91,-470.4,PI,0x23262e]])hallSeats.push([hallX(x),y,z,a,c])
// Openings in the raised east footpath: the cross lane, the field and the fork.
const crossings=[[-307.2,-302.8],[-328.2,-323.8],[-455.2,-448.8]]
// Ground cleared of the older planting, in local x.
export const inHallNorth=(x,z)=>z<-355.5&&x-hallOffset>-63&&x-hallOffset<62||z<-460||z<-278&&z>-303&&x-hallOffset>-10&&x-hallOffset<5.5

export function hallNorth(kit,strip){
 const {box,add,rod,cyl,round,leaf,stone,block,label,panel,finish,shadeSpots}=kit,sides=[-1,1]
 const slab=(c,a,b,n,s,y=.06,h=.08)=>add(finish.render,c,(a+b)/2,y-h/2,(n+s)/2,b-a,h,s-n)
 const wall=(c,x,y,z,w,h,d)=>add(finish.render,c,x,y,z,w,h,d)
 earth(kit);footpath();workshop();sideWalls()
 shahidul();huq();canteen();huts();platform();northWest();traffic()

 // Raised footpath of pink blocks with a drain slot in its kerb.
 function footpath(){
  for(let z=-256;z>-517;z-=2){
   const a=z-1;if(crossings.some(([n,s])=>a>n-.9&&a<s+.9))continue
   const x=hallAxis(a)+3.56,turn=atan((hallAxis(z-2)-hallAxis(z))/-2)
   box(0xb9b4a8,x+.11,.11,a,.24,.24,2.02,0,turn);box(0x96928a,x-.17,.03,a,.34,.07,2.02,0,turn)
   add(finish.pavers,0xe9b0a0,x+.95,.1,a,1.46,.19,2.02,0,turn)
   box(0xa9665a,x+1.72,.1,a,.1,.21,2.02,0,turn)
   if((z/2)%4===0)box(0x26282a,x-.02,.08,a,.05,.09,.5,0,turn)
  }
 }
 // Welding & sheet-metal shop: tall grey sheeting, a red band and a low porch.
 function workshop(){
  const x=-3.9,z=-291,w=8.6,d=19,h=6.1,face=x+w/2
  wall(0x6d777a,x,h/2,z,w,h,d);block(x,z,w,d,h);shadeSpots.push([x,z,w*1.6,d*1.4])
  for(let i=0;i<48;i++)strip(0x5f696c,face+.03,h/2,z-d/2+.2+i*.395,.05,h-.2,.05)
  for(const s of sides)for(let i=0;i<21;i++)strip(0x5f696c,x-w/2+.2+i*.41,h/2,z+s*(d/2+.03),.05,h-.2,.05)
  box(0xc2453f,face+.06,2.95,z-1.9,.14,.95,d-3.9);box(0xc2453f,x,2.95,z-d/2-.06,w+.1,.95,.14)
  box(0xa9443c,x+.3,h+.08,z,w+1.3,.17,d+.9);box(0x8d9492,x-.1,h+.2,z,w+.5,.12,d+.3)
  box(glass,face+.05,2,z+1.2,.1,.8,1.15);box(0x8f9a9b,face+.1,2,z+1.2,.05,.06,1.2)
  box(glass,face+.05,5.05,z-4,.1,.6,2.2);box(glass,face+.05,5.05,z+4,.1,.6,2.2)
  // The porch at the south end faces the path.
  const q=z+d/2-2.1
  for(const s of sides){box(0xd8d4c6,face+2.2,1.3,q+s*1.95,.28,2.6,.28);box(ink,face+2.2,.25,q+s*1.95,.3,.5,.3);block(face+2.2,q+s*1.95,.3,.3,2.6)}
  box(0x2a2c2c,face+.06,1.25,q,.1,2.5,3.5);box(0x7a4f3c,face+.2,.95,q+1,.12,1.9,1.3)
  for(let i=0;i<9;i++)strip(0x5b3a2c,face+.27,.15+i*.21,q+1,.03,.04,1.3)
  box(0x7d8988,face+1.15,2.98,q,2.5,.74,4.3);box(0xa9443c,face+1.2,3.42,q,2.8,.14,4.6)
  block(face+1.15,q,2.5,4.3,.9,2.55)
  panel(face+2.42,2.99,q,3.1,.6,(c,w,h)=>{
   c.fillStyle='#16241f';c.fillRect(0,0,w,h);c.fillStyle='#e7ece6';c.textAlign='center'
   c.font=h*.42+'px Bangla,UI';c.fillText('ওয়েল্ডিং ও শীট মেটাল শপ',w/2,h*.47,w*.94);c.font='bold '+h*.25+'px UI';c.fillText('WELDING & SHEET METAL SHOP',w/2,h*.84,w*.92)
  },east)
  slab(0xbdb8ac,face,face+3.1,q-2.2,q+2.2,.09);slab(0xaaa69b,face,face+1.4,z-d/2,q-2.6,.2,.3)
  // Path to the road, widening a little where it meets the carriageway.
  slab(0xc6bdae,face+3,hallAxis(q)-3.3,q-1.5,q+1.5,.055)
  // White heap of fine sand beside the path.
  for(let i=0;i<70;i++){const r=1.9*Math.sqrt(i/70);add(stone,i%3?0xe9e5dc:0xdedad0,4.6+r*sin(i*2.4),.02,q+4.6+r*cos(i*2.4),.5,.5*(1.1-r/2),.5,0,i)}
 }
 // Low brick walls with railings that close the gaps along the west side.
 function railWall(x,z0,z1,c=brick,gate=false){
  const n=Math.max(1,Math.round((z1-z0)/3)),l=(z1-z0)/n
  for(let i=0;i<n;i++){
   const z=z0+(i+.5)*l
   box(c,x,.45,z,.26,.9,l);box(0x8a8378,x,.93,z,.32,.07,l);box(iron,x,1.62,z,.05,.05,l);box(iron,x,1.12,z,.05,.05,l)
   for(let k=0;k<12;k++)strip(iron,x,1.36,z-l/2+(k+.5)*l/12,.026,.84,.026)
   block(x,z,.3,l,1.75)
  }
  for(let i=0;i<=n;i++){const z=z0+i*l;box(c,x,.9,z,.42,1.8,.42);box(0x8a8378,x,1.84,z,.52,.09,.52)}
 }
 function sideWalls(){railWall(3,-309.8,-301.2);railWall(-16.5,-309.5,-302.4)}

 // A wall of the sky-blue hall. Local frame: u along the face, out = outward.
 function bays(f,u0,u1,n,{pairs=2.9,ground=true,skip}={}){
  const count=Math.round((u1-u0)/pairs),p=(u1-u0)/count
  for(let j=0;j<n;j++){
   const y=j*3.3
   for(let i=0;i<count;i++){
    const u=u0+(i+.5)*p;if(skip?.(j,i,count))continue
    const shut=!j&&ground,open=(i*5+j*3)%7
    f(shut?0xe2d3a4:open<3?wood:glass,u,y+1.95,.03,1.5,1.35,.1)
    f(0x3d2f28,u,y+1.95,.07,.06,1.35,.07,1);f(0xd9ecf1,u,y+1.22,.09,1.66,.09,.2,1)
    for(let k=-1;k<2;k++)f(shut?0xb59f63:0x2b2e30,u+k*.37,y+1.95,.1,.03,1.3,.03,1)
    f(ledge,u,y+2.78,.27,2.05,.15,.56)
    if(j&&i%5===2)f(0xe5e5df,u+p/2,y+.9,.3,.75,.55,.5,1)
   }
   f(skyDark,(u0+u1)/2,y+3.24,.04,u1-u0,.07,.1,1)
  }
  for(let i=0;i<=count;i+=2)f(sky,u0+i*p,n*1.65,.08,.24,n*3.3,.18)
 }
 // Place parts on a face that looks along +x, -x, +z or -z.
 function facing(dir,at){return (c,u,y,o,w,h,d,fine)=>{
  const make=fine?strip:box
  if(dir==='e')make(c,at+o,y,u,d,h,w);else if(dir==='w')make(c,at-o,y,u,d,h,w)
  else if(dir==='s')make(c,u,y,at+o,w,h,d);else make(c,u,y,at-o,w,h,d)
 }}

 function wing(x,z,w,d,n,c,trim=ledge){
  const h=n*3.3
  wall(c,x,h/2,z,w,h,d);block(x,z,w,d,h+.9);shadeSpots.push([x,z,w*1.35,d*1.35])
  box(0x59666b,x,.22,z,w+.1,.44,d+.1)
  box(trim,x,h+.06,z,w+.5,.16,d+.5);box(0xb3b5ae,x,h+.16,z,w,.1,d)
  for(const s of sides){wall(c,x,h+.55,z+s*(d/2-.08),w,.9,.16);wall(c,x+s*(w/2-.08),h+.55,z,.16,.9,d)}
 }
 // Round stair tower with a tall strip of glass.
 function drum(x,z,r,n,a){
  const h=n*3.3+1.1
  add(round,sky,x,h/2,z,r,h,r);block(x,z,r*1.7,r*1.7,h);add(round,ledge,x,h,z,r+.16,.16,r+.16)
  for(let j=0;j<n;j++)add(round,skyDark,x,j*3.3+3.2,z,r+.04,.1,r+.04)
  const px=x+(r+.01)*sin(a),pz=z+(r+.01)*cos(a)
  box(0x31444c,px,h/2,pz,.7,h-2.2,.14,0,a)
  for(let j=0;j<n*3;j++)strip(0x9fb9c2,px+.06*sin(a),1.5+j*1.08,pz+.06*cos(a),.72,.05,.08,0,a)
 }

 // Shahid Shahidul Islam Hall at the end of a hedge-lined path.
 function shahidul(){
  const x=-42,z=-370,w=40,d=18,n=4,f=x+w/2,white=0xe9eef0,aqua=0x5cb2c6
  wing(x,z,w,d,n,white,aqua)
  const e=facing('e',f)
  for(let j=0;j<n;j++){
   const y=j*3.3
   for(const u of [-376.9,-373.9,-362.9]){
    e(glass,u,y+1.9,.03,1.7,1.35,.1);e(aqua,u,y+2.72,.25,2.1,.14,.5);e(0xffffff,u,y+1.9,.09,.06,1.35,.05,1);e(aqua,u,y+1.14,.1,1.9,.1,.22)
    for(let k=-2;k<=2;k++)e(0xdfe8ea,u+k*.34,y+1.9,.1,.025,1.3,.025,1)
   }
   if(j){e(0x3b5a66,-368.4,y+1.7,.04,5,2,.1);e(aqua,-368.4,y+.55,.5,5.6,.85,1);e(aqua,-368.4,y+3.1,.45,5.6,.16,.9);for(let k=-3;k<=3;k++)e(white,-368.4+k*.8,y+1.95,.1,.09,2,.09)}
  }
  const s=facing('s',z+d/2),nn=facing('n',z-d/2)
  for(const g of [s,nn])for(let j=0;j<n;j++)for(let i=0;i<12;i++){
   const u=x-w/2+1.7+i*3.33;g(glass,u,j*3.3+1.9,.03,1.7,1.35,.1);g(aqua,u,j*3.3+2.72,.25,2.2,.14,.5);g(0xffffff,u,j*3.3+1.9,.09,.06,1.35,.05,1)
  }
  // Portico with four aqua posts and a lamp on either side.
  box(aqua,f+1.6,3.3,-368,3.2,.3,7);box(white,f+1.6,3.02,-368,3,.28,6.6);block(f+1.6,-368,3.2,7,.6,2.9)
  for(const q of [-371,-369.3,-366.7,-365]){box(aqua,f+2.9,1.45,q,.26,2.9,.26);block(f+2.9,q,.26,.26,2.9)}
  box(0x27414b,f+.06,1.35,-368,.1,2.7,3);box(0xfff2b8,f+2,2.82,-368,.5,.07,1)
  panel(f+3.24,3.3,-368,6.2,.5,(c,w,h)=>{c.fillStyle='#16606f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=h*.66+'px Bangla,UI';c.fillText('শহীদ শহিদুল ইসলাম হল',w/2,h*.53,w*.94)},east)
  // Concrete path, gate leaves, brick piers with lanterns and a banner.
  slab(0xd3c3b4,f,hallAxis(-368)-3.3,-370,-366,.055)
  for(const s2 of sides){
   const q=-368+s2*2.45
   box(brick,-.2,1.05,q,.6,2.1,.6);box(0x77716a,-.2,2.14,q,.74,.12,.74);block(-.2,q,.62,.62,2.2)
   rod(ink,[-.2,2.2,q],[-.2,2.75,q],.035);add(leaf,0xe9e1c5,-.2,2.92,q,.17,.24,.17);box(ink,-.2,3.16,q,.3,.06,.3)
   for(let i=0;i<9;i++)rod(ink,[-.5-i*.24,.1,q],[-.5-i*.24,1.95,q],.018)
   for(const y of [.14,1,1.9])box(ink,-1.5,y,q,2.1,.05,.05);block(-1.5,q,2.1,.1,1.95)
  }
  wall(0x45453f,-.2,.85,-375.7,.26,1.7,9.9);block(-.2,-375.7,.28,9.9,1.7);railWall(-.2,-365.2,-357)
  box(0xdfe3e2,.45,1.05,-371.4,.05,1.75,.62)
  panel(.49,1.05,-371.4,.58,1.7,(c,w,h)=>{c.fillStyle='#f6f7f5';c.fillRect(0,0,w,h);c.fillStyle='#2a6f8f';c.fillRect(0,0,w,h*.14);c.fillRect(0,h*.9,w,h*.1);c.fillStyle='#222';c.fillRect(w*.25,h*.42,w*.5,w*.5);c.fillStyle='#889';for(let i=0;i<7;i++)c.fillRect(w*.12,h*(.19+.03*i),w*.76,3)},east)
  // Direction sign, notice board and the hand-painted hall sign by the road.
  purple(3.9,-363.6,[['Shahid Shahidul Islam Hall',3],['Sher-e-Bangla',0],['A. K. Fazlul Huq Hall',0],['RUET Canteen',0]])
  notices(kit,2.6,-376,east)
  for(const q of [-380.4,-379])box(0x9b968b,3.3,.4,q,.18,.8,.18)
  box(0xe9e8e2,3.3,1.05,-379.7,.07,.85,1.8);block(3.3,-379.7,.2,1.9,1.45)
  panel(3.35,1.05,-379.7,1.74,.8,(c,w,h)=>{c.fillStyle='#f4f3ee';c.fillRect(0,0,w,h);c.fillStyle='#20406e';c.textAlign='center';c.font='bold '+h*.27+'px Bangla,UI';c.fillText('শহীদ',w/2,h*.28);c.fillText('শহিদুল ইসলাম',w/2,h*.58,w*.9);c.fillText('হল',w/2,h*.9);c.fillStyle='#b32d2d';for(const s2 of sides){c.beginPath();c.moveTo(w*(.5+s2*.42),h*.8);c.lineTo(w*(.5+s2*.26),h*.72);c.lineTo(w*(.5+s2*.26),h*.9);c.fill()}},east)
  // Blue container behind the stained wall.
  box(0x1f4b93,-4.4,1.5,-378.6,2.5,2.6,6.2);block(-4.4,-378.6,2.5,6.2,2.8)
  for(let i=0;i<30;i++)strip(0x183c78,-3.12,1.5,-381.6+i*.207,.05,2.4,.1)
 }
 function purple(x,z,rows){
  for(const s of sides)box(ink,x,.9,z+s*.95,.07,1.8,.07)
  box(0x2c1a4a,x,1.62,z,.08,1.12,2.1);block(x,z,.16,2.1,2.2)
  for(const s of sides)panel(x+s*.05,1.62,z,2.04,1.06,(c,w,h)=>{
   c.fillStyle='#2d1b4e';c.fillRect(0,0,w,h);c.fillStyle='#c9a7ff';c.beginPath();c.arc(w*.08,h*.12,h*.06,0,7);c.fill();c.fillStyle='#fff';c.font=h*.16+'px UI'
   rows.forEach(([t,a],i)=>{c.fillText(t,w*.05,h*(.34+i*.19),w*.78);if(a!==undefined){c.save();c.translate(w*.92,h*(.3+i*.19));c.rotate(a===3?(s>0?PI:0):-PI/2);c.fillRect(-14,-3,20,6);c.beginPath();c.moveTo(16,0);c.lineTo(4,-10);c.lineTo(4,10);c.fill();c.restore()}})
  },s*east)
 }

 // Sher-e-Bangla A. K. Fazlul Huq Hall: two long wings that meet at a round porch.
 function huq(){
  const n=5
  wing(-44,-413,12,46,n,sky);bays(facing('e',-38),-433.5,-391,n);bays(facing('w',-50),-435,-391,n,{ground:false});bays(facing('s',-390),-49,-39,n,{ground:false})
  wing(-16.5,-446,31,13,n,sky);bays(facing('s',-439.5),-30,-1.6,n);bays(facing('n',-452.5),-31,-1.5,n,{ground:false});bays(facing('e',-1),-451.6,-440.4,n,{ground:false})
  // Link block with open galleries behind brown louvres.
  wing(-41,-445,18,12,n,sky)
  const s=facing('s',-439)
  for(let j=0;j<n;j++){s(0x5d5140,-35.2,j*3.3+2.05,.05,4.6,1.7,.12);for(let k=0;k<7;k++)s(k%2?0xb79f72:0x8c7853,-35.2,j*3.3+1.35+k*.24,.14,4.6,.1,.07,1);s(ledge,-35.2,j*3.3+3.1,.15,5,.12,.3);for(let k=-2;k<=2;k++)s(sky,-35.2+k*1.15,j*3.3+2.05,.17,.14,1.8,.14)}
  drum(-38.6,-436.4,2.5,n,.9);drum(-31.4,-439.6,2.5,n,.2)
  // Porch: a round slab on one thick column with the name round its edge.
  const px=-33.6,pz=-434.2,r=3.9
  add(round,sky,px,1.95,pz,.62,3.9,.62);block(px,pz,1.2,1.2,3.9);add(round,0x3a4a52,px,.3,pz,.66,.6,.66)
  add(round,0xe9eef0,px,4.35,pz,r,.85,r);add(round,ledge,px,4.82,pz,r+.12,.12,r+.12);add(round,ledge,px,3.9,pz,r+.06,.1,r+.06)
  block(px,pz,r*1.7,r*1.7,1,3.85)
  curved(px,4.36,pz,r+.03,.7,-.35,2.15,(c,w,h)=>{c.fillStyle='#eef3f4';c.fillRect(0,0,w,h);c.fillStyle='#b02a35';c.textAlign='center';c.textBaseline='middle';c.font='bold '+h*.64+'px Bangla,UI';c.fillText('শের-ই-বাংলা এ কে ফজলুল হক হল',w/2,h*.54,w*.95)})
  for(let i=0;i<3;i++)slab(0xc9c4b8,px-5+i*.4,px+4.6-i*.4,-439,pz+3.6-i*.4,.16+i*.14,.2)
  // Yard: paths, grass, a plinth, a net and the small pitched pavilion.
  slab(0xcdbba4,-33,3,-400.1,-396.1,.06);slab(0xcdbba4,-34,-30,-436,-398,.055);slab(0xcdbba4,-30,3,-420,-416.4,.055)
  add(finish.render,0xa2433a,-9,.5,-408.4,2.6,1,1.7);box(0x8f3932,-9,1.02,-408.4,2.8,.09,1.9);block(-9,-408.4,2.6,1.7,1.05)
  for(const q of [-392.6,-388.2])rod(0xd9d9d4,[-18,0,q],[-18,1.7,q],.03)
  for(let i=0;i<8;i++)strip(0xe8e8e2,-18,.98+i*.09,-390.4,.015,.012,4.4)
  for(let i=0;i<30;i++)strip(0xe8e8e2,-18,1.3,-392.55+i*.15,.012,.66,.012)
  box(0xf7f7f2,-18,1.66,-390.4,.03,.07,4.4)
  for(const a of sides)for(const b of sides){box(ivory,-30+a*1.6,1.25,-392+b*1.6,.18,2.5,.18);block(-30+a*1.6,-392+b*1.6,.2,.2,2.5)}
  for(const a of sides)box(0x7e3a34,-30+a*.98,2.95,-392,2.3,.1,4.3,0,0,-a*.5)
  for(let i=0;i<7;i++)motorcycle(kit,-28.4+i*1.35,-402.6,.4,[ink,0x8d2a2c,0x2b4b7a][i%3])
  for(let i=0;i<9;i++)motorcycle(kit,-25+i*1.15,-436.6,.12,[0x7f2b2c,ink,0x35506b][i%3])
  for(const [a,b] of [[-12.6,-404.4],[-20,-411]])chairs(a,b)
  // Stained wall, white spiked railings and brick gate piers with cages.
  const x=3,gates=[[-400.2,-396],[-420.1,-416.3]],runs=[[-395.6,-384],[-415.9,-400.6],[-452.5,-420.5]]
  for(const [k,[a,b]] of runs.entries()){
   const m=Math.round((b-a)/3.1),l=(b-a)/m
   for(let i=0;i<m;i++){
    const z=a+(i+.5)*l
    wall([0x8b8b84,0x77776f,0x9a9990][(i+k)%3],x,.52,z,.27,1.04,l);box(0x6d6a62,x,1.06,z,.34,.07,l);block(x,z,.3,l,1.8)
    for(let j=0;j<4;j++)strip([0x565750,0x62625a,0xb1afa5][(i+j)%3],x+.145,.3+.16*((i*3+j)%4),z-l/2+.4+j*.75,.012,.35+.1*(j%3),.3+.12*(j%2))
    for(const y of [1.2,1.62])box(0xe3ded0,x,y,z,.045,.05,l)
    for(let j=0;j<14;j++)strip(0xe3ded0,x,1.47,z-l/2+(j+.5)*l/14,.035,.78,.07)
   }
   for(let i=1;i<m;i++){wall(0x9c9a91,x,.95,a+i*l,.38,1.9,.38);box(0x77736b,x,1.92,a+i*l,.46,.07,.46)}
  }
  for(const [a,b] of gates){
   for(const q of [a-.25,b+.25]){
    box(0xb5623c,x,1.05,q,.62,2.1,.62);for(let i=0;i<7;i++)strip(0xd98a5e,x,.25+i*.28,q,.64,.03,.64)
    box(0x8d8a80,x,2.13,q,.74,.08,.74);block(x,q,.64,.64,2.9)
    for(let i=0;i<4;i++)for(const s2 of sides){strip(0xe3ded0,x-.27+i*.18,2.5,q+s2*.27,.03,.7,.03);strip(0xe3ded0,x+s2*.27,2.5,q-.27+i*.18,.03,.7,.03)}
    box(0xe3ded0,x,2.84,q,.6,.05,.6);add(leaf,0xcfd3cf,x,2.5,q,.14,.18,.14)
    // Lattice leaf folded back into the yard.
    const s2=q<(a+b)/2?-1:1,g=q-s2*.28
    for(let i=0;i<13;i++)strip(0xe3ded0,x-.5-i*.16,.95,g,.03,1.2,.03)
    for(const y of [.3,1.35,1.75])box(0xe3ded0,x-1.46,y,g,2.1,.05,.05)
    for(let i=0;i<4;i++)for(const t of sides)rod(0xe3ded0,[x-.45-i*.5,t>0?1.37:1.73,g],[x-.95-i*.5,t>0?1.73:1.37,g],.014)
    block(x-1.46,g,2.1,.1,1.75)
   }
  }
  // Snack cart, red board on a pole.
  rod(0x9a968d,[4.2,0,-422.4],[4.2,7.6,-422.4],.11);block(4.2,-422.4,.25,.25,7)
  panel(4.34,3.75,-422.4,1.5,1.35,(c,w,h)=>{c.fillStyle='#c9252c';c.fillRect(0,0,w,h*.76);c.fillStyle='#f4f2ec';c.fillRect(0,h*.76,w,h*.24);c.textAlign='center';c.font='bold '+h*.17+'px UI';c.fillText('SPOKEN &',w*.5,h*.34);c.fillText('WRITING',w*.5,h*.56);c.fillStyle='#b01f27';c.fillText('ENGLISH',w*.5,h*.94)},east);box(0x8c1b20,4.29,3.75,-422.4,.05,1.4,1.55)
 }
 // Text bent round a drum, from angle a to b (0 looks south, +90 degrees east).
 function curved(x,y,z,r,h,a,b,paint){
  const n=18,pos=[],uv=[],index=[]
  for(let i=0;i<=n;i++){const t=i/n,q=a+(b-a)*t;for(const v of [0,1]){pos.push(hallX(x)+r*sin(q),y+(v-.5)*h,z+r*cos(q));uv.push(t,v)}
   if(i){const k=i*2;index.push(k-2,k,k-1,k-1,k,k+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
  const map=kit.texture(1024,Math.round(1024*h/(r*(b-a))),paint)
  kit.scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map,color:0xd8d8d8})))
 }
 // Red plastic chairs round a small gap.
 function chairs(x,z,c=0xc02a2b){
  for(let i=0;i<4;i++){
   const a=i*PI/2+.4,u=x+.95*sin(a),v=z+.95*cos(a),s=sin(a),q=cos(a)
   box(c,u,.44,v,.44,.05,.44,0,a);box(c,u+s*.21,.7,v+q*.21,.42,.46,.04,0,a)
   for(const k of sides)for(const l of sides)strip(c,u+.18*(k*q+l*s),.22,v+.18*(l*q-k*s),.045,.44,.045,0,a)
  }
  block(x,z,1.9,1.9,.9)
 }

 // RUET Canteen: a long low front on white posts under a red band.
 function canteen(){
  const x=33,z=-502,w=36,d=8,f=z+d/2
  wall(0xd9d6c8,x,1.75,z-.9,w,3.5,d-1.8);block(x,z-.9,w,d-1.8,3.5);shadeSpots.push([x,z,w*1.25,d*1.8])
  slab(0xc2beb2,x-w/2,x+w/2,f-1.9,f+.5,.16,.3)
  box(0x8f8b80,x,3.52,z,w+.4,.16,d+.5);block(x,f-.8,w,1.7,1.9,3.1)
  box(0xa8382f,x,3.2,f+.1,w+.5,.62,.22);box(0xc9c6bb,x,4.02,f-.02,w,.86,.2);box(0xa8382f,x,4.5,f,w+.3,.14,.36)
  for(let i=0;i<72;i++)strip(i%2?0xaeaca2:0x94928a,x-w/2+.25+i*.5,4.02+(i%2?.12:-.12),f+.1,.34,.3,.05)
  for(let i=0;i<=10;i++){const u=x-w/2+.3+i*(w-.6)/10;box(0xefece2,u,1.55,f-.1,.42,3.1,.42);box(0xa8382f,u,.3,f-.1,.46,.5,.46);block(u,f-.1,.42,.42,3.1)}
  for(let i=0;i<10;i++){
   const u=x-w/2+2.07+i*3.54,o=f-1.78
   if(i%3===1){box(0x33261f,u,1.25,o,1.35,2.4,.1);box(0x6a4630,u-.9,1.2,o+.35,.06,2.3,.7)}
   else{box(glass,u,1.85,o,1.9,1.35,.1);for(let k=-4;k<=4;k++)strip(0xd8d4c8,u+k*.22,1.85,o+.08,.03,1.35,.03);box(0xa8382f,u,2.62,o+.1,2.1,.1,.3)}
  }
  box(0x4a2076,x+1.5,4.28,f+.2,4.6,1,.1)
  panel(x+1.5,4.28,f+.27,4.5,.92,(c,w,h)=>{c.fillStyle='#5a2a92';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='center';c.font='bold '+h*.5+'px Bangla,UI';c.fillText('রুয়েট ক্যান্টিন',w*.52,h*.42);c.font=h*.2+'px UI';c.fillText('RUET CANTEEN',w*.52,h*.82);c.fillStyle='#ffc857';c.fillRect(w*.05,h*.18,w*.06,h*.6)})
  add(cyl,0x23292d,x-9,4.75,z-1,.6,1.3,.6);add(cyl,0x23292d,x-7.4,4.75,z-1,.6,1.3,.6)
  // Open brick annex with yellow and teal boards under its roof.
  const a={x:55.5,z:-494,w:9,d:15}
  for(const [u,v,l,m] of [[a.x-a.w/2,a.z,.24,a.d],[a.x,a.z+a.d/2,a.w,.24],[a.x+a.w/2,a.z,.24,a.d]]){
   box(0x8f3a30,u,.62,v,l,1.24,m);box(0x6f2b25,u,1.27,v,l+.12,.08,m+.12);block(u,v,l,m,1.3)
   for(let i=0;i<4;i++)strip(0xb86a58,u,.25+i*.27,v,l+.02,.02,m+.02)
  }
  for(const s of sides)for(let i=0;i<5;i++){const v=a.z-a.d/2+i*a.d/4;box(0xe9e6da,a.x+s*a.w/2,2.1,v,.22,1.7,.22);block(a.x+s*a.w/2,v,.22,.22,3)}
  box(0x8f3a30,a.x-a.w/2,1.6,a.z-a.d/2+1.6,.26,3,3.2);block(a.x-a.w/2,a.z-a.d/2+1.6,.3,3.2,3)
  box(0x8b9093,a.x,3.42,a.z,w*0+a.w+1.3,.12,a.d+1.3);block(a.x,a.z,a.w+1,a.d+1,.5,3)
  for(let i=0;i<10;i++)box(i%2?0xe0ab2d:0xd89a22,a.x-a.w/2-.62,3.14,a.z-a.d/2+.15+i*1.63,.08,.5,1.6)
  for(let i=0;i<6;i++)box(i%2?0x2f8c86:0xe0ab2d,a.x-a.w/2+.75+i*1.5,3.14,a.z+a.d/2+.62,1.48,.5,.08)
  for(let i=0;i<4;i++)bench(a.x+1,a.z-5+i*3.2,0x8a5a3a)
  // Blue wheeled bin and an easel by the step.
  box(0x1f63ad,49.3,.55,-486.2,.72,.95,.8);box(0x184f8c,49.3,1.07,-486.2,.8,.1,.88);block(49.3,-486.2,.8,.9,1.15)
  for(const s of sides)rod(wood,[50.4,0,-483.6+s*.5],[50.4,1.9,-483.6],.03);rod(wood,[49.9,0,-483.6],[50.4,1.9,-483.6],.03);box(wood,50.38,.85,-483.6,.06,.05,.6);block(50.3,-483.6,.6,1,1.5)
  slab(0xaaa59a,14.6,51,-497.6,-496.9,.14,.2)
 }
 // Long table with a seat on either side.
 function bench(x,z,c=0x6f93a8){
  box(c,x,.76,z,1.9,.06,.72);for(const s of sides){box(c,x,.46,z+s*.72,1.9,.05,.3);for(const t of sides){strip(c,x+t*.82,.38,z+s*.28,.06,.74,.06);strip(c,x+t*.82,.23,z+s*.72,.06,.45,.06)}}
  block(x,z,1.9,1.7,.8)
 }
 // Round thatched roof on six posts.
 function hut(x,z,r=2.5,c=0x74624b){
  for(let i=0;i<6;i++){const a=i*PI/3+.3,u=x+(r-.35)*sin(a),v=z+(r-.35)*cos(a);rod(0x7c7466,[u,0,v],[u,2.45,v],.075);block(u,v,.18,.18,2.5)}
  for(let j=0;j<7;j++){
   const q=(r+.55)*(1-j/7),y=2.35+j*.235
   add(round,[c,0x68573f,0x7f6c52][j%3],x,y,z,q,.2,q)
   const n=Math.round(q*13);for(let i=0;i<n;i++){const a=i*2*PI/n+j*.4;strip([0x574830,0x8b7757,0x4c3e2a][(i*7+j)%3],x+q*.985*sin(a),y-.1,z+q*.985*cos(a),.1,.26,.05,.32,a)}
  }
  add(leaf,0x6b5436,x,4,z,.3,.2,.3);block(x,z,r*1.6,r*1.6,1.6,2.3);shadeSpots.push([x,z,r*2.9,r*2.9])
 }
 function huts(){
  // Kitchen hut, hut with concrete benches, and the red tea counters.
  hut(22.5,-463.6)
  box(wood,21.6,.82,-462.6,1.5,.08,.8);box(ink,21.6,.45,-462.6,1.3,.06,.7);for(const a of sides)for(const b of sides)strip(wood,21.6+a*.68,.4,-462.6+b*.34,.07,.8,.07)
  box(0x8c7a60,23.6,.74,-464.4,1.5,.07,.8);for(const a of sides)for(const b of sides)strip(0x8c7a60,23.6+a*.66,.36,-464.4+b*.32,.07,.72,.07)
  add(cyl,0x3d4246,21.3,.98,-462.6,.28,.24,.28);add(cyl,0x9ea3a4,22,.96,-462.7,.2,.2,.2);block(21.6,-462.6,1.5,.9,.9);block(23.6,-464.4,1.5,.9,.8)
  add(cyl,0x1f55a5,24.5,.45,-462.4,.3,.9,.3);block(24.5,-462.4,.6,.6,.9);box(0x8f4a38,21.2,.16,-464.8,.9,.3,.5)
  hut(29,-476,2.8);slab(0xb7b1a4,26.4,31.6,-478.6,-473.4,.07)
  box(0x9d988c,29,.78,-476,1.5,.12,.95);box(0x85817a,29,.38,-476,.4,.74,.6);block(29,-476,1.5,1,.85)
  for(const [a,b,s] of [[0,1.35,0],[0,-1.35,0],[1.7,0,1],[-1.7,0,1]]){box(0xa5a094,29+a,.47,-476+b,s?.45:2,.1,s?1.8:.45);for(const t of sides)box(0x85817a,29+a+(s?0:t*.75),.22,-476+b+(s?t*.65:0),.36,.44,.36);block(29+a,-476+b,s?.45:2,s?1.8:.45,.52)}
  hut(23.4,-488.6,2.7)
  for(const [a,b,w,d] of [[-1.9,0,.6,3],[0,1.9,3,.6],[1.9,.3,.6,2.2]]){box(0xa5262b,23.4+a,.5,-488.6+b,w,1,d);box(0xd8cdb8,23.4+a,1.03,-488.6+b,w+.12,.07,d+.12);block(23.4+a,-488.6+b,w,d,1.1)}
  box(0xc4242b,26.3,.55,-487.2,1.7,1.05,.9);for(let i=0;i<8;i++)strip(0x9f1c22,25.55+i*.21,.5,-486.73,.05,.95,.04);block(26.3,-487.2,1.7,.9,1.1)
  add(cyl,0x1f55a5,20.4,.48,-487.4,.32,.96,.32);block(20.4,-487.4,.64,.64,1);add(cyl,0xe5e2da,24.6,.2,-486,.16,.34,.16)
  for(const [i,c] of [0x2c6b62,0x8a5a3a,0xc9c4b8].entries())add(cyl,c,22.2+i*.7,1.2,-486.7,.13,.26,.13)
  // Blue round folding table.
  add(round,0x2a9fd6,19.3,.78,-481.2,.72,.04,.72);for(let i=0;i<4;i++)rod(ink,[19.3+.5*cos(i*1.57),0,-481.2+.5*sin(i*1.57)],[19.3-.3*cos(i*1.57),.76,-481.2-.3*sin(i*1.57)],.016);block(19.3,-481.2,1.3,1.3,.8)
  for(const z of [-484.5,-486.4])bench(17.4,z,0x94764f)
  // Curved brick borders on the sand.
  for(let i=0;i<46;i++){const a=i*.07;box(0xb3ab9c,33-15*cos(a),.07,-469-15*sin(a),.3,.14,1.07,0,-a)}
  for(let i=0;i<22;i++)box(0xb3ab9c,17.2+i*.95,.07,-470.6+1.2*sin(i*.25),.97,.14,.28,0,-.3*cos(i*.25))
 }
 // Raised concrete deck with a tilted steel roof, blue tables and a green net.
 function platform(){
  const x0=40,x1=60,n=-482,s=-460,cx=50,cz=-471,y=.42
  slab(0xc9c6bd,x0,x1,n,s,y,.45);box(0x8b877d,x0-.05,.2,cz,.12,.42,s-n);box(0x8b877d,cx,.2,s+.05,x1-x0,.42,.12)
  block(cx,cz,x1-x0,s-n,y)
  const slope=.11,tilt=atan(slope),top=x=>4.6+(x1-x)*slope
  for(let i=0;i<11;i++)box(i%4===2?0xc3cbcb:0x9aa2a4,cx-.6,top(cx-.6)+.1,n-.6+(i+.5)*2.11,21.6,.05,2.1,0,0,-tilt)
  for(let i=0;i<80;i++)strip(i%2?0xaeb6b7:0x7f888a,cx-.6,top(cx-.6)+.14,n-.5+i*.29,21.5,.05,.06,0,0,-tilt)
  for(let i=0;i<8;i++){const x=x0-.8+i*3;box(0x8f979a,x,top(x),cz,.08,.14,s-n+1)}
  for(const x of [43.5,56])for(let i=0;i<4;i++){
   const z=n+2+i*6
   rod(0xc9cdcb,[x,y,z],[x,top(x)-1.3,z],.11);block(x,z,.25,.25,4.5)
   for(const a of sides)for(const b of sides){const u=x+a*2;rod(0xc9cdcb,[x,top(x)-1.5,z],[u,top(u)-.1,z+b*1.5],.055)}
   box(0xc9cdcb,cx-.4,top(cx-.4)-.13,z,20.6,.13,.09,0,0,-tilt)
  }
  block(cx,cz,21,s-n,1.6,4.5);shadeSpots.push([cx,cz,26,27])
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
   const x=42.6+i*4.9,z=n+2.6+j*4.1,c=0x6f93a8
   if((i+j)%7===5)continue
   box(c,x,y+.76,z,1.8,.06,.72);for(const a of sides){box(c,x,y+.46,z+a*.72,1.8,.05,.3);for(const b of sides){strip(c,x+b*.8,y+.38,z+a*.28,.05,.74,.05);strip(c,x+b*.8,y+.23,z+a*.72,.05,.45,.05)}}
  }
  // Green net beyond the deck and a low white wall under it.
  for(let i=0;i<=9;i++){const z=-496+i*4.4;rod(0x2f7a4d,[62.6,0,z],[62.6,5,z],.05);block(62.6,z,.15,.15,5)}
  box(0xdcdcd4,62.6,.45,-476,.2,.9,40);block(62.6,-476,.24,40,2.6)
  for(let i=0;i<11;i++)strip(0x3d8c5c,62.6,1.2+i*.37,-476,.014,.014,40)
  for(let i=0;i<66;i++)strip(0x3d8c5c,62.6,2.95,-496+i*.61,.014,4,.014)
 }
 // West side beyond the junction: baluster wall, red posts and the vegetable plot.
 function northWest(){
  const x=3.2
  for(let i=0;i<20;i++){
   const z=-457-i*3
   box(0xb5b2a8,x,.22,z-1.5,.3,.44,3);box(0xa8382f,x,.98,z-1.5,.34,.13,3);block(x,z-1.5,.34,3,1.1)
   for(let k=0;k<9;k++)strip(0xd6d3c8,x,.67,z-.25-k*.32,.13,.5,.13)
   box(0xa8382f,x,.65,z,.42,1.3,.42);box(0xd6d3c8,x,1.34,z,.5,.08,.5)
  }
  for(let i=0;i<17;i++)box(0x5b4632,-14,.04,-459.5-i*3.1,30,.16,1.5)
  for(let i=0;i<17;i++)for(let j=0;j<38;j++)strip([0x4d8a35,0x66a03f,0x3f7a2f][(i+j)%3],-28.4+j*.78,.3,-459.5-i*3.1+.25*sin(j*2),.55,.42,.5,.3,j)
  purple(4.1,-455.3,[['RUET Canteen',0],['Residential Halls',0],['Sports Field',undefined]])
  // Creeper-covered pole with a blue direction board at the fork.
  rod(0x9a968d,[4.4,0,-448],[4.4,8,-448],.13);block(4.4,-448,.5,.5,7)
  for(let i=0;i<60;i++){const a=i*2.4;add(stone,[0x3f6f2c,0x56883a,0x31591f][i%3],4.4+.33*cos(a),.15+i*.052,-448+.33*sin(a),.22,.17,.22,a,i)}
  directions(kit,4.3,-445.2,[['ফজলুল হক হল',2],['রুয়েট ক্যান্টিন',3],['মাঠ ও পূর্ব রোড',0]],0)
 }
 function traffic(){
  car(kit,7.1,-441,.03,0xb9bec2);car(kit,6.9,-474,0,0xaab0b4);rickshaw(kit,6.9,-487,0,0x2c6b4a)
  rickshaw(kit,37.3,-466.5,-.5,0x24503c);motorcycle(kit,15.4,-483.5,.3,ink);motorcycle(kit,4.2,-310,.5,ink)
  utility(kit,[[4.6,-389],[4.4,-407.5],[4.4,-432],[4.6,-462],[4.6,-486],[4.6,-508]])
  // Black club board on a tree by the sand, posters on the twin trunk.
  panel(15.43,1.9,-478.4,.9,1.1,(c,w,h)=>{c.fillStyle='#15161a';c.fillRect(0,0,w,h);c.fillStyle='#e9c46a';c.textAlign='center';c.font='bold '+h*.15+'px Bangla,UI';c.fillText('RUET',w/2,h*.3);c.fillText('চিরকুমার',w/2,h*.55);c.fillText('সংঘ',w/2,h*.76)},west)
  box(0x15161a,15.48,1.9,-478.4,.05,1.16,.96)
  for(const s of sides)panel(3.28+.46,1.75,-307+s*.43,.78,1.25,(c,w,h)=>{
   c.fillStyle='#f3f6f8';c.fillRect(0,0,w,h);c.fillStyle='#2386b8';c.textAlign='center';c.font='bold '+h*.085+'px UI';c.fillText('ENGINEER’S DEN',w/2,h*.11,w*.9)
   if(s>0)for(let i=0;i<5;i++){c.fillStyle=['#c9303a','#1f5fa8','#7a3a9c','#f0a12c','#2a8a5a'][i];c.fillRect(w*.14,h*(.22+i*.14),w*.72,h*.08)}
   else{c.fillStyle='#3c9ecb';for(let i=0;i<6;i++){c.beginPath();c.arc(w*(.25+(i%2)*.5),h*(.28+Math.floor(i/2)*.2),w*.1,0,7);c.fill()}}
   c.fillStyle='#1f5fa8';c.fillRect(0,h*.93,w,h*.07)
  },east)
  // Blue hall sign at the turn.
  box(0x223f86,5,.68,-310.9,.07,.8,1.25,0,.25);for(const s of sides)box(ink,4.96,.3,-310.9+s*.5,.05,.6,.05);block(5,-310.9,.3,1.3,1.1)
  panel(5.05,.68,-310.89,1.2,.75,(c,w,h)=>{c.fillStyle='#24408c';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#fff';c.textAlign='center';c.font='bold '+h*.22+'px UI';c.fillText('SHAHID',w/2,h*.28);c.fillText('ABDUL HAMID',w/2,h*.54,w*.88);c.fillText('HALL  →',w/2,h*.82)},east+.25)
 }
}

// Trodden sand along the west edge, under the trees and round the canteen.
function earth({finish,scene}){
 let seed=77123
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pos=[],uv=[],color=[],index=[]
 function strip(rows,tone){
  const base=pos.length/3,n=6
  for(const [a,b,z] of rows)for(let k=0;k<=n;k++){
   const x=hallX(a+(b-a)*k/n),t=.84+.26*rand()
   pos.push(x,.03,z);uv.push(x/3.1,z/3.1);color.push(tone[0]*t,tone[1]*t,tone[2]*t)
  }
  for(let i=1;i<rows.length;i++)for(let k=0;k<n;k++){const p=base+(i-1)*(n+1)+k,q=p+n+1;index.push(p,p+1,q,p+1,q+1,q)}
 }
 const run=(z0,z1,a,b,tone=[1.5,1.62,1.72],step=1)=>{const rows=[];for(let z=z0;z<=z1+.01;z+=step)rows.push([a(z),b(z),z]);strip(rows,tone)}
 const edge=z=>hallAxis(z)-3.45,rough=(x,k)=>()=>x+(rand()-.5)*k
 run(-516,-456,rough(3.4,.1),edge);run(-452,-371,rough(3,.1),edge);run(-365,-343.5,rough(1.9,1.4),edge)
 run(-338.5,-317.5,rough(1.6,1.6),edge);run(-312.5,-286,z=>max(1.2,edge(z)-4)+rand(),edge);run(-280,-257,z=>edge(z)-2.2+rand(),edge)
 // Yard of the Sher-e-Bangla hall and the canteen court.
 run(-438,-387,rough(-37.5,1),rough(2.8,.1),[1.45,1.4,1.35]);run(-497,-456,rough(14.3,.05),rough(61,1),[1.42,1.52,1.6]);run(-516,-497.5,rough(14.3,.05),rough(15.2,.5))
 for(const [z0,z1] of [[-448,-329],[-323,-309]])run(z0,z1,rough(14.25,.05),rough(z0<-400?17.6:16,1.5),[1.3,1.3,1.25])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index);g.computeVertexNormals()
 const mesh=new T.Mesh(g,finish.pitted(new T.MeshLambertMaterial({map:finish.stoneMap,color:0xcbb08f,vertexColors:true,side:T.DoubleSide})))
 mesh.name='Hall Road sand';mesh.receiveShadow=true;scene.add(mesh)
}

// Trees and bushes seen on the walk. Runs at the end of the planting.
export function hallPlants({grass,growTree,growShrub,growHedge,growPalm,growPine}){
 const tree=(x,z,s=1.24,k='marked')=>growTree(hallX(x),z,s,k),shrub=(x,z,h=1.1,w=.6,c=0x4f7a35)=>growShrub(hallX(x),z,h,w,c)
 for(const [x,z] of [[2.1,-357.5],[1.4,-383.2],[4.1,-392.4],[4,-405],[4.1,-412.6],[4,-426.5],[4.1,-437.5],[4.2,-457.5],[4.3,-470],[4.2,-480],[4.3,-494],[4.2,-503]])tree(x,z)
 for(const z of [-334,-343.5,-352.5,-361,-370.5,-379,-388,-397,-406.5,-415,-424,-433.5,-443])tree(15.7+.5*sin(z),z,1.2+.12*sin(z*3))
 for(const z of [-459,-469.5,-478.8,-490.5,-501,-511])tree(15.9,z,1.26)
 for(const [x,z,s] of [[-6.4,-394,1.2],[-23,-392.5,1.75],[-33.5,-404,1.35],[-10,-360,1.5],[-16,-378.5,1.4],[-29,-383.5,1.3],[-7,-374.8,1.15]])tree(x,z,s,'shade')
 tree(46,-489.5,1.95,'shade');tree(37.6,-472.5,.8,'shade');tree(35.4,-460.4,.85,'shade');tree(62,-456.4,.9,'shade');tree(18.3,-448.2,1.5,'shade')
 for(const [x,z] of [[-20,-360.5],[-8,-387]])growPine(hallX(x),z,10.5)
 for(const x of [22,29,36,43,50,57])growPalm(hallX(x),-456.6+.6*sin(x),9+sin(x))
 // Clipped hedges beside the path to the Shahidul Islam hall.
 for(let x=-3;x>=-20;x-=1.65)for(const s of [-1,1])growHedge(hallX(x),-368+2.75*s,1,0,0)
 const tones=[0x4f7a35,0x8a3f2e,0x6c8f3c,0xa9862f,0x3d6a31]
 for(let i=0;i<26;i++){const z=-330-i*4.6+1.4*sin(i*5);if(z>-447)shrub(14.95+.5*sin(i*3),z,.9+.5*(i%3)/2,.5,tones[i%5])}
 for(let i=0;i<20;i++){const z=-284-i*11.4;if([-315,-341,-368,-398,-418,-454,-286,-305].some(q=>Math.abs(z-q)<3.2))continue;shrub(hallAxis(z)-4.6,z,.9+.4*(i%2),.5,tones[(i+2)%5])}
 for(let i=0;i<7;i++)shrub(1.1,-371.5-i*1.5,1.2,.55,[0x6c8f3c,0xa9a034][i%2])
 for(const [x,z] of [[18.2,-466],[34.5,-481],[38.6,-462.4],[31,-494],[20.5,-473.4],[47.6,-484.2]])shrub(x,z,1,.6,0x4a7a34)
 // Low grass in the corners of the canteen court that are not walked on.
 for(const [x,z,r] of [[32.5,-478.5,4],[35.5,-472,3],[26,-470.8,3],[18,-474.5,3],[33,-462,3],[39,-486.5,3],[21,-494,3],[30,-490.5,3]])for(let i=0;i<r;i++)grass(hallX(x-1.2+.3*(i%2)),z+i*.55,5,.55,0)
 // Trees close the view beyond the wall, and fill the ground east of the net.
 for(let i=0;i<30;i++)growTree(-136+i*8,-525-3*(i%3),1.2,'far')
 for(let i=0;i<26;i++)growTree(hallX(68+(i%7)*13)+4*sin(i*2),-463-Math.floor(i/7)*14-4*cos(i*3),1.15+.1*(i%4),'shade')
 for(let i=0;i<14;i++)growTree(hallX(-66-(i%2)*8),-462-i*4,1.2,'shade')
 for(let i=0;i<6;i++)growTree(hallX(-33-i*5),-466-(i%3)*15,1.1,'shade')
}
