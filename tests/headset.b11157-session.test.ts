// The production session adapter, not a sequence with a convenient empty XR
// frame. In the browser a session can end between any two ticks.
import { describe, expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame, type HeadsetHand } from "../src/core/headset";
import { stillInputs } from "../src/core/world";
import { carryPose, graspPose, restPose, type HandPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { mouseHands } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { emulatedController } from "../tools/emulator/controllers-map";

describe("B11157: Sit down after session.end, with no missing device sample", () => {
  for (const mode of ["tracked", "controller"] as const) it(mode + ": a closed return cannot take a stack, a real pinch can", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 2, mode: "live", byHands: true, autoplay: false });
    const w = engine.world, first = stillInputs(0, config);
    let kind = mode;
    const given = (pose: HandPose): HeadsetHand => kind === "tracked"
      ? { ...noHeadsetHand(), joints: jointsOf("left", pose, pose.pinch, pose.curl) }
      : { ...emulatedController({ wrist: pose, pinch: pose.pinch, curl: pose.curl }), joints: null };
    const rest = restPose("left", config);
    const frame: HeadsetFrame = { head: first.head, left: given(rest), right: noHeadsetHand() };
    let src = headsetSource(() => frame, first);
    const input = sessionInputs({ get name() { return src.name; }, at: (t, world) => src.at(t, world) }, () => frame);
    setSource(input);
    const step = (pose: HandPose, count: number, empty = false) => {
      frame.left = given(pose);
      for (let i = 0; i < count; i++) {
        engine.step();
        if (empty && w.hands.left.holds) throw Error("unasked pickup " + w.hands.left.holds + " at " + w.tick);
        if (w.hands.moves.some(m => m.do !== "thing") || w.hands.presses.length) throw Error("unexpected play at " + w.tick);
        if (w.game.view && w.game.view.totalDollars !== 800) throw Error("cash at " + w.tick);
      }
    };
    step(rest, 1);
    expect(w.hands.left.tracked).toBe(true); // No initial break on first entry.
    for (let i = 0; i < 600 && w.game.pending?.actor !== "You"; i++) step(rest, 1);
    expect(w.game.pending?.what).toBe("ante");
    const stack = tablePort.playerMoney(w).filter(m => m.units === 1).sort((a, b) => b.p[1] - a.p[1])[0];
    const shape = tablePort.shape(w, stack.id)!;
    const open = graspPose("left", config, shape);
    const grip = carryPose("left", config, shape, shape.p);
    const closed = { ...open, pinch: grip.pinch, curl: grip.curl };
    step(open, 16, true);
    const resume = () => {
      const t = w.tick, last = engine.lastInputs!;
      input.endSession(last);
      src = headsetSource(() => frame, last);
      expect(w.tick).toBe(t);
      frame.head = { ...first.head, p: [0.05, 1.2, 0.62] };
      step(closed, 1, true);
      expect(w.tick).toBe(t + 1);
      expect(engine.lastInputs!.head).toEqual(frame.head);
      for (const side of ["left", "right"] as const) {
        const m = moreOf(w)[side];
        expect([w.hands[side].tracked, w.hands[side].holds, m.v, m.w]).toEqual([false, null, [0, 0, 0], [0, 0, 0]]);
      }
      step(closed, 16, true);
      expect(src.kinds().left).toBe(kind);
      expect(w.hands.left.tracked).toBe(true);
    };
    resume();
    step(open, 16, true);
    step(closed, 16);
    expect(w.hands.left.holds).toBe(stack.id);
    kind = mode === "tracked" ? "controller" : "tracked";
    resume();
    step(rest, 200, true);
    expect([w.game.pending?.what, w.game.view!.seats.You.dollars]).toEqual(["ante", config.game.startMoney]);
    expect(w.things.list.find(t => t.id === stack.id)).toMatchObject({ where: "table", asleep: true, heldBy: null });
  });

  it("breaks once before mouse fallback, never replays a press and forgets a break on a fresh night", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 2, mode: "live", byHands: true, autoplay: false });
    const mouse = mouseHands(config, tablePort);
    const input = sessionInputs(mouse, () => null);
    setSource(input);
    const last = stillInputs(0, config);
    last.presses.push("watch.seat");
    last.hands.left.holds = "keys";
    input.endSession(last);
    input.endSession(last);
    engine.step();
    const first = engine.lastInputs!;
    expect(first.head).toEqual(last.head);
    expect(first.presses).toEqual([]);
    expect(first.hands.left.holds).toBeUndefined();
    expect([first.hands.left.tracked, first.hands.right.tracked]).toEqual([false, false]);
    engine.step();
    expect(engine.lastInputs!.hands.left.tracked).toBe(true);
    input.endSession(engine.lastInputs);
    input.endSession(null);
    engine.step();
    expect(engine.lastInputs!.hands.right.tracked).toBe(true);
  });
});
