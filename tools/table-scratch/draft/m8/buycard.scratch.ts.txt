// THE BUY CARD DOES NOT LIE UNDER HIS RESTING RIGHT HAND (the lead's B1722, 3: a row first; B1749, 1: "the card
// moves, the hands' rest does not"; B1768, 4: the card's way is left, by 45 mm, to (0.010, 0.29), the table's
// 0e33b7f5). The house card is the card he buys from; where it lies is the table's, where his hands rest is the
// hands'. This row reads the two together, so it is read on a tree that has both.
//
// How it is read, on every tick of hand.whole on seeds 1987, 2, 5 and 9:
//   - the card is the thing of kind house_card while it lies on the table (ThingShape.where "table"): its top
//     face, as points GRID_M apart over its own rectangle (ThingShape.flatHalf, turned as the card is turned);
//   - a hand RESTS on a tick when it holds nothing and its wrist has stood still (under STILL_MM a tick) for
//     REST_TICKS ticks up to that tick;
//   - the hand's solid is read from the hands' own 25 joints (src/hands/skeleton.ts, jointsOf): a ball at the
//     wrist (HAND.wristRadius), a rod from the wrist to each finger's root and on to its knuckle
//     (HAND.knuckleRadius), and a rod along each of the three bones of every finger and of the thumb
//     (HAND.tipRadius). The sleeve is not read: it lies on his side of the wrist;
//   - FROM HIS EYES (the world's head): a point of the card's face is hidden when the straight line from the eye
//     to it passes through the hand's solid. FROM ABOVE: a point is under the hand when the upright line through
//     it does.
// The bar (the lead's B1865, 3, Dec 6, 2026: "the reading that binds is from the player's eyes. Bar: at rest, both
// hands, the four seeds, 0 of the card's 1014 face points hidden"): on no tick on which a hand rests is any point
// of the card's face hidden from his eyes by it, or under it. Both hands.
//
// THE FACE AS IT IS DRAWN (the lead's B1978, 3, Dec 6, 2026: "The row reads the face as it is drawn. If the card is
// drawn with corners of 6 mm, a point outside that outline is no point of the card's face ... the hands' builder
// cuts his row's points to the outline made from that same number, read from the shop's code, and prints how many
// points the cut takes away. The table's flatHalf stays a rectangle"). The grid is laid over the table's rectangle
// as before; where this tree's shop names the radius its plate is made from (src/shop/draw3d.ts,
// HOUSE_CARD_CORNER_M, the shop's d7d4719c) a point is a point of the face only where the shop's own reading says
// so (onHouseCardPlate, with that number), and the row prints the radius and the points cut. On a tree whose shop
// names no radius nothing is cut and the row says so. The bar is unchanged: 0 hidden, 0 under.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { HandSide, Vec3 } from "../src/core/world";
import { rot } from "../src/hands/math";
import { HAND, jointPlace, jointsOf } from "../src/hands/skeleton";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
/** A wrist stands still when it moves less than this in a tick, mm. */
const STILL_MM = 0.01;
/** A hand rests when its wrist has stood still this many ticks. */
const REST_TICKS = 30;
/** The points of the card's face are this far apart, metres. */
const GRID_M = 0.005;

type Rod = { a: Vec3; b: Vec3; r: number };
const sub3 = (a: Vec3, b: Vec3): Vec3 => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];
const dot3 = (a: Vec3, b: Vec3): number =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** The least distance between the segments p1-q1 and p2-q2, metres. */
const segSeg = (p1: Vec3, q1: Vec3, p2: Vec3, q2: Vec3): number => {
  const d1 = sub3(q1, p1);
  const d2 = sub3(q2, p2);
  const r = sub3(p1, p2);
  const a = dot3(d1, d1);
  const e = dot3(d2, d2);
  const f = dot3(d2, r);
  let s = 0;
  let t = 0;
  if (a > 1e-12 && e > 1e-12) {
    const b = dot3(d1, d2);
    const c = dot3(d1, r);
    const den = a * e - b * b;
    s = den > 1e-12 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0;
    t = (b * s + f) / e;
    if (t < 0) {
      t = 0;
      s = Math.min(1, Math.max(0, -c / a));
    } else if (t > 1) {
      t = 1;
      s = Math.min(1, Math.max(0, (b - c) / a));
    }
  } else if (a > 1e-12) s = Math.min(1, Math.max(0, -dot3(d1, r) / a));
  else if (e > 1e-12) t = Math.min(1, Math.max(0, f / e));
  const x: Vec3 = [
    p1[0] + d1[0] * s - p2[0] - d2[0] * t,
    p1[1] + d1[1] * s - p2[1] - d2[1] * t,
    p1[2] + d1[2] * s - p2[2] - d2[2] * t,
  ];
  return Math.hypot(x[0], x[1], x[2]);
};
/** The hand's solid: the wrist's ball, and the rods of the palm, the fingers and the thumb. */
const solidOf = (joints: number[]): Rod[] => {
  const j = (i: number) => jointPlace(joints, i);
  const rods: Rod[] = [{ a: j(0), b: j(0), r: HAND.wristRadius }];
  rods.push({ a: j(0), b: j(1), r: HAND.knuckleRadius });
  for (let i = 1; i < 4; i++)
    rods.push({ a: j(i), b: j(i + 1), r: HAND.tipRadius });
  for (let f = 0; f < 4; f++) {
    const at = 5 + f * 5;
    rods.push({ a: j(0), b: j(at), r: HAND.knuckleRadius });
    rods.push({ a: j(at), b: j(at + 1), r: HAND.knuckleRadius });
    for (let i = 1; i < 4; i++)
      rods.push({ a: j(at + i), b: j(at + i + 1), r: HAND.tipRadius });
  }
  return rods;
};

describe("the buy card is not hidden by his resting hands (the lead's B1722, 3; B1865, 3)", () => {
  it(
    "at every tick of hand.whole on seeds 1987, 2, 5 and 9 on which a hand rests and the house card lies on the table, no point of the card's face is hidden from his eyes by that hand, or under it",
    { timeout: 600_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const shop = (await import("../src/shop/draw3d")) as unknown as {
        HOUSE_CARD_CORNER_M?: number;
        onHouseCardPlate?: (x: number, z: number, r?: number) => boolean;
      };
      const cornerM =
        typeof shop.HOUSE_CARD_CORNER_M === "number" &&
        typeof shop.onHouseCardPlate === "function"
          ? shop.HOUSE_CARD_CORNER_M
          : null;
      /** Whether a point of the table's rectangle, in the card's own plane, is a point of the face as drawn. */
      const onFace = (u: number, v: number): boolean =>
        cornerM === null ||
        // (a hair inside, so a point on the rectangle's own edge is not lost to the last bit of a sum)
        shop.onHouseCardPlate!(u * (1 - 1e-9), v * (1 - 1e-9), cornerM);
      let cutSaid = false;
      for (const seed of SEEDS) {
        const night = startNight({ preset: "hand.whole", seed });
        const w = night.engine.world;
        const was: Record<HandSide, Vec3 | null> = { left: null, right: null };
        const still: Record<HandSide, number> = { left: 0, right: 0 };
        const row = () => ({
          rests: 0,
          hidTicks: 0,
          underTicks: 0,
          first: 0,
          last: 0,
          hidMost: 0,
          underMost: 0,
          points: 0,
          at: "",
        });
        const rows: Record<HandSide, ReturnType<typeof row>> = {
          left: row(),
          right: row(),
        };
        // (a hand at rest stands as it stood: one reading for each standing of the hand, the card and the eye)
        const readings = new Map<
          string,
          { hid: number; under: number; points: number; cut: number }
        >();
        let lies = 0;
        for (let t = 1; t <= TICKS; t++) {
          night.engine.step(1);
          const card = tablePort
            .all(w)
            .find((o) => o.kind === "house_card" && o.where === "table");
          if (card) lies++;
          for (const side of SIDES) {
            const hand = w.hands[side];
            const p = hand.wrist.p;
            const moved = was[side]
              ? Math.hypot(
                  p[0] - was[side]![0],
                  p[1] - was[side]![1],
                  p[2] - was[side]![2],
                ) * 1000
              : Infinity;
            was[side] = [p[0], p[1], p[2]];
            still[side] =
              hand.holds === null && moved < STILL_MM ? still[side] + 1 : 0;
            if (!card || !card.flatHalf || still[side] < REST_TICKS) continue;
            const eye = w.hands.head.p;
            const key = JSON.stringify([
              side,
              hand.wrist.p,
              hand.wrist.q,
              hand.pinch,
              hand.curl,
              card.p,
              card.q,
              eye,
            ]);
            let got = readings.get(key);
            if (!got) {
              const rods = solidOf(
                jointsOf(side, hand.wrist, hand.pinch, hand.curl),
              );
              const ax = rot(card.q, [1, 0, 0]);
              const az = rot(card.q, [0, 0, 1]);
              const top = card.p[1] + card.halfHeight;
              let hid = 0;
              let under = 0;
              let points = 0;
              let cut = 0;
              const nu = Math.round((2 * card.flatHalf[0]) / GRID_M);
              const nv = Math.round((2 * card.flatHalf[1]) / GRID_M);
              for (let iu = 0; iu <= nu; iu++)
                for (let iv = 0; iv <= nv; iv++) {
                  const u =
                    -card.flatHalf[0] + (2 * card.flatHalf[0] * iu) / nu;
                  const v =
                    -card.flatHalf[1] + (2 * card.flatHalf[1] * iv) / nv;
                  if (!onFace(u, v)) {
                    cut++;
                    continue;
                  }
                  const at: Vec3 = [
                    card.p[0] + ax[0] * u + az[0] * v,
                    top,
                    card.p[2] + ax[2] * u + az[2] * v,
                  ];
                  const up: Vec3 = [at[0], at[1] + 1, at[2]];
                  points++;
                  if (rods.some((r) => segSeg(eye, at, r.a, r.b) < r.r)) hid++;
                  if (rods.some((r) => segSeg(up, at, r.a, r.b) < r.r)) under++;
                }
              got = { hid, under, points, cut };
              readings.set(key, got);
              if (!cutSaid) {
                cutSaid = true;
                console.log(
                  cornerM === null
                    ? `[buycard] this tree's shop names no corner radius (src/shop/draw3d.ts, HOUSE_CARD_CORNER_M): no point is cut, ${points} points over the table's rectangle ${(2000 * card.flatHalf[0]).toFixed(1)} by ${(2000 * card.flatHalf[1]).toFixed(1)} mm`
                    : `[buycard] the shop's corner radius ${(cornerM * 1000).toFixed(1)} mm (src/shop/draw3d.ts, HOUSE_CARD_CORNER_M): the cut to the face as drawn takes away ${cut} of ${points + cut} points of the table's rectangle ${(2000 * card.flatHalf[0]).toFixed(1)} by ${(2000 * card.flatHalf[1]).toFixed(1)} mm; ${points} remain`,
                );
              }
            }
            const r = rows[side];
            r.rests++;
            r.points = got.points;
            if (got.hid > 0) r.hidTicks++;
            if (got.under > 0) r.underTicks++;
            if (got.hid > 0 || got.under > 0) {
              if (r.first === 0) r.first = t;
              r.last = t;
            }
            if (got.hid > r.hidMost || r.at === "") {
              r.hidMost = Math.max(r.hidMost, got.hid);
              r.at = `tick ${t}, the card at (${card.p[0].toFixed(4)}, ${card.p[2].toFixed(4)}), the wrist at (${p[0].toFixed(4)}, ${p[1].toFixed(4)}, ${p[2].toFixed(4)}), the eye at (${eye[0].toFixed(3)}, ${eye[1].toFixed(3)}, ${eye[2].toFixed(3)})`;
            }
            r.underMost = Math.max(r.underMost, got.under);
          }
        }
        for (const side of SIDES) {
          const r = rows[side];
          console.log(
            `[buycard] seed ${seed}: the ${side} hand rests on ${r.rests} ticks while the card lies on the table (${lies} of ${TICKS}); hides some of the card's face from his eyes on ${r.hidTicks} of them, at the most ${r.hidMost} of ${r.points} points (${r.points > 0 ? ((100 * r.hidMost) / r.points).toFixed(1) : "0"}%); stands over it on ${r.underTicks}, at the most ${r.underMost} points${r.first > 0 ? `; ticks ${r.first} to ${r.last}` : ""}; ${r.at}`,
          );
        }
        for (const side of SIDES) {
          const r = rows[side];
          expect
            .soft(
              r.rests,
              `seed ${seed}: ticks on which the ${side} hand rests while the card lies on the table (the row reads something)`,
            )
            .toBeGreaterThan(0);
          expect
            .soft(
              r.hidTicks,
              `seed ${seed}: ticks on which the resting ${side} hand hides some of the house card's face from his eyes (at the most ${r.hidMost} of ${r.points} points)`,
            )
            .toBe(0);
          expect
            .soft(
              r.underTicks,
              `seed ${seed}: ticks on which the resting ${side} hand stands over the house card, seen from above`,
            )
            .toBe(0);
        }
      }
    },
  );
});
