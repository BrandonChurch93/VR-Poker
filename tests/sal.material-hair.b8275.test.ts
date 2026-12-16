// B8275 regression coverage:
// 1. sal.material.hair on disk across rough and film tiers (Sal.drawAt + ShopEngine clippers/tonic/marks/onNewNight/dispose).
// 2. Actual table and room reset after restart (full startNight restart + in-world night_ended -> night_started rollover),
//    covering lamp (including darkSince), clock, radio, smoke/marks, and table state.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { emptyWorld, stillInputs } from "../src/core/world";
import { hairShown } from "../src/faces/hair";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { ShopEngine } from "../src/shop/engine";
import { startNight } from "../src/capture/worldtake";
import { PRESS, smokeStateOf, stepRoom } from "../src/scenes/room/room";

describe("B8275: sal.material.hair on disk (rough and film) + clippers, tonic, marks and reset", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`drives Sal.drawAt on ${tier} through clippers, tonic growth, marks on shared clay_head, removal, and new-night reset`, async () => {
      const man = await joinFromDisk(tier);
      try {
        const headMesh = man.head.root.getObjectByName("head") as THREE.Mesh;
        expect(headMesh, `${tier}: Sal head mesh present`).toBeTruthy();
        const headMat = headMesh.material as THREE.MeshStandardMaterial;
        expect(headMat.name, `${tier}: merged clay_head material`).toMatch(/^clay_head/);
        expect(headMat.vertexColors, `${tier}: vertexColors enabled for painted hair`).toBe(true);
        const baseRoughness = headMat.roughness;

        const shop = new ShopEngine({ config, startTick: 600 });
        const world = emptyWorld(config, 1987);
        const to = (tick: number) => {
          shop.advanceTicks(tick - shop.tick);
          expect(shop.tick).toBe(tick);
        };
        const syncAndDraw = (tick: number) => {
          to(tick);
          shop.syncWorld(world);
          world.tick = tick;
          man.drawAt(world, tick);
          return hairShown(man.head);
        };

        // 0. Initial bald rest
        const rest = syncAndDraw(600);
        expect(rest.key).toBe("");
        expect(rest.grown).toBeNull();

        // 1. Clippers on Sal's painted side hair
        to(602);
        const cutSides = shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "sides" });
        expect(cutSides.effect.events.map((e) => e.event)).toContain("use.clippers.sides.sal");
        const sides = syncAndDraw(604);
        expect(sides.key).toBe("sal.sides");
        expect(sides.grown).toBeNull();

        // 2. Clippers on bald top
        to(606);
        const cutBald = shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "bald" });
        expect(cutBald.effect.events.map((e) => e.event)).toContain("use.clippers.bald.sal");

        // 3. Tonic grows Sal's full procedural hair_grown mesh sharing head material
        to(608);
        const grow = shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
        expect(grow.effect.events.map((e) => e.event)).toContain("use.tonic.grow.sal");
        const grown = syncAndDraw(610);
        expect(grown.key).toBe("sal.grown");
        expect(grown.grown, `${tier}: hair_grown mesh visible`).toBeTruthy();
        expect(grown.grown!.material, `${tier}: hair_grown shares clay_head material`).toBe(headMat);
        const grownTris = (grown.grown!.geometry.getIndex()?.count ?? 0) / 3;
        expect(grownTris, `${tier}: hair_grown triangle count`).toBe(tier === "rough" ? 1233 : 24690);

        // 4. Frost mark propagates onto hair_grown via shared head material
        world.shop.marks.Sal.frostUntil = 610 + 60 * 30;
        man.drawAt(world, 612);
        expect((grown.grown!.material as THREE.MeshStandardMaterial).emissive.r).toBeGreaterThan(0.1);
        world.shop.marks.Sal.frostUntil = null;

        // 5. Clippers cut a strip through Sal's newly grown hair
        to(614);
        const cutNew = shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "newhair" });
        expect(cutNew.effect.events.map((e) => e.event)).toContain("use.clippers.newhair.sal");
        const strip = syncAndDraw(616);
        expect(strip.key).toBe("sal.grown+sal.grown.strip");
        expect(strip.grown).toBeTruthy();

        // 6. Tonic regrows full hair; second tonic on full hair raises nothing
        to(618);
        const regrow = shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
        expect(regrow.effect.events.map((e) => e.event)).toContain("use.tonic.grow.sal");
        const regrown = syncAndDraw(620);
        expect(regrown.key).toBe("sal.grown");

        to(622);
        const nothing = shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
        expect(nothing.effect.events.map((e) => e.event)).toContain("use.tonic.nothing.sal");

        // 7. New-night reset restores bald rest, hides hair_grown, and restores roughness
        shop.onNewNight();
        const reset = syncAndDraw(624);
        expect(reset.key).toBe("");
        expect(reset.grown).toBeNull();
        expect(headMat.roughness).toBe(baseRoughness);
      } finally {
        man.dispose();
      }
    });
  }
});

describe("B8275: table and room reset after restart (lamp, clock, radio, smoke/marks)", () => {
  it("restores bit-exact fresh table, room, clock, lamp, radio, smoke, and marks after full startNight restart", () => {
    const n1 = startNight({ preset: "night.first", seed: 1987, mode: "capture" });
    const snapshot = (n: ReturnType<typeof startNight>) => ({
      tick: n.engine.world.tick,
      clockTick: n.engine.clock.tick,
      lamp: { ...n.engine.world.room.lamp },
      radio: { ...n.engine.world.room.radio },
      radioQueue: { ...n.engine.world.room.radioQueue, order: [...n.engine.world.room.radioQueue.order] },
      roomMarks: [...n.engine.world.room.marks],
      smoke: structuredClone(smokeStateOf(n.engine.world.room)),
      shopMarks: structuredClone(n.engine.world.shop.marks),
      shopHair: { ...n.engine.world.shop.hair },
      thingsCount: n.engine.world.things.list.length,
      glassBroken: n.engine.world.things.list.find((t) => t.kind === "glass")?.data.broken ?? false,
    });
    const clean0 = snapshot(n1);

    // Advance past tick 0 (night_started), then dirty Night 1 across lamp, clock, radio, smoke, room marks, and table glass
    n1.engine.setSource({
      name: "scripted",
      at: (tick) => {
        const inp = stillInputs(tick, config);
        if (tick === 5) inp.presses.push(PRESS.chain);
        return inp;
      },
    });
    n1.engine.step(2);
    n1.engine.world.room.marks.push({ kind: "soot", at: [0, 1, 0], size: 0.05, tick: 2 });
    Object.assign(smokeStateOf(n1.engine.world.room), {
      swirls: [{ at: [0, 1.5, 0], dir: [1, 0, 0], strength: 0.9, radius: 0.2, tick: 2 }],
      nightThick: 0.7,
    });
    expect(smokeStateOf(n1.engine.world.room).swirls).toHaveLength(1);
    const glass = n1.engine.world.things.list.find((t) => t.kind === "glass");
    expect(glass).toBeDefined();
    glass!.data.broken = true;
    glass!.p = [0.4, 0.9, 0.4];
    n1.engine.step(58);
    expect(n1.engine.world.tick).toBe(60);
    expect(n1.engine.clock.tick).toBe(60);
    expect(n1.engine.world.room.lamp.on).toBe(false);
    expect(n1.engine.world.room.lamp.darkSince).toBe(5);
    expect(n1.engine.world.room.radio.pieceId).toBeTruthy();
    expect(n1.engine.world.room.marks.length).toBe(1);

    // Full restart with same seed must restore exact initial tick-0 state
    const n2 = startNight({ preset: "night.first", seed: 1987, mode: "capture" });
    expect(snapshot(n2)).toEqual(clean0);
  });

  it("clears room.marks, lamp.darkSince, and smoke swirls on night_ended -> night_started rollover", () => {
    const n = startNight({ preset: "night.first", seed: 42, mode: "capture" });
    const { world, ctx } = n.engine;
    const offTick = 20;

    // Pull lamp OFF -> darkSince stamped; dirty room marks + smoke
    stepRoom(world, { ...stillInputs(offTick, config), presses: [PRESS.chain] }, offTick, ctx, "seen");
    expect(world.room.lamp.on).toBe(false);
    expect(world.room.lamp.darkSince).toBe(offTick);
    world.room.marks.push({ kind: "frost", at: [0, 1, 0], size: 0.05, tick: offTick });
    Object.assign(smokeStateOf(world.room), {
      swirls: [{ at: [0, 1.5, 0], dir: [0, 1, 0], strength: 0.8, radius: 0.2, tick: offTick }],
      nightThick: 0.5,
    });
    expect(smokeStateOf(world.room).swirls).toHaveLength(1);

    world.game.happenings = [{ kind: "night_ended", tick: offTick + 1, hand: 1, reason: "left", handsPlayed: 1, playerDollars: config.game.startMoney }];
    stepRoom(world, stillInputs(offTick + 1, config), offTick + 1, ctx, "seen");

    world.game.happenings = [
      { kind: "night_started", tick: offTick + 2, hand: 0, seed: 42, nightNumber: 2, lastNightBust: false, startDollars: config.game.startMoney },
    ];
    stepRoom(world, stillInputs(offTick + 2, config), offTick + 2, ctx, "seen");

    expect(world.room.lamp.on).toBe(true);
    expect(world.room.lamp.level).toBe(1);
    expect(world.room.lamp.darkSince).toBeUndefined();
    expect(world.room.marks).toEqual([]);
    expect(smokeStateOf(world.room).swirls).toEqual([]);
  });
});
