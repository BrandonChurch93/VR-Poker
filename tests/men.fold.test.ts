// AT A FOLD THE FAN LEAVES THE HAND, ON EVERY VARIANT THE PUPPET CAN DRAW (the lead's ruling B792 (2), Dec 5, 2026).
// The puppet has three variants of "fold" (src/scenes/sal/puppet/actions.ts); Vince's file holds two performances
// and Donnie's three, and the clips go round (`playedFor`, B520). MEASURED on commit 84c65237, three whole nights
// (seeds 2 / 1987 / 3): Vince's fan was said down on 0 of 14 folds of variants 0 and 2 (both draw
// `vince.action.fold.1`, 17 steps; the rule was "step 18 or later") and on 9 of 9 of variant 1 (`fold.2`), there
// on the step where the fan's hold stood 276 mm from his row, having been 82 mm from it six steps long.
// This test holds, for both men, both tiers, every variant:
//   - the performance drawn for the variant has a step from which the fan is said down (`fanDownAt`,
//     src/scenes/men/holds.ts), with a step of the performance after it, and it stays down to the last step;
//   - on that step the fan's hold is no more than 10 mm farther from his row's middle card than the nearest it
//     comes in the whole performance: the cards leave the hand where the hand is at the row (B528), not on its
//     way home.
// That the cards then lie flat and face down in his row is the table's and is held by
// tests/table.carryfan.test.ts (every action, every variant, every fourth step and the last).
// It reads no clock and plays no night.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { playedFor as donniePlayedFor } from "../src/scenes/donnie/built/played";
import { fanDownAt, fanHoldOf } from "../src/scenes/men/holds";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { rowCardPose } from "../src/scenes/table/cards";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { playedFor as vincePlayedFor } from "../src/scenes/vince/built/played";

type Man = "Vince" | "Donnie";
interface Built {
  pose(name: string, step: number): void;
  root: THREE.Object3D;
  clips: ReadonlyMap<string, { steps: number }>;
  body: { holds: { L: THREE.Object3D } };
}
const join = async (who: Man, tier: "rough" | "film"): Promise<Built> => {
  const lines = { get: () => null as never };
  const low = who.toLowerCase();
  const b = await parseGlb(repoPath("public", "assets", "men", `${low}-body.${tier}.glb`));
  const h = await parseGlb(repoPath("public", "assets", "men", `${low}-head.${tier}.glb`));
  if (who === "Vince") {
    const man = joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince", tier, h.scene), lines } as never);
    seatVince(man, config);
    return man as unknown as Built;
  }
  const man = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", tier, h.scene), lines } as never);
  seatDonnie(man, config);
  return man as unknown as Built;
};

/** TUNING. The fan is said down on a step where its hold is at most this much farther from the row than its nearest. Millimetres. */
const NEAREST_MM = 10;

describe("at a fold the fan leaves the hand (B792)", () => {
  for (const who of ["Vince", "Donnie"] as const) {
    for (const tier of ["rough", "film"] as const) {
      it(`${who}, ${tier}: every variant of the puppet's fold lays the fan down, on a step where the hand is at his row`, async () => {
        const man = await join(who, tier);
        const names = new Set(man.clips.keys());
        const variants = ACTIONS["fold"]!.variants;
        expect(variants, "the puppet's variants of fold").toBeGreaterThanOrEqual(3);
        const row = rowCardPose(who, 2, false).p;
        const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
        for (let v = 0; v < variants; v++) {
          const played = (who === "Vince" ? vincePlayedFor : donniePlayedFor)("fold", v, names);
          expect(played.name, `${who} fold variant ${v}: a performance of his file`).toMatch(/\.action\.fold\.\d+$/);
          const name = played.name!;
          const steps = man.clips.get(name)!.steps;
          const far: number[] = [];
          const down: boolean[] = [];
          for (let st = 0; st < steps; st++) {
            man.pose(name, st);
            man.root.updateMatrixWorld(true);
            man.body.holds.L.matrixWorld.decompose(p, q, s);
            const fan = fanHoldOf(who, { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] });
            far.push(Math.hypot(fan.p[0] - row[0], fan.p[1] - row[1], fan.p[2] - row[2]) * 1000);
            down.push(fanDownAt(who, { name, step: st, as: "PLAYS" }, man.clips));
          }
          const first = down.indexOf(true);
          const label = `${who} ${tier} fold variant ${v} (${name}, ${steps} steps)`;
          expect(first, `${label}: the step from which the fan is said down`).toBeGreaterThanOrEqual(0);
          expect(first, `${label}: a step of the performance after it`).toBeLessThan(steps - 1);
          expect(down.slice(first).every((d) => d), `${label}: down from step ${first} to the last`).toBe(true);
          const nearest = Math.min(...far);
          expect(far[first]! - nearest, `${label}: at step ${first} the fan's hold is ${far[first]!.toFixed(1)} mm from his row, its nearest ${nearest.toFixed(1)} mm`).toBeLessThanOrEqual(NEAREST_MM);
          console.log(`MEASURED ${label}: said down from step ${first}; the fan's hold is ${far[first]!.toFixed(1)} mm from his row's middle card there, ${nearest.toFixed(1)} mm at its nearest (step ${far.indexOf(nearest)})`);
        }
      });
    }
  }
});
