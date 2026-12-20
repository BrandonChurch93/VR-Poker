import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { stepLiquids } from "../../src/scenes/table/glass";
import { lostByLean, mouthPointOf, stepPours } from "../../src/scenes/table/pour";
import { deliver } from "../../src/scenes/table/delivery";

const setup = () => {
  const w = emptyWorld(config,1987);
  const t = makeThing(w.things,"glass",[-.8,1.64,.03],{id:"bought.1",where:"hand",data:{fill:.5}});
  w.hands.left.holds = t.id;
  t.heldBy = "left";
  w.men.Vince.headDrawn = {p:[-.8,1.31,.03],q:[0,0,0,1],halfM:[.14,.19,.15],radiusM:.14};
  const step = () => {
    stepLiquids(w.things,lostByLean);
    stepPours(w.things,7035,60,w);
  };
  return {w,t,step};
};
it("an inverted glass over the crown delivers down, with or without a horizontal bearing", () => {
  for (const turn of [0,1e-9]) {
    const {t,step}=setup();
    t.q=[1,0,0,turn];
    step();
    expect(t.data).toMatchObject({deliveryTick:7035,deliveryMan:"Vince",deliveryL:.005});
    expect(t.data.deliveryY).toBeCloseTo(1.5,3);
    expect(t.data.wetTick).toBeUndefined();
  }
});
it("nearby upright pickup and invalid quantities produce no delivery", () => {
  const {w,t,step}=setup();
  t.p=[-.61,1.31,.03];
  step();
  expect(t.data.deliveryTick).toBeUndefined();
  t.q=[0,0,Math.SQRT1_2,Math.SQRT1_2];
  for (const amount of [0,-.01,Infinity,NaN]) expect(deliver(w,t,mouthPointOf(t),amount)).toBe(false);
  expect(t.data.deliveryMan).toBeUndefined();
});
it("B14886 t7035 rim misses even the enclosing sphere; actual destination rail, not old support felt", () => {
  const {w,t,step}=setup();
  t.p=[-.5309666,1.2059244,.0670117];
  t.q=[-.41144237056724475,.38801587224307216,-.02447669824904599,.8243541410293752];
  t.data.on="felt";
  // The visitor recorded the head center, not the turn. A conservative outer
  // sphere with Vince's longest half-axis encloses the head at any turn.
  w.men.Vince.headDrawn={p:[-.800556615340769,1.3164469511019723,.03158859610300607],
    q:[0,0,0,1],halfM:[.19032,.19032,.19032],radiusM:.19032};
  step();
  expect(w.things.happened).toContainEqual(expect.objectContaining({what:"spill",id:t.id,on:"felt"}));
  expect(t.data).toMatchObject({deliveryTick:7035,deliveryMan:"",deliveryL:0,wetOn:"rail",wetL:.005});
  expect(t.data.wetX).toBeCloseTo(-.5509131774,7);
  expect(t.data.wetZ).toBeCloseTo(.0171452833,7);
});
