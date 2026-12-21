import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Thing } from "../../src/core/world";
import { HAND, system } from "../../src/scenes/table";
import { serveOrder } from "../../src/scenes/table/bought";
import { pathEnd, stepPaths } from "../../src/scenes/table/cards";
import { stepDice } from "../../src/scenes/table/dice";

// Table fixtures only. Stage the provisional result of hands at the last
// sample on two real delivery paths. The live regression supplies no holds.
const cases = ["reverse", "other hand", "pending", "named", "different uid", "different pair",
  "take-off", "delayed", "far", "unbooked", "old receipt", "floor still hidden"] as const;
it.each(cases)("receipt guard: %s", variant => {
  const w = emptyWorld(config,1987), clock = clockNumbers();
  const ctx = { config, clock, random:createRandom(w.seed) };
  system.init(w,ctx);
  const uid = "bought.1", order = serveOrder(w.things,uid,"dice",1,1,clock);
  const [a,b] = variant === "reverse" ? [order[1],order[0]] : order;
  const B = pathEnd(a);
  w.tick = B;
  stepPaths(w.things,B-1);
  stepDice(w.things,B-1);
  const inputs = stillInputs(B,config);
  const claim = (side: HandSide, t: Thing) => {
    const hand = w.hands[side];
    hand.tracked = true;
    hand.holds = t.id;
    w.hands.more[side].grabbedAt = B;
    hand.wrist.p = [t.p[0]-HAND.gripOffset[0], t.p[1]-HAND.gripOffset[1], t.p[2]-HAND.gripOffset[2]];
    hand.wrist.q = [0,0,0,1];
  };
  expect(order.map(t=>[t.where,t.data.path,t.data.pair,pathEnd(t)])).toEqual([
    ["air",true,uid,B],["air",true,uid,B]]);
  if (variant !== "unbooked") w.shop.bought.push({uid,item:"dice",tick:variant === "old receipt" ? B-1 : B});
  claim("left",a);
  switch (variant) {
    case "other hand": claim("right",b); break;
    case "pending": inputs.hands.right.pendingPickup = b.id; break;
    case "named": inputs.hands.right.holds = b.id; break;
    case "different uid": b.data.bought = "bought.2"; break;
    case "different pair": b.data.pair = "dice"; break;
    case "take-off": b.data.takeSince = B-1; break;
    case "delayed": b.data.pathSlide = Number(b.data.pathSlide)+1; break;
    case "far": b.p[0] += .12; break;
    case "floor still hidden": b.where = "away"; break;
  }
  system.step(w,inputs,B,ctx);
  expect(a.heldBy).toBe("left");
  if (variant === "reverse") expect([b.heldBy,b.data.with]).toEqual(["left",a.id]);
  else expect([b.heldBy,b.data.with]).toEqual([variant === "other hand" ? "right" : null,undefined]);
});
