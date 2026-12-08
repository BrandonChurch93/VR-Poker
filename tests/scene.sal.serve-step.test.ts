// B3114 (the lead, Dec 7, 2026, 7:50 PM MT): THE DRAWN CROWN'S STEP IN ONE TICK OVER THE SERVE.
//
// MEASURED by the shop's builder at 7:33 PM MT (rough, night.later seed 1987, Buy pressed for the clippers on the
// 31st tick, the game's drawAt after each step): Sal's drawn crown steps 70.5 mm in one tick as the serve starts,
// 291.3 mm in one tick as it ends, 53.8 mm on tick 182. MEASURED here at 8:10 PM MT on 80f8c892, both tiers, the
// head's own world matrix read: it is the head AS DRAWN (the head root moved 252.8 mm and turned 7.21 degrees
// into tick 260; world.men.Sal.headDrawn.p went with it, 242.0 mm), not the sum alone.
//
// THE ROW (the lead's words, B3114: "the largest step of the drawn crown in one tick over the serve, beside the
// same reading out of the serve", "no bar made up"; B3174 (5): "take the largest crown step your Sal makes
// anywhere else in a night, MEASURED and named in the row, and hold the serve to that"). The crown is the top
// middle of the box of the drawn head's skin (the skirt left out), a point of the head's own axes carried by the
// head's root; a step is the distance that point goes from one tick's draw to the next, drawn as the game draws.
//   THE BAR is read by the row itself, not written: the same night (night.later, seed 1987, 3,000 ticks) with NO
//   Buy pressed, the largest step of all its ticks. MEASURED Dec 7, 2026, 10:22 PM MT, both tiers: 87.3 mm into
//   tick 2268, in his "sip" (the night with the Buy goes another way after it and has no sip there: its largest
//   step outside the serve is 36.7 mm into tick 1844, the first tick of his "lean back"; printed, no bar). A
//   night with no serve is not touched by a mend of the serve, so the bar does not go with it.
//   SEEN RED in this form on a12e5c7c at 10:22 PM MT: 272.1 mm into tick 260 against 87.3 mm, both tiers; the
//   steps over the serve past 30 mm: tick 32 72.5, tick 124 108.3, tick 148 87.8, tick 182 53.8, tick 260 272.1.
//   THE SERVE'S STEPS are read in the night with the Buy: every step from the first tick world.shop.serve is set
//   to 17 ticks after the last tick on which it is set or his action is "serve" (his hand's way home, and the
//   lean's way out under an action that cuts in). The largest of them is no larger than the bar.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { headBoxOf } from "../src/scenes/sal/built/headsteps.tool";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

const BUY_ON_TICK = 30;
const TICKS = 3000;
const AFTER_TICKS = 17;
const mm = (m: number): string => (m * 1000).toFixed(1);

/** The top middle of the box of this man's head's skin (the skirt left out) in the head root's own axes; the man on his seat. */
const crownOf = (man: BuiltSal): THREE.Vector3 => {
  const box = headBoxOf(man);
  man.root.updateMatrixWorld(true);
  const room = new THREE.Vector3(
    box.middleOwn[0],
    box.middleOwn[1] + box.halfM[1],
    box.middleOwn[2],
  ).applyMatrix4(man.body.head.matrixWorld);
  const own = man.head.root.worldToLocal(room);
  seatSal(man, config);
  return own;
};

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))(
  "B3114: Sal's drawn crown steps no further in one tick over the serve than in the same night with no serve (night.later, seed 1987, Buy for the clippers on tick 30)",
  () => {
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: the largest step of the drawn crown over the serve is no larger than the largest of the night with no serve`, async () => {
        await readTheList();
        const man = await joinFromDisk(tier);
        try {
          // The game's draw.
          man.stepped = false;
          const own = crownOf(man);
          const crownSteps = (buy: boolean) => {
            const night = startNight({ preset: "night.later", seed: 1987 });
            const world = night.engine.world as World;
            const hands = scriptedHands(
              config,
              tablePort,
              night.engine.ctx.random,
              [],
            ) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
            let n = 0;
            night.setSource({
              name: "scripted",
              gripBlend: 1,
              at(tick: number, w: Readonly<World>): Inputs {
                const inputs = hands.at(tick, w);
                if (buy && n === BUY_ON_TICK)
                  inputs.presses.push("shop.buy:clippers");
                n++;
                return inputs;
              },
            } as unknown as InputSource);
            const was = new THREE.Vector3();
            const now = new THREE.Vector3();
            const steps: { tick: number; step: number; what: string }[] = [];
            let first = -1;
            let last = -1;
            for (let i = 1; i <= TICKS; i++) {
              night.engine.step(1);
              man.drawAt(world as never, world.tick);
              man.root.updateMatrixWorld(true);
              now.copy(own).applyMatrix4(man.head.root.matrixWorld);
              const serving = world.shop.serve !== null;
              if (serving && first < 0) first = world.tick;
              if (serving || (first >= 0 && world.men.Sal.action === "serve"))
                last = world.tick;
              if (i > 1)
                steps.push({
                  tick: world.tick,
                  step: now.distanceTo(was),
                  what: world.men.Sal.action,
                });
              was.copy(now);
            }
            return { steps, first, last: last + AFTER_TICKS };
          };
          const most = (rows: { tick: number; step: number; what: string }[]) =>
            rows.reduce((a, b) => (b.step > a.step ? b : a), {
              tick: -1,
              step: 0,
              what: "",
            });
          // The bar: the same night with no serve in it.
          const plain = crownSteps(false);
          const bar = most(plain.steps);
          // The serve.
          const bought = crownSteps(true);
          const inServe = bought.steps.filter(
            (r) => r.tick >= bought.first && r.tick <= bought.last,
          );
          const over = most(inServe);
          const rest = most(
            bought.steps.filter(
              (r) => r.tick < bought.first || r.tick > bought.last,
            ),
          );
          const large = inServe
            .filter((r) => r.step > 0.03)
            .map((r) => `tick ${r.tick} ${mm(r.step)} mm`);
          console.log(
            `B3114 ${tier}: THE BAR, the drawn crown's largest step in one tick in the night with no Buy (${plain.steps.length} steps, serve set on ${plain.first < 0 ? "no tick" : `tick ${plain.first}`}): ${mm(bar.step)} mm into tick ${bar.tick} (his action "${bar.what}"). OVER THE SERVE (ticks ${bought.first} to ${bought.last}, ${inServe.length} steps): ${mm(over.step)} mm into tick ${over.tick} (his action "${over.what}"); the rest of that night, no bar: ${mm(rest.step)} mm into tick ${rest.tick} (his action "${rest.what}"); steps over the serve past 30 mm: ${large.length ? large.join(", ") : "none"}`,
          );
          expect(plain.first, "the night with no Buy has no serve").toBe(-1);
          expect(inServe.length, "steps over the serve").toBeGreaterThan(100);
          expect(
            over.step,
            `${tier}: the drawn crown's largest step over the serve (${mm(over.step)} mm into tick ${over.tick}) against the largest of the same night with no serve (${mm(bar.step)} mm into tick ${bar.tick})`,
          ).toBeLessThanOrEqual(bar.step);
        } finally {
          man.dispose();
        }
      }, 300_000);
    }
  },
);
