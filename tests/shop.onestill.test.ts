// One shape in the frame for the bought things that rest and are plain (the lead's B394, point 4, and B930, point 7;
// src/shop/roughthing.ts). The setting is "on": the joined shape of a resting bought thing with no label is not drawn
// by itself, and one shape with one material holds its corners where the thing stands. A thing that is held or moves
// is drawn by itself; so is a thing with a label, the see-through wall of the glass, and a thing whose solid parts
// were one shape already. Asked "off" (here by the scene's option, on the page by `?shopOneStill=`), nothing of it is
// built and every bought thing is drawn by its own shapes.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { buildShopScene, type ShopSceneDrawer } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { makeRoughTable, makeStillShape, oneStillShapeAsked, ROUGH_THINGS_CAST_SHADOW, ROUGH_THINGS_ONE_STILL_SHAPE, SHADOW_SHAPE_NAME, STILL_SHAPE_ATTRIBUTES, STILL_SHAPE_NAME, stillPartOf, type OneShadowShape, type OneStillShape } from "../src/shop/roughthing";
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
const built = (still: OneStillShape | undefined, tier: "rough" | "film" = "rough", shadow?: OneShadowShape): { stage: Stage; drawer: ShopSceneDrawer; world: World } => {
  const stage = makeStage(tier);
  const drawer = buildShopScene(stage, ctx, { ...(still === undefined ? {} : { oneStillShape: still }), ...(shadow === undefined ? {} : { oneShadowShape: shadow }) });
  const world = worldOf21();
  drawer.draw(world, frame(1), closed, 500);
  return { stage, drawer, world };
};
const shapeOf = (stage: Stage): THREE.Mesh | undefined => stage.scene.getObjectByName(STILL_SHAPE_NAME) as THREE.Mesh | undefined;
const meshesOf = (o: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) out.push(c as THREE.Mesh);
  });
  return out;
};
const trianglesOf = (m: THREE.Mesh): number => Math.floor((m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3);
const model = (drawer: ShopSceneDrawer, id: string): THREE.Object3D => drawer.activePropsGroup.children.find((m) => m.userData.thing === id) as THREE.Object3D;
/** The shapes of the things' group a frame draws: seen, and every parent up to the scene seen. */
const drawnIn = (drawer: ShopSceneDrawer): THREE.Mesh[] =>
  meshesOf(drawer.activePropsGroup).filter((m) => {
    for (let o: THREE.Object3D | null = m; o && o !== drawer.activePropsGroup.parent; o = o.parent) if (!o.visible) return false;
    return true;
  });
/** A joined shape of one thing that the one shape can hold: mergeThingForRough's, with no picture. */
const plain = (m: THREE.Mesh): boolean => (m.material as THREE.MeshStandardMaterial).name === "shop.thing.rough" && (m.material as THREE.MeshStandardMaterial).map === null;

/** A page with canvases to paint on (their painting does nothing), so the labels' pictures are made as on the page. */
const withPaintedLabels = <T,>(run: () => T): T => {
  const before = Object.getOwnPropertyDescriptor(globalThis, "document");
  const pen = new Proxy({} as Record<string, unknown>, {
    get: (held, key) => (key === "measureText" ? (text: string) => ({ width: text.length * 14 }) : key in held ? held[key as string] : () => undefined),
    set: (held, key, value) => {
      held[key as string] = value;
      return true;
    },
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    writable: true,
    value: { createElement: (tag: string) => (tag === "canvas" ? { width: 256, height: 160, getContext: (kind: string) => (kind === "2d" ? pen : null) } : null) },
  });
  try {
    return run();
  } finally {
    if (before) Object.defineProperty(globalThis, "document", before);
    else Reflect.deleteProperty(globalThis, "document");
  }
};

describe("one shape in the frame for the resting plain bought things (B394, 4; B930, 7)", () => {
  it('is "on" as it stands: with nothing asked the shape is built and the resting plain things are not drawn by their own joined shape', () => {
    expect(ROUGH_THINGS_ONE_STILL_SHAPE).toBe("on");
    expect(oneStillShapeAsked()).toBe("on");
    const { stage, drawer } = built(undefined);
    expect(drawer.activePropsGroup.children).toHaveLength(21);
    const shape = shapeOf(stage) as THREE.Mesh;
    expect(shape).toBeDefined();
    expect(shape.parent).toBe(drawer.group);
    expect(shape.visible).toBe(true);
    expect(shape.userData.things).toBeGreaterThan(0);
    for (const m of drawer.activePropsGroup.children) for (const x of meshesOf(m)) if (plain(x)) expect(x.visible, m.name).toBe(false);
    drawer.dispose();
    expect(shapeOf(stage)).toBeUndefined();
  });

  it("asked off, nothing of the shape is built, and every shape of every thing is drawn by itself", () => {
    const { stage, drawer } = built("off");
    expect(drawer.activePropsGroup.children).toHaveLength(21);
    expect(shapeOf(stage)).toBeUndefined();
    for (const m of drawer.activePropsGroup.children) for (const x of meshesOf(m)) expect(x.visible, m.name).toBe(true);
    drawer.dispose();
  });

  it("on the film tier it is not built, asked for or not: the film tier's things are drawn shape for shape", () => {
    for (const asked of [undefined, "on"] as const) {
      const { stage, drawer } = built(asked, "film");
      expect(shapeOf(stage)).toBeUndefined();
      for (const m of drawer.activePropsGroup.children) for (const x of meshesOf(m)) expect(x.visible, m.name).toBe(true);
      drawer.dispose();
    }
  });

  it("the 21 resting things: the frame's draws of the bought things with it and without, counted; the one shape holds every corner of every plain joined shape where it stands, with its normal, colour and both uv, and its material has the plain one's numbers", () => {
    const off = built("off");
    const on = built("on");
    const shape = shapeOf(on.stage) as THREE.Mesh;
    off.stage.scene.updateMatrixWorld(true);
    on.stage.scene.updateMatrixWorld(true);
    const drawsOff = drawnIn(off.drawer).length;
    const drawsOn = drawnIn(on.drawer).length + (shape.visible ? 1 : 0);
    const plainOff = drawnIn(off.drawer).filter(plain);
    // which things are in and which are not, by name
    const inIt = on.drawer.activePropsGroup.children.filter((m) => m.userData.inStillShape === true).map((m) => m.name);
    const notIn = on.drawer.activePropsGroup.children.filter((m) => m.userData.inStillShape !== true).map((m) => m.name);
    expect(shape.userData.things).toBe(plainOff.length);
    expect(inIt).toHaveLength(plainOff.length);
    expect(drawsOn).toBe(drawsOff - plainOff.length + 1);
    // none of the others' shapes is hidden
    for (const m of on.drawer.activePropsGroup.children) {
      const hidden = meshesOf(m).filter((x) => !x.visible);
      expect(hidden.length, m.name).toBe(m.userData.inStillShape === true ? 1 : 0);
    }
    // corner for corner against the same things with the shape off, in the same order
    const at = shape.geometry.attributes;
    for (const name of STILL_SHAPE_ATTRIBUTES) expect(at[name], name).toBeDefined();
    const v = new THREE.Vector3();
    const w = new THREE.Vector3();
    const turn = new THREE.Matrix3();
    let k = 0;
    let triangles = 0;
    let worst = 0;
    let worstNormal = 0;
    let worstOther = 0;
    for (const x of plainOff) {
      triangles += trianglesOf(x);
      const g = x.geometry.attributes;
      turn.getNormalMatrix(x.matrixWorld);
      for (let i = 0; i < g.position.count; i++, k++) {
        v.fromBufferAttribute(g.position, i).applyMatrix4(x.matrixWorld);
        w.fromBufferAttribute(at.position, k).applyMatrix4(shape.matrixWorld);
        worst = Math.max(worst, v.distanceTo(w));
        v.fromBufferAttribute(g.normal, i).applyMatrix3(turn).normalize();
        w.fromBufferAttribute(at.normal, k).transformDirection(shape.matrixWorld);
        worstNormal = Math.max(worstNormal, v.distanceTo(w));
        for (const [name, size] of [["color", 3], ["uv", 2], ["uv1", 2]] as const) {
          for (let c = 0; c < size; c++) worstOther = Math.max(worstOther, Math.abs(g[name].getComponent(i, c) - at[name].getComponent(k, c)));
        }
      }
    }
    expect(k).toBe(at.position.count);
    expect(worst).toBeLessThan(1e-6);
    expect(worstNormal).toBeLessThan(1e-5);
    expect(worstOther).toBe(0);
    expect((shape.geometry.index as THREE.BufferAttribute).count / 3).toBe(triangles);
    expect(shape.userData.triangles).toBe(triangles);
    // the material: the plain joined shape's, number for number
    const mat = shape.material as THREE.MeshStandardMaterial;
    const one = plainOff[0].material as THREE.MeshStandardMaterial;
    expect(mat.type).toBe(one.type);
    expect(mat.color.getHex()).toBe(one.color.getHex());
    expect(mat.vertexColors).toBe(one.vertexColors);
    expect(mat.roughness).toBe(one.roughness);
    expect(mat.metalness).toBe(one.metalness);
    expect(mat.map).toBe(null);
    expect(mat.side).toBe(one.side);
    expect(mat.transparent).toBe(one.transparent);
    // each drawer makes its own table of roughness and metalness: the numbers in the two are the same, one for one
    const tableOf = (m: THREE.MeshStandardMaterial): number[] => Array.from((m.roughnessMap as THREE.DataTexture).image.data as ArrayLike<number>);
    expect(tableOf(mat).length).toBeGreaterThan(0);
    expect(tableOf(mat)).toEqual(tableOf(one));
    expect(mat.roughnessMap).toBe(mat.metalnessMap);
    expect(shape.receiveShadow).toBe(true);
    for (const x of plainOff) expect(x.receiveShadow, x.name).toBe(true);
    console.log(
      `MEASURED one still shape, 21 resting things (one buy of each of the eighteen): shapes drawn in the frame for the bought things ${drawsOff} without it, ${drawsOn} with it (${plainOff.length} joined shapes as 1); ` +
        `${at.position.count} corners, ${triangles} triangles; farthest corner ${worst.toExponential(2)} m, normal ${worstNormal.toExponential(2)}; in it: ${inIt.join(", ")}; not in it: ${notIn.join(", ")}`,
    );
    off.drawer.dispose();
    on.drawer.dispose();
  });

  it("the lamp's shadow is kept: with the one shadow shape the still shape does not cast and every thing in it is in the shadow shape; with the shadow shape off the still shape casts as the flag says and its things' own shapes are not drawn at all", () => {
    const withShadowShape = built("on", "rough", "range");
    const still = shapeOf(withShadowShape.stage) as THREE.Mesh;
    expect(still.castShadow).toBe(false);
    expect(withShadowShape.stage.scene.getObjectByName(SHADOW_SHAPE_NAME)).toBeDefined();
    for (const m of withShadowShape.drawer.activePropsGroup.children) if (m.userData.inStillShape === true) expect(m.userData.inShadowShape, m.name).toBe(true);
    withShadowShape.drawer.dispose();

    const without = built("on", "rough", "off");
    const alone = shapeOf(without.stage) as THREE.Mesh;
    expect(without.stage.scene.getObjectByName(SHADOW_SHAPE_NAME)).toBeUndefined();
    expect(alone.castShadow).toBe(ROUGH_THINGS_CAST_SHADOW);
    expect(alone.userData.things).toBe(still.userData.things);
    for (const m of without.drawer.activePropsGroup.children) {
      if (m.userData.inStillShape !== true) continue;
      const part = m.userData.stillPart as THREE.Mesh;
      expect(part.visible, m.name).toBe(false);
      expect(part.castShadow, m.name).toBe(ROUGH_THINGS_CAST_SHADOW);
    }
    without.drawer.dispose();
  });

  it("with the labels' pictures painted, as on the page: each picture's shape is drawn by itself with its picture, with the one shape as without, and the plain joined shape of its thing is in the one shape; counted, by name", () => {
    withPaintedLabels(() => {
      const off = built("off");
      const on = built("on");
      const shape = shapeOf(on.stage) as THREE.Mesh;
      const pictured = (m: THREE.Mesh): boolean => (m.material as THREE.MeshStandardMaterial).map !== null;
      const nameOf = (m: THREE.Mesh): string => `${m.parent?.name ?? ""}/${m.name}`;
      const picturesOff = drawnIn(off.drawer).filter(pictured);
      const picturesOn = drawnIn(on.drawer).filter(pictured);
      // the pictures are there: with none painted this test would say nothing
      expect(picturesOff.length).toBeGreaterThan(0);
      expect(picturesOn.map(nameOf).sort()).toEqual(picturesOff.map(nameOf).sort());
      // no shape with a picture is the one shape's, and the one shape has none
      for (const x of picturesOn) expect(stillPartOf(x, makeRoughTable()), nameOf(x)).toBe(null);
      expect((shape.material as THREE.MeshStandardMaterial).map).toBe(null);
      const drawsOff = drawnIn(off.drawer).length;
      const drawsOn = drawnIn(on.drawer).length + (shape.visible ? 1 : 0);
      const plainOff = drawnIn(off.drawer).filter(plain);
      const inIt = on.drawer.activePropsGroup.children.filter((m) => m.userData.inStillShape === true).map((m) => m.name);
      const notIn = on.drawer.activePropsGroup.children.filter((m) => m.userData.inStillShape !== true).map((m) => m.name);
      expect(inIt).toHaveLength(plainOff.length);
      expect(shape.userData.things).toBe(plainOff.length);
      expect(drawsOn).toBe(drawsOff - plainOff.length + 1);
      const left = drawnIn(on.drawer).map(nameOf);
      console.log(
        `MEASURED one still shape, labels painted, 21 resting things: shapes drawn in the frame for the bought things ${drawsOff} without it, ${drawsOn} with it (${plainOff.length} joined shapes as 1); ` +
          `shapes with a picture ${picturesOff.length}; still drawn by themselves: ${left.join(", ")}; things not in it: ${notIn.join(", ")}`,
      );
      off.drawer.dispose();
      on.drawer.dispose();
    });
  });

  it("is made once for things that stay: ten more draws of the same room make it no more", () => {
    const { stage, drawer, world } = built("on");
    const shape = shapeOf(stage) as THREE.Mesh;
    const geometry = shape.geometry;
    expect(shape.userData.made).toBe(1);
    for (let n = 2; n < 12; n++) drawer.draw(world, frame(n), closed, 500);
    expect(shape.userData.made).toBe(1);
    expect(shape.geometry).toBe(geometry);
    drawer.dispose();
  });

  it("a thing in a hand, awake, on a path or in the air is drawn by its own shapes and is not in the shape; back at rest it is in it again", () => {
    const { stage, drawer, world } = built("on");
    const shape = shapeOf(stage) as THREE.Mesh;
    const all = shape.userData.things as number;
    const allTriangles = shape.userData.triangles as number;
    const inIt = world.things.list.filter((t) => t.data.bought && model(drawer, t.id).userData.inStillShape === true);
    expect(inIt.length).toBe(all);
    const cases: [string, (t: Thing) => void, (t: Thing) => void][] = [
      ["held", (t) => { t.heldBy = "right"; t.where = "hand"; }, (t) => { t.heldBy = null; t.where = "table"; }],
      ["awake", (t) => { t.asleep = false; }, (t) => { t.asleep = true; }],
      ["on a path", (t) => { t.data.path = "slide"; }, (t) => { delete t.data.path; }],
      ["in the air", (t) => { t.where = "air"; }, (t) => { t.where = "table"; }],
    ];
    let n = 2;
    cases.forEach(([what, set, back], i) => {
      const t = inIt[(i * 2) % inIt.length];
      const m = model(drawer, t.id);
      const part = m.userData.stillPart as THREE.Mesh;
      set(t);
      drawer.draw(world, frame(n++), closed, 500);
      expect(shape.userData.things, what).toBe(all - 1);
      expect(shape.userData.triangles, what).toBe(allTriangles - trianglesOf(part));
      expect(part.visible, what).toBe(true);
      back(t);
      drawer.draw(world, frame(n++), closed, 500);
      expect(shape.userData.things, what).toBe(all);
      expect(shape.userData.triangles, what).toBe(allTriangles);
      expect(part.visible, what).toBe(false);
    });
    drawer.dispose();
  });

  it("a thing that is somewhere else than at the last draw is drawn by itself for that draw, where it is, and is in the shape again, at its new place, once it stays", () => {
    const { stage, drawer, world } = built("on");
    const shape = shapeOf(stage) as THREE.Mesh;
    const all = shape.userData.things as number;
    const t = world.things.list.find((x) => x.data.bought && model(drawer, x.id).userData.inStillShape === true) as Thing;
    const m = model(drawer, t.id);
    const part = m.userData.stillPart as THREE.Mesh;
    const box = (): THREE.Box3 => new THREE.Box3().setFromBufferAttribute(shape.geometry.attributes.position as THREE.BufferAttribute);
    const before = box();
    const xWas = m.position.x;
    t.p = [t.p[0] + 3, t.p[1], t.p[2]];
    drawer.draw(world, frame(2), closed, 500);
    expect(shape.userData.things).toBe(all - 1);
    expect(part.visible).toBe(true);
    expect(m.position.x).toBeCloseTo(xWas + 3, 9);
    expect(box().max.x).toBeLessThan(before.max.x + 1);
    drawer.draw(world, frame(3), closed, 500);
    expect(shape.userData.things).toBe(all);
    expect(part.visible).toBe(false);
    expect(box().max.x).toBeGreaterThan(before.max.x + 2);
    expect(shape.userData.made).toBe(3);
    drawer.dispose();
  });

  it("things put away leave the shape; with none left it is not drawn and holds no triangle", () => {
    const { stage, drawer, world } = built("on");
    const shape = shapeOf(stage) as THREE.Mesh;
    const all = shape.userData.things as number;
    const inIt = world.things.list.filter((t) => t.data.bought && model(drawer, t.id).userData.inStillShape === true);
    inIt[0].where = "away";
    drawer.draw(world, frame(2), closed, 500);
    expect(shape.userData.things).toBe(all - 1);
    for (const t of world.things.list) if (t.data.bought) t.where = "away";
    drawer.draw(world, frame(3), closed, 500);
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    expect(shape.userData.things).toBe(0);
    expect(shape.userData.triangles).toBe(0);
    expect(shape.visible).toBe(false);
    drawer.dispose();
  });

  it("a shape is held only if it is the plain joined one: a label's picture, a see-through or two-sided material, another table's pictures, a missing set of corners' numbers or a shape that takes no shadow keeps a thing out", () => {
    const { drawer } = built("on");
    const table = makeRoughTable();
    const other = makeRoughTable();
    const held = drawer.activePropsGroup.children.find((m) => m.userData.inStillShape === true) as THREE.Object3D;
    const part = held.userData.stillPart as THREE.Mesh;
    const own = (part.material as THREE.MeshStandardMaterial).roughnessMap as THREE.Texture;
    const ownTable = { ...table, texture: own } as typeof table;
    expect(stillPartOf(part, ownTable)).toBe(part);
    expect(stillPartOf(part, other)).toBe(null);
    expect(stillPartOf(null, ownTable)).toBe(null);
    const tryWith = (change: (m: THREE.MeshStandardMaterial, mesh: THREE.Mesh) => void): THREE.Mesh | null => {
      const mesh = new THREE.Mesh(part.geometry.clone(), (part.material as THREE.MeshStandardMaterial).clone());
      mesh.receiveShadow = true;
      (mesh.material as THREE.MeshStandardMaterial).name = "shop.thing.rough";
      change(mesh.material as THREE.MeshStandardMaterial, mesh);
      const got = stillPartOf(mesh, ownTable);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      return got;
    };
    expect(tryWith(() => {})).not.toBe(null);
    expect(tryWith((m) => { m.map = new THREE.Texture(); })).toBe(null);
    expect(tryWith((m) => { m.transparent = true; })).toBe(null);
    expect(tryWith((m) => { m.opacity = 0.5; })).toBe(null);
    expect(tryWith((m) => { m.side = THREE.DoubleSide; })).toBe(null);
    expect(tryWith((m) => { m.name = "something else"; })).toBe(null);
    expect(tryWith((_, mesh) => { mesh.geometry.deleteAttribute("uv1"); })).toBe(null);
    expect(tryWith((_, mesh) => { mesh.receiveShadow = false; })).toBe(null);
    // and in the room: no thing with a label or a see-through part's wall is hidden
    for (const m of drawer.activePropsGroup.children) {
      for (const x of meshesOf(m)) {
        const mat = x.material as THREE.MeshStandardMaterial;
        if (mat.map !== null || mat.transparent) expect(x.visible, `${m.name} ${x.name}`).toBe(true);
      }
    }
    table.dispose();
    other.dispose();
    drawer.dispose();
  });

  it("a mirrored part is wound the other way in the one shape, so the same side faces out", () => {
    const table = makeRoughTable();
    const shape = makeStillShape(table, false);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(9).fill(1), 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(6), 2));
    g.setAttribute("uv1", new THREE.BufferAttribute(new Float32Array(6), 2));
    const part = new THREE.Mesh(g, new THREE.MeshStandardMaterial());
    shape.set([{ part, matrix: new THREE.Matrix4() }, { part, matrix: new THREE.Matrix4().makeScale(-1, 1, 1) }]);
    expect(shape.count()).toEqual({ things: 2, corners: 6, triangles: 2 });
    expect(Array.from((shape.mesh.geometry.index as THREE.BufferAttribute).array)).toEqual([0, 1, 2, 3, 5, 4]);
    expect(shape.made()).toBe(1);
    shape.dispose();
    g.dispose();
    (part.material as THREE.Material).dispose();
    table.dispose();
  });
});
