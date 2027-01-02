import {hallX as X} from './hall-district.js'
import {cafeteriaHeight} from './cafeteria.js'
import {addaHeight} from './charu-adda.js'
import {shape} from './props.js'
// What stands out of doors: the sand court of the canteen with its thatched
// roofs, tea stall and deck, the chairs at Sher-e-Bangla Hall, Charu Adda and
// the forecourt of the cafeteria. These are the same things as in the rooms,
// so they can be hit, knocked over and broken like those.
const {PI,sin,cos,abs}=Math,west=-PI/2,east=PI/2
// Each with the height of its floor above the ground that one walks on.
export const yards=[
 {id:'court',cuts:[[X(14.6),-500.4,X(62),-456]],level:(x,z)=>x>X(40)&&x<X(60)&&z>-482&&z<-460?.42:x<X(51.2)&&z<-497.5?.16:x>X(26.4)&&x<X(31.6)&&z>-478.6&&z<-473.4?.07:.03},
 {id:'lawn',cuts:[[X(-23),-414,X(-9),-401]],level:()=>.0},
 {id:'adda',cuts:[[-38,-300,-26,-270]],level:(x,z)=>z>-278.5?.105:0},
 {id:'forecourt',cuts:[[60,-31,73.4,-8]],level:()=>0}
].map(o=>({...o,yard:true,rooms:o.cuts.map(c=>[...c,'yard'])}))
// Tables of the deck, with four chairs each.
const deck=[];for(let i=0;i<4;i++)for(let j=0;j<5;j++)if((i+j)%7!==5)deck.push([42.6+i*4.9,-479.4+j*4.1,i,j])
// Who sits where: x, seat height, z, facing, shirt.
const LOW=.455
export const courtSeats=[
 [X(28.7),.07+LOW,-474.83,PI,0x47608a],[X(29.3),.07+LOW,-477.17,0,0x2b2f36],
 [X(42.18),.42+LOW,-478.7,PI,0x2b5a55],[X(43.02),.42+LOW,-478.7,PI,0x33415f],[X(47.92),.42+LOW,-474.6,PI,0x6b6f58],[X(42.18),.42+LOW,-471.9,0,0x8a3a35],[X(52.82),.42+LOW,-470.5,PI,0x23262e]]
const ring=[[-12.6,-404.4,3],[-20,-411,2]];for(const [x,z,n] of ring)for(let i=0;i<n;i++){const a=i*PI/2+.4;courtSeats.push([X(x+.95*sin(a)),LOW,z+.95*cos(a),a+PI,[0x3a2f5c,0x23324a,0x6b3a35][i]])}

export function courtyard(world,{block,lite,adda,sitting}){
 let seed=4127;const rand=()=>((seed=seed*16807%2147483647)/2147483647),pick=l=>l[rand()*l.length|0]
 const red=[.86,.2,.17],blue=[.3,.52,.84],green=[.27,.6,.42],teak=[.86,.66,.48],white=[1,1,1]
 const seats=[...courtSeats,...sitting]
 for(const yard of world.yards){
  const room=yard.rooms[0],id=yard.id,high=(x,z)=>yard.level(x,z)+cafeteriaHeight(x,z)+addaHeight(x,z)
  const put=(what,x,y,z,turn=0,more)=>world.put(room,what,x,y,z,turn,more)
  // `solid`: nobody walks through it.
  const stand=(what,x,z,turn=0,more={},solid=false)=>{
   const y=high(x,z),it=put(what,x,y,z,turn,more)
   if(solid){const b=shape(what).box,k=more.k||[1,1,1],c=abs(cos(turn)),s=abs(sin(turn)),w=(b[3]-b[0])*k[0],d=(b[5]-b[2])*k[2];it.block=it.stop=block(it.centre.x,it.centre.z,w*c+d*s,w*s+d*c,(b[4]-b[1])*k[1],y)}
   return {it,x,y,z,turn}
  }
  const on=(base,what,x,y,z,turn=0,more={})=>{const c=cos(base.turn),s=sin(base.turn);return put(what,base.x+x*c+z*s,base.y+y,base.z-x*s+z*c,base.turn+turn,{...more,on:base.it})}
  // A chair, somewhat out of line; where somebody sits it stays in place.
  const chair=(x,z,turn,tint=red)=>{const taken=seats.some(s=>Math.hypot(s[0]-x,s[2]-z)<.16);const it=put('plasticchair',x+(taken?0:(rand()-.5)*.1),high(x,z),z+(taken?0:(rand()-.5)*.1),turn+(taken?0:(rand()-.5)*.5),{tint});if(taken)world.kept.push(it),it.kept=true;return it}
  const served=(b,y,n=3)=>{for(let k=0;k<n;k++)on(b,'cup',(k%2?.3:-.34)+(rand()-.5)*.16,y,(k>1?.14:-.15)+(rand()-.5)*.08,rand()*6);if(rand()<.42)on(b,'kettle',.02,y,.03,rand()*6)}
  if(id==='court'){
   // The deck.
   for(const [u,z,i,j] of deck){
    const x=X(u),k=(i+j)%3,b=stand('table',x,z,0,{k:[1.42,.94,1.06],tint:k===1?[.62,.8,.98]:k?[.95,.93,.88]:[.55,.72,.92]},true);served(b,.752,2+(rand()*3|0))
    const tint=[blue,red,blue,green][(i*2+j)%4];for(const [a,c,t] of [[-.42,-.7,0],[.42,-.7,0],[-.42,.7,PI],[.42,.7,PI]])chair(x+a,z+c,t,tint)
   }
   stand('trash',X(59.3),-481.2,0,{k:[1.2,1.25,1.2],tint:[.3,.5,.85]});stand('trash',X(40.7),-460.7,1,{k:[1.2,1.25,1.2],tint:[.3,.62,.4]})
   for(const z of [-463.5,-469.6,-475.7])stand('plant',X(59.5),z,rand()*6,{k:[1.9,2,1.9]})
   // Kitchen under the first roof: a work table with a burner, pots and gas.
   {const x=X(22.5),z=-463.6,b=stand('workbench',x-.75,z+.95,0,{},true);on(b,'stove',-.45,.87,0,0);on(b,'kettle',-.62,1.04,.02,1,{k:[1.5,1.5,1.5]});on(b,'kettle',-.26,1.04,0,2.4,{k:[1.25,1.2,1.25]});for(let k=0;k<7;k++)on(b,'cup',.25+k%4*.17,.87,k>3?.13:-.1,rand()*6)
    stand('gas',x-1.75,z+.35,.4,{},true);const c=stand('table',x+1.1,z-.8,.06,{tint:teak,k:[1.3,.95,1.1]},true);served(c,.76,4);on(c,'carton',.5,.76,0,.3,{k:[.7,.6,.6]})
    stand('displaycase',x-.2,z-1.55,0,{},true);stand('stool',x+.9,z+.15,0,{tint:teak});stand('stool',x+1.7,z-.1,0,{tint:teak});stand('cooler',x-1.35,z-1.35,0,{},true);stand('carton',x+1.85,z-1.5,.4);stand('carton',x+1.9,z-1.05,1.2,{k:[.8,.8,.8]})}
   // Second roof: a long table with benches round it.
   {const x=X(29),z=-476,b=stand('longtable',x,z,0,{k:[1.02,1.38,1.3],tint:teak},true);served(b,.76,5)
    for(const [s,t] of [[1,PI],[-1,0]]){const c=stand('bench',x,z+s*1.2,t,{k:[1.5,1,1]},true);c.it.kept=true;world.kept.push(c.it)}
    chair(x-1.45,z,east,red);chair(x+1.45,z,west,red);stand('plant',x+1.9,z+1.35,0,{k:[1.8,1.9,1.8]})}
   // The tea stall: red counters round the man at the kettle.
   {const x=X(23.4),z=-488.6,a=stand('counter',x,z+1.55,0,{tint:red},true),b=stand('counter',x-1.55,z-.1,-east,{tint:red},true)
    on(a,'kettle',-.8,1.05,0,1,{k:[1.3,1.3,1.3]});on(a,'kettle',-.45,1.05,.02,2.2);for(let k=0;k<9;k++)on(a,'cup',-.1+k%5*.17,1.05,k>4?.12:-.06,rand()*6);on(a,'glassware',.72,1.05,-.05,0,{k:[.34,.6,.8]})
    on(b,'carton',-.75,1.05,0,.2,{k:[.8,.6,.7]});on(b,'carton',-.28,1.05,0,-.1,{k:[.7,.5,.6]});on(b,'books',.3,1.05,0,0,{k:[.4,.8,.8]});on(b,'cup',.8,1.05,.05,1)
    const c=stand('displaycase',x+.35,z-1.35,0,{},true);for(const y of [.5,.75,1.04,1.33])for(const u of [-.4,-.14,.14,.4])rand()<.86&&on(c,rand()<.45?'cup':'carton',u,y,0,rand()*6,{k:rand()<.45?[1.1,1.1,1.1]:[.5,.4,.5]})
    stand('fridge',x+1.65,z-.7,west,{tint:[.9,.22,.2]},true);stand('gas',x+1.55,z+.5,.3,{},true);stand('stool',x-.2,z+.35,0)
    for(const [u,v,t] of [[-.8,2.55,PI],[.1,2.65,PI-.2],[1,2.5,PI+.2]])stand('stool',x+u,z+v,t,{tint:red});stand('trash',x-2.9,z+1.4,.4,{k:[1.1,1.1,1.1],tint:blue});stand('carton',x-2.55,z-1.3,.2);stand('carton',x-2.1,z-1.5,.5,{k:[.8,.8,.8]})}
   // Tables in the shade of the trees.
   for(const [u,z,t,tint] of [[19.3,-481.2,.5,blue],[18.4,-485.4,-.3,green]]){const x=X(u),b=stand('table',x,z,t,{tint:white,k:[1,.93,1.2]},true);served(b,.744,3);for(let k=0;k<4;k++){const a=t+k*east;chair(x+1.02*sin(a),z+1.02*cos(a),a+PI,tint)}}
   // Along the front of the canteen.
   const f=-499.45;for(const [u,what,more,solid] of [[18.84,'bench',{},true],[22.38,'plant',{k:[2,2.1,2]}],[25.95,'bench',{},true],[29.46,'cooler',{},true],[33.4,'bench',{},true],[36.54,'plant',{k:[2,2.1,2]}],[39.7,'trash',{k:[1.1,1.1,1.1],tint:green}],[43.62,'fridge',{tint:[.35,.55,.85]},true],[47.2,'bench',{},true]])stand(what,X(u),what==='plant'||what==='cooler'?f-.1:f,0,more,solid)
   for(const [u,what,y] of [[25.95,'noticeboard',1.45],[33.4,'chart',1.75],[47.2,'noticeboard',1.45],[22.4,'poster',1.7],[39.7,'extinguisher',.95],[29.46,'clock',2.35]])put(what,X(u),.16+y,-499.76,0)
   // In the brick annex.
   {const x=X(55.5),z=-494;for(let i=0;i<4;i++){const v=z-4.4+i*3.2,b=stand('longtable',x+1,v,0,{k:[1.05,1.38,1.2],tint:teak},true);served(b,.76,4);for(const [a,c,t] of [[-.5,-.72,0],[.5,-.72,0],[-.5,.72,PI],[.5,.72,PI]])chair(x+1+a,v+c,t,i%2?red:blue)}
    stand('counter',x-2.3,z-4.6,east,{tint:[.9,.7,.3]},true);stand('fridge',x-3.9,z-2.3,east,{},true);stand('plant',x+3.9,z+6.6,0,{k:[1.9,2,1.9]})}
   for(const [i,tint] of [blue,green].entries())stand('trash',X(49.3),-486.2-i*.8,west,{k:[1.7,1.8,1.7],tint},true)
  }else if(id==='lawn'){
   for(const [u,z] of ring){const x=X(u),b=stand('stool',x,z,0,{k:[1.1,1.05,1.1],tint:teak});on(b,'cup',0,.476,0,1);for(let i=0;i<4;i++){const a=i*PI/2+.4;chair(x+.95*sin(a),z+.95*cos(a),a+PI,red)}}
  }else if(id==='adda'){
   const tints=[[.92,.52,.2],red,[.62,.42,.28],[.86,.42,.2]]
   for(const [i,[x,z]] of adda.tables.entries()){const b=stand('table',x,z,i*1.3,{k:[.8,.94,1.16],tint:[white,[.95,.4,.34],white,[.5,.68,.95]][i]},true);served(b,.752,3);for(const [a,r] of adda.chairs)chair(x+r*sin(a+i*1.3),z+r*cos(a+i*1.3),a+i*1.3+PI,tints[i])}
   for(const [x,z,a] of adda.folding){const b=stand('table',x,z,a+east,{k:[1.3,.94,1.05],tint:white},true);served(b,.752,3);chair(x-.85,z+.2,east);chair(x+.85,z-.2,west)}
   stand('plant',-27.2,-277.2,0,{k:[1.9,2,1.9]});stand('plant',-36.7,-271.4,0,{k:[1.9,2,1.9]})
  }else{
   // Two tables on the tiles of the cafeteria, clear of its doors and stairs.
   for(const [x,z,t,tint] of [[70.1,-28.3,.1,red],[70.3,-15.2,1.5,green],[69.9,-11.4,1.7,blue]]){const b=stand('table',x,z,t,{tint:white,k:[1.05,.94,1.15]},true);served(b,.752,3);for(let k=0;k<4;k++){const a=t+k*east;chair(x+.98*sin(a),z+.98*cos(a),a+PI,tint)}}
   for(const z of [-29.8,-25.2,-17.9])stand('plant',72.9,z,rand()*6,{k:[1.9,2,1.9]},true);stand('trash',69.3,-25.6,west,{k:[1.1,1.1,1.1],tint:green})
  }
 }
}
