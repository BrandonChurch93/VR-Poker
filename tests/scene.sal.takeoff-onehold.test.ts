// B3753 (3) (the lead, Dec 8, 2026): ONE HOLD A TAKE-OFF, THE SAME WHICHEVER TICK IS DRAWN FIRST.
//
// THE ROW, each tier: a tick of a take-off drawn alone, by a man joined anew who has drawn no other tick, gives
// the same hold as that tick drawn in a run of every tick from the take-off's first: each of the fifteen finger
// joints of the reaching hand turned the same against its parent (its local quaternion, number by number) and
// each fingertip at the same place in the hand's frame.
//
// THE STAGE: that of tests/scene.sal.takeoff-fingers.test.ts (night.later seed 1987, the clippers bought on tick
// 30, named for the take-off after 600 ticks). THE TICKS READ: the ages he carries with the whole grip, over the
// table and under it (60, 61, 66, 76, 100, 162, 189). The ticks on which the grip's weight is under 1 are not
// read: there the fingers are part the clip's curl, which is the drawer's and not the hold's.
//
// WHY: src/scenes/sal/built/serve.ts keeps what it has solved in memos. A memo may only hold what any tick alone
// would solve to; if a hold read from it hangs on the ticks drawn before, a take cut, a replay from a tick, or a
// second eye's draw shows other fingers than the night showed.
//
// AS THIS FILE WAS FIRST WRITTEN (red, no mend in its commit; MEASURED on 0b84ed01, Dec 8, 2026): 0 of 2. A
// fingertip drawn alone stands up to 78.66 mm (rough, age 100) and 84.73 mm (film, ages 162 and 189) from where
// the run has it; six of the seven ages differ on each tier (age 61 does not). The finger solve's memo of poses
// gives a run the fingers of an earlier tick where a tick alone solves from nothing.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

const BUY_ON_TICK = 30;
const NAMED_AFTER_TICKS = 600;
// B10257 (the lead, Dec 17, 2026): since Sal takes the price by hand before he serves and the first serve
// waits for the first hand to begin, the clippers bought on tick 30 do not lie on the table after 600 ticks
// (MEASURED on Q5 5e0e4eadbe: order read 31, his take 36..336, serve from 572, cut by his own ante, the thing
// on the table on tick 851, his serve over 912). The stage goes on, tick by tick, to the first tick the game's
// own rule could name a thing (src/shop/takeoff.ts: no serve runs, Sal not dealing): the bought thing on the
// table, world.shop.serve null, Sal idle. It stops at this many ticks whatever the night does.
const STAGE_ENDS_BY_TICKS = 2400;
const AGES = [60, 61, 66, 76, 100, 162, 189] as const;
const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
// Two draws of one tick by one arithmetic: nothing between them but the order of the sums.
const SAME_TURN = 1e-9;
const SAME_PLACE_M = 1e-7;

interface Hold {
  /** Fifteen local quaternions: each finger's joints 1 to 3. */
  joints: number[][];
  /** Five fingertips (joint 3) in the hand's frame, m. */
  tips: THREE.Vector3[];
}

/** The night up to the tick before the take-off is named, and what to name. */
const stage = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(
    config,
    tablePort,
    night.engine.ctx.random,
    [],
  ) as unknown as {
    at(tick: number, w: Readonly<World>): Inputs;
  };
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
        (t) => typeof t.data?.bought === "string" && t.where === "table",
      )
    )
  )
    night.engine.step(1);
  const thing = world.things.list.find(
    (t) => typeof t.data?.bought === "string" && t.where === "table",
  );
  expect(
    thing,
    `a bought thing lies on the table at tick ${world.tick}`,
  ).toBeDefined();
  const named = { thing: thing!.id, since: world.tick + 1 };
  const side: "L" | "R" = thing!.p[0] < 0 ? "R" : "L";
  const step = (): number => {
    night.engine.step(1);
    (world.shop as { takeOff: unknown }).takeOff = { ...named };
    return world.tick - named.since;
  };
  return { world, side, step };
};

const holdOf = (root: THREE.Object3D, side: "L" | "R"): Hold => {
  root.updateMatrixWorld(true);
  const hand = root.getObjectByName(`hand_${side}`)!;
  const joints: number[][] = [];
  const tips: THREE.Vector3[] = [];
  for (const f of FINGERS) {
    for (const j of [1, 2, 3]) {
      const b = root.getObjectByName(`${f}_${j}_${side}`)!;
      joints.push(b.quaternion.toArray());
      if (j === 3)
        tips.push(hand.worldToLocal(b.getWorldPosition(new THREE.Vector3())));
    }
  }
  return { joints, tips };
};

describe("B3753 (3): a tick of Sal's take-off drawn alone gives the hold that tick has in a run", () => {
  for (const tier of ["rough", "film"] as const) {
    it.skipIf(!builtOnDisk(tier))(
      `${tier}: at ages ${AGES.join(", ")} the fifteen finger joints and the five fingertips are the same alone as in a run`,
      async () => {
        await readTheList();
        // In a run: every tick from the take-off's first drawn by one man.
        const inRun = new Map<number, Hold>();
        let side: "L" | "R" = "L";
        {
          const man = await joinFromDisk(tier);
          seatSal(man, config);
          try {
            man.stepped = false;
            const s = stage();
            side = s.side;
            man.drawAt(s.world as never, s.world.tick);
            const last = Math.max(...AGES);
            for (let age = s.step(); age <= last; age = s.step()) {
              man.drawAt(s.world as never, s.world.tick);
              if ((AGES as readonly number[]).includes(age))
                inRun.set(age, holdOf(man.root, side));
            }
          } finally {
            man.dispose();
          }
        }
        // Alone: the same night stepped to each age, the one tick drawn by a man joined anew.
        const lines: string[] = [];
        let worstTurn = 0;
        let worstPlaceM = 0;
        let worstAge = -1;
        const s = stage();
        let age = -1;
        for (const want of AGES) {
          while (age < want) age = s.step();
          const man = await joinFromDisk(tier);
          seatSal(man, config);
          try {
            man.stepped = false;
            man.drawAt(s.world as never, s.world.tick);
            const alone = holdOf(man.root, side);
            const run = inRun.get(want)!;
            let turn = 0;
            for (let k = 0; k < run.joints.length; k++)
              for (let c = 0; c < 4; c++)
                turn = Math.max(
                  turn,
                  Math.abs(run.joints[k]![c]! - alone.joints[k]![c]!),
                );
            let placeM = 0;
            for (let k = 0; k < run.tips.length; k++)
              placeM = Math.max(
                placeM,
                run.tips[k]!.distanceTo(alone.tips[k]!),
              );
            lines.push(
              `${want}: ${turn.toExponential(1)} / ${(placeM * 1000).toFixed(2)} mm`,
            );
            if (placeM > worstPlaceM) {
              worstPlaceM = placeM;
              worstAge = want;
            }
            worstTurn = Math.max(worstTurn, turn);
          } finally {
            man.dispose();
          }
        }
        console.log(
          `MEASURED B3753 (3) ${tier} hand_${side}: alone against in a run, by age (largest difference in a joint's quaternion number / largest way between a fingertip's two places): ${lines.join("; ")}`,
        );
        expect(
          worstPlaceM,
          `${tier}: a fingertip of hand_${side} drawn alone stands ${(worstPlaceM * 1000).toFixed(2)} mm from where the run has it (age ${worstAge}); by age: ${lines.join("; ")}`,
        ).toBeLessThanOrEqual(SAME_PLACE_M);
        expect(
          worstTurn,
          `${tier}: a finger joint's quaternion differs by ${worstTurn.toExponential(1)} alone against in a run; by age: ${lines.join("; ")}`,
        ).toBeLessThanOrEqual(SAME_TURN);
      },
      300_000,
    );
  }
});
