// B2923 (3), B2940 (1): world.men.Sal.headDrawn STANDS WHERE HIS HEAD IS DRAWN.
//
// The hands' head ball, the shop's touch zones and the table's solid aim at Sal's head. The slice they had,
// world.men.Sal.head, is the stand-in puppet's head (src/scenes/sal/puppet/system.ts, places()), which is not
// the pose the built man is drawn with. MEASURED before the mend (this file's first form, on both tiers the
// same to 0.1 mm): over ticks 1 to 400 of night.later, seed 1987, it lay a mean 185.7 mm from the drawn head's
// middle, 328.2 mm at the most (tick 324), over 30 mm on 400 of 400 ticks, and moved 388.4 mm in one tick
// (tick 296) where the drawn head's largest move was 51.8 mm (tick 320).
//
// THE MEND (the lead's default, B2940 (1); the form, B2948): a second slice, world.men.Sal.headDrawn
// { p, q, halfM, radiusM }, written on
// every tick by Sal's own system from src/scenes/sal/built/headdrawn.ts; the old slice is left as it is.
//
// THE DRAWN HEAD'S MIDDLE (B2948): the middle of the box of the drawn head's skin, the neck's skirt left out, in
// the head's own axes (read on the tier that is drawn, at the home pose with the still face), carried by the head's
// root as the built man is drawn on that tick. The old slice's row keeps the middle it was measured against
// (places.json, head.centre), so its numbers stay the record's.
//
// THE GAME'S PAGE DRAWS THE FACE SMOOTH (src/scenes/sal/built/index.ts: `stepped` false; nothing in src sets it),
// so the slice is summed smooth. The tests' man is joined with the face in steps: row 1 draws both ways.
//
// THE ROWS:
//   1. on both tiers, every tick from 1 to 400, the face drawn smooth against the slice AS THE WORLD HOLDS IT, and
//      the face drawn in steps against the same sum asked in steps: it stands within 30 mm of the drawn head's
//      middle, and its largest move in one tick is no more than the drawn head's largest plus 5 mm; its half sizes
//      are the made ones and its radius the least of them; its turn stands within the turn that moves the crown
//      20 mm (B2948's bar there) of the drawn head's bone's;
//   2. the old slice's faults, held as they are (it is left standing; whoever mends it turns this row by a ruling);
//   3. the plan: on four more stretches of night (3,000 ticks each, rough, drawn as the game draws), the mix's plan of ./plan.ts, read
//      from made tables, is the plan `drawAt` showed (`Shown.mix`) on every tick, and the slice holds 1.'s two bounds;
//   4. the small tables headdrawn.ts and plan.ts carry in place of files that load three.js are those files'.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import cigarSteps from "../src/scenes/sal/built/cigar.json";
import glassSteps from "../src/scenes/sal/built/glass.json";
import {
  HEAD_DRAWN_LIPS,
  headDrawnAt,
  headPlanAt,
  lookWeightOf,
  sipLookWeightOf,
} from "../src/scenes/sal/built/headdrawn";
import {
  CUT_SIP_EASE_STEPS,
  lookWeight,
  seatSal,
  sipLookWeight,
  TRANSITION_BLEND_STEPS,
  type BuiltSal,
  type Shown,
} from "../src/scenes/sal/built/man";
import {
  PLAN_BLEND_STEPS,
  PLAN_CUT_SIP_EASE_STEPS,
  type Plan,
} from "../src/scenes/sal/built/plan";
import type { CigarStepsRow, Now } from "../src/scenes/sal/built/played";
import headSteps from "../src/scenes/sal/built/headsteps.json";
import { headBoxOf } from "../src/scenes/sal/built/headsteps.tool";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import places from "../src/scenes/sal/built/places.json";
import { SIP_LIPS_WINDOWS } from "../src/scenes/sal/built/sip";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

const TICKS = 400;
const WITHIN_M = 0.03;
const MOVE_OVER_M = 0.005;
const mm = (m: number): string => (m * 1000).toFixed(1);

/** The made middle in the head root's own axes, and the man on his seat. */
const middleOf = (man: BuiltSal): THREE.Vector3 => {
  // placesOf leaves the man at the pose places.json was read at.
  placesOf(man, { body: "", head: "" });
  man.root.updateMatrixWorld(true);
  const own = man.head.root.worldToLocal(
    new THREE.Vector3(
      places.head.centre[0],
      places.head.centre[1],
      places.head.centre[2],
    ),
  );
  seatSal(man, config);
  return own;
};
/**
 * The middle of the box of this man's own head's skin (the skirt left out) in the head's own axes, as the head
 * root carries it, and the man on his seat: the drawn head's middle of B2948, on the tier that is drawn.
 */
const boxMiddleOf = (man: BuiltSal): THREE.Vector3 => {
  const box = headBoxOf(man);
  man.root.updateMatrixWorld(true);
  const room = new THREE.Vector3(
    box.middleOwn[0],
    box.middleOwn[1],
    box.middleOwn[2],
  ).applyMatrix4(man.body.head.matrixWorld);
  const own = man.head.root.worldToLocal(room);
  seatSal(man, config);
  return own;
};
/** The angle between the slice's turn and the drawn head's bone's, degrees. */
const turnOffOf = (man: BuiltSal, q: readonly number[]): number => {
  const drawn = man.body.head.getWorldQuaternion(new THREE.Quaternion());
  return (
    (drawn.angleTo(new THREE.Quaternion(q[0], q[1], q[2], q[3])) * 180) /
    Math.PI
  );
};
/** The turn that moves the crown 20 mm (B2948's bar on the ellipsoid there), degrees. */
const TURN_WITHIN_DEG = (Math.atan2(0.02, headSteps.halfM[1]!) * 180) / Math.PI;
interface Read {
  mean: number;
  far: number;
  farTick: number;
  over: number;
  move: number;
  moveTick: number;
  drawnMove: number;
  drawnMoveTick: number;
  unwritten: number;
}
/** Draws ticks 0 to `ticks` of a take and reads `slice` against the drawn head's middle on ticks 1 to `ticks`. */
const readOf = (
  man: BuiltSal,
  own: THREE.Vector3,
  take: ReturnType<typeof makeWorldTake>,
  ticks: number,
  slice: (world: ReturnType<typeof worldAt>, tick: number) => Vec3 | undefined,
  each?: (
    world: ReturnType<typeof worldAt>,
    tick: number,
    shown: Shown,
  ) => void,
): Read => {
  const drawn = new THREE.Vector3();
  const at = new THREE.Vector3();
  const before = { drawn: new THREE.Vector3(), at: new THREE.Vector3() };
  const r: Read = {
    mean: 0,
    far: 0,
    farTick: 0,
    over: 0,
    move: 0,
    moveTick: 0,
    drawnMove: 0,
    drawnMoveTick: 0,
    unwritten: 0,
  };
  for (let t = 0; t <= ticks; t++) {
    const world = worldAt(take, t);
    const shown = man.drawAt(world, t);
    man.root.updateMatrixWorld(true);
    drawn.copy(own).applyMatrix4(man.head.root.matrixWorld);
    const p = slice(world, t);
    if (!p) r.unwritten++;
    else at.set(p[0], p[1], p[2]);
    each?.(world, t, shown);
    if (t > 0) {
      const d = at.distanceTo(drawn);
      r.mean += d / ticks;
      if (d > WITHIN_M) r.over++;
      if (d > r.far) [r.far, r.farTick] = [d, t];
      const dm = drawn.distanceTo(before.drawn);
      if (dm > r.drawnMove) [r.drawnMove, r.drawnMoveTick] = [dm, t];
      const sm = at.distanceTo(before.at);
      if (sm > r.move) [r.move, r.moveTick] = [sm, t];
    }
    before.drawn.copy(drawn);
    before.at.copy(at);
  }
  return r;
};
const said = (r: Read, ticks: number): string =>
  `from the drawn head's middle over ticks 1..${ticks}: mean ${mm(r.mean)} mm, most ${mm(r.far)} mm at tick ${r.farTick}, over ${WITHIN_M * 1000} mm on ${r.over} ticks; largest move in one tick ${mm(r.move)} mm (tick ${r.moveTick}), the drawn head's ${mm(r.drawnMove)} mm (tick ${r.drawnMoveTick})`;

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))(
  "B2923 (3): world.men.Sal.headDrawn stands where his head is drawn (night.later, seed 1987, ticks 1 to 400)",
  () => {
    for (const tier of ["rough", "film"] as const) {
      for (const stepped of [true, false]) {
        it(`${tier}, the face ${stepped ? "in steps" : "smooth"}: the slice within 30 mm of the drawn head's middle on every tick; its largest move in one tick no more than the drawn head's plus 5 mm`, async () => {
          await readTheList();
          const take = makeWorldTake({
            preset: "night.later",
            seed: 1987,
            ticks: TICKS + 2,
          });
          const man = await joinFromDisk(tier);
          try {
            man.stepped = stepped;
            const own = boxMiddleOf(man);
            // Smooth, the game's draw: the slice as the world holds it. In steps (the tests' man): the same sum asked in steps.
            const sliceOf = (world: ReturnType<typeof worldAt>, t: number) =>
              stepped
                ? headDrawnAt(world, t, config, { stepped: true })
                : world.men.Sal.headDrawn;
            let formOff = 0;
            let turnOff = 0;
            let turnOffTick = 0;
            const r = readOf(
              man,
              own,
              take,
              TICKS,
              (world, t) => sliceOf(world, t)?.p,
              (world, t) => {
                const h = sliceOf(world, t);
                if (!h) return;
                if (
                  h.halfM.some((v, i) => v !== headSteps.halfM[i]) ||
                  h.radiusM !== Math.min(...headSteps.halfM)
                )
                  formOff++;
                const off = turnOffOf(man, h.q);
                if (off > turnOff) [turnOff, turnOffTick] = [off, t];
              },
            );
            console.log(
              `B2923 (3) ${tier}, the face ${stepped ? "in steps: headDrawnAt asked in steps" : "smooth: world.men.Sal.headDrawn"} ${said(r, TICKS)}; its turn from the drawn head's at the most ${turnOff.toFixed(2)} deg (tick ${turnOffTick}; within ${TURN_WITHIN_DEG.toFixed(2)})`,
            );
            expect(r.unwritten, "ticks on which the slice is not written").toBe(
              0,
            );
            expect(
              formOff,
              "ticks on which the slice's half sizes are not headsteps.json's, or its radius not the least of them",
            ).toBe(0);
            expect(
              turnOff,
              `${tier}: the slice's turn from the drawn head's bone's at the most (tick ${turnOffTick}), against the turn that moves the crown 20 mm`,
            ).toBeLessThanOrEqual(TURN_WITHIN_DEG);
            expect(
              r.over,
              `${tier}: ticks on which the slice is over ${WITHIN_M * 1000} mm from the drawn head's middle (most ${mm(r.far)} mm at tick ${r.farTick})`,
            ).toBe(0);
            expect(
              r.move,
              `${tier}: the slice's largest move in one tick (tick ${r.moveTick}) against the drawn head's ${mm(r.drawnMove)} mm (tick ${r.drawnMoveTick}) plus ${MOVE_OVER_M * 1000} mm`,
            ).toBeLessThanOrEqual(r.drawnMove + MOVE_OVER_M);
          } finally {
            man.dispose();
          }
        });
      }

      it(`${tier}: the old slice, world.men.Sal.head, is left as it is: the stand-in's head, a mean 185.7 mm from the drawn head, 328.2 mm at the most, moving 388.4 mm in one tick`, async () => {
        await readTheList();
        const take = makeWorldTake({
          preset: "night.later",
          seed: 1987,
          ticks: TICKS + 2,
        });
        const man = await joinFromDisk(tier);
        try {
          const own = middleOf(man);
          const r = readOf(
            man,
            own,
            take,
            TICKS,
            (world) => world.men.Sal.head,
          );
          console.log(
            `B2940 (1) ${tier}: world.men.Sal.head (the old slice) ${said(r, TICKS)}`,
          );
          // Its faults as they are, to 1 mm. Nothing here says they are wanted: readers of where his head IS read headDrawn.
          expect(r.unwritten).toBe(0);
          expect(
            Math.abs(r.mean - 0.1857),
            `mean ${mm(r.mean)} mm`,
          ).toBeLessThan(0.001);
          expect(Math.abs(r.far - 0.3282), `most ${mm(r.far)} mm`).toBeLessThan(
            0.001,
          );
          expect(r.farTick).toBe(324);
          expect(r.over).toBe(TICKS);
          expect(
            Math.abs(r.move - 0.3884),
            `largest move ${mm(r.move)} mm`,
          ).toBeLessThan(0.001);
          expect(r.moveTick).toBe(296);
        } finally {
          man.dispose();
        }
      });
    }
  },
);

const NIGHTS = [
  { preset: "night.later", seed: 1987 },
  { preset: "night.first", seed: 7 },
  { preset: "night.later", seed: 31 },
  { preset: "night.first", seed: 1987 },
] as const;
const LONG = 3000;
const samePose = (a: Now, b: Now): boolean =>
  a.name === b.name && Math.abs(a.step - b.step) < 1e-9;
/** True where the plan read from the made tables is the plan the drawer showed. */
const samePlan = (mine: Plan, shown: Shown): boolean => {
  if (!samePose(mine.now, shown.now)) return false;
  const mixed = mine.base !== null && mine.chain.length > 0;
  if (!shown.mix) return !mixed;
  if (
    !mixed ||
    !samePose(mine.base!, shown.mix.base) ||
    mine.chain.length !== shown.mix.chain.length
  )
    return false;
  return mine.chain.every(
    (link, i) =>
      samePose(link.pose, shown.mix!.chain[i]!.pose) &&
      Math.abs(link.weight - shown.mix!.chain[i]!.weight) < 1e-9,
  );
};

describe.skipIf(!builtOnDisk("rough"))(
  "B2923 (3): the plan headDrawn is summed from is the plan the built man is drawn with",
  () => {
    for (const night of NIGHTS) {
      it(
        `${night.preset}, seed ${night.seed}, ticks 1 to ${LONG} (rough): plan.ts from the made tables gives drawAt's mix on every tick, and the slice holds its two bounds`,
        { timeout: 120_000 },
        async () => {
          await readTheList();
          const take = makeWorldTake({
            preset: night.preset,
            seed: night.seed,
            ticks: LONG + 2,
          });
          const man = await joinFromDisk("rough");
          try {
            // The game's page draws the face smooth (src/scenes/sal/built/index.ts), and the slice is summed so.
            man.stepped = false;
            const own = boxMiddleOf(man);
            let off = 0;
            let offFirst = "";
            let mixed = 0;
            let walked = 0;
            const r = readOf(
              man,
              own,
              take,
              LONG,
              (world) => world.men.Sal.headDrawn?.p,
              (world, t, shown) => {
                const mine = headPlanAt(world.men.Sal, t, config);
                if (shown.mix) mixed++;
                if (mine.carryingCutSip) walked++;
                if (!samePlan(mine, shown)) {
                  off++;
                  if (!offFirst)
                    offFirst = `tick ${t} (${world.men.Sal.action}): made ${mine.now.name}@${mine.now.step} over ${mine.base?.name ?? "nothing"}, drawn ${shown.now.name}@${shown.now.step} over ${shown.mix?.base.name ?? "nothing"}`;
                }
              },
            );
            console.log(
              `B2923 (3) rough, ${night.preset} seed ${night.seed}: the plan differs on ${off} of ${LONG + 1} ticks (${mixed} ticks drawn from a mix, ${walked} on a cut sip's walk home); world.men.Sal.headDrawn ${said(r, LONG)}`,
            );
            expect(
              off,
              `ticks on which the made plan is not the drawn one; the first: ${offFirst}`,
            ).toBe(0);
            expect(r.unwritten).toBe(0);
            expect(
              r.over,
              `ticks over ${WITHIN_M * 1000} mm (most ${mm(r.far)} mm at tick ${r.farTick})`,
            ).toBe(0);
            expect(
              r.move,
              `the slice's largest move in one tick (tick ${r.moveTick}) against the drawn head's ${mm(r.drawnMove)} mm plus ${MOVE_OVER_M * 1000} mm`,
            ).toBeLessThanOrEqual(r.drawnMove + MOVE_OVER_M);
          } finally {
            man.dispose();
          }
        },
      );
    }

    it("the world's slice is headDrawnAt of the world and the tick: a sum of the state alone, the same asked twice", async () => {
      await readTheList();
      const take = makeWorldTake({
        preset: "night.later",
        seed: 1987,
        ticks: TICKS + 2,
      });
      let off = 0;
      for (let t = 0; t <= TICKS; t++) {
        const world = worldAt(take, t);
        const a = headDrawnAt(world, t, config, { stepped: false });
        const b = headDrawnAt(world, t, config, { stepped: false });
        const held = world.men.Sal.headDrawn;
        if (
          !held ||
          a.p.some((v, i) => v !== b.p[i]) ||
          Math.hypot(
            a.p[0] - held.p[0],
            a.p[1] - held.p[1],
            a.p[2] - held.p[2],
          ) > 1e-3
        )
          off++;
      }
      expect(
        off,
        "ticks on which the held slice is over 1 mm from the sum asked of the same world, or the sum differs asked twice",
      ).toBe(0);
    });
  },
);

describe("B2923 (3): the tables headdrawn.ts and plan.ts carry are those of the files that load three.js", () => {
  it("the sip's lips rows, the two blend lengths, and the look's two weights on every step", () => {
    expect(HEAD_DRAWN_LIPS).toEqual(SIP_LIPS_WINDOWS);
    expect(PLAN_BLEND_STEPS).toBe(TRANSITION_BLEND_STEPS);
    expect(PLAN_CUT_SIP_EASE_STEPS).toBe(CUT_SIP_EASE_STEPS);
    let asked = 0;
    for (const row of Object.values(
      cigarSteps.performances as Record<string, CigarStepsRow>,
    ))
      for (let step = 0; step < row.steps; step += 0.5) {
        expect(lookWeightOf(step, row)).toBe(lookWeight(step, row));
        asked++;
      }
    for (const row of Object.values(
      glassSteps.performances as Record<
        string,
        { grab: number; back: number; steps: number }
      >,
    ))
      for (let step = 0; step < row.steps; step += 0.5) {
        expect(sipLookWeightOf(step, row)).toBe(sipLookWeight(step, row));
        asked++;
      }
    expect(lookWeightOf(3, undefined)).toBe(lookWeight(3, undefined));
    expect(sipLookWeightOf(3, undefined)).toBe(sipLookWeight(3, undefined));
    expect(asked).toBeGreaterThan(100);
  });
});
