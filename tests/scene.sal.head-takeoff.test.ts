// B3174 (3) (the lead, Dec 7, 2026, 9:12 PM MT): THE HEAD AS DRAWN CARRIES THE TAKE-OFF'S LEAN.
//
// When the shop names a thing in world.shop.takeOff, Sal takes it back off the table by hand over 228 ticks
// (src/scenes/sal/built/takeoff.ts) and his trunk leans as in a serve, up to 25 degrees about spine_1. The sum
// left that lean out (its plan was kept by the drawer from draw to draw). MEASURED by the hands' builder on
// 80f8c892 (night.later seed 1987, Buy for the clippers on tick 30, world.shop.takeOff named for the bought
// thing from tick 601, Sal drawn from disk each tick): headDrawn's middle stood up to 261 mm from the drawn
// head's middle.
//
// THE ROW, the lead's bar: on every tick of that take-off (its 228 ticks), on both tiers, drawn as the game draws
// (the face smooth, on the world's own tick after the step), world.men.Sal.headDrawn.p stands within 10 mm of the
// middle of the box of the drawn head's skin (B2948's middle, as tests/scene.sal.head-serve.test.ts reads it).
// The 60 ticks after it and `next` of the tick before are read beside it with no bar.
//
// HOW THE TAKE-OFF IS STAGED: the shop's own step writes world.shop.takeOff from its state on every tick, so the
// field is written again after each step of the night; the table's step of the next tick reads it and moves the
// thing (src/scenes/table/takeoff.ts), and the drawer and the sum read the same world.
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

const WITHIN_M = 0.01;
const BUY_ON_TICK = 30;
const NAMED_AFTER_TICKS = 600;
// B10257 (the lead, Dec 17, 2026): since Sal takes the price by hand before he serves and the first serve
// waits for the first hand to begin, the clippers bought on tick 30 do not lie on the table after 600 ticks
// (MEASURED on Q5 5e0e4eadbe: order read 31, his take 36..336, serve from 572, cut by his own ante, the thing
// on the table on tick 851, his serve over 912). The stage goes on, tick by tick, to the first tick the game's
// own rule could name a thing (src/shop/takeoff.ts: no serve runs, Sal not dealing): the bought thing on the
// table, world.shop.serve null, Sal idle. It stops at this many ticks whatever the night does.
const STAGE_ENDS_BY_TICKS = 2400;
const TAKE_OFF_TICKS = 228;
const AFTER_TICKS = 60;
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
  "B3174 (3): Sal's head as drawn carries the take-off's lean (night.later, seed 1987, the clippers bought on tick 30 and named for the take-off after 600 ticks)",
  () => {
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: within 10 mm of the drawn skin's middle on every tick of the take-off`, async () => {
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
          for (let i = 0; i < NAMED_AFTER_TICKS; i++) night.engine.step(1);
          while (
            world.tick < STAGE_ENDS_BY_TICKS &&
            !(
              world.shop.serve === null &&
              world.men.Sal.action === "idle" &&
              world.things.list.some(
                (t) =>
                  typeof t.data?.bought === "string" && t.where === "table",
              )
            )
          )
            night.engine.step(1);
          const thing = world.things.list.find(
            (t) => typeof t.data?.bought === "string" && t.where === "table",
          );
          expect(thing, "the bought thing lies on the table").toBeDefined();
          const since = world.tick + 1;
          const named = { thing: thing!.id, since };
          const inTake = part();
          const after = part();
          const nextOf = part();
          const drawn = new THREE.Vector3();
          let before: readonly number[] | undefined;
          let goneOn = -1;
          for (let i = 0; i < TAKE_OFF_TICKS + AFTER_TICKS; i++) {
            night.engine.step(1);
            const age = world.tick - since;
            (world.shop as { takeOff: unknown }).takeOff =
              age < TAKE_OFF_TICKS - 1 ? { ...named } : null;
            if (goneOn < 0 && thing!.where === "away") goneOn = age;
            man.drawAt(world as never, world.tick);
            man.root.updateMatrixWorld(true);
            drawn.copy(own).applyMatrix4(man.head.root.matrixWorld);
            const into = age < TAKE_OFF_TICKS ? inTake : after;
            into.ticks++;
            const read = world.men.Sal.headDrawn;
            const p = read?.p;
            if (!p) into.unread++;
            else {
              const d = Math.hypot(
                p[0] - drawn.x,
                p[1] - drawn.y,
                p[2] - drawn.z,
              );
              into.sum += d;
              if (d > into.far) [into.far, into.farTick] = [d, age];
              if (d > WITHIN_M) into.over++;
            }
            if (before && age < TAKE_OFF_TICKS) {
              const d = Math.hypot(
                before[0]! - drawn.x,
                before[1]! - drawn.y,
                before[2]! - drawn.z,
              );
              nextOf.ticks++;
              nextOf.sum += d;
              if (d > nextOf.far) [nextOf.far, nextOf.farTick] = [d, age];
              if (d > WITHIN_M) nextOf.over++;
            }
            before = read?.next?.p;
          }
          console.log(
            `B3174 (3) ${tier}: world.men.Sal.headDrawn.p from the drawn skin's middle IN THE TAKE-OFF (ticks said by their age, the thing named on tick ${since}, away at age ${goneOn}): ${said(inTake)}; on the ${AFTER_TICKS} ticks after it: ${said(after)}; next of the tick before, no bar: ${said(nextOf)}`,
          );
          expect(goneOn, "the age at which the thing is away").toBeGreaterThan(
            0,
          );
          expect(inTake.ticks, "ticks of the take-off").toBe(TAKE_OFF_TICKS);
          expect(
            inTake.unread + after.unread,
            "ticks the head was not read",
          ).toBe(0);
          expect(
            inTake.over,
            `${tier}: ticks of the take-off the read is over ${WITHIN_M * 1000} mm from the drawn skin's middle (most ${mm(inTake.far)} mm at age ${inTake.farTick})`,
          ).toBe(0);
        } finally {
          man.dispose();
        }
      }, 300_000);
    }
  },
);
