// B3096 (the lead, Dec 7, 2026, 7:28 PM MT), row (e) of B3088 (2): THE HEAD AS DRAWN CARRIES THE SERVE'S LEAN.
//
// While the shop's serve leans Sal over the felt (src/scenes/sal/built/serve.ts, `applyLean`: his trunk turned
// forward about spine_1 by the serve's plan), his drawn head goes with his trunk. MEASURED by the shop's builder
// at 7:23 PM MT on c6beddd5 (night.later, seed 1987, Buy pressed for the clippers on tick 30): headDrawn.p stood
// up to 262.5 mm (rough) and 261.6 mm (film) from the middle of the drawn skin's box, over 15 mm on 209 and 207
// of the serve's 229 ticks; the sum left the lean out. This file's first run saw the same (see the commit).
//
// THE ROW: on every tick of that serve, on both tiers, drawn as the game draws (the face smooth, on the world's
// own tick after the step), what world.men.Sal.headDrawn reads stands within 15 mm of the middle of the box of
// the drawn head's skin (the neck's skirt left out, in the head's own axes, carried by the head's root: B2948's
// middle), and so does it on the 120 ticks after the serve ends.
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

const WITHIN_M = 0.015;
const BUY_ON_TICK = 30;
const AFTER_TICKS = 120;
const LIMIT_TICKS = 1500;
const mm = (m: number): string => (m * 1000).toFixed(1);

/** The middle of the box of this man's head's skin (the skirt left out) in the head root's own axes; the man on his seat. */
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
interface Part {
  ticks: number;
  far: number;
  farTick: number;
  over: number;
  sum: number;
  unread: number;
}
const part = (): Part => ({
  ticks: 0,
  far: 0,
  farTick: 0,
  over: 0,
  sum: 0,
  unread: 0,
});
const said = (p: Part): string =>
  `${p.ticks} ticks, most ${mm(p.far)} mm (tick ${p.farTick}), mean ${mm(p.ticks ? p.sum / p.ticks : 0)} mm, over ${WITHIN_M * 1000} mm on ${p.over}`;

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))(
  "B3096 (e): Sal's head as drawn carries the serve's lean (night.later, seed 1987, Buy for the clippers on tick 30)",
  () => {
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: within 15 mm of the drawn skin's middle on every tick of the serve and of the 120 ticks after it`, async () => {
        await readTheList();
        const man = await joinFromDisk(tier);
        try {
          // The game's draw.
          man.stepped = false;
          const own = boxMiddleOf(man);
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
              if (n === BUY_ON_TICK) inputs.presses.push("shop.buy:clippers");
              n++;
              return inputs;
            },
          } as unknown as InputSource);
          const inServe = part();
          const after = part();
          const drawn = new THREE.Vector3();
          let ended = -1;
          for (let i = 1; i <= LIMIT_TICKS; i++) {
            night.engine.step(1);
            man.drawAt(world as never, world.tick);
            man.root.updateMatrixWorld(true);
            drawn.copy(own).applyMatrix4(man.head.root.matrixWorld);
            const serving = world.shop.serve !== null;
            if (!serving && inServe.ticks > 0 && ended < 0) ended = i;
            const into = serving ? inServe : ended >= 0 ? after : null;
            if (into) {
              into.ticks++;
              const p = world.men.Sal.headDrawn?.p;
              if (!p) into.unread++;
              else {
                const d = Math.hypot(
                  p[0] - drawn.x,
                  p[1] - drawn.y,
                  p[2] - drawn.z,
                );
                into.sum += d;
                if (d > into.far) [into.far, into.farTick] = [d, i];
                if (d > WITHIN_M) into.over++;
              }
            }
            if (ended >= 0 && i >= ended + AFTER_TICKS) break;
          }
          console.log(
            `B3096 (e) ${tier}: world.men.Sal.headDrawn.p from the drawn skin's middle IN THE SERVE: ${said(inServe)}; on the ${AFTER_TICKS} ticks after it: ${said(after)}`,
          );
          expect(inServe.ticks, "ticks of the serve").toBeGreaterThan(100);
          expect(
            inServe.unread + after.unread,
            "ticks the head was not read",
          ).toBe(0);
          expect(
            inServe.over,
            `${tier}: ticks of the serve the read is over ${WITHIN_M * 1000} mm from the drawn skin's middle (most ${mm(inServe.far)} mm at tick ${inServe.farTick})`,
          ).toBe(0);
          expect(
            after.over,
            `${tier}: ticks after the serve the read is over ${WITHIN_M * 1000} mm from the drawn skin's middle (most ${mm(after.far)} mm at tick ${after.farTick})`,
          ).toBe(0);
        } finally {
          man.dispose();
        }
      }, 300_000);
    }
  },
);
