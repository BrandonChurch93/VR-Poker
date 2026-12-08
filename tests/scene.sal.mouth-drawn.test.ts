// B3051 (the lead, Dec 7, 2026, 6:33 PM MT): A MOUTH POINT AS DRAWN, FOR THE GRAB OF HIS CIGAR.
//
// The shop's grab of Sal's cigar (hands.grab.cigar.sal; tests/shop.by-hands.test.ts) is aimed at
// world.men.Sal.mouth + 0.05 m in z. That slice is the stand-in puppet's mouth (src/scenes/sal/puppet/system.ts),
// which is not where the built man's mouth is drawn: MEASURED by the shop's builder at tick 30 of night.later,
// seed 1987, it stands inside the drawn head; MEASURED here before the mend (this file's first run, both tiers the
// same to 0.1 mm, ticks 0 to 3,000 of night.later, seed 1987) that aim stood 34.7 to 332.9 mm from the drawn
// cigar's near end.
//
// THE MEND: world.men.Sal.headDrawn.mouth (and headDrawn.next.mouth for a system that steps before the men):
// where the near end of his cigar sits in his lips, in the room, metres. It is the slice's p and q and one made
// number (headsteps.json `cigarRootOwn`: the cigar's near end in the head bone's axes at the pose places.json
// is read at), so it is carried by the head as a fixed point of it.
//
// WHAT IT LEAVES OUT: the lips' ride. In his mouth the cigar rides the lips by the face's shapes (the head file's
// `rideM`, src/faces/head.ts), and the system's sum holds no shapes on most ticks. So while he says a line the
// drawn cigar's near end leaves the point; the last row prints how far, with no bar.
//
// THE ROWS (both tiers, drawn as the game draws: the face smooth; the slice as the world holds it):
//   1. the grab's aim within 10 mm of the drawn cigar's near end at rest and with his head turned to each side
//      man (B3051's words). "At rest" and "turned" are read from his own state: the cigar in his mouth, no line
//      of his being said, his look a second or more old (the faces turn his head in 0.6 s); at rest the drawn
//      face's head yaw under 0.02 rad, turned where the point he looks at is within 0.3 m of that man's head;
//   2. `next.mouth` is the `mouth` of the tick after on every tick his state did not change (the wrapper's rule);
//   3. a reading, no bar: every tick the cigar is in his mouth, how far the aim stands from its near end, and
//      how much of that is the lips' ride alone.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import {
  makeWorldTake,
  worldAt as takeWorldAt,
  type WorldTake,
} from "../src/capture/worldtake";
import { withSalHeadDrawn } from "../src/scenes/sal/built/headdrawn";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal } from "../src/scenes/sal/built/man";
import { cigarRootOf, cigarTipNow } from "../src/scenes/sal/built/measure";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

/** A take's world with Sal's read laid on it: a take holds what the night wrote, and the read is not written. */
const worldAt = (take: WorldTake, t: number) =>
  withSalHeadDrawn(takeWorldAt(take, t), t);

const TICKS = 3000;
const SEEDS = [1987, 2] as const;
const AIM_WITHIN_M = 0.01;
const REST_YAW_RAD = 0.02;
const LOOK_AT_WITHIN_M = 0.3;
const LOOK_OLD_TICKS = 60;
const mm = (m: number): string => (m * 1000).toFixed(1);
const far3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

type World = ReturnType<typeof worldAt>;
/**
 * The grab's aim: the mouth point as drawn where it is written; where it is not, the aim the shop's row has
 * today (the stand-in's mouth + 0.05 m in z), so that this row is seen failing before the mend.
 */
const aimOf = (world: World): Vec3 => {
  const drawn = (world.men.Sal.headDrawn as { mouth?: Vec3 } | undefined)
    ?.mouth;
  if (drawn) return drawn;
  const m = world.men.Sal.mouth!;
  return [m[0], m[1], m[2] + 0.05];
};
interface Pose {
  ticks: number;
  far: number;
  farTick: number;
  over: number;
}
const pose = (): Pose => ({ ticks: 0, far: 0, farTick: 0, over: 0 });
const take = (p: Pose, d: number, t: number): void => {
  p.ticks++;
  if (d > p.far) [p.far, p.farTick] = [d, t];
  if (d > AIM_WITHIN_M) p.over++;
};
const said = (p: Pose): string =>
  `${p.ticks} ticks, most ${mm(p.far)} mm (tick ${p.farTick}), over ${AIM_WITHIN_M * 1000} mm on ${p.over}`;

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))(
  "B3051: the grab's aim at Sal's cigar stands at the drawn cigar's near end (night.later, ticks 0 to 3,000)",
  () => {
    for (const tier of ["rough", "film"] as const) {
      for (const seed of SEEDS) {
        it(`${tier}, seed ${seed}: within 10 mm at rest and with his head turned to each side man; next.mouth is the mouth of the tick after; the whole stretch read with no bar`, async () => {
          await readTheList();
          const night = makeWorldTake({
            preset: "night.later",
            seed,
            ticks: TICKS + 2,
          });
          const man = await joinFromDisk(tier);
          try {
            // The game's draw.
            man.stepped = false;
            // placesOf leaves him at the pose the near end is read at.
            placesOf(man, { body: "", head: "" });
            const root = cigarRootOf(man.head)!;
            seatSal(man, config);
            const rest = pose();
            const toVince = pose();
            const toDonnie = pose();
            const all = pose();
            let ride = 0;
            let rideTick = 0;
            let inHand = 0;
            let nextOff = 0;
            let nextOffTick = 0;
            let nextRead = 0;
            let before: { next?: Vec3; words: string } | null = null;
            const own0 = new THREE.Vector3();
            const own = new THREE.Vector3();
            const scale = new THREE.Vector3();
            for (let t = 0; t <= TICKS; t++) {
              const world = worldAt(night, t);
              const shown = man.drawAt(world, t);
              man.root.updateMatrixWorld(true);
              const S = world.men.Sal;
              const head = S.headDrawn as
                { mouth?: Vec3; next?: { mouth?: Vec3 } } | undefined;
              // 2. the tick before's next.mouth against this tick's mouth, where his state stood.
              const {
                head: _h,
                mouth: _m,
                handL: _l,
                handR: _r,
                headDrawn: _d,
                playerAt: _p,
                inbox: _i,
                ...words
              } = S as unknown as Record<string, unknown>;
              const now = JSON.stringify(words);
              if (before?.next && head?.mouth && before.words === now) {
                nextRead++;
                const d = far3(before.next, head.mouth);
                if (d > nextOff) [nextOff, nextOffTick] = [d, t];
              }
              before = { next: head?.next?.mouth, words: now };
              if (shown.cigar !== "head") {
                inHand++;
                continue;
              }
              const drawn = cigarTipNow(man.head, root);
              const d = far3(aimOf(world), drawn);
              take(all, d, t);
              // The lips' ride alone: the near end in the drawn head's own axes against tick 0's.
              man.head.root.worldToLocal(own.set(drawn[0], drawn[1], drawn[2]));
              if (t === 0) own0.copy(own);
              const r =
                own.distanceTo(own0) * man.head.root.getWorldScale(scale).x;
              if (r > ride) [ride, rideTick] = [r, t];
              // 1. the three poses, read from his own state.
              if (t <= S.lineUntil || t - S.lookSince < LOOK_OLD_TICKS)
                continue;
              if (far3(S.lookPoint, world.men.Vince.head!) <= LOOK_AT_WITHIN_M)
                take(toVince, d, t);
              else if (
                far3(S.lookPoint, world.men.Donnie.head!) <= LOOK_AT_WITHIN_M
              )
                take(toDonnie, d, t);
              else if (Math.abs(shown.face.head.yaw) < REST_YAW_RAD)
                take(rest, d, t);
            }
            console.log(
              `B3051 ${tier}, seed ${seed}: the grab's aim from the drawn cigar's near end: at rest ${said(rest)}; turned to Vince ${said(toVince)}; turned to Donnie ${said(toDonnie)}. READING, no bar: every tick the cigar is in his mouth ${said(all)}; the lips' ride alone most ${mm(ride)} mm (tick ${rideTick}); the cigar in a hand on ${inHand} ticks (not read). next.mouth against the mouth of the tick after, on ${nextRead} ticks his state stood: most ${mm(nextOff)} mm (tick ${nextOffTick})`,
            );
            for (const [name, p] of [
              ["at rest", rest],
              ["turned to Vince", toVince],
              ["turned to Donnie", toDonnie],
            ] as const) {
              expect(
                p.ticks,
                `${tier}: ticks ${name} in the stretch`,
              ).toBeGreaterThan(0);
              expect(
                p.over,
                `${tier}, ${name}: ticks the grab's aim is over ${AIM_WITHIN_M * 1000} mm from the drawn cigar's near end (most ${mm(p.far)} mm at tick ${p.farTick})`,
              ).toBe(0);
            }
            expect(
              nextRead,
              `${tier}: ticks next.mouth was read on`,
            ).toBeGreaterThan(TICKS / 2);
            expect(
              nextOff,
              `${tier}: next.mouth from the mouth of the tick after (tick ${nextOffTick}), metres`,
            ).toBeLessThanOrEqual(1e-6);
          } finally {
            man.dispose();
          }
        }, 300_000);
      }
    }
  },
);
