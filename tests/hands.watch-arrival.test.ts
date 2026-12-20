// B13961. New contact ON RETURN, not a hold interrupted on Leave.
// Same controller approach to Help and the labels as hands.watch-reconnect.
import { beforeAll, it } from "vitest";
import assert from "node:assert/strict";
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

beforeAll(async () => { await readTheList(); });

function visit(lost: HandSide, closed: boolean) {
  const n = startNight({ preset: "night.first", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, rest = stillInputs(0, config);
  const wrists = { left: rest.hands.left.wrist, right: rest.hands.right.wrist };
  const frame = ({ p, q }: Pose) => ({ grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze: 0, joints: null });
  let f: HeadsetFrame = { head: rest.head, left: frame(wrists.left), right: frame(wrists.right) };

  n.setSource(sessionInputs(headsetSource(() => f, rest), () => f));
  const events: [number, string][] = [], moves: [number, string][] = [];
  let trigger = 0, missing = false, returning = false;
  let gap = Infinity, latched = 0, recovered = 0, inhibited = 0;
  function step(count = 1) {
    f = { head: rest.head, left: frame(wrists.left), right: frame(wrists.right) };
    f[lost] = missing ? noHeadsetHand() : { ...frame(wrists[lost]), trigger };
    for (let i = 0; i < count; i++) {
      n.engine.step(1);
      assert(!n.engine.lastInputs!.presses.length && !w.hands.autoplay);
      const { watch } = moreOf(w), hand = moreOf(w)[lost];
      if (w.tick >= 445 && w.hands[lost].tracked) {
        const g = clearances(w);
        gap = Math.min(gap, g.head, g.hands);
      }
      if (missing) assert(!w.hands[lost].tracked && !watch.touching);
      if (returning) {
        assert(w.hands[lost].tracked && w.hands[lost].holds === null);
        if (hand.awaitingOpen) latched++;
        if (hand.recoveryStep) recovered++;
        if (watch.waitForClear) inhibited++;
        assert.equal(watch.touching, null);
      }
      for (const press of w.hands.presses) events.push([w.tick, press]);
      for (const move of w.hands.moves) if (move.do !== "thing") moves.push([w.tick, move.do]);
    }
  }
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
    const c = controllerHand("right", { ...frame(origin), trigger: lost === "right" ? trigger : 0 }, rest.hands.right);
    go("right", { q, p: sub(target, handPoints("right", origin, c.pinch, c.curl).tips[1]) }, count);
  };
  step(445);

  go("left", watchPose(config, rest.head.p), 36);
  step();
  point("watch", 0.080, 18);
  point("watch", 0.018, 4);
  assert.deepEqual(events, [[504, "watch.help"]]);
  assert(w.ui.helpOpen);
  point("watch", 0.080, 4);
  step(634 - w.tick);
  point("leave", 0.068, 26);
  // Lose tracking OFF the card. No previously interrupted contact can set
  // waitForClear. Travel the last 50 mm while one wrist is missing.
  trigger = closed ? 0.75 : 0;
  point("leave", 0.068, 12);
  if (closed) assert(w.hands[lost].pinch >= T.grabPinch);
  assert.equal(moreOf(w).watch.touching, null);
  missing = true;
  point("leave", 0.018, 16);
  missing = false;
  returning = true;
  step(90);
  assert(recovered > 0 && inhibited > 0);
  assert.equal(latched, closed ? 90 : 0);
  assert.deepEqual(events, [[504, "watch.help"]]);
  assert.deepEqual(moves, []);
  // No magic timeout. Withdraw, open, and make a full, fresh hold.
  returning = false;
  point("leave", 0.068, 16);
  trigger = 0;
  point("leave", 0.068, 16);
  assert(!moreOf(w).watch.waitForClear);
  point("leave", 0.018, 16);
  step(58);
  assert.equal(moreOf(w).watch.touching, "leave");
  assert.deepEqual(events, [[504, "watch.help"]]);
  step();
  const fired = w.tick;
  step(20);
  console.log({ lost, closed, latched, recovered, inhibited, gap, events, moves });
  assert(gap > 0);
  assert.deepEqual(events, [[504, "watch.help"], [fired, "watch.leave"]]);
  assert.deepEqual(moves, [[fired, "leave"]]);
}

it("a closed controller returning over Leave needs withdrawal and a fresh hold", () => visit("right", true));
it("an open controller landing on Leave during recovery is not a new press", () => visit("right", false));
it("the watch wrist returning closed under the other index also needs withdrawal", () => visit("left", true));
