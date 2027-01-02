import {life,newFrame,calm,read,bend,pose,reach,hold,soften,SP1,SP2,NEC,HED,LUA,RUA,LHA,RHA,LTH,RTH,LFO,RFO} from './life.js'
// People on the seats of vehicles: weight on the saddle, hands closed on the
// bar, feet on the pegs or going round with the pedals. All places are in the
// frame of the vehicle, +z ahead and +x to its left.
const {sin,cos,PI,max,min,abs}=Math
// seat: x,y,z of the saddle; hands: half width, y, z; feet: half width, y, z;
// crank: middle and length of the pedals; lean: how far the trunk bends.
export const seats={
 commuter:{seat:[0,.775,-.24],hands:[.325,1.065,.32],feet:[.19,.27,-.02],lean:.2,ground:true,pillion:[0,.8,-.52]},
 tourer:{seat:[0,.77,-.3],hands:[.3,1.15,.33],feet:[.19,.33,.02],lean:.1,ground:true,pillion:[0,.88,-.62]},
 cycle:{seat:[0,.97,-.34],hands:[.285,1.07,.325],crank:[.285,-.07,.175,.11],lean:.16,ground:true},
 rickshaw:{seat:[0,1.03,.03],hands:[.23,1.1,.5],crank:[.517,.175,.17,.12,PI],lean:.22},
 auto:{seat:[0,.7,.2],hands:[.2,1.02,.68],feet:[.17,.3,.62],lean:.06},
 sedan:{seat:[-.36,.36,-.12],hands:[.15,.84,.4],feet:[.1,.2,.72],lean:-.28},
 saloon:{seat:[-.38,.37,.02],hands:[.15,.86,.53],feet:[.1,.2,.86],lean:-.28},
 hatch:{seat:[-.36,.27,-.14],hands:[.15,.76,.36],feet:[.1,.18,.72],lean:-.34},
 bus:{seat:[-.72,1.16,3.42],hands:[.2,1.68,3.96],feet:[.12,.72,4.02],lean:-.05},
 coach:{seat:[-.72,1.28,4.4],hands:[.2,1.8,4.95],feet:[.12,.85,5],lean:-.05}
}
// Where passengers sit: auto and rickshaw have a bench behind.
export const benches={auto:[[.24,.56,-.52],[-.24,.56,-.52]],rickshaw:[[.17,.86,-.52],[-.17,.86,-.52]]}
// A hand that closes on a bar: from the rest pose, arm half down, to knuckles
// ahead and the palm below.
const both=(y,z,x)=>{const a=[sin(x/2),0,0,cos(x/2)],b=[0,sin(y/2),0,cos(y/2)],c=[0,0,sin(z/2),cos(z/2)],m=(p,q)=>[p[3]*q[0]+p[0]*q[3]+p[1]*q[2]-p[2]*q[1],p[3]*q[1]-p[0]*q[2]+p[1]*q[3]+p[2]*q[0],p[3]*q[2]+p[0]*q[1]-p[1]*q[0]+p[2]*q[3],p[3]*q[3]-p[0]*q[0]-p[1]*q[1]-p[2]*q[2]];return m(a,m(b,c))}
const LEFT=both(-PI*.42,.77,.5),RIGHT=both(PI*.42,-.77,.5),flat=[0,0,0,1]
export function ride(f,id,o={},dt=0){
 const s=seats[id],k=1/f.size,[sx,sy,sz]=s.seat,turn=o.steer||0,rest=o.still||0,a=o.crank||0;f.at=(f.at||0)+dt
 calm(f);const sway=s.crank?(o.v||0)>.2?.018*sin(a):0:0,up=s.crank?.012*abs(sin(a)):0
 f.root[0]=sx*k+sway;f.root[1]=(sy+.085+up)*k;f.root[2]=sz*k
 const jolt=(o.jolt||0),lean=s.lean-(o.acc||0)*.018+jolt
 bend(f,SP1,1,0,0,lean*.55);bend(f,SP2,1,0,0,lean*.45);bend(f,SP1,0,0,1,-sway*3+(o.roll||0)*.35);bend(f,NEC,1,0,0,-lean*.4);bend(f,HED,1,0,0,-lean*.45+.02*sin(f.at*.7));bend(f,HED,0,1,0,turn*.8+(o.look||0))
 pose(f)
 const [hw,hy,hz]=s.hands;for(const [A,H,q,g] of [[LUA,LHA,LEFT,1],[RUA,RHA,RIGHT,-1]]){const x=sx+g*hw*cos(turn),z=hz-g*hw*sin(turn);reach(f,A,x*k,(hy-.012)*k,(z-.055)*k,g*.75,-.6,-.35);hold(f,H,q)}
 for(const [A,F,g] of [[LTH,LFO,1],[RTH,RFO,-1]]){
  let x,y,z,tip=0
  if(s.crank){const [cy,cz,r,w,p=0]=s.crank,t=a+p+(g>0?0:PI);x=g*w;y=cy+r*cos(t)+.1;z=cz+r*sin(t)-.1;tip=.22+.2*sin(t+.6)}else{x=sx+g*s.feet[0];y=s.feet[1]+.08;z=s.feet[2]-.07;tip=s.ground?.12:-.35}
  // At a stop one foot goes down to the road.
  if(s.ground&&g>0&&rest>0){x+=(.3-x)*rest;y+=(.095-y)*rest;z+=(sz+.2-z)*rest;tip*=1-rest}
  reach(f,A,x*k,y*k,z*k,g*(s.ground||s.crank?.22:.12),.1,1);hold(f,F,tip?[sin(tip/2),0,0,cos(tip/2)]:flat)
 }
 soften(f,dt)
}
// Somebody sitting behind, hands in the lap.
export function sit(f,[x,y,z],dt=0,astride=false){
 const k=1/f.size;f.at=(f.at||0)+dt
 if(astride){calm(f);f.root[0]=x*k;f.root[1]=(y+.085)*k;f.root[2]=z*k;bend(f,SP1,1,0,0,.1);bend(f,HED,0,1,0,.3*sin(f.at*.4));pose(f)
  for(const [A,H,F,L,g] of [[LUA,LHA,LFO,LTH,1],[RUA,RHA,RFO,RTH,-1]]){reach(f,A,g*.17*k,(y+.16)*k,(z+.3)*k,g*.8,-.3,-.5);hold(f,H,g>0?LEFT:RIGHT);reach(f,L,g*.24*k,(y-.42)*k,(z+.24)*k,g*.3,.1,1);hold(f,F,flat)}return}
 const clip=f.girl?'fsit':'msit';read(f,clip,f.at/life.loops.get(clip).len);f.root[0]=x*k;f.root[1]=(y+.1)*k;f.root[2]=z*k;bend(f,HED,0,1,0,.35*sin(f.at*.31+f.seed));pose(f)
}
export function rider(id,tint,size=1){const f=newFrame(life.kinds.get(id));f.girl=id[0]==='f';f.size=size;f.seed=Math.random()*9;f.at=Math.random()*9;if(tint)f.tint=tint;return f}
