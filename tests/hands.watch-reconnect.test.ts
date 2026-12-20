import { beforeAll, expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { stillInputs, type HandSide, type Pose } from "../src/core/world";
import { clearances } from "../src/hands/bench";
import { add, lerp3, qAxis, qMul, qSlerp, rot, scale, sub, toRoom } from "../src/hands/math";
import { watchPose } from "../src/hands/poses";
import { handPoints } from "../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { moreOf } from "../src/hands/system";
import { handsTuning as T } from "../src/hands/tuning";
import { watchSpots } from "../src/hands/watch";
import { watchButton } from "../src/hands/watch-seat";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => {
  await readTheList();
  expect([T.watchTouchM, config.clock.tickHz, T.watchHoldSeconds]).toEqual([0.022, 60, 1]);
});

// No button commands, hand-state edits or tape. Aim the real curled controller index at the dial or label.
function visit(before?: HandSide | "session") {
  const n = startNight({ preset: "night.first", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world, rest = stillInputs(0, config);
  const wrists = { left: rest.hands.left.wrist, right: rest.hands.right.wrist };
  const frame = ({ p, q }: Pose) => ({ grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze: 0, joints: null });
  let f: HeadsetFrame = { head: rest.head, left: frame(wrists.left), right: frame(wrists.right) };
  const live = sessionInputs(headsetSource(() => f, rest), () => f);
  n.setSource(live);
  const events: [number, string][] = [];
  let gap = Infinity;
  const step = (count = 1, lost?: HandSide) => {
    f = { head: rest.head, left: frame(wrists.left), right: frame(wrists.right) };
    if (lost) f[lost] = noHeadsetHand();
    for (let i = 0; i < count; i++) {
      n.engine.step(1);
      for (const event of w.hands.presses) events.push([w.tick, event]);
      if (w.tick >= 445 && w.hands.left.tracked && w.hands.right.tracked) {
        const g = clearances(w);
        gap = Math.min(gap, g.hands, g.head);
      }
    }
  };
  const go = (side: HandSide, to: Pose, count: number) => {
    const from = wrists[side];
    for (let i = 1; i <= count; i++) {
      wrists[side] = { p: lerp3(from.p, to.p, i/count), q: qSlerp(from.q, to.q, i/count) };
      step();
    }
  };
  const point = (item: "watch" | "leave" | "seat", height: number, count: number, l = w.hands.left.wrist) => {
    const dial = item === "watch", rad = Math.PI / 180;
    const q = qMul(qMul(qAxis([0, 1, 0], (dial ? -20 : -45)*rad), qAxis([1, 0, 0], (dial ? 40 : 55)*rad)), qAxis([0, 0, 1], (dial ? -120 : -30)*rad));
    const target = toRoom(l, add(watchSpots(config, l)[item].at, scale(dial ? watchButton(l, config).out : [0, 1, 0], height)));
    const origin: Pose = { q, p: [0, 0, 0] };
    const c = controllerHand("right", frame(origin), rest.hands.right);
    go("right", { q, p: sub(target, handPoints("right", origin, c.pinch, c.curl).tips[1]) }, count);
  };
  step(445);
  go("left", watchPose(config, rest.head.p), 36);
  if (before === "session") live.endSession(n.engine.lastInputs);
  step(1, before === "session" ? undefined : before);
  if (before) {
    expect(moreOf(w).watch.touching).toBeNull();
    expect(events).toEqual([]);
  }
  point("watch", 0.080, 18);
  point("watch", 0.018, 4);
  expect(events).toEqual([[504, "watch.help"]]);
  expect(w.ui.helpOpen).toBe(true);
  const leave = () => {
    point("watch", 0.080, 4);
    step(634 - w.tick);
    point("leave", 0.068, 26);
    point("leave", 0.018, 16);
    step(58);
    expect(w.tick).toBe(734);
    expect(moreOf(w).watch.touching).toBe("leave");
    expect(events).toEqual([[504, "watch.help"]]);
  };
  const interrupt = (loss: HandSide | "session") => {
    if (loss === "session") {
      live.endSession(n.engine.lastInputs);
      step();
    } else step(loss === "left" ? 5 : 1, loss);
    expect(moreOf(w).watch.touching).toBeNull();
    step(85);
    expect(events).toEqual([[504, "watch.help"]]);
    expect(moreOf(w).watch.touching).toBeNull();
    expect(w.ui.helpOpen).toBe(true);
  };
  const face = (from: number, to: number, height: number) => {
    const raised = watchPose(config, rest.head.p);
    for (let i = 1; i <= 20; i++) {
      const angle = (from + (to - from) * i / 20) * Math.PI / 180;
      wrists.left = { p: raised.p, q: qMul(raised.q, qAxis([0, 0, 1], angle)) };
      point("watch", height, 1, wrists.left);
    }
  };
  return { w, step, point, events, leave, interrupt, face, check: () => expect(gap).toBeGreaterThan(0) };
}

it.each([0, 60])("dial dwell +%i ticks gives one Help and uninterrupted Leave at 735", (extra) => {
  const v = visit();
  v.step(extra);
  v.leave();
  v.step();
  expect(v.events).toEqual([[504, "watch.help"], [735, "watch.leave"]]);
  v.check();
});

for (const loss of ["left", "right", "session"] as const) {
  it(loss + " loss off all controls does not swallow the first dial tap", () => {
    const v = visit(loss);
    v.check();
  });
  it(loss + " loss at 59 ticks: Set my seat again needs withdrawal and one full fresh hold", () => {
    const v = visit();
    v.point("watch", 0.080, 4);
    // Travel above both labels before descending; a direct diagonal clips the left hand.
    v.point("leave", 0.068, 16);
    v.point("seat", 0.068, 10);
    v.point("seat", 0.018, 16);
    v.step(58);
    expect(moreOf(v.w).watch.touching).toBe("seat");
    expect(v.events).toEqual([[504, "watch.help"]]);
    v.interrupt(loss);
    v.point("seat", 0.068, 16);
    v.point("seat", 0.018, 16);
    v.step(58);
    expect(v.events).toEqual([[504, "watch.help"]]);
    v.step();
    const fired = v.w.tick;
    v.step(70);
    expect(v.events).toEqual([[504, "watch.help"], [fired, "watch.seat"]]);
    v.check();
  });
  it(loss + " loss: a held dial needs a real withdrawal and fresh tap", () => {
    const v = visit();
    v.step(36);
    v.interrupt(loss);
    v.point("watch", 0.080, 4);
    v.point("watch", 0.018, 4);
    expect(v.events).toEqual([[504, "watch.help"], [v.w.tick, "watch.help"]]);
    expect(v.w.ui.helpOpen).toBe(false);
    v.check();
  });
  it(loss + " loss at 59 ticks: Leave needs withdrawal and a whole new hold", () => {
    const v = visit();
    v.leave();
    v.interrupt(loss);
    v.point("leave", 0.068, 16);
    v.point("leave", 0.018, 16);
    v.step(58);
    expect(v.events).toEqual([[504, "watch.help"]]);
    v.step();
    expect(v.events).toEqual([[504, "watch.help"], [v.w.tick, "watch.leave"]]);
    v.check();
  });
}

it("turning the dial away and back while inside is not withdrawal; withdrawing while turned away re-arms", () => {
  const v = visit();
  v.step(36);
  v.interrupt("right");
  v.face(0, 26, 0.018);
  expect(moreOf(v.w).watch.up).toBe(false);
  v.face(26, 0, 0.018);
  expect(moreOf(v.w).watch.up).toBe(true);
  expect(v.events).toEqual([[504, "watch.help"]]);
  v.face(0, 26, 0.018);
  v.point("watch", 0.080, 4);
  expect(moreOf(v.w).watch.up).toBe(false);
  v.face(26, 0, 0.080);
  v.point("watch", 0.018, 4);
  expect(v.events).toEqual([[504, "watch.help"], [v.w.tick, "watch.help"]]);
  v.check();
});
