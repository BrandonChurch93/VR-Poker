// One shape in the frame for the bought things that rest and are plain (the lead's B394, point 4, and B930, point 7;
// src/shop/roughthing.ts). The setting is "own": the joined shape of a resting bought thing with no label is not drawn
// by itself, and one shape with one material holds its corners where the thing stands. A thing that is held or moves
// is drawn by itself; so is the see-through wall of the glass. Where there is a page with canvases the one shape's
// material reads the shop's own copies of the pictures (STILL_SHEET; B930 (7) step B): the four labels, a layer a
// label, and the die's faces; and the things with a label and the dice stand in the one shape too. Asked "off" (here by the
// scene's option, on the page by `?shopOneStill=`), nothing of it is built and every bought thing is drawn by its
// own shapes.
import * as THREE from "three";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { buildShopScene, type ShopSceneDrawer } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { makeRoughTable, makeStillShape, makeStillSheet, oneStillShapeAsked, STILL_NO_PICTURE, ROUGH_THINGS_CAST_SHADOW, ROUGH_THINGS_ONE_STILL_SHAPE, SHADOW_SHAPE_NAME, STILL_MATRIX_TEXELS, STILL_SHAPE_ATTRIBUTES, STILL_SHAPE_NAME, STILL_SHEET, stillPartOf, type OneShadowShape, type OneStillShape, type StillSheet } from "../src/shop/roughthing";
import { buildShopPropMesh, buildShopThingMesh } from "../src/shop/props3d";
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
/**
 * The one shape's corners and triangles with all 21 things in it (the sheet there), AS COUNTED WITH THE BEER SEALED.
 * The beer the house serves is built open now (src/shop/props3d.ts, buildBeer: "The menu pictures a sealed beer. A
 * beer served by the house arrives open"): no disc across its neck and no top to its foil, the same triangles (the
 * foil's are spent on the well). So the one shape has fewer corners than this by what the open beer has fewer than
 * the sealed one, and that is read from the two models themselves in the row (SEALED_OVER_OPEN_CORNERS holds the
 * number so a change to either model is told). MEASURED on bd89d6ab before the row read it: 8,353 against 8,513.
 */
const CORNERS_WITH_SHEET_BEER_SEALED = 8513;
const TRIANGLES_WITH_SHEET = 7254;
const SEALED_OVER_OPEN_CORNERS = 160;
/** The corners and triangles of every shape of a model. */
const modelCount = (g: THREE.Object3D): { corners: number; triangles: number } => {
  const n = { corners: 0, triangles: 0 };
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    n.corners += m.geometry.attributes.position.count;
    n.triangles += trianglesOf(m);
  });
  return n;
};
/**
 * How near its upright axis a model has a corner in its top part (over 78% of its height: above the beer's shoulder),
 * as a share of its greatest radius. A disc across the neck or a foil's top has a corner ON the axis: 0. An open
 * neck has none nearer than its well's wall.
 */
const nearestAxisAtTop = (g: THREE.Object3D): number => {
  g.updateMatrixWorld(true);
  const all: THREE.Vector3[] = [];
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const at = m.geometry.attributes.position;
    for (let i = 0; i < at.count; i++) all.push(new THREE.Vector3().fromBufferAttribute(at, i).applyMatrix4(m.matrixWorld));
  });
  const low = Math.min(...all.map((v) => v.y));
  const high = Math.max(...all.map((v) => v.y));
  const wide = Math.max(...all.map((v) => Math.hypot(v.x, v.z)));
  return Math.min(...all.filter((v) => v.y > low + 0.78 * (high - low)).map((v) => Math.hypot(v.x, v.z))) / wide;
};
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

  it("with the labels' pictures there, as on the page: the four things with a label and the two dice are joined shapes with their pictures, and with the one shape all 21 joined shapes are the one shape, each corner saying which of the shop's pictures its thing reads; 22 shapes to 2, by name", () => {
    withPaintedLabels(() => {
      const off = built("off");
      const on = built("own");
      const shape = shapeOf(on.stage) as THREE.Mesh;
      const pictured = (m: THREE.Mesh): boolean => (m.material as THREE.MeshStandardMaterial).map !== null;
      const joined = (m: THREE.Mesh): boolean => (m.material as THREE.MeshStandardMaterial).name === "shop.thing.rough";
      const nameOf = (m: THREE.Mesh): string => `${m.parent?.name ?? ""}/${m.name}`;
      // without the shape: the four labels and the two dice are joined shapes with their pictures (with none this test would say nothing)
      const picturesOff = drawnIn(off.drawer).filter(pictured);
      expect(picturesOff.every(joined)).toBe(true);
      expect(picturesOff.map(nameOf).sort()).toEqual(
        ["shop.prop.beer/shop.prop.beer.rough", "shop.prop.extinguisher/shop.prop.extinguisher.rough", "shop.prop.tonic/shop.prop.tonic.rough", "shop.prop.whiskey_bottle/shop.prop.whiskey_bottle.rough", "shop.thing.die/shop.thing.die.rough", "shop.thing.die/shop.thing.die.rough"].sort(),
      );
      // with it: no shape with a picture is drawn by itself; the one shape's picture is the shop's copy of the
      // die's faces, and its material reads the labels beside it
      expect(drawnIn(on.drawer).filter(pictured)).toHaveLength(0);
      const sheet = shape.userData.sheet as StillSheet;
      const mat = shape.material as THREE.MeshStandardMaterial;
      expect(mat.map).toBe(sheet.faces);
      expect([sheet.faces.image.width, sheet.faces.image.height]).toEqual([STILL_SHEET.faces.width, STILL_SHEET.faces.height]);
      expect([sheet.labels.image.width, sheet.labels.image.height, sheet.labels.image.depth]).toEqual([STILL_SHEET.labels.width, STILL_SHEET.labels.height, STILL_SHEET.labels.count]);
      // five pictures in: four labels and the die's faces, once for both dice
      expect(sheet.used()).toBe(5);
      const drawsOff = drawnIn(off.drawer).length;
      const drawsOn = drawnIn(on.drawer).length + (shape.visible ? 1 : 0);
      const joinedOff = drawnIn(off.drawer).filter(joined);
      const inIt = on.drawer.activePropsGroup.children.filter((m) => m.userData.inStillShape === true).map((m) => m.name);
      const notIn = on.drawer.activePropsGroup.children.filter((m) => m.userData.inStillShape !== true).map((m) => m.name);
      expect(inIt).toHaveLength(joinedOff.length);
      expect(shape.userData.things).toBe(joinedOff.length);
      expect(drawsOn).toBe(drawsOff - joinedOff.length + 1);
      // 22 shapes of bought things without it, 2 with it: the one shape and the see-through wall of the glass.
      // Before the sheet (B930 (7) step B) the four labelled things and the two dice were drawn by themselves:
      // 22 and 8, 15 things, 6,423 corners and 5,652 triangles in the one shape.
      expect(drawsOff).toBe(22);
      expect(drawsOn).toBe(2);
      expect(notIn).toEqual([]);
      expect(inIt.slice().sort()).toEqual(
        [
          "shop.prop.lighter", "shop.prop.whiskey_bottle", "shop.prop.glass", "shop.prop.beer", "shop.thing.die", "shop.thing.die", "shop.prop.peanuts", "shop.thing.dart", "shop.thing.dart", "shop.thing.dart", "shop.prop.ball",
          "shop.prop.quarters", "shop.prop.camera", "shop.prop.boombox", "shop.prop.hairspray", "shop.prop.flare", "shop.prop.firecrackers", "shop.prop.bottle_rocket", "shop.prop.extinguisher", "shop.prop.clippers", "shop.prop.tonic",
        ].sort(),
      );
      expect(drawnIn(on.drawer).map(nameOf)).toEqual(["shop.prop.glass/"]);
      // corner for corner, in the order the shape holds them: colour and both uv as the thing's own, to the bit;
      // and each corner says which picture its thing reads: a label its layer, a die the faces, the others none
      const at = shape.geometry.attributes;
      let k = 0;
      let triangles = 0;
      let worstOther = 0;
      let cornersWithPicture = 0;
      const said: Record<string, number[]> = {};
      for (const x of joinedOff) {
        triangles += trianglesOf(x);
        const g = x.geometry.attributes;
        // the same picture by what it is made of: the drawer with the shape has its own textures, so ask by this one's
        const own = (x.material as THREE.MeshStandardMaterial).map;
        const place = own ? sheet.placeOf(own) : STILL_NO_PICTURE;
        expect(place, nameOf(x)).not.toBe(null);
        if (own) cornersWithPicture += g.position.count;
        const name = x.parent?.name ?? "";
        const seen = new Set<number>();
        for (let i = 0; i < g.position.count; i++, k++) {
          seen.add(at.pictureAt.getX(k));
          for (const [attribute, size] of [["color", 3], ["uv", 2], ["uv1", 2]] as const) {
            for (let c = 0; c < size; c++) worstOther = Math.max(worstOther, Math.abs(g[attribute].getComponent(i, c) - at[attribute].getComponent(k, c)));
          }
        }
        expect([...seen], name).toEqual([place]);
        said[name] = [...new Set([...(said[name] ?? []), place as number])];
      }
      expect(k).toBe(at.position.count);
      expect(worstOther).toBe(0);
      expect(sheet.used()).toBe(5);
      // the labels' layers in the order the things were bought; both dice the faces; every other thing none
      const withPicture = Object.fromEntries(Object.entries(said).filter(([, v]) => v[0] !== STILL_NO_PICTURE));
      expect(withPicture).toEqual({ "shop.prop.whiskey_bottle": [0], "shop.prop.beer": [1], "shop.thing.die": [4], "shop.prop.extinguisher": [2], "shop.prop.tonic": [3] });
      expect(Object.values(said).every((v) => v.length === 1)).toBe(true);
      expect(shape.userData.triangles).toBe(triangles);
      // THE BEER IN THE SHAPE IS THE OPEN ONE, and the shape's corners are the sealed count less what the open beer
      // has fewer. The cap's state is read from the models: the sealed one (the menu's) has a corner on its axis at
      // its top, the served one has none nearer the axis than its well's wall.
      const sealed = buildShopPropMesh("beer");
      const served = buildShopThingMesh("beer", true);
      const [sealedCount, servedCount] = [modelCount(sealed), modelCount(served)];
      const [sealedTop, servedTop] = [nearestAxisAtTop(sealed), nearestAxisAtTop(served)];
      expect(sealedTop, "the menu's beer is sealed: a corner on its axis at the top").toBeLessThan(0.01);
      expect(servedTop, "the served beer is open: no corner near its axis at the top").toBeGreaterThan(0.25);
      const beerInShape = joinedOff.filter((x) => x.parent?.name === "shop.prop.beer");
      expect(beerInShape, "the beer is one joined shape").toHaveLength(1);
      expect(beerInShape[0]!.geometry.attributes.position.count, "the beer in the shape has the served model's corners").toBe(servedCount.corners);
      expect(trianglesOf(beerInShape[0]!), "and its triangles").toBe(servedCount.triangles);
      expect(servedCount.triangles, "the open beer has the sealed one's triangles").toBe(sealedCount.triangles);
      expect(sealedCount.corners - servedCount.corners, "what the open beer has fewer corners than the sealed one").toBe(SEALED_OVER_OPEN_CORNERS);
      expect(at.position.count).toBe(CORNERS_WITH_SHEET_BEER_SEALED - (sealedCount.corners - servedCount.corners));
      expect(triangles).toBe(TRIANGLES_WITH_SHEET);
      console.log(
        `MEASURED the beer in the one shape: the menu's sealed model ${sealedCount.corners} corners, ${sealedCount.triangles} triangles, nearest corner to its axis at the top ${sealedTop.toFixed(3)} of its radius; ` +
          `the served model ${servedCount.corners} corners, ${servedCount.triangles} triangles, ${servedTop.toFixed(3)}; in the shape ${beerInShape[0]!.geometry.attributes.position.count} corners; ` +
          `the shape ${at.position.count} = ${CORNERS_WITH_SHEET_BEER_SEALED} - ${sealedCount.corners - servedCount.corners}`,
      );
      console.log(
        `MEASURED one still shape, labels' pictures there, 21 resting things: shapes drawn in the frame for the bought things ${drawsOff} without it, ${drawsOn} with it (${joinedOff.length} joined shapes as 1; ${at.position.count} corners, ${triangles} triangles, ` +
          `${cornersWithPicture} corners of 6 things read one of the shop's pictures); still drawn by themselves: ${drawnIn(on.drawer).map(nameOf).join(", ")}; pictures in ${sheet.used()} of ${STILL_SHEET.labels.count + 1}`,
      );
      off.drawer.dispose();
      on.drawer.dispose();
    });
  });

  it("the shop's pictures for the one shape: four layers of 256 x 160 for the labels and one picture of 384 x 256 for the die's faces, each read as a picture alone is; a picture is copied in once, texel for texel, its top row the card's last; the same words share a layer; a fifth label, another size, a see-through texel or another way of reading has no place", () => {
    const { labels: L, faces: F } = STILL_SHEET;
    // no page: none
    expect(makeStillSheet()).toBe(null);
    withPaintedLabels(() => {
      const sheet = makeStillSheet() as StillSheet;
      expect(sheet).not.toBe(null);
      for (const tex of [sheet.labels, sheet.faces]) {
        expect(tex.colorSpace).toBe(THREE.SRGBColorSpace);
        expect(tex.anisotropy).toBe(STILL_SHEET.anisotropy);
        expect([tex.wrapS, tex.wrapT]).toEqual([THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping]);
        expect([tex.magFilter, tex.minFilter, tex.generateMipmaps]).toEqual([THREE.LinearFilter, THREE.LinearMipmapLinearFilter, true]);
        expect([tex.format, tex.type, tex.flipY, tex.premultiplyAlpha]).toEqual([THREE.RGBAFormat, THREE.UnsignedByteType, false, false]);
      }
      expect([sheet.labels.image.width, sheet.labels.image.height, sheet.labels.image.depth]).toEqual([L.width, L.height, L.count]);
      expect([sheet.faces.image.width, sheet.faces.image.height]).toEqual([F.width, F.height]);
      expect((sheet.labels.image.data as Uint8Array).length).toBe(L.width * L.height * 4 * L.count);
      // a picture whose every texel says where it is: red its column, green its row, blue the picture's own number
      const picture = (w: number, h: number, words: string | null, n: number, wide = 1): THREE.DataTexture => {
        const data = new Uint8Array(w * h * 4);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set([x % 256, y % 256, n, 255], (y * w + x) * 4);
        const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
        // as a canvas's picture is read
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.magFilter = THREE.LinearFilter;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.generateMipmaps = true;
        tex.flipY = true;
        if (words !== null) {
          tex.userData.shopLabel = { bg: "#fff", border: "#000", lines: [words] };
          tex.userData.lettersWide = wide;
        }
        return tex;
      };
      const layer = (n: number): Uint8Array => (sheet.labels.image.data as Uint8Array).subarray(n * L.width * L.height * 4, (n + 1) * L.width * L.height * 4);
      /** Texel for texel: row y of the copy is row (h - 1 - y) of a picture read upside down, row y of one read as it lies. */
      const sameTexels = (copy: Uint8Array, tex: THREE.DataTexture): boolean => {
        const { width: w, height: h, data } = tex.image as { width: number; height: number; data: Uint8Array };
        for (let y = 0; y < h; y++) {
          const from = tex.flipY ? h - 1 - y : y;
          for (let i = 0; i < w * 4; i++) if (copy[y * w * 4 + i] !== data[from * w * 4 + i]) return false;
        }
        return true;
      };
      const first = picture(L.width, L.height, "ONE", 1);
      const version = sheet.labels.version;
      expect(sheet.placeOf(first)).toBe(0);
      expect(sheet.labels.version).toBe(version + 1);
      expect(sameTexels(layer(0), first)).toBe(true);
      // its top row (row 0, read upside down) is the copy's last
      expect(Array.from(layer(0).subarray((L.height - 1) * L.width * 4, (L.height - 1) * L.width * 4 + 8))).toEqual([0, 0, 1, 255, 1, 0, 1, 255]);
      expect(layer(1).every((b) => b === 255)).toBe(true);
      // asked again, and another picture of the same words: the same layer, nothing copied
      expect(sheet.placeOf(first)).toBe(0);
      expect(sheet.placeOf(picture(L.width, L.height, "ONE", 9))).toBe(0);
      expect(sheet.labels.version).toBe(version + 1);
      expect(sameTexels(layer(0), first)).toBe(true);
      expect(sheet.used()).toBe(1);
      // the same words drawn wider are another picture; a picture read as it lies is copied as it lies
      const wider = picture(L.width, L.height, "ONE", 2, 1.25);
      wider.flipY = false;
      expect(sheet.placeOf(wider)).toBe(1);
      expect(sameTexels(layer(1), wider)).toBe(true);
      expect(Array.from(layer(1).subarray(0, 8))).toEqual([0, 0, 2, 255, 1, 0, 2, 255]);
      expect(sheet.placeOf(picture(L.width, L.height, "TWO", 3))).toBe(2);
      expect(sheet.placeOf(picture(L.width, L.height, "THREE", 4))).toBe(3);
      expect(sameTexels(layer(0), first)).toBe(true);
      // a fifth label has no place; neither has a picture of another size, nor one with a see-through texel
      const before = sheet.labels.version;
      expect(sheet.placeOf(picture(L.width, L.height, "FOUR", 5))).toBe(null);
      expect(sheet.placeOf(picture(128, 128, "SMALL", 6))).toBe(null);
      expect(sheet.labels.version).toBe(before);
      // the die's faces: the one picture beside the layers, once for every die
      const die = picture(F.width, F.height, null, 7);
      die.userData.shopDie = true;
      const facesVersion = sheet.faces.version;
      expect(sheet.placeOf(die)).toBe(L.count);
      expect(sheet.faces.version).toBe(facesVersion + 1);
      expect(sameTexels(sheet.faces.image.data as Uint8Array, die)).toBe(true);
      const otherDie = picture(F.width, F.height, null, 8);
      otherDie.userData.shopDie = true;
      expect(sheet.placeOf(otherDie)).toBe(L.count);
      expect(sheet.faces.version).toBe(facesVersion + 1);
      expect(sheet.used()).toBe(5);
      // another picture of the faces' size that is not the die's has no place once the faces are in
      expect(sheet.placeOf(picture(F.width, F.height, null, 10))).toBe(null);
      // letting the pictures go lets both go, once each (the labels' layers lie in the shader, where a count of a
      // material's pictures does not see them: tests/shop.things-helper.ts)
      const gone: string[] = [];
      sheet.labels.addEventListener("dispose", () => gone.push(sheet.labels.name));
      sheet.faces.addEventListener("dispose", () => gone.push(sheet.faces.name));
      sheet.dispose();
      expect(gone).toEqual(["shop.things.still.labels", "shop.things.still.faces"]);
      // a picture not read as the shop's copies are read has no place
      const wrong: [string, (t: THREE.DataTexture) => void][] = [
        ["moved", (t) => t.offset.set(0.1, 0)],
        ["repeated", (t) => t.repeat.set(2, 1)],
        ["turned", (t) => { t.rotation = 0.1; }],
        ["no colour space", (t) => { t.colorSpace = THREE.NoColorSpace; }],
        ["anisotropy", (t) => { t.anisotropy = 1; }],
        ["wraps", (t) => { t.wrapS = THREE.RepeatWrapping; }],
        ["second uv", (t) => { t.channel = 1; }],
        ["no smaller copies", (t) => { t.generateMipmaps = false; }],
        ["nearest", (t) => { t.magFilter = THREE.NearestFilter; }],
        ["no blend between copies", (t) => { t.minFilter = THREE.LinearMipmapNearestFilter; }],
        ["alpha times colour", (t) => { t.premultiplyAlpha = true; }],
        ["a see-through texel", (t) => { (t.image.data as Uint8Array)[3] = 254; }],
        ["not read here", (t) => { t.image = { width: L.width, height: L.height } as unknown as typeof t.image; }],
      ];
      for (const [name, change] of wrong) {
        const fresh = makeStillSheet() as StillSheet;
        const tex = picture(L.width, L.height, name, 11);
        change(tex);
        expect(fresh.placeOf(tex), name).toBe(null);
        expect(fresh.used(), name).toBe(0);
        expect((fresh.labels.image.data as Uint8Array).every((b) => b === 255), name).toBe(true);
        fresh.dispose();
      }
    });
  });

  it("a label whose letters still wait for the card's two faces has no place among the shop's pictures, and no copy of it is taken; drawn again, it has one (the lead's B1871, 3)", () => {
    withPaintedLabels(() => {
      const { labels: L } = STILL_SHEET;
      const sheet = makeStillSheet() as StillSheet;
      const tex = new THREE.DataTexture(new Uint8Array(L.width * L.height * 4).fill(7).map((b, i) => (i % 4 === 3 ? 255 : b)), L.width, L.height, THREE.RGBAFormat, THREE.UnsignedByteType);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.magFilter = THREE.LinearFilter;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.generateMipmaps = true;
      tex.flipY = true;
      tex.userData.shopLabel = { bg: "#fff", border: "#000", lines: ["TONIC"] };
      tex.userData.lettersWide = 1;
      // made while the faces are on their way (src/shop/props3d.ts): the device's type is on it
      tex.userData.lettersAwaited = true;
      expect(sheet.placeOf(tex)).toBe(null);
      expect(sheet.placeOf(tex)).toBe(null);
      expect(sheet.used()).toBe(0);
      expect((sheet.labels.image.data as Uint8Array).every((b) => b === 255)).toBe(true);
      // the faces are in and it is drawn again: the answer was not kept against it
      tex.userData.lettersAwaited = false;
      expect(sheet.placeOf(tex)).toBe(0);
      expect(sheet.used()).toBe(1);
      expect((sheet.labels.image.data as Uint8Array)[0]).toBe(7);
      sheet.dispose();
    });
  });

  it("the one shape's material with the shop's pictures, as it is compiled: both pictures read at every pixel with the thing's own uv, and the one the corner names taken; without the pictures nothing of it is in the shader", () => {
    const table = makeRoughTable();
    const compiled = (shape: { mesh: THREE.Mesh }): { vertexShader: string; fragmentShader: string; uniforms: Record<string, { value: unknown }> } => {
      const lib = THREE.ShaderLib.standard;
      const shader = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, uniforms: {} as Record<string, { value: unknown }> };
      const material = shape.mesh.material as THREE.MeshStandardMaterial;
      (material.onBeforeCompile as unknown as (s: typeof shader, r: unknown) => void)(shader, null);
      return shader;
    };
    const plainShape = makeStillShape(table, false);
    const plainShader = compiled(plainShape);
    expect(plainShader.fragmentShader).toBe(THREE.ShaderLib.standard.fragmentShader);
    expect(plainShader.vertexShader).not.toMatch(/pictureAt/);
    expect(plainShader.uniforms.stillLabels).toBeUndefined();
    expect("stillLabels" in plainShape.mesh.material).toBe(false);
    withPaintedLabels(() => {
      const sheet = makeStillSheet() as StillSheet;
      const shape = makeStillShape(table, false, sheet);
      const material = shape.mesh.material as THREE.MeshStandardMaterial;
      expect(material.map).toBe(sheet.faces);
      expect(material.customProgramCacheKey()).not.toBe((plainShape.mesh.material as THREE.MeshStandardMaterial).customProgramCacheKey());
      const shader = compiled(shape);
      expect(shader.uniforms.stillLabels.value).toBe(sheet.labels);
      // The material names the labels too, so a count of the pictures a scene holds finds them (the page's own
      // count reads a material's entries and found only the faces: 0.50 MB of the two pictures' 1.33 MB).
      expect((material as THREE.MeshStandardMaterial & { stillLabels?: unknown }).stillLabels).toBe(sheet.labels);
      expect(Object.values(material).filter((v) => (v as { isTexture?: boolean } | null)?.isTexture === true && (v as THREE.Texture).name.startsWith("shop.things.still.")).map((v) => (v as THREE.Texture).name).sort()).toEqual(["shop.things.still.faces", "shop.things.still.labels"]);
      expect(shader.vertexShader).toMatch(/attribute float pictureAt;\nflat varying float vPictureAt;\nvoid main\(\) \{\n\tvPictureAt = pictureAt;/);
      expect(shader.fragmentShader).toMatch(/uniform highp sampler2DArray stillLabels;\nflat varying float vPictureAt;\nvoid main\(\) \{/);
      expect(shader.fragmentShader).not.toMatch(/#include <map_fragment>/);
      expect(shader.fragmentShader).toContain("vec4 stillFaces = texture2D( map, vMapUv );");
      expect(shader.fragmentShader).toContain("vec4 stillLabel = texture( stillLabels, vec3( vMapUv, max( vPictureAt, 0.0 ) ) );");
      expect(shader.fragmentShader).toContain("diffuseColor *= vPictureAt < -0.5 ? vec4( 1.0 ) : vPictureAt > 3.5 ? stillFaces : stillLabel;");
      // every other line of the fragment shader is three.js's own
      const [head, tail] = THREE.ShaderLib.standard.fragmentShader.split("#include <map_fragment>");
      expect(shader.fragmentShader.endsWith(tail)).toBe(true);
      expect(shader.fragmentShader.startsWith(head.split("void main() {")[0])).toBe(true);
      shape.dispose();
      sheet.dispose();
    });
    plainShape.dispose();
    table.dispose();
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

  it("a shape is held only if it is the joined one, plain or with a picture that has a place among the shop's pictures: a picture without them or with no place, a see-through or two-sided material, another table's pictures, a missing set of corners' numbers or a shape that takes no shadow keeps a thing out", () => {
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
    // with the shop's pictures: a picture that has a place among them is held, one that has none is not, and without them neither is
    withPaintedLabels(() => {
      const sheet = makeStillSheet() as StillSheet;
      const { width: w, height: h } = STILL_SHEET.labels;
      const label = new THREE.DataTexture(new Uint8Array(w * h * 4).fill(255), w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
      label.colorSpace = THREE.SRGBColorSpace;
      label.anisotropy = 4;
      label.magFilter = THREE.LinearFilter;
      label.minFilter = THREE.LinearMipmapLinearFilter;
      label.generateMipmaps = true;
      const mesh = new THREE.Mesh(part.geometry.clone(), (part.material as THREE.MeshStandardMaterial).clone());
      mesh.receiveShadow = true;
      (mesh.material as THREE.MeshStandardMaterial).name = "shop.thing.rough";
      expect(stillPartOf(mesh, ownTable, sheet)).toBe(mesh);
      (mesh.material as THREE.MeshStandardMaterial).map = label;
      expect(stillPartOf(mesh, ownTable)).toBe(null);
      expect(stillPartOf(mesh, ownTable, sheet)).toBe(mesh);
      (mesh.material as THREE.MeshStandardMaterial).map = new THREE.Texture();
      expect(stillPartOf(mesh, ownTable, sheet)).toBe(null);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      sheet.dispose();
    });
    expect(tryWith((m) => { m.transparent = true; })).toBe(null);
    expect(tryWith((m) => { m.opacity = 0.5; })).toBe(null);
    expect(tryWith((m) => { m.side = THREE.DoubleSide; })).toBe(null);
    expect(tryWith((m) => { m.name = "something else"; })).toBe(null);
    expect(tryWith((_, mesh) => { mesh.geometry.deleteAttribute("uv1"); })).toBe(null);
    expect(tryWith((_, mesh) => { mesh.receiveShadow = false; })).toBe(null);
    // and in the room: no see-through part's wall is hidden
    for (const m of drawer.activePropsGroup.children) {
      for (const x of meshesOf(m)) {
        const mat = x.material as THREE.MeshStandardMaterial;
        if (mat.transparent) expect(x.visible, `${m.name} ${x.name}`).toBe(true);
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
