import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetHand } from "../src/core/headset";
import { stillInputs, type Pose } from "../src/core/world";
import { add, rot, sub } from "../src/hands/math";
import { CURLS, graspPose, restPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";

const grip = (h: Pose, trigger: number, squeeze = 0): HeadsetHand =>
  ({ joints: null, grip: { p: sub(h.p, rot(h.q, GRIP_TO_WRIST)), q: h.q }, trigger, squeeze });
const lift = (h: Pose, y: number): Pose => ({ ...h, p: add(h.p, [0, y, 0]) });

for (const side of ["left", "right"] as const) for (const route of ["trigger", "squeeze", "pinch", "pinch-trigger", "pinch-squeeze", "trigger-pinch", "squeeze-pinch"]) {
  it(`${side} ${route}: the dead band after tracking loss is not an open hand`, () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const { engine } = night, w = engine.world, first = stillInputs(0, config);
    const other = side === "left" ? "right" : "left";
    const head = { ...first.head, p: add(first.head.p, [-0.14, 0, -0.17]) };
    const hands = { left: grip(restPose("left", config), 0), right: grip(restPose("right", config), 0) };
    night.setSource(headsetSource(() => ({ head, ...hands }), first));
    engine.step(20);
    const card = () => graspPose(side, config, tablePort.shape(w, "house_card")!);
    const cash = graspPose(other, config, tablePort.shape(w, "stack.You.14")!);
    hands[other] = grip(cash, 0);
    engine.step(15);
    hands[other] = grip(cash, 1);
    engine.step(10);
    const [before, after = before] = route.split("-");
    let source = before;
    const step = (h: Pose | null, value: number, count = 1) => {
      // jointsOf(0.4, open) reads back as 0.544 pinch; neither open nor closed.
      hands[side] = !h ? noHeadsetHand() : source === "pinch"
        ? { ...noHeadsetHand(), joints: jointsOf(side, h, value === 0.55 ? 0.4 : value, CURLS.open) }
        : source === "squeeze" ? grip(h, 0, value) : grip(h, value);
      for (let i = 0; i < count; i++) {
        hands[other] = grip(lift(cash, 0.06 + 0.008 * Math.sin(w.tick / 4)), 1);
        engine.step(1);
        expect(w.hands[other].holds).toBe("stack.You.14");
      }
      return w.hands[side].holds;
    };
    const g = card();
    step(g, 0, 15);
    expect(step(g, 1, 10)).toBe("house_card");
    for (let i = 1; i <= 12; i++) expect(step(lift(g, i * 0.01), 1)).toBe("house_card");
    expect(step(null, 1)).toBeNull();
    expect(moreOf(w)[side].v).toEqual([0, 0, 0]);
    step(null, 1, 80);
    const h = card();
    for (let i = 0; i < 12; i++) expect(step(h, 1)).toBeNull();
    source = after;
    expect(step(h, 0.55)).toBeNull();
    expect(step(h, 1)).toBeNull();
    expect(moreOf(w)[side].closedAt).toBe(-1);
    expect(step(h, 0)).toBeNull();
    expect(step(h, 1)).toBe("house_card");
    expect(step(h, 0)).toBeNull();
  });
}
