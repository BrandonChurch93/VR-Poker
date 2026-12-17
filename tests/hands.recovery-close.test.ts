import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type HandSide, type Pose } from "../src/core/world";
import { builtHandPose } from "../src/hands/built";
import { add, dist, sub, rot, qConj, toRoom } from "../src/hands/math";
import { CURLS, graspPose, restPose, type HandPose } from "../src/hands/poses";
import { jointsOf, pinchPointLocal } from "../src/hands/skeleton";
import { trackedHands } from "../src/hands/sources/tracked";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { handsTuning as T } from "../src/hands/tuning";

const maxStep = T.recoveryMetresPerSecond / config.clock.tickHz;
for (const side of ["right", "left"] as const) for (const id of ["house_card", "stack.You.14"]) {
  for (const rise of [0.003, 0.033]) for (const pulse of [1, 2, 3, "outside", "held", "regrip"] as const) {
    if (pulse === "regrip" && id !== "stack.You.14") continue;
    it(`${side} ${id}: ${pulse} at ${rise} m/tick after tracking loss`, () => {
      const night = startNight({ preset: "night.later", seed: 1987 });
      const { engine } = night, w = engine.world;
      const first = stillInputs(0, config);
      // Fixed tracked head for the whole test: the cash is across the body on the left.
      const head = { ...first.head, p: add(first.head.p, [-0.14, 0, -0.17]) };
      let pose: HandPose | null = restPose(side, config);
      const joints = (s: HandSide, h = s === side ? pose : restPose(s, config)) => h ? jointsOf(s, h, h.pinch, h.curl) : null;
      night.setSource(trackedHands(() => ({ head, left: joints("left"), right: joints("right") }), first));
      const step = (h: HandPose | null, ticks = 1) => {
        pose = h;
        const before = builtHandPose(w, side).wrist.p;
        engine.step(ticks);
        const wrist = builtHandPose(w, side).wrist;
        if (ticks === 1) expect(dist(before, wrist.p)).toBeLessThanOrEqual(maxStep + 1e-7);
        return { hold: w.hands[side].holds, wrist, v: Math.hypot(...moreOf(w)[side].v) };
      };
      step(pose, 20);
      const s = tablePort.shape(w, id)!;
      const g = graspPose(side, config, s);
      const at = (y: number, close = false): HandPose => ({ ...g, p: add(g.p, [0, y, 0]), pinch: close ? 1 : 0, curl: close ? CURLS.pinchRest : CURLS.open });
      if (pulse === "regrip") {
        // Short loss while lifting a stack. Its release blend is still active on return.
        step(at(0.09), 12);
        step(at(0), 12);
        expect(step(at(0, true), 10).hold).toBe(id);
        const lift = rise === 0.003 ? 0.09 : 0.12;
        for (let i = 1; i <= 10; i++) expect(step(at(i * lift / 10, true)).hold).toBe(id);
        expect(step(null, 5).hold).toBeNull();
        const back = step(at(0));
        expect(moreOf(w)[side].openFrom).toBeDefined();
        const stack = tablePort.shape(w, id)!;
        const top = stack.p[1] + stack.halfHeight;
        const height = (wrist: Pose) => toRoom(wrist, pinchPointLocal(side))[1] - top;
        expect(height(back.wrist)).toBeGreaterThan(T.grabReachM);
        const edge = step(at(0, true));
        expect(height(edge.wrist) <= T.grabReachM).toBe(lift === 0.09);
        expect(edge.hold).toBe(lift === 0.09 ? id : null);
        expect(step(at(0)).hold).toBeNull();
        return;
      }
      // Measure against the original face, not the object after pickup.
      const gp = pinchPointLocal(side);
      const p = [...s.p] as typeof s.p;
      const q = qConj(s.q);
      const gap = (wrist: Pose) => {
        const a = rot(q, sub(toRoom(wrist, gp), p));
        return Math.max(Math.hypot(a[0], a[2]) - s.radius, Math.abs(a[1]) - s.halfHeight);
      };
      const y = p[1] + s.halfHeight + T.grabReachM - toRoom(g, gp)[1] + 2 * maxStep + (pulse === "outside" ? -0.0005 : -0.0035);
      step(at(y, pulse === "held"), 12);
      step(null, 3);
      const back = step(at(-rise, pulse === "held"));
      expect(back.hold).toBeNull();
      expect(back.v).toBe(0);
      expect(gap(back.wrist)).toBeGreaterThan(T.grabReachM);
      expect(gap(g)).toBeLessThan(T.grabReachM);
      const edge = step(at(0, true));
      const expected = typeof pulse === "number" ? id : null;
      expect(edge.v).toBeCloseTo(rise * config.clock.tickHz);
      if (pulse === "outside") {
        expect(gap(edge.wrist)).toBeGreaterThan(T.grabReachM);
        expect(gap(edge.wrist)).toBeLessThan(T.grabReachM + 0.002);
      } else expect(gap(edge.wrist)).toBeLessThanOrEqual(T.grabReachM);
      expect(edge.hold).toBe(expected);
      const window = Math.ceil(T.closeWindowSeconds * config.clock.tickHz) + 2;
      const duration = pulse === "held" ? window : pulse === "outside" ? 1 : pulse;
      for (let i = 1; i < duration; i++) expect(step(at(0, true)).hold).toBe(expected);
      for (let i = 0; i < window; i++) expect(step(at(0)).hold).toBeNull();
    });
  }
}
