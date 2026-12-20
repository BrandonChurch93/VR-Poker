import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, readHeadsetFrame, type XRInputSourceLike } from "../src/core/headset";
import { stillInputs, type Pose } from "../src/core/world";
import { lerp3, qSlerp } from "../src/hands/math";
import { carryPose, CURLS, graspPose, type HandPose } from "../src/hands/poses";
import { JOINT, jointsOf } from "../src/hands/skeleton";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf } from "../src/scenes/table/money";
import { emulatedController } from "../tools/emulator/controllers-map";

const first = stillInputs(0, config);
const pose = (p: readonly number[], i = 0) => ({
  transform: {
    position: { x: p[i], y: p[i + 1], z: p[i + 2] },
    orientation: { x: p[i + 3], y: p[i + 4], z: p[i + 5], w: p[i + 6] },
  },
});
const xr = (p: Pose) => pose([...p.p, ...p.q]);
const hand = { handedness: "left", hand: { get: (name: string) => name }, gripSpace: "palm" };
const pad = { handedness: "left", gripSpace: "pad", gamepad: { buttons: [{ value: 1 }, { value: 0.5 }] } };

// A synthetic XR frame, not a preclassified HeadsetHand. Losing one joint
// does not take away the palm's grip pose. No named hold or game command.
const read = (h: HandPose, missing: boolean, sources: XRInputSourceLike[] = [hand]) => {
  const joints = jointsOf("left", h, h.pinch, h.curl);
  const palm = emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl }).grip;
  return readHeadsetFrame({
    getViewerPose: () => xr(first.head),
    getJointPose: name => missing && name === "index-finger-tip" ? null : pose(joints, 7 * JOINT[name as keyof typeof JOINT]),
    getPose: space => space === "palm" ? xr(palm) : space === "pad" ? xr(first.hands.left.wrist) : null,
  }, sources, {});
};

it("only a distinct controller can supply fallback grip and buttons, in either source order", () => {
  const open = { ...first.hands.left.wrist, pinch: 0, curl: CURLS.open };
  const world = startNight({ preset: "night.later", seed: 2 }).engine.world;
  for (const sources of [[hand, pad], [pad, hand]]) {
    let frame = read(open, false, sources);
    const input = headsetSource(() => frame, first);
    expect(input.at(0, world).hands.left.joints).toHaveLength(175);
    frame = read(open, true, sources);
    expect(frame.left).toEqual({ joints: null, grip: first.hands.left.wrist, trigger: 1, squeeze: 0.5 });
    expect(input.at(1, world).hands.left).toMatchObject({ tracked: true, pinch: 1 });
    expect(input.kinds().left).toBe("controller");
  }
  expect(read(open, true, [{ ...hand, gamepad: pad.gamepad }]).left.grip).toBeNull();
});

it("missing fingertip with a live palm grip returns the stake; closed reconnect cannot pay or grab", () => {
  const n = startNight({ preset: "night.later", seed: 2, autoplay: false, byHands: true });
  const w = n.engine.world;
  let frame: ReturnType<typeof read> | null = null;
  const source = headsetSource(() => frame, first);
  n.setSource(source);
  let paid = 0;
  const step = (ticks: number, h?: HandPose, missing = false) => {
    frame = h ? read(h, missing) : null;
    for (let i = 0; i < ticks; i++) {
      n.engine.step(1);
      for (const e of w.game.happenings) if (e.kind === "ante_paid" && e.seat === "You") paid++;
    }
  };
  for (let i = 0; i < 600 && w.game.pending?.actor !== "You"; i++) step(1);
  expect(w.game.pending?.what).toBe("ante");
  const cash = w.game.view!.seats.You.dollars;
  const id = tablePort.playerMoney(w).filter(m => m.units === 1).sort((a, b) => b.p[1] - a.p[1])[0].id;
  const stack = w.things.list.find(t => t.id === id)!;
  const past = () => isPastLineOf("You", [stack.p[0], stack.p[2]]);
  const shape = tablePort.shape(w, id)!;
  const take = graspPose("left", config, shape);
  const over = carryPose("left", config, shape, [0, 0.854, 0.04]);
  const shut = { ...take, pinch: over.pinch, curl: over.curl };
  step(16, take);
  step(18, shut);
  expect(w.hands.left.holds).toBe(id);
  for (let i = 1; i <= 36; i++) step(1, {
    ...over, p: lerp3(take.p, over.p, i / 36), q: qSlerp(take.q, over.q, i / 36),
  });
  step(16, over);
  expect([stack.heldBy, past(), source.kinds().left]).toEqual(["left", true, "tracked"]);
  step(8, over, true);
  const loss = [source.kinds().left, w.hands.left.tracked, stack.heldBy];
  // Return closed over the original pickup point, then deliberately open.
  for (let i = 0; i < 90; i++) {
    step(1, shut);
    expect(w.hands.left.holds, "closed reconnect at tick " + w.tick).toBeNull();
  }
  step(210, take);
  expect([loss, stack.where, past(), paid, w.game.pending?.what, w.game.view!.seats.You.dollars])
    .toEqual([["lost", false, null], "table", false, 0, "ante", cash]);
  expect(w.game.view!.totalDollars).toBe(800);
  const again = graspPose("left", config, tablePort.shape(w, id)!);
  step(16, again);
  step(18, { ...again, pinch: over.pinch, curl: over.curl });
  expect(w.hands.left.holds).toBe(id);
});
