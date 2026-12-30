// Measured in game coordinates. West is -X. The office shares the north
// return of Administration instead of being a free-standing map building.
import {pondLane} from './civil-lane.js'
import {car,motorcycle} from './street.js'
import {adminWest,adminBay} from './layout.js'
import {archX,archZ,archKit,westAnnex} from './arch-site.js'
const {PI}=Math,west=-PI/2,east=PI/2
const cream=0xede9dc,ink=0x343b3c,pane=0x284550,steel=0x756c60,rust=0xa54b36

export function office(kit){
 const {add,finish,box,rod,label,block,cyl,shadeSpots}=kit
 const lime=0xf6e6ad,aqua=0x88cac1
 const concrete=(color,...dims)=>add(finish.render,color,...dims)
 // V03 P03. An inset entrance and ramp occupy the west half of the end bay.
 concrete(lime,-30,7,-51,10,14,22)
 block(-30,-51,10,22,14)
 box(cream,-30,14.14,-51,10.7,.32,22.7)
 box(ink,-30,.21,-51,10.12,.42,22.13)
 // Repeat the yellow and mint grid on Administration's return, where
 // the camera pans right on the red-earth stretch in V03.04–06.
 const edge=-adminWest.far-.87,len=12+adminBay.length,axis=-62-len/2
 concrete(lime,edge+.44,7,axis,.88,14,len+.06)
 block(edge+.44,axis,.88,len,14)
 concrete(lime,edge+4,11.34,axis,8,5.34,len)
 block(edge+4,axis,8,len,5.34,8.67)
 box(cream,edge+4,14.15,axis,8.68,.31,len+.63)
 box(ink,edge,.22,axis,.21,.44,len)
 for(const s of [-1,1]){
  const end=axis+s*len/2
  for(let i=0;i<3;i++){
   const a=edge+1.15+i*2.67
   rod(lime,[a,8.6,end+.11*s],[a,14.1,end+.11*s],.081)
   box(ink,a+.5,12.17,end+.05*s,.54,.94,.126)
  }
 }
 for(const [side,face,mid,n,l] of [[false,-30,-40,3,10],[true,-35,-51,8,22],[true,edge,axis,9,len]]){
  const bay=(c,x,y,z,w,h,d)=>side?box(c,face-z,y,mid+x,d,h,w):box(c,face+x,y,mid+z,w,h,d)
  const gap=l/n
  for(let i=0;i<=n;i++)bay(aqua,i*gap-l/2,7,.07,.18,14,.46)
  for(let j=0;j<4;j++){
   const h=3.5*j
   bay(aqua,0,h+3.45,.06,l+.14,.18,.48)
   for(let i=0;i<n;i++){
    const x=(i+.5)*gap-l/2
    if(!side&&!i&&!j)continue
    const blind=j===1&&i!==0||side&&i===1
    if(blind){
     bay(steel,x,h+2.76,.05,.28,.17,.06)
     for(let k=-1;k<=1;k++)bay(lime,x+k*.072,h+2.76,.085,.02,.18,.034)
    }else{
     const barred=j===0||j===2||!side&&!i
     bay(0x302e32,x,h+1.87,.04,1.94,1.54,.11)
     bay(ink,x,h+1.87,.12,.054,1.54,.04)
     if(barred){
      for(let k=-5;k<=5;k++)bay(steel,x+k*.182,h+1.87,.117,.023,1.57,.04)
      for(let k=-4;k<=4;k++)bay(steel,x,h+1.87+.18*k,.127,1.98,.026,.036)
     }
    }
    if(i===0||i===n-1)bay(lime,x+1.18,h+1.75,.23,.083,3.5,.09)
    if((i+j)%3===1&&j){
     bay(cream,x+.67,h+.67,.27,1.02,.65,.56)
     if(!side)add(cyl,steel,-30+x+.45,h+.67,-39.41,.24,.04,.24,PI/2)
     else{
      add(cyl,steel,face-.59,h+.67,mid+x+.45,.24,.05,.24,0,0,PI/2)
      rod(ink,[face-.46,h+.6,mid+x+.9],[face-.39,h-.28,mid+x+1.16],.019)
      rod(ink,[face-.39,h-.28,mid+x+1.16],[face-.15,h-.62,mid+x+1.09],.019)
     }
     for(let m=-2;m<=2;m++)bay(steel,x+.88,h+.67+m*.086,.566,.36,.024,.027)
    }
   }
  }
 }
 box(ink,-33.19,1.47,-39.63,3.2,2.94,.19)
 for(const s of [-1,1]){
  box(lime,-33.2+s*1.69,1.57,-39.18,.27,3.14,1.71)
  block(-33.2+s*1.69,-39.18,.28,1.7,3.14)
 }
 box(lime,-33.18,3.02,-39.14,3.69,.74,1.92)
 label(-33.18,3.04,-38.16,3.51,.51,'প্রকৌশল দপ্তর','#292925')
 for(let i=0;i<3;i++)box(0xad7259,-33.19,.07+.13*i,-38.03-i*.27,3,.15,1.68-i*.27)
 box(0xbc7153,-33.19,.182,-37.64,.76,.095,2.41,.172)
 box(0xb1755d,-29.66,.165,-38.94,4.46,.19,1.25,0,0,-.085)
 box(0x574138,-36.22,2.9,-39.45,3.09,.12,2.73,0,0,.07)
 for(const z of [-40.61,-38.31]){
  rod(steel,[-37.63,0,z],[-37.63,2.85,z],.058)
  block(-37.63,z,.13,.13,2.85)
 }
 motorcycle(kit,-36.3,-39.65,.19,ink,true)
 for(const z of [-60.5,-60.76,-61.17])rod(cream,[-35.47,.3,z],[-35.47,13.84,z],.068)
 for(let j=0;j<=6;j++)rod(steel,[-31.6+j*.65,.1,-38.36],[-31.6+j*.65,1.18-j*.055,-38.36],.028)
 for(let j=0;j<3;j++)rod(steel,[-31.6,1.18-j*.29,-38.36],[-27.7,.85-j*.29,-38.36],.026)
 // Cars in the clearing after the yellow wall.
 car(kit,-72.47,-95.4,.01,0xf2f1e8)
 car(kit,-72.47,-101.6,-.02,0x253342)
 // Gate sign beside the garage lane. The hoarding stands on the far road.
 box(0x226395,-52.75,1.65,-37.87,.14,1.55,2.71)
 label(-52.67,2.03,-37.87,1.85,.39,'RUET','#f4fcff',east)
 for(let i=0;i<5;i++)box(0xabc8d8,-52.67,1.74-.124*i,-37.87,.026,.035,i===4?1.38:2.25)
 shadeSpots.push([-30,-51,20,32])
}

export function institute({add,box,block,finish,shadeSpots},strip,x,z,w,d,floors){
 // V10–11. A recessed centre behind the blue roof and low grilled shed.
 const h=floors*3.38,rear=z-d/2,front=z+d/2
 const stone=0xe2dfd5
 function mass(u,v,width,depth){
  add(finish.render,stone,u,h/2,v,width,h,depth)
  block(u,v,width,depth,h+.29)
  box(cream,u,h+.12,v,width+.28,.29,depth+.28)
 }
 mass(x,rear+5,w,10)
 for(let j=0;j<floors;j++){
  const y=1.69+j*3.38
  for(let i=-3;i<=3;i++){
   const u=x+i*2.8
   for(const side of [-1,1]){
    const v=rear+5+side*5
    box(pane,u,y,v,2.47,2.49,.13)
    for(const k of [-1,1])strip(ink,u+k*.44,y,v+side*.104,.06,2.49,.09)
    strip(cream,u,y-1.29,v+side*.12,2.63,.1,.31)
   }
  }
 }
 for(const s of [-1,1]){
  const u=x+s*(w/2-4)
  mass(u,front-8,8,16)
  for(let j=0;j<floors;j++){
   const y=1.69+j*3.38
   for(let i=0;i<7;i++){
    const v=front-1.8-i*3.48
    for(const sign of [-1,1]){
     if(sign!==s&&i>=4)continue
     box(pane,u+sign*4,y,v,.16,2.36,2.81)
     strip(cream,u+sign*4.16,y-1.21,v,.42,.12,3.02)
     strip(ink,u+sign*4.1,y,v,.07,2.36,.07)
    }
   }
   box(0x354857,u-s*1.92,y,front,3.28,2.8,.16)
   for(let k=-3;k<=3;k++)box(cream,u-s*1.92+k*.445,y,front+.19,.11,3.39,.42)
   const a=x+s*8.47
   box(0x4d5557,a,y,rear+10.21,2.56,2.82,.36)
   box(steel,a,y,rear+10.42,3.45,.19,.15,0,0,s*.61)
   for(let k=0;k<4;k++)strip(0xb8b6ad,u+s*1.93,y-1.58+k*.846,front+.01,3.99,.02,.047)
  }
  for(let k=0;k<5;k++)strip(0xb5b3aa,u+s*(k*.8+.09),h/2,front+.02,.023,h,.055)
 }
 box(0xbdbbb6,x,4.13,rear+11.3,13,.47,4.1)
 for(const a of [-5,5]){box(cream,x+a,2,rear+13,.43,4,.43);block(x+a,rear+13,.46,.46,4)}
 shadeSpots.push([x,z,w*1.4,d*1.6])
}

export function fitting(kit,strip,x,z,w,d){
 const {box,block,rod,panel,label,shadeSpots}=kit
 const face=x-w/2,opening=-345.75
 // Tall, screened opening through the workshop. The wall mural faces the field lane.
 for(const [v,span] of [[-352.375,8.25],[-342.375,1.75]]){
  box(cream,x,3.95,v,w,7.9,span)
  block(x,v,w,span,7.9)
 }
 box(cream,x,6.13,opening,w,3.54,5)
 block(x,opening,w,5,3.54,4.36)
 box(0xa49786,x,8,z,w+.57,.25,d+.55)
 box(0xb0a397,x,.035,opening,w,.104,5)
 for(let i=-11;i<=11;i++)strip(steel,face-.14,5.22,opening+i*.212,.093,4.17,.045)
 for(let i=0;i<=17;i++)strip(steel,face-.144,3.16+i*.232,opening,.094,.046,5)
 for(let j=0;j<=6;j++)box(0xd4c8b2,face-.19,3.88,-348.56-j*1.24,.046,7.66,.022)
 label(face-.2,4.25,-349.9,2.9,.51,'FITTING SHOP','#302f30',west)
 panel(face-.18,1.92,-352.38,7.58,3.79,(c,W,H)=>{
  c.scale(W/800,H/360);c.fillStyle='#e7e2cc';c.fillRect(0,0,800,360)
  const inks=['#b43926','#19486c','#17202a','#1d6596','#bd352a']
  for(const [i,ch] of Array.from('MECHA').entries()){
   c.fillStyle=['#298b86','#257bad','#e5d7b1','#ecc992','#d89347'][i];c.fillRect(i*160,12,160,345)
   c.font='bold 178px UI';c.fillStyle=inks[i];c.textAlign='center';c.fillText(ch,80+i*160,154,159)
  }
  for(let i=0;i<4;i++){
   c.save();c.translate(i*196+107,290-i%2*37);c.rotate(-i*.13)
   c.fillStyle='#243747';c.fillRect(-76,-23,152,32)
   c.beginPath();c.moveTo(-58,-23);c.lineTo(-21,-52);c.lineTo(35,-52);c.lineTo(57,-23);c.fill()
   c.fillStyle='#bbd7de';c.fillRect(-19,-46,48,20)
   for(const s of [-1,1]){c.fillStyle='#212324';c.beginPath();c.arc(s*50,10,18,0,7);c.fill();c.fillStyle='#c1c5bf';c.fillRect(s*50-5,5,10,10)}
   c.restore()
  }
 },west)
 for(const s of [-1,1]){
  motorcycle(kit,17.24,opening+2.83*s,-.7*s,0x282e39)
  for(let i=0;i<5;i++)motorcycle(kit,face+2.1+i*2.6,opening+1.79*s,.12*s,steel,i%2===0)
 }
 for(let i=0;i<2;i++){
  box(0x487bb0,17.86,.91,-340.55+i*1.46,.104,1.88,1.47)
  block(17.86,-340.55+i*1.46,.106,1.45,1.86)
 }
 // Field fence and small keeper's hut on the other side of the same road.
 for(let j=-8;j<=2;j++){
  if(j===0)continue
  const a=7.5+j*3.5
  box(rust,a,.27,-358,3.5,.54,.27)
  box(rust,a-1.75,1.03,-358,.43,2.06,.43)
  box(cream,a-1.75,2.1,-358,.53,.11,.51)
  for(let y of [.59,1.55,1.84])box(ink,a,y,-358,3.5,.047,.044)
  for(let i=-6;i<=6;i++)strip(ink,a+i*.27,1.23,-358,.036,1.37,.04)
  block(a,-358,3.5,.35,2.04)
 }
 for(let i=0;i<9;i++)rod(steel,[6+i*.38,0,-358],[6+i*.38,1.57,-358],.019)
 for(let y of [.08,.79,1.56])box(steel,7.5,y,-358,3.3,.042,.047)
 block(7.5,-358,3.3,.12,1.56)
 box(cream,12.75,1.59,-357.66,4.12,3.18,2.88)
 block(12.75,-357.66,4.12,2.88,3.18)
 box(0xbb6456,12.75,3.25,-357.66,4.66,.22,3.48)
 box(steel,12.23,1.24,-356.18,1.08,2.48,.1)
 for(let i=0;i<3;i++)box(0xb0a397,12.24,i*.105,-355.83-i*.21,1.57,.19,.39)
 shadeSpots.push([x,z,29,22],[12.7,-357,7,5])
}

// Landmarks encountered along the walk, each at its actual junction in the game.
export function filmDetails(kit){
 const {box,label,panel,block,add,round,rod,leaf,stone,finish,shadeSpots}=kit
 const edge=0x959698,slate=0x677178
 // The returning walk in 07 and 08 passes the cycle bays below the office.
 for(let i=0;i<8;i++)motorcycle(kit,-12.92,-42.24-i*1.84,1.45,i%2?ink:rust,i%3===0)
 add(finish.pavers,0xc1c0ba,-18.51,.009,-50.71,3.91,.054,21.21)
 box(0x215797,-20.45,.085,-50.71,.13,.18,21.2)
 box(edge,-15.51,.162,-38.49,1.24,.115,3.54,.084)
 for(const x of [-16.09,-14.91]){
  rod(steel,[x,.91,-36.83],[x,1.23,-40.22],.034)
  for(let i=0;i<4;i++)rod(steel,[x,.12,-37-i],[x,.93+.093*i,-37-i],.03)
 }
 // Auditorium garden with a low railing and a split to the lawn.
 for(let j=0;j<42;j++){
  const a=j*Math.PI/21,c=Math.cos(a),s=Math.sin(a)
  box(ink,53+1.92*c,.17,-51+3.65*s,.23,.38,.57,0,-a)
  rod(0xb6a468,[53+1.92*c,.3,-51+3.65*s],[53+1.92*c,1,-51+3.65*s],.024)
  const t=a+Math.PI/21
  rod(0xb6a468,[53+1.92*c,.94,-51+3.65*s],[53+1.92*Math.cos(t),.94,-51+3.65*Math.sin(t)],.026)
 }
 for(const [x,z] of [[49,-39],[33,-32],[-38,-233]]){
  box(0x1b6496,x,.51,z,.65,1,.59)
  box(ink,x,1.03,z,.69,.088,.63)
  block(x,z,.7,.64,1.08)
 }
 // Portico parking is local to Academic Building 5.
 car(archKit(kit),-55.34,-71.73,east,0xb2b9b6)
 motorcycle(archKit(kit),-56.94,-80.72,1.4,0x452c2b,true)
 // White posts and brick slats outside the Architecture garden (04).
 for(let i=0;i<19;i++){
  if(i>=9&&i<=13)continue // Keep the passage under the Civil gallery open.
  const z=archZ(-84-i*.81)
  box(i%6?rust:cream,archX(-47.38),.54,z,.34,i%6?.97:1.29,i%6?.5:.53)
  box(cream,archX(-47.38),1.09,z,.35,.086,.79)
 }
 for(const [z,len] of [[-87.24,7.29],[-96.96,4.05]]){
  box(rust,archX(-47.38),.13,archZ(z),.39,.25,len)
  block(archX(-47.38),archZ(z),.4,len,1.2)
 }
 pondLane(kit)
 for(const s of [-1,1])box(rust,-56.82,.14,-154+s*1.68,10.1,.32,.19)
 // Edge of the Zia spur and its short row of kiosks.
 for(let i=0;i<3;i++){
  const u=-106.9-i*3.1
  box(0x8f6954,u,1.46,-259.53,3,2.92,3.6)
  box(i%2?0x316b83:0xa3553d,u,2.7,-257.28,3.18,.24,1.74,.14)
  box(ink,u,1.56,-257.68,2.69,1.78,.15)
  box(0xd6b78c,u,.88,-257.39,2.84,.13,.76)
  block(u,-259.19,3,4.3,3)
  add(finish.render,[0x335c85,0x207e8f,0x435488][i],u,3.04,-256.48,3.1,.74,.11)
  label(u,3.04,-256.41,2.63,.41,['চা','স্টেশনারি','ফটোকপি'][i],'#fffbe5')
  for(let j=0;j<9;j++){
   const v=u-1.15+j*.279,h=.19+.18*(j%3)
   add(round,[0xd8b879,0x699a85,0xd9dad2][j%3],v,.95+h/2,-257.14,.108,h,.11)
   box(cream,v,.966+h,-257.14,.19,.045,.19)
  }
 }
 for(const [x,z,a] of [[-100.6,-257.69,.86],[-102.55,-257.73,.56],[-98.4,-264.32,1.38]])
  motorcycle(kit,x,z,a,ink)
 // The noticeboard on the opposite side of the approach to the hall.
 for(const s of [-1,1])rod(steel,[-97+s*1.1,0,-248.61],[-97+s*1.1,2.71,-248.61],.054)
 box(ink,-97,1.92,-248.61,2.48,1.56,.12)
 for(let i=0;i<2;i++)for(let j=0;j<5;j++){
  const x=-97.93+j*.467,y=1.57+i*.7
  box([cream,0xb4d5de,0xe2c09f][(i+j)%3],x,y,-248.685,.395,.59,.032)
  for(let k=0;k<5;k++)box(k?steel:rust,x,y+.18-k*.08,-248.712,.3,k ? .016 : .05,.02)
 }
 rod(0x82796d,[-96,0,-248.15],[-96,7.4,-248.15],.102)
 for(const s of [-1,1]){
  box(0x503268,-96+s*.49,2.73,-248.15,1,.45,.095)
  box(0x503268,-96+s*.99,2.73,-248.15,.322,.322,.09,0,0,PI/4)
 }
 // V05.14 looks across a clearing from the west road.
 const {x,z,w,d}=westAnnex,front=x+w/2
 add(finish.render,0xe0e1d9,x,3.31,z,w,6.62,d)
 block(x,z,w,d,6.62)
 box(slate,x,6.63,z,w+.91,.22,d+1.07)
 box(edge,x,.21,z,w+.15,.42,d+.15)
 for(let i=-2;i<=2;i++){
  const v=z+2.69*i
  for(const y of i<1?[5.13,1.72]:[5.13]){
   const door=i===0&&y<2
   box(door?0x583e32:ink,front,y-(door ? .36 : 0),v,.12,door?2.69:1.44,1.43)
   box(edge,front+.23,y+.8,v,.55,.113,1.86)
   if(!door)for(let j=-3;j<=3;j++)box(steel,front+.085,y,v+j*.197,.046,1.44,.037)
  }
  box(pane,x-w/2,5.09,v,.126,1.48,1.18)
 }
 for(let j=0;j<3;j++)add(round,ink,front+.045,2.95,z+1.22+j*2.27,.17,.11,.17,0,0,PI/2)
 for(const s of [-1,1])for(const y of [1.76,5.13]){
  box(ink,x,y,z+s*d/2,1.5,1.45,.13)
  box(edge,x,y+.81,z+s*(d/2+.24),1.91,.11,.56)
 }
 shadeSpots.push([x,z,w+5,d+5])
 // Narrow return and drain visible in V07 P07, south of the low lab.
 for(const x of [9,11.5,14,16.5,19,21.5,24,26.5,29]){
  box(0x7e7971,x,.056,-130.55,2.51,.12,.39)
  box(ink,x,.123,-130.55,2.49,.02,.24)
 }
 box(0xbed0d1,13.36,4.43,-141.9,.53,2.39,5.38)
 for(const [i,s] of ['যন্ত্রকৌশল বিভাগ','Mechanical Engineering'].entries())
  label(13.078,4.83-.53*i,-141.9,4.72,.46,s,'#2b3336',west)
 // V09. Painted trunk, assembly sign, a cart laden with branches beside Lab Road.
 for(const [x,z,a] of [[53.1,-222,0],[7.21,-187.61,PI]]){
  box(0x176342,x,1.22,z,.92,1.27,.074,0,a)
  box(ink,x,.57,z,.051,1.12,.067);block(x,z,.12,.13,1.88)
  for(const [i,s] of ['↘  ↙','ASSEMBLY','POINT'].entries())
   label(x,1.56-i*.31,z+.042*Math.cos(a),.8,.24,s,'white',a)
 }
 const cartX=58.34,cartZ=-221.8
 block(cartX,cartZ,1.31,2.61,1.55)
 for(const s of [-1,1]){
  add(round,ink,cartX+s*.61,.39,cartZ,.386,.091,.386,0,0,PI/2)
  add(round,slate,cartX+s*.66,.39,cartZ,.308,.031,.308,0,0,PI/2)
  rod(steel,[cartX+s*.47,.59,cartZ-1],[cartX+s*.42,.91,cartZ-2.03],.033)
 }
 box(0x276088,cartX,.69,cartZ,1.24,.25,2.01)
 for(let i=0;i<52;i++){
  const t=i*2.4,r=.7*(i%13)/13
  add(leaf,[0x5e712d,0x7b8544,0x516c3c][i%3],cartX+r*Math.cos(t),1.54-r*.69,cartZ+r*Math.sin(t),.24,.23,.52,i*.19,t)
 }
 for(let i=0;i<20;i++)add(stone,edge,52.98+.42*Math.sin(i),.13,-219+i*.09,.23,.11,.19,i,i)
 // The long grilled portico beside the institute, V11.
 for(let j=0;j<10;j++){
  const x=16.8+2.555*j
  box(cream,x,1.52,-258.31,.22,3.06,.25)
  if(j===4||j===9)continue
  for(let k=1;k<=10;k++)box(steel,x+.23*k,1.56,-258.29,.029,2.92,.029)
  for(let k=0;k<13;k++)box(steel,x+1.3,.13+k*.226,-258.27,2.56,.029,.029)
 }
 box(rust,28.3,3.24,-258.49,23.54,.24,1.92)
 box(0x342f2b,28.31,1.33,-259.05,1.95,2.65,.14)
 block(28.3,-258.56,23,.67,3.1)
 shadeSpots.push([-37,-239,9,7],[cartX,cartZ,3,5],[28,-260,30,7])
}
