// Continuous valid controller input, neither a reconnect nor viewer loss.
// Only the head moves across the raised-wrist threshold during the hold.
import { beforeAll, expect, it } from "vitest";
import { sessionInputs } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, type HeadsetFrame } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose } from "../../src/core/world";
import { clearances } from "../../src/hands/bench";
import { add, dist, dot, lerp3, norm, qAxis, qMul, qSlerp, rot, scale, sub, toRoom } from "../../src/hands/math";
import { watchPose } from "../../src/hands/poses";
import { handPoints } from "../../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { moreOf } from "../../src/hands/system";
import { handsTuning as T } from "../../src/hands/tuning";
import { watchButton, watchWrist } from "../../src/hands/watch-seat";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => {
  await readTheList();
  expect([T.watchFacing, T.watchTouchM, config.clock.tickHz]).toEqual([.85, .022, 60]);
});

it.each([false, true])("a lean is not another dial press; physical withdrawal while away: %s", withdraw => {
  const night = startNight({ preset: "night.first", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, rest = stillInputs(0, config);
  const grip = ({ p, q }: Pose) => ({ grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze: 0, joints: null });
  const wrists = { left: rest.hands.left.wrist, right: rest.hands.right.wrist };
  const frame: HeadsetFrame = { head: rest.head, left: grip(wrists.left), right: grip(wrists.right) };
  night.setSource(sessionInputs(headsetSource(() => frame, rest), () => frame));
  const presses: [number, string][] = [];
  const watch = () => moreOf(w).watch;
  const actions = () => presses.map(([, p]) => p);
  let gap = Infinity, min = Infinity, max = 0, samples = 0;
  const step = (n = 1, measure = false) => {
    for (let i = 0; i < n; i++) {
      const before = watch().up;
      night.engine.step();
      for (const p of w.hands.presses) presses.push([w.tick, p]);
      if (w.tick < 445) continue;
      const g = clearances(w);
      gap = Math.min(gap, g.hands, g.head);
      if (!measure) continue;
      const { left, right, head } = w.hands;
      const l = watchWrist(w), r = moreOf(w).right.shown ?? right.wrist;
      const tip = handPoints("right", r, right.pinch, right.curl).tips[1];
      const distance = dist(tip, toRoom(l, watchButton(l).at));
      const toEyes = sub(head.p, left.wrist.p);
      const facing = dot(norm(toEyes), rot(left.wrist.q, [0, 1, 0]));
      expect(left.tracked && right.tracked).toBe(true);
      expect(night.engine.lastInputs!.xrViewerGap).toBeUndefined();
      expect(night.engine.lastInputs!.presses).toEqual([]);
      expect(watch().up).toBe(facing >= T.watchFacing);
      min = Math.min(min, distance);
      max = Math.max(max, distance);
      samples++;
      if (before !== watch().up) console.log(JSON.stringify({ tick: w.tick, facing,
        angleDeg: Math.acos(facing) * 180 / Math.PI, mm: 1000 * distance, up: watch().up,
        touching: watch().touching, helpOpen: w.ui.helpOpen, presses }));
    }
  };
  const go = (side: HandSide, to: Pose, count: number) => {
    const from = wrists[side];
    for (let i = 1; i <= count; i++) {
      wrists[side] = { p: lerp3(from.p, to.p, i / count), q: qSlerp(from.q, to.q, i / count) };
      frame[side] = grip(wrists[side]);
      step();
    }
  };
  const point = (height: number, count: number) => {
    const l = watchWrist(w), button = watchButton(l);
    const target = toRoom(l, add(button.at, scale(button.out, height)));
    const a = Math.PI / 180;
    const q = qMul(qMul(qAxis([0, 1, 0], -20*a), qAxis([1, 0, 0], 40*a)), qAxis([0, 0, 1], -120*a));
    const origin: Pose = { p: [0, 0, 0], q };
    const r = controllerHand("right", grip(origin), rest.hands.right);
    go("right", { q, p: sub(target, handPoints("right", origin, r.pinch, r.curl).tips[1]) }, count);
  };
  const lean = (x: number) => {
    const from = frame.head!.p;
    for (let i = 1; i <= 30; i++) {
      frame.head = { ...rest.head, p: lerp3(from, add(rest.head.p, [x, 0, 0]), i / 30) };
      step(1, true);
    }
  };
  step(445);
  go("left", watchPose(config, rest.head.p), 36);
  step();
  point(.080, 18);
  point(.015, 6);
  step(30);
  expect(actions()).toEqual(["watch.help"]);
  expect(w.ui.helpOpen).toBe(true);
  lean(.18);
  expect(watch().up).toBe(false);
  if (withdraw) point(.08, 12);
  step(12, true);
  lean(0);
  step(18, true);
  console.log(JSON.stringify({ withdraw, samples, min, max, gap, presses, open: w.ui.helpOpen }));
  expect(samples).toBe(90);
  expect(watch().up).toBe(true);
  expect(gap).toBeGreaterThan(0);
  if (withdraw) expect(max).toBeGreaterThan(.06);
  else expect(max).toBeLessThan(T.watchTouchM);
  expect.soft(actions()).toEqual(["watch.help"]);
  expect.soft(w.ui.helpOpen).toBe(true);
  if (!withdraw) point(.08, 12);
  point(.015, 12);
  step(30);
  expect(actions()).toEqual(["watch.help", "watch.help"]);
  expect(w.ui.helpOpen).toBe(false);
  expect(gap).toBeGreaterThan(0);
}, 30000);
