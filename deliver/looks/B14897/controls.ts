// Separate cold-first matched-pose control; no use presses, direct world changes or old trial.
import { startNight } from "../../../src/capture/worldtake";
import { config } from "../../../src/core/config";
import type { Vec3, Quat } from "../../../src/core/world";
import { add, sub, dist, scale, lerp3, qSlerp } from "../../../src/hands/math";
import { scriptedHands } from "../../../src/hands/sources/scripted";
import { tablePort } from "../../../src/hands/table-port";
import { aimedTurn } from "../../../tests/shop.spray-aim";
import { nozzleOf, streamRead } from "../../../src/shop/stream";
import { usePieces, flameAtOf } from "../../../src/shop/uses";
import { workingEnd } from "../../../src/shop/things";
const night=startNight({preset:"night.later",seed:1987}), e=night.engine, w=e.world;
const source=scriptedHands(config,tablePort,e.ctx.random,[]);
let left:Vec3|undefined,right:Vec3|undefined,q:Quat|undefined;
let flick=0,push=0,phase="purchase";
night.setSource({name:"scripted",at(t,world){
  const input=source.at(t,world);
  if(t===35)input.presses.push("shop.buy:hairspray");
  if(left&&right&&q){
    input.hands.left.wrist.p=[...left];input.hands.right.wrist.p=[...right];input.hands.right.wrist.q=[...q];
    input.hands.left.pinch=flick;input.hands.right.pinch=push;
  }
  return input;
}});
const print=(x:unknown)=>console.log(JSON.stringify(x));
const held=(side:"left"|"right")=>w.hands.more[side].thing!;
const can=()=>w.things.list.find(t=>t.kind==="hairspray"&&t.data.bought===t.id);
const lighter=()=>w.things.list.find(t=>t.id==="lighter")!;
const nozzle=()=>nozzleOf(can())!;
const step=(count:number)=>{
  while(count--){
    const t=w.tick;
    e.step(1);
    for(const h of w.game.happenings)if(["thing_done","money_spent"].includes(h.kind))print({t,h});
    if(phase==="cold"||phase==="lit"){
      const no=nozzle(),wick=workingEnd(lighter())!.at;
      const proj=(at:Vec3)=>sub(at,no.from).reduce((s,x,i)=>s+x*no.along[i],0);
      const miss=(at:Vec3)=>dist(at,add(no.from,scale(no.along,proj(at))));
      const flame:unknown[]=[];
      const shown=usePieces(w,w.tick,(name,x,y,z,width,opacity)=>{
        if(name.startsWith("shop.lighter.flame.")){
          const p:Vec3=[x,y,z];flame.push([name,p,width,opacity,proj(p),miss(p)]);
        }
      });
      print({t,phase,push,gap:dist(held("left").p,held("right").p),
        apart:dist(w.hands.left.wrist.p,w.hands.right.wrist.p),
        grips:[w.hands.left,w.hands.right].map(h=>[h.holds,h.gripBlend,h.tracked]),
        no,wick,along:proj(wick),miss:miss(wick),lit:flameAtOf(w),flame,
        cone:streamRead(w,can()!)[0],shown,marks:w.shop.marks.Sal,temper:w.shop.temper.Sal});
    }
  }
};
for(let i=0;i<2400&&!can()?.asleep;i++)step(1);
if(!can()?.asleep)throw Error("not served");
step(100);
for(const [hand,thing] of [["left","lighter"],["right",can()!.id]] as const){
  source.add([{do:"take",hand,thing}]);step(150);
  if(w.hands[hand].holds!==thing)throw Error("grip "+hand);
}
const L=[...w.hands.left.wrist.p] as Vec3,R=[...w.hands.right.wrist.p] as Vec3;
const Q=[...w.hands.right.wrist.q] as Quat;
const mid:Vec3=[-.21,config.seat.tableHeightM+.29,.41],goal:Vec3=[.104,config.seat.tableHeightM+.225,.57];
const target=aimedTurn(w,"right",goal,"Sal")!;
for(let i=1;i<=92;i++){
  left=lerp3(L,mid,i/92);right=lerp3(R,goal,i/92);q=qSlerp(Q,target,i/92);step(1);
}
step(18);
const endpoint=add(mid,sub(add(add(nozzle().from,scale(nozzle().along,.075)),[0,-.0126,0]),workingEnd(lighter())!.at));
for(let i=1;i<=55;i++){left=lerp3(mid,endpoint,i/55);step(1);}
step(25);
phase="cold";push=1;step(24);push=0;step(46);
phase="switch";flick=1;step(8);flick=0;step(44);
phase="lit";push=1;step(24);push=0;step(46);
print({end:w.tick,work:night.set.shop.heardByHands(),events:night.set.shop.dispatchedEvents().map(r=>[r.raisedTick,r.event])});
