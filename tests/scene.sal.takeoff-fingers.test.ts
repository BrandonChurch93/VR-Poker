// B3714 (1) (the lead, Dec 8, 2026): THE FINGERS OF THE HAND THAT TAKES A THING OFF THE TABLE.
//
// THE ROW, each tier: over a whole take-off no fingertip steps more than 20 mm in one tick in the hand's own
// frame. The bar's ground (the lead's): a whole curl moves a fingertip about 120 mm and takes at least 6 ticks.
//
// THE STAGE (that of tests/scene.sal.head-takeoff-calledoff.test.ts, not called off): night.later seed 1987, the
// clippers bought on tick 30, the bought thing named for the take-off from the tick it lies asleep on the table and kept named for 220
// ticks (the thing on the table at age 0, in the air from 62, away from 197); Sal on his seat, drawn as the game
// draws, the field written after each step of the night as the shop writes it.
//
// THE MEASURE: for each of the five fingers of the reaching hand, the bone <finger>_3_<side> (the finger's last
// joint; the nail's end is further out and moves more) in the frame of hand_<side>; the step is the way it
// goes from one tick's draw to the next. The hand's own way through the room is not in it (its row is in
// tests/scene.sal.takeoff.test.ts and tests/scene.sal.head-takeoff-calledoff.test.ts).
//
// AS THIS FILE WAS FIRST WRITTEN (red, no mend in its commit; MEASURED on b29d3963, Dec 8, 2026): rough 20
// ticks over the bar, the largest 99.4 mm (thumb, into age 60); film 16 ticks, the largest 110.8 mm (middle,
// into age 196).
//  - age 0: 61.7 mm, both tiers. src/scenes/sal/built/serve.ts `applyArm` copies every finger bone's bind pose
//    over the clip's curl on every tick of a take-off, whatever the arm's share.
//  - ages 1 to 59: 0.0 mm. The blend toward the grip (`applyGripFingers`, not carrying) is handed its own
//    receiver as the second quaternion of slerpQuaternions and gives back its start (the row for that form is
//    tests/scene.sal.slerp-alias.test.ts).
//  - age 60 (carrying, the solved hold begins): rough 99.4 mm, film 101.6 mm.
//  - the solved hold's own steps while he lifts and carries (ages 61 to 68, 76 to 82, 162): up to 75.6 mm on
//    rough, 69.4 mm on film.
//  - ages 191 to 196, where he lets the thing go under the table: up to 79.0 mm on rough, 110.8 mm on film.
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
import { stepToDelivery } from "./scene.sal.delivery";

// The lead's B3714 (1).
const TIP_STEP_M = 0.02;
const BUY_ON_TICK = 30;
const TAKE_OFF_TICKS_READ = 220;
const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
const mm = (m: number): string => (m * 1000).toFixed(1);

interface Over {
  age: number;
  finger: string;
  stepM: number;
}
interface Read {
  side: "L" | "R";
  /** The largest step of any fingertip in one tick, and the age it steps into. */
  largest: Over;
  /** Every tick on which a fingertip steps over the bar: the age stepped into and that tick's largest. */
  over: Over[];
  /** Each finger's largest step and its age. */
  byFinger: Over[];
}

const readTakeOff = async (tier: "rough" | "film"): Promise<Read> => {
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  try {
    man.stepped = false;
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
    // B9600 (the lead, Dec 16, 2026): named from the tick the world itself has the bought thing down, asleep on
    // the table (tests/scene.sal.delivery.ts): the first tick it can be named, and no later one.
    const delivery = stepToDelivery(world, () => night.engine.step(1));
    const thing = delivery?.thing;
    console.log(
      `MEASURED B9600: the bought thing lies asleep on the table at tick ${delivery?.tick} (the shop wrote it bought on ${delivery?.boughtAt}); the take-off is named from ${world.tick + 1}`,
    );
    expect(
      thing,
      `${tier}: a bought thing lies on the table at tick ${world.tick}`,
    ).toBeDefined();
    const named = { thing: thing!.id, since: world.tick + 1 };
    const side = thing!.p[0] < 0 ? "R" : "L";
    const hand = man.root.getObjectByName(`hand_${side}`);
    expect(hand, `${tier}: the bone hand_${side}`).toBeDefined();
    const tips = FINGERS.map((f) => man.root.getObjectByName(`${f}_3_${side}`));
    for (let k = 0; k < FINGERS.length; k++)
      expect(
        tips[k],
        `${tier}: the bone ${FINGERS[k]}_3_${side}`,
      ).toBeDefined();
    const v = new THREE.Vector3();
    const read = (): THREE.Vector3[] => {
      man.root.updateMatrixWorld(true);
      return tips.map((b) =>
        hand!.worldToLocal(b!.getWorldPosition(v)).clone(),
      );
    };
    man.drawAt(world as never, world.tick);
    let was = read();
    const byFinger: Over[] = FINGERS.map((finger) => ({
      age: -1,
      finger,
      stepM: 0,
    }));
    const over: Over[] = [];
    let largest: Over = { age: -1, finger: "", stepM: 0 };
    for (let i = 0; i < TAKE_OFF_TICKS_READ; i++) {
      night.engine.step(1);
      (world.shop as { takeOff: unknown }).takeOff = { ...named };
      man.drawAt(world as never, world.tick);
      const age = world.tick - named.since;
      const now = read();
      let tick: Over = { age, finger: "", stepM: 0 };
      for (let k = 0; k < FINGERS.length; k++) {
        const stepM = now[k]!.distanceTo(was[k]!);
        if (stepM > byFinger[k]!.stepM)
          byFinger[k] = { age, finger: FINGERS[k]!, stepM };
        if (stepM > tick.stepM) tick = { age, finger: FINGERS[k]!, stepM };
      }
      if (tick.stepM > TIP_STEP_M) over.push(tick);
      if (tick.stepM > largest.stepM) largest = tick;
      was = now;
    }
    return { side, largest, over, byFinger };
  } finally {
    man.dispose();
  }
};

describe("B3714 (1): no fingertip of Sal's reaching hand steps more than 20 mm in one tick of a take-off", () => {
  for (const tier of ["rough", "film"] as const) {
    it.skipIf(!builtOnDisk(tier))(
      `${tier}: over ${TAKE_OFF_TICKS_READ} ticks of the clippers' take-off the fingertips' largest step in the hand's frame is ${TIP_STEP_M * 1000} mm or less`,
      async () => {
        const r = await readTakeOff(tier);
        const list = r.over
          .map((o) => `${o.age} ${o.finger} ${mm(o.stepM)}`)
          .join("; ");
        console.log(
          `MEASURED B3714 (1) ${tier} hand_${r.side}: largest ${mm(r.largest.stepM)} mm (${r.largest.finger}, into age ${r.largest.age}); by finger: ${r.byFinger.map((o) => `${o.finger} ${mm(o.stepM)} (age ${o.age})`).join(", ")}; ticks over ${TIP_STEP_M * 1000} mm: ${r.over.length}${list ? `: ${list}` : ""}`,
        );
        expect(
          r.largest.stepM,
          `${tier}: a fingertip of hand_${r.side} steps ${mm(r.largest.stepM)} mm in one tick (${r.largest.finger}, into age ${r.largest.age}); ${r.over.length} ticks over ${TIP_STEP_M * 1000} mm (age finger mm): ${list}`,
        ).toBeLessThanOrEqual(TIP_STEP_M);
      },
      300_000,
    );
  }
});
