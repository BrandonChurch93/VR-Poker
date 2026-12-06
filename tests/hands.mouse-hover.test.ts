// THE IDLE HOVER OF THE MOUSE HANDS (ruling B1237, 2). With nothing held and no line being played, the hand that
// follows the pointer is kept within the arm's two bones (0.56 m) of its shoulder, wherever over the table the
// pointer is. Where the pointer's point is within the arm's reach and the other hand is not there, the hand is over
// it, as it always was. Where the arm does not reach it, the hand goes toward it as far as the arm goes, at the same
// height over the felt. Where the other hand lies there or between, the hand stops short of it, at the edge of the
// 0.2 m the wrists always kept, and the resting hand is not pushed from its place.
// It goes by a flag (HOVER.onArm, src/hands/sources/mouse.ts), on unless asked otherwise (B1256, 3); these hold it on.
// Off the flag (as before the mend), on these same aims (97 a hand): farthest wrist at any tick 1.379 m, and 0.583 m with the pointer
// never moved on this bench (1.347 m on the page, whose eyes start lower); the resting hand was pushed from its
// place by the hand that went round it.
// Synthetic mouse events, each given with its tick and stepped tick by tick (never wall time).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { HandSide, Vec3, World } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { add, dist, rot } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { reachTurn, restPose, wristFor } from "../src/hands/poses";
import { pinchPointLocal } from "../src/hands/skeleton";
import { HOVER, mouseHands, mouseKeys } from "../src/hands/sources/mouse";

const hz = config.clock.tickHz;
const feltY = config.seat.tableHeightM;
/** The arm's two bones, metres: no idle wrist is farther from its shoulder (B1237, 2: 0.56). */
const REACH = SLEEVE.upperArmM + SLEEVE.forearmM;
/** How near the aim the hand's pinch point stands when the aim is within reach, metres across the felt. */
const OVER_M = 0.005;
const HOVER_M = 0.08;
/** The wrists are kept this far apart (src/hands/sources/mouse.ts, `apart`), metres. */
const APART_M = 0.2;
const other = (side: HandSide): HandSide => (side === "left" ? "right" : "left");

const seated = (seed = 5) => {
  const bench = handsBench({ seed });
  bench.world.ui.screen = "seated";
  const mouse = mouseHands(config, bench.table.port);
  bench.engine.setSource(mouse);
  let x = 0;
  let y = 0;
  let pointed = false;
  let settledRest = false;
  let farthest = 0;
  let nearest = Infinity;
  let restMoved = 0;
  const from = (w: Readonly<World>, side: HandSide) => dist(w.hands[side].wrist.p, shoulderOf(side));
  const tick = () => {
    const w = bench.tick();
    farthest = Math.max(farthest, from(w, "left"), from(w, "right"));
    nearest = Math.min(nearest, dist(w.hands.left.wrist.p, w.hands.right.wrist.p));
    const resting = other(mouse.active());
    if (settledRest) restMoved = Math.max(restMoved, dist(w.hands[resting].wrist.p, restPose(resting, config).p));
    return w;
  };
  return {
    bench,
    mouse,
    from,
    farthest: () => farthest,
    nearest: () => nearest,
    restMoved: () => restMoved,
    /** From here on the hand that is not the pointer's is taken to be at rest: how far it is ever moved from there is kept. */
    watchRest: () => {
      settledRest = true;
    },
    run: (seconds: number) => {
      for (let i = 0; i < Math.round(seconds * hz); i++) tick();
    },
    to: (target: Vec3, seconds = 0.3) => {
      const s = mouse.screenOf(target)!;
      const n = Math.max(1, Math.round(seconds * hz));
      const x0 = pointed ? x : s[0];
      const y0 = pointed ? y : s[1];
      pointed = true;
      for (let i = 1; i <= n; i++) {
        x = x0 + ((s[0] - x0) * i) / n;
        y = y0 + ((s[1] - y0) * i) / n;
        mouse.push(bench.world.tick, { type: "move", x, y });
        tick();
      }
    },
    key: (what: string) => {
      const code = mouseKeys.keys.find((k) => k.do === what)!.codes![0];
      mouse.push(bench.world.tick, { type: "key", code, down: true });
      tick();
      mouse.push(bench.world.tick, { type: "key", code, down: false });
      tick();
    },
  };
};

describe("the idle hover of the mouse hands stays on the arm (B1237, 2)", () => {
  // the trial is behind its flag: on for these, and put back after
  const was = HOVER.onArm;
  beforeAll(() => {
    HOVER.onArm = true;
  });
  afterAll(() => {
    HOVER.onArm = was;
  });

  it("with the pointer left where the page starts it, neither wrist is farther than 0.56 m from its shoulder", () => {
    const d = seated();
    d.run(3);
    const w = d.bench.world;
    const side = d.mouse.active();
    console.log(`[hover] the pointer never moved: the ${side} wrist ${d.from(w, side).toFixed(3)} m from its shoulder, the ${other(side)} wrist ${d.from(w, other(side)).toFixed(3)} m; farthest at any tick ${d.farthest().toFixed(3)} m`);
    expect(d.farthest()).toBeLessThanOrEqual(REACH);
  });

  for (const first of ["right", "left"] as const) {
    it(`every aim over the table, the ${first} hand: at every tick 0.56 m or less; over the aim where the arm reaches it, else as far toward it as the arm goes`, () => {
      const d = seated();
      if (d.mouse.active() !== first) d.key("switch");
      expect(d.mouse.active()).toBe(first);
      d.run(1.5);
      d.watchRest();
      const R = config.seat.tableDiameterM / 2 - 0.04;
      let aims = 0;
      let over = 0;
      let stretched = 0;
      let short = 0;
      let worstOver = 0;
      let worstHeight = 0;
      let worstStill = 0;
      let stillAt = "";
      for (let ix = -6; ix <= 6; ix++) {
        for (let iz = -6; iz <= 6; iz++) {
          const aim: Vec3 = [ix * 0.1, feltY, iz * 0.1];
          if (Math.hypot(aim[0], aim[2]) > R) continue;
          aims++;
          d.to(aim);
          d.run(1.2);
          const before = d.bench.world.hands[first].wrist.p;
          d.run(1 / hz);
          const wrist = d.bench.world.hands[first].wrist;
          if (dist(before, wrist.p) > worstStill) {
            worstStill = dist(before, wrist.p);
            stillAt = `${aim[0].toFixed(1)}, ${aim[2].toFixed(1)}`;
          }
          const pinch = add(wrist.p, rot(wrist.q, pinchPointLocal(first)));
          const off = Math.hypot(pinch[0] - aim[0], pinch[2] - aim[2]);
          const far = d.from(d.bench.world, first);
          // where the wrist would stand with the pinch point over the aim, as the hover asks (src/hands/sources/mouse.ts)
          const q = reachTurn(first, config, aim);
          const asked = wristFor(q, pinchPointLocal(first), [aim[0], aim[1] + HOVER_M, aim[2]]);
          const otherWrist = d.bench.world.hands[other(first)].wrist.p;
          const reached = dist(asked, shoulderOf(first)) <= REACH;
          const clear = dist(asked, otherWrist) >= APART_M + 0.001;
          const apart = dist(wrist.p, otherWrist);
          if (reached && clear) {
            // the arm reaches it and the other hand is not there: the hand is over the aim, as before the mend
            over++;
            worstOver = Math.max(worstOver, off);
            worstHeight = Math.max(worstHeight, Math.abs(pinch[1] - (feltY + HOVER_M)));
            expect(off, `aim ${aim[0].toFixed(1)}, ${aim[2].toFixed(1)}: within reach (${dist(asked, shoulderOf(first)).toFixed(3)} m) and clear of the other hand, yet ${(off * 1000).toFixed(0)} mm off it`).toBeLessThanOrEqual(OVER_M);
          } else if (apart <= APART_M + 0.0001) {
            // the other hand lies there, or between: the hand stops short of it, at the edge of the 0.2 m the wrists keep
            short++;
          } else {
            // only the arm's end keeps it off the aim: the wrist is at the arm's whole length, at the hover's height
            stretched++;
            worstHeight = Math.max(worstHeight, Math.abs(pinch[1] - (feltY + HOVER_M)));
            expect(far, `aim ${aim[0].toFixed(1)}, ${aim[2].toFixed(1)}: ${(off * 1000).toFixed(0)} mm off the aim at ${far.toFixed(4)} m from the shoulder, ${apart.toFixed(4)} m from the other wrist`).toBeGreaterThan(REACH - 0.0001);
          }
        }
      }
      console.log(`[hover] ${first}: ${aims} aims over the table, the hand over the aim at ${over}, every aim the arm reaches clear of the other hand (worst ${(worstOver * 1000).toFixed(1)} mm off), at the arm's length toward it at ${stretched}, short of the other hand at ${short}; farthest wrist at any tick ${d.farthest().toFixed(3)} m; the pinch point's height off ${(HOVER_M * 1000).toFixed(0)} mm over the felt by ${(worstHeight * 1000).toFixed(1)} mm at the most; the settled hand moves ${(worstStill * 1000).toFixed(3)} mm a tick at the most${stillAt ? ` (aim ${stillAt})` : ""}; the wrists ${d.nearest().toFixed(4)} m apart at the nearest; the resting hand moved ${(d.restMoved() * 1000).toFixed(3)} mm from where it rests at the most`);
      expect(d.farthest()).toBeLessThanOrEqual(REACH);
      expect(worstHeight).toBeLessThan(0.002);
      // the wrists keep their 0.2 m (to the pose's 1e-7 m), and the idle hover never pushes the resting hand from its place
      expect(d.nearest()).toBeGreaterThanOrEqual(APART_M - 1e-6);
      expect(d.restMoved()).toBeLessThan(1e-6);
      // settled, the hand stands: being kept on the arm and off the other hand does not make it shake
      expect(worstStill).toBeLessThan(0.0001);
      // the near felt is still reached: the arm is not held back where it reaches
      expect(over).toBeGreaterThan(0);
      expect(stretched).toBeGreaterThan(0);
      expect(over + stretched + short).toBe(aims);
      expect(d.bench.world.hands.left.holds ?? d.bench.world.hands.right.holds).toBe(null);
    });
  }
});
