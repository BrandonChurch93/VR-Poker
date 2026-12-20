import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { stepBroken } from "../../src/scenes/table/acts";
import { dieLetGo, dieMateNear, mateToLetGo, stepDice, takeMateAlong } from "../../src/scenes/table/dice";
import { hold, release } from "../../src/scenes/table/queries";
import { layAt, makeThing, stepFreeThings } from "../../src/scenes/table/things";

// TABLE subsystem: real grips, releases, landings and rests. The purchase
// and post-impact drop positions are staged, not a visit or a Sal collision.
function journey(route:"primary"|"companion"|"split") {
  const w=emptyWorld(config,1987), things=w.things, clock=clockNumbers();
  const uid="bought.1", data={bought:uid,item:"dice",pair:uid,orderOf:2};
  w.shop.bought.push({uid,item:"dice",tick:5});
  const a=makeThing(things,"die",[0,.748,0],{id:uid,owner:"You",data:{...data,orderN:0}});
  const b=makeThing(things,"die",[route==="split" ? .2 : .03,.748,0],
    {id:uid+".2",owner:"You",data:{...data,orderN:1}});
  const grip=(d:Thing,side:HandSide)=>{
    const mate=dieMateNear(things,d.id);
    w.hands[side].tracked=true;
    w.hands[side].holds=d.id;
    expect(hold(things,d.id,side,{p:[...d.p],q:[0,0,0,1]})).toBe(true);
    takeMateAlong(things,d.id,mate,side);
    return mate;
  };
  let tick=20;
  const open=(d:Thing,side:HandSide,speed:number)=>{
    const mate=mateToLetGo(things,d.id,side), v:Vec3=[speed,0,0];
    release(things,d.id,v,[0,0,0],[],tick);
    dieLetGo(things,d.id,mate,null,v,[0,0,0],tick);
    w.hands[side].holds=null;
  };
  const lead=route==="companion"?b:a;
  expect(grip(lead,"left")).toBe(route==="split"?null:lead===a?b:a);
  if(route==="split") expect(grip(b,"right")).toBeNull();
  open(lead,"left",2);
  if(route==="split") open(b,"right",2);
  for(const d of [a,b]) {
    expect([d.where,d.data.throwTick,d.data.thrown]).toEqual(["air",20,true]);
    d.p=d===a?[0,.79,0]:[-1.2,.05,-.84];
    d.v=[0,-1,0]; d.w=[0,0,0];
  }
  const run=()=>{
    for(let n=0;n<120;n++){
      tick++;
      stepFreeThings(things,clock,tick);
      stepDice(things,tick);
      if(a.asleep && b.asleep) return;
    }
    throw Error("still moving "+JSON.stringify([a,b]));
  };
  run();
  expect([a.data.on,b.data.on,b.data.lastLandOn]).toEqual(["felt","floor","floor"]);
  for(const d of [a,b]) expect(d.data.restTick).toBeGreaterThan(20);
  const i=stillInputs(tick,config);
  i.head=w.hands.head={p:[0,1.2,.9],q:[0,1,0,0]};
  w.game.view={stage:"none",handNumber:1} as never;
  const gap=()=>{
    stepBroken(w,i.head,++tick,clock,70,i.hands);
    console.log("gap",JSON.stringify({route,tick,dice:[a,b].map(d=>[d.id,d.where,d.heldBy,d.data])}));
  };
  return {a,b,w,i,grip,open,gap,run};
}

it.each(["primary","companion"] as const)("after a real pair launch led by %s the primary may be put back alone",route=>{
  const {a,b,i,w,grip,open,gap}=journey(route);
  expect(grip(a,"right")).toBeNull();
  gap(); expect(b.where).toBe("floor");
  open(a,"right",0);
  layAt(w.things,a,.1,0,[0,0,0,1]);
  expect(a.data.throwTick).toBeUndefined();
  i.hands.left.pendingPickup=a.id;
  gap(); expect(b.where).toBe("floor");
  delete i.hands.left.pendingPickup;
  gap();
  expect([a.where,b.where]).toEqual(["table","away"]);
});

it("does not mistake two simultaneous individual releases for one paired launch",()=>{
  const {a,b,gap}=journey("split");
  gap();
  expect([a.where,b.where]).toEqual(["table","floor"]);
});

it("a separate new throw of the primary must finish before the companion can go",()=>{
  const {a,b,grip,open,gap,run}=journey("primary");
  expect(grip(a,"right")).toBeNull();
  open(a,"right",.35);
  gap(); expect(b.where).toBe("floor");
  run(); expect(a.data.restTick).toBeGreaterThan(20);
  gap();
  expect([a.where,b.where]).toEqual(["table","away"]);
});

it.each(["direct","beside"])("the fallen piece's own %s regrip cancels the witness",mode=>{
  const {a,b,w,grip,open,gap}=journey("primary");
  if(mode==="beside") layAt(w.things,a,b.p[0]+.04,b.p[2],[0,0,0,1]);
  const lead=mode==="direct"?b:a;
  expect(grip(lead,"right")).toBe(mode==="direct"?null:b);
  expect(b.data.throwTick).toBeUndefined();
  expect(b.data.pairLaunchTick).not.toBe(20);
  open(lead,"right",0);
  layAt(w.things,a,0,0,[0,0,0,1]);
  layAt(w.things,b,-1.2,-.84,[0,0,0,1]);
  gap();
  expect([a.where,b.where]).toEqual(["table","floor"]);
});

it.each(["primary","companion","split"] as const)("serializes the actual %s launch, not an inferred pairing",route=>{
  const {a,b,gap}=journey(route);
  const data=JSON.parse(JSON.stringify(b.data));
  expect(data.pairLaunchTick).toBe(route==="split"?false:20);
  expect(a.data.pairLaunchTick).toBeUndefined();
  b.data=data;
  gap();
  expect(b.where).toBe(route==="split"?"floor":"away");
});

it("a stale witness cannot use the unmarked-flight compatibility rule",()=>{
  const {b,gap}=journey("primary");
  b.data.pairLaunchTick=19;
  gap();
  expect(b.where).toBe("floor");
});
