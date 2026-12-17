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
  const pair = [1, 2].map((i) => {
    const id = "bought." + i;
    const t = makeThing(world.things, "lighter", [i / 10, TABLE.feltY + KINDS.lighter.size[1] / 2, 0], {
      id,
      where: "table",
      owner: "You",
      data: { bought: id },
    });
    t.asleep = true;
    return t;
  });
  return { world, a: pair[0]!, b: pair[1]! };
};

// Read actual vertices, including the merged rough model, not a flag on the drawer.
const state = (model: THREE.Object3D) => {
  model.updateWorldMatrix(true, true);
  const box = new THREE.Box3(),
    body = new THREE.Box3();
  model.traverse((o) => {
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

it("rough batches: state swaps, pickup, put away & reset", () => {
  const scene = new THREE.Scene(),
    root = new THREE.Group();
  scene.add(root);
  const drawer = buildShopScene({ scene, root, tier: "rough", standIn: () => {} } as unknown as Stage, { config } as Ctx, {
    oneShadowShape: "shape",
    oneStillShape: "own",
  });
  const { world, a, b } = night();
  let n = 0;
  const draw = (w = world) => {
    const frame: FrameInfo = {
      tick: n,
      shutter: 0,
      next: null,
      frame: n++,
      tier: "rough",
      seed: config.seed,
      diagnostic: "none",
      captions: false,
    };
    drawer.draw(
      w,
      frame,
      { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null },
      500,
    );
    const bounds = [SHADOW_SHAPE_NAME, STILL_SHAPE_NAME].map((name) => {
      const mesh = scene.getObjectByName(name) as THREE.Mesh;
      const box = mesh.geometry.boundingBox!;
      return [Number(mesh.userData.things), box.min.x, box.max.y] as const;
    });
    console.log("BATCH", n, JSON.stringify(bounds));
    expect(bounds[0]![0]).toBe(bounds[1]![0]);
    expect(bounds[0]![1]).toBeCloseTo(bounds[1]![1], 7);
    expect(bounds[0]![2]).toBeCloseTo(bounds[1]![2], 7);
    return bounds[0]!;
  };
  const shut = draw();
  a.data.open = true;
  const open = draw();
  expect(open[1]).toBeLessThan(shut[1]);
  expect(open[2]).toBeGreaterThan(shut[2]);
  a.heldBy = "left";
  a.where = "hand";
  a.asleep = false;
  const held = draw();
  expect(held[0]).toBe(1);
  expect(held[1]).toBeGreaterThan(0.15);
  const model = drawer.activePropsGroup.children.find((x) => x.userData.thing === a.id)!;
  expect(model.children[0]!.castShadow).toBe(true);
  expect(model.children[0]!.visible).toBe(true);
  delete a.data.open;
  expect(draw()).toEqual(held);
  a.heldBy = null;
  a.where = "table";
  a.asleep = true;
  expect(draw()).toEqual(shut);
  a.data.open = true;
  expect(draw()).toEqual(open);
  expect(draw(night().world)).toEqual(shut);
  a.where = "away";
  expect(draw()).toEqual(held);
  b.data.open = true;
  expect(draw()[2]).toBeCloseTo(open[2], 7);
  drawer.dispose();
});
74;
