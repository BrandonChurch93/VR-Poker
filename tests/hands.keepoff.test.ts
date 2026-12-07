// AN EMPTY HAND KEEPS OFF WHAT STANDS (the lead's B1658, 4 a): "an empty hand on its way to rest or to a grip keeps
// its solid 10 mm clear of every standing thing it does not reach for, or waits above it". STATED by the lead before
// this row: the left wrist 13 mm from the roll's middle on seed 5 (ticks 7736 to 7737). MEASURED before it, the
// mouse's bench, seed 2 at his ante: the empty left hand sent for the ranking card moved the ashtray 35.14 mm.
//
// How it is read, on every tick of hand.whole on seeds 1987, 2, 5 and 9, for each hand that holds nothing:
//   - the hand's solid is the hands' own (src/hands/system.ts, handColliderOffsets): a ball at the wrist
//     (HAND.wristRadius), one in the palm (HAND.palmCollider, HAND.palmRadius), one at each finger's end
//     (HAND.tipRadius) and at each knuckle (HAND.knuckleRadius), and the watch's two on the left wrist;
//   - a standing thing is a thing on the table that is not flat (a glass, the bottle, the lighter, the ashtray, a
//     roll, a die), read as its circle (ThingShape.radius) up to its top;
//   - how clear: from each ball to the thing's upright cylinder (across the felt to its circle, and up to its
//     top), less the ball's radius; the hand's is the least of its balls'. Under CLEAR_M the hand is at the thing.
//     A hand over the thing is clear by how far over its top it is;
//   - the thing it reaches for, and the thing it has just let go, are not counted: the thing this hand holds
//     within REACH_TICKS after the tick or held within REACH_TICKS before it.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { HandSide, Vec3 } from "../src/core/world";
import { add, rot } from "../src/hands/math";
import { HAND, handPoints } from "../src/hands/skeleton";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
/** The ruling's bar: the hand's solid this clear of a standing thing, metres. */
const CLEAR_M = 0.01;
/** A thing is the hand's own to be at for this many ticks before it holds it and after it has let it go. */
const REACH_TICKS = 90;

describe("an empty hand keeps off what stands (the lead's B1658, 4 a)", () => {
  it(
    "at every tick of hand.whole on seeds 1987, 2, 5 and 9, a hand that holds nothing is 10 mm or more clear of every standing thing it does not reach for, or over its top",
    { timeout: 600_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      for (const seed of SEEDS) {
        const night = startNight({ preset: "hand.whole", seed });
        const w = night.engine.world;
        const held: Record<HandSide, (string | null)[]> = {
          left: [null],
          right: [null],
        };
        const at: {
          t: number;
          side: HandSide;
          id: string;
          mm: number;
          which: string;
          wristMm: number;
          overMm: number;
        }[] = [];
        for (let t = 1; t <= TICKS; t++) {
          night.engine.step(1);
          const standing = tablePort
            .all(w)
            .filter((o) => !o.flat && o.where === "table");
          for (const side of SIDES) {
            const hand = w.hands[side];
            held[side].push(hand.holds);
            if (hand.holds !== null) continue;
            const pose = { p: hand.wrist.p, q: hand.wrist.q };
            const points = handPoints(side, pose, hand.pinch, hand.curl);
            const balls: { c: Vec3; r: number; name: string }[] = [
              { c: pose.p, r: HAND.wristRadius, name: "the wrist" },
              {
                c: add(pose.p, rot(pose.q, HAND.palmCollider)),
                r: HAND.palmRadius,
                name: "the palm",
              },
              ...points.tips.map((c, i) => ({
                c,
                r: HAND.tipRadius,
                name: `the end of finger ${i}`,
              })),
              ...points.knuckles.map((c, i) => ({
                c,
                r: HAND.knuckleRadius,
                name: `knuckle ${i}`,
              })),
              ...(side === "left"
                ? HAND.watchColliders.map((wc) => ({
                    c: add(pose.p, rot(pose.q, wc.at)),
                    r: wc.r,
                    name: "the watch",
                  }))
                : []),
            ];
            for (const o of standing) {
              const top = o.p[1] + o.halfHeight;
              let clear = Infinity;
              let which = "";
              for (const ball of balls) {
                const across = Math.max(
                  0,
                  Math.hypot(ball.c[0] - o.p[0], ball.c[2] - o.p[2]) - o.radius,
                );
                const over = Math.max(0, ball.c[1] - top);
                const d = Math.hypot(across, over) - ball.r;
                if (d < clear) {
                  clear = d;
                  which = ball.name;
                }
              }
              if (clear < CLEAR_M)
                at.push({
                  t,
                  side,
                  id: o.id,
                  mm: clear * 1000,
                  which,
                  wristMm:
                    Math.hypot(pose.p[0] - o.p[0], pose.p[2] - o.p[2]) * 1000,
                  overMm: (pose.p[1] - top) * 1000,
                });
            }
          }
        }
        const own = (side: HandSide, t: number, id: string): boolean => {
          for (
            let k = Math.max(0, t - REACH_TICKS);
            k <= Math.min(TICKS, t + REACH_TICKS);
            k++
          )
            if (held[side][k] === id) return true;
          return false;
        };
        const not = at.filter((a) => !own(a.side, a.t, a.id));
        const by = new Map<
          string,
          { ticks: number; first: number; last: number; worst: (typeof at)[0] }
        >();
        for (const a of not) {
          const key = `${a.side} hand at ${a.id}`;
          const row = by.get(key);
          if (!row) by.set(key, { ticks: 1, first: a.t, last: a.t, worst: a });
          else {
            row.ticks++;
            row.last = a.t;
            if (a.mm < row.worst.mm) row.worst = a;
          }
        }
        console.log(
          `[keepoff] seed ${seed}: ${not.length} hand-ticks at a standing thing it does not reach for (and ${at.length - not.length} at the thing it reaches for or has let go)`,
        );
        for (const [key, row] of [...by].sort(
          (a, b) => a[1].worst.mm - b[1].worst.mm,
        ))
          console.log(
            `[keepoff] seed ${seed}: the ${key}: ${row.ticks} ticks (${row.first} to ${row.last}), nearest ${row.worst.mm.toFixed(1)} mm clear at tick ${row.worst.t}, by ${row.worst.which}, the wrist ${row.worst.wristMm.toFixed(1)} mm from its middle across the felt and ${row.worst.overMm.toFixed(1)} mm over its top`,
          );
        expect
          .soft(
            not.length,
            `seed ${seed}: hand-ticks on which an empty hand is nearer than 10 mm to a standing thing it does not reach for, and not over it`,
          )
          .toBe(0);
      }
    },
  );
});
