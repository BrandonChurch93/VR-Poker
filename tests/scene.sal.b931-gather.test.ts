// B931 (2): At every hand's end (pot + 120 ticks), the cards must be gathered while Sal's hand is on them,
// with 0 noSteps, 0 leftEarly, and 0 steps over 60 mm across list-read hand.whole seeds 2, 5, 9.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { STEPS, forgetNoSteps, noSteps } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";

const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const unregister: (() => void)[] = [];
afterEach(() => {
  while (unregister.length) unregister.pop()!();
  forgetNoSteps();
});

describe("B931 (2): Sal gathers the cards with his hand on them (list-read hand.whole seeds 2, 5, 9)", () => {
  let filmMan: BuiltSal;
  let roughMan: BuiltSal;

  beforeAll(async () => {
    await readTheList();
    filmMan = await joinFromDisk("film");
    seatSal(filmMan, config);
    roughMan = await joinFromDisk("rough");
    seatSal(roughMan, config);
  });

  for (const tier of ["film", "rough"] as const) {
    it(`hand.whole ${tier} seeds 2, 5, 9: every gather card rides Sal's hand (0 noSteps, 0 leftEarly, 0 over60)`, () => {
      unregister.push(registerSalHandSteps(tier === "film" ? filmMan : roughMan, config));
      let totalMoves = 0;
      let leftEarly = 0;
      let over60 = 0;
      let longestMm = 0;
      let idleAtGather = 0;
      const perSeed: string[] = [];

      for (const seed of [2, 5, 9]) {
        const night = startNight({ preset: "hand.whole", seed, mode: "capture", autoplay: true });
        const world = night.engine.world;
        const maxTicks = 20000;
        const seen = new Map<string, { first: number; at: Vec3 | null; landed: boolean }>();
        let seedMoves = 0;
        let potTick = -1;
        let gatherTick = -1;
        let salActionAtGather = "";
        let salSinceAtGather = -1;
        let salUntilAtGather = -1;
        let checkedGather = false;

        for (let n = 0; n < maxTicks; n++) {
          night.engine.step(1);
          const tick = world.tick;
          for (const ev of world.game.happenings) {
            if (ev.kind === "pot_pushed") potTick = tick;
            if (ev.kind === "hand_ended" && gatherTick < 0) gatherTick = tick;
          }
          // Sal's puppet steps on tick % 4 === 0 (0..3 ticks after hand_ended); check once he has stepped.
          if (gatherTick >= 0 && !checkedGather && tick >= gatherTick && tick % 4 === 0) {
            checkedGather = true;
            salActionAtGather = world.men.Sal.action;
            salSinceAtGather = world.men.Sal.actionSince;
            salUntilAtGather = world.men.Sal.actionUntil;
            if (salActionAtGather !== "gather the cards") idleAtGather++;
          }
          for (const t of world.things.list as Thing[]) {
            if (t.data.mvSeat !== "Sal" || String(t.data.mvKind) !== "gather" || t.where === "away") continue;
            const on = stepsOnMove(world.things.list, t);
            const drawn = drawnOnMove(world, t, tick);
            const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
            const first = Number(t.data.mvFirst);
            const key = `${t.id}:gather`;
            let s = seen.get(key);
            if (!s || s.first !== first) {
              s = { first, at: null, landed: false };
              seen.set(key, s);
              totalMoves++;
              seedMoves++;
            }
            if (on && !s.landed) {
              const releaseTick = on.move.cutAt !== null ? Math.min(on.steps.touch, on.move.cutAt) : on.steps.touch;
              if (tick < releaseTick && at && far(at, on.move.from) > 1e-9) leftEarly++;
            }
            if (s.at && at && !s.landed) {
              const stepMm = far(s.at, at) * 1000;
              if (stepMm > longestMm) longestMm = stepMm;
              if (stepMm > STEPS.stepMostM * 1000 + 1e-6) over60++;
            }
            if (!drawn && !t.data.path) s.landed = true;
            s.at = at;
          }
          if (gatherTick >= 0 && tick >= gatherTick + 180) break;
        }
        perSeed.push(
          `seed ${seed}: pot=${potTick} hand_ended=${gatherTick} (+${gatherTick - potTick}) sal="${salActionAtGather}" [${salSinceAtGather}..${salUntilAtGather}] moves=${seedMoves}`,
        );
      }

      const noStepsGather = noSteps.get("Sal gather") ?? 0;
      console.log(
        `MEASURED B931(2) gather (${tier}): moves=${totalMoves}, idleAtGather=${idleAtGather}, noSteps=${noStepsGather}, leftEarly=${leftEarly}, over60=${over60}, longest=${longestMm.toFixed(1)}mm | ${perSeed.join(" ; ")}`,
      );
      expect(totalMoves).toBeGreaterThan(0);
      expect(idleAtGather).toBe(0);
      expect(noStepsGather).toBe(0);
      expect(leftEarly).toBe(0);
      expect(over60).toBe(0);
    });
  }
});
