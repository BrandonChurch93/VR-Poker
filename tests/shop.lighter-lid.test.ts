import * as THREE from "three";
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { buildShopScene } from "../src/shop/draw3d";
import { SHADOW_SHAPE_NAME, STILL_SHAPE_NAME } from "../src/shop/roughthing";

const night = () => {
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  const pair = [1, 2].map(i => {
    const id = "bought." + i;
    const t = makeThing(world.things, "lighter", [i / 10, TABLE.feltY + KINDS.lighter.size[1] / 2, 0], {
      id, where: "table", owner: "You", data: { bought: id },
    });
    t.asleep = true;
    return t;
  });
  return { world, a: pair[0]!, b: pair[1]! };
};

// Read actual vertices, including the merged rough model, not a flag on the drawer.
const state = (model: THREE.Object3D) => {
  model.updateWorldMatrix(true, true);
  const box = new THREE.Box3(), body = new THREE.Box3();
  model.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return;
    const pos = o.geometry.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const p = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      box.expandByPoint(p);
      // The foot and enamel stripe, below the open hinge's lowest corner (30.95 mm).
      if (p.y < TABLE.feltY + 0.027) body.expandByPoint(p);
    }
  });
  return { body, box, anchor: model.position.toArray(), scale: model.scale.toArray(), size: box.getSize(new THREE.Vector3()).toArray() };
};

for (const tier of ["film", "rough"] as const) it(tier + ": bought lid follows only data.open; case, rest, collider and spare stay fixed", () => {
  const scene = new THREE.Scene(), root = new THREE.Group();
  scene.add(root);
  const drawer = buildShopScene({ scene, root, tier, standIn: () => {} } as unknown as Stage, { config } as Ctx,
    { oneShadowShape: "shape", oneStillShape: "own" });
  let n = 0;
  const draw = (w: ReturnType<typeof night>["world"]) => {
    const frame: FrameInfo = { frame: n++, tick: w.tick, shutter: 0, next: null, seed: config.seed, tier, diagnostic: "none", captions: false };
    drawer.draw(w, frame,
      { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null }, 500);
  };
  const { world, a, b } = night();
  const model = (id: string) => drawer.activePropsGroup.children.find(o => o.userData.thing === id)!;
  const initial = JSON.stringify([a.p, a.q, KINDS.lighter.size]);
  const disposed: string[] = [];
  const watch = () => model(a.id).traverse(o => {
    if (o instanceof THREE.Mesh) o.geometry.addEventListener("dispose", () => disposed.push(o.geometry.uuid));
  });
  draw(world);
  watch();
  const shut = state(model(a.id)), spare = state(model(b.id));
  a.data.open = false;
  draw(world);
  expect(state(model(a.id))).toEqual(shut);
  a.data.open = true;
  draw(world);
  watch();
  const open = state(model(a.id));
  console.log(tier, "shut / open (m)", shut.size, open.size);
  expect(shut.size[0]).toBeLessThan(open.size[0]!);
  expect(shut.size[1]).toBeLessThan(open.size[1]!);
  expect(shut.box.min.y).toBeCloseTo(TABLE.feltY, 6);
  expect(shut.body.min.distanceTo(open.body.min)).toBeLessThan(1e-12);
  expect(shut.body.max.distanceTo(open.body.max)).toBeLessThan(1e-12);
  expect(shut.anchor).toEqual(open.anchor);
  expect(shut.scale).toEqual(open.scale);
  open.size.forEach((s, i) => expect(Math.abs(s - KINDS.lighter.size[i]!)).toBeLessThan(0.001));
  expect(state(model(b.id))).toEqual(spare);
  if (tier === "rough") {
    expect(scene.getObjectByName(SHADOW_SHAPE_NAME)?.visible).toBe(true);
    expect(scene.getObjectByName(STILL_SHAPE_NAME)?.visible).toBe(true);
  }
  delete a.data.open;
  b.data.open = true;
  draw(world);
  expect(state(model(a.id))).toEqual(shut);
  expect(state(model(b.id)).size[1]).toBeCloseTo(open.size[1]!, 7);
  delete b.data.open;
  a.data.open = true;
  draw(world);
  expect(state(model(a.id))).toEqual(open);
  expect(state(model(b.id))).toEqual(spare);
  expect(JSON.stringify([a.p, a.q, KINDS.lighter.size])).toEqual(initial);
  draw(night().world);
  expect(state(model(a.id))).toEqual(shut);
  expect(disposed).toEqual([]);
  drawer.dispose();
  drawer.dispose();
  expect(new Set(disposed).size).toBe(tier === "rough" ? 2 : 10);
  expect(disposed.length).toBe(new Set(disposed).size);
});
