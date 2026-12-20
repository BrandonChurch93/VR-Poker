import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand } from "../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot } from "../src/hands/math";
import { graspPose, restPose } from "../src/hands/poses";
import { shoulderOf } from "../src/hands/sleeve";
import { jointsOf } from "../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { tablePort } from "../src/hands/table-port";

// A real grip in a synthetic session. Never name a hold or send a use command.
for (const takeover of ["controller", "tracked"] as const) it(`${takeover} taking over closed keeps the lighter without flicking it`, () => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, first = stillInputs(0, config);
  let wrist: Pose = restPose("right", config), lean: Vec3 = [0, 0, 0];
  let tracked = false, pinch = 0, trigger = 0, squeeze = 0, other = 0;
  const source = headsetSource(() => ({
    head: { ...first.head, p: add(first.head.p, lean) },
    left: { ...noHeadsetHand(), grip: first.hands.left.wrist, trigger: other },
    right: {
      joints: tracked ? jointsOf("right", wrist, pinch, [0.3, 0.25, 0.95, 0.95, 0.95]) : null,
      grip: { p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q }, trigger, squeeze,
    },
  }), first);
  night.setSource(source);
  const move = (to: Pose, count: number, body = lean) => {
    const from = wrist, start = lean;
    for (let i = 1; i <= count; i++) {
      lean = lerp3(start, body, i / count);
      wrist = { p: lerp3(from.p, to.p, i / count), q: qSlerp(from.q, to.q, i / count) };
      engine.step(1);
    }
  };
  engine.step(60);
  const g = graspPose("right", config, tablePort.shape(w, "lighter")!), shoulder = shoulderOf("right", config);
  move({ ...g, p: add(g.p, [0, 0.1, 0]) }, 45, scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.5)));
  move(g, 12);
  engine.step(5);
  squeeze = 1;
  engine.step(24);
  move({ ...g, p: add(g.p, [0, 0.12, 0]) }, 18);
  if (takeover === "controller") {
    tracked = true;
    trigger = 1; // already down while the joints win
    squeeze = 0; // only the trigger will support the hold after takeover
  }
  engine.step(10);
  expect(w.hands.right.holds).toBe("lighter");
  expect(w.shop.lighterLit).not.toBe(true);
  tracked = !tracked;
  pinch = other = 1;
  for (let i = 0; i < 12; i++) {
    engine.step(1);
    expect(source.kinds().right).toBe(takeover);
    expect(engine.lastInputs!.hands.left.pinch).toBe(1);
    expect(w.hands.right.holds).toBe("lighter");
    expect(w.shop.lighterLit).not.toBe(true);
  }
  // An open trigger with squeeze down transfers immediately. Only a fresh close fires.
  tracked = false;
  squeeze = 1;
  trigger = 0;
  engine.step(1);
  expect(engine.lastInputs!.hands.right.pinch).toBe(0);
  expect(w.hands.right.holds).toBe("lighter");
  trigger = 1;
  engine.step(1);
  expect(w.shop.lighterLit).toBe(true);
  tracked = true;
  engine.step(1);
  expect(engine.lastInputs!.hands.right.pinch).toBeCloseTo(1);
});
