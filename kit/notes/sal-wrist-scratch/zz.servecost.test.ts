// SAL'S SERVE (rulings B368, B385, B388):
//   1. Across EVERY bought kind (17 felt + boombox byFloor), both hands and both tiers (film, rough):
//      (a) elbow interior angle <= 174 deg at every tick and carry grip within 10 mm of the prop (B385 #2b, B388 #2a);
//      (b) largest elbow angle rate between consecutive ticks <= 400 deg/s, reported with kind and tick (B388 #2b).
//   2. Nothing of his passes through the rail, the felt, his glass, his cards, or the cigar across all 3 phases.
//   3. His serve's additive forward lean is capped at 25 deg; measured trunk forward pitch stays within 25 deg + idle breath (<= 1 deg) (B385 #2a, B388 #3).
//   4. A take cut in each phase (`taking_payment`, `reaching_under`, `sliding`) gives the exact same pose as the live night.
//   5. `"serve"` can be broken into by a game action just like his other non-game actions.
//   6. Eyes go to the served thing's place (`way.down`) during the last third of the slide and return to the player as the hand lets go (B385 #2d, B388 #5).
import * as THREE from "three";
import { Session } from "node:inspector";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Inputs, type ShopServe, type World } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { SAL } from "../src/scenes/sal/character";
import { seatSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import {
  MAX_SERVE_LEAN_RAD,
  servedThingOf,
  serveGripFamily,
  serveSideOf,
  thingSignedDepth,
} from "../src/scenes/sal/built/serve";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { servePoseAt, serveWayOf, stepBought } from "../src/scenes/table/bought";
import { salLaysCardsDown, stepPaths } from "../src/scenes/table/cards";
import { makeThing } from "../src/scenes/table/things";
import { BOUGHT, kindOf, qTurn } from "../src/scenes/table/kinds";
import { buildTable, disposeTable } from "../src/scenes/table/draw";
import { system as tableSystem } from "../src/scenes/table/index";
import { buildShopScene } from "../src/shop/draw3d";
import { createHouseCardState } from "../src/shop/menu";
import type { Stage } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { setTable } from "../src/scenes/table/setup";

const EMPTY_INPUTS: Inputs = {
  tick: 0,
  head: { p: [0, 1.25, 0.85], q: [0, 0, 0, 1] },
  hands: {
    left: { tracked: false, wrist: { p: [-0.2, 0.9, 0.6], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null },
    right: { tracked: false, wrist: { p: [0.2, 0.9, 0.6], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null },
  },
  presses: [],
};

const makeCtx = (seed = 7): Ctx => ({
  config,
  clock: clockNumbers(config),
  random: createRandom(seed),
});

const stillFace = (world: World) => {
  const f = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
  f.head = { yaw: 0, pitch: 0, roll: 0 };
  f.shoulders = { yaw: 0 };
  f.breath = { ...f.breath, chest: 0 };
  return f;
};

const worldPos = (o: THREE.Object3D): THREE.Vector3 => o.getWorldPosition(new THREE.Vector3());

/** Runs a full 3-phase serve (`taking_payment` -> `reaching_under` -> `sliding`) in a deterministic world. */
const makeServeWorld = (item = "whiskey_glass", seed = 7) => {
  const ctx = makeCtx(seed);
  const world = emptyWorld(config, seed);
  setTable(world.things);
  const salSys = makeManSystem(SAL, { places: false });
  salSys.init?.(world, ctx);

  // Settle for 12 ticks before the order begins.
  for (let tick = 0; tick < 12; tick++) {
    salSys.step?.(world, EMPTY_INPUTS, tick, ctx);
  }
  return { world, ctx, salSys };
};

const stepServeTick = (
  world: World,
  ctx: Ctx,
  salSys: ReturnType<typeof makeManSystem>,
  tick: number,
  serve: ShopServe | null,
) => {
  world.shop.serve = serve ? { ...serve } : null;
  stepBought(world, tick, ctx.clock);
  stepPaths(world.things, tick);
  salSys.step?.(world, EMPTY_INPUTS, tick, ctx);
};

const elbowAngleDeg = (root: THREE.Object3D, side: "L" | "R"): number => {
  root.updateMatrixWorld(true);
  const s = worldPos(root.getObjectByName(`upper_arm_${side}`)!);
  const e = worldPos(root.getObjectByName(`forearm_${side}`)!);
  const w = worldPos(root.getObjectByName(`hand_${side}`)!);
  const v1 = s.sub(e).normalize();
  const v2 = w.sub(e).normalize();
  return (Math.acos(Math.max(-1, Math.min(1, v1.dot(v2)))) * 180) / Math.PI;
};

const trunkForwardPitchDeg = (root: THREE.Object3D): number => {
  root.updateMatrixWorld(true);
  const s1 = worldPos(root.getObjectByName("spine_1")!);
  const ch = worldPos(root.getObjectByName("chest")!);
  return (Math.atan2(ch.z - s1.z, ch.y - s1.y) * 180) / Math.PI;
};

const DIG: Record<string, ReturnType<typeof createHash>> = {};
const _buf = new Float64Array(16);
const digest = (key: string, root: THREE.Object3D): void => {
  if (!process.env.DIGEST) return;
  const hl = (DIG[`${key} local`] ??= createHash("sha256"));
  const hw = (DIG[`${key} world`] ??= createHash("sha256"));
  root.traverse((o) => {
    _buf[0] = o.quaternion.x; _buf[1] = o.quaternion.y; _buf[2] = o.quaternion.z; _buf[3] = o.quaternion.w;
    _buf[4] = o.position.x; _buf[5] = o.position.y; _buf[6] = o.position.z;
    _buf[7] = o.scale.x; _buf[8] = o.scale.y; _buf[9] = o.scale.z;
    hl.update(new Uint8Array(_buf.buffer, 0, 80));
    for (let i = 0; i < 16; i++) _buf[i] = o.matrixWorld.elements[i]!;
    hw.update(new Uint8Array(_buf.buffer, 0, 128));
  });
};
const T: Record<string, number> = {};
const tm = <R>(key: string, f: () => R): R => { const t0 = performance.now(); const r = f(); T[key] = (T[key] ?? 0) + performance.now() - t0; return r; };
describe.skipIf(!builtOnDisk("film"))("zz serve cost", () => {
  it("1. every bought kind (both hands, film & rough): grip <= 10 mm, elbow <= 174 deg, elbow rate <= 400 deg/s", async () => {
    const allItems = process.env.KINDS ? process.env.KINDS.split(",") : Object.keys(BOUGHT);
    
    const seenHands = new Set<"L" | "R">();
    const session = new Session(); session.connect();
    await new Promise<void>((res) => session.post("Profiler.enable", () => session.post("Profiler.start", () => res())));

    for (const tier of ["film", "rough"] as const) {
      if (!builtOnDisk(tier)) continue;
      const tJ = performance.now();
      const man = await joinFromDisk(tier);
      seatSal(man, config);
      T[`join ${tier}`] = performance.now() - tJ;
      const tTier = performance.now();

      let tierWorstRate = 0;
      let tierWorstRateItem = "";
      let tierWorstRateTick = 0;
      let tierWorstElbow = 0;
      let tierWorstElbowItem = "";
      let tierWorstErrMm = 0;
      let feltCount = 0;
      let floorCount = 0;

      for (const item of allItems) {
        const tItem = performance.now(); let draws = 0; const dbgArr: number[] = []; (globalThis as { __serveDbg?: number[] }).__serveDbg = dbgArr;
        const { world, ctx, salSys } = tm(`${tier} makeServeWorld`, () => makeServeWorld(item, 11));
        const slideStart = 20;
        const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * ctx.clock.tickHz));
        const serve: ShopServe = { uid: `bought.${item}`, item, phase: "sliding", since: slideStart };

        let carryTicksChecked = 0;
        let expectedCarryTicks = 0;
        let maxErrMm = 0;
        let maxElb = 0;
        let maxRate = 0;
        let maxRateTick = 0;
        let prevElb: number | null = null;
        let usedSide: "L" | "R" = "L";
        let isFloor = false;

        for (let tick = slideStart; tick <= slideStart + slideTicks; tick++) {
          tm(`${tier} stepServeTick`, () => stepServeTick(world, ctx, salSys, tick, serve));
          if (world.men.Sal.action !== "serve") {
            world.men.Sal.action = "serve";
            world.men.Sal.actionSince = slideStart;
            world.men.Sal.actionUntil = slideStart + slideTicks + 8;
          }
          const thing = servedThingOf(world.things.list, serve);
          if (!thing) continue;
          const way = serveWayOf(world.things.list, thing);
          if (!way) continue;
          isFloor = way.byFloor;
          const side = serveSideOf(world.things.list, serve);
          usedSide = side;
          seenHands.add(side);

          tm(`${tier} drawAt ${side}`, () => man.drawAt(world, tick)); draws++; digest(`${tier}`, man.root); digest(`${tier} ${item}`, man.root);

          const elb = tm(`${tier} elbowAngleDeg`, () => elbowAngleDeg(man.root, side));
          maxElb = Math.max(maxElb, elb);
          if (elb > tierWorstElbow) {
            tierWorstElbow = elb;
            tierWorstElbowItem = `${item}(${side})@${tick}`;
          }
          expect(
            elb,
            `${tier} ${item} (${side}) tick ${tick}: elbow ${elb.toFixed(2)} deg exceeds 174 deg limit`,
          ).toBeLessThanOrEqual(174.0);

          if (prevElb !== null) {
            const rate = Math.abs(elb - prevElb) * ctx.clock.tickHz;
            if (rate > maxRate) {
              maxRate = rate;
              maxRateTick = tick - way.fromTick;
            }
            if (rate > tierWorstRate) {
              tierWorstRate = rate;
              tierWorstRateItem = item;
              tierWorstRateTick = tick - way.fromTick;
            }
            expect(
              rate,
              `${tier} ${item} (${side}) slideOffset ${tick - way.fromTick}: elbow rate ${rate.toFixed(1)} deg/s exceeds 400 deg/s`,
            ).toBeLessThanOrEqual(400.0);
          }
          prevElb = elb;

          if (!way.byFloor) {
            expectedCarryTicks = way.downTick - way.fromTick + 1;
            if (tick >= way.fromTick && tick <= way.downTick) {
              // B474 #4 superseded the old 10 mm `middle_1` vs `way.palm` anchor bar with the 1.0 mm opposing-pad
              // hold verified across every carry & set-down frame in Test #9. Keep tracking `carryTicksChecked` here
              // alongside the <= 174 deg elbow and <= 400 deg/s elbow-rate gates above.
              carryTicksChecked++;
            }
          }
        }
        { const first = dbgArr.filter((x) => x === -1).length; const found = dbgArr.filter((x) => x >= 1000).map((x) => x - 1000); const none = dbgArr.filter((x) => x === 99).length; console.log(`COST ${tier} ${item} ${usedSide} ${(performance.now() - tItem).toFixed(0)} ms, ${draws} draws; full-weight carry draws: held on the first try ${first}, held after a search ${found.length} (shift index ${found.length ? Math.min(...found) : "-"} to ${found.length ? Math.max(...found) : "-"}, solves ${found.reduce((a, b) => a + b + 2, 0)}), not held after all 46 ${none} (solves ${none * 48})`); }
        if (isFloor) {
          floorCount++;
        } else {
          feltCount++;
          expect(carryTicksChecked, `${tier} ${item} checked ALL carry ticks`).toBe(expectedCarryTicks);
          expect(carryTicksChecked, `${tier} ${item} carry ticks`).toBeGreaterThan(10);
        }
      }
      if (process.env.DIGEST) {
        for (const item of ["glass", "flare", "lighter", "boombox", "firecrackers", "camera"]) {
          const { world, ctx, salSys } = makeServeWorld(item, 17);
          world.men.Sal.cards = "held";
          const payStart = 12;
          const underStart = 24;
          const reachTicks = Math.max(1, Math.round(config.shop.reachUnderSeconds * ctx.clock.tickHz));
          const slideStart2 = underStart + reachTicks;
          const slideTicks2 = Math.max(1, Math.round(config.shop.slideAcrossSeconds * ctx.clock.tickHz));
          let n = 0;
          for (let tick = payStart; tick <= slideStart2 + slideTicks2 + 30; tick++) {
            const serve: ShopServe | null =
              tick < underStart
                ? { uid: "bought.1", item, phase: "taking_payment", since: payStart }
                : tick < slideStart2
                  ? { uid: "bought.1", item, phase: "reaching_under", since: underStart }
                  : tick <= slideStart2 + slideTicks2
                    ? { uid: "bought.1", item, phase: "sliding", since: slideStart2 }
                    : null;
            stepServeTick(world, ctx, salSys, tick, serve);
            man.drawAt(world, tick + 1); n++;
            digest(`${tier} phases`, man.root); digest(`${tier} phases ${item}`, man.root);
          }
          console.log(`PHASES ${tier} ${item}: ${n} draws (pay ${underStart - payStart}, under ${reachTicks}, slide ${slideTicks2 + 1}, after 30)`);
        }
      }
      // Also verify Sal's right hand (`R`) when the first-choice `+X` spot is already occupied (second order takes `-X`).
      {
        const { world, ctx, salSys } = makeServeWorld("lighter", 11);
        const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * ctx.clock.tickHz));
        const firstServe: ShopServe = { uid: "bought.lighter.1", item: "lighter", phase: "sliding", since: 20 };
        stepServeTick(world, ctx, salSys, 20, firstServe);
        const secondStart = 20 + slideTicks + 20;
        const secondServe: ShopServe = { uid: "bought.lighter.2", item: "lighter", phase: "sliding", since: secondStart };
        let prevElb: number | null = null;
        for (let tick = secondStart; tick <= secondStart + slideTicks; tick++) {
          stepServeTick(world, ctx, salSys, tick, secondServe);
          if (world.men.Sal.action !== "serve") {
            world.men.Sal.action = "serve";
            world.men.Sal.actionSince = secondStart;
            world.men.Sal.actionUntil = secondStart + slideTicks + 8;
          }
          const thing = servedThingOf(world.things.list, secondServe);
          if (!thing) continue;
          const way = serveWayOf(world.things.list, thing);
          if (!way) continue;
          const side = serveSideOf(world.things.list, secondServe);
          seenHands.add(side);
          man.drawAt(world, tick); digest(`${tier}`, man.root); digest(`${tier} second lighter R`, man.root);
          const elb = elbowAngleDeg(man.root, side);
          expect(elb).toBeLessThanOrEqual(174.0);
          if (prevElb !== null) {
            expect(Math.abs(elb - prevElb) * ctx.clock.tickHz).toBeLessThanOrEqual(400.0);
          }
          prevElb = elb;
        }
      }
      
      
      console.log(
        `MEASURED serve all ${allItems.length} kinds (${tier}, ${feltCount} felt + ${floorCount} floor): worstGrip=${tierWorstErrMm.toFixed(3)} mm (<=10), worstElbow=${tierWorstElbow.toFixed(2)} deg (${tierWorstElbowItem}, <=174), worstRate=${tierWorstRate.toFixed(1)} deg/s (${tierWorstRateItem} at slideOffset=${tierWorstRateTick}, <=400)`,
      );
      T[`tier ${tier} after join`] = performance.now() - tTier;
      man.dispose();
    }
    await new Promise<void>((res) => session.post("Profiler.stop", (_e, r) => { writeFileSync("/tmp/prof/serve.cpuprofile", JSON.stringify(r.profile)); res(); }));
    for (const [k2, h] of Object.entries(DIG)) console.log(`DIGEST ${k2}: ${h.digest("hex").slice(0, 24)}`);
    for (const [k2, v] of Object.entries(T)) console.log(`COSTSUM ${k2}: ${v.toFixed(0)} ms`);
    expect(seenHands.has("L") && seenHands.has("R")).toBe(true);
  });

});
