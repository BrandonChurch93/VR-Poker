import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Thing, Vec3 } from "../src/core/world";
import {
  BROKEN_SETTLE_TICKS,
  hashBrokenSeed,
  isBrokenVessel,
  makeBrokenDraw,
  type BrokenDrawRow,
  type BrokenVesselKind,
} from "../src/scenes/table/brokendraw";

const makeVessel = (
  id: string,
  kind: BrokenVesselKind,
  opts: {
    where?: Thing["where"];
    heldBy?: Thing["heldBy"];
    p?: Vec3;
    broken?: boolean;
    brokeTick?: number;
    brokeOn?: string;
  } = {},
): Thing => {
  const data: Record<string, string | number | boolean | null> = {};
  if (opts.broken) {
    data.broken = true;
    data.brokeTick = opts.brokeTick ?? 100;
    data.brokeOn = opts.brokeOn ?? "floor";
  }
  return {
    id,
    kind,
    owner: null,
    where: opts.where ?? "table",
    heldBy: opts.heldBy ?? null,
    p: opts.p ?? [0.25, 0.0, -0.4],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    data,
  };
};

describe("broken glass, whiskey, and beer smash draw (B8141 / B8163)", () => {
  it("distinguishes held intact drinks from released smashed drinks and ignores away or non-vessel kinds", () => {
    const heldGlass = makeVessel("glass.you", "glass", { where: "hand", heldBy: "right" });
    const releasedBrokenGlass = makeVessel("glass.you", "glass", {
      where: "floor",
      heldBy: null,
      broken: true,
      brokeTick: 120,
      brokeOn: "floor",
    });
    const boughtAwayBeer = makeVessel("shop.beer.1", "beer_bottle", {
      where: "away",
      heldBy: null,
      broken: true,
      brokeTick: 140,
      brokeOn: "wall",
    });
    const brokenChip = { kind: "chip", where: "floor" as const, data: { broken: true } };

    expect(isBrokenVessel(heldGlass)).toBe(false);
    expect(isBrokenVessel(releasedBrokenGlass)).toBe(true);
    expect(isBrokenVessel(boughtAwayBeer)).toBe(false);
    expect(isBrokenVessel(brokenChip)).toBe(false);
  });

  it("renders deterministic shards, base remnant, and tick-settled spill for glass, whiskey_bottle, and beer_bottle", () => {
    const drawerA = makeBrokenDraw();
    const drawerB = makeBrokenDraw();
    const kinds: BrokenVesselKind[] = ["glass", "whiskey_bottle", "beer_bottle"];
    const vessels = kinds.map((k, i) =>
      makeVessel(`vessel.${k}`, k, {
        where: "floor",
        p: [0.3 * i, 0, -0.5],
        broken: true,
        brokeTick: 200 + i * 5,
        brokeOn: "floor",
      }),
    );

    // Tick at impact (ageTicks = 0) vs settled (ageTicks = BROKEN_SETTLE_TICKS).
    drawerA.begin();
    for (const v of vessels) drawerA.put(v, v.p, v.q, 200);
    drawerA.end();
    const impactRows = [...(drawerA.group.userData.rows as BrokenDrawRow[])];
    expect(impactRows.length).toBe(3);
    expect(impactRows[0]!.ageTicks).toBe(0);
    expect(impactRows[0]!.spread).toBeCloseTo(0.35, 5);

    const settledTick = 200 + BROKEN_SETTLE_TICKS + 10;
    drawerA.begin();
    drawerB.begin();
    for (const v of vessels) {
      drawerA.put(v, v.p, v.q, settledTick);
      drawerB.put(v, v.p, v.q, settledTick);
    }
    drawerA.end();
    drawerB.end();

    const rowsA = drawerA.group.userData.rows as BrokenDrawRow[];
    const rowsB = drawerB.group.userData.rows as BrokenDrawRow[];
    expect(rowsA).toEqual(rowsB);
    expect(rowsA[0]!.spread).toBeCloseTo(1, 5);

    // Deterministic shard coordinates across independent instances.
    const shardA = (drawerA.group.children[1] as THREE.Group).getObjectByName("broken.shard.0") as THREE.Mesh;
    const shardB = (drawerB.group.children[1] as THREE.Group).getObjectByName("broken.shard.0") as THREE.Mesh;
    expect(shardA.visible).toBe(true);
    expect(shardA.position.toArray()).toEqual(shardB.position.toArray());

    drawerA.dispose();
    drawerB.dispose();
  });

  it("handles loss, house restoration, repeat break at a new tick/place, and night reset with zero stale remnants", () => {
    const drawer = makeBrokenDraw();

    // 1. First break of house glass at tick 300, pos P1.
    const p1: Vec3 = [0.4, 0, -0.6];
    const break1 = makeVessel("glass.sal", "glass", {
      where: "floor",
      p: p1,
      broken: true,
      brokeTick: 300,
      brokeOn: "floor",
    });
    drawer.begin();
    drawer.put(break1, break1.p, break1.q, 312);
    drawer.end();
    const slot0 = drawer.group.children[0] as THREE.Group;
    const shard0FirstPos = (slot0.getObjectByName("broken.shard.0") as THREE.Mesh).position.toArray();
    expect(slot0.visible).toBe(true);
    expect(slot0.position.toArray()).toEqual(p1);
    expect((drawer.group.userData.rows as BrokenDrawRow[])[0]!.seed).toBe(hashBrokenSeed("glass.sal", 300));

    // 2. Restoration (house glass returns whole; data.broken deleted) -> broken cluster hidden.
    const restored = makeVessel("glass.sal", "glass", { where: "table", heldBy: null, p: [0.1, 0.78, 0.1] });
    drawer.begin();
    if (isBrokenVessel(restored)) drawer.put(restored, restored.p, restored.q, 480);
    drawer.end();
    expect(slot0.visible).toBe(false);
    expect((drawer.group.userData.rows as BrokenDrawRow[]).length).toBe(0);

    // 3. Held intact drink does NOT trigger broken state.
    const heldAgain = makeVessel("glass.sal", "glass", { where: "hand", heldBy: "left", p: [0.12, 0.96, 0.2] });
    drawer.begin();
    if (isBrokenVessel(heldAgain)) drawer.put(heldAgain, heldAgain.p, heldAgain.q, 520);
    drawer.end();
    expect(slot0.visible).toBe(false);

    // 4. Repeat break of the SAME glass after release at tick 600, pos P2 -> fresh deterministic seed & layout.
    const p2: Vec3 = [-0.55, 0, 0.35];
    const break2 = makeVessel("glass.sal", "glass", {
      where: "floor",
      heldBy: null,
      p: p2,
      broken: true,
      brokeTick: 600,
      brokeOn: "crate",
    });
    drawer.begin();
    drawer.put(break2, break2.p, break2.q, 615);
    drawer.end();
    expect(slot0.visible).toBe(true);
    expect(slot0.position.toArray()).toEqual(p2);
    const shard0SecondPos = (slot0.getObjectByName("broken.shard.0") as THREE.Mesh).position.toArray();
    expect(shard0SecondPos).not.toEqual(shard0FirstPos);
    expect((drawer.group.userData.rows as BrokenDrawRow[])[0]!.seed).toBe(hashBrokenSeed("glass.sal", 600));

    // 5. Bought bottle lost (where: "away" keeping data.broken: true) & night reset -> zero visible clusters.
    const lostBought = makeVessel("shop.whiskey.2", "whiskey_bottle", {
      where: "away",
      broken: true,
      brokeTick: 650,
      brokeOn: "wall",
    });
    drawer.begin();
    if (isBrokenVessel(lostBought)) drawer.put(lostBought, lostBought.p, lostBought.q, 830);
    drawer.end();
    expect(slot0.visible).toBe(false);
    expect((drawer.group.userData.rows as BrokenDrawRow[]).length).toBe(0);

    // 6. Dispose cleans up all pooled children cleanly.
    drawer.dispose();
    expect(drawer.group.children.length).toBe(0);
    expect(() => drawer.dispose()).not.toThrow();
  });
});
