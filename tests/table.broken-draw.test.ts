import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Thing, Vec3 } from "../src/core/world";
import { halfOf } from "../src/scenes/table/things";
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
  it("seats wet and dry fragments on their support, with the wet layer below a flat house card (B10259)", () => {
    const draw = makeBrokenDraw();
    const mesh = (part: string) => draw.group.getObjectByName(`broken.${v.kind}.${part}`) as THREE.InstancedMesh;
    const v = makeVessel("glass.You", "glass", { broken: true, where: "shards" });
    const m = new THREE.Matrix4();
    try {
      for (const kind of ["glass", "whiskey_bottle", "beer_bottle"]) for (const tip of [false, true]) {
        v.kind = kind;
        v.data.tip = tip;
        v.p = [0.04, 0.74 + halfOf(v), 0.391];
        for (const fill of [0.5, 0]) {
          v.data.brokeFill = fill;
          draw.begin();
          draw.put(v, v.p, v.q, 150);
          draw.end();
          expect(mesh("spill").count).toBe(fill ? 1 : 0);
          if (fill) {
            mesh("spill").getMatrixAt(0, m);
            expect(m.elements[13]).toBeGreaterThan(0.74);
            expect(m.elements[13]).toBeLessThan(0.7413);
          }
          mesh("base").getMatrixAt(0, m);
          expect(m.elements[13]).toBeCloseTo(0.74, 6);
          const shards = mesh("shards");
          expect(shards.count).toBeGreaterThan(0);
          for (let i = 0; i < shards.count; i++) {
            shards.getMatrixAt(i, m);
            expect(new THREE.Box3().setFromBufferAttribute(shards.geometry.getAttribute("position") as THREE.BufferAttribute)
              .applyMatrix4(m).min.y).toBeCloseTo(0.74, 6);
          }
        }
      }
    } finally {
      draw.dispose();
    }
  });

  it("keeps the spill and shards finite on a missing clock and recovers on the next draw", () => {
    const drawer = makeBrokenDraw();
    const t = makeVessel("glass.you", "glass", { broken: true, brokeTick: 100 });
    const draw = (tick: number) => {
      drawer.begin();
      drawer.put(t, t.p, t.q, tick);
      drawer.end();
      return ["base", "shards", "spill"].map(part => {
        const m = drawer.group.getObjectByName(`broken.glass.${part}`) as THREE.InstancedMesh;
        expect(m.count).toBeGreaterThan(0);
        const values = [...m.instanceMatrix.array.slice(0, 16 * m.count)];
        expect(values.every(Number.isFinite)).toBe(true);
        return values;
      });
    };
    try {
      const impact = draw(100);
      const next = draw(105);
      expect(next).not.toEqual(impact);
      expect(draw(NaN)).toEqual(impact);
      expect(draw(105)).toEqual(next);
      t.data.brokeTick = Infinity;
      const restored = draw(5);
      t.data.brokeTick = 0;
      expect(draw(5)).toEqual(restored);
    } finally {
      drawer.dispose();
    }
  });

  it.each(["glass", "whiskey_bottle", "beer_bottle"] as const)(
    "draws no puddle for an empty %s without moving its shards, even on reuse (B10190)", (kind) => {
      const drawer = makeBrokenDraw();
      const dry = makeVessel("first", kind, { broken: true });
      const wet = makeVessel("second", kind, { broken: true, p: [-0.2, 0, 0.3] });
      const batch = (part: string) => drawer.group.getObjectByName(`broken.${kind}.${part}`) as THREE.InstancedMesh;
      const frame = (tick: number, ...things: Thing[]) => {
        drawer.begin();
        for (const t of things) drawer.put(t, t.p, t.q, tick);
        drawer.end();
        const m = batch("shards");
        return [...m.instanceMatrix.array.slice(0, 16 * m.count)];
      };
      try {
        // Old captures had no pre-impact level and always showed a puddle.
        const before = frame(104, dry, wet);
        expect(before.length).toBeGreaterThan(0);
        expect(batch("spill").userData.rows).toEqual(["first", "second"]);
        dry.data.brokeFill = 0;
        wet.data.brokeFill = 0.25;
        expect(frame(104, dry, wet)).toEqual(before);
        expect(batch("base").userData.rows).toEqual(["first", "second"]);
        expect(batch("spill").userData.rows).toEqual(["second"]);
        expect(batch("spill").count).toBe(1);
        frame(180, dry);
        expect(batch("spill").count).toBe(0);
        expect(batch("spill").visible).toBe(false);
        expect(batch("spill").userData.rows).toEqual([]);
        expect(batch("base").count).toBe(1);
        expect(batch("shards").count).toBe(before.length / 32);
        frame(100, wet);
        expect(batch("spill").visible).toBe(true);
        expect(batch("spill").userData.rows).toEqual(["second"]);
        frame(200);
        expect(batch("spill").count).toBe(0);
      } finally {
        drawer.dispose();
      }
    },
  );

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

  it("reuses the mounted batches for a full table, a seek and the next hand (B10142)", () => {
    const drawer = makeBrokenDraw({ receiveShadow: true });
    const root = drawer.group;
    const meshes = () => root.children.filter((o): o is THREE.InstancedMesh => o instanceof THREE.InstancedMesh);
    const original = meshes();
    const geometries = new Set(original.map(m => m.geometry));
    const materials = new Set(original.flatMap(m => m.material));
    const buffers = original.map(m => m.instanceMatrix);
    expect(geometries.size).toBe(3);
    expect(materials.size).toBe(6);
    expect(original).toHaveLength(9);
    expect(original.every(m => !m.visible && !m.count && !m.frustumCulled && m.receiveShadow)).toBe(true);
    expect(original.every(m => m.renderOrder === 2 && !m.castShadow && !m.userData.rows.length)).toBe(true);
    for (const mat of materials) {
      expect(mat).toBeInstanceOf(THREE.MeshStandardMaterial);
      expect((mat as THREE.MeshStandardMaterial).emissiveIntensity).toBe(0);
    }
    const kinds = ["glass", "whiskey_bottle", "beer_bottle"] as const;
    const drinks = kinds.flatMap((kind, index) =>
      Array.from({ length: [8, 8, 16][index]! }, (_, i) =>
        makeVessel(`${kind}.${i}`, kind, { broken: true, p: [0.1 * i, 0, -0.3 * index] })));
    const draw = (drinks: Thing[], tick: number) => {
      drawer.begin();
      for (const v of drinks) drawer.put(v, v.p, v.q, tick);
      drawer.end();
      expect(meshes().every((m, i) => m === original[i] && m.instanceMatrix === buffers[i])).toBe(true);
      expect(root.userData.rows.map((r: BrokenDrawRow) => r.id)).toEqual(drinks.map(v => v.id));
    };
    const shards = (kind: BrokenVesselKind) => root.getObjectByName(`broken.${kind}.shards`) as THREE.InstancedMesh;
    draw(drinks, 100);
    expect(kinds.map(k => shards(k).count)).toEqual([64, 80, 144]);
    const whiskey = shards("whiskey_bottle");
    const first = whiskey.instanceMatrix.array.slice(0, 16);
    const pose = root.children[8]!.getObjectByName("broken.shard.0")!;
    const placed = new THREE.Matrix4().multiplyMatrices(pose.parent!.matrix, pose.matrix);
    expect(Array.from(first)).toEqual(placed.elements.map(Math.fround));
    draw([drinks[8]!], 120);
    expect(original.filter(m => m.visible)).toHaveLength(3);
    expect(whiskey.count).toBe(10);
    expect(whiskey.instanceMatrix.array.slice(0, 16)).not.toEqual(first);
    const center = whiskey.boundingSphere!.center.clone();
    whiskey.computeBoundingSphere();
    expect(whiskey.boundingSphere!.center).toEqual(center);
    draw(drinks, 100);
    expect(whiskey.instanceMatrix.array.slice(0, 16)).toEqual(first);
    draw([], 0);
    expect(original.every(m => !m.visible && m.count === 0)).toBe(true);
    const disposed: string[] = [];
    for (const mesh of original) mesh.addEventListener("dispose", () => disposed.push(mesh.uuid));
    for (const geom of geometries) geom.addEventListener("dispose", () => disposed.push(geom.uuid));
    for (const mat of materials) mat.addEventListener("dispose", () => disposed.push(mat.uuid));
    drawer.dispose();
    drawer.dispose();
    expect(disposed).toHaveLength(9 + 3 + 6);
    expect(new Set(disposed).size).toBe(disposed.length);
    expect(root.children).toHaveLength(0);
  });

  it("pages repeated purchases, reuses the overflow and clears old shards when kinds change (B10142)", () => {
    const drawer = makeBrokenDraw({ plain: true });
    const root = drawer.group;
    const meshes = () => root.children.filter((o): o is THREE.InstancedMesh => o instanceof THREE.InstancedMesh);
    const whiskey = Array.from({ length: 33 }, (_, i) =>
      makeVessel(`shop.whiskey.${i}`, "whiskey_bottle", { broken: true, p: [i * 0.1, 0, -0.3] }));
    const glass = makeVessel("glass.sal", "glass", { broken: true });
    const draw = (drinks: Thing[]) => {
      drawer.begin();
      for (const v of drinks) drawer.put(v, v.p, v.q, 120);
      drawer.end();
      expect(root.userData.rows.map((r: BrokenDrawRow) => r.id)).toEqual(drinks.map(v => v.id));
      expect(meshes().every(m => m.count <= m.instanceMatrix.count && m.visible === (m.count > 0))).toBe(true);
      for (const m of meshes()) {
        expect(m.material).toBeInstanceOf(THREE.MeshBasicMaterial);
        expect(m.userData.rows).toHaveLength(m.count);
      }
      const owners = (part: string) => meshes().filter(m => m.name === `broken.whiskey_bottle.${part}`).flatMap(m => m.userData.rows as string[]);
      const ids = drinks.filter(v => v.kind === "whiskey_bottle").map(v => v.id);
      expect(owners("base")).toEqual(ids);
      expect(owners("spill")).toEqual(ids);
      expect(owners("shards")).toEqual(ids.flatMap(id => Array(10).fill(id)));
    };
    draw(whiskey);
    const grown = meshes();
    const pages = grown.filter(m => m.name === "broken.whiskey_bottle.shards");
    expect(grown).toHaveLength(12);
    expect(pages.map(m => m.count)).toEqual([320, 10]);
    expect(pages[1]!.geometry).toBe(pages[0]!.geometry);
    expect(pages[1]!.material).toBe(pages[0]!.material);
    const last = pages[1]!.instanceMatrix.array.slice(0, 160);
    draw([glass, whiskey[32]!]);
    expect(pages.map(m => m.count)).toEqual([10, 0]);
    expect(pages[0]!.instanceMatrix.array.slice(0, 160)).toEqual(last);
    expect(root.children[0]!.getObjectByName("broken.shard.8")!.visible).toBe(false);
    expect(root.children[0]!.getObjectByName("broken.shard.9")!.visible).toBe(false);
    expect(meshes().find(m => m.name === "broken.glass.shards")!.count).toBe(8);
    draw([glass, ...whiskey]);
    expect(meshes()).toHaveLength(grown.length);
    expect(meshes().every((m, i) => m === grown[i])).toBe(true);
    expect(pages.map(m => m.count)).toEqual([320, 10]);
    expect(pages[1]!.instanceMatrix.array.slice(0, 160)).toEqual(last);
    draw([]);
    expect(root.children.every(o => !o.visible)).toBe(true);
    drawer.dispose();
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
