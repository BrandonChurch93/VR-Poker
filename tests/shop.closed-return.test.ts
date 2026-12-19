import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { headsetSource, noHeadsetHand, type HeadsetHand } from "../src/core/headset";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type HandSide, type Vec3 } from "../src/core/world";
import { add, lerp3, sub } from "../src/hands/math";
import { shoulderOf } from "../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { ownPlacesOf } from "../src/shop/hears";

for (const [side, thing, event] of [
  ["right", "chain", "hands.grab.chain.donnie"],
  ["left", "toothpick", "hands.grab.toothpick.vince"],
  ["left", "jacket", "hands.jacket.vince"],
] as const) {
  it(`${thing}: no grab on tracking return until open and a fresh squeeze`, () => {
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 2, mode: "live", systems: set.systems });
    const first = stillInputs(0, config);
    const rest = (s: HandSide) => add(first.hands[s].wrist.p, [0, .16, 0]);
    let head = first.head, p = rest(side), active = true, squeeze = 0;
    const hand = (s: HandSide): HeadsetHand => s === side && !active ? noHeadsetHand() : {
      ...noHeadsetHand(), grip: { p: sub(s === side ? p : rest(s), GRIP_TO_WRIST), q: [0, 0, 0, 1] },
      squeeze: s === side ? squeeze : 0,
    };
    engine.setSource(headsetSource(() => ({ head, left: hand("left"), right: hand("right") }), first));
    const w = engine.step(35);
    const target = ownPlacesOf(w).find(o => o.thing === thing)!.p;
    const path = sub(target, shoulderOf(side, config)), d = Math.hypot(...path);
    const lean = path.map(x => x * Math.min(.365, Math.max(0, d - .71)) / d) as Vec3;
    const near = lerp3(target, shoulderOf(side, config), .155 / d);
    for (let i = 1; i <= 42; i++) {
      head = { ...head, p: lerp3(first.head.p, add(first.head.p, lean), i / 42) };
      p = lerp3(rest(side), near, i / 42);
      engine.step();
    }
    active = false;
    engine.step(25);
    const count = () => set.shop.dispatchedEvents().filter(e => e.event === event).length;
    expect(count()).toBe(0);
    active = true;
    squeeze = 1;
    engine.step(26);
    expect(w.hands.more[side].awaitingOpen).toBe(true);
    expect(w.hands.more[side].closedAt).toBe(-1);
    expect(count()).toBe(0);
    squeeze = 0;
    engine.step(12);
    expect(w.hands.more[side].awaitingOpen).toBeUndefined();
    expect(count()).toBe(0);
    squeeze = 1;
    engine.step(8);
    expect(count()).toBe(1);
  });
}
