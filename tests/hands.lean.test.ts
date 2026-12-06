// THE REACH: THE SHOULDER GOES TO THE HAND, AND THE MADE-UP PLAYER LEANS (rulings B802, 3 and B866, 3).
//
// src/hands/reach.ts, behind its flag REACH.on. The bars:
//   - off the flag, the shoulder stands over the seat whatever the wrist (nothing is changed);
//   - the mouse hand's bound (BOUND.on, ruling B1319, 2 a) has a lean of its own: 0.08 m at the most, toward the wrist;
//   - a real player: the hand is drawn where its source says, however far (never held back); the shoulder stands its
//     set offset from the head and is drawn toward a hand farther off than REACH.stretchM (inside the arm's 0.56 m),
//     so the wrist is no farther from it than that and the two bones have a place for the elbow;
//   - the made-up player, at every tick of `hand.whole` on seeds 1987, 2, 5 and 9 with the list read: no wrist past
//     0.56 m from its shoulder; his head no farther from its place over the seat than REACH.leanMostM, and inside the
//     seat's head box (SEAT_HEAD_BOX of the men's glass holds: side 0.3, up 0.15, down 0.15, forward 0.35, back 0.1);
//     and, on the second switch REACH.ride, no hand he holds up nearer his head than NEAR_HEAD_M (off that switch the
//     distance is printed and not barred: the held fan stays in its place and the head comes to it).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Pose, Vec3, World } from "../src/core/world";
import { builtHandPose, headLean } from "../src/hands/built";
import { add, dist, sub } from "../src/hands/math";
import { BOUND, REACH } from "../src/hands/reach";
import { SLEEVE, armAim, elbowFor, shoulderFor, shoulderOf } from "../src/hands/sleeve";
import { readTheList } from "../src/sound/testing/listread";

const SIDES: HandSide[] = ["left", "right"];
const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
/** The arm's two bones, metres. */
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
/** The seat's head box about the eyes' place over the seat, metres. */
const BOX = { side: 0.3, up: 0.15, down: 0.15, forward: 0.35, back: 0.1 };
/** No hand the made-up player holds up (REACH.rideWholeM over the felt or more) comes nearer his head than this, metres: with no lean the nearest is 0.37 to 0.39 (the fan held up). A hand on the table may lie under his head as he leans. */
const NEAR_HEAD_M = 0.35;
/** Places a real head may stand off its place over the seat, metres. */
const LEANS: Vec3[] = [[0, 0, 0], [0.1, -0.05, -0.2], [-0.2, 0.1, 0.05]];
const was = REACH.on;
const rode = REACH.ride;
const bound = BOUND.on;
afterAll(() => {
  REACH.on = was;
  REACH.ride = rode;
  BOUND.on = bound;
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
    BOUND.on = false; // the mouse hand's bound has a lean of its own (ruling B1319, 2 a): the next case
    for (const side of SIDES) for (const wrist of farWrists(side)) expect(shoulderFor(side, wrist)).toEqual(shoulderOf(side));
    BOUND.on = bound;
  });

  it("the bound's lean (ruling B1319, 2 a), the reach's flag off: the shoulder comes toward a wrist past the arm's 0.56 m by what the wrist is past it, 0.08 m at the most, along the line to the wrist; up to 0.56 m it stands", () => {
    REACH.on = false;
    BOUND.on = true;
    let most = 0;
    let leaned = 0;
    let n = 0;
    for (const side of SIDES)
      for (const wrist of farWrists(side)) {
        n++;
        const S = shoulderOf(side);
        const at = shoulderFor(side, wrist);
        const d = dist(wrist.p, S);
        const lean = dist(at, S);
        most = Math.max(most, lean);
        if (d <= BOUND.armM) expect(lean, `a wrist ${d.toFixed(3)} m off: no lean`).toBe(0);
        else {
          leaned++;
          expect(lean, `a wrist ${d.toFixed(3)} m off: the lean`).toBeCloseTo(Math.min(BOUND.leanMostM, d - BOUND.armM), 9);
          // along the line to the wrist: the leaned shoulder is nearer the wrist by the lean, to a rounding
          expect(d - dist(wrist.p, at), `a wrist ${d.toFixed(3)} m off: the lean is toward the wrist`).toBeCloseTo(lean, 9);
        }
      }
    console.log(`[lean] the bound's lean: ${n} wrists, ${leaned} past ${BOUND.armM} m; the shoulder's lean ${most.toFixed(4)} m at the most (the bar: ${BOUND.leanMostM})`);
    expect(most).toBeLessThanOrEqual(BOUND.leanMostM + 1e-12);
    BOUND.on = bound;
  });

  it("a real player: the hand is drawn where its source says, however far, and the shoulder is drawn toward it", () => {
    REACH.on = true;
    let farthest = 0;
    let mostPull = 0;
    let n = 0;
    for (const side of SIDES)
      for (const lean of LEANS)
        for (const bare of farWrists(side)) {
          n++;
          // the hand: what is drawn is the world's own wrist, as given
          const world = { hands: { [side]: { wrist: bare, pinch: 0, curl: [0, 0, 0, 0, 0] } } } as unknown as World;
          expect(builtHandPose(world, side).wrist).toBe(bare);
          const wrist = { ...bare, lean };
          const byHead = add(shoulderOf(side), lean);
          const S = shoulderFor(side, wrist);
          const d = dist(wrist.p, S);
          const asked = dist(wrist.p, byHead);
          farthest = Math.max(farthest, d);
          mostPull = Math.max(mostPull, dist(S, byHead));
          expect(d, `${side} wrist asked ${asked.toFixed(2)} m out`).toBeLessThanOrEqual(REACH.stretchM + 1e-9);
          // a wrist the arm reaches leaves the shoulder its set offset from the head
          if (asked <= REACH.stretchM) expect(dist(S, byHead)).toBeLessThan(1e-12);
          // past that the shoulder goes along the line to the hand, and no farther than it must
          else expect(Math.abs(dist(S, byHead) + REACH.stretchM - asked)).toBeLessThan(1e-9);
          // the two bones have a place for the elbow, the forearm its length, and the sleeve starts at the wrist
          const e = elbowFor(side, wrist);
          if (asked > SLEEVE.upperArmM - SLEEVE.forearmM + 1e-6) expect(e.swivel, `${side} wrist asked ${asked.toFixed(2)} m out: no elbow`).not.toBeNull();
          expect(Math.abs(dist(e.elbow, wrist.p) - SLEEVE.forearmM)).toBeLessThan(1e-6);
          expect(armAim(side, wrist).forearm.p.every((v) => Math.abs(v) < 0.2)).toBe(true);
        }
    console.log(`[lean] a real player: ${n} wrists out to 1.5 m from the seat's shoulder, the head at ${LEANS.length} places: the wrist as drawn ${farthest.toFixed(4)} m from its shoulder at the most (the arm ${ARM_M.toFixed(2)}), the shoulder drawn ${mostPull.toFixed(3)} m toward the hand at the most`);
    expect(REACH.stretchM).toBeLessThan(ARM_M);
  });

  describe("the made-up player's four nights", () => {
    let read = "";
    beforeAll(async () => {
      read = (await readTheList()).said;
    });
    for (const ride of [false, true]) it(
      `no wrist past 0.56 m from its shoulder at any tick; the head's lean 0.35 m at the most and inside the seat's head box${ride ? "; with the ride, no hand held up nearer the head than " + NEAR_HEAD_M + " m" : ""}`,
      () => {
        REACH.on = true;
        REACH.ride = ride;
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
          let nearAt = "";
          let pull = 0;
          let pulled = 0;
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
              const lean = headLean(w) ?? [0, 0, 0];
              const wrist = { ...w.hands[side].wrist, lean };
              const dSeat = dist(wrist.p, shoulderOf(side));
              const S = shoulderFor(side, wrist);
              const d = dist(wrist.p, S);
              const off = dist(S, add(shoulderOf(side), lean));
              if (off > 1e-9) pulled++;
              pull = Math.max(pull, off);
              if (dSeat > ARM_M) pastSeat[side]++;
              if (d > ARM_M) {
                past[side]++;
                if (bad.length < 8) bad.push(`seed ${seed} ${side} tick ${tick}: the wrist ${d.toFixed(4)} m from its shoulder`);
              }
              farthestSeat = Math.max(farthestSeat, dSeat);
              farthest = Math.max(farthest, d);
              const toHead = dist(wrist.p, w.hands.head.p);
              if (wrist.p[1] - config.seat.tableHeightM >= REACH.rideWholeM && toHead < nearEyes) (nearEyes = toHead), (nearAt = `${side} tick ${tick}, the wrist at ${wrist.p.map((v) => v.toFixed(3)).join(" ")}, the head at ${w.hands.head.p.map((v) => v.toFixed(3)).join(" ")}, holding ${w.hands[side].holds ?? "nothing"}`);
            }
          }
          lines.push(
            `seed ${seed}: ticks with a wrist past ${ARM_M.toFixed(2)} m, left / right: from the shoulder over the seat ${pastSeat.left} / ${pastSeat.right} (farthest ${farthestSeat.toFixed(3)} m), from the shoulder as drawn ${past.left} / ${past.right} (farthest ${farthest.toFixed(4)} m); ` +
              `the head's lean ${lean.toFixed(3)} m at the most (tick ${leanAt}; side ${out.side.toFixed(3)}, down ${out.down.toFixed(3)}, forward ${out.forward.toFixed(3)}), its largest move in a tick ${(headStep * 1000).toFixed(1)} mm; a wrist held up nearest the head ${nearEyes.toFixed(3)} m (${nearAt}); the shoulder off its set place by the head on ${pulled} ticks, ${pull.toFixed(3)} m at the most`,
          );
          if (ride) expect(nearEyes, `seed ${seed}: a wrist held up near the head (${nearAt})`).toBeGreaterThanOrEqual(NEAR_HEAD_M);
          expect(lean, `seed ${seed}: the head's lean`).toBeLessThanOrEqual(REACH.leanMostM + 1e-9);
          for (const k of ["side", "up", "down", "forward", "back"] as const) expect(out[k], `seed ${seed}: the head ${k} of its box`).toBeLessThanOrEqual(BOX[k] + 1e-9);
        }
        console.log(`[lean] ${read}; the ride ${ride ? "on" : "off"}\n${lines.join("\n")}`);
        expect(bad).toEqual([]);
      },
      120_000,
    );
    it(
      "the bound (ruling B1319, 3 and 4), the reach's flag off: at every tick of the two nights that went past it, no wrist is farther than 0.71 m from the shoulder the sleeve is drawn from, and that shoulder leans 0.08 m at the most",
      () => {
        REACH.on = false;
        BOUND.on = true;
        const lines: string[] = [];
        const bad: string[] = [];
        for (const seed of [1987, 5]) {
          const night = startNight({ preset: "hand.whole", seed });
          const farthest: Record<HandSide, number> = { left: 0, right: 0 };
          const held: Record<HandSide, string> = { left: "", right: "" };
          let lean = 0;
          for (let tick = 1; tick <= TICKS; tick++) {
            night.engine.step(1);
            const w = night.engine.world;
            for (const side of SIDES) {
              const wrist = w.hands[side].wrist;
              const S = shoulderFor(side, wrist);
              const d = dist(wrist.p, S);
              lean = Math.max(lean, dist(S, shoulderOf(side)));
              if (d > farthest[side]) (farthest[side] = d), (held[side] = `tick ${tick}, holding ${w.hands[side].holds}`);
              if (d > BOUND.reachM + 1e-6 && bad.length < 8) bad.push(`seed ${seed} ${side} tick ${tick}: the wrist ${d.toFixed(4)} m from its shoulder, holding ${w.hands[side].holds}`);
            }
          }
          lines.push(`seed ${seed}: the farthest wrist from its drawn shoulder, left ${farthest.left.toFixed(4)} m (${held.left}), right ${farthest.right.toFixed(4)} m (${held.right}); the shoulder's lean ${lean.toFixed(4)} m at the most`);
          expect(lean, `seed ${seed}: the shoulder's lean`).toBeLessThanOrEqual(BOUND.leanMostM + 1e-9);
        }
        console.log(`[lean] ${read}; the bound on\n${lines.join("\n")}`);
        expect(bad).toEqual([]);
      },
      120_000,
    );
  });
});
