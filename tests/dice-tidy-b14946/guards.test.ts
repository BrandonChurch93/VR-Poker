import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Pose } from "../../src/core/world";
import { stepBroken } from "../../src/scenes/table/acts";
import { takeMateAlong } from "../../src/scenes/table/dice";
import { makeThing } from "../../src/scenes/table/things";
import { createBuyingState, enforceMaxLooseOfAKind, readLooseFromWorld } from "../../src/shop/buying";
import { standingOrders } from "../../src/shop/cap";

// Role fixtures only. The mouse test supplies the independent real journey.
const away: Pose = { p:[0,1.2,.9], q:[0,1,0,0] };
const visible: Pose = { p:away.p, q:[-.32,0,0,Math.sqrt(1-.32*.32)] };
function room() {
  const w=emptyWorld(config,1987), i=stillInputs(100,config), buying=createBuyingState();
  w.game.view={stage:"none",handNumber:1} as never;
  w.hands.head=i.head=away;
  function pair(uid:string) {
    w.shop.bought.push({uid,item:"dice",tick:5});
    buying.looseItems.push({uid,itemId:"dice",spawnedAtTick:5,inView:false,onTable:true,
      confiscatedByVince:false,broken:false,flags:{}});
    const data={bought:uid,item:"dice",orderOf:2,pair:uid,throwTick:30};
    const a=makeThing(w.things,"die",[0,.748,0],{id:uid,owner:"You",
      data:{...data,orderN:0,on:"felt",face:3,restTick:57}});
    const b=makeThing(w.things,"die",[-1.2,.008,-.84],{id:uid+".2",owner:"You",where:"floor",
      data:{...data,orderN:1,on:"floor",lastLandOn:"floor",lastLandTick:58,face:4,restTick:70}});
    return {a,b};
  }
  const {a,b}=pair("bought.1");
  const step=()=>stepBroken(w,i.head,100,clockNumbers(),70,i.hands);
  return {w,i,a,b,buying,pair,step};
}

it("one less physical piece, same loose order, concurrent purchase untouched",()=>{
  const {w,a,b,buying,pair,step}=room();
  const other=pair("bought.2");
  for(const d of [other.a,other.b]) {
    delete d.data.throwTick; delete d.data.restTick;
  }
  w.shop.bought[1].tick=100;
  w.shop.serve={uid:other.a.id,item:"dice",phase:"sliding",since:99};
  const before=structuredClone([a,other,w.shop]);
  step(); step();
  expect(b.where).toBe("away");
  expect([a,other,w.shop]).toEqual(before);
  expect(w.things.happened).toEqual([]);
  readLooseFromWorld(buying,w.things.list,w.hands.head);
  expect(buying.looseItems.map(x=>x.uid)).toEqual([a.id,other.a.id]);
  expect(standingOrders(w.things.list,w.hands.head).map(x=>[x.uid,x.things,x.byFloor]))
    .toEqual([[a.id,1,false],[other.a.id,2,true]]);
  expect(enforceMaxLooseOfAKind(buying.looseItems,"dice")).toEqual([]);
  // Exercise overflow independently of the room's lower physical cap.
  for(let j=3;j<=config.shop.maxLooseOfAKind+1;j++)
    buying.looseItems.push({...buying.looseItems[0],uid:"bought."+j,spawnedAtTick:j+100,inView:true});
  expect(enforceMaxLooseOfAKind(buying.looseItems,"dice")).toEqual([a.id]);
  expect(buying.looseItems).toHaveLength(config.shop.maxLooseOfAKind);
});

it("neither an occluder nor one good reading permits a visible or uncertain sweep",()=>{
  const {w,i,b,step}=room();
  makeThing(w.things,"die",[-.6,.604,.03]); // aligned between head and floor die
  for(const eye of [visible,{p:away.p,q:[0,0,0,0] as Pose["q"]},{p:[0,NaN,0] as Pose["p"],q:away.q}]){
    w.hands.head=away; i.head=eye; step(); expect(b.where).toBe("floor");
    i.head=away; w.hands.head=eye; step(); expect(b.where).toBe("floor");
  }
  w.hands.head=away;
  stepBroken(w,undefined,100,clockNumbers(),70,i.hands);
  expect(b.where).toBe("floor");
  // Centre is 65 mm behind, but not the full cube plus the stereo allowance.
  w.hands.head=i.head={p:[0,1.2,b.p[2]+.065],q:away.q};
  stepBroken(w,i.head,100,clockNumbers(),undefined,i.hands);
  expect(b.where).toBe("floor");
  w.hands.head=i.head=away; step(); expect(b.where).toBe("away");
});

it("a regrip followed by a quiet drop cannot reuse the old launch",()=>{
  const {w,b,step}=room();
  b.where="hand"; b.heldBy="left";
  takeMateAlong(w.things,b.id,null,"left");
  b.where="floor"; b.heldBy=null;
  step();
  expect([b.where,b.data.throwTick,b.data.restTick]).toEqual(["floor",undefined,undefined]);
});

const guards:Record<string,(r:ReturnType<typeof room>)=>void>={
  opening:({w})=>{w.game.view={stage:"none",handNumber:0} as never;},
  playing:({w})=>{w.game.view={stage:"before_draw",handNumber:1} as never;},
  finished:({w})=>{w.game.view={stage:"none",handNumber:1,nightOver:true} as never;},
  stock:({b})=>{delete b.data.bought;},
  missedGrip:({b})=>{delete b.data.throwTick;delete b.data.restTick;},
  missing:({w})=>{w.shop.bought=[];},
  unserved:({w})=>{w.shop.held.push({uid:"bought.1",item:"dice",stacks:1});},
  serving:({w})=>{w.shop.serve={uid:"bought.1",item:"dice",phase:"sliding",since:30};},
  justServed:({w})=>{w.shop.bought[0].tick=100;},
  actor:({b})=>{b.data.takeSince=88;},
  pending:({i,b})=>{i.hands.right.pendingPickup=b.id;},
  matePending:({i,a})=>{i.hands.left.pendingPickup=a.id;},
  newGrip:({i,b})=>{i.hands.left.holds=b.id;},
  held:({b})=>{b.heldBy="left";},
  otherHand:({w,b})=>{w.hands.right.holds=b.id;},
  kept:({w,b})=>{w.shop.kept=[{man:"Vince",id:b.id,since:88,away:false,source:b.p,p:b.p,slot:0}];},
  eviction:({w,a})=>{w.shop.gone.push(a.id);},
  takeOff:({w,a})=>{w.shop.takeOff={thing:a.id,since:90};},
  jolt:({b})=>{b.data.jolt=91;},
  return:({w,b})=>{w.things.mountedReturns=[{id:b.id,kind:b.kind,p:b.p,q:b.q,owner:b.owner,order:b.data.bought as string,where:"table"}];},
  otherPair:({b})=>{b.data.pair="bought.3";},
  otherLaunch:({a})=>{a.data.throwTick=27;},
  missingPrimary:({w,b})=>{w.things.list=[b];},
  bothFallen:({a})=>{a.where="floor";a.data.on="floor";},
  reversed:({a,b})=>{a.where="floor";a.data.on="floor";b.where="table";b.data.on="felt";},
  sawRestNow:({b})=>{b.data.restTick=100;},
  fellLater:({b})=>{b.data.lastLandTick=82;},
  stillRolling:({b})=>{b.asleep=false;},
  spinning:({b})=>{b.w[0]=.1;},
  path:({b})=>{b.data.path=true;},
  unsettledMate:({a})=>{a.v[1]=.5;},
  oldLanding:({b})=>{b.data.lastLandTick=20;},
};
it.each(Object.keys(guards))("preserves both dice: %s",name=>{
  const r=room();
  guards[name](r);
  const before=structuredClone([r.a,r.b,r.w.shop]);
  r.step();
  expect([r.a,r.b,r.w.shop]).toEqual(before);
  expect(r.w.things.happened).toEqual([]);
});
