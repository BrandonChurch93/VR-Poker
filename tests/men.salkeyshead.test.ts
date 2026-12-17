// PROPOSED (sal2, B10723 "Check keys too"; the lead owns the approval): the sum of where Sal's head is drawn, as
// the hands and the table read it (world.men.Sal.headDrawn), against his head as drawn on EVERY tick of the plan
// of his hand for the keys he takes (./keys.ts `keysTakeIn`), on a night the game has him take them (seed 3,
// night.first, the player's own script). No tick of the night is written here: the plan is the stamps' own.
//
// Why: no row held it. MEASURED seed 3, rough, ABC 85f9888b as it stood: the sum left out the lean of his trunk
// and the turn of his chest for the take (headdrawn.ts `slideLean` gave a lean for a slide back alone) and stood
// up to 100.71 mm from the drawn head (the take from tick 100708, the most 11 ticks in), over 30 mm on 10 ticks.
// A hand pressed at his head (tests/hands.head-drawn) reads that sum.
//
// The bar is tests/scene.sal.head-slice's own: within 30 mm of the drawn head's middle on every tick. No new number.
import * as THREE from "three";
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { headBoxOf } from "../src/scenes/sal/built/headsteps.tool";
import { keysTakeIn } from "../src/scenes/sal/built/keys";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

/** tests/scene.sal.head-slice.test.ts `WITHIN_M`, in mm. */
const WITHIN_MM = 30;

describe("world.men.Sal.headDrawn stands where his head is drawn while he takes the keys (seed 3, night.first)", () => {
  test.each(["rough", "film"] as const)("%s: on every tick of the take's plan the sum is within 30 mm of the drawn head's middle", async (tier) => {
    await readTheList();
    const man = await joinFromDisk(tier, { stepped: false });
    // The middle of his head's drawn skin, in his head's own space (as tests/men.salslideback.test.ts reads it).
    const whole = man as unknown as { root: THREE.Object3D; head: { root: THREE.Object3D }; body: { head: THREE.Object3D } };
    const box = headBoxOf(man as never);
    whole.root.updateMatrixWorld(true);
    const own = whole.head.root.worldToLocal(new THREE.Vector3(box.middleOwn[0], box.middleOwn[1], box.middleOwn[2]).applyMatrix4(whole.body.head.matrixWorld));
    seatSal(man, config);
    registerSalHandSteps(man, config);
    const night = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const skin = new THREE.Vector3();
    let plan: { since: number; until: number } | null = null;
    let first = -1;
    let last = -1;
    let most = { mm: 0, at: 0 };
    let over = 0;
    let ticks = 0;
    let unwritten = 0;
    let after = 0;
    while (!world.game.over && world.tick < 400_000) {
      night.engine.step(1);
      const tick = world.tick;
      // The plan as the stamps on the keys and his own row give it; every tick of it is drawn and read.
      const now = keysTakeIn(world.things.list as Thing[], tick, world.men.Sal as never) as { since: number; until: number } | null;
      if (!now && !plan) continue;
      if (!now && ++after > 8) break;
      man.drawAt(world, tick);
      whole.root.updateMatrixWorld(true);
      if (!now) continue;
      plan = now;
      if (first < 0) first = tick;
      last = tick;
      ticks++;
      const sum = (world.men.Sal as unknown as { headDrawn?: { p: number[] } }).headDrawn;
      if (!sum) {
        unwritten++;
        continue;
      }
      skin.copy(own).applyMatrix4(whole.head.root.matrixWorld);
      const off = Math.hypot(sum.p[0]! - skin.x, sum.p[1]! - skin.y, sum.p[2]! - skin.z) * 1000;
      if (off > WITHIN_MM) over++;
      if (off > most.mm) most = { mm: off, at: tick - first };
    }
    console.log(`MEASURED ${tier}, seed 3, night.first: the keys take's plan on ticks ${first} to ${last} (${ticks} ticks; the plan ${plan ? `${plan.since}..${plan.until}` : "none"}); world.men.Sal.headDrawn.p from the middle of his head's drawn skin: at the most ${most.mm.toFixed(2)} mm (+${most.at}), over ${WITHIN_MM} mm on ${over} ticks, not written on ${unwritten}`);
    expect(plan, "a plan for the keys").not.toBeNull();
    // Every tick of the plan was read: from its first to its last none is missing, and it is the plan's whole length.
    expect(ticks).toBe(last - first + 1);
    expect(ticks).toBeGreaterThanOrEqual(plan!.until - plan!.since);
    expect(unwritten, "ticks of the plan on which the sum is not written").toBe(0);
    expect(over, `ticks of the plan with the sum over ${WITHIN_MM} mm from the drawn head's middle (the most ${most.mm.toFixed(2)} mm at +${most.at})`).toBe(0);
  }, 900_000);
});
