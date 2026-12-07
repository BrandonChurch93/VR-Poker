// B1813 (3) (lead, 2:36 PM MT, Dec 6, 2026):
// "row first, beside the failing row: the right hand's steps through sip.1 with the look held on
// Vince, on Donnie and on the player, each read against the same 60 mm, rough and film."
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { emptyWorld, type Vec3 } from "../src/core/world";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { lookPointOf } from "../src/scenes/sal/puppet/system";
import { SAL as salCharacter } from "../src/scenes/sal/character";
import { joinFromDisk, builtOnDisk } from "../src/scenes/sal/built/testing";
import type { BuiltSal } from "../src/scenes/sal/built/man";

const distMm = (a: Vec3, b: Vec3): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000;

const holdR = (sal: BuiltSal): Vec3 => {
  const p = new THREE.Vector3();
  sal.body.holds.R.getWorldPosition(p);
  return [p.x, p.y, p.z];
};

const LOOK_TARGETS = ["Vince", "Donnie", "You"] as const;

describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))(
  "B1813 (3): Sal sip.1 right-hand steps <= 60 mm/tick with look held on Vince, Donnie, and the player (rough & film)",
  () => {
    let salFilm: BuiltSal;
    let salRough: BuiltSal;

    beforeAll(async () => {
      salFilm = await joinFromDisk("film");
      salRough = await joinFromDisk("rough");
      const fr = frameOf("Sal", config);
      for (const sal of [salFilm, salRough]) {
        sal.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
        sal.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
        sal.root.scale.set(1, 1, 1);
        sal.root.updateMatrixWorld(true);
      }
    });

    afterAll(() => {
      salFilm?.dispose?.();
      salRough?.dispose?.();
    });

    for (const tier of ["rough", "film"] as const) {
      for (const target of LOOK_TARGETS) {
        it(`${tier} sip.1 with look held on ${target}: right hand step <= 60 mm/tick`, () => {
          const sal = tier === "film" ? salFilm : salRough;
          const clip = sal.clips.get("sal.action.sip.1");
          expect(clip, `${tier} missing sal.action.sip.1`).toBeDefined();

          const world = emptyWorld(config, 2);
          const s = world.men.Sal;
          const pt = lookPointOf(target, salCharacter, s, world, { config });
          const startTick = 600;
          const ticksPerStep = Math.round(config.clock.tickHz / 15); // 4 ticks at 60 Hz

          // Hold the look on `target` well before sip.1 starts so shoulders/head/eyes are fully settled.
          s.lookAt = target;
          s.lookPoint = [...pt];
          s.lookFromPoint = [...pt];
          s.lookFromEyes = [...pt];
          s.lookFromShoulders = [...pt];
          s.lookSince = 0;
          s.action = "idle at the table";
          s.variant = 0;
          s.actionSince = 0;
          s.actionUntil = startTick;
          s.befores = [];
          s.cut = false;
          s.cutOf = null;

          // Warm up one idle tick right before sip.1 starts.
          world.tick = startTick - 1;
          sal.drawAt(world, world.tick);
          sal.root.updateMatrixWorld(true);

          // Now run sal.action.sip.1 (variant 0) from step 0 through steps-1 while look stays held on `target`.
          const totalTicks = clip!.steps * ticksPerStep;
          s.action = "sip";
          s.variant = 0;
          s.actionSince = startTick;
          s.actionUntil = startTick + totalTicks;

          let prevR: Vec3 | null = null;
          let maxR = 0;
          let maxStep = 0;
          const over60: string[] = [];

          for (let dt = 0; dt < totalTicks; dt++) {
            world.tick = startTick + dt;
            sal.drawAt(world, world.tick);
            sal.root.updateMatrixWorld(true);
            const curR = holdR(sal);
            if (prevR) {
              const dR = distMm(prevR, curR);
              const stepIdx = Math.floor(dt / ticksPerStep);
              if (dR > maxR) {
                maxR = dR;
                maxStep = stepIdx;
              }
              if (dR > 60) {
                over60.push(`step ${stepIdx} (dt=${dt}): ${dR.toFixed(2)} mm`);
              }
            }
            prevR = curR;
          }

          console.log(
            `MEASURED B1813 [${tier} sip.1 look=${target}]: steps=${clip!.steps}, maxR=${maxR.toFixed(2)}mm@s${maxStep}, over60=${over60.length}`,
          );
          expect(over60, `${tier} sip.1 look=${target} exceeded 60 mm/tick: ${over60.join(", ")}`).toEqual([]);
        });
      }
    }
  },
);
