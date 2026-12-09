// One shape in the frame for the see-through walls of the bought glasses that rest (the lead's B4070 (5) and
// B4194 (2); src/shop/roughthing.ts). The wall of a glass is see-through and drawn from both sides, and three.js
// draws such a shape twice, the back and then the front (MEASURED by the renderer's count, 5:03 PM MT Dec 8: 2 as it
// is, 1 from the front alone, 1 from the back alone), so four glasses' walls are 8 draws. In the one shape they are 2.
// A glass that is held, awake, on a path or in the air is drawn by its own wall. Nothing is taken out of view: every
// corner of every wall stands in the one shape where the wall's own corner stands. Rough tier only. Asked "off"
// (here by the scene's option, on the page by `?shopOneWalls=`), nothing of it is built.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { buildShopScene, type ShopSceneDrawer } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { ROUGH_THINGS_ONE_WALL_SHAPE, WALL_SHAPE_NAME, oneWallShapeAsked, type OneWallShape } from "../src/shop/roughthing";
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

/** Four glasses, a ball and a deck at rest on the felt, made by the table's stand-in. */
const ITEMS = ["glass", "ball", "glass", "glass", "cards", "glass"] as const;
const worldOfGlasses = (): World => {
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.shop.bought = ITEMS.map((item, i) => ({ uid: `bought.${i + 1}`, item, tick: 10 + i }));
  tableStandIn(world);
  return world;
};
const built = (walls: OneWallShape | undefined, tier: "rough" | "film" = "rough"): { stage: Stage; drawer: ShopSceneDrawer; world: World } => {
  const stage = makeStage(tier);
  const drawer = buildShopScene(stage, ctx, walls === undefined ? {} : { oneWallShape: walls });
  const world = worldOfGlasses();
  drawer.draw(world, frame(1), closed, 500);
  return { stage, drawer, world };
};
const shapeOf = (stage: Stage): THREE.Mesh | undefined => stage.scene.getObjectByName(WALL_SHAPE_NAME) as THREE.Mesh | undefined;
const meshesOf = (o: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) out.push(c as THREE.Mesh);
  });
  return out;
};
const trianglesOf = (m: THREE.Mesh): number => Math.floor((m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3);
const seen = (m: THREE.Object3D, top: THREE.Object3D): boolean => {
  for (let o: THREE.Object3D | null = m; o && o !== top; o = o.parent) if (!o.visible) return false;
  return true;
};
const seeThrough = (m: THREE.Mesh): boolean => !Array.isArray(m.material) && (m.material as THREE.Material).transparent === true;
/** The see-through shapes of the shop's group that a frame draws. */
const seeThroughDrawn = (stage: Stage, drawer: ShopSceneDrawer): THREE.Mesh[] => meshesOf(drawer.group).filter((m) => seeThrough(m) && seen(m, stage.scene));
/** How many times three.js draws them in the frame: twice a shape seen from both sides, else once. */
const drawsOf = (list: readonly THREE.Mesh[]): number => list.reduce((n, m) => n + ((m.material as THREE.Material).side === THREE.DoubleSide && !(m.material as THREE.Material).forceSinglePass ? 2 : 1), 0);
const glasses = (world: World): Thing[] => world.things.list.filter((t) => t.kind === "glass" && t.data && t.data.bought);
const model = (drawer: ShopSceneDrawer, id: string): THREE.Object3D => drawer.activePropsGroup.children.find((m) => m.userData.thing === id) as THREE.Object3D;
/** The glass's own see-through wall. */
const wallOf = (drawer: ShopSceneDrawer, id: string): THREE.Mesh => meshesOf(model(drawer, id)).find(seeThrough) as THREE.Mesh;
/** The corners of a shape where they stand in the room, and their normals there. */
const cornersInRoom = (m: THREE.Mesh): { p: THREE.Vector3[]; n: THREE.Vector3[] } => {
  m.updateWorldMatrix(true, false);
  const pos = m.geometry.attributes.position;
  const nor = m.geometry.attributes.normal;
  const turn = new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
  const p: THREE.Vector3[] = [];
  const n: THREE.Vector3[] = [];
  for (let i = 0; i < pos.count; i++) {
    p.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));
    n.push(new THREE.Vector3().fromBufferAttribute(nor, i).applyMatrix3(turn).normalize());
  }
  return { p, n };
};
const WALL_TRIANGLES = 40;

describe("the one shape for the resting glasses' see-through walls (B4070 (5), B4194 (2))", () => {
  it("the setting is \"one\", and with no page that is what is asked", () => {
    expect(ROUGH_THINGS_ONE_WALL_SHAPE).toBe("one");
    expect(oneWallShapeAsked()).toBe("one");
    expect(WALL_SHAPE_NAME).toBe("shop.things.walls");
  });

  it("four glasses at rest: the shop's see-through shapes in the frame are one shape and 2 draws, where each wall by itself is 4 shapes and 8 draws", () => {
    const off = built("off");
    expect(shapeOf(off.stage), "asked off, the one shape is not built").toBeUndefined();
    expect(glasses(off.world).length).toBe(4);
    const own = seeThroughDrawn(off.stage, off.drawer);
    expect(own.length, "asked off: the see-through shapes drawn").toBe(4);
    expect(drawsOf(own), "asked off: their draws").toBe(8);
    for (const m of own) expect(trianglesOf(m)).toBe(WALL_TRIANGLES);

    const one = built(undefined);
    const shape = shapeOf(one.stage) as THREE.Mesh;
    expect(shape, "the one shape of the walls").toBeDefined();
    expect(seen(shape, one.stage.scene), "the one shape is seen").toBe(true);
    const drawn = seeThroughDrawn(one.stage, one.drawer);
    expect(drawn.map((m) => m.name), "the see-through shapes drawn").toEqual(["shop.things.walls"]);
    expect(drawsOf(drawn), "their draws").toBe(2);
    expect(trianglesOf(shape), "no triangle of a wall is left out").toBe(4 * WALL_TRIANGLES);
    expect(shape.userData.things).toBe(4);
    for (const t of glasses(one.world)) {
      expect(wallOf(one.drawer, t.id).visible, `${t.id}: its own wall is not drawn a second time`).toBe(false);
      expect(model(one.drawer, t.id).userData.inWallShape).toBe(true);
    }
    one.drawer.dispose();
    off.drawer.dispose();
  });

  it("the one shape's material has the numbers of a glass's own wall, and the shape casts no shadow: a resting glass's shadow is the one shadow shape's", () => {
    const { stage, drawer, world } = built("one");
    const shape = shapeOf(stage) as THREE.Mesh;
    const wall = wallOf(drawer, glasses(world)[0].id);
    const a = shape.material as THREE.MeshStandardMaterial;
    const b = wall.material as THREE.MeshStandardMaterial;
    expect(a).not.toBe(b);
    expect(a.isMeshStandardMaterial).toBe(true);
    expect(a.color.getHex()).toBe(b.color.getHex());
    expect(a.color.getHex()).toBe(0xd6cab6);
    expect([a.roughness, a.metalness, a.opacity]).toEqual([b.roughness, b.metalness, b.opacity]);
    expect(a.opacity).toBe(0.42);
    expect([a.transparent, a.side, a.depthWrite, a.depthTest, a.blending, a.forceSinglePass, a.alphaTest, a.vertexColors, a.flatShading]).toEqual([b.transparent, b.side, b.depthWrite, b.depthTest, b.blending, b.forceSinglePass, b.alphaTest, b.vertexColors, b.flatShading]);
    expect([a.transparent, a.side, a.forceSinglePass]).toEqual([true, THREE.DoubleSide, false]);
    expect([a.map, a.normalMap, a.roughnessMap, a.metalnessMap, a.envMap, a.alphaMap]).toEqual([b.map, b.normalMap, b.roughnessMap, b.metalnessMap, b.envMap, b.alphaMap]);
    expect(a.emissive.getHex()).toBe(b.emissive.getHex());
    expect(a.envMapIntensity).toBe(b.envMapIntensity);
    expect([shape.receiveShadow, shape.renderOrder, shape.layers.mask]).toEqual([wall.receiveShadow, wall.renderOrder, wall.layers.mask]);
    expect(shape.castShadow).toBe(false);
    for (const t of glasses(world)) expect(model(drawer, t.id).userData.wallCasts === false || model(drawer, t.id).userData.inShadowShape === true, `${t.id}: its wall's shadow is cast by the one shadow shape, or it casts none`).toBe(true);
    drawer.dispose();
  });

  it("every corner of every wall stands in the one shape where the wall's own corner stands, with its own normal, and the triangles are the wall's own", () => {
    const { stage, drawer, world } = built("one");
    const shape = shapeOf(stage) as THREE.Mesh;
    const all = cornersInRoom(shape);
    const index = shape.geometry.index as THREE.BufferAttribute;
    expect(index, "the one shape names its triangles' corners").not.toBeNull();
    let corner = 0;
    let at = 0;
    for (const t of glasses(world)) {
      const wall = wallOf(drawer, t.id);
      const own = cornersInRoom(wall);
      const ownIndex = wall.geometry.index as THREE.BufferAttribute;
      for (let i = 0; i < own.p.length; i++) {
        expect(all.p[corner + i].distanceTo(own.p[i]), `${t.id} corner ${i}: off its own place (m)`).toBeLessThan(1e-6);
        expect(all.n[corner + i].distanceTo(own.n[i]), `${t.id} corner ${i}: its normal`).toBeLessThan(1e-5);
      }
      for (let i = 0; i < ownIndex.count; i++) expect(index.getX(at + i) - corner, `${t.id} triangle corner ${i}`).toBe(ownIndex.getX(i));
      corner += own.p.length;
      at += ownIndex.count;
    }
    expect(corner, "no corner more than the walls'").toBe(all.p.length);
    expect(at).toBe(index.count);
    drawer.dispose();
  });

  it("the one shape stands at the middle of the walls in it (three.js sorts a see-through shape by where it stands), and its cull sphere holds every corner", () => {
    const { stage, drawer, world } = built("one");
    const shape = shapeOf(stage) as THREE.Mesh;
    const middle = new THREE.Vector3();
    const box = new THREE.Box3();
    for (const t of glasses(world)) middle.add(box.setFromObject(wallOf(drawer, t.id), true).getCenter(new THREE.Vector3()));
    middle.divideScalar(4);
    shape.updateWorldMatrix(true, false);
    const place = new THREE.Vector3().setFromMatrixPosition(shape.matrixWorld);
    expect(place.distanceTo(middle), "the one shape's place, off the middle of the walls (m)").toBeLessThan(1e-6);
    expect(shape.frustumCulled).toBe(true);
    const sphere = shape.geometry.boundingSphere as THREE.Sphere;
    expect(sphere, "the cull sphere").not.toBeNull();
    const inRoom = sphere.clone().applyMatrix4(shape.matrixWorld);
    for (const p of cornersInRoom(shape).p) expect(p.distanceTo(inRoom.center)).toBeLessThanOrEqual(inRoom.radius + 1e-6);
    drawer.dispose();
  });

  it("a glass in a hand, awake, on a path or in the air is drawn by its own wall and is not in the shape; back at rest it is in it again", () => {
    const { stage, drawer, world } = built("one");
    const shape = shapeOf(stage) as THREE.Mesh;
    const cases: [string, (t: Thing) => void, (t: Thing) => void][] = [
      ["held", (t) => { t.heldBy = "right"; t.where = "hand"; }, (t) => { t.heldBy = null; t.where = "table"; }],
      ["awake", (t) => { t.asleep = false; }, (t) => { t.asleep = true; }],
      ["on a path", (t) => { t.data.path = "slide"; }, (t) => { delete t.data.path; }],
      ["in the air", (t) => { t.where = "air"; }, (t) => { t.where = "table"; }],
    ];
    let n = 2;
    cases.forEach(([what, set, back], i) => {
      const t = glasses(world)[i];
      const wall = wallOf(drawer, t.id);
      set(t);
      drawer.draw(world, frame(n++), closed, 500);
      expect(shape.userData.things, what).toBe(3);
      expect(trianglesOf(shape), what).toBe(3 * WALL_TRIANGLES);
      expect(wall.visible, `${what}: its own wall is drawn`).toBe(true);
      expect(seeThroughDrawn(stage, drawer).length, `${what}: see-through shapes drawn`).toBe(2);
      expect(drawsOf(seeThroughDrawn(stage, drawer)), `${what}: their draws`).toBe(4);
      back(t);
      drawer.draw(world, frame(n++), closed, 500);
      expect(shape.userData.things, `${what}, back at rest`).toBe(4);
      expect(wall.visible, `${what}, back at rest`).toBe(false);
      expect(drawsOf(seeThroughDrawn(stage, drawer)), `${what}, back at rest`).toBe(2);
    });
    drawer.dispose();
  });

  it("a glass that moved since the last draw is drawn by its own wall where it is now", () => {
    const { stage, drawer, world } = built("one");
    const shape = shapeOf(stage) as THREE.Mesh;
    const t = glasses(world)[1];
    const wall = wallOf(drawer, t.id);
    t.p[0] += 0.03;
    drawer.draw(world, frame(2), closed, 500);
    expect(shape.userData.things).toBe(3);
    expect(wall.visible).toBe(true);
    drawer.draw(world, frame(3), closed, 500);
    expect(shape.userData.things).toBe(4);
    expect(wall.visible).toBe(false);
    const own = cornersInRoom(wall);
    const all = cornersInRoom(shape);
    for (let i = 0; i < own.p.length; i++) expect(all.p[own.p.length + i].distanceTo(own.p[i]), `corner ${i} off the moved glass (m)`).toBeLessThan(1e-6);
    drawer.dispose();
  });

  it("a glass put away is no longer in the shape, and with no glass left the shape is not drawn", () => {
    const { stage, drawer, world } = built("one");
    const shape = shapeOf(stage) as THREE.Mesh;
    const made = shape.userData.made as number;
    const list = glasses(world);
    world.shop.gone = [String(list[0].data.bought)];
    tableStandIn(world);
    drawer.draw(world, frame(2), closed, 500);
    expect(shape.userData.things).toBe(3);
    expect(trianglesOf(shape)).toBe(3 * WALL_TRIANGLES);
    expect(shape.userData.made, "made anew once for the change").toBe(made + 1);
    drawer.draw(world, frame(3), closed, 500);
    expect(shape.userData.made, "not made anew when nothing changed").toBe(made + 1);
    world.shop.gone = list.map((t) => String(t.data.bought));
    tableStandIn(world);
    drawer.draw(world, frame(4), closed, 500);
    expect(shape.userData.things).toBe(0);
    expect(shape.visible, "with no wall in it the shape is not drawn").toBe(false);
    expect(seeThroughDrawn(stage, drawer).length).toBe(0);
    drawer.dispose();
  });

  it("with no one shadow shape a wall that casts its own shadow stays its own shape, so that no shadow is lost", () => {
    const stage = makeStage("rough");
    const drawer = buildShopScene(stage, ctx, { oneWallShape: "one", oneShadowShape: "off" });
    const world = worldOfGlasses();
    drawer.draw(world, frame(1), closed, 500);
    for (const t of glasses(world)) {
      const wall = wallOf(drawer, t.id);
      const m = model(drawer, t.id);
      expect(m.userData.inWallShape, `${t.id}: in the one shape`).toBe(m.userData.wallCasts === false);
      expect(wall.visible).toBe(m.userData.wallCasts !== false);
      if (wall.visible) expect(wall.castShadow, `${t.id}: its own wall still casts`).toBe(true);
    }
    drawer.dispose();
  });

  it("the film tier has no such shape: each glass is drawn by its own wall", () => {
    const { stage, drawer, world } = built(undefined, "film");
    expect(shapeOf(stage)).toBeUndefined();
    for (const t of glasses(world)) expect(wallOf(drawer, t.id).visible).toBe(true);
    expect(seeThroughDrawn(stage, drawer).length).toBe(4);
    drawer.dispose();
  });

  it("the things that are not glasses are drawn as before: the one shape takes nothing but see-through walls", () => {
    const off = built("off");
    const one = built("one");
    const solid = (s: { stage: Stage; drawer: ShopSceneDrawer }): string[] => meshesOf(s.drawer.group).filter((m) => !seeThrough(m) && seen(m, s.stage.scene)).map((m) => `${m.name}:${trianglesOf(m)}`);
    expect(solid(one)).toEqual(solid(off));
    one.drawer.dispose();
    off.drawer.dispose();
  });
});
