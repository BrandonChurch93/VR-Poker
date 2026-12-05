// One shadow-only shape for the bought things that rest (the lead's B719, point 2; src/shop/roughthing.ts).
// The setting is "range" (the lead's B803): the resting things' own shapes leave the lamp's shadow pass and one shape
// holds their corners where they stand; a thing that is held or moves casts by itself. Asked "off" (here by the scene's
// option, on the page by `?shopOneShadow=`), nothing of it is built and every bought thing casts by its own shapes.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { buildShopScene, type ShopSceneDrawer } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { castersOf, makeShadowShape, oneShadowShapeAsked, ROUGH_THINGS_CAST_SHADOW, ROUGH_THINGS_ONE_SHADOW_SHAPE, SHADOW_SHAPE_NAME, type OneShadowShape } from "../src/shop/roughthing";
import { tableStandIn } from "./shop.things-helper";

const makeStage = (tier: "rough" | "film" = "rough"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier, standIn: () => {} } as unknown as Stage;
};
const ctx = { config } as unknown as Ctx;
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };

/** A world with one buy of each of the eighteen made by the table's stand-in: 21 things at rest on the felt. */
const worldOf21 = (): World => {
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.shop.bought = SHOP_ITEMS.map((item, i) => ({ uid: `bought.${i + 1}`, item: item.id, tick: 10 + i }));
  tableStandIn(world);
  return world;
};
const built = (how: OneShadowShape | undefined, tier: "rough" | "film" = "rough"): { stage: Stage; drawer: ShopSceneDrawer; world: World } => {
  const stage = makeStage(tier);
  const drawer = buildShopScene(stage, ctx, how === undefined ? {} : { oneShadowShape: how });
  const world = worldOf21();
  drawer.draw(world, frame(1), closed, 500);
  return { stage, drawer, world };
};
const shapeOf = (stage: Stage): THREE.Mesh | undefined => stage.scene.getObjectByName(SHADOW_SHAPE_NAME) as THREE.Mesh | undefined;
const meshesOf = (o: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) out.push(c as THREE.Mesh);
  });
  return out;
};
const trianglesOf = (m: THREE.Mesh): number => Math.floor((m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3);
/** How many times the lamp's shadow pass draws a triangle of this shape: twice when it draws both sides. */
const sidesInShadow = (m: THREE.Mesh): number => {
  const mat = m.material as THREE.Material;
  return (mat.shadowSide ?? (mat.side === THREE.DoubleSide ? THREE.DoubleSide : THREE.FrontSide)) === THREE.DoubleSide ? 2 : 1;
};
const model = (drawer: ShopSceneDrawer, id: string): THREE.Object3D => drawer.activePropsGroup.children.find((m) => m.userData.thing === id) as THREE.Object3D;

describe("one shadow-only shape for the resting bought things (B719, 2; B803)", () => {
  it("is \"range\" as it stands: with nothing asked the shape is built and the resting things do not cast by their own shapes", () => {
    expect(ROUGH_THINGS_ONE_SHADOW_SHAPE).toBe("range");
    expect(oneShadowShapeAsked()).toBe("range");
    const { stage, drawer } = built(undefined);
    expect(drawer.activePropsGroup.children).toHaveLength(21);
    const shape = shapeOf(stage) as THREE.Mesh;
    expect(shape).toBeDefined();
    expect(shape.userData.things).toBe(21);
    expect(shape.onBeforeShadow).not.toBe(THREE.Object3D.prototype.onBeforeShadow);
    for (const m of drawer.activePropsGroup.children) expect(meshesOf(m).some((x) => x.castShadow), m.name).toBe(false);
    drawer.dispose();
  });

  it("asked off, nothing of the shape is built, and the things cast by their own shapes", () => {
    const { stage, drawer } = built("off");
    expect(drawer.activePropsGroup.children).toHaveLength(21);
    expect(shapeOf(stage)).toBeUndefined();
    for (const m of drawer.activePropsGroup.children) expect(meshesOf(m).some((x) => x.castShadow), m.name).toBe(ROUGH_THINGS_CAST_SHADOW);
    drawer.dispose();
  });

  it("asked for on the film tier, it is not built: the film tier's things cast as they did", () => {
    const { stage, drawer } = built("shape", "film");
    expect(shapeOf(stage)).toBeUndefined();
    for (const m of drawer.activePropsGroup.children) expect(meshesOf(m).some((x) => x.castShadow), m.name).toBe(true);
    drawer.dispose();
  });

  it("asked for, the 21 resting things cast by one shape: none of their own shapes casts, and the shape holds every corner of every caster where it stands", () => {
    const off = built("off");
    const on = built("shape");
    const shape = shapeOf(on.stage) as THREE.Mesh;
    expect(shape).toBeDefined();
    // beside the things' group in the shop's scene, not among the things (their count stays 21)
    expect(shape.parent).toBe(on.drawer.group);
    expect(on.drawer.activePropsGroup.children).toHaveLength(21);
    expect(shape.castShadow).toBe(true);
    expect(shape.receiveShadow).toBe(false);
    expect(shape.visible).toBe(true);
    const mat = shape.material as THREE.MeshBasicMaterial;
    expect(mat.colorWrite).toBe(false);
    expect(mat.depthWrite).toBe(false);
    expect(mat.side).toBe(THREE.FrontSide);
    for (const m of on.drawer.activePropsGroup.children) for (const x of meshesOf(m)) expect(x.castShadow, `${m.name} ${x.name}`).toBe(false);
    // the casters of the same things with the trial off, in the same order: corner for corner, and the triangles' count
    off.stage.scene.updateMatrixWorld(true);
    on.stage.scene.updateMatrixWorld(true);
    const at = shape.geometry.attributes.position;
    const v = new THREE.Vector3();
    const w = new THREE.Vector3();
    let k = 0;
    let triangles = 0;
    let casters = 0;
    let worst = 0;
    for (const m of off.drawer.activePropsGroup.children) {
      for (const x of meshesOf(m)) {
        if (!x.castShadow) continue;
        casters++;
        triangles += trianglesOf(x) * sidesInShadow(x);
        const pos = x.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++, k++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(x.matrixWorld);
          w.fromBufferAttribute(at, k).applyMatrix4(shape.matrixWorld);
          worst = Math.max(worst, v.distanceTo(w));
        }
      }
    }
    expect(casters).toBeGreaterThanOrEqual(21);
    expect(k).toBe(at.count);
    expect(worst).toBeLessThan(1e-6);
    expect((shape.geometry.index as THREE.BufferAttribute).count / 3).toBe(triangles);
    expect(shape.userData.things).toBe(21);
    expect(shape.userData.triangles).toBe(triangles);
    console.log(`one shadow-only shape for 21 resting things: ${casters} casters, ${at.count} corners, ${triangles} triangles; farthest corner from its caster's ${worst.toExponential(2)} m`);
    off.drawer.dispose();
    on.drawer.dispose();
    expect(shapeOf(on.stage)).toBeUndefined();
  });

  it("is made once for things that stay: ten more draws of the same room make it no more", () => {
    const { stage, drawer, world } = built("shape");
    const shape = shapeOf(stage) as THREE.Mesh;
    const geometry = shape.geometry;
    expect(shape.userData.made).toBe(1);
    for (let n = 2; n < 12; n++) drawer.draw(world, frame(n), closed, 500);
    expect(shape.userData.made).toBe(1);
    expect(shape.geometry).toBe(geometry);
    drawer.dispose();
  });

  it("a thing in a hand, awake, on a path or in the air casts by itself and is not in the shape", () => {
    const { stage, drawer, world } = built("shape");
    const shape = shapeOf(stage) as THREE.Mesh;
    const all = shape.userData.triangles as number;
    const bought = world.things.list.filter((t) => t.data.bought);
    const cases: [string, (t: Thing) => void, (t: Thing) => void][] = [
      ["held", (t) => { t.heldBy = "right"; t.where = "hand"; }, (t) => { t.heldBy = null; t.where = "table"; }],
      ["awake", (t) => { t.asleep = false; }, (t) => { t.asleep = true; }],
      ["on a path", (t) => { t.data.path = "slide"; }, (t) => { delete t.data.path; }],
      ["in the air", (t) => { t.where = "air"; }, (t) => { t.where = "table"; }],
    ];
    let n = 2;
    cases.forEach(([what, set, back], i) => {
      const t = bought[i * 3];
      const m = model(drawer, t.id);
      const own = meshesOf(m).length;
      set(t);
      drawer.draw(world, frame(n++), closed, 500);
      expect(shape.userData.things, what).toBe(20);
      expect(shape.userData.triangles, what).toBeLessThan(all);
      expect(meshesOf(m).some((x) => x.castShadow), what).toBe(true);
      expect(meshesOf(m), what).toHaveLength(own);
      back(t);
      drawer.draw(world, frame(n++), closed, 500);
      expect(shape.userData.things, what).toBe(21);
      expect(shape.userData.triangles, what).toBe(all);
      expect(meshesOf(m).some((x) => x.castShadow), what).toBe(false);
    });
    drawer.dispose();
  });

  it("a thing that is somewhere else than at the last draw casts by itself for that draw, and is in the shape again, at its new place, once it stays", () => {
    const { stage, drawer, world } = built("shape");
    const shape = shapeOf(stage) as THREE.Mesh;
    const t = world.things.list.find((x) => x.data.bought) as Thing;
    const m = model(drawer, t.id);
    const box = (): THREE.Box3 => new THREE.Box3().setFromBufferAttribute(shape.geometry.attributes.position as THREE.BufferAttribute);
    const before = box();
    t.p = [t.p[0] + 3, t.p[1], t.p[2]];
    drawer.draw(world, frame(2), closed, 500);
    expect(shape.userData.things).toBe(20);
    expect(meshesOf(m).some((x) => x.castShadow)).toBe(true);
    drawer.draw(world, frame(3), closed, 500);
    expect(shape.userData.things).toBe(21);
    expect(meshesOf(m).some((x) => x.castShadow)).toBe(false);
    expect(box().max.x).toBeGreaterThan(before.max.x + 2);
    expect(shape.userData.made).toBe(3);
    drawer.dispose();
  });

  it("things put away leave the shape; with none left it is not drawn", () => {
    const { stage, drawer, world } = built("shape");
    const shape = shapeOf(stage) as THREE.Mesh;
    const bought = world.things.list.filter((t) => t.data.bought);
    bought[0].where = "away";
    drawer.draw(world, frame(2), closed, 500);
    expect(drawer.activePropsGroup.children).toHaveLength(20);
    expect(shape.userData.things).toBe(20);
    for (const t of bought) t.where = "away";
    drawer.draw(world, frame(3), closed, 500);
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    expect(shape.userData.things).toBe(0);
    expect(shape.visible).toBe(false);
    drawer.dispose();
  });

  it("\"range\" leaves the shape nothing to draw but inside the shadow pass, and the shape is on the layer the frame's camera draws", () => {
    const range = built("range");
    const ranged = shapeOf(range.stage) as THREE.Mesh;
    // three's shadow pass tests a shape against the frame camera's layers: on another layer it would cast nothing
    expect(new THREE.Layers().test(ranged.layers)).toBe(true);
    const places = (ranged.geometry.index as THREE.BufferAttribute).count;
    // as three's renderBufferDirect reckons it: the end is cut to the count, the start is not
    const drawCount = (): number => Math.min(ranged.geometry.drawRange.start + ranged.geometry.drawRange.count, places) - Math.max(ranged.geometry.drawRange.start, 0);
    expect(drawCount()).toBeLessThan(0);
    (ranged.onBeforeShadow as () => void)();
    expect(drawCount()).toBe(places);
    (ranged.onAfterShadow as () => void)();
    expect(drawCount()).toBeLessThan(0);
    range.drawer.dispose();
  });
});

describe("a model's casters read into one list", () => {
  const boxModel = (side: THREE.Side, scale: [number, number, number] = [1, 1, 1], cast = true): { model: THREE.Group; mesh: THREE.Mesh } => {
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 3), new THREE.MeshStandardMaterial({ side }));
    mesh.castShadow = cast;
    mesh.position.set(0.1, 0.2, 0.3);
    mesh.scale.set(...scale);
    g.add(mesh);
    g.position.set(5, 6, 7);
    g.rotation.set(0.3, 0.4, 0.5);
    return { model: g, mesh };
  };
  const first = (index: ArrayLike<number>): number[] => [index[0], index[1], index[2]];

  it("a FrontSide shape keeps its winding, a BackSide or mirrored one is wound the other way, a DoubleSide one is in twice", () => {
    const front = boxModel(THREE.FrontSide);
    const own = first((front.mesh.geometry.index as THREE.BufferAttribute).array);
    const a = castersOf(front.model);
    expect(a && first(a.index)).toEqual(own);
    expect(a?.index.length).toBe(36);
    const back = castersOf(boxModel(THREE.BackSide).model);
    expect(back && first(back.index)).toEqual([own[0], own[2], own[1]]);
    const mirrored = castersOf(boxModel(THREE.FrontSide, [-1, 1, 1]).model);
    expect(mirrored && first(mirrored.index)).toEqual([own[0], own[2], own[1]]);
    const both = castersOf(boxModel(THREE.DoubleSide).model);
    expect(both?.index.length).toBe(72);
    expect(both && [...both.index.slice(0, 6)]).toEqual([own[0], own[1], own[2], own[0], own[2], own[1]]);
  });

  it("the corners are in the model's own space, whatever the model's place and turn", () => {
    const { model: g, mesh } = boxModel(THREE.FrontSide, [2, 2, 2]);
    const c = castersOf(g);
    const box = new THREE.Box3().setFromBufferAttribute(new THREE.BufferAttribute((c as { position: Float32Array }).position, 3));
    expect(box.min.toArray().map((n) => Math.round(n * 1e5) / 1e5)).toEqual([-0.9, -1.8, -2.7]);
    expect(box.max.toArray().map((n) => Math.round(n * 1e5) / 1e5)).toEqual([1.1, 2.2, 3.3]);
    expect(c?.meshes).toEqual([mesh]);
  });

  it("a shape that does not cast is not read; a cut-out caster gives null, so that its thing goes on casting by itself", () => {
    expect(castersOf(boxModel(THREE.FrontSide, [1, 1, 1], false).model)?.index.length).toBe(0);
    const cut = boxModel(THREE.FrontSide);
    (cut.mesh.material as THREE.MeshStandardMaterial).alphaTest = 0.5;
    expect(castersOf(cut.model)).toBeNull();
  });

  it("the shape made of two things holds each where its matrix stands it, and its sphere holds them all", () => {
    const one = castersOf(boxModel(THREE.FrontSide).model);
    const shape = makeShadowShape("shape");
    const m1 = new THREE.Matrix4().makeTranslation(10, 0, 0);
    const m2 = new THREE.Matrix4().makeTranslation(-10, 0, 0);
    shape.set([{ casters: one as NonNullable<typeof one>, matrix: m1 }, { casters: one as NonNullable<typeof one>, matrix: m2 }]);
    expect(shape.count()).toEqual({ things: 2, corners: 48, triangles: 24 });
    const sphere = shape.mesh.geometry.boundingSphere as THREE.Sphere;
    expect(sphere.center.x).toBeCloseTo(0.1, 5);
    expect(sphere.radius).toBeGreaterThan(10);
    const index = shape.mesh.geometry.index as THREE.BufferAttribute;
    expect(Math.max(...(index.array as Uint32Array))).toBe(47);
    shape.set([]);
    expect(shape.mesh.visible).toBe(false);
    shape.dispose();
  });
});
