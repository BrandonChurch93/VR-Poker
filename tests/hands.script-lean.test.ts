// THE MADE-UP PLAYER LEANS BY HIMSELF, AND NO WRIST OF HIS IS PAST HIS ARM (the lead's B8425, Dec 16, 2026:
// "Coordinate with gates on no-lean straights, don't force the viewpoint").
//
// What was wrong (MEASURED, hand.whole, seed 1987, the flag of src/hands/reach.ts on): his head went a share of the
// way to its place each tick, so a quick hand was ahead of his body: the ante, the discard and the shown fan stood
// 0.6526, 0.6389 and 0.6565 m from the shoulder under his head, 74 ticks past the arm's 0.56 m. The capture's tool
// leaned his inputs for him. Now the script's own head goes with the arm on that tick
// (src/hands/sources/scripted.ts), as a body in a headset does; no camera is moved by it: it is the head his
// source gives, and whoever draws the take chooses the view.
//
// Read on every tick, by ticks alone: each wrist from the shoulder under the head of that tick; the lean; how far
// the head goes in one tick. And that the lean takes no poker with it: the game, the things, the talk and the
// sound of the night are the same to the last tick with the flag off.
import { createHash } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { REACH } from "../src/hands/reach";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const TICKS = 6400;
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const SIDES: HandSide[] = ["left", "right"];
const HEAD: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const digest = (v: unknown): string => createHash("sha1").update(JSON.stringify(v)).digest("hex").slice(0, 12);

const played = (lean: boolean) => {
  REACH.on = lean;
  const night = startNight({ preset: "hand.whole", seed: SEED });
  const w = night.engine.world;
  const out = { farthest: 0, farthestTick: 0, farthestHolds: "", past: 0, pastSeat: 0, leanMost: 0, headStepMost: 0, heldTicks: 0 };
  let was: Vec3 = [w.hands.head.p[0], w.hands.head.p[1], w.hands.head.p[2]];
  for (let i = 0; i < TICKS; i++) {
    night.engine.step();
    const h = w.hands.head.p;
    const by: Vec3 = [h[0] - HEAD[0], h[1] - HEAD[1], h[2] - HEAD[2]];
    out.leanMost = Math.max(out.leanMost, Math.hypot(...by));
    out.headStepMost = Math.max(out.headStepMost, dist(h, was));
    was = [h[0], h[1], h[2]];
    for (const side of SIDES) {
      const S = shoulderOf(side, config);
      const far = dist(w.hands[side].wrist.p, [S[0] + by[0], S[1] + by[1], S[2] + by[2]]);
      if (far > out.farthest) {
        out.farthest = far;
        out.farthestTick = w.tick;
        out.farthestHolds = String(w.hands[side].holds);
      }
      if (far > ARM_M) out.past++;
      if (dist(w.hands[side].wrist.p, S) > ARM_M) out.pastSeat++;
      if (w.hands[side].holds) out.heldTicks++;
    }
  }
  const ww = w as unknown as Record<string, unknown>;
  const same = {
    game: digest(ww.game),
    talk: digest(ww.talk),
    sound: digest(ww.sound),
    shop: digest(ww.shop),
    room: digest(ww.room),
    things: digest(w.things.list.map((o) => [o.id, o.where, o.p.map((v) => Math.round(v * 1000))])),
  };
  return { ...out, same, tick: w.tick };
};

describe("the made-up player leans by himself (hand.whole, seed 1987)", () => {
  const was = REACH.on;
  beforeAll(async () => {
    await readTheList();
  });
  afterAll(() => {
    REACH.on = was;
  });

  it(
    "with the reach's flag on, no wrist is past the arm from the shoulder under his head on any tick, and the night's poker, things, talk and sound are the flag-off night's",
    () => {
      const leaned = played(true);
      const sat = played(false);
      console.log(
        `leaning: wrist at most ${leaned.farthest.toFixed(4)} m from the shoulder under the head (tick ${leaned.farthestTick}, holding ${leaned.farthestHolds}; arm ${ARM_M} m), ${leaned.past} wrist-ticks past the arm of ${TICKS * 2}; ` +
          `${leaned.pastSeat} wrist-ticks past the arm from the seat's shoulder; lean at most ${leaned.leanMost.toFixed(4)} m (bar ${REACH.leanMostM}); the head at most ${(leaned.headStepMost * 1000).toFixed(2)} mm in a tick; a hand held a thing on ${leaned.heldTicks} wrist-ticks`,
      );
      console.log(
        `sitting (flag off): wrist at most ${sat.farthest.toFixed(4)} m from the shoulder (tick ${sat.farthestTick}, holding ${sat.farthestHolds}), ${sat.past} wrist-ticks past the arm; lean ${sat.leanMost.toFixed(4)} m; ` +
          `the same night: ${JSON.stringify(leaned.same) === JSON.stringify(sat.same)} (${Object.entries(leaned.same).map(([k, v]) => `${k} ${v}${sat.same[k as keyof typeof sat.same] === v ? "" : " not " + sat.same[k as keyof typeof sat.same]}`).join(", ")}) at tick ${leaned.tick}`,
      );
      // the night was played: hands held things, and from the seat's own shoulder the reaches are past the arm
      expect(leaned.heldTicks).toBeGreaterThan(500);
      expect(leaned.pastSeat).toBeGreaterThan(50);
      expect(sat.past).toBeGreaterThan(50);
      expect(sat.leanMost).toBeLessThan(1e-9);
      // no wrist past the arm on any tick; the lean inside its bar
      expect(leaned.past).toBe(0);
      expect(leaned.farthest).toBeLessThanOrEqual(ARM_M);
      expect(leaned.leanMost).toBeGreaterThan(0.1);
      expect(leaned.leanMost).toBeLessThanOrEqual(REACH.leanMostM + 1e-9);
      // the body does not jump: 30 mm in a tick at the most (1.8 m/s)
      expect(leaned.headStepMost).toBeLessThan(0.03);
      // the lean takes no poker with it
      expect(leaned.tick).toBe(sat.tick);
      expect(leaned.same).toEqual(sat.same);
    },
    600_000,
  );
});
