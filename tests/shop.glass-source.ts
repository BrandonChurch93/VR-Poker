import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type FiveFingers, type HandSide, type Pose } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { add, lerp3, qAxis, qConj, qMul, qSlerp, sub, toRoom } from "../src/hands/math";
import { carryPose, closedFor, CURLS, graspPose, wristFor, type HandPose } from "../src/hands/poses";
import { HAND, jointsOf, palmPointLocal, pinchPointLocal, qFacing } from "../src/hands/skeleton";
import { controllerHands } from "../src/hands/sources/controllers";
import { trackedHands } from "../src/hands/sources/tracked";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../src/shop/touch";
import { emulatedController } from "../tools/emulator/controllers-map";

const up = (h: HandPose, y: number) => ({ ...h, p: add(h.p, [0,y,0]) });
const pad = (h: HandPose) => emulatedController({ wrist:h, pinch:h.pinch, curl:h.curl });

// Real ante, Back, Buy and delivery. Only the two source frames and head are inputs.
export function glassSource(joints: boolean, side: HandSide = "right") {
  const engine = createEngine({seed:2, systems:makeSystems({playerByHands:true}).systems});
  const w = engine.step(0), first = stillInputs(0,config), eye = first.head.p;
  const rest = {...first.hands.left.wrist, pinch:0, curl:CURLS.open};
  const home = {...first.hands.right.wrist, pinch:0, curl:CURLS.open};
  let l: HandPose = rest, r: HandPose = home, on = true;
  let head: Pose = {p:eye, q:qAxis([1,0,0],-.45)};
  const present = (which:HandSide) => on || which !== side;
  const off = {grip:null,trigger:0,squeeze:0};
  engine.setSource(joints
    ? trackedHands(()=>({head,left:present("left")?jointsOf("left",l,l.pinch,l.curl):null,
      right:present("right")?jointsOf("right",r,r.pinch,r.curl):null}),first)
    : controllerHands(()=>({head,left:present("left")?pad(l):off,right:present("right")?pad(r):off}),first));
  let observe = () => {};
  const step = (n=1) => { for(let i=0;i<n;i++){ engine.step(1); observe(); } };
  const go = (to: HandPose,n:number,left=false,back=false) => {
    const from = left?l:r;
    const was=head.p;
    for(let i=1;i<=n;i++){
      if(back) head={...head,p:lerp3(was,add(eye,[0,-.0315,-.21]),i/n)};
      const a = {...to,p:lerp3(from.p,to.p,i/n),q:qSlerp(from.q,to.q,i/n)};
      if(left) l=a; else r=a;
      step();
    }
  };
  const move = (to:HandPose,n:number) => go(to,n,true);
  const lean = (z:number,x=0) => {
    const p=head.p;
    for(let i=1;i<=12;i++){head={...head,p:lerp3(p,add(eye,[x,-z*.15,-z]),i/12)};step()}
  };
  const tap = (key:"glass"|"back"|"buy") => {
    const state=cardStateOfWorld(w), layout=getHouseCardLayout(state), pose=cardPoseOfWorld(w)!;
    const box=key==="glass"?layout.tiles.find(t=>t.id===key):layout[key];
    const [x,y,a,b]=box!.uv, u=(x+a)/2, v=(y+b)/2;
    const q=qFacing([-.55,.16,-.82],[0,-1,0]), curl:FiveFingers=[.3,.25,.3,.3,.3];
    if(joints){go({...r,q,curl,pinch:0},5);step(8)}
    let tip=indexTipOf("right",{p:[0,0,0],q},0,curl);
    const aim=(gap:number)=>({p:sub(cardPointOfUv(pose,u,v,HAND.tipRadius+gap),tip),q,curl,pinch:0});
    go(aim(.058),17);step(6);
    if(joints) tip=sub(fingerOnCard(w,"right",pose,state).tip!,r.p);
    go(aim(.022),7);go(aim(-.001),6);step(3);go(aim(.056),9);step(14);
    go({...r,p:add(r.p,[.146-(u-.5)*.19,0,0])},15);
  };
  while(w.tick<4000 && w.game.pending?.actor!=="You") step();
  step(30);move(up(rest,.15),18);lean(.22);
  const card=tablePort.shape(w,"house_card")!, origin=add(card.p,[0,.018,0]);
  const p=graspPose("left",config,card), grip=gripFor("left",card);
  p.p=wristFor(p.q,pinchPointLocal("left"),add(card.p,[.067,.002,-.060]));
  move(up(p,.12),32);move(p,16);step(6);move({...p,...closedFor(grip)},1);step(29);
  move(up(l,.14),16);lean(0);step(3);
  const q=qMul(qAxis([1,0,0],Math.PI/2-.45),qConj(grip.thingInHand.q));
  move({q,p:wristFor(q,grip.thingInHand.p,add(eye,[0,-.134,-.277])),...closedFor(grip)},42);step(50);
  tap("glass");go(up(home,.16),15);step(12);tap("back");go(up(home,.16),15);step(15);
  tap("glass");tap("buy");go(home,22);step(16);
  const put=carryPose("left",config,card,origin);
  lean(.22);move(up(put,.13),32);move(put,18);step(20);l={...l,curl:CURLS.open,pinch:0};step(24);
  move(up(l,.18),16);move(up(rest,.18),22);lean(0);move(rest,20);
  // Absorb the slower joint taps in delivery idle time. Both inputs close over cash at t5005.
  step(4839-w.tick);head={...head,q:qAxis([1,0,0],-.55)};step(3);
  const uid=w.shop.bought[0].uid;
  const current=()=>side==="right"?r:l;
  const reach=(pose:HandPose,n:number)=>go(pose,n,side==="left");
  const open=()=>({...current(),curl:CURLS.open,pinch:0});
  const pick=()=>{
    const sh=tablePort.shape(w,uid)!, h=graspPose(side,config,sh);
    const [x,,z]=sub(toRoom(h,palmPointLocal(side)),sh.p), k=sh.radius/Math.hypot(x,z);
    h.p=wristFor(h.q,palmPointLocal(side),add(sh.p,[k*x,sh.halfHeight,k*z]));
    reach(up(current(),.16),9);reach(up(h,.13),15);reach(h,15);step(8);reach({...h,...closedFor(gripFor(side,sh))},1);step(26);
    reach(up(current(),.165),17);
    return sh;
  };
  return {w,uid,step,carry(watch:()=>void){
    // Cross-body pickup starts over the right half of the table. Come back
    // over the seat before descent, at the same eye as the opposite carry.
    observe=watch;
    if(side==="left") lean(.285,.153);else lean(.21);
    const sh=pick();head={...head,q:qAxis([1,0,0],-.62)};step(4);
    const dest=carryPose(side,config,sh,side==="right"?[-.108,.7865,.318]:[.18,.7865,.50]);
    go(up(dest,.12),21,side==="left",side==="left");reach(dest,15);step(20);
  },release(loss:boolean){
    if(loss){on=false;step()}else reach(open(),1);
  },returnOpen(){
    on=true;step(20);reach(open(),6);step(16);
  },regrip(){pick()}};
}
