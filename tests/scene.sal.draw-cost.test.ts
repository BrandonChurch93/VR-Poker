import { performance } from "node:perf_hooks";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage } from "../src/core/world";
import { builtSal } from "../src/scenes/sal/built";
import { askCheck, posedCheck } from "../src/scenes/sal/built/posedcheck";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { readTheList } from "../src/sound/testing/listread";

/**
 * B1411 (3): Regression guard on Sal's per-tick draw cost during a real night.first walk (seed 9).
 * Catches O(verts) skinning or full-tree updateMatrixWorld regressions in clearStandingGlass (04e1088f)
 * and clearRightStandingProps (b33d6715) before they slow down the 8,000-tick join walk.
 */
describe("Sal draw cost (B1411 (3))", () => {
  const TICKS = 1000;
  const SEED = 9;

  for (const [tier, maxMsPerTick] of [
    ["film", 2.0],
    ["rough", 1.6],
  ] as const) {
    it(`${tier}: sal.draw stays <= ${maxMsPerTick} ms/tick across ${TICKS} ticks of night.first seed ${SEED}`, async () => {
      await readTheList();
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const root = new THREE.Group();
      const stage = {
        root,
        scene: new THREE.Scene(),
        camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
        tier,
        standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
      } as Stage;
      stage.scene.add(root);
      const noStandIn = (): never => {
        throw new Error("stand-in asked");
      };
      const sal = await builtSal({ site: "/", standIn: noStandIn, load: () => joinFromDisk(tier) })(SAL, stage, ctx);
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world = n.engine.world;
      let drawMs = 0;
      let ticks = 0;
      for (let i = 0; i < TICKS && !world.game.over; i++) {
        n.engine.step(1);
        const f: FrameInfo = {
          tick: world.tick,
          shutter: 0,
          next: null,
          frame: 0,
          seed: SEED,
          tier,
          diagnostic: "none",
          captions: false,
        };
        const t0 = performance.now();
        sal.draw(world, f);
        drawMs += performance.now() - t0;
        ticks++;
      }
      sal.dispose?.();
      const msPerTick = drawMs / ticks;
      // A print, no bar (the lead's B3308, Dec 8, 2026): the cost read stands as a number beside the pass.
      console.log(`DRAW COST ${tier}: sal.draw ${msPerTick.toFixed(3)} ms a tick (${drawMs.toFixed(1)} ms over ${ticks} ticks of night.first seed ${SEED}; the bar ${maxMsPerTick} ms a tick)`);
      expect(ticks).toBe(TICKS);
      expect(msPerTick, `${tier} sal.draw ${msPerTick.toFixed(3)} ms/tick (${drawMs.toFixed(1)} ms / ${ticks} ticks)`).toBeLessThanOrEqual(maxMsPerTick);
    });
  }
});

// THE POSE KEPT FOR A DRAW CHECKS ITSELF (the lead's B3926, Dec 8, 2026).
//
// A draw's mixes ask the same pose more than once, and the first posing is kept for that draw and copied back
// (src/scenes/sal/built/man.ts, `posed`): that is where the night's dearest draws lost their cost. This row runs
// seed 2's whole night, film, the list read, with the copy checking itself (src/scenes/sal/built/posedcheck.ts):
// after each copy-back the pose is made again with its guards and the two trees are compared number for number
// by Object.is: his bones' place, turn and size and both matrices of every object under his root. None may
// differ, and the night must copy back more than 10,000 poses, so the row cannot pass with nothing checked.
// The checking is off in the game: only this row sets it, and it is set back when the row ends.
//
// SEEN FAILING, Dec 8, 2026:
//   on the tree before the mend (this row's own commit): 0 poses copied back, so nothing was checked; red on the
//     count (more than 10,000 are asked).
//   on a scratch of the mend that left the step out of the key, never committed: 32,608 poses copied
//     back, 1,068 of them not the pose made again (the first: sal.action.push-a-bet.2 step 0 PLAYS, 250 of
//     2,974 numbers); red on the value, in 88.3 s.
// MEASURED on the mend: 31,432 poses copied back and made again, 0 differ; 90.1 s of the row's 300 (the file alone,
// 11:56 AM MT).
describe("the pose kept for a draw checks itself (B3926)", () => {
  const SEED = 2;
  const COPIED_AT_LEAST = 10_000;
  it(`film: on night.first seed ${SEED} every pose copied back is the pose made again, number for number`, async () => {
    const read = await readTheList();
    expect(read.linesTimed, "the list is read: this is the page's night").toBeGreaterThan(0);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "film", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const noStandIn = (): never => {
      throw new Error("stand-in asked");
    };
    const sal = await builtSal({ site: "/", standIn: noStandIn, load: () => joinFromDisk("film") })(SAL, stage, ctx);
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = n.engine.world;
    posedCheck.copied = 0;
    posedCheck.differ = 0;
    posedCheck.first = "";
    posedCheck.on = true;
    let draws = 0;
    try {
      while (!world.game.over) {
        n.engine.step(1);
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "film", diagnostic: "none", captions: false };
        sal.draw(world, f);
        draws++;
      }
    } finally {
      posedCheck.on = false;
    }
    sal.dispose?.();
    console.log(`THE POSE KEPT FOR A DRAW, film: seed ${SEED}, ${draws} draws (${read.said.split(":")[0]}); ${posedCheck.copied} poses copied back and made again; ${posedCheck.differ} differ${posedCheck.first ? ` (the first: ${posedCheck.first})` : ""}`);
    expect(posedCheck.copied, "poses copied back and checked over the night").toBeGreaterThan(COPIED_AT_LEAST);
    expect(posedCheck.differ, `poses whose copy is not the pose made again${posedCheck.first ? ` (the first: ${posedCheck.first})` : ""}`).toBe(0);
    // The lead's B3948 (1): the switch is off again, so no later row runs with the check on.
    expect(posedCheck.on, "the check is switched off when the row ends").toBe(false);
  }, 300_000);
});

// The lead's B3926, B4029 (2): the askings left out of a draw. His right arm is asked clear of the standing things,
// then of those and each thing on a way in turn, every asking from the pose as it came (man.ts, the clear of his
// right arm). On the 108 ticks of "pull in the pot" in seed 2's dearest 1,000, film, 4.84 of the 5.80 askings a
// draw with one more thing gave the six numbers of the asking before (Report 173). The mend has each asking made
// watch the things not yet read (sip.ts, `RightWatch`) and leaves out the askings that would walk its poses.
// This row has every asking left out made all the same and its six numbers compared with the six kept
// (posedcheck.ts, `askCheck`), over the whole night. It asks that askings were left out and that none differs.
// NOT PROVEN by this row: a stack standing tilted. The watch asks the read things of the points a measure leaves
// out as outside their box (sip.ts, `readHolds`), so the reasoning does not lean on a stack standing upright, but
// no row here sets a tilted stack on a way, and for one the reasoning is all there is.
// SEEN FAILING, Dec 8, 2026:
//   on the tree before the mend (this row's own commit): 0 askings left out, so nothing was checked; red on the
//     count (more than 1,000 are asked), in 80.4 s of the row's 300 (the row alone, 2:04 PM MT).
describe("the askings left out of a draw check themselves (B3926)", () => {
  const SEED = 2;
  const LEFT_OUT_AT_LEAST = 1_000;
  it(`film: on night.first seed ${SEED} every asking left out, made all the same, gives the six numbers kept`, async () => {
    const read = await readTheList();
    expect(read.linesTimed, "the list is read: this is the page's night").toBeGreaterThan(0);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "film", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const noStandIn = (): never => {
      throw new Error("stand-in asked");
    };
    const sal = await builtSal({ site: "/", standIn: noStandIn, load: () => joinFromDisk("film") })(SAL, stage, ctx);
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = n.engine.world;
    askCheck.made = 0;
    askCheck.leftOut = 0;
    askCheck.differ = 0;
    askCheck.first = "";
    askCheck.on = true;
    let draws = 0;
    try {
      while (!world.game.over) {
        n.engine.step(1);
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "film", diagnostic: "none", captions: false };
        sal.draw(world, f);
        draws++;
      }
    } finally {
      askCheck.on = false;
    }
    sal.dispose?.();
    console.log(`THE ASKINGS LEFT OUT OF A DRAW, film: seed ${SEED}, ${draws} draws (${read.said.split(":")[0]}); askings with one more thing on a way: ${askCheck.made} made, ${askCheck.leftOut} left out and made all the same; ${askCheck.differ} differ${askCheck.first ? ` (the first: ${askCheck.first})` : ""}`);
    expect(askCheck.leftOut, "askings left out and checked over the night").toBeGreaterThan(LEFT_OUT_AT_LEAST);
    expect(askCheck.differ, `askings left out whose six numbers, made all the same, are not the six kept${askCheck.first ? ` (the first: ${askCheck.first})` : ""}`).toBe(0);
    expect(askCheck.on, "the check is switched off when the row ends").toBe(false);
  }, 300_000);
});

// The lead's B4187: where the ms of "shuffle (cut in)" go. With both wrists at their limits and his hands nearer
// than 76 mm (a shuffle, a look at his cards, a push of the pot) the wrist's guard (wrist.ts) swings his forearms
// in up to 8 + 8 + 1 tries, and for each try it built the body's whole tree again though only the forearms were
// turned: on the 76 draws of "shuffle (cut in)" in seed 2's dearest 1,000 ticks, film, 54.58 builds of the body's
// tree a draw inside the guard, 0.709 of the guard's 1.358 ms a draw (Report 180).
// This row counts, from here alone and with no switch in the source, the times in a draw the body's tree is built
// BY ITSELF: by a call on the body object that is not part of a build of the whole man's tree from above. The
// body object's own tree-building call is wrapped, and each of its parents' (to know a build from above).
// It asks that in no draw of the night that is more than IN_ONE_DRAW_AT_MOST, that over the night it is no more
// than BY_ITSELF_A_DRAW_AT_MOST a draw, and, so that it cannot pass on nothing counted, that it is over 0 on more
// than DRAWS_WITH_AT_LEAST draws.
// THE TWO NUMBERS (the lead's B4204): each is the mended tree's greatest on seeds 2, 1987 and 3, with no room over
// it (the mean is written to three places, rounded up). MEASURED on scratch, Dec 8, 2026, film, the whole nights
// (71,632 / 122,309 / 102,170 draws), seeds 2 / 1987 / 3:
//   the most in one draw:  mended 111 / 111 / 110;        unmended 400 / 383 / 382.
//   a draw over the night: mended 0.3602 / 0.3707 / 0.3701 (25,805 / 45,344 / 37,810 in all);
//                          unmended 2.051 / 2.136 / 2.124 (146,897 / 261,244 / 217,053 in all).
//   draws with more than 16: mended 1 / 1 / 1; unmended 2,643 / 4,785 / 4,065.
// The row reads seed 2 alone; seeds 1987 and 3 were read on scratch and are not read by a row.
// The one draw with more than 16 on the mended tree is the tick a sip cuts into his idle (tick 9,668 on seed 2,
// 14,612 on seed 1987, 47,764 on seed 3): that draw calls the guard 110 or 111 times, each call building the
// body once. That is not this row's and is not mended here; it is why the first number is 111 and not 11.
// SEEN FAILING, Dec 8, 2026:
//   on the tree before the mend (the row's first commit, f2cd33c9, where it asked 0.5 a draw and nothing of one
//     draw): 2.051 a draw (146,897 in 71,632 draws) against 0.5; red on a value, in 86.6 s of the row's 300 (the
//     row alone, 4:14 PM MT).
//   as it stands now, on scratch with the unmended wrist.ts (f2cd33c9's): "expected 400 to be less than or equal
//     to 111" (tick 9,668), red on a value at the first ask, in 85.6 s of the row's 300 (the row alone, 4:44 PM
//     MT). The second ask was not reached there; its count on that tree is the 2.051 above.
describe("the body's tree built by itself in a draw (B4187)", () => {
  const SEED = 2;
  const IN_ONE_DRAW_AT_MOST = 111;
  const BY_ITSELF_A_DRAW_AT_MOST = 0.371;
  const DRAWS_WITH_AT_LEAST = 1_000;
  it(`film: on night.first seed ${SEED} the body's tree is built by itself no more than ${IN_ONE_DRAW_AT_MOST} times in one draw and ${BY_ITSELF_A_DRAW_AT_MOST} times a draw over the night`, async () => {
    const read = await readTheList();
    expect(read.linesTimed, "the list is read: this is the page's night").toBeGreaterThan(0);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "film", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const noStandIn = (): never => {
      throw new Error("stand-in asked");
    };
    let joined: Awaited<ReturnType<typeof joinFromDisk>> | null = null;
    const sal = await builtSal({ site: "/", standIn: noStandIn, load: async () => (joined = await joinFromDisk("film")) })(SAL, stage, ctx);
    const man = joined as Awaited<ReturnType<typeof joinFromDisk>> | null;
    if (!man) throw new Error("Sal was not joined");
    // The body: the object under his root that holds his bones (what man.ts hands to the wrist's guard).
    let body: THREE.Object3D = man.bones[0]!;
    while (body.parent && body.parent !== man.root) body = body.parent;
    expect(body.parent, "the body stands under his root").toBe(man.root);
    let fromAbove = 0;
    let byItself = 0;
    let parents = 0;
    for (let a: THREE.Object3D | null = body.parent; a; a = a.parent) {
      const was = a.updateMatrixWorld;
      a.updateMatrixWorld = function (this: THREE.Object3D, force?: boolean): void {
        fromAbove++;
        try {
          was.call(this, force);
        } finally {
          fromAbove--;
        }
      };
      parents++;
    }
    const wasBody = body.updateMatrixWorld;
    body.updateMatrixWorld = function (this: THREE.Object3D, force?: boolean): void {
      if (fromAbove === 0) byItself++;
      wasBody.call(this, force);
    };
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = n.engine.world;
    let draws = 0;
    let all = 0;
    let drawsWith = 0;
    let over16 = 0;
    let most = 0;
    let mostAt = "";
    while (!world.game.over) {
      n.engine.step(1);
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "film", diagnostic: "none", captions: false };
      byItself = 0;
      sal.draw(world, f);
      draws++;
      all += byItself;
      if (byItself > 0) drawsWith++;
      if (byItself > 16) over16++;
      if (byItself > most) {
        most = byItself;
        mostAt = `tick ${world.tick}, "${world.men.Sal.action}" since ${world.men.Sal.actionSince}`;
      }
    }
    sal.dispose?.();
    console.log(`THE BODY'S TREE BUILT BY ITSELF, film: seed ${SEED}, ${draws} draws (${read.said.split(":")[0]}); ${parents} parents over the body; built by itself ${all} times in all, ${(all / draws).toFixed(3)} a draw, on ${drawsWith} draws; draws with more than 16: ${over16}; the most in one draw ${most} at ${mostAt}`);
    expect(drawsWith, "draws on which the body's tree is built by itself: with none nothing was counted").toBeGreaterThan(DRAWS_WITH_AT_LEAST);
    expect(most, `the most times the body's tree is built by itself in one draw (at ${mostAt})`).toBeLessThanOrEqual(IN_ONE_DRAW_AT_MOST);
    expect(all / draws, `times a draw the body's tree is built by itself over the night (${all} in ${draws} draws; the most in one draw ${most} at ${mostAt})`).toBeLessThanOrEqual(BY_ITSELF_A_DRAW_AT_MOST);
  }, 300_000);
});
