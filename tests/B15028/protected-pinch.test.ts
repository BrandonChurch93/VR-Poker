import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, toRoom } from "../../src/hands/math";
import { JOINT, jointPlace, jointsOf, palmPointLocal } from "../../src/hands/skeleton";
import { trackedHand } from "../../src/hands/sources/tracked";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { stepPeanuts } from "../../src/scenes/table/peanut";
import { grabbable, gripPointOf, pushWith, reachOf } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";

// A static pinch and two free objects. No night, route, named pickup or poker action.
const tick = 18;
function pair(side: HandSide, mode: "pinch" | "fist" | "open" = "pinch") {
  const w = emptyWorld(config, 33), inputs = stillInputs(tick, config);
  const wrist: Pose = { p: [0, .86, .3], q: [0, 0, 0, 1] };
  const joints = mode === "fist" ? jointsOf(side, wrist, 0, [.6,.9,.9,.9,.9])
    : mode === "open" ? jointsOf(side, wrist, 0, [0,0,0,0,0])
    : jointsOf(side, wrist, .5, [.175,.19,.5,.5,.5]);
  const input = inputs.hands[side] = trackedHand(side, joints, inputs.hands[side]);
  const h = w.hands[side], more = w.hands.more[side];
  Object.assign(h, { wrist, tracked: true, pinch: input.pinch, curl: input.curl });
  Object.assign(more, { real: wrist, closedAt: mode === "open" ? -1 : tick });
  const index = jointPlace(joints, JOINT["index-finger-tip"]), at = gripPointOf(wrist);
  const sign = side === "right" ? 1 : -1;
  const cash = makeThing(w.things, "stack", [at[0],at[1]-.025,at[2]], { owner: "Vince", data: { spot: "pile" } });
  // 14 mm from the proxy, on the little-finger side. The foot sits on the stack.
  const bottle = makeThing(w.things, "whiskey_bottle", add(at,[sign*.060,.118,0]), { owner: "You" });
  const read = () => {
    stepPeanuts(w,tick,config.shop.peanutsPerBowl,inputs.hands);
    return w.things.happened.filter(e=>e.what==="grabbed").map(e=>[e.id,e.on]);
  };
  return { w, inputs, input, h, more, cash, bottle, index, at, wrist, read };
}

for (const side of ["left","right"] as const) {
  it(side + ": the active index is on money; a nearer side brush cannot take the close", () => {
    const {w, cash, bottle, index, at, read, h, input} = pair(side);
    expect(input.pinch).toBeGreaterThan(.7);
    expect(reachOf(cash,index)).toBe(0);
    expect(reachOf(bottle,jointPlace(input.joints!, JOINT["pinky-finger-tip"]))).toBe(0);
    expect(grabbable(w.things,at).map(x=>x.id)).toEqual([bottle.id,cash.id]);
    const before = JSON.stringify([w.things.list,w.game]);
    expect(read()).toEqual([[cash.id,"Vince"]]);
    expect(JSON.stringify([w.things.list,w.game])).toBe(before);
    expect(h.holds).toBeNull();
  });
}

function closeThroughHands({w, inputs, wrist}: ReturnType<typeof pair>) {
  const ctx = { config, random: createRandom(33), clock: clockNumbers() };
  const hands = handsSystem(tablePort);
  hands.init(w,ctx);
  const open = stillInputs(tick-1,config);
  open.hands.right = trackedHand("right",jointsOf("right",wrist,0,[0,0,0,0,0]),open.hands.right);
  for(let i=0;i<tick;i++) hands.step(w,open,i,ctx);
  hands.step(w,inputs,tick,ctx);
}

it("the hands system supplies one fresh close without a hold or another accusation", () => {
  const p = pair("right");
  closeThroughHands(p);
  expect(p.w.hands.more.right.closedAt).toBe(tick);
  expect(p.w.hands.right.holds).toBeNull();
  expect(p.read()).toEqual([[p.cash.id,"Vince"]]);
  stepPeanuts(p.w,tick+1,config.shop.peanutsPerBowl,p.inputs.hands);
  expect(p.w.things.happened.filter(e=>e.what==="grabbed")).toHaveLength(1);
});

it("an eligible whole grip really takes the bottle, never accuses the cash", () => {
  const p = pair("right"), {w, bottle, wrist, read} = p;
  bottle.p = add(toRoom(wrist,palmPointLocal("right")),[0,.126,0]);
  closeThroughHands(p);
  expect(w.hands.right.holds).toBe(bottle.id);
  expect(read()).toEqual([]);
});

it("an intervening bottle keeps the veto even with no hold yet", () => {
  const {bottle,index,read} = pair("right");
  bottle.p = add(index,[0,.143,0]);
  expect(read()).toEqual([]);
});

it("a second closer free candidate still has a veto", () => {
  const {w,at,read} = pair("right");
  makeThing(w.things,"die",add(at,[0,0,-.025]));
  expect(read()).toEqual([]);
});

it("no active contact: the same gesture above the stack", () => {
  const {cash,read} = pair("right");
  cash.p[1] -= .018;
  expect(read()).toEqual([]);
});

it("no reply to a moving sweep", () => {
  const {more,read} = pair("right");
  more.v = [.8,0,0];
  expect(read()).toEqual([]);
});

it("an open brush can shove the bottle but is not a grab", () => {
  const {w,at,bottle,read} = pair("right","open");
  expect(pushWith(w.things,add(at,[-.003,0,0]),at,null,60)).toContain(bottle.id);
  expect(bottle.v[0]).toBeGreaterThan(0);
  expect(read()).toEqual([]);
});

it("a closed fist, not an active pinch, keeps the veto", () => {
  const {cash,index,read} = pair("right","fist");
  cash.p[1] = index[1];
  expect(read()).toEqual([]);
});

it("missing joint evidence, named inputs, recovery and stale closes never bypass", () => {
  for(const change of ["missing","named","recovery","stale"]){
    const {input,more,read}=pair("right");
    if(change==="missing") input.joints=null;
    if(change==="named") input.holds=null;
    if(change==="recovery") more.recoveryStep=true;
    if(change==="stale") more.closedAt=tick-1;
    expect(read(),change).toEqual([]);
  }
});
