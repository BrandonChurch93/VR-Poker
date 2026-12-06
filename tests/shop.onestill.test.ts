// One shape in the frame for the bought things that rest and are plain (the lead's B394, point 4, and B930, point 7;
// src/shop/roughthing.ts). The setting is "own": the joined shape of a resting bought thing with no label is not drawn
// by itself, and one shape with one material holds its corners where the thing stands. A thing that is held or moves
// is drawn by itself; so is a thing with a label, the see-through wall of the glass, and a thing whose solid parts
// were one shape already. Asked "off" (here by the scene's option, on the page by `?shopOneStill=`), nothing of it is
// built and every bought thing is drawn by its own shapes.
import * as THREE from "three";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { buildShopScene, type ShopSceneDrawer } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { makeRoughTable, makeStillShape, oneStillShapeAsked, ROUGH_THINGS_CAST_SHADOW, ROUGH_THINGS_ONE_STILL_SHAPE, SHADOW_SHAPE_NAME, STILL_MATRIX_TEXELS, STILL_SHAPE_ATTRIBUTES, STILL_SHAPE_NAME, stillPartOf, type OneShadowShape, type OneStillShape } from "../src/shop/roughthing";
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

/**
 * A page with canvases to paint on, so the labels' pictures are made as on the page. The painting does nothing and
 * the picture reads back one flat light colour, which is all the joining asks of a label's picture (a flat texel
 * to read for the thing's other parts, `flatTexelOf`): so, as on the page, a thing with a label is ONE joined shape
 * that carries its picture.
 */
const withPaintedLabels = <T,>(run: () => T): T => {
  const before = Object.getOwnPropertyDescriptor(globalThis, "document");
  const pen = new Proxy({} as Record<string, unknown>, {
    get: (held, key) =>
      key === "measureText"
        ? (text: string) => ({ width: text.length * 14 })
        : key === "getImageData"
          ? (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255).map((v, i) => (i % 4 === 3 ? 255 : 200)), width: w, height: h })
          : key in held
            ? held[key as string]
            : () => undefined,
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

const repo = join(__dirname, "..");
let sourceFilesRead = 0;
/** Every file the page is built from (src/, and the pages at the top) that names three.js's both-eyes-in-one-draw. Test files are not the page. */
const filesAskingForBothEyesInOneDraw = (): string[] => {
  const found: string[] = [];
  sourceFilesRead = 0;
  const read = (path: string): void => {
    sourceFilesRead++;
    if (/multiview/i.test(readFileSync(join(repo, path), "utf8"))) found.push(path);
  };
  const walk = (dir: string): void => {
    for (const name of readdirSync(join(repo, dir)).sort()) {
      const path = `${dir}/${name}`;
      if (statSync(join(repo, path)).isDirectory()) walk(path);
      else if (/\.(ts|tsx|js|mjs|html)$/.test(name) && !/\.test\.ts$/.test(name)) read(path);
    }
  };
  walk("src");
  for (const name of readdirSync(repo)) if (/\.(html|ts|js|mjs)$/.test(name)) read(name);
  return found;
};

const aCamera = (at: readonly [number, number, number] = [0.1, 1.2, 1.4]): THREE.PerspectiveCamera => {
  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.05, 30);
  camera.position.set(at[0], at[1], at[2]);
  camera.lookAt(0, 0.8, 0);
  camera.updateMatrixWorld(true);
  return camera;
};
/** The one shape's table of matrices as it stands after the shape is told a draw with this camera comes. */
const tableAtDraw = (shape: THREE.Mesh, scene: THREE.Scene, camera: THREE.Camera): Float32Array => {
  scene.updateMatrixWorld(true);
  (shape.onBeforeRender as unknown as (r: unknown, s: THREE.Scene, c: THREE.Camera) => void)(null, scene, camera);
  return (shape.userData.matrices as THREE.DataTexture).image.data as Float32Array;
};
/**
 * Asked "own": the farthest, in metres, any corner as the frame draws it (its own numbers moved by its thing's own
 * matrix of this draw, read from the table) stands from the same corner as the shape keeps it where the thing stands.
 */
const ownAgainstStood = (shape: THREE.Mesh, scene: THREE.Scene, camera: THREE.Camera): number => {
  const data = tableAtDraw(shape, scene, camera);
  const g = shape.geometry;
  const own = g.attributes.ownPosition;
  const stood = g.attributes.position;
  const at = g.attributes.thingAt;
  const m = new THREE.Matrix4();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  let far = 0;
  for (let i = 0; i < own.count; i++) {
    const row = at.getX(i);
    m.fromArray(data, (row * STILL_MATRIX_TEXELS + 7) * 4);
    a.fromBufferAttribute(own, i).applyMatrix4(m);
    b.fromBufferAttribute(stood, i).applyMatrix4(shape.matrixWorld);
    far = Math.max(far, a.distanceTo(b));
  }
  return far;
};

describe("one shape in the frame for the resting plain bought things (B394, 4; B930, 7)", () => {
  it('is "own" as it stands: with nothing asked the shape is built and the resting plain things are not drawn by their own joined shape', () => {
    expect(ROUGH_THINGS_ONE_STILL_SHAPE).toBe("own");
    expect(oneStillShapeAsked()).toBe("own");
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
    for (const asked of [undefined, "own"] as const) {
      const { stage, drawer } = built(asked, "film");
      expect(shapeOf(stage)).toBeUndefined();
      for (const m of drawer.activePropsGroup.children) for (const x of meshesOf(m)) expect(x.visible, m.name).toBe(true);
      drawer.dispose();
    }
  });

  it("the 21 resting things: the frame's draws of the bought things with it and without, counted; the one shape holds every corner of every plain joined shape where it stands, with its normal, colour and both uv, and its material has the plain one's numbers", () => {
    const off = built("off");
    const on = built("own");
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
    const withShadowShape = built("own", "rough", "range");
    const still = shapeOf(withShadowShape.stage) as THREE.Mesh;
    expect(still.castShadow).toBe(false);
    expect(withShadowShape.stage.scene.getObjectByName(SHADOW_SHAPE_NAME)).toBeDefined();
    for (const m of withShadowShape.drawer.activePropsGroup.children) if (m.userData.inStillShape === true) expect(m.userData.inShadowShape, m.name).toBe(true);
    withShadowShape.drawer.dispose();

    const without = built("own", "rough", "off");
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

  it("with the labels' pictures there, as on the page: a thing with a label is one joined shape with its picture, drawn by itself with the one shape as without; the 15 plain joined shapes are the one shape; 22 shapes to 8, by name", () => {
    withPaintedLabels(() => {
      const off = built("off");
      const on = built("own");
      const shape = shapeOf(on.stage) as THREE.Mesh;
      const pictured = (m: THREE.Mesh): boolean => (m.material as THREE.MeshStandardMaterial).map !== null;
      const nameOf = (m: THREE.Mesh): string => `${m.parent?.name ?? ""}/${m.name}`;
      const picturesOff = drawnIn(off.drawer).filter(pictured);
      const picturesOn = drawnIn(on.drawer).filter(pictured);
      // the four labels are joined shapes with their pictures (with none this test would say nothing), and the two dice have theirs
      const labelled = picturesOff.filter((m) => (m.material as THREE.MeshStandardMaterial).name === "shop.thing.rough").map(nameOf).sort();
      expect(labelled).toEqual(["shop.prop.beer/shop.prop.beer.rough", "shop.prop.extinguisher/shop.prop.extinguisher.rough", "shop.prop.tonic/shop.prop.tonic.rough", "shop.prop.whiskey_bottle/shop.prop.whiskey_bottle.rough"]);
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
      // 22 shapes of bought things without it, 8 with it; 15 things, 6,423 corners and 5,652 triangles in the
      // one shape. The rubber ball is one of the 15 since it is a joined shape of its own one part (the lead's
      // B1262, 2): before that the page's own numbers (pipeline/look/bench/shop_tools/manybought.mjs
      // --one-of-each on d0af8b5e) were 22 and 9, 14 things, 5,998 corners and 4,932 triangles; the ball's own
      // shape is the other 425 corners and 720 triangles.
      expect(drawsOff).toBe(22);
      expect(drawsOn).toBe(8);
      expect(inIt.slice().sort()).toEqual(
        ["shop.prop.lighter", "shop.prop.glass", "shop.prop.peanuts", "shop.thing.dart", "shop.thing.dart", "shop.thing.dart", "shop.prop.quarters", "shop.prop.camera", "shop.prop.boombox", "shop.prop.hairspray", "shop.prop.flare", "shop.prop.firecrackers", "shop.prop.bottle_rocket", "shop.prop.clippers", "shop.prop.ball"].sort(),
      );
      expect(shape.geometry.attributes.position.count).toBe(6423);
      expect(shape.userData.triangles).toBe(5652);
      const left = drawnIn(on.drawer).map(nameOf);
      expect(left.slice().sort()).toEqual(
        ["shop.prop.whiskey_bottle/shop.prop.whiskey_bottle.rough", "shop.prop.beer/shop.prop.beer.rough", "shop.prop.tonic/shop.prop.tonic.rough", "shop.prop.extinguisher/shop.prop.extinguisher.rough", "shop.prop.glass/", "shop.thing.die/", "shop.thing.die/"].sort(),
      );
      console.log(
        `MEASURED one still shape, labels' pictures there, 21 resting things: shapes drawn in the frame for the bought things ${drawsOff} without it, ${drawsOn} with it (${plainOff.length} joined shapes as 1; ${shape.geometry.attributes.position.count} corners, ${shape.userData.triangles} triangles); ` +
          `still drawn by themselves: ${left.join(", ")}; things not in it: ${notIn.join(", ")}`,
      );
      off.drawer.dispose();
      on.drawer.dispose();
    });
  });

  it("is made once for things that stay: ten more draws of the same room make it no more", () => {
    const { stage, drawer, world } = built("own");
    const shape = shapeOf(stage) as THREE.Mesh;
    const geometry = shape.geometry;
    expect(shape.userData.made).toBe(1);
    for (let n = 2; n < 12; n++) drawer.draw(world, frame(n), closed, 500);
    expect(shape.userData.made).toBe(1);
    expect(shape.geometry).toBe(geometry);
    drawer.dispose();
  });

  it("a thing in a hand, awake, on a path or in the air is drawn by its own shapes and is not in the shape; back at rest it is in it again", () => {
    const { stage, drawer, world } = built("own");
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
    const { stage, drawer, world } = built("own");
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

  it("a thing woken while it stands in the one shape: on the first draw of the world in which it is picked up, knocked, moved, sent on a path or put away its own shape is back and its corners are out of the one shape; no draw shows a thing twice or not at all, read from the corners themselves, and every corner the frame draws from its own numbers stands where the kept corner stands", () => {
    const { stage, drawer, world } = built("own");
    const shape = shapeOf(stage) as THREE.Mesh;
    const inv = new THREE.Matrix4();
    const m4 = new THREE.Matrix4();
    const v = new THREE.Vector3();
    /** How many times the one shape holds this joined shape's corners at the place the thing's model stands NOW. */
    const timesInOne = (part: THREE.Mesh): number => {
      stage.scene.updateMatrixWorld(true);
      inv.copy((shape.parent as THREE.Object3D).matrixWorld).invert();
      m4.multiplyMatrices(inv, part.matrixWorld);
      const own = part.geometry.attributes.position;
      const all = shape.geometry.attributes.position as THREE.BufferAttribute | undefined;
      if (!shape.visible || !all) return 0;
      const first = v.fromBufferAttribute(own, 0).applyMatrix4(m4).clone();
      let times = 0;
      for (let i = 0; i + own.count <= all.count; i++) {
        if (Math.abs(all.getX(i) - first.x) > 1e-5 || Math.abs(all.getY(i) - first.y) > 1e-5 || Math.abs(all.getZ(i) - first.z) > 1e-5) continue;
        let same = true;
        for (let k = 1; k < own.count && same; k++) {
          v.fromBufferAttribute(own, k).applyMatrix4(m4);
          same = Math.abs(all.getX(i + k) - v.x) <= 1e-5 && Math.abs(all.getY(i + k) - v.y) <= 1e-5 && Math.abs(all.getZ(i + k) - v.z) <= 1e-5;
        }
        if (same) times += 1;
      }
      return times;
    };
    const seen = (o: THREE.Object3D): boolean => {
      for (let x: THREE.Object3D | null = o; x && x !== stage.scene; x = x.parent) if (!x.visible) return false;
      return true;
    };
    /** Every bought thing in the room is shown once: by its own joined shape, or by its corners in the one shape where it stands now. Returns how each named thing is shown. */
    const shownOnce = (what: string): Map<string, "own" | "one"> => {
      const how = new Map<string, "own" | "one">();
      let cornersOfThoseInOne = 0;
      for (const t of world.things.list) {
        if (!t.data.bought || t.where === "away") continue;
        const m = model(drawer, t.id);
        expect(m, `${what}: ${t.id} has its model`).toBeDefined();
        const part = m.userData.stillPart as THREE.Mesh | null;
        if (!part) {
          // a thing that is never in the one shape: its own shapes, every draw
          for (const x of meshesOf(m)) expect(seen(x), `${what}: ${t.id} ${x.name}`).toBe(true);
          continue;
        }
        const own = seen(part) ? 1 : 0;
        const one = timesInOne(part);
        expect(own + one, `${what}: ${t.id} (${m.name}) is shown ${own} time by its own shape and ${one} by the one shape`).toBe(1);
        how.set(t.id, own === 1 ? "own" : "one");
        if (one === 1) cornersOfThoseInOne += part.geometry.attributes.position.count;
      }
      // and the one shape holds no other corner: none left where a thing was, none of a thing put away
      const held = shape.visible && shape.geometry.attributes.position ? shape.geometry.attributes.position.count : 0;
      expect(held, `${what}: corners in the one shape against the corners of the things shown by it`).toBe(cornersOfThoseInOne);
      // asked "own", what the frame draws is each thing's own corners moved by its own matrix of this draw: that is
      // where the corners above stand, for every corner
      if (held > 0) expect(ownAgainstStood(shape, stage.scene, aCamera()), `${what}: a corner drawn from its own numbers, off the place it is kept at`).toBeLessThan(1e-5);
      return how;
    };
    let tick = 500;
    let n = 1;
    const draw = (): void => drawer.draw(world, frame(++n), closed, ++tick);
    const things = world.things.list.filter((t) => t.data.bought && model(drawer, t.id).userData.inStillShape === true);
    expect(things.length).toBeGreaterThanOrEqual(6);
    expect([...shownOnce("at rest").values()].every((h) => h === "one")).toBe(true);
    const [picked, knocked, nudged, slid, moved, sold] = things;

    // picked up: in the hand on this tick, and carried for four more
    picked.heldBy = "right";
    picked.where = "hand";
    picked.asleep = false;
    picked.p = [picked.p[0] + 0.05, picked.p[1] + 0.2, picked.p[2] + 0.1];
    draw();
    expect(shownOnce("picked up, the first draw").get(picked.id)).toBe("own");
    for (let i = 0; i < 4; i++) {
      picked.p = [picked.p[0], picked.p[1] + 0.01, picked.p[2]];
      draw();
      expect(shownOnce(`carried, draw ${i + 2}`).get(picked.id)).toBe("own");
    }
    // put down somewhere else: by itself on the draw it lands (it is not where it was), in the one shape on the next
    picked.heldBy = null;
    picked.where = "table";
    picked.asleep = true;
    picked.p = [picked.p[0] + 0.1, things[1].p[1], picked.p[2]];
    draw();
    expect(shownOnce("put down, the draw it lands").get(picked.id)).toBe("own");
    draw();
    expect(shownOnce("put down, the next draw").get(picked.id)).toBe("one");

    // knocked: awake and moving on this tick
    knocked.asleep = false;
    knocked.p = [knocked.p[0] + 0.004, knocked.p[1], knocked.p[2]];
    draw();
    expect(shownOnce("knocked, the first draw").get(knocked.id)).toBe("own");
    // woken with no move at all (the table says awake, the place is the same)
    nudged.asleep = false;
    draw();
    expect(shownOnce("woken in place, the first draw").get(nudged.id)).toBe("own");
    // sent on a path (Sal's hand takes it), the place still the same on this tick
    slid.data.path = "slide";
    draw();
    expect(shownOnce("on a path, the first draw").get(slid.id)).toBe("own");
    // moved with the table still saying asleep (a place written from outside)
    moved.p = [moved.p[0], moved.p[1], moved.p[2] + 0.03];
    draw();
    expect(shownOnce("moved while asleep, the first draw").get(moved.id)).toBe("own");
    draw();
    expect(shownOnce("moved while asleep, the next draw").get(moved.id)).toBe("one");
    // put away (sold, taken off): no model, and its corners are gone from the one shape on the same draw
    const soldPart = model(drawer, sold.id).userData.stillPart as THREE.Mesh;
    const soldTriangles = trianglesOf(soldPart);
    const trianglesWas = shape.userData.triangles as number;
    sold.where = "away";
    draw();
    shownOnce("put away, the first draw");
    expect(model(drawer, sold.id)).toBeUndefined();
    expect(shape.userData.triangles).toBe(trianglesWas - soldTriangles);
    // the three still awake or on a path are by themselves for as long as they are; the rest are in the one shape
    for (let i = 0; i < 3; i++) {
      draw();
      const how = shownOnce(`after, draw ${i + 1}`);
      expect(how.get(knocked.id)).toBe("own");
      expect(how.get(nudged.id)).toBe("own");
      expect(how.get(slid.id)).toBe("own");
      expect(how.get(picked.id)).toBe("one");
      expect(how.get(moved.id)).toBe("one");
    }
    drawer.dispose();
  });

  it("things put away leave the shape; with none left it is not drawn and holds no triangle", () => {
    const { stage, drawer, world } = built("own");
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
    const { drawer } = built("own");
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

  it("the shape holds each thing's own corners and normals as they are in the thing's joined shape, to the bit, a row's number at every corner, and a table of a row a thing", () => {
    const own = built("own");
    const b = shapeOf(own.stage) as THREE.Mesh;
    // the own corners: thing by thing, in the order the things are held
    const held = own.world.things.list.filter((t) => t.data.bought && model(own.drawer, t.id)?.userData.inStillShape === true).map((t) => model(own.drawer, t.id).userData.stillPart as THREE.Mesh);
    expect(held.length).toBe(b.userData.things);
    const ownPosition = b.geometry.attributes.ownPosition.array as Float32Array;
    const ownNormal = b.geometry.attributes.ownNormal.array as Float32Array;
    const thingAt = b.geometry.attributes.thingAt.array as Float32Array;
    let at = 0;
    held.forEach((part, row) => {
      const pos = part.geometry.attributes.position.array as Float32Array;
      const nor = part.geometry.attributes.normal.array as Float32Array;
      const n = part.geometry.attributes.position.count;
      expect(Array.from(ownPosition.subarray(at * 3, (at + n) * 3)), `${part.name} corners`).toEqual(Array.from(pos.subarray(0, n * 3)));
      expect(Array.from(ownNormal.subarray(at * 3, (at + n) * 3)), `${part.name} normals`).toEqual(Array.from(nor.subarray(0, n * 3)));
      expect(new Set(thingAt.subarray(at, at + n)), `${part.name} row`).toEqual(new Set([row]));
      at += n;
    });
    expect(at).toBe(b.geometry.attributes.position.count);
    const table = b.userData.matrices as THREE.DataTexture;
    expect([table.image.width, table.image.height]).toEqual([STILL_MATRIX_TEXELS, held.length]);
    expect(table.type).toBe(THREE.FloatType);
    expect(table.format).toBe(THREE.RGBAFormat);
    expect([table.magFilter, table.minFilter, table.generateMipmaps]).toEqual([THREE.NearestFilter, THREE.NearestFilter, false]);
    expect(b.userData.held).toEqual(held);
    own.drawer.dispose();
  });

  it('at each draw the table holds for every thing the numbers three.js hands a shape of its own for that draw\'s camera (its matrix seen from the camera, that matrix\'s for normals, its matrix in the room), as 32-bit numbers, and is marked to be sent; told of another camera (the other eye) it holds that camera\'s', () => {
    const { stage, drawer, world } = built("own");
    const shape = shapeOf(stage) as THREE.Mesh;
    const table = shape.userData.matrices as THREE.DataTexture;
    const held = world.things.list.filter((t) => t.data.bought && model(drawer, t.id)?.userData.inStillShape === true).map((t) => model(drawer, t.id).userData.stillPart as THREE.Mesh);
    expect(held.length).toBeGreaterThanOrEqual(10);
    const mv = new THREE.Matrix4();
    const nm = new THREE.Matrix3();
    const wanted = (camera: THREE.Camera): number[] => {
      const out: number[] = [];
      for (const part of held) {
        // WebGLRenderer.renderObject, word for word
        mv.multiplyMatrices(camera.matrixWorldInverse, part.matrixWorld);
        nm.getNormalMatrix(mv);
        out.push(...mv.elements);
        for (let c = 0; c < 3; c++) out.push(nm.elements[c * 3], nm.elements[c * 3 + 1], nm.elements[c * 3 + 2], 0);
        out.push(...part.matrixWorld.elements);
      }
      return Array.from(new Float32Array(out));
    };
    const left = aCamera([0.068, 1.2, 1.4]);
    const right = aCamera([0.132, 1.2, 1.4]);
    const versionWas = table.version;
    const atLeft = Array.from(tableAtDraw(shape, stage.scene, left));
    expect(atLeft).toEqual(wanted(left));
    expect(table.version).toBe(versionWas + 1);
    const atRight = Array.from(tableAtDraw(shape, stage.scene, right));
    expect(atRight).toEqual(wanted(right));
    expect(table.version).toBe(versionWas + 2);
    expect(atRight).not.toEqual(atLeft);
    // no row is empty and every corner drawn from its own numbers stands where its kept corner stands
    expect(atLeft.length).toBe(held.length * STILL_MATRIX_TEXELS * 4);
    expect(ownAgainstStood(shape, stage.scene, left)).toBeLessThan(1e-5);
    drawer.dispose();
    // put away with the drawer: the table is disposed with the shape
    expect(shape.parent).toBeNull();
  });

  it("the shape's material moves a corner by the table's matrices and by no matrix of the one shape: the vertex shader as it is compiled, read", () => {
    const table = makeRoughTable();
    const own = makeStillShape(table, false);
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    const material = own.mesh.material as THREE.MeshStandardMaterial;
    (material.onBeforeCompile as unknown as (s: typeof shader, r: unknown) => void)(shader, null);
    const v = shader.vertexShader;
    // every step of the standard vertex shader that used a matrix of the shape now uses the thing's
    expect(v).toContain("mvPosition = stillModelView * mvPosition;");
    expect(v).toContain("transformedNormal = stillNormalMatrix * transformedNormal;");
    expect(v).toContain("worldPosition = stillModel * worldPosition;");
    expect(v).toContain("vec3 transformed = vec3( ownPosition );");
    expect(v).toContain("vec3 objectNormal = vec3( ownNormal );");
    expect(v).toContain("gl_Position = projectionMatrix * mvPosition;");
    for (const chunk of ["beginnormal_vertex", "defaultnormal_vertex", "begin_vertex", "project_vertex", "worldpos_vertex"]) expect(v, chunk).not.toContain(`#include <${chunk}>`);
    // and none is left: the shape's own three matrices and its kept corners are not read by this shader
    const body = v.slice(v.indexOf("void main()"));
    expect(body).not.toMatch(/\bmodelViewMatrix\b/);
    expect(body).not.toMatch(/\bnormalMatrix\b/);
    expect(body).not.toMatch(/\bmodelMatrix\b/);
    expect(body).not.toMatch(/vec3\( position \)|vec3\( normal \)/);
    // nothing else of the standard shader is changed: put the five steps back and it is the standard one
    expect(shader.fragmentShader).toBe(THREE.ShaderLib.standard.fragmentShader);
    expect(shader.uniforms.stillMatrices).toBeDefined();
    // the table the shader reads is the one the shape writes
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(9).fill(1), 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(6), 2));
    g.setAttribute("uv1", new THREE.BufferAttribute(new Float32Array(6), 2));
    const part = new THREE.Mesh(g, new THREE.MeshStandardMaterial());
    own.set([{ part, matrix: new THREE.Matrix4() }]);
    expect(shader.uniforms.stillMatrices.value).toBe(own.mesh.userData.matrices);
    const first = own.mesh.userData.matrices as THREE.DataTexture;
    // made anew with two things: a new table of two rows, the uniform follows it
    own.set([{ part, matrix: new THREE.Matrix4() }, { part, matrix: new THREE.Matrix4().makeTranslation(1, 0, 0) }]);
    const second = own.mesh.userData.matrices as THREE.DataTexture;
    expect(second).not.toBe(first);
    expect(second.image.height).toBe(2);
    expect(shader.uniforms.stillMatrices.value).toBe(second);
    // a program of its own, so the standard material's program is never taken for it
    expect(material.customProgramCacheKey()).toBe("shop.things.still.own");
    expect(new THREE.MeshStandardMaterial().customProgramCacheKey()).not.toBe(material.customProgramCacheKey());
    own.dispose();
    g.dispose();
    (part.material as THREE.Material).dispose();
    table.dispose();
  });

  it('the page\'s words are "off" and "own"; any other word, "on" among them, is the setting as it stands', () => {
    expect(ROUGH_THINGS_ONE_STILL_SHAPE).toBe("own");
    const before = Object.getOwnPropertyDescriptor(globalThis, "window");
    const ask = (search: string): OneStillShape => {
      Object.defineProperty(globalThis, "window", { configurable: true, writable: true, value: { location: { search } } });
      try {
        return oneStillShapeAsked();
      } finally {
        if (before) Object.defineProperty(globalThis, "window", before);
        else Reflect.deleteProperty(globalThis, "window");
      }
    };
    expect(ask("?shopOneStill=own")).toBe("own");
    expect(ask("?shopOneStill=off")).toBe("off");
    expect(ask("?shopOneStill=on")).toBe(ROUGH_THINGS_ONE_STILL_SHAPE);
    expect(ask("?shopOneStill=yes")).toBe(ROUGH_THINGS_ONE_STILL_SHAPE);
    expect(ask("")).toBe(ROUGH_THINGS_ONE_STILL_SHAPE);
  });

  it('THE LIMIT of "own": the table of matrices is written for the ONE camera three.js hands a draw, so each eye must be a draw of its own. three.js can draw both eyes in one draw (the renderer\'s multiviewStereo); the table would then hold one eye\'s matrices for both and the resting bought things would be drawn in the second eye from the first eye\'s place. While the setting is "own", no file the page is built from asks for it; if you turn it on, set ROUGH_THINGS_ONE_STILL_SHAPE to "off" or make the one shape\'s table hold both eyes first', () => {
    const asks = filesAskingForBothEyesInOneDraw();
    expect(sourceFilesRead).toBeGreaterThan(200);
    if (ROUGH_THINGS_ONE_STILL_SHAPE === "own") expect(asks, "these files name multiview while the shop's one still shape is set to \"own\"").toEqual([]);
    // and the search does find it where it is written: three.js's own renderer has the word
    expect(/multiview/i.test(readFileSync(join(repo, "node_modules/three/src/renderers/WebGLRenderer.js"), "utf8"))).toBe(true);
  });
});
