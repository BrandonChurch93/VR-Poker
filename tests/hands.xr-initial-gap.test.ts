import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { headsetSource, noHeadsetHand, type HeadsetHand } from "../src/core/headset";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type HandSide } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { add, dist, qAxis, rot, sub } from "../src/hands/math";
import { closedFor, CURLS, graspPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { tablePort } from "../src/hands/table-port";
import { handsTuning } from "../src/hands/tuning";

const limit = handsTuning.recoveryMetresPerSecond / config.clock.tickHz + 1e-6;
for (const side of ["left", "right"] as const) for (const kind of ["controller", "joints"]) for (const closed of [false, true]) {
  it(`seated without either input, then ${side} ${kind} arrives ${closed ? "closed" : "open"}`, () => {
    const engine = createEngine({ mode: "live", seed: 2, systems: makeSystems({ playerByHands: true }).systems });
    const w = engine.world, first = stillInputs(0, config), other = side === "left" ? "right" : "left";
    const frame = { head: { ...first.head, q: qAxis([1, 0, 0], -0.45) }, left: noHeadsetHand(), right: noHeadsetHand() };
    engine.setSource(headsetSource(() => frame, first));
    const tick = () => {
      const before = w.hands[side].wrist.p;
      engine.step(1);
      expect(dist(before, w.hands[side].wrist.p)).toBeLessThanOrEqual(limit);
      for (const s of ["left", "right"] as HandSide[]) {
        const shoulder = add(shoulderOf(s), sub(frame.head.p, first.head.p));
        expect(dist(w.hands[s].wrist.p, shoulder)).toBeLessThanOrEqual(SLEEVE.forearmM + SLEEVE.upperArmM + 1e-6);
      }
      expect(w.hands[other].tracked).toBe(false);
      expect(w.hands[other].holds).toBeNull();
      expect(w.hands.moves).toEqual([]);
      expect(w.hands.presses).toEqual([]);
    };
    tick();
    expect(w.hands[side].tracked).toBe(false);
    expect(w.hands[side].wrist.p).toEqual([side === "left" ? -0.16 : 0.16, config.seat.tableHeightM + 0.058, 0.43]);
    const shape = tablePort.shape(w, "glass.You")!;
    const wrist = graspPose(side, config, shape);
    const sample = (close: boolean): HeadsetHand => {
      const input = close ? closedFor(gripFor(side, shape)) : { pinch: 0, curl: CURLS.open };
      if (kind === "joints") return { ...noHeadsetHand(), joints: jointsOf(side, wrist, input.pinch, input.curl) };
      return { ...noHeadsetHand(), grip: { p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q }, squeeze: Number(close) };
    };
    for (let i = 1; i <= 12; i++) {
      frame.head = { ...frame.head, p: add(first.head.p, [0.12 * i / 12, -0.03 * i / 12, -0.2 * i / 12]) };
      tick();
    }
    frame[side] = sample(closed);
    for (let i = 0; i < 24; i++) {
      tick();
      expect(w.hands[side].tracked).toBe(true);
      expect(w.hands[side].holds).toBeNull();
      expect(!!w.hands.more[side].awaitingOpen).toBe(closed);
      if (!i) expect(w.hands.more[side].v).toEqual([0, 0, 0]);
    }
    frame[side] = sample(false);
    for (let i = 0; i < 12; i++) tick();
    expect(w.hands.more[side].awaitingOpen).toBeUndefined();
    frame[side] = sample(true);
    for (let i = 0; i < 15; i++) tick();
    expect(w.hands[side].holds).toBe("glass.You");
    frame[side] = noHeadsetHand();
    tick();
    expect(w.hands[side].holds).toBeNull();
    expect(w.hands[side].tracked).toBe(false);
    for (let i = 0; i < 30; i++) tick();
    frame[side] = sample(true);
    for (let i = 0; i < 15; i++) {
      tick();
      expect(w.hands[side].holds).toBeNull();
    }
    frame[side] = sample(false);
    for (let i = 0; i < 15; i++) tick();
    frame[side] = sample(true);
    for (let i = 0; i < 15; i++) tick();
    expect(w.hands[side].holds).toBe("glass.You");
  });
}
