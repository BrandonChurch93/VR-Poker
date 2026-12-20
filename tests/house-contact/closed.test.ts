// B14184: a relaxed controller has no independent index extension. Let the felt,
// not a written press or a hand-state injection, stop the B14177 stroke.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type World } from "../../src/core/world";
import { add, rot, sub } from "../../src/hands/math";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tapPose } from "../../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, createCardTouchReader, TOUCH } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

function stroke(side: HandSide, gradual: boolean) {
  const night = startNight({ mode: "live", preset: "night.first", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const face = cardPoseOfWorld(w)!;
  const point = cardPointOfUv(face, 0.5, 0.5);
  const { q } = tapPose(side, point, [0, 1, 0], 0);
  const tip = handPoints(side, { p: [0, 0, 0], q }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]).tips[1];
  const at = (height: number): Pose => ({ p: sub(add(point, [0, HAND.tipRadius + height, 0]), tip), q });
  let wrist = at(0.065);
  const controller = (s: HandSide) => s !== side ? noHeadsetHand() : {
    joints: null, grip: { p: sub(wrist.p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze: 0,
  };
  night.setSource(headsetSource(() => ({
    head: { p: [0, 1.13, 0.73], q: [-Math.sin(0.4), 0, 0, Math.cos(0.4)] },
    left: controller("left"), right: controller("right"),
  }), stillInputs(0, config)));
  const presses: string[] = [];
  const tick = () => {
    engine.step(1);
    presses.push(...night.set.shop.cardTouch().presses);
  };
  for (let i = 0; i < 25; i++) tick();
  const before = structuredClone(w);
  const n = gradual ? 12 : 1;
  for (let i = 1; i <= n; i++) {
    wrist = at(0.065 - 0.068 * i / n);
    tick();
  }
  const contact = structuredClone(w);
  const h = w.hands[side], pads = handPoints(side, h.wrist, h.pinch, h.curl).tips;
  const gaps = pads.map(p => p[1] - HAND.tipRadius - point[1]);
  for (let i = 0; i < 20; i++) tick();
  return { before, contact, gaps, presses, w };
}

for (const side of ["right", "left"] as const) it("opens once on the relaxed " + side + " controller stroke, without ordering", () => {
  const { gaps, presses, w } = stroke(side, side === "left");
  console.log("B14184", side, "index/middle mm", gaps.slice(1, 3).map(x => x * 1000), presses);
  expect(gaps[1]).toBeGreaterThan(TOUCH.touchM);
  expect(gaps[2]).toBeCloseTo(-0.0022, 6);
  expect(presses.filter(p => !p.startsWith("shop.hover"))).toEqual(["shop.card.pick"]);
  expect(w.shop.cardOpen).toBe(true);
  expect(w.shop.orders).toEqual([]);
  expect(w.shop.card.view).toBe("grid");
});

// Isolate the reader with two consecutive samples from the actual right controller.
// Change one condition at a time; no modified sample is ever fed to the engine.
it("requires a fresh, free downward middle contact on the closed felt card only", () => {
  const { before, contact } = stroke("right", false);
  contact.shop.cardOpen = false;
  const read = (first: World, last: World) => {
    const reader = createCardTouchReader();
    reader.read(first, 0, cardStateOfWorld(first));
    return reader.read(last, 1, cardStateOfWorld(last)).filter(p => !p.startsWith("shop.hover"));
  };
  const cases: Record<string, (a: World, b: World) => void> = {
    hover: (_, b) => { b.hands.right.wrist.p[1] += 0.003; },
    still: (a, b) => { a.hands = structuredClone(b.hands); },
    sweep: (a, b) => { a.hands = structuredClone(b.hands); a.hands.right.wrist.p[0] -= 0.04; },
    diagonal: (a, b) => { a.hands.right.wrist.p[0] -= 0.075; },
    loss: (_, b) => { b.hands.right.tracked = false; },
    reacquired: a => { a.hands.right.tracked = false; },
    recovery: (_, b) => { b.hands.more.right.recoveryStep = true; },
    awaiting: (_, b) => { b.hands.more.right.awaitingOpen = true; },
    holding: (_, b) => { b.hands.right.holds = "lighter"; },
    fist: (_, b) => { b.hands.right.curl = [0.6, 0.75, 0.95, 0.95, 0.95]; },
    pinch: (_, b) => { b.hands.right.pinch = 0.05; },
    offMiddle: (_, b) => { b.hands.right.wrist.p[2] -= 0.05; },
    offIndex: (_, b) => { b.hands.right.wrist.p[2] += 0.07; },
    moving: (_, b) => { b.things.list.find(t => t.kind === "house_card")!.asleep = false; },
    open: (a, b) => { a.shop.cardOpen = b.shop.cardOpen = true; },
  };
  for (const [name, change] of Object.entries(cases)) {
    const a = structuredClone(before), b = structuredClone(contact);
    change(a, b);
    expect(read(a, b), name).toEqual([]);
  }
  expect(read(before, contact)).toEqual(["shop.card.pick"]);
});
