// THE REACH: THE SHOULDER GOES TO THE HAND, AND THE MADE-UP PLAYER LEANS (rulings B802, 3 and B866, 3).
//
// src/hands/reach.ts, behind its flag REACH.on. The bars:
//   - off the flag, the shoulder stands over the seat whatever the wrist (nothing is changed);
//   - a real player: the hand is drawn where its source says, however far (never held back); the shoulder is drawn
//     toward it, so the wrist is no farther from it than REACH.stretchM (inside the arm's 0.56 m) and the two bones
//     have a place for the elbow;
//   - the made-up player, at every tick of `hand.whole` on seeds 1987, 2, 5 and 9 with the list read: no wrist past
//     0.56 m from its shoulder; his head no farther from its place over the seat than REACH.leanMostM, and inside the
//     seat's head box (SEAT_HEAD_BOX of the men's glass holds: side 0.3, up 0.15, down 0.15, forward 0.35, back 0.1).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Pose, Vec3, World } from "../src/core/world";
import { builtHandPose } from "../src/hands/built";
import { dist, sub } from "../src/hands/math";
import { REACH } from "../src/hands/reach";
import { SLEEVE, armAim, elbowFor, shoulderFor, shoulderOf } from "../src/hands/sleeve";
import { readTheList } from "../src/sound/testing/listread";

const SIDES: HandSide[] = ["left", "right"];
const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
/** The arm's two bones, metres. */
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
/** The seat's head box about the eyes' place over the seat, metres. */
const BOX = { side: 0.3, up: 0.15, down: 0.15, forward: 0.35, back: 0.1 };
const was = REACH.on;
afterAll(() => {
  REACH.on = was;
});

/** Wrists out to 1.5 m from the shoulder, ahead of and below it, the hand turned three ways. */
const farWrists = (side: HandSide): Pose[] => {
  const S = shoulderOf(side);
  const out: Pose[] = [];
  for (const far of [0.3, 0.5, 0.52, 0.56, 0.7, 0.9, 1.2, 1.5])
    for (const round of [-60, -30, 0, 30, 60])
      for (const down of [0, 20, 40, 60])
        for (const q of [[0, 0, 0, 1], [0.2588, 0, 0, 0.9659], [0, 0, 0.3827, 0.9239]] as Pose["q"][]) {
          const a = (round * Math.PI) / 180;
          const b = (down * Math.PI) / 180;
          out.push({ p: [S[0] + far * Math.cos(b) * Math.sin(a), S[1] - far * Math.sin(b), S[2] - far * Math.cos(b) * Math.cos(a)], q });
        }
  return out;
};

describe("the reach: the shoulder goes to the hand (rulings B802, 3 and B866, 3)", () => {
  it("off its flag the shoulder stands over the seat, whatever the wrist", () => {
    REACH.on = false;
    for (const side of SIDES) for (const wrist of farWrists(side)) expect(shoulderFor(side, wrist)).toEqual(shoulderOf(side));
  });

  it("a real player: the hand is drawn where its source says, however far, and the shoulder is drawn toward it", () => {
    REACH.on = true;
    let farthest = 0;
    let mostShift = 0;
    let n = 0;
    for (const side of SIDES)
      for (const wrist of farWrists(side)) {
        n++;
        // the hand: what is drawn is the world's own wrist, as given
        const world = { hands: { [side]: { wrist, pinch: 0, curl: [0, 0, 0, 0, 0] } } } as unknown as World;
        expect(builtHandPose(world, side).wrist).toBe(wrist);
        const S = shoulderFor(side, wrist);
        const d = dist(wrist.p, S);
        const asked = dist(wrist.p, shoulderOf(side));
        farthest = Math.max(farthest, d);
        mostShift = Math.max(mostShift, dist(S, shoulderOf(side)));
        expect(d, `${side} wrist asked ${asked.toFixed(2)} m out`).toBeLessThanOrEqual(REACH.stretchM + 1e-9);
        // never nearer the hand than it need be: a wrist inside comfortM leaves the shoulder over the seat
        if (asked <= REACH.comfortM) expect(S).toEqual(shoulderOf(side));
        // the shoulder goes along the line to the hand
        if (asked > REACH.comfortM) expect(Math.abs(dist(S, shoulderOf(side)) + d - asked)).toBeLessThan(1e-9);
        // the two bones have a place for the elbow, the forearm its length, and the sleeve starts at the wrist
        const e = elbowFor(side, wrist);
        expect(e.swivel, `${side} wrist asked ${asked.toFixed(2)} m out: no elbow`).not.toBeNull();
        expect(Math.abs(dist(e.elbow, wrist.p) - SLEEVE.forearmM)).toBeLessThan(1e-6);
        expect(armAim(side, wrist).forearm.p.every((v) => Math.abs(v) < 0.2)).toBe(true);
      }
    console.log(`[lean] a real player: ${n} wrists out to 1.5 m from the seat's shoulder: the wrist as drawn ${farthest.toFixed(4)} m from its shoulder at the most (the arm ${ARM_M.toFixed(2)}), the shoulder drawn ${mostShift.toFixed(3)} m at the most`);
    expect(REACH.stretchM).toBeLessThan(ARM_M);
  });

  describe("the made-up player's four nights", () => {
    let read = "";
    beforeAll(async () => {
      read = (await readTheList()).said;
    });
    it(
      "no wrist past 0.56 m from its shoulder at any tick; the head's lean 0.35 m at the most and inside the seat's head box",
      () => {
        REACH.on = true;
        const eyes: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
        const lines: string[] = [];
        const bad: string[] = [];
        for (const seed of SEEDS) {
          const night = startNight({ preset: "hand.whole", seed });
          const pastSeat: Record<HandSide, number> = { left: 0, right: 0 };
          const past: Record<HandSide, number> = { left: 0, right: 0 };
          let farthestSeat = 0;
          let farthest = 0;
          let lean = 0;
          let leanAt = 0;
          let headStep = 0;
          let nearEyes = 9;
          let headWas: Vec3 | null = null;
          const out = { side: 0, up: 0, down: 0, forward: 0, back: 0 };
          for (let tick = 1; tick <= TICKS; tick++) {
            night.engine.step(1);
            const w = night.engine.world;
            const off = sub(w.hands.head.p, eyes);
            const far = Math.hypot(off[0], off[1], off[2]);
            if (far > lean) (lean = far), (leanAt = tick);
            out.side = Math.max(out.side, Math.abs(off[0]));
            out.up = Math.max(out.up, off[1]);
            out.down = Math.max(out.down, -off[1]);
            out.forward = Math.max(out.forward, -off[2]);
            out.back = Math.max(out.back, off[2]);
            if (headWas) headStep = Math.max(headStep, dist(headWas, w.hands.head.p));
            headWas = [w.hands.head.p[0], w.hands.head.p[1], w.hands.head.p[2]];
            for (const side of SIDES) {
              const wrist = w.hands[side].wrist;
              const dSeat = dist(wrist.p, shoulderOf(side));
              const d = dist(wrist.p, shoulderFor(side, wrist));
              if (dSeat > ARM_M) pastSeat[side]++;
              if (d > ARM_M) {
                past[side]++;
                if (bad.length < 8) bad.push(`seed ${seed} ${side} tick ${tick}: the wrist ${d.toFixed(4)} m from its shoulder`);
              }
              farthestSeat = Math.max(farthestSeat, dSeat);
              farthest = Math.max(farthest, d);
              nearEyes = Math.min(nearEyes, dist(wrist.p, w.hands.head.p));
            }
          }
          lines.push(
            `seed ${seed}: ticks with a wrist past ${ARM_M.toFixed(2)} m, left / right: from the shoulder over the seat ${pastSeat.left} / ${pastSeat.right} (farthest ${farthestSeat.toFixed(3)} m), from the shoulder as drawn ${past.left} / ${past.right} (farthest ${farthest.toFixed(4)} m); ` +
              `the head's lean ${lean.toFixed(3)} m at the most (tick ${leanAt}; side ${out.side.toFixed(3)}, down ${out.down.toFixed(3)}, forward ${out.forward.toFixed(3)}), its largest move in a tick ${(headStep * 1000).toFixed(1)} mm; a wrist nearest the head ${nearEyes.toFixed(3)} m`,
          );
          expect(lean, `seed ${seed}: the head's lean`).toBeLessThanOrEqual(REACH.leanMostM + 1e-9);
          for (const k of ["side", "up", "down", "forward", "back"] as const) expect(out[k], `seed ${seed}: the head ${k} of its box`).toBeLessThanOrEqual(BOX[k] + 1e-9);
        }
        console.log(`[lean] ${read}\n${lines.join("\n")}`);
        expect(bad).toEqual([]);
      },
      120_000,
    );
  });
});
