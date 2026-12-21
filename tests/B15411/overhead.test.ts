// An open hand crossing the old push disc. Drive the real table by headset
// frames only, never by editing a thing, a hand state, or a grip request.
import { expect, it } from "vitest";
import { sessionInputs } from "../../src/capture/headset";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { headsetSource, type HeadsetFrame, type HeadsetHand } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, qAxis, rot, sub } from "../../src/hands/math";
import { CURLS } from "../../src/hands/poses";
import { jointPlace, jointsOf } from "../../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { gripPointOf, halfOf, radiusOf, tableSystem } from "../../src/scenes/table";

const paths = ["clear", "body", "neck", "finger", "wrist", "raw pad", "controller", "fast"] as const;
for (const side of ["left", "right"] as const) it.each(paths)(side + " %s", path => {
  const engine = createEngine({ seed: config.seed, mode: "live", preset: "night.first",
    systems: [handsSystem(tablePort), tableSystem()] });
  const w = engine.world, rest = stillInputs(0, config);
  const bottle = w.things.list.find(t => t.kind === "whiskey_bottle")!;
  const home: Vec3 = [...bottle.p];
  const lip = home[1] + halfOf(bottle);
  const sign = side === "left" ? -1 : 1, q = qAxis([0, 0, 1], -sign * Math.PI / 2);
  const idle = (wrist: Pose): HeadsetHand =>
    ({ joints: jointsOf(side, wrist, 0, CURLS.open), trigger: 0, squeeze: 0, grip: null });
  const frame: HeadsetFrame = { head: { ...rest.head, p: add(rest.head.p, [.12, -.035, -.22]) },
    left: { ...idle(rest.hands.left.wrist), joints: null }, right: { ...idle(rest.hands.right.wrist), joints: null } };
  engine.setSource(sessionInputs(headsetSource(() => frame, rest), () => frame));
  // Palm vertical, thumb up. Approach laterally, or fingers/wrist first along Z.
  const step = (offset: number, height: number) => {
    const x = path === "finger" || path === "wrist" ? 0 : sign * (offset + .02);
    const z = path === "finger" ? .08 + offset : path === "wrist" ? .08 - offset : .08;
    const wrist: Pose = { p: add(home, [x, height, z]), q };
    const sample = idle(wrist);
    if (path === "controller") {
      sample.joints = null;
      sample.grip = { p: sub(wrist.p, rot(q, GRIP_TO_WRIST)), q };
    } else if (path === "raw pad") {
      // Adversarial sensor disagreement, NOT a player pose. Keep the wrist
      // and four digits clear, but put the reported little tip in the neck.
      const j = [...sample.joints!];
      j.splice(24 * 7, 3, home[0], lip - .018, home[2]);
      sample.joints = j;
    }
    frame[side] = sample;
    engine.step();
  };
  const y = path === "body" ? .01 : path === "neck" ? .115 : .152;
  for (let i = 0; i < 18; i++) step(.112, .23);
  for (let i = 1; i <= 36; i++) step(.112, .23 + (y - .23) * i / 36);
  expect(dist(home, bottle.p)).toBeLessThan(1e-6);
  const steps = path === "fast" ? 1 : path === "body" || path === "neck" || path === "finger" ? 23 : 10;
  let gates = 0, peak = 0, minPadGap = Infinity, minWristGap = Infinity;
  const gap = ([x, h, z]: Vec3) => Math.hypot(Math.max(0, Math.hypot(x - home[0], z - home[2]) - radiusOf(bottle)), Math.max(0, h - lip));
  for (let i = 1; i <= steps; i++) {
    const before = gripPointOf(w.hands[side].wrist);
    step(.112 - i * (path === "fast" ? .04 : .004), y);
    const h = w.hands[side], input = engine.lastInputs!.hands[side], now = gripPointOf(h.wrist);
    expect([input.tracked, input.holds, h.holds]).toEqual([true, undefined, null]);
    const r = (p: Vec3) => Math.hypot(p[0] - home[0], p[2] - home[2]);
    if (r(now) <= .091 && r(now) < r(before) && now[1] <= lip + .025) {
      gates++;
      if (y > .14) expect(now[1]).toBeGreaterThan(lip);
      const clay = jointsOf(side, h.wrist, h.pinch, h.curl, w.hands.more?.[side].around);
      for (const joints of [input.joints, clay]) if (joints) {
        minWristGap = Math.min(minWristGap, gap(jointPlace(joints, 0)) - .026);
        for (let k = 1; k < 25; k++) minPadGap = Math.min(minPadGap, gap(jointPlace(joints, k)) - .012);
      }
    }
    peak = Math.max(peak, dist(home, bottle.p));
  }
  console.log(JSON.stringify({ side, path, gates, peak, minPadGap, minWristGap }));
  expect(gates).toBeGreaterThan(0);
  if (path === "clear") {
    expect(Math.min(minPadGap, minWristGap)).toBeGreaterThan(.005);
    expect(peak).toBeLessThan(1e-6);
  } else {
    if (path === "finger" || path === "raw pad") expect(minPadGap).toBeLessThan(0);
    if (path === "wrist") expect(minWristGap).toBeLessThan(0);
    expect(peak).toBeGreaterThan(.001);
  }
}, 15000);
