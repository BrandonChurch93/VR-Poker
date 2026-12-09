// B4569 (3): sal.action.fold.1, ONE TRACK FOR THE LEFT ARM ON BOTH TIERS.
//
// The fold's left hold (the place the rules and the glass's guard read for his left hand) stood at two
// places on the two tiers: c77db17fd (tools/sal_mend_fold_glass.mjs) steered each tier's left arm away from
// the standing glass by that tier's OWN skinned left-hand points (film 956 points, rough 368), so the two
// body files' clips differ in two channels of 41 (upper_arm_L and forearm_L rotation, keys 3 to 9 of 11).
// The print (B4379 (2), kit/notes/sal2): the hold differs at 22 of the 33 steps, most 9.98 mm at step 25.
// The film's arm holds both tiers' glass bar (15.01 mm at the least on the film mesh, 15.50 mm or more on the
// rough mesh at the keys; bar 10 mm), so by the lead's ruling one track is wanted: the film's.
//
// WHAT IS READ. Each tier's own body from disk, joined and seated as the game seats him; at each of the
// clip's 33 puppet steps the world place of the left hold (`man.body.holds.L`), film against rough.
// THE BAR (B4569 (3)): 0.01 mm at every step.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";

const CLIP = "sal.action.fold.1";
const STEPS = 33;
const BAR_MM = 0.01;

describe("sal.action.fold.1: the left hold stands at one place on rough and on film (B4569 (3))", () => {
  it(`at each of the ${STEPS} steps the left hold on rough is within ${BAR_MM} mm of the left hold on film`, async () => {
    const film = await joinFromDisk("film");
    const rough = await joinFromDisk("rough");
    seatSal(film, config);
    seatSal(rough, config);
    expect(film.clips.get(CLIP)!.steps, "film: the clip's steps").toBe(STEPS);
    expect(rough.clips.get(CLIP)!.steps, "rough: the clip's steps").toBe(STEPS);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const over: string[] = [];
    let most = 0;
    let at = -1;
    for (let s = 0; s < STEPS; s++) {
      film.pose(CLIP, s);
      rough.pose(CLIP, s);
      film.root.updateMatrixWorld(true);
      rough.root.updateMatrixWorld(true);
      film.body.holds.L.getWorldPosition(a);
      rough.body.holds.L.getWorldPosition(b);
      const mm = a.distanceTo(b) * 1000;
      if (mm > most) {
        most = mm;
        at = s;
      }
      if (mm > BAR_MM) over.push(`s${s} ${mm.toFixed(2)} mm`);
    }
    console.log(`B4569_FOLD1_ONE_TRACK: the left hold, rough against film: most ${most.toFixed(4)} mm at step ${at}; ${over.length} of ${STEPS} steps over ${BAR_MM} mm${over.length ? `: ${over.join(", ")}` : ""}`);
    expect(over, `the left hold differs between the tiers by more than ${BAR_MM} mm at ${over.length} of ${STEPS} steps (most ${most.toFixed(2)} mm at step ${at})`).toEqual([]);
  });
});
