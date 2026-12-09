// The sleeve's see-through end in the seat's picture (the lead's B4643; ruling B823 is the thinning itself).
//
// Over its last SLEEVE.thinM (0.1 m) toward the end cap the built sleeve's cloth is left undrawn, more and more of it
// (src/hands/sleeve.ts, SLEEVE.thinM): what stands behind the sleeve shows through there. The rule was made so that no
// cut end is seen where a turned head brings the end into the picture. It is no answer where the game's own eyes hold
// that stretch at the table: a far reach over the felt runs the whole built sleeve (0.52 m) out in front of the seat.
//
// MEASURED Dec 8, 2026 (reader m352's find, then a probe and two stills): hand.whole, seed 1987, the night's own
// script, 7,400 steps: on 799 steps of this tree (797 on the join's tip cacd6ae6) a point of a sleeve's thinned stretch
// lies inside the seat's frame; at the take's frame 833 on the join's tip 0.48 in 100 of the picture's points on the
// rough tier and 0.61 on the film tier are of that stretch and not drawn as cloth.
//
// This row is an EXPECTED FAIL by name (the lead's B4643): it is written `it.fails`, so the run stays green while the
// fault stands and turns red on the day a mend makes the count 0: the mend then takes `.fails` away in its own commit.
// No bar is moved by it and nothing of the game is changed. Read as the standing rows read a ring: 24 points round
// each ring, a ring each 10 mm from SLEEVE.endM - SLEEVE.thinM to SLEEVE.endM, the sleeve as drawn (eased over
// SLEEVE.easeTicks), the eyes as the world holds them, the seat's field of view at 16:9.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Quat, Vec3, World } from "../src/core/world";
import { qConj, rot } from "../src/hands/math";
import { SLEEVE, armEnd, type ArmPose } from "../src/hands/sleeve";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const ASPECT = 16 / 9;
const TICKS = 7400;
const SIDES: HandSide[] = ["left", "right"];
type Eye = { p: Vec3; q: Quat };

/** Is a room point inside the seat's picture (in front of the eyes and between the frame's four edges)? */
const inFrame = (eye: Eye, p: Readonly<Vec3>): boolean => {
  const d = rot(qConj(eye.q), [p[0] - eye.p[0], p[1] - eye.p[1], p[2] - eye.p[2]]);
  const t = Math.tan((config.formats.seatFovDegrees * Math.PI) / 360);
  return -d[2] > 0.01 && Math.abs(d[0] / (-d[2] * t * ASPECT)) <= 1 && Math.abs(d[1] / (-d[2] * t)) <= 1;
};

describe("the sleeve's see-through end in the seat's picture over a whole night (the lead's B4643)", () => {
  it.fails(`B4643, an expected fail: hand.whole, seed 1987, over steps 1 to ${TICKS} no step holds a point of a sleeve's thinned stretch inside the seat's frame (MEASURED 799 steps on this tree, against 0)`, async () => {
    await readTheList();
    const night = startNight({ preset: "hand.whole", seed: 1987 });
    const world = night.engine.world as World;
    const before: Record<HandSide, ArmPose[]> = { left: [], right: [] };
    const most: Record<HandSide, { points: number; tick: number }> = { left: { points: 0, tick: 0 }, right: { points: 0, tick: 0 } };
    let steps = 0, first = 0, last = 0, rings = 0;
    for (let t = 1; t <= TICKS; t++) {
      night.engine.step(1);
      const heads = tablePort.headsDrawn?.(world) ?? [];
      const head = world.hands.head;
      const eye: Eye = { p: [head.p[0], head.p[1], head.p[2]], q: [head.q[0], head.q[1], head.q[2], head.q[3]] };
      let any = false;
      for (const side of SIDES) {
        const w0 = world.hands[side].wrist;
        const wrist: ArmPose = { p: [w0.p[0], w0.p[1], w0.p[2]], q: [w0.q[0], w0.q[1], w0.q[2], w0.q[3]], heads };
        const was = before[side].map((x) => ({ ...x, heads }));
        let points = 0;
        rings = 0;
        for (let z = SLEEVE.endM - SLEEVE.thinM; z <= SLEEVE.endM + 1e-9; z += 0.01) {
          rings++;
          for (const p of armEnd(side, wrist, config, 24, z, was).rim) if (inFrame(eye, p)) points++;
        }
        if (points > most[side].points) most[side] = { points, tick: world.tick };
        if (points > 0) any = true;
        before[side].unshift({ p: wrist.p, q: wrist.q });
        before[side].length = Math.min(before[side].length, SLEEVE.easeTicks - 1);
      }
      if (any) {
        steps++;
        if (!first) first = world.tick;
        last = world.tick;
      }
    }
    console.log(
      `[sleeve-frame] hand.whole, seed 1987, steps 1 to ${TICKS}: steps with a point of a sleeve's thinned stretch (${(SLEEVE.endM - SLEEVE.thinM).toFixed(2)} to ${SLEEVE.endM.toFixed(2)} m up the built sleeve) inside the seat's frame: ${steps} ` +
        `(the world's ticks ${first} to ${last}); the most at one step: left ${most.left.points} of ${rings * 24} points (tick ${most.left.tick}), right ${most.right.points} of ${rings * 24} (tick ${most.right.tick}); bar 0`,
    );
    expect(steps, "steps of the night with a point of a sleeve's thinned stretch inside the seat's frame").toBe(0);
  }, 120_000);
});
