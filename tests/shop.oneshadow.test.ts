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
import { WebGLShadowMap } from "three/src/renderers/webgl/WebGLShadowMap.js";
import { lampPlaces } from "../src/scenes/room/room";
import { neon } from "../src/scenes/room/layout";
import { buildLights } from "../src/world/lights";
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

// ---- The lamp's shadow pass itself, read (the lead's B5940). ----
// three's own WebGLShadowMap walks the scene as it does in a frame: what is seen, on the camera's layer, casting,
// inside the lamp's box, with onBeforeShadow and onAfterShadow called. In place of the renderer stands a recorder:
// each draw the pass asks for is noted as the triangles three would draw (the index or the corners, cut by the
// geometry's draw range and the group, as WebGLRenderer.renderBufferDirect cuts them), where they stand in the room,
// and how many sides of them the pass's depth material draws. No picture is made and no GPU is asked.
interface PassTriangle {
  /** The three corners in the room, nine numbers. */
  at: number[];
  /** 2 when the pass draws both sides, else 1. */
  sides: number;
  from: THREE.Object3D;
}
interface Pass {
  triangles: PassTriangle[];
  draws: number;
  cells: Map<string, PassTriangle[]>;
}
/** The corner-to-corner bound the row above ("the 21 resting things cast by one shape") holds, in metres. */
const SAME_CORNER = 1e-6;
const CELL = 1e-3;
/** The whole number of the cell a place stands in, along one axis. */
const cellAt = (q: number): number => Math.floor(q / CELL);
const cellOf = (x: number, y: number, z: number): string => `${cellAt(x)},${cellAt(y)},${cellAt(z)}`;
const middleOf = (a: number[]): [number, number, number] => [(a[0] + a[3] + a[6]) / 3, (a[1] + a[4] + a[7]) / 3, (a[2] + a[5] + a[8]) / 3];
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
/** The same three corners, in any order (which way a triangle winds is not read). */
const sameTriangle = (a: number[], b: number[]): boolean =>
  ORDERS.some((o) => o.every((j, i) => Math.abs(a[i * 3] - b[j * 3]) < SAME_CORNER && Math.abs(a[i * 3 + 1] - b[j * 3 + 1]) < SAME_CORNER && Math.abs(a[i * 3 + 2] - b[j * 3 + 2]) < SAME_CORNER));
/** How many times a pass draws this triangle: every draw of the same three corners, a two-sided draw counted twice. */
const timesDrawn = (pass: Pass, at: number[]): number => {
  const [x, y, z] = middleOf(at);
  const cx = cellAt(x);
  const cy = cellAt(y);
  const cz = cellAt(z);
  let n = 0;
  // The 27 cells round the middle, each once, by whole numbers. Adding a cell's width to the place before rounding
  // down lands on one cell twice where the middle stands on a cell's edge (y = 1.02 m: cells 1019, 1020, 1020).
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) for (const c of pass.cells.get(`${cx + i},${cy + j},${cz + k}`) ?? []) if (sameTriangle(at, c.at)) n += c.sides;
  return n;
};
/** A pass from its triangles: each laid in the cell its middle stands in. */
const passOf = (triangles: PassTriangle[], draws: number): Pass => {
  const cells = new Map<string, PassTriangle[]>();
  for (const t of triangles) {
    const key = cellOf(...middleOf(t.at));
    const list = cells.get(key);
    if (list) list.push(t);
    else cells.set(key, [t]);
  }
  return { triangles, draws, cells };
};
const readShadowPass = (stage: Stage, lamp: THREE.Light): Pass => {
  const triangles: PassTriangle[] = [];
  let draws = 0;
  const v = new THREE.Vector3();
  const recorder = {
    getRenderTarget: () => null,
    getActiveCubeFace: () => 0,
    getActiveMipmapLevel: () => 0,
    state: { setBlending: () => {}, setScissorTest: () => {}, viewport: () => {}, buffers: { depth: { getReversed: () => false, setTest: () => {} }, color: { setClear: () => {} } } },
    setRenderTarget: () => {},
    clear: () => {},
    localClippingEnabled: false,
    properties: { get: () => ({}) },
    renderBufferDirect: (_camera: THREE.Camera, _scene: null, geometry: THREE.BufferGeometry, material: THREE.Material, object: THREE.Object3D, group: { start: number; count: number } | null): void => {
      const index = geometry.index;
      const position = geometry.attributes.position as THREE.BufferAttribute | undefined;
      let start = geometry.drawRange.start;
      let end = geometry.drawRange.start + geometry.drawRange.count;
      if (group !== null) {
        start = Math.max(start, group.start);
        end = Math.min(end, group.start + group.count);
      }
      if (index !== null) {
        start = Math.max(start, 0);
        end = Math.min(end, index.count);
      } else if (position) {
        start = Math.max(start, 0);
        end = Math.min(end, position.count);
      }
      const count = end - start;
      if (count < 0 || count === Infinity || !position) return;
      draws++;
      const sides = material.side === THREE.DoubleSide ? 2 : 1;
      for (let i = start; i + 2 < end; i += 3) {
        const at: number[] = [];
        for (let c = 0; c < 3; c++) {
          v.fromBufferAttribute(position, index ? index.getX(i + c) : i + c).applyMatrix4(object.matrixWorld);
          at.push(v.x, v.y, v.z);
        }
        triangles.push({ at, sides, from: object });
      }
    },
  };
  stage.scene.updateMatrixWorld(true);
  const pass = new WebGLShadowMap(recorder as unknown as THREE.WebGLRenderer, { update: (o: THREE.Mesh) => o.geometry } as unknown as ConstructorParameters<typeof WebGLShadowMap>[1], { maxTextureSize: 4096 } as unknown as ConstructorParameters<typeof WebGLShadowMap>[2]);
  pass.enabled = true;
  pass.render([lamp], stage.scene as THREE.Scene, new THREE.PerspectiveCamera());
  return passOf(triangles, draws);
};
/** The row's own lamp: over the felt, a little off straight down, its box wide enough for a thing carried 3 m. */
const rowLamp = (): THREE.Light => {
  const lamp = new THREE.DirectionalLight(0xffffff, 1);
  lamp.castShadow = true;
  lamp.position.set(0.4, 12, 0.3);
  lamp.target.position.set(0, 0, 0);
  const box = lamp.shadow.camera;
  box.left = -15;
  box.right = 15;
  box.top = 15;
  box.bottom = -15;
  box.near = 0.1;
  box.far = 40;
  box.updateProjectionMatrix();
  lamp.updateMatrixWorld(true);
  lamp.target.updateMatrixWorld(true);
  return lamp;
};
/**
 * The room's own lamp and its box, as the page sets them (src/scenes/room/shapes.ts): the lights built by
 * `buildLights` with the neon's place, then set with the lamp's and the neon's level at 1 and the bulb and the pivot
 * where `lampPlaces()` has them with the lamp hanging at rest, on the rough tier, at the shutter's first sample. The
 * lights hang in a group of their own, outside the scene under test.
 */
const roomLamp = (): THREE.Light => {
  const parent = new THREE.Group();
  const lights = buildLights(parent, [neon.at[0], neon.at[1], neon.at[2]]);
  const places = lampPlaces();
  lights.set({ lamp: 1, neon: 1, bulb: places.bulb, pivot: places.pivot }, { ...frame(1), tick: 1, shutter: 0, next: null, tier: "rough" } as unknown as FrameInfo);
  parent.updateMatrixWorld(true);
  return lights.lamp;
};
const LAMPS: readonly [string, () => THREE.Light][] = [
  ["", rowLamp],
  ["; under the room's own lamp and its box as the page sets them", roomLamp],
];
/** The same room with the one shadow shape and the one still shape both asked off: every bought thing casts by its own shapes and by nothing else. */
const builtOwnShapes = (): { stage: Stage; drawer: ShopSceneDrawer; world: World } => {
  const stage = makeStage("rough");
  const drawer = buildShopScene(stage, ctx, { oneShadowShape: "off", oneStillShape: "off" });
  const world = worldOf21();
  drawer.draw(world, frame(1), closed, 500);
  return { stage, drawer, world };
};
/**
 * One thing in one pass, in words: of the triangles the pass draws from the thing's own shapes in the room where every
 * thing casts by its own shapes, how many the pass under test draws as often, how many not at all, how many more often,
 * how many less often (but drawn). A thing that throws its shadow, and once, reads "<all> as often, 0 not drawn,
 * 0 more often, 0 less often" with <all> above 0.
 */
const thrownOnce = (under: Pass, own: Pass, ownDrawer: ShopSceneDrawer, t: Thing): { casts: number; reads: string; holds: string; middleX: number } => {
  const holder = model(ownDrawer, t.id);
  const mine = new Set<THREE.Object3D>(holder ? meshesOf(holder) : []);
  let casts = 0;
  let same = 0;
  let none = 0;
  let more = 0;
  let less = 0;
  let x = 0;
  for (const tri of own.triangles) {
    if (!mine.has(tri.from)) continue;
    casts++;
    x += middleOf(tri.at)[0];
    const asked = timesDrawn(own, tri.at);
    const got = timesDrawn(under, tri.at);
    if (got === asked) same++;
    else if (got === 0) none++;
    else if (got > asked) more++;
    else less++;
  }
  const name = `${t.id} (${t.kind})`;
  return {
    casts,
    reads: `${name}: ${casts} triangles cast; ${same} drawn as often, ${none} not drawn, ${more} drawn more often, ${less} drawn less often`,
    holds: `${name}: ${casts} triangles cast; ${casts} drawn as often, 0 not drawn, 0 drawn more often, 0 drawn less often`,
    middleX: casts > 0 ? x / casts : NaN,
  };
};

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

  // The rows below read the lamp's shadow pass itself (the lead's B5940, B5948); the two rows above read each thing's
  // flag. Each is read twice: under the row's own lamp, and under the room's own lamp and its box.
  for (const [under, lampOf] of LAMPS) {
    // Every line of every case is read (expect.soft): a case that fails does not stop the cases after it, and each
    // failure names its case, the thing's id and its kind.
    it(`a thing in a hand, awake, on a path or in the air is drawn by the lamp's shadow pass, every triangle that casts, once; and is not in the at-rest shape${under}`, () => {
      const { stage, drawer, world } = built("shape");
      const own = builtOwnShapes();
      const lamp = lampOf();
      expect(lamp.castShadow).toBe(true);
      expect(shapeOf(own.stage)).toBeUndefined();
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
        const o = own.world.things.list.find((x) => x.id === t.id) as Thing;
        expect(o, what).toBeDefined();
        const m = model(drawer, t.id);
        const ownShapes = meshesOf(m).length;
        set(t);
        set(o);
        drawer.draw(world, frame(n), closed, 500);
        own.drawer.draw(own.world, frame(n++), closed, 500);
        expect.soft(shape.userData.things, what).toBe(20);
        expect.soft(shape.userData.triangles, what).toBeLessThan(all);
        expect.soft(meshesOf(m), what).toHaveLength(ownShapes);
        const moving = thrownOnce(readShadowPass(stage, lamp), readShadowPass(own.stage, lamp), own.drawer, t);
        expect.soft(moving.casts, `${what}: ${t.id} (${t.kind}) casts no triangle by its own shapes`).toBeGreaterThan(0);
        expect.soft(`${what}: ${moving.reads}`).toBe(`${what}: ${moving.holds}`);
        back(t);
        back(o);
        drawer.draw(world, frame(n), closed, 500);
        own.drawer.draw(own.world, frame(n++), closed, 500);
        expect.soft(shape.userData.things, what).toBe(21);
        expect.soft(shape.userData.triangles, what).toBe(all);
        const rests = thrownOnce(readShadowPass(stage, lamp), readShadowPass(own.stage, lamp), own.drawer, t);
        expect.soft(rests.casts, `${what}, put back: ${t.id} (${t.kind}) casts no triangle by its own shapes`).toBeGreaterThan(0);
        expect.soft(`${what}, put back: ${rests.reads}`).toBe(`${what}, put back: ${rests.holds}`);
        console.log(`shadow pass${under}, ${what}: ${moving.reads}; put back: ${rests.reads}`);
      });
      (lamp as THREE.DirectionalLight | THREE.SpotLight).shadow.dispose();
      drawer.dispose();
      own.drawer.dispose();
    });

    // The lead's B5962 (2): under the room's own lamp this row's carry of 3 m was wrong in its distance (a lamp owes
    // no shadow where it gives no light), and the row is written anew below, "under the room's own lamp, a thing
    // carried along +x from 0 to 3 m ..."; its line of 3 m stays there as a line of the unlit carries. Under the
    // row's own lamp the row stands as it was.
    if (lampOf === rowLamp) it(`a thing that is somewhere else than at the last draw is drawn by the lamp's shadow pass once on that draw, at its new place, and once on the next, when it is in the shape again${under}`, () => {
      const { stage, drawer, world } = built("shape");
      const own = builtOwnShapes();
      const lamp = lampOf();
      expect(lamp.castShadow).toBe(true);
      const shape = shapeOf(stage) as THREE.Mesh;
      const t = world.things.list.find((x) => x.data.bought) as Thing;
      const o = own.world.things.list.find((x) => x.id === t.id) as Thing;
      expect(o).toBeDefined();
      const box = (): THREE.Box3 => new THREE.Box3().setFromBufferAttribute(shape.geometry.attributes.position as THREE.BufferAttribute);
      const before = box();
      const stood = thrownOnce(readShadowPass(stage, lamp), readShadowPass(own.stage, lamp), own.drawer, t);
      expect(`before: ${stood.reads}`).toBe(`before: ${stood.holds}`);
      t.p = [t.p[0] + 3, t.p[1], t.p[2]];
      o.p = [o.p[0] + 3, o.p[1], o.p[2]];
      drawer.draw(world, frame(2), closed, 500);
      own.drawer.draw(own.world, frame(2), closed, 500);
      expect(shape.userData.things).toBe(20);
      const moved = thrownOnce(readShadowPass(stage, lamp), readShadowPass(own.stage, lamp), own.drawer, t);
      console.log(`shadow pass${under}, moved 3 m: before: ${stood.reads}; that draw: ${moved.reads}`);
      expect(moved.casts, `that draw: ${t.id} (${t.kind}) casts no triangle by its own shapes`).toBeGreaterThan(0);
      expect(`that draw: ${moved.reads}`).toBe(`that draw: ${moved.holds}`);
      // at its new place: the triangles the pass was matched against stand more than 2 m on from where they stood
      expect(moved.middleX).toBeGreaterThan(stood.middleX + 2);
      drawer.draw(world, frame(3), closed, 500);
      own.drawer.draw(own.world, frame(3), closed, 500);
      expect(shape.userData.things).toBe(21);
      const stays = thrownOnce(readShadowPass(stage, lamp), readShadowPass(own.stage, lamp), own.drawer, t);
      console.log(`shadow pass${under}, moved 3 m: the next draw: ${stays.reads}`);
      expect(stays.casts, `the next draw: ${t.id} (${t.kind}) casts no triangle by its own shapes`).toBeGreaterThan(0);
      expect(`the next draw: ${stays.reads}`).toBe(`the next draw: ${stays.holds}`);
      expect(stays.middleX).toBeGreaterThan(stood.middleX + 2);
      expect(box().max.x).toBeGreaterThan(before.max.x + 2);
      expect(shape.userData.made).toBe(3);
      (lamp as THREE.DirectionalLight | THREE.SpotLight).shadow.dispose();
      drawer.dispose();
      own.drawer.dispose();
    });

    // Every one of the 21 things is read (expect.soft) and each failure names the thing's id and its kind. A thing
    // the lamp's box leaves out casts no triangle by its own shapes and the row can tell nothing of it: it fails the
    // row by name, with how far its place stands from the lamp's line, in m, under either lamp (the lead's B5956
    // (6)). The whole pass is read as well, under either lamp: it draws as many triangles, a two-sided one counted
    // twice, as the pass of the room where every thing casts by its own shapes, so nothing is drawn beside the
    // things' triangles.
    it(`every bought thing at rest is drawn by the lamp's shadow pass, every triangle that casts, once${under}`, () => {
      const { stage, drawer, world } = built("shape");
      const own = builtOwnShapes();
      const lamp = lampOf();
      expect(lamp.castShadow).toBe(true);
      expect(shapeOf(own.stage)).toBeUndefined();
      const shape = shapeOf(stage) as THREE.Mesh;
      expect(shape.userData.things).toBe(21);
      const resting = world.things.list.filter((t) => model(drawer, t.id) !== undefined);
      expect(resting).toHaveLength(21);
      const pass = readShadowPass(stage, lamp);
      const ownPass = readShadowPass(own.stage, lamp);
      const line = new THREE.Vector3().setFromMatrixPosition(lamp.matrixWorld);
      const leftOut: string[] = [];
      let read = 0;
      for (const t of resting) {
        const r = thrownOnce(pass, ownPass, own.drawer, t);
        const away = `${t.id} (${t.kind}) ${Math.hypot(t.p[0] - line.x, t.p[2] - line.z).toFixed(3)} m from the lamp's line`;
        if (r.casts > 0) read++;
        else leftOut.push(away);
        expect.soft(r.casts, `left out of the lamp's box, no triangle cast by its own shapes: ${away}`).toBeGreaterThan(0);
        expect.soft(`at rest: ${r.reads}`).toBe(`at rest: ${r.holds}`);
      }
      const sidesOf = (p: Pass): number => p.triangles.reduce((n, x) => n + x.sides, 0);
      console.log(`shadow pass${under}, at rest: ${read} things read of 21; the pass ${pass.draws} draws, ${sidesOf(pass)} triangles by sides; by their own shapes ${ownPass.draws} draws, ${sidesOf(ownPass)} triangles by sides; left out of the lamp's box: ${leftOut.join("; ") || "none"}`);
      expect.soft(leftOut, "things the lamp's box leaves out").toHaveLength(0);
      expect.soft(read, "things the lamp's box holds").toBe(21);
      expect.soft(sidesOf(pass), "the whole pass, triangles by sides").toBe(sidesOf(ownPass));
      (lamp as THREE.DirectionalLight | THREE.SpotLight).shadow.dispose();
      drawer.dispose();
      own.drawer.dispose();
    });
  }

  // The lead's B5956 (4): a row of its own beside the 3 m row under the room's own lamp; it replaces nothing. The
  // room's own lamp's box, as the page sets it, draws the lighter carried up to 0.484 m along x and not from
  // 0.485 m: carried 3 m the lighter is out of the box and the row above can tell nothing under that lamp. Here the
  // thing is carried 0.25 m and stays in the box on every draw the row reads. Its two checks beside the reads:
  // (1) the triangles the pass was matched against stand more than two thirds of the carry on from where they
  //     stood (the 3 m row asks 2 m of its 3 m; this is the same share of 0.25 m): the shadow is at the new place;
  // (2) the 3 m row's check that the joined shape's own box grows by more than 2 m is not made: a carry of 0.25 m
  //     does not take the lighter past every other thing, so the box of all 21 does not grow by it.
  it("a thing carried 0.25 m, so that it stays in the room's own lamp's box, is drawn by that lamp's shadow pass once on that draw, at its new place, and once on the next, when it is in the shape again; under the room's own lamp and its box as the page sets them", () => {
    const carry = 0.25;
    const { stage, drawer, world } = built("shape");
    const own = builtOwnShapes();
    const lamp = roomLamp();
    expect(lamp.castShadow).toBe(true);
    const shape = shapeOf(stage) as THREE.Mesh;
    const t = world.things.list.find((x) => x.data.bought) as Thing;
    const o = own.world.things.list.find((x) => x.id === t.id) as Thing;
    expect(o).toBeDefined();
    const stood = thrownOnce(readShadowPass(stage, lamp), readShadowPass(own.stage, lamp), own.drawer, t);
    expect(`before: ${stood.reads}`).toBe(`before: ${stood.holds}`);
    t.p = [t.p[0] + carry, t.p[1], t.p[2]];
    o.p = [o.p[0] + carry, o.p[1], o.p[2]];
    drawer.draw(world, frame(2), closed, 500);
    own.drawer.draw(own.world, frame(2), closed, 500);
    expect(shape.userData.things).toBe(20);
    const moved = thrownOnce(readShadowPass(stage, lamp), readShadowPass(own.stage, lamp), own.drawer, t);
    console.log(`shadow pass; under the room's own lamp, moved ${carry} m: before: ${stood.reads}; that draw: ${moved.reads}`);
    expect(moved.casts, `that draw: ${t.id} (${t.kind}) casts no triangle by its own shapes`).toBeGreaterThan(0);
    expect(`that draw: ${moved.reads}`).toBe(`that draw: ${moved.holds}`);
    expect(moved.middleX).toBeGreaterThan(stood.middleX + (carry * 2) / 3);
    drawer.draw(world, frame(3), closed, 500);
    own.drawer.draw(own.world, frame(3), closed, 500);
    expect(shape.userData.things).toBe(21);
    const stays = thrownOnce(readShadowPass(stage, lamp), readShadowPass(own.stage, lamp), own.drawer, t);
    console.log(`shadow pass; under the room's own lamp, moved ${carry} m: the next draw: ${stays.reads}`);
    expect(stays.casts, `the next draw: ${t.id} (${t.kind}) casts no triangle by its own shapes`).toBeGreaterThan(0);
    expect(`the next draw: ${stays.reads}`).toBe(`the next draw: ${stays.holds}`);
    expect(stays.middleX).toBeGreaterThan(stood.middleX + (carry * 2) / 3);
    expect(shape.userData.made).toBe(3);
    (lamp as THREE.DirectionalLight | THREE.SpotLight).shadow.dispose();
    drawer.dispose();
    own.drawer.dispose();
  });

  // The lead's B5962 (2), the row B under the room's own lamp written anew. The lighter is carried along +x from 0 to
  // 3 m in steps of 0.01 m. At each carry two draws are read through the room's own lamp's shadow pass: that draw,
  // when the thing is somewhere else than at the last draw, and the next, when it stays. The lighter's triangles are
  // those its own shapes cast under the row's own lamp at rest (a lamp whose box holds the whole carry), stood at each
  // carry where its own shape stands in the room of own shapes. How often the pass draws each is set against how
  // often the pass draws it at rest.
  // (a) lit carries: the middle of the lighter's triangles stands inside the lamp's cone (the lamp's own place, its
  //     target, its angle and its distance, read from the lamp). The pass draws every triangle as often as at rest,
  //     on both draws. Bar: 0 such carries with a triangle drawn fewer or more times.
  // (b) unlit carries: the middle stands outside the cone, and the lamp owes no shadow there. One bar alone: no
  //     triangle is drawn more often than at rest. The counts are printed. The old row's line of 3 m is one of them,
  //     by name.
  // (c) printed in mm: the last carry at which the middle stands inside the lamp's box, and the last inside its cone.
  it("under the room's own lamp, a thing carried along +x from 0 to 3 m by 0.01 m: at each carry where its middle stands inside the lamp's cone the lamp's shadow pass draws its triangles as often as at rest, on that draw and on the next; at each carry outside the cone, where the lamp owes no shadow, not more often than at rest", () => {
    const { stage, drawer, world } = built("shape");
    const own = builtOwnShapes();
    const lamp = roomLamp() as THREE.SpotLight;
    expect(lamp.isSpotLight).toBe(true);
    expect(lamp.castShadow).toBe(true);
    const t = world.things.list.find((x) => x.data.bought) as Thing;
    const o = own.world.things.list.find((x) => x.id === t.id) as Thing;
    expect(o).toBeDefined();
    const name = `${t.id} (${t.kind})`;
    const p0 = [t.p[0], t.p[1], t.p[2]];
    // the lighter's triangles at rest, each kept in its own shape's space
    const mine = new Set<THREE.Object3D>(meshesOf(model(own.drawer, t.id)));
    const cast = readShadowPass(own.stage, rowLamp()).triangles.filter((x) => mine.has(x.from));
    expect(cast.length, `${name} casts no triangle by its own shapes under the row's own lamp`).toBeGreaterThan(0);
    const v = new THREE.Vector3();
    const kept = cast.map((x) => {
      const back = new THREE.Matrix4().copy(x.from.matrixWorld).invert();
      const at: number[] = [];
      for (let c = 0; c < 3; c++) {
        v.set(x.at[c * 3], x.at[c * 3 + 1], x.at[c * 3 + 2]).applyMatrix4(back);
        at.push(v.x, v.y, v.z);
      }
      return { from: x.from, at };
    });
    /** The lighter's triangles where its own shape stands now, in the room of own shapes. */
    const standing = (): number[][] => {
      own.stage.scene.updateMatrixWorld(true);
      return kept.map((x) => {
        const at: number[] = [];
        for (let c = 0; c < 3; c++) {
          v.set(x.at[c * 3], x.at[c * 3 + 1], x.at[c * 3 + 2]).applyMatrix4(x.from.matrixWorld);
          at.push(v.x, v.y, v.z);
        }
        return at;
      });
    };
    const middle = (tris: number[][]): THREE.Vector3 => {
      const box = new THREE.Box3();
      for (const at of tris) for (let c = 0; c < 3; c++) box.expandByPoint(v.set(at[c * 3], at[c * 3 + 1], at[c * 3 + 2]));
      return box.getCenter(new THREE.Vector3());
    };
    const times = (pass: Pass, tris: number[][]): number[] => tris.map((at) => timesDrawn(pass, at));
    // at rest
    const restTris = standing();
    const m0 = middle(restTris);
    const rest = times(readShadowPass(stage, lamp), restTris);
    const restSum = rest.reduce((n, x) => n + x, 0);
    expect(restSum, `at rest: ${name}, the pass draws none of its ${rest.length} triangles`).toBeGreaterThan(0);
    // the lamp's cone and box, read from the lamp as the pass has just set it
    const apex = new THREE.Vector3().setFromMatrixPosition(lamp.matrixWorld);
    const axis = new THREE.Vector3().setFromMatrixPosition(lamp.target.matrixWorld).sub(apex).normalize();
    const inCone = (p: THREE.Vector3): boolean => {
      const to = p.clone().sub(apex);
      const far = to.length();
      return far > 0 && to.angleTo(axis) <= lamp.angle && (lamp.distance === 0 || far <= lamp.distance);
    };
    const cam = lamp.shadow.camera;
    const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const inBox = (p: THREE.Vector3): boolean => frustum.containsPoint(p);
    expect(inCone(m0), `at rest the middle of ${name} stands outside the lamp's cone`).toBe(true);
    expect(inBox(m0), `at rest the middle of ${name} stands outside the lamp's box`).toBe(true);
    // one read of one draw, against the count at rest
    const read = (pass: Pass, tris: number[][]): { sum: number; fewer: number; more: number; none: number; says: string } => {
      const got = times(pass, tris);
      let sum = 0;
      let fewer = 0;
      let more = 0;
      let none = 0;
      got.forEach((n, i) => {
        sum += n;
        if (n < rest[i]) fewer++;
        if (n > rest[i]) more++;
        if (n === 0) none++;
      });
      return { sum, fewer, more, none, says: `${got.length} triangles drawn ${sum} times in all against ${restSum} at rest; ${got.length - fewer - more} as often, ${fewer} fewer times (${none} not at all), ${more} more times` };
    };
    const STEPS = 300;
    const litWrong: string[] = [];
    const unlitMore: string[] = [];
    const unlitRuns: { from: number; to: number; says: string }[] = [];
    let lit = 0;
    let unlit = 0;
    let lastLit = -1;
    let worstOff = 0;
    let line3 = "";
    let more3 = -1;
    let n = 1;
    for (let k = 0; k <= STEPS; k++) {
      const carry = k / 100;
      t.p = [p0[0] + carry, p0[1], p0[2]];
      o.p = [p0[0] + carry, p0[1], p0[2]];
      n++;
      drawer.draw(world, frame(n), closed, 500);
      own.drawer.draw(own.world, frame(n), closed, 500);
      const tris = standing();
      const m = middle(tris);
      worstOff = Math.max(worstOff, Math.hypot(m.x - (m0.x + carry), m.y - m0.y, m.z - m0.z));
      const that = read(readShadowPass(stage, lamp), tris);
      n++;
      drawer.draw(world, frame(n), closed, 500);
      own.drawer.draw(own.world, frame(n), closed, 500);
      const next = read(readShadowPass(stage, lamp), tris);
      const at = `carried ${carry.toFixed(2)} m`;
      if (inCone(m)) {
        lit++;
        lastLit = k;
        if (that.fewer + that.more > 0) litWrong.push(`${at}, lit, that draw: ${that.says}`);
        if (next.fewer + next.more > 0) litWrong.push(`${at}, lit, the next draw: ${next.says}`);
      } else {
        unlit++;
        if (that.more > 0) unlitMore.push(`${at}, the lamp owes no shadow there, that draw: ${that.says}`);
        if (next.more > 0) unlitMore.push(`${at}, the lamp owes no shadow there, the next draw: ${next.says}`);
        const says = `that draw ${that.sum} times, the next draw ${next.sum} times, against ${restSum} at rest`;
        const run = unlitRuns[unlitRuns.length - 1];
        if (run && run.says === says && run.to === k - 1) run.to = k;
        else unlitRuns.push({ from: k, to: k, says });
        if (k === STEPS) {
          more3 = that.more + next.more;
          line3 = `${at} (the old row's line), outside the lamp's cone, the lamp owes no shadow there: that draw ${that.says}; the next draw ${next.says}`;
        }
      }
    }
    // (c) by the mm, the middle carried along +x from where it stands at rest
    const lastInside = (inside: (p: THREE.Vector3) => boolean): number => {
      let mm = 0;
      while (mm < 3000 && inside(new THREE.Vector3(m0.x + (mm + 1) / 1000, m0.y, m0.z))) mm++;
      return mm;
    };
    const lastBox = lastInside(inBox);
    const lastCone = lastInside(inCone);
    console.log(`lit carries, ${name}: the middle at rest (${m0.x.toFixed(4)}, ${m0.y.toFixed(4)}, ${m0.z.toFixed(4)}); the lamp at (${apex.x.toFixed(4)}, ${apex.y.toFixed(4)}, ${apex.z.toFixed(4)}), its angle ${((lamp.angle * 180) / Math.PI).toFixed(3)} deg, its distance ${lamp.distance}; ${lit} carries lit (0.00 to ${(lastLit / 100).toFixed(2)} m), ${unlit} unlit; lit carries with a triangle drawn fewer or more times: ${litWrong.length === 0 ? "none" : litWrong.length}`);
    console.log(`unlit carries, ${name}, the lamp owes no shadow there, its ${rest.length} triangles drawn: ${unlitRuns.map((r) => `${(r.from / 100).toFixed(2)} to ${(r.to / 100).toFixed(2)} m: ${r.says}`).join("; ")}`);
    console.log(`unlit, ${line3}`);
    console.log(`the last carry at which the middle of ${name} stands inside the lamp's box: ${lastBox} mm; inside the lamp's cone: ${lastCone} mm`);
    // the triangles stand the carry on from where they stood, at every carry
    expect.soft(worstOff, "the middle of the thing's triangles against its middle at rest and the carry, the worst of all carries, in m").toBeLessThan(SAME_CORNER);
    expect.soft(lit + unlit, "carries read").toBe(STEPS + 1);
    expect.soft(lit, "lit carries").toBeGreaterThan(0);
    // (a)
    expect.soft(litWrong, "lit carries with a triangle drawn fewer or more times than at rest").toEqual([]);
    // (b)
    expect.soft(unlitMore, "unlit carries with a triangle drawn more often than at rest").toEqual([]);
    expect.soft(more3, `${line3}: triangles drawn more often than at rest`).toBe(0);
    (lamp as THREE.DirectionalLight | THREE.SpotLight).shadow.dispose();
    drawer.dispose();
    own.drawer.dispose();
  });

  // The reader's own row. Seen on the base: the disc on top of the whiskey bottle stands at y = 1.02 m, on the edge
  // of one of the reader's cells, and the reader counted each of its 16 triangles twice in one pass and once in the
  // other. A pass of one triangle draws that triangle once, wherever its middle stands.
  it("the reader of the shadow pass counts one triangle once, its middle on the edge of a cell or not (x, y and z from -2 m to 2 m by the mm, and y = 1.02 m by name)", () => {
    const count = (axis: number, q: number): number => {
      const at = [0.0104, 0.0104, 0.0104, 0.0137, 0.0111, 0.0137, 0.0111, 0.0137, 0.0111];
      for (let c = 0; c < 3; c++) at[c * 3 + axis] = q;
      return timesDrawn(passOf([{ at, sides: 1, from: new THREE.Object3D() }], 1), at);
    };
    expect(count(1, 1.02), "y = 1.02 m").toBe(1);
    const miscounted: string[] = [];
    for (let k = -2000; k <= 2000; k++) for (let axis = 0; axis < 3; axis++) if (count(axis, k / 1000) !== 1) miscounted.push(`${"xyz"[axis]} = ${k / 1000} m: ${count(axis, k / 1000)}`);
    expect(miscounted.slice(0, 6), `${miscounted.length} of 12003 triangles are not counted once`).toEqual([]);
  });

  // The reader's second row, the other side (the lead's B5956 (2)): a triangle the pass under test draws twice where
  // the room of own shapes draws it once reads "own 1, pass 2", which the rows word as "drawn more often". With a
  // reader that counts an edge's cell twice the own room's one triangle at y = 1.02 m reads 2 and the pass's two
  // read 2: a shadow thrown twice would read as thrown once, a false green. The pass's two triangles stand where the
  // own room's does, or where a 32-bit shape holds those corners (Math.fround), as the joined shape holds them.
  it("the reader of the shadow pass reads a triangle the pass draws twice, where the room of own shapes draws it once, as drawn twice against once, its middle on the edge of a cell or not (x, y and z from -2 m to 2 m by the mm, and y = 1.02 m by name)", () => {
    const from = new THREE.Object3D();
    const read = (axis: number, q: number, drawnAt: number): string => {
      const at = [0.0104, 0.0104, 0.0104, 0.0137, 0.0111, 0.0137, 0.0111, 0.0137, 0.0111];
      const twice = at.slice();
      for (let c = 0; c < 3; c++) {
        at[c * 3 + axis] = q;
        twice[c * 3 + axis] = drawnAt;
      }
      const own = passOf([{ at, sides: 1, from }], 1);
      const pass = passOf([{ at: twice, sides: 1, from }, { at: twice.slice(), sides: 1, from }], 2);
      return `own ${timesDrawn(own, at)}, pass ${timesDrawn(pass, at)}`;
    };
    expect(read(1, 1.02, Math.fround(1.02)), "y = 1.02 m, the pass's corners as a 32-bit shape holds them").toBe("own 1, pass 2");
    expect(read(1, 1.02, 1.02), "y = 1.02 m, the pass's corners where the own room's are").toBe("own 1, pass 2");
    const wrong: string[] = [];
    for (let k = -2000; k <= 2000; k++) {
      for (let axis = 0; axis < 3; axis++) {
        for (const drawnAt of [k / 1000, Math.fround(k / 1000)]) {
          const r = read(axis, k / 1000, drawnAt);
          if (r !== "own 1, pass 2") wrong.push(`${"xyz"[axis]} = ${k / 1000} m, drawn at ${drawnAt}: ${r}`);
        }
      }
    }
    expect(wrong.slice(0, 6), `${wrong.length} of 24006 reads are not "own 1, pass 2"`).toEqual([]);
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
