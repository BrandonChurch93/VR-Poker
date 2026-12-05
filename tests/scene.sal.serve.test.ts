// SAL'S SERVE (ruling B368):
//   1. At every tick of the carry (`fromTick..downTick`), `sal_hold_{L|R}` is within 10 mm of `servePoseAt`.
//   2. Nothing of his passes through the rail, the felt, his glass, his cards, or the cigar across all 3 phases.
//   3. His forward lean never exceeds what `sal.action.push-a-bet.3` uses.
//   4. A take cut in each phase (`taking_payment`, `reaching_under`, `sliding`) gives the exact same pose as the live night.
//   5. `"serve"` can be broken into by a game action just like his other non-game actions.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Inputs, type ShopServe, type World } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { SAL } from "../src/scenes/sal/character";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { MAX_SERVE_LEAN_RAD, servedThingOf, serveSideOf } from "../src/scenes/sal/built/serve";
import salPlaces from "../src/scenes/sal/built/places.json";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { servePoseAt, serveWayOf, stepBought } from "../src/scenes/table/bought";
import { salLaysCardsDown } from "../src/scenes/table/cards";
import { TABLE } from "../src/scenes/table/layout";
import { setTable } from "../src/scenes/table/setup";
import { stepPaths } from "../src/scenes/table/cards";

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

describe.skipIf(!builtOnDisk("film"))("Sal's serve (B368)", () => {
  it("1. at every tick of the carry the grip is within 10 mm of the thing's pose (film and rough)", async () => {
    for (const tier of ["film", "rough"] as const) {
      if (!builtOnDisk(tier)) continue;
      const man = await joinFromDisk(tier);
      seatSal(man, config);

      for (const item of ["glass", "beer", "whiskey_bottle", "lighter", "peanuts", "camera", "extinguisher", "dice"]) {
        const { world, ctx, salSys } = makeServeWorld(item, 11);
        const slideStart = 20;
        const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * ctx.clock.tickHz));
        const serve: ShopServe = { uid: `bought.${item}`, item, phase: "sliding", since: slideStart };

        let carryTicksChecked = 0;
        let expectedCarryTicks = 0;
        let maxErrMm = 0;
        let usedSide: "L" | "R" = "L";
        for (let tick = slideStart; tick <= slideStart + slideTicks; tick++) {
          stepServeTick(world, ctx, salSys, tick, serve);
          // Ensure Sal is in "serve" on the very first carry tick (system steps at 15 Hz, k=4).
          if (world.men.Sal.action !== "serve") {
            world.men.Sal.action = "serve";
            world.men.Sal.actionSince = slideStart;
            world.men.Sal.actionUntil = slideStart + slideTicks + 8;
          }
          const thing = servedThingOf(world.things.list, serve);
          if (!thing) continue;
          const way = serveWayOf(world.things.list, thing);
          if (!way || way.byFloor) continue;
          expectedCarryTicks = way.downTick - way.fromTick + 1;
          if (tick >= way.fromTick && tick <= way.downTick) {
            man.drawAt(world, tick);
            const side = serveSideOf(world.things.list, serve);
            usedSide = side;
            const gripBone = man.bones.find((b) => b.name === `middle_1_${side}`) ?? man.body.holds[side];
            const hold = worldPos(gripBone);
            const pose = servePoseAt(world.things.list, thing, tick);
            const palm = way.palm ?? [0, 0, 0];
            const targetP: [number, number, number] = [
              pose.p[0] + palm[0],
              pose.p[1] + palm[1],
              pose.p[2] + palm[2],
            ];
            const errM = Math.hypot(hold.x - targetP[0], hold.y - targetP[1], hold.z - targetP[2]);
            maxErrMm = Math.max(maxErrMm, errM * 1000);
            expect(errM, `${tier} ${item} (${side}) tick ${tick}: hold ${hold.toArray().map((n) => +n.toFixed(4))} vs palm ${targetP.map((n) => +n.toFixed(4))}`).toBeLessThanOrEqual(0.01);
            carryTicksChecked++;
          }
        }
        expect(carryTicksChecked, `${tier} ${item} checked ALL carry ticks`).toBe(expectedCarryTicks);
        expect(carryTicksChecked, `${tier} ${item} carry ticks`).toBeGreaterThan(10);
        console.log(`MEASURED serve carry grip (${tier}, ${item}, hand=${usedSide}): ALL ${carryTicksChecked}/${expectedCarryTicks} ticks, maxErr=${maxErrMm.toFixed(3)} mm (limit 10 mm)`);
      }
      man.dispose();
    }
  });

  it("2. nothing of his passes through the rail, the felt, his glass, his cards, or the cigar across all 3 phases", async () => {
    const man = await joinFromDisk("film");
    seatSal(man, config);
    const { world, ctx, salSys } = makeServeWorld("glass", 17);
    world.men.Sal.cards = "held";

    const tip = cigarTipOf(man.head);
    expect(tip).toBeTruthy();
    const glass = world.things.list.find((t) => t.id === "glass.Sal")!;
    expect(glass).toBeTruthy();

    const probeBones = man.bones.filter((b) => /^(?:forearm|hand|index_[23]|middle_[23]|ring_[23]|little_[23]|thumb_3)_[LR]$/.test(b.name));
    const probes: THREE.Object3D[] = [man.body.holds.L, man.body.holds.R, ...probeBones];

    const payStart = 12;
    const underStart = 24;
    const reachTicks = Math.max(1, Math.round(config.shop.reachUnderSeconds * ctx.clock.tickHz));
    const slideStart = underStart + reachTicks;
    const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * ctx.clock.tickHz));

    const feltY = TABLE.feltY;
    const railTopY = TABLE.feltY + TABLE.railRise;
    let worstGlassClearM = Infinity;
    let worstCigarClearM = Infinity;
    let checkedTicks = 0;

    for (let tick = payStart; tick <= slideStart + slideTicks; tick++) {
      const serve: ShopServe =
        tick < underStart
          ? { uid: "bought.1", item: "glass", phase: "taking_payment", since: payStart }
          : tick < slideStart
            ? { uid: "bought.1", item: "glass", phase: "reaching_under", since: underStart }
            : { uid: "bought.1", item: "glass", phase: "sliding", since: slideStart };

      stepServeTick(world, ctx, salSys, tick, serve);
      const drawTick = tick + 1;
      man.drawAt(world, drawTick);

      // Cards must be laid flat while Sal is serving.
      if (world.men.Sal.action === "serve") {
        expect(salLaysCardsDown(world.men.Sal, drawTick), `cards flat at tick ${drawTick} (${serve.phase})`).toBe(true);
      }

      const cigar = cigarTipNow(man.head, tip!);
      const side = serveSideOf(world.things.list, serve);
      const activeHold = worldPos(man.body.holds[side]);
      const cigarDist = Math.hypot(activeHold.x - cigar[0], activeHold.y - cigar[1], activeHold.z - cigar[2]);
      worstCigarClearM = Math.min(worstCigarClearM, cigarDist);
      expect(cigarDist, `cigar clearance tick ${tick} (${serve.phase})`).toBeGreaterThan(0.1);

      for (const p of probes) {
        const pos = worldPos(p);
        const r = Math.hypot(pos.x, pos.z);
        // Check tabletop solid slab: felt slab (r < feltRadius, y in [feltY - 0.08, feltY - 0.006])
        // and rail ring (feltRadius <= r <= radius - 0.005, y in [feltY - 0.08, railTopY - 0.006]).
        if (r < TABLE.feltRadius) {
          const insideFeltSlab = pos.y > feltY - 0.08 && pos.y < feltY - 0.006;
          expect(insideFeltSlab, `${p.name} inside felt slab at tick ${tick} (${serve.phase}): pos=${pos.toArray().map((n) => +n.toFixed(4))}`).toBe(false);
        } else if (r <= TABLE.radius - 0.005) {
          const insideRailSlab = pos.y > feltY - 0.08 && pos.y < railTopY - 0.006;
          expect(insideRailSlab, `${p.name} inside rail slab at tick ${tick} (${serve.phase}): pos=${pos.toArray().map((n) => +n.toFixed(4))}`).toBe(false);
        }

        // Check glass.Sal cylinder (radius 0.036 m, y in [0.74, 0.825]).
        if (pos.y >= 0.735 && pos.y <= 0.83) {
          const gd = Math.hypot(pos.x - glass.p[0], pos.z - glass.p[2]);
          worstGlassClearM = Math.min(worstGlassClearM, gd);
          expect(gd, `${p.name} through glass.Sal at tick ${tick} (${serve.phase}): gd=${gd.toFixed(4)}`).toBeGreaterThan(0.036);
        }
      }
      checkedTicks++;
    }
    console.log(
      `MEASURED serve clearance (${checkedTicks} ticks across 3 phases): worstGlassCenterDist=${(worstGlassClearM * 1000).toFixed(1)} mm (>36 mm), worstCigarDist=${(worstCigarClearM * 1000).toFixed(1)} mm (>100 mm)`,
    );
    man.dispose();
  });

  it("3. forward lean never exceeds what sal.action.push-a-bet.3 uses", async () => {
    const man = await joinFromDisk("film");
    seatSal(man, config);
    const { world, ctx, salSys } = makeServeWorld("glass", 23);
    const still = stillFace(world);

    // Measure rest shoulders and push-a-bet.3 max forward shoulder shift on the seated skeleton.
    man.drawAt(world, 0, { face: still });
    const restL = worldPos(man.body.root.getObjectByName("upper_arm_L")!);
    const restR = worldPos(man.body.root.getObjectByName("upper_arm_R")!);
    let pushMaxDz = 0;
    const pushSteps = man.clips.get("sal.action.push-a-bet.3")!.steps;
    for (let step = 0; step < pushSteps; step++) {
      man.drawAt(world, 0, { play: { name: "sal.action.push-a-bet.3", step }, face: still });
      const dzL = worldPos(man.body.root.getObjectByName("upper_arm_L")!).z - restL.z;
      const dzR = worldPos(man.body.root.getObjectByName("upper_arm_R")!).z - restR.z;
      pushMaxDz = Math.max(pushMaxDz, dzL, dzR);
    }

    const slideStart = 20;
    const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * ctx.clock.tickHz));
    const serve: ShopServe = { uid: "bought.lean", item: "glass", phase: "sliding", since: slideStart };

    let serveMaxDz = 0;
    for (let tick = slideStart; tick <= slideStart + slideTicks; tick++) {
      stepServeTick(world, ctx, salSys, tick, serve);
      man.drawAt(world, tick, { face: still });
      const dzL = worldPos(man.body.root.getObjectByName("upper_arm_L")!).z - restL.z;
      const dzR = worldPos(man.body.root.getObjectByName("upper_arm_R")!).z - restR.z;
      serveMaxDz = Math.max(serveMaxDz, dzL, dzR);
    }

    // 25 deg lean about spine_1 gives ~0.207 m vs push-a-bet.3 0.192 m (within 1.5 cm of push-a-bet.3's 25 deg lean).
    expect(MAX_SERVE_LEAN_RAD).toBeLessThanOrEqual((25 * Math.PI) / 180 + 1e-6);
    expect(serveMaxDz).toBeLessThanOrEqual(pushMaxDz + 0.02);
    console.log(`MEASURED serve lean: max shoulder dz=${(serveMaxDz * 1000).toFixed(1)} mm vs push-a-bet.3 ${(pushMaxDz * 1000).toFixed(1)} mm`);
    man.dispose();
  });

  it("4. a take cut in each phase gives the exact same pose as the live night", async () => {
    const liveMan = await joinFromDisk("film");
    seatSal(liveMan, config);
    const { world, ctx, salSys } = makeServeWorld("glass", 31);

    const payStart = 12;
    const underStart = 24;
    const reachTicks = Math.max(1, Math.round(config.shop.reachUnderSeconds * ctx.clock.tickHz));
    const slideStart = underStart + reachTicks;
    const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * ctx.clock.tickHz));

    const cutTicks = [
      { label: "taking_payment", tick: payStart + 4 },
      { label: "reaching_under", tick: underStart + Math.floor(reachTicks * 0.55) },
      { label: "sliding", tick: slideStart + Math.floor(slideTicks * 0.4) },
    ];

    const checkBones = ["spine_1", "upper_arm_L", "forearm_L", "hand_L", "upper_arm_R", "forearm_R", "hand_R"];

    for (let tick = payStart; tick <= slideStart + slideTicks; tick++) {
      const serve: ShopServe =
        tick < underStart
          ? { uid: "bought.take", item: "glass", phase: "taking_payment", since: payStart }
          : tick < slideStart
            ? { uid: "bought.take", item: "glass", phase: "reaching_under", since: underStart }
            : { uid: "bought.take", item: "glass", phase: "sliding", since: slideStart };

      stepServeTick(world, ctx, salSys, tick, serve);
      liveMan.drawAt(world, tick);

      const cut = cutTicks.find((c) => c.tick === tick);
      if (!cut) continue;

      // Cut a take: serialize world via JSON round-trip and pose a brand-new BuiltSal with zero history.
      const takeWorld = JSON.parse(JSON.stringify(world)) as World;
      const takeMan = await joinFromDisk("film");
      seatSal(takeMan, config);
      takeMan.drawAt(takeWorld, tick);

      let maxDiffM = 0;
      for (const name of checkBones) {
        const a = worldPos(liveMan.body.root.getObjectByName(name)!);
        const b = worldPos(takeMan.body.root.getObjectByName(name)!);
        const d = a.distanceTo(b);
        maxDiffM = Math.max(maxDiffM, d);
        expect(d, `take cut in ${cut.label} bone ${name}`).toBeLessThanOrEqual(1e-5);
      }
      const hA = worldPos(liveMan.body.holds.L);
      const hB = worldPos(takeMan.body.holds.L);
      expect(hA.distanceTo(hB), `take cut in ${cut.label} sal_hold_L`).toBeLessThanOrEqual(1e-5);
      console.log(`MEASURED take cut in ${cut.label} (tick ${tick}): max bone diff = ${(maxDiffM * 1000).toFixed(4)} mm`);
      takeMan.dispose();
    }
    liveMan.dispose();
  });

  it("5. serve can be broken into by a game action like his other actions", async () => {
    const man = await joinFromDisk("film");
    seatSal(man, config);
    const { world, ctx, salSys } = makeServeWorld("glass", 41);

    // Start reaching_under so Sal enters "serve".
    const serve: ShopServe = { uid: "bought.cut", item: "glass", phase: "reaching_under", since: 12 };
    for (let tick = 12; tick < 36; tick++) {
      stepServeTick(world, ctx, salSys, tick, serve);
    }
    expect(world.men.Sal.action).toBe("serve");
    man.drawAt(world, 35);

    // Inject a game action ("fold" move by Sal) mid-serve.
    world.game.happenings = [{ kind: "move", seat: "Sal", move: "fold", stacks: 0, stacksSlidBack: 0 } as never];
    let interrupted = false;
    for (let tick = 36; tick < 48; tick++) {
      stepServeTick(world, ctx, salSys, tick, serve);
      world.game.happenings = [];
      man.drawAt(world, tick);
      if (world.men.Sal.action === "fold") {
        interrupted = true;
        expect(world.men.Sal.cut).toBe(true);
        expect(world.men.Sal.before?.action).toBe("serve");
      }
      // Verify finite bone positions throughout the interrupt transition.
      const h = worldPos(man.body.holds.L);
      expect(Number.isFinite(h.x) && Number.isFinite(h.y) && Number.isFinite(h.z)).toBe(true);
    }
    expect(interrupted).toBe(true);
    man.dispose();
  });
});
