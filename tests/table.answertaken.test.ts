/**
 * THE LET-GO TAKES EVERY PLACE THE CALL ANSWERS (the lead's B1849 (2), Dec 6, 2026: "the no-margin call reads
 * stacks and piles as standing for a thing that is not flat, so every place it answers is a place the let-go
 * takes. Row first in the table's own tests, committed failing: for each thing that is not flat which the call
 * serves, asked over the felt on seeds 1987, 2, 5 and 9 with the men's stacks and the pile as they stand, the
 * let-go takes every answered place (0 refused).").
 *
 * The cause, MEASURED by the hands' builder (3:10 PM MT): the keys sent to (0.44, 0) were answered
 * (0.3790, -0.0010) by the call with three arguments, 34.1 to 39.8 mm from the axes of seven of Donnie's stacks
 * (the keys' radius 45 mm); let go, they went home, 794.64 mm from the answer.
 *
 * What is read here, on each seed: the table is set up, the hand is dealt, each man pushes three stacks and
 * the table steps until they lie. Then each thing of the player's that is not flat (his glass, the bottle, the
 * keys, the ashtray, the lighter, a die, his roll) is taken in the right hand and the call is asked, with three
 * arguments, at each place of a grid over the felt (110 mm apart, 40 mm inside the felt's edge). At each
 * answered place (each read once) the hand holds the thing still with its middle over the place, its underside
 * LOW_M over the felt, and lets it go; the table steps until the thing lies at rest.
 *   REFUSED: it lies farther than TAKEN_M (10 mm, the bar of the hands' rows) across the felt from the
 *   answered place.
 *   IN A PILE: it lies at the place with its outline over the outline of a stack or a pile (a flat thing whose
 *   top is LET_GO.pileM or more over the felt), or of a thing that stands. A hand may set a thing down so (the
 *   let-go does not count a thing against what the hand held it inside), but no slide reaches such a place:
 *   MEASURED with the table's restOfLetGo, the keys let go from (0.1227, 0.774, 0.1995) toward (0.3790,
 *   -0.0010) with the dice out of the way fly and lie at 0.4 to 1.0 m/s (short of the place) and go home at
 *   1.2 m/s and over with Donnie's stacks there; with his stacks off the table they fly at every speed.
 * (A reading of the sending itself, by a search of this file's own over starts and speeds, was tried and is
 * not kept: on free felt the search lay 11 to 17 mm from places it should have reached, so it judged the
 * search. The sending is judged by the hands' rows on a merge of both tips, B1849, 5.)
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import { HAND, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, LET_GO, freePlaceNear, footprintOf, gapBetween, halfOf, isFlat, isLow, kindOf, pushToPot, thingById, system } from "../src/scenes/table";

const clock = clockNumbers();
const SEEDS = [1987, 2, 5, 9];
const IDS = ["glass.You", "whiskey_bottle", "keys", "ashtray", "lighter", "dice.0", "roll.You.0"];
/** A thing that lies farther than this from the answered place, across the felt, was refused it, metres. */
const TAKEN_M = 0.01;
/** The thing's underside over the felt as the hand lets it go, metres. */
const LOW_M = 0.005;
const GRID_M = 0.11;
const mm = (m: number) => (m * 1000).toFixed(1);

const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const Q: Quat = [0, 0, 0, 1];
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null) => {
  const turned = turn(Q, HAND.gripOffset);
  world.hands[side].wrist = { p: [grip[0] - turned[0], grip[1] - turned[1], grip[2] - turned[2]], q: Q };
  world.hands[side].holds = holds;
};
/** Half of how tall a thing is as it is turned, from its eight corners. */
const halfTall = (t: Thing): number => {
  const [w, h, d] = kindOf(t.kind).size;
  let most = 0;
  for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) most = Math.max(most, Math.abs(turn(t.q, [sx * w, sy * h, sz * d])[1]));
  return most;
};
const setUp = (seed: number) => {
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  step(5);
  const deck = deckCards(world.things).reverse().map(cardOfThing);
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((k) => deck[k * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
  step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
  for (const man of SEAT_NAMES as readonly SeatName[]) if (man !== "You") pushToPot(world.things, man, 3, tick, clock);
  step(120);
  return { world, things: world.things, step };
};
const GRID: [number, number][] = [];
for (let x = -0.44; x <= 0.4401; x += GRID_M) for (let z = -0.44; z <= 0.4401; z += GRID_M) if (Math.hypot(x, z) <= TABLE.feltRadius - 0.04) GRID.push([x, z]);

describe("the let-go takes every place the call answers (the lead's B1849, 2)", () => {
  for (const seed of SEEDS)
    it(`seed ${seed}: each thing that is not flat, let go at each place the three-argument call answers over the felt, lies there and in no pile (0 refused, 0 in a pile)`, () => {
      const n = setUp(seed);
      const refused: string[] = [];
      const said: string[] = [];
      for (const id of IDS) {
        const t = thingById(n.things, id)!;
        expect(t, `${id} is on the table`).toBeTruthy();
        const hold = (at: readonly [number, number]) => {
          let grip: Vec3 = [at[0], TABLE.feltY + 0.1, at[1]];
          for (let i = 0; i < 3; i++) {
            setHand(n.world, "right", grip, id);
            n.step(i === 0 ? 3 : 1);
            grip = [grip[0] + at[0] - t.p[0], grip[1] + (TABLE.feltY + LOW_M + halfTall(t)) - t.p[1], grip[2] + at[1] - t.p[2]];
          }
          setHand(n.world, "right", grip, id);
          n.step(8);
        };
        // asked with the thing in the hand, over the felt's middle; each answered place read once
        hold([0, 0.25]);
        expect(t.heldBy, `${id} is in his hand`).toBe("right");
        const answers = new Map<string, { at: [number, number]; asked: [number, number] }>();
        let none = 0;
        for (const asked of GRID) {
          const a = freePlaceNear(n.things, id, asked);
          if (!a) none++;
          else answers.set(`${a[0].toFixed(4)},${a[1].toFixed(4)}`, { at: a, asked });
        }
        let worst = 0;
        let bad = 0;
        let inPile = 0;
        for (const { at, asked } of answers.values()) {
          hold(at);
          const over = Math.hypot(t.p[0] - at[0], t.p[2] - at[1]);
          expect(over, `${id}: its middle from the answered place as the hand holds it, metres`).toBeLessThan(0.001);
          const grip = n.world.hands.right.wrist.p;
          const off = turn(Q, HAND.gripOffset);
          setHand(n.world, "right", [grip[0] + off[0], grip[1] + off[1], grip[2] + off[2]], null);
          let ticks = 0;
          for (; ticks < 900; ticks++) {
            n.step();
            if (ticks > 2 && t.where === "table" && t.asleep && t.data.path !== true && t.data.goWay === undefined) break;
          }
          const far = Math.hypot(t.p[0] - at[0], t.p[2] - at[1]);
          worst = Math.max(worst, far);
          if (far > TAKEN_M) {
            bad++;
            refused.push(`${id} REFUSED, asked (${asked[0].toFixed(2)}, ${asked[1].toFixed(2)}) answered (${at[0].toFixed(4)}, ${at[1].toFixed(4)}) lies ${mm(far)} mm from it at (${t.p[0].toFixed(4)}, ${t.p[2].toFixed(4)}) after ${ticks} ticks`);
          } else {
            // where it lies: over no stack's or pile's outline, and no standing thing's
            const mine = footprintOf(t);
            for (const g of n.things.list) {
              if (!g || g === t || g.where !== "table" || g.heldBy !== null || isLow(g.kind)) continue;
              if (isFlat(g) && g.p[1] + halfOf(g) - TABLE.feltY < LET_GO.pileM) continue;
              if (gapBetween(mine, footprintOf(g)) > 0) continue;
              inPile++;
              refused.push(`${id} IN A PILE, asked (${asked[0].toFixed(2)}, ${asked[1].toFixed(2)}) answered (${at[0].toFixed(4)}, ${at[1].toFixed(4)}) lies there over the outline of ${g.id} at (${g.p[0].toFixed(4)}, ${g.p[2].toFixed(4)})`);
              break;
            }
          }
        }
        said.push(`${id}: ${GRID.length} asked, ${none} with no answer, ${answers.size} answered places, ${bad} refused (the farthest it lay from an answer ${mm(worst)} mm), ${inPile} in a pile`);
      }
      console.log(`MEASURED seed ${seed} (Node; Headset: UNKNOWN):\n${said.join("\n")}${refused.length ? `\nNOT TAKEN ${refused.length}, the first 12:\n${refused.slice(0, 12).join("\n")}` : ""}`);
      expect(refused.length, `answered places the let-go did not take: ${refused.slice(0, 4).join("; ")}`).toBe(0);
    });
});
