// A placed, supported bridge. No throw, payment, game or render.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { kindOf, qAxis, qLying } from "../../src/scenes/table/kinds";
import { footprintOf, gapBetween, shapeAt } from "../../src/scenes/table/landing";
import { placeOf, REST_CLEAR_M, TABLE } from "../../src/scenes/table/layout";
import { bringBackStrays } from "../../src/scenes/table/queries";
import { halfOf, layAt, makeThing } from "../../src/scenes/table/things";

function bridge() {
  const world = emptyWorld(config,1987,"live"), {things} = world;
  const inputs = stillInputs(world.tick,config);
  inputs.head.q = qAxis([1,0,0],1.32);
  world.hands.head = structuredClone(inputs.head);
  inputs.desktopFovXDegrees = 90;
  inputs.desktopFovYDegrees = 70;
  inputs.desktopView = {tick:world.tick,previous:{head:structuredClone(inputs.head),fovXDegrees:90,fovYDegrees:70}};
  const part = placeOf("ranking_card").parts[0];
  expect(part.at).toEqual([0,.161]);
  const card = makeThing(things,"ranking_card",[.22,.0004,1.8714555],{
    id:"ranking_card",where:"floor",owner:"You",
    data:{homeX:part.at[0],homeZ:part.at[1],homeYaw:part.yaw,leftTable:true,floorFromX0:.22},
  });
  const stack = (i: number, z: number, yaw: number) => {
    const t = makeThing(things,"stack",[0,0,z],{
      id:"stack.You."+i,owner:"You",data:{spot:"pile",pile:0},
    });
    layAt(things,t,0,z,qLying(yaw));
    return t;
  };
  const low = stack(0,.071,0), high = stack(1,.101,Math.PI/2);
  expect(low.p[1]).toBeCloseTo(.743,12);
  expect(high.p[1]).toBeCloseTo(.749,12);
  const home = shapeAt(kindOf(card.kind),...part.at,part.yaw);
  const gap = gapBetween(home,footprintOf(low));
  expect(gap).toBeCloseTo(.006,12);
  expect(gap).toBeGreaterThan(REST_CLEAR_M);
  expect(high.p[1]-halfOf(high)).toBeGreaterThan(TABLE.feltY+2*halfOf(card));
  expect(gapBetween(home,footprintOf(high))).toBeLessThanOrEqual(0);
  const sweep = () => bringBackStrays(things,world.tick,clockNumbers(),"floor",undefined,{world,inputs});
  return {things,card,low,high,sweep};
}

it("waits without touching any item if the overhang would lift the unseen guide",()=>{
  const {things,card,low,high,sweep} = bridge();
  const before = structuredClone(things);
  const back = sweep();
  console.log("bridge",JSON.stringify({back,where:card.where,p:card.p,low:low.p,high:high.p}));
  expect(back).toEqual([]);
  expect(things).toStrictEqual(before);
  expect(things.list[0]).toBe(card);
});

it("clearing just the overhang permits one exact felt landing beside the same support",()=>{
  const {things,card,low,high,sweep} = bridge();
  layAt(things,high,.3,.14,qLying(Math.PI/2));
  const cash = structuredClone([low,high]);
  const back = sweep();
  console.log("clear",JSON.stringify({back,where:card.where,p:card.p,low:low.p,high:high.p}));
  expect(back).toEqual(["ranking_card"]);
  expect(card.p).toEqual([0,.74+.0004,.161]);
  expect([card.where,card.owner,card.asleep,card.heldBy]).toEqual(["table","You",true,null]);
  expect(things.list).toHaveLength(3);
  expect(things.list[0]).toBe(card);
  expect(things.list.slice(1)).toStrictEqual(cash);
  expect(things.happened).toEqual([]);
});
