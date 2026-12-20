import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Pose, type Thing } from "../../src/core/world";
import { sayTaken, stepBroken } from "../../src/scenes/table/acts";
import { makeThing } from "../../src/scenes/table/things";
import { standingOrders } from "../../src/shop/cap";
import { createBuyingState, readLooseFromWorld } from "../../src/shop/buying";

// Role fixtures only. live.test follows the actual shop, hand, table and game.
const away: Pose = { p:[0,1.2,.9], q:[0,1,0,0] };
const visible: Pose = { p:away.p, q:[-.5,0,0,Math.sqrt(.75)] };
function room() {
  const w=emptyWorld(config,1987), input=stillInputs(100,config), buying=createBuyingState();
  w.game.view={stage:"none",handNumber:1} as never;
  input.head=away;
  w.hands.head=away;
  const add=(id:string,picked=true)=>{
    const order=id.startsWith("bought.");
    const t=makeThing(w.things,"ball",[0,.03,.18],{
      id,owner:"You",where:"floor",data:order?{bought:id,item:"ball"}:{},
    });
    if(order) {
      w.shop.bought.push({uid:id,item:"ball",tick:5});
      buying.looseItems.push({uid:id,itemId:"ball",spawnedAtTick:5,
        inView:false,onTable:false,confiscatedByVince:false,broken:false,flags:{}});
    }
    if(picked) {
      t.where="hand"; t.heldBy="right";
      sayTaken(w.things,id,20);
      t.where="floor"; t.heldBy=null;
    }
    return t;
  };
  const step=()=>stepBroken(w,input.head,100,clockNumbers(),70,input.hands);
  const t=add("bought.1");
  return {w,input,buying,t,add,step};
}

it("releases one loose slot, not a delivery, stock, a held ball or another order on the felt",()=>{
  const {w,buying,t,add,step}=room();
  const other=add("bought.2",false), spare=add("bought.3"), held=add("bought.4"), stock=add("ball");
  sayTaken(w.things,other.id,25); // Not a grip: the delivery fell untouched.
  spare.where="table";
  held.where="hand"; held.heldBy="left"; w.hands.left.holds=held.id;
  const shop=structuredClone(w.shop);
  step(); step();
  expect([t,other,spare,held,stock].map(o=>o.where)).toEqual(["away","floor","table","hand","floor"]);
  expect(w.hands.left.holds).toBe(held.id);
  expect(w.shop).toEqual(shop);
  expect(w.things.happened).toEqual([]);
  readLooseFromWorld(buying,w.things.list,w.hands.head);
  const remaining=[other.id,spare.id,held.id];
  expect(buying.looseItems.map(o=>o.uid)).toEqual(remaining);
  expect(standingOrders(w.things.list,w.hands.head).map(o=>o.uid)).toEqual(remaining);
});

it("requires a real hand gap and two good views fully outside the ball plus margin",()=>{
  const {w,input,t,step}=room();
  for(const view of [{stage:"none",handNumber:0},{stage:"turn",handNumber:1},{stage:"none",handNumber:2,nightOver:true}]) {
    w.game.view=view as never; step(); expect(t.where).toBe("floor");
  }
  w.game.view={stage:"none",handNumber:1} as never;
  stepBroken(w,undefined,100,clockNumbers(),70,input.hands);
  expect(t.where).toBe("floor");
  const eyes:Pose[]=[visible,{p:away.p,q:[0,0,0,0]},{p:[0,NaN,0],q:away.q}];
  for(const eye of eyes) {
    input.head=eye; w.hands.head=away; step(); expect(t.where).toBe("floor");
    input.head=away; w.hands.head=eye; step(); expect(t.where).toBe("floor");
  }
  // Unknown width/height: a centre only 70 mm behind the plane is not enough.
  w.hands.head=input.head={p:[0,1.2,.25],q:away.q};
  stepBroken(w,input.head,100,clockNumbers(),undefined,input.hands);
  expect(t.where).toBe("floor");
  w.hands.head=input.head=away; step(); expect(t.where).toBe("away");
});

const claims:Record<string,(r:ReturnType<typeof room>,t:Thing)=>void>={
  waking:(_,t)=>{t.asleep=false;},
  rolling:(_,t)=>{t.v[0]=.01;},
  spinning:(_,t)=>{t.w[2]=.4;},
  path:(_,t)=>{t.data.path=true;},
  air:(_,t)=>{t.where="air";},
  actor:(_,t)=>{t.where="man";},
  grip:(_,t)=>{t.heldBy="left";},
  hand:({w},t)=>{w.hands.right.holds=t.id;},
  pickup:({input},t)=>{input.hands.left.pendingPickup=t.id;},
  command:({input},t)=>{input.hands.right.holds=t.id;},
  gift:(_,t)=>{t.owner="Donnie";},
  unowned:(_,t)=>{t.owner=null;},
  missing:({w})=>{w.shop.bought=[];},
  wrongOrder:(_,t)=>{t.data.bought="bought.9";},
  wrongItem:({w})=>{w.shop.bought[0].item="dart";},
  notDelivered:({w})=>{w.shop.bought[0].tick=40;},
  heldPrice:({w},t)=>{w.shop.held.push({uid:t.id,item:"ball",stacks:1});},
  serving:({w},t)=>{w.shop.serve={uid:t.id,item:"ball",phase:"sliding",since:90};},
  actorReach:(_,t)=>{t.data.takeSince=90;},
  takeOff:({w},t)=>{w.shop.takeOff={thing:t.id,since:90};},
  taken:({w},t)=>{w.shop.taken=[t.id];},
  gone:({w},t)=>{w.shop.gone.push(t.id);},
  catchRequest:({w},t)=>{w.shop.usedUp=[t.id];},
  caught:({w},t)=>{w.shop.ballHeld=[{man:"Donnie",id:t.id,hand:t.p,p:t.p,since:90}];},
  back:({w},t)=>{Object.assign(w.shop,{back:[{id:t.id,p:t.p,v:[0,0,1]}]});},
  kept:({w},t)=>{w.shop.kept=[{man:"Vince",id:t.id,since:90,away:false,source:t.p,p:t.p,slot:0}];},
  jolt:(_,t)=>{t.data.jolt=98;},
  script:(_,t)=>{t.data.scripted=true;},
  rocketReturn:({w},t)=>{w.things.mountedReturns=[{id:t.id,kind:t.kind,p:t.p,q:t.q,owner:t.owner,order:t.id,where:"table"}];},
};
it.each(Object.keys(claims))("does not sweep a competing role: %s",name=>{
  const r=room();
  claims[name](r,r.t);
  const before=structuredClone(r.t);
  r.step();
  expect(r.t).toEqual(before);
  expect(r.w.things.happened).toEqual([]);
});
