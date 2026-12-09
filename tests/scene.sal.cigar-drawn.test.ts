// WHERE SAL'S CIGAR IS DRAWN, AND WHETHER IT IS AT HIS MOUTH (the lead's B3208 (2), Dec 7, 2026).
//
// The shop hears a hand closed near world.men.Sal.headDrawn.mouth as a hold of his cigar. `mouth` stays at his
// mouth while the cigar is in his own hand (a puff, a sip), so a hand closed at an empty mouth was heard as a hold
// (STATED by the shop's builder: night.later seed 1987, the cigar out from tick 2128, sal.action.sip.2 from its
// step 14 up to its step 59; hands.grab.cigar.sal raised on tick 2179).
//
// THE READ: world.men.Sal.headDrawn.cigar = { p, atMouth }. `atMouth`: the cigar is drawn in his mouth (the
// drawer says "head"). `p`: the cigar's near end as it is drawn, room space, metres: `mouth` while it is in his
// mouth; in his hand the near end as the pose of his performance's step carries it (headsteps.json `cigarHeld`).
//
// THE ROWS (night.later, ticks 0 to 3,000, the game's draw, both tiers):
//   1. on seed 1987 from tick 2128 the cigar is in his own hand and the read says so (B3208 (2)'s words): on
//      every tick from 2128 on which the drawer says the cigar is in a hand, atMouth is false; and there is such
//      a tick at 2128.
//   2. on every tick of the stretch, seeds 1987, 2 and 3: atMouth is true where the drawer says "head" and false
//      where it says a hand.
//   3. where atMouth is true, p is `mouth` itself.
//   4. a live night (the read laid by his system, not a take's): the same field, false on a tick of that stretch
//      and true on tick 100.
//   5. a reading, no bar: while it is in a hand, how far p stands from the drawn cigar's near end (the most, the
//      mean, the tick), apart for the ticks the drawer glides it between hand and mouth.
//
// SEEN RED on 275d0563 at 11:36 PM MT, Dec 7, 2026 (the field not there): the read left out on 3,001 of 3,001
// ticks; on seed 1987 the drawer had the cigar in a hand on 225 ticks (2124 to 2303 and 2956 to 3000), 221 of them
// from tick 2128, and the read said so on none.
// MEASURED with the field (11:37 PM MT, both tiers): atMouth wrong on 0 ticks of seeds 1987, 2 and 3; in his hand
// p stood at the most 0.8 mm from the drawn near end (seed 1987, 225 ticks, mean 0.5 mm; seed 3, 128 ticks, 0.7
// mm). Seed 2 has no tick with the cigar in a hand in the stretch. No tick of the three nights has the glide: its
// way is NOT MEASURED.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import {
  makeWorldTake,
  startNight,
  worldAt as takeWorldAt,
  type WorldTake,
} from "../src/capture/worldtake";
import { withSalHeadDrawn } from "../src/scenes/sal/built/headdrawn";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal } from "../src/scenes/sal/built/man";
import { cigarRootOf, cigarTipNow } from "../src/scenes/sal/built/measure";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

const worldAt = (take: WorldTake, t: number) =>
  withSalHeadDrawn(takeWorldAt(take, t), t);

const TICKS = 3000;
const SEEDS = [1987, 2, 3] as const;
/** B3208 (2): the tick the shop's builder names, seed 1987. */
const OUT_FROM_TICK = 2128;
const mm = (m: number): string => (m * 1000).toFixed(1);
const far3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
type CigarRead = { p: Vec3; atMouth: boolean };
interface Far {
  ticks: number;
  far: number;
  farTick: number;
  sum: number;
}
const farOf = (): Far => ({ ticks: 0, far: 0, farTick: -1, sum: 0 });
const take = (f: Far, d: number, t: number): void => {
  f.ticks++;
  f.sum += d;
  if (d > f.far) [f.far, f.farTick] = [d, t];
};
const said = (f: Far): string =>
  f.ticks === 0
    ? "0 ticks"
    : `${f.ticks} ticks, most ${mm(f.far)} mm (tick ${f.farTick}), mean ${mm(f.sum / f.ticks)} mm`;

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))(
  "B3208 (2): world.men.Sal.headDrawn.cigar says where Sal's cigar is drawn and whether it is at his mouth (night.later, ticks 0 to 3,000)",
  () => {
    for (const tier of ["rough", "film"] as const) {
      for (const seed of SEEDS) {
        it(`${tier}, seed ${seed}: atMouth is what the drawer draws on every tick; p is the mouth where it is there; in his hand p is read against the drawn near end`, async () => {
          await readTheList();
          const night = makeWorldTake({
            preset: "night.later",
            seed,
            ticks: TICKS + 2,
          });
          const man = await joinFromDisk(tier);
          try {
            man.stepped = false;
            placesOf(man, { body: "", head: "" });
            const root = cigarRootOf(man.head)!;
            seatSal(man, config);
            let none = 0;
            let wrong = 0;
            let wrongTick = -1;
            let inHand = 0;
            let firstInHand = -1;
            let saidInHandFrom = 0;
            let notSaidFrom = 0;
            let offMouth = 0;
            const held = farOf();
            const glide = farOf();
            const stretches: string[] = [];
            let open = -1;
            for (let t = 0; t <= TICKS; t++) {
              const world = worldAt(night, t);
              const shown = man.drawAt(world, t);
              man.root.updateMatrixWorld(true);
              const S = world.men.Sal;
              const head = S.headDrawn as
                { mouth?: Vec3; cigar?: CigarRead } | undefined;
              const drawnInHand = shown.cigar !== "head";
              if (drawnInHand && open < 0) open = t;
              if (!drawnInHand && open >= 0) {
                stretches.push(`${open} to ${t - 1}`);
                open = -1;
              }
              if (drawnInHand) {
                inHand++;
                if (firstInHand < 0) firstInHand = t;
              }
              const read = head?.cigar;
              if (!read) {
                none++;
                if (drawnInHand && t >= OUT_FROM_TICK) notSaidFrom++;
                continue;
              }
              if (read.atMouth === drawnInHand) {
                wrong++;
                if (wrongTick < 0) wrongTick = t;
              }
              if (drawnInHand && t >= OUT_FROM_TICK) {
                if (read.atMouth) notSaidFrom++;
                else saidInHandFrom++;
              }
              if (read.atMouth) {
                if (!head?.mouth || far3(read.p, head.mouth) > 1e-9) offMouth++;
                continue;
              }
              const drawn = cigarTipNow(man.head, root);
              // The drawer's own word for a glide: the pose he is posed from holds no cigar in a hand.
              const row = man.cigar[shown.now.name];
              const gliding = !(
                shown.now.as === "PLAYS" &&
                row &&
                shown.now.step >= row.out &&
                shown.now.step < row.back
              );
              take(gliding ? glide : held, far3(read.p, drawn), t);
            }
            if (open >= 0) stretches.push(`${open} to ${TICKS}`);
            console.log(
              `B3208 (2) ${tier}, seed ${seed}: the drawer has the cigar in a hand on ${inHand} of ${TICKS + 1} ticks (${stretches.join("; ") || "none"}). The read: left out on ${none} ticks; atMouth against the drawer wrong on ${wrong}${wrong ? ` (first tick ${wrongTick})` : ""}; p off the mouth while atMouth on ${offMouth}. READING, no bar: p from the drawn cigar's near end in his hand: ${said(held)}; on the glide between hand and mouth: ${said(glide)}`,
            );
            if (seed === 1987) {
              expect(
                saidInHandFrom + notSaidFrom,
                `${tier}: ticks from ${OUT_FROM_TICK} the drawer has the cigar in a hand`,
              ).toBeGreaterThan(0);
              expect(
                notSaidFrom,
                `${tier}: ticks from ${OUT_FROM_TICK} the cigar is drawn in his hand and the read does not say so (it says so on ${saidInHandFrom})`,
              ).toBe(0);
            }
            expect(none, `${tier}: ticks the read is left out`).toBe(0);
            expect(
              wrong,
              `${tier}: ticks atMouth is not what the drawer draws (first tick ${wrongTick})`,
            ).toBe(0);
            expect(
              offMouth,
              `${tier}: ticks p is not the mouth while atMouth`,
            ).toBe(0);
          } finally {
            man.dispose();
          }
        }, 300_000);
      }
    }
  },
);

describe("B3208 (2): the field on a live night (night.later, seed 1987)", () => {
  it("the read his system lays says the cigar is at his mouth on tick 100 and in his hand on tick 2200", async () => {
    await readTheList();
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    const readNow = (): CigarRead | undefined =>
      (world.men.Sal.headDrawn as { cigar?: CigarRead } | undefined)?.cigar;
    night.engine.step(100);
    const early = readNow();
    const mouth = world.men.Sal.headDrawn?.mouth;
    night.engine.step(2100);
    const late = readNow();
    const lateMouth = world.men.Sal.headDrawn?.mouth;
    expect(early?.atMouth, "tick 100: atMouth").toBe(true);
    expect(
      early && mouth && far3(early.p, mouth),
      "tick 100: p is the mouth",
    ).toBe(0);
    expect(late?.atMouth, "tick 2200: atMouth").toBe(false);
    expect(
      late && lateMouth ? far3(late.p, lateMouth) : 0,
      "tick 2200: p stands off his mouth, metres",
    ).toBeGreaterThan(0.05);
  }, 120_000);
});
