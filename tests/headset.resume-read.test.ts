// The tick after a session ended, when the next session already has an XR frame. Two separate things:
// what the headset's own source read on that tick (its kinds), and what the game was given (both hands missing,
// no press). The game side is asserted as tests/headset.b11157-session.test.ts and
// tests/headset.session-split.test.ts assert it; the source side is the frame's own, read once, and the page's
// queued presses are left where they are. Proven on made frames only; a real headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame, type HeadsetHand } from "../src/core/headset";
import { stillInputs, type HandSide, type Inputs, type World } from "../src/core/world";
import { carryPose, graspPose, restPose, type HandPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { emulatedController } from "../tools/emulator/controllers-map";

type Kind = "tracked" | "controller" | "lost";
const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const len = (a: readonly number[]) => Math.hypot(a[0], a[1], a[2]);
// [name, kind of session 1, the first frame of session 2 (left, right), kind of session 2 after its first frame]
const CASES: [string, Kind, [Kind, Kind], Kind, [Kind, Kind]?][] = [
  ["tracked first frame", "tracked", ["tracked", "tracked"], "tracked"],
  ["controller first frame", "controller", ["controller", "controller"], "controller"],
  ["controller session, then joints on both hands at once", "controller", ["tracked", "tracked"], "tracked"],
  ["joints session, then controllers on both hands at once", "tracked", ["controller", "controller"], "controller"],
  ["left missing on the first frame", "tracked", ["lost", "tracked"], "tracked"],
  ["right missing on the first frame", "tracked", ["tracked", "lost"], "tracked"],
  ["both missing on the first frame", "tracked", ["lost", "lost"], "tracked"],
  // The source's own memory: a hand seen on the first frame and missing on the second keeps which wrist?
  ["seen on the first frame, both missing on the second, back shut on the third", "tracked", ["tracked", "tracked"], "tracked", ["lost", "lost"]],
  ["controllers seen on the first frame, left missing on the second, back shut on the third", "controller", ["controller", "controller"], "controller", ["lost", "controller"]],
];

describe("B12591: the first tick of the next session reads the resumed frame and gives the game no hand", () => {
  for (const [name, kind1, firstKinds, kind2, secondKinds] of CASES) it(name, () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 2, mode: "live", byHands: true, autoplay: false });
    const w = engine.world, first = stillInputs(0, config);
    const given = (side: HandSide, pose: HandPose, kind: Kind): HeadsetHand => kind === "lost" ? noHeadsetHand() : kind === "tracked"
      ? { ...noHeadsetHand(), joints: jointsOf(side, pose, pose.pinch, pose.curl) }
      : { ...emulatedController({ wrist: pose, pinch: pose.pinch, curl: pose.curl }), joints: null };
    const restL = restPose("left", config), restR = restPose("right", config);
    const frame: HeadsetFrame = { head: first.head, left: given("left", restL, kind1), right: given("right", restR, kind1) };
    let src = headsetSource(() => frame, first);
    let reads = 0;
    // The page's own queue of presses (src/capture/api.ts, `pressed`): live.at hands it over, observe does not.
    const queue: string[] = [];
    const taken: string[] = [];
    const live = {
      get name() { return src.name; },
      at: (t: number, world: Readonly<World>): Inputs => { reads++; taken.push(...queue.splice(0)); return src.at(t, world); },
      observe: (t: number, world: Readonly<World>) => { reads++; src.at(t, world); },
    };
    const input = sessionInputs(live, () => frame);
    setSource(input);
    let old: Record<HandSide, readonly number[]> | null = null;
    const step = (left: HandPose, right: HandPose, kinds: [Kind, Kind], count: number, empty = true) => {
      frame.left = given("left", left, kinds[0]);
      frame.right = given("right", right, kinds[1]);
      for (let i = 0; i < count; i++) {
        engine.step();
        if (empty && (w.hands.left.holds || w.hands.right.holds)) throw Error("unasked pickup " + w.hands.left.holds + " " + w.hands.right.holds + " at " + w.tick);
        if (w.hands.moves.some(m => m.do !== "thing") || w.hands.presses.length || engine.lastInputs!.presses.length) throw Error("unexpected play at " + w.tick);
        if (w.game.view && w.game.view.totalDollars !== 800) throw Error("cash at " + w.tick);
      }
    };
    const k1: [Kind, Kind] = [kind1, kind1], k2: [Kind, Kind] = [kind2, kind2];
    step(restL, restR, k1, 1);
    expect([w.hands.left.tracked, w.hands.right.tracked]).toEqual([true, true]); // No break on the first entry.
    for (let i = 0; i < 600 && w.game.pending?.actor !== "You"; i++) step(restL, restR, k1, 1);
    expect(w.game.pending?.what).toBe("ante");
    const stack = tablePort.playerMoney(w).filter(m => m.units === 1).sort((a, b) => b.p[1] - a.p[1])[0];
    const shape = tablePort.shape(w, stack.id)!;
    const open = graspPose("left", config, shape);
    const grip = carryPose("left", config, shape, shape.p);
    // The hands of session 2 are shut and 53.9 mm from where session 1 left them.
    const MOVED = [0.03, 0.02, -0.04] as const;
    const moved = (pose: HandPose): HandPose => ({ ...pose, p: [pose.p[0] + MOVED[0], pose.p[1] + MOVED[1], pose.p[2] + MOVED[2]] });
    const closed = moved({ ...open, pinch: grip.pinch, curl: grip.curl });
    const fist = moved({ ...restR, pinch: grip.pinch, curl: grip.curl });
    step(open, restR, k1, 16);
    // ---- the session ends; the next one already has a frame, both hands shut, the head elsewhere ----
    const t = w.tick, last = engine.lastInputs!;
    input.endSession(last);
    old = { left: [...w.hands.left.wrist.p], right: [...w.hands.right.wrist.p] };
    src = headsetSource(() => frame, last);
    expect(w.tick).toBe(t);
    frame.head = { ...first.head, p: [0.05, 1.2, 0.62] };
    queue.push("zz.probe");
    const before = reads;
    step(closed, fist, firstKinds, 1);
    // The game side, exactly as now: the head of the new frame, both hands missing, no press, no motion, nothing held.
    expect(w.tick).toBe(t + 1);
    expect(engine.lastInputs!.head).toEqual(frame.head);
    expect(engine.lastInputs!.presses).toEqual([]);
    for (const side of ["left", "right"] as const) {
      const m = moreOf(w)[side];
      expect([w.hands[side].tracked, w.hands[side].holds, m.v, m.w]).toEqual([false, null, [0, 0, 0], [0, 0, 0]]);
    }
    // The page's queued press is neither played nor taken on this tick.
    expect([queue.length, taken.length]).toEqual([1, 0]);
    queue.length = 0; // (never handed to the game by this file)
    // The source side: what the headset gave on that frame, read once, and no more than once.
    expect(src.kinds()).toEqual({ left: firstKinds[0], right: firstKinds[1] });
    expect(reads - before).toBe(1);
    // The game's hands stand where session 1 left them (not tracked, not moved).
    for (const side of ["left", "right"] as const) expect(dist(w.hands[side].wrist.p, old![side])).toBe(0);
    // ---- the next tick: the same shut hands, in the session's own kind ----
    const second = secondKinds ?? k2;
    step(closed, fist, second, 1);
    expect(src.kinds()).toEqual({ left: second[0], right: second[1] });
    expect([w.hands.left.tracked, w.hands.right.tracked]).toEqual([second[0] !== "lost", second[1] !== "lost"]);
    for (const side of ["left", "right"] as const) {
      expect(len(moreOf(w)[side].v)).toBe(0);
      // A hand still missing stands where session 1 left it, whatever the source read on the break tick.
      if (!w.hands[side].tracked) expect(dist(w.hands[side].wrist.p, old![side])).toBe(0);
    }
    step(closed, fist, k2, 1);
    expect([w.hands.left.tracked, w.hands.right.tracked]).toEqual([true, true]);
    step(closed, fist, k2, 16);
    // No regrab from a hand that came back shut; a real open and pinch takes the stack.
    step(open, restR, k2, 16);
    step(closed, restR, k2, 16, false);
    expect(w.hands.left.holds).toBe(stack.id);
    expect(w.hands.right.holds).toBe(null);
  });
});
