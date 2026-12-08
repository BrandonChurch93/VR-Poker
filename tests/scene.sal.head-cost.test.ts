// WHAT SAL'S headDrawn COSTS A TICK (Dec 7, 2026).
//
// The slice is written on every tick of every night, by a system that every test of a whole night steps. MEASURED
// on 23c4796a, where the sum asked the face player twice on every tick (once for p, once for next): the two sums
// cost 0.17 ms a tick of a night's 0.42 (startNight "night.first", seed 2, by autoplay, 30,000 ticks), the face
// player's `faceAt` 47% of it and the stand-in's pose asked for the face's body words 31%; STATED by the shop's
// builder: his three whole-night rows read 40.4 to 42.8 s against their 30 s limit, 16.2 to 17.6 s without it.
//
// A clock is no row. What is held here is the count: over a night's ticks the system asks the face player no more
// than twice on each step of his body (config.clock.puppetStepHz: for the step's first tick and for its last),
// and six times more on each tick his own state changes (that tick and its step's last, the same again where the
// tick before gave no carry, and each once more where his face's row runs ahead of his body's:
// src/scenes/sal/built/headdrawn.ts). SEEN RED on 23c4796a at 6:13 PM MT: asked 6012, 6008 and 6014 times over
// the 3,000 ticks of seeds 2, 1987 and 3 (2.004 a tick). The bar is my own, not the lead's.
//
// And the row that lets the stand-in's pose be left out of the ask: the face player's turn of his head and
// shoulders and his breath are the same with the body's words (puff, smile, brow) and without, on every tick.
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { ManState } from "../src/core/world";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { headDrawnAt, headTurnAt } from "../src/scenes/sal/built/headdrawn";

const asked = vi.hoisted(() => ({ Sal: 0 }));
vi.mock("../src/faces/face", async (original) => {
  const real = await original<typeof import("../src/faces/face")>();
  return {
    ...real,
    faceAt: (input: Parameters<typeof real.faceAt>[0]) => {
      if (input.man === "Sal") asked.Sal++;
      return real.faceAt(input);
    },
  };
});

const TICKS = 3000;
/** His state but for what is drawn of the stand-in and the slice itself, which move with no change of state. */
const wordsOf = (s: Readonly<ManState>): string =>
  JSON.stringify({ ...s, head: 0, mouth: 0, handL: 0, handR: 0, headDrawn: 0 });

describe("Sal's headDrawn asks the face player no more than twice a step of his body, and six times more a change of his state", () => {
  for (const seed of [2, 1987, 3]) {
    it(`night.later seed ${seed}, ticks 0..${TICKS}`, async () => {
      await readTheList();
      asked.Sal = 0;
      const take = makeWorldTake({
        preset: "night.later",
        seed,
        ticks: TICKS + 1,
      });
      const last = worldAt(take, TICKS);
      expect(last.men.Sal.headDrawn, "the slice is written").toBeDefined();
      const faces = asked.Sal;
      const clock = clockNumbers(config);
      const per = clock.tickHz / clock.puppetStepHz;
      let changes = 0;
      let before = wordsOf(worldAt(take, 0).men.Sal);
      for (let t = 1; t <= TICKS; t++) {
        const now = wordsOf(worldAt(take, t).men.Sal);
        if (now !== before) changes++;
        before = now;
      }
      const steps = Math.floor(TICKS / per) + 2;
      const bar = 2 * steps + 6 * changes;
      console.log(
        `MEASURED night.later seed ${seed}, ticks 0..${TICKS}: the face player asked for Sal ${faces} times while the night was stepped (${(faces / TICKS).toFixed(3)} a tick); steps of his body ${steps} (one in ${per} ticks), ticks his state changes ${changes}; the bar ${bar}`,
      );
      expect(faces).toBeLessThanOrEqual(bar);
    }, 300000);
  }
});

describe("the face player's turn of Sal's head does not read the body's words of the stand-in's pose", () => {
  for (const seed of [2, 1987, 3]) {
    it(`night.later seed ${seed}, ticks 0..${TICKS}: the six numbers the same with and without`, async () => {
      await readTheList();
      const take = makeWorldTake({
        preset: "night.later",
        seed,
        ticks: TICKS + 1,
      });
      let off = 0;
      let most = 0;
      let mostTick = -1;
      let laughs = 0;
      for (let t = 0; t <= TICKS; t++) {
        const world = worldAt(take, t);
        if (world.men.Sal.action === "laugh") laughs++;
        const without = headTurnAt(world, t, config, { stepped: false });
        const withWords = headTurnAt(world, t, config, {
          stepped: false,
          bodyWords: true,
        });
        const d = Math.max(
          ...without.map((v, i) => Math.abs(v - withWords[i]!)),
        );
        if (d > 0) off++;
        if (d > most) {
          most = d;
          mostTick = t;
        }
      }
      console.log(
        `MEASURED night.later seed ${seed}, ticks 0..${TICKS}: the turn asked without the body's words differs from the turn asked with them on ${off} ticks (most ${most.toExponential(2)}${mostTick < 0 ? "" : ` at tick ${mostTick}`}); he laughs on ${laughs} ticks (there the words are always asked)`,
      );
      expect(off).toBe(0);
    }, 300000);
  }
});

// A READING, NO BAR (the lead's B3035): how far what the system writes stands from the whole sum asked afresh of
// the same world on the same tick. At the middle of the head (p) and at a point 120 mm before it along the
// head's own +z, about where the nose's tip is (the tip's own measure is owed with B3019 (2)); the slice holds no
// wrists, so none are read. Over the 3,000 ticks of night.later, not a night's 90,000.
describe("READING: Sal's carried headDrawn against the whole sum of the same tick", () => {
  for (const seed of [2, 1987, 3]) {
    it(`night.later seed ${seed}, ticks 0..${TICKS}`, async () => {
      await readTheList();
      const take = makeWorldTake({
        preset: "night.later",
        seed,
        ticks: TICKS + 1,
      });
      const fore = (p: readonly number[], q: readonly number[]): number[] => {
        const [x, y, z, w] = q as [number, number, number, number];
        const d = 0.12;
        return [
          p[0]! + d * 2 * (x * z + w * y),
          p[1]! + d * 2 * (y * z - w * x),
          p[2]! + d * (1 - 2 * (x * x + y * y)),
        ];
      };
      const far = (a: readonly number[], b: readonly number[]): number =>
        Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
      const most = { p: 0, pTick: -1, nose: 0, noseTick: -1 };
      let sumP = 0;
      let sumNose = 0;
      for (let t = 0; t <= TICKS; t++) {
        const world = worldAt(take, t);
        const held = world.men.Sal.headDrawn!;
        const whole = headDrawnAt(world, t, config, { stepped: false });
        const dp = far(held.p, whole.p);
        const dn = far(fore(held.p, held.q), fore(whole.p, whole.q));
        sumP += dp;
        sumNose += dn;
        if (dp > most.p) {
          most.p = dp;
          most.pTick = t;
        }
        if (dn > most.nose) {
          most.nose = dn;
          most.noseTick = t;
        }
      }
      console.log(
        `READING night.later seed ${seed}, ticks 0..${TICKS}: the written head against the whole sum of the same tick: at p mean ${((sumP / (TICKS + 1)) * 1000).toFixed(2)} mm, most ${(most.p * 1000).toFixed(1)} mm (tick ${most.pTick}); 120 mm before p (about the nose's tip) mean ${((sumNose / (TICKS + 1)) * 1000).toFixed(2)} mm, most ${(most.nose * 1000).toFixed(1)} mm (tick ${most.noseTick})`,
      );
      expect(Number.isFinite(most.p)).toBe(true);
    }, 300000);
  }
});
