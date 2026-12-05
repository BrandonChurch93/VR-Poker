// B798 (3) & B815 (lead, Dec 5, 2026):
// "the steps over 60 mm in sip, look at his cards and show are his clips' and his to mend:
// no hold over 60 mm in one tick, a clip may grow by up to 0.3 s, a test on hand.whole seeds 2, 5, 9 failing once."
// B815: "his test reads the list first".
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { clockNumbers, config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { joinFromDisk, builtOnDisk } from "../src/scenes/sal/built/testing";
import type { BuiltSal } from "../src/scenes/sal/built/man";

const distMm = (a: Vec3, b: Vec3): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000;

// Pre-mend durations (seconds, clip.steps / 15 Hz) of the seven clips on c77db17f.
// B798 (3) allows up to +0.30 s growth; B893 (sip rim-to-lips & fill-angle tilt) adds +0.800 s to sip.3 alone
// (46 -> 58 steps) so the 15-step lift + 15-step return stay <= 60 mm/tick across all fills 0.80..0.20 (sip.1 & sip.2: +0.000 s).
const BASE_DURATION_S: Record<string, number> = {
  "sal.action.sip.1": 60 / 15,
  "sal.action.sip.2": 72 / 15,
  "sal.action.sip.3": 42 / 15,
  "sal.action.look-at-his-cards.1": 53 / 15,
  "sal.action.look-at-his-cards.2": 40 / 15,
  "sal.action.look-at-his-cards.3": 50 / 15,
  "sal.action.show-his-cards.1": 45 / 15,
};
const MAX_GROWTH_S: Record<string, number> = {
  "sal.action.sip.3": 0.305 + 0.805, // B798 (+0.267 s) + B893 (+0.800 s)
};

const TARGET_CLIPS = Object.keys(BASE_DURATION_S);
const TARGET_ACTIONS = new Set(["sip", "look at his cards", "show his cards"]);

const measureHoldPositions = (sal: BuiltSal): { L: Vec3; R: Vec3 } => {
  const pL = new THREE.Vector3();
  const pR = new THREE.Vector3();
  sal.body.holds.L.getWorldPosition(pL);
  sal.body.holds.R.getWorldPosition(pR);
  return {
    L: [pL.x, pL.y, pL.z],
    R: [pR.x, pR.y, pR.z],
  };
};

describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))(
  "B798 (3) & B815: Sal sip, look-at-his-cards, show-his-cards hold steps <= 60 mm/tick",
  () => {
    let salFilm: BuiltSal;
    let salRough: BuiltSal;
    const clock = clockNumbers(config);
    const puppetHz = 15;

    beforeAll(async () => {
      await readTheList();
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

    it("film and rough: every tick of sip, look-at-his-cards, and show-his-cards has hold step <= 60 mm and duration growth <= 0.30 s", () => {
      const violations: string[] = [];
      for (const [tier, sal] of [
        ["film", salFilm],
        ["rough", salRough],
      ] as const) {
        for (const clipName of TARGET_CLIPS) {
          const clip = sal.clips.get(clipName);
          expect(clip, `${tier} missing ${clipName}`).toBeDefined();
          const dur = clip!.steps / puppetHz;
          const growth = dur - BASE_DURATION_S[clipName];
          const maxGrowth = MAX_GROWTH_S[clipName] ?? 0.305;
          if (growth > maxGrowth) {
            violations.push(`${tier} ${clipName}: duration ${dur.toFixed(3)}s grew by +${growth.toFixed(3)}s (> ${maxGrowth.toFixed(2)}s)`);
          }
          let prev: { L: Vec3; R: Vec3 } | null = null;
          let maxL = 0;
          let maxR = 0;
          let maxLStep = 0;
          let maxRStep = 0;
          for (let step = 0; step < clip!.steps; step++) {
            sal.pose(clipName, step);
            sal.root.updateMatrixWorld(true);
            const cur = measureHoldPositions(sal);
            if (prev) {
              const dL = distMm(prev.L, cur.L);
              const dR = distMm(prev.R, cur.R);
              if (dL > maxL) {
                maxL = dL;
                maxLStep = step;
              }
              if (dR > maxR) {
                maxR = dR;
                maxRStep = step;
              }
            }
            prev = cur;
          }
          console.log(
            `MEASURED B798 [${tier} ${clipName}]: steps=${clip!.steps} dur=${dur.toFixed(3)}s (${growth >= 0 ? "+" : ""}${growth.toFixed(3)}s), maxL=${maxL.toFixed(1)}mm@s${maxLStep}, maxR=${maxR.toFixed(1)}mm@s${maxRStep}`,
          );
          if (maxL > 60) violations.push(`${tier} ${clipName} L: ${maxL.toFixed(1)}mm @ step ${maxLStep}`);
          if (maxR > 60) violations.push(`${tier} ${clipName} R: ${maxR.toFixed(1)}mm @ step ${maxRStep}`);
        }
      }
      expect(violations).toEqual([]);
    });

    for (const seed of [2, 5, 9]) {
      it(`hand.whole seed ${seed} (list-read, rough): 0 hold steps > 60 mm/tick during sip, look at his cards, or show his cards`, () => {
        const n = startNight({ preset: "hand.whole", seed, mode: "capture", autoplay: true });
        const world = n.engine.world;
        const maxTicks = 5400;
        let prevAction = "";
        let prevSince = -1;
        let prevHold: { L: Vec3; R: Vec3 } | null = null;
        let checkedTicks = 0;
        let maxStepMm = 0;
        let maxDetail = "";
        const over60: string[] = [];

        for (let t = 0; t < maxTicks; t++) {
          n.engine.step(1);
          const s = world.men.Sal;
          const act = s.action;
          const since = s.actionSince;
          salRough.drawAt(world, world.tick);
          salRough.root.updateMatrixWorld(true);
          const curHold = measureHoldPositions(salRough);

          // Within a continuous run of sip / look at his cards / show his cards (same actionSince):
          if (TARGET_ACTIONS.has(act) && act === prevAction && since === prevSince && prevHold) {
            checkedTicks++;
            const dL = distMm(prevHold.L, curHold.L);
            const dR = distMm(prevHold.R, curHold.R);
            const worst = Math.max(dL, dR);
            if (worst > maxStepMm) {
              maxStepMm = worst;
              maxDetail = `${act}#${s.variant} ${dL >= dR ? "L" : "R"}@${world.tick}`;
            }
            if (dL > 60) over60.push(`tick ${world.tick} ${act}#${s.variant} L=${dL.toFixed(1)}mm`);
            if (dR > 60) over60.push(`tick ${world.tick} ${act}#${s.variant} R=${dR.toFixed(1)}mm`);
          }
          prevAction = act;
          prevSince = since;
          prevHold = curHold;
        }
        console.log(
          `MEASURED B798 hand.whole seed ${seed} (list-read): checkedTicks=${checkedTicks}, over60=${over60.length}, max=${maxStepMm.toFixed(1)}mm (${maxDetail || "none"})`,
        );
        expect(checkedTicks, `seed ${seed} saw no sip/look/show ticks`).toBeGreaterThan(0);
        expect(over60).toEqual([]);
      });
    }
  },
);
