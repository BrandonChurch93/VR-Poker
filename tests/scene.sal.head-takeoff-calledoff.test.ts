// B3208 (3) (the lead, Dec 7, 2026, 9:42 PM MT): A TAKE-OFF CALLED OFF BEFORE THE TOUCH.
//
// When world.shop.takeOff goes back to null before Sal's hand has touched the thing (the take-off's first 48
// ticks), src/scenes/sal/built/takeoff.ts says his reach runs backward from where the hand is to its rest "at
// <= 60 mm/tick", and his trunk's lean with it (the tracker's `rewind`; its own row is in
// tests/scene.sal.takeoff.test.ts, asked of the tracker alone).
//
// AS THIS FILE WAS FIRST WRITTEN (e91cbc36, red by name, no mend): the drawer (./man.ts) asked the tracker only
// while world.shop.takeOff named a thing, so on the tick of the call it asked nothing: no plan, no lean, his hand
// and his trunk at rest in one tick (MEASURED there: his hand 540.6 mm, his crown 253.2 mm in the one tick).
// THE MEND (the lead's B3291 (2), Dec 8, 2026): the drawer asks the tracker for as long as the tracker holds a
// run back (`held`), and the sum of where his head is drawn is given the take-off his own step last saw named
// (src/scenes/sal/index.ts, headdrawn.ts `takeOffRunBackOf`), from which it finds the same run back.
//
// THE STAGE: night.later seed 1987, the clippers bought on tick 30, the bought thing named for the take-off
// after 600 ticks and the take-off called off at its age CALLED_OFF_AGE (before the touch at 48); both tiers,
// drawn as the game draws. The field is written after each step of the night, as the shop writes it: the shop
// steps after the men (src/core/world.ts, SYSTEM_ORDER).
//
// THE ROWS, each tier:
//  1. the read: on every tick from the call until the reach has run back (CALLED_OFF_AGE ticks),
//     world.men.Sal.headDrawn.p stands within 10 mm of the middle of the box of the drawn head's skin (the bar
//     of tests/scene.sal.head-takeoff.test.ts).
//  2. RED BY NAME, his hand: from the call on, the hold of the reaching hand steps no further in one tick than
//     takeoff.ts's own 60 mm. STILL RED with the run back drawn: one step of 83.7 mm, into the age the run back
//     has come down to the reach's age 3, the same step the reach OUT makes into its age 4 (83.5 mm; both
//     printed). It is not the tracker's: the hand goes 82 mm up or down in that one tick, where the arm's own
//     guard over Sal's glass (src/scenes/sal/built/serve.ts `applyArm`: a target within SAL_GLASS_CLEAR_R + 0.06
//     of his glass and under its top + 0.08 is set to its top + 0.08) takes hold of the target or lets it go.
//     No bar is moved; the mend of that guard is not in this file's commit.
//  3. his crown: from the call on, the drawn crown steps no further in one tick than it did on the reach out
//     before the call (the bar is read by the row: a reach run backward is no faster than the reach).
// The ticks before the call and the 60 ticks after the run back are read beside row 1, no bar.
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
// src/scenes/sal/built/takeoff.ts, makeTakeOffTracker: "runs the reach curve backward ... at <= 60 mm/tick".
const HAND_STEP_M = 0.06;
const BUY_ON_TICK = 30;
const NAMED_AFTER_TICKS = 600;
// B10257 (the lead, Dec 17, 2026): since Sal takes the price by hand before he serves and the first serve
// waits for the first hand to begin, the clippers bought on tick 30 do not lie on the table after 600 ticks
// (MEASURED on Q5 5e0e4eadbe: order read 31, his take 36..336, serve from 572, cut by his own ante, the thing
// on the table on tick 851, his serve over 912). The stage goes on, tick by tick, to the first tick the game's
// own rule could name a thing (src/shop/takeoff.ts: no serve runs, Sal not dealing): the bought thing on the
// table, world.shop.serve null, Sal idle. It stops at this many ticks whatever the night does.
// MEASURED on this stage, both tiers: the thing named on tick 913; row 2's hand 40.2 mm on the reach out and
// 40.1 mm from the call on (the header's 83.7 mm was read on the stage of tick 601).
const STAGE_ENDS_BY_TICKS = 2400;
const CALLED_OFF_AGE = 40;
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
/** The top middle of the same box, the crown of tests/scene.sal.serve-step.test.ts. */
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

interface Staged {
  thingWhere: string;
  since: number;
  before: Part;
  back: Part;
  after: Part;
  /** The largest step in one tick, metres, and the age it steps into. */
  handOut: [number, number];
  handBack: [number, number];
  crownOut: [number, number];
  crownBack: [number, number];
}

const stage = async (tier: "rough" | "film"): Promise<Staged> => {
  await readTheList();
  const man = await joinFromDisk(tier);
  try {
    // The game's draw.
    man.stepped = false;
    const own = boxMiddleOf(man);
    const crownOwn = crownOf(man);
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
          (t) => typeof t.data?.bought === "string" && t.where === "table",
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
    // His reaching hand: the side takeoff.ts takes (the thing's side of the table).
    const hold = thing!.p[0] < 0 ? man.body.holds.R : man.body.holds.L;
    const out: Staged = {
      thingWhere: "",
      since,
      before: part(),
      back: part(),
      after: part(),
      handOut: [0, 0],
      handBack: [0, 0],
      crownOut: [0, 0],
      crownBack: [0, 0],
    };
    const drawn = new THREE.Vector3();
    const hand = new THREE.Vector3();
    const crown = new THREE.Vector3();
    const handWas = new THREE.Vector3();
    const crownWas = new THREE.Vector3();
    // The tick before the naming, for the first step.
    man.drawAt(world as never, world.tick);
    man.root.updateMatrixWorld(true);
    hold.getWorldPosition(handWas);
    crownWas.copy(crownOwn).applyMatrix4(man.head.root.matrixWorld);
    for (let i = 0; i < 2 * CALLED_OFF_AGE + AFTER_TICKS; i++) {
      night.engine.step(1);
      const age = world.tick - since;
      (world.shop as { takeOff: unknown }).takeOff =
        age < CALLED_OFF_AGE ? { ...named } : null;
      man.drawAt(world as never, world.tick);
      man.root.updateMatrixWorld(true);
      drawn.copy(own).applyMatrix4(man.head.root.matrixWorld);
      hold.getWorldPosition(hand);
      crown.copy(crownOwn).applyMatrix4(man.head.root.matrixWorld);
      const handStep = hand.distanceTo(handWas);
      const crownStep = crown.distanceTo(crownWas);
      handWas.copy(hand);
      crownWas.copy(crown);
      const called = age >= CALLED_OFF_AGE;
      const h = called ? out.handBack : out.handOut;
      const k = called ? out.crownBack : out.crownOut;
      if (handStep > h[0]) [h[0], h[1]] = [handStep, age];
      if (crownStep > k[0]) [k[0], k[1]] = [crownStep, age];
      const into = !called
        ? out.before
        : age < 2 * CALLED_OFF_AGE
          ? out.back
          : out.after;
      into.ticks++;
      const p = world.men.Sal.headDrawn?.p;
      if (!p) into.unread++;
      else {
        const d = Math.hypot(p[0] - drawn.x, p[1] - drawn.y, p[2] - drawn.z);
        into.sum += d;
        if (d > into.far) [into.far, into.farTick] = [d, age];
        if (d > WITHIN_M) into.over++;
      }
    }
    out.thingWhere = thing!.where;
    console.log(
      `B3208 (3) ${tier} (ticks said by their age; the thing named on tick ${since}, the take-off called off at age ${CALLED_OFF_AGE}, the thing ${out.thingWhere === "table" ? "still on the table" : `"${out.thingWhere}"`}): THE READ, world.men.Sal.headDrawn.p from the drawn skin's middle: before the call ${said(out.before)}; from the call, ${CALLED_OFF_AGE} ticks: ${said(out.back)}; on the ${AFTER_TICKS} ticks after: ${said(out.after)}. HIS REACHING HAND's largest step in one tick: on the reach out ${mm(out.handOut[0])} mm (into age ${out.handOut[1]}), from the call on ${mm(out.handBack[0])} mm (into age ${out.handBack[1]}). HIS DRAWN CROWN's largest step in one tick: on the reach out ${mm(out.crownOut[0])} mm (into age ${out.crownOut[1]}), from the call on ${mm(out.crownBack[0])} mm (into age ${out.crownBack[1]})`,
    );
    return out;
  } finally {
    man.dispose();
  }
};

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))(
  "B3208 (3): Sal as drawn when a take-off is called off before the touch (night.later, seed 1987, the clippers bought on tick 30, named for the take-off after 600 ticks, called off at age 40)",
  () => {
    const staged = new Map<string, Promise<Staged>>();
    const of = (tier: "rough" | "film"): Promise<Staged> => {
      if (!staged.has(tier)) staged.set(tier, stage(tier));
      return staged.get(tier)!;
    };
    for (const tier of ["rough", "film"] as const) {
      it(`${tier}: the read stands within 10 mm of the drawn skin's middle on every tick from the call`, async () => {
        const s = await of(tier);
        expect(s.thingWhere, "the thing was not taken").toBe("table");
        expect(s.back.ticks, "ticks from the call").toBe(CALLED_OFF_AGE);
        expect(
          s.before.unread + s.back.unread + s.after.unread,
          "ticks the head was not read",
        ).toBe(0);
        expect(
          s.back.over,
          `${tier}: ticks from the call the read is over ${WITHIN_M * 1000} mm from the drawn skin's middle (most ${mm(s.back.far)} mm at age ${s.back.farTick})`,
        ).toBe(0);
      }, 300_000);
      it(`${tier}: from the call on his reaching hand steps no further in one tick than ${HAND_STEP_M * 1000} mm`, async () => {
        const s = await of(tier);
        expect(
          s.handBack[0],
          `${tier}: his reaching hand's largest step from the call on (${mm(s.handBack[0])} mm into age ${s.handBack[1]}; on the reach out ${mm(s.handOut[0])} mm into age ${s.handOut[1]}). RED BY NAME: where the two are the same step, it is the arm's guard over Sal's glass (serve.ts applyArm) taking or leaving the target in one tick, on the reach out as on the run back`,
        ).toBeLessThanOrEqual(HAND_STEP_M);
      }, 300_000);
      it(`${tier}: from the call on his drawn crown steps no further in one tick than on the reach out`, async () => {
        const s = await of(tier);
        expect(
          s.crownBack[0],
          `${tier}: the drawn crown's largest step from the call on (${mm(s.crownBack[0])} mm into age ${s.crownBack[1]}) against the largest of the reach out (${mm(s.crownOut[0])} mm into age ${s.crownOut[1]})`,
        ).toBeLessThanOrEqual(s.crownOut[0]);
      }, 300_000);
    }
  },
);
