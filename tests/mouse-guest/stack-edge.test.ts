import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatEyes } from "../../src/core/headset";
import { add, dist, qConj, rot, sub } from "../../src/hands/math";
import { graspPose } from "../../src/hands/poses";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// The money test checks the ledger and the warning. Check the physical
// closing itself here, including the two ways not to get to that edge.
it.each(["seated", "sit back mid-reach", "leaned"])("near edge of a guest's stack: %s", mode => {
  const night = startNight({ preset: "night.later", seed: 2, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, v = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from),
  });
  night.setSource(mouse);
  while (w.tick < 1800 && w.game.pending?.actor !== "You") engine.step(1);
  engine.step(120);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const stack = tablePort.shape(w, "stack.Sal.13")!;
  const [width, depth] = stack.flatHalf!;
  const arm = SLEEVE.upperArmM + SLEEVE.forearmM, seat = seatEyes(config);
  const shoulder = shoulderOf("left", config);
  expect(dist(graspPose("left", config, stack).p, shoulder)).toBeGreaterThan(arm + MOUSE_LEAN.mostM);
  let x = 0, y = -0.2, maxArm = 0, maxLean = 0, maxPinch = 0;
  const touched: string[] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      engine.step(1);
      for (const src of [engine.lastInputs!, w.hands]) {
        const lean = sub(src.head.p, seat);
        const left = "hands" in src ? src.hands.left : src.left;
        maxLean = Math.max(maxLean, dist(src.head.p, seat));
        maxArm = Math.max(maxArm, dist(left.wrist.p, add(shoulder, lean)));
      }
      const h = w.hands.left;
      maxPinch = Math.max(maxPinch, h.pinch);
      expect(h.holds).toBeNull();
      for (const event of w.things.happened) if (event.what === "grabbed") {
        expect(h.pinch).toBeGreaterThan(0.7);
        const pad = handPoints("left", h.wrist, h.pinch, h.curl).tips[2];
        const [u, up, v] = rot(qConj(stack.q), sub(pad, stack.p));
        expect(Math.abs(u)).toBeLessThanOrEqual(width + 1e-6);
        expect(Math.abs(v)).toBeLessThanOrEqual(depth + 1e-6);
        expect(up).toBeCloseTo(stack.halfHeight + HAND.tipRadius, 6);
        touched.push(event.on + ":" + event.id);
      }
    }
  };
  const point = () => {
    const [u, v] = mouse.screenOf(stack.p)!, a = x, b = y;
    for (let j = 1; j <= 24; j++) {
      x = a + (u - a) * j / 24;
      y = b + (v - b) * j / 24;
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
    step(10);
  };
  const key = (code: string, down: boolean) => mouse.push(w.tick, { type: "key", code, down });
  if (mouse.active() !== "left") {
    key("Tab", true); step(1); key("Tab", false); step(20);
  }
  point();
  if (mode !== "seated") key("KeyE", true);
  step(60);
  point();
  mouse.push(w.tick, { type: "down" });
  step(5);
  if (mode === "sit back mid-reach") key("KeyE", false);
  step(85);
  mouse.push(w.tick, { type: "up" });
  if (mode === "leaned") key("KeyE", false);
  step(60);
  console.log({ mode, touched, maxPinch, maxArm, maxLean });
  expect(maxArm).toBeLessThanOrEqual(arm + 1e-6);
  expect(maxLean).toBeLessThanOrEqual(MOUSE_LEAN.mostM + 1e-6);
  expect(touched).toEqual(mode === "leaned" ? ["Sal:" + stack.id] : []);
  if (mode !== "leaned") expect(maxPinch).toBeLessThan(0.7);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
});
