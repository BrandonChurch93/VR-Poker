// A bought thing on the rough tier is one shape with one material (the lead's B605 and B656, Dec 5, 2026); on the
// film tier it stays as it is made, a shape for each material. What is held here:
//   - on the rough tier each of the 21 things of the eighteen buys is ONE shape, the glass alone two (its
//     see-through wall stays a shape of its own, the same material it has on the film tier);
//   - nothing of the look's numbers is lost by it: triangle for triangle, the one shape carries the colour, the
//     roughness and the metalness that the film tier's shape of that part carries, and its box is the film's box;
//   - whether a bought thing is drawn in the lamp's shadow pass on the rough tier is ROUGH_THINGS_CAST_SHADOW, read
//     in one place, for every shape of every bought thing; on the film tier every shape casts, whatever it says;
//   - a label's picture stays the one material's picture, and the parts without a picture read one flat texel of it
//     and carry their colour divided by that texel's.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { BOUGHT } from "../src/scenes/table/kinds";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { ROUGH_TABLE_WIDTH, ROUGH_THINGS_CAST_SHADOW, ROUGH_THINGS_ONE_SHADOW_SHAPE, SHADOW_SHAPE_NAME, flatTexelOf, makeRoughTable, mergeThingForRough, stillPartOf } from "../src/shop/roughthing";
import { tableStandIn } from "./shop.things-helper";

const makeStage = (tier: "rough" | "film"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier, standIn: () => {} } as unknown as Stage;
};
const ctx = { config } as unknown as Ctx;
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const ITEMS = Object.keys(BOUGHT);

const worldWithAll = (): World => {
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.shop.bought = ITEMS.map((item, i) => ({ uid: `bought.${i + 1}`, item, tick: i }));
  world.shop.gone = [];
  tableStandIn(world);
  return world;
};

const meshesOf = (o: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  o.traverse((x) => {
    if ((x as THREE.Mesh).isMesh) out.push(x as THREE.Mesh);
  });
  return out;
};
const trianglesOf = (g: THREE.BufferGeometry): number => (g.index ? g.index.count : g.attributes.position.count) / 3;
const cornerOf = (g: THREE.BufferGeometry, triangle: number): number => (g.index ? g.index.getX(triangle * 3) : triangle * 3);
const f = (n: number): number => Math.fround(n);
const see = (m: THREE.Mesh): boolean => (m.material as THREE.Material).transparent;

/**
 * What a thing's shapes say of its look, triangle by triangle: the colour (as the light sums use it), the
 * roughness and the metalness of each triangle's first corner, counted. Read from a film shape's own material, and
 * from a rough shape's corners and its small picture.
 */
const lookOf = (model: THREE.Object3D): Map<string, number> => {
  const out = new Map<string, number>();
  const add = (key: string): void => void out.set(key, (out.get(key) ?? 0) + 1);
  for (const mesh of meshesOf(model)) {
    const m = mesh.material as THREE.MeshStandardMaterial;
    const g = mesh.geometry;
    const colour = m.vertexColors ? (g.attributes.color as THREE.BufferAttribute) : null;
    const uv1 = m.roughnessMap ? (g.attributes.uv1 as THREE.BufferAttribute) : null;
    const data = m.roughnessMap ? ((m.roughnessMap.image as { data: Float32Array }).data as Float32Array) : null;
    for (let t = 0; t < trianglesOf(g); t++) {
      const i = cornerOf(g, t);
      const c = [f(m.color.r) * (colour ? colour.getX(i) : 1), f(m.color.g) * (colour ? colour.getY(i) : 1), f(m.color.b) * (colour ? colour.getZ(i) : 1)];
      let rough = f(m.roughness);
      let metal = f(m.metalness);
      if (uv1 && data) {
        const slot = Math.floor(uv1.getX(i) * ROUGH_TABLE_WIDTH);
        rough = f(rough * data[slot * 4 + 1]);
        metal = f(metal * data[slot * 4 + 2]);
      }
      add(`${see(mesh) ? "see-through" : "solid"} colour ${c.map((v) => f(v).toFixed(7)).join(",")} roughness ${rough.toFixed(7)} metalness ${metal.toFixed(7)}`);
    }
  }
  return out;
};

const boxOf = (model: THREE.Object3D): THREE.Box3 => {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  for (const mesh of meshesOf(model)) {
    const at = mesh.geometry.attributes.position;
    for (let i = 0; i < at.count; i++) box.expandByPoint(v.fromBufferAttribute(at as THREE.BufferAttribute, i).applyMatrix4(mesh.matrixWorld));
  }
  return box;
};

const drawn = (tier: "rough" | "film", oneShadowShape?: "off") => {
  const stage = makeStage(tier);
  const shop = buildShopScene(stage, ctx, oneShadowShape ? { createCanvas: () => null, oneShadowShape } : { createCanvas: () => null });
  const world = worldWithAll();
  shop.draw(world, frame(1), closed, 500);
  const byThing = new Map<string, THREE.Object3D>();
  for (const model of shop.activePropsGroup.children) byThing.set(model.userData.thing as string, model);
  return { shop, world, byThing, stage };
};

describe("a bought thing on the rough tier: one shape, one material, the film tier's numbers", () => {
  it("each of the 21 things of the eighteen buys is one shape on the rough tier (the glass two), and as many shapes as it has materials on the film tier", () => {
    const rough = drawn("rough");
    const film = drawn("film");
    expect(ITEMS).toHaveLength(18);
    expect(rough.byThing.size).toBe(21);
    expect([...rough.byThing.keys()]).toEqual([...film.byThing.keys()]);
    const shapes = { rough: 0, film: 0 };
    const perItem: Record<string, { rough: number; film: number }> = {};
    for (const [thing, model] of rough.byThing) {
      const item = model.userData.item as string;
      const r = meshesOf(model);
      const fm = meshesOf(film.byThing.get(thing)!);
      const solid = r.filter((m) => !see(m));
      const through = r.filter((m) => see(m));
      expect(solid, `${thing} (${item}): solid shapes on the rough tier`).toHaveLength(1);
      expect(through.length, `${thing} (${item}): see-through shapes on the rough tier`).toBe(item === "glass" ? 1 : 0);
      expect(through.length, `${thing} (${item}): see-through shapes are the film tier's`).toBe(fm.filter((m) => see(m)).length);
      for (const m of r) expect(Array.isArray(m.material), `${thing}: one material a shape`).toBe(false);
      // the film tier: a shape for each material, as the model is made
      expect(new Set(fm.map((m) => m.material)).size, `${thing} (${item}): film shapes and materials`).toBe(fm.length);
      shapes.rough += r.length;
      shapes.film += fm.length;
      perItem[item] = { rough: (perItem[item]?.rough ?? 0) + r.length, film: (perItem[item]?.film ?? 0) + fm.length };
    }
    // The count by name, so that a count that moves is seen to move: 66 shapes on the film tier (67 until the
    // camera's paper left the room's model, Dec 9, 2026), 22 on the rough.
    expect(perItem).toEqual({
      lighter: { rough: 1, film: 5 },
      whiskey_bottle: { rough: 1, film: 4 },
      glass: { rough: 2, film: 4 },
      beer: { rough: 1, film: 3 },
      dice: { rough: 2, film: 2 },
      peanuts: { rough: 1, film: 4 },
      darts: { rough: 3, film: 6 },
      ball: { rough: 1, film: 1 },
      quarters: { rough: 1, film: 2 },
      // 7 until the camera in the room lost its paper's two shapes and gained the slot's mouth (B5491 (3), B5515).
      camera: { rough: 1, film: 6 },
      boombox: { rough: 1, film: 5 },
      hairspray: { rough: 1, film: 4 },
      flare: { rough: 1, film: 3 },
      firecrackers: { rough: 1, film: 3 },
      bottle_rocket: { rough: 1, film: 3 },
      extinguisher: { rough: 1, film: 4 },
      clippers: { rough: 1, film: 3 },
      tonic: { rough: 1, film: 4 },
    });
    expect(shapes).toEqual({ rough: 22, film: 66 });
    console.log(`MEASURED shapes of the eighteen buys (21 things): film ${shapes.film}, rough ${shapes.rough}`);
    rough.shop.dispose();
    film.shop.dispose();
  });

  // The three kinds cut on the rough tier only (the lead's B851, 2): triangles by name, rough and film.
  const ROUGH_CUT: Record<string, { rough: number; film: number }> = {
    firecrackers: { rough: 704, film: 992 },
    boombox: { rough: 716, film: 960 },
    ball: { rough: 720, film: 816 },
  };
  it("triangle for triangle the rough shape carries the film shapes' colour, roughness and metalness, and its box is the film's box", () => {
    const rough = drawn("rough");
    const film = drawn("film");
    let triangles = 0;
    let filmTriangles = 0;
    const cutSeen: string[] = [];
    let worst = 0;
    for (const [thing, model] of rough.byThing) {
      const other = film.byThing.get(thing)!;
      const r = lookOf(model);
      const fl = lookOf(other);
      const cut = ROUGH_CUT[model.userData.item as string];
      if (cut) {
        // Cut on the rough tier only (the lead's B851, 2): the same looks as the film shapes', each on no more
        // triangles than the film's, and the two counts by name.
        expect([...r.keys()].sort(), `${thing} (${model.userData.item}): the looks, rough against film`).toEqual([...fl.keys()].sort());
        for (const [look, n] of r) expect(n, `${thing} (${model.userData.item}): triangles of ${look}, rough against film`).toBeLessThanOrEqual(fl.get(look)!);
        expect([...r.values()].reduce((a, n) => a + n, 0), `${thing} (${model.userData.item}): rough triangles`).toBe(cut.rough);
        expect([...fl.values()].reduce((a, n) => a + n, 0), `${thing} (${model.userData.item}): film triangles`).toBe(cut.film);
        expect(cut.rough, `${thing} (${model.userData.item}): 720 or under on the rough tier`).toBeLessThanOrEqual(720);
        cutSeen.push(model.userData.item as string);
      } else {
        expect([...r.entries()].sort(), `${thing} (${model.userData.item}): the look's numbers, by triangle`).toEqual([...fl.entries()].sort());
      }
      for (const n of r.values()) triangles += n;
      for (const n of fl.values()) filmTriangles += n;
      const a = boxOf(model);
      const b = boxOf(other);
      const off = Math.max(a.min.distanceTo(b.min), a.max.distanceTo(b.max));
      worst = Math.max(worst, off);
      expect(off, `${thing}: the box against the film tier's, m`).toBeLessThan(1e-6);
      // placed alike: the model's own place, turn and scale are the film model's
      expect(model.position.distanceTo(other.position), `${thing}: place`).toBeLessThan(1e-9);
      expect(model.quaternion.angleTo(other.quaternion), `${thing}: turn`).toBeLessThan(1e-9);
      expect(model.scale.distanceTo(other.scale), `${thing}: scale`).toBeLessThan(1e-12);
      expect(model.userData.middle, `${thing}: middle`).toEqual(other.userData.middle);
    }
    // 7,922 triangles for the eighteen buys on the film tier. It was 9,402, as counted on the join's rough frame
    // (shop_pass41), until the bowl of peanuts was cut from 2,284 to 804 (the lead's B813). On the rough tier 7,294:
    // the firecrackers 992 to 704, the boombox 960 to 716, the ball 816 to 720 (the lead's B851, 2), 628 fewer.
    expect(cutSeen.sort()).toEqual(Object.keys(ROUGH_CUT).sort());
    // 12 fewer on each tier since Dec 9, 2026 (7,922 and 7,294 before): the camera in the room has no paper in its
    // slot (two boxes, 24 triangles) and has the slot's mouth (one box, 12): the lead's B5491 (3), B5515.
    expect(filmTriangles).toBe(7910);
    expect(triangles).toBe(7282);
    console.log(`MEASURED the eighteen buys, rough against film: ${triangles} triangles on the rough tier, ${filmTriangles} on the film tier; every kind but ${cutSeen.join(", ")} carries the same colour, roughness and metalness triangle for triangle; the boxes differ by ${(worst * 1000).toExponential(2)} mm at most`);
    rough.shop.dispose();
    film.shop.dispose();
  });

  it("the one material: white, the colour in the corners, roughness and metalness 1 times the shop's one small picture, read by the second uv, nearest texel, numbers not colours", () => {
    const rough = drawn("rough");
    const pictures = new Set<THREE.Texture>();
    let joined = 0;
    const ofOne: string[] = [];
    for (const [thing, model] of rough.byThing) {
      for (const mesh of meshesOf(model)) {
        const m = mesh.material as THREE.MeshStandardMaterial;
        expect(m.isMeshStandardMaterial, thing).toBe(true);
        expect(m.emissive.getHex(), `${thing}: no glow`).toBe(0);
        if (!m.roughnessMap) continue; // a shape left as it was made: one solid part, or see-through
        joined += 1;
        expect(m.color.getHex(), thing).toBe(0xffffff);
        expect(m.vertexColors, thing).toBe(true);
        expect(m.roughness, thing).toBe(1);
        expect(m.metalness, thing).toBe(1);
        expect(m.metalnessMap, thing).toBe(m.roughnessMap);
        expect(m.transparent, thing).toBe(false);
        expect(m.side, thing).toBe(THREE.FrontSide);
        pictures.add(m.roughnessMap);
        const g = mesh.geometry;
        for (const name of ["position", "normal", "color", "uv1"]) expect(g.attributes[name], `${thing}: ${name}`).toBeDefined();
        expect(g.attributes.color.count).toBe(g.attributes.position.count);
        expect(g.attributes.uv1.count).toBe(g.attributes.position.count);
        expect(g.groups, `${thing}: one draw, no groups`).toHaveLength(0);
        // One solid shape without a picture is a join of one (the lead's B1262, 2): the ball, and here the two
        // dice as well, because no picture can be painted in this test (no canvas). On the page a die has its
        // faces' picture and is a join of one all the same, with it (tests/shop.onestill.test.ts, with the pictures there).
        const oneShape = model.name === "shop.prop.ball" || model.name === "shop.thing.die";
        if (oneShape) {
          expect(model.userData.roughJoined, thing).toBe(1);
          ofOne.push(model.name);
        } else expect(model.userData.roughJoined, thing).toBeGreaterThanOrEqual(2);
      }
    }
    // 21 things, 21 joined: 18 of two parts or more, and the ball and the two dice of one. It was 18 until a
    // thing of one solid shape without a picture took the one material too (B1262, 2).
    expect(joined).toBe(21);
    expect(ofOne.sort()).toEqual(["shop.prop.ball", "shop.thing.die", "shop.thing.die"]);
    expect(pictures.size).toBe(1);
    const picture = [...pictures][0] as THREE.DataTexture;
    expect(picture.type).toBe(THREE.FloatType);
    expect(picture.format).toBe(THREE.RGBAFormat);
    expect(picture.colorSpace).toBe(THREE.NoColorSpace);
    expect(picture.magFilter).toBe(THREE.NearestFilter);
    expect(picture.minFilter).toBe(THREE.NearestFilter);
    expect(picture.generateMipmaps).toBe(false);
    expect(picture.channel).toBe(1);
    expect((picture.image as { width: number }).width).toBe(ROUGH_TABLE_WIDTH);
    expect((picture.image as { height: number }).height).toBe(1);
    // every pair a corner reads is a roughness in [0.04, 1] and a metalness in [0, 1]
    const data = (picture.image as { data: Float32Array }).data;
    const read = new Set<number>();
    for (const model of rough.byThing.values())
      for (const mesh of meshesOf(model)) {
        const uv1 = mesh.geometry.attributes.uv1 as THREE.BufferAttribute | undefined;
        if (!uv1 || !(mesh.material as THREE.MeshStandardMaterial).roughnessMap) continue;
        for (let i = 0; i < uv1.count; i++) {
          const u = uv1.getX(i) * ROUGH_TABLE_WIDTH;
          expect(Math.abs(u - Math.floor(u) - 0.5), "a corner reads a texel's middle").toBeLessThan(1e-4);
          expect(uv1.getY(i)).toBe(0.5);
          read.add(Math.floor(u));
        }
      }
    expect(read.size).toBeGreaterThanOrEqual(20);
    for (const slot of read) {
      expect(data[slot * 4 + 1], `texel ${slot}: roughness`).toBeGreaterThanOrEqual(0.04);
      expect(data[slot * 4 + 1], `texel ${slot}: roughness`).toBeLessThanOrEqual(1);
      expect(data[slot * 4 + 2], `texel ${slot}: metalness`).toBeGreaterThanOrEqual(0);
      expect(data[slot * 4 + 2], `texel ${slot}: metalness`).toBeLessThanOrEqual(1);
    }
    console.log(`MEASURED the shop's small picture: ${read.size} pairs of roughness and metalness read by the corners of ${joined} joined shapes`);
    rough.shop.dispose();
  });

  it("the lamp's shadow pass on the rough tier is read from the one flag, for every shape of every bought thing (by the one shape for the things at rest, by its own shapes with the one shape off); on the film tier every shape casts", () => {
    const rough = drawn("rough", "off");
    const film = drawn("film");
    expect(typeof ROUGH_THINGS_CAST_SHADOW).toBe("boolean");
    let n = 0;
    for (const [thing, model] of rough.byThing)
      for (const mesh of meshesOf(model)) {
        expect(mesh.castShadow, `${thing}: rough`).toBe(ROUGH_THINGS_CAST_SHADOW);
        expect(mesh.receiveShadow, `${thing}: rough, takes shadow`).toBe(true);
        n += 1;
      }
    expect(n).toBe(22);
    expect(rough.stage.scene.getObjectByName(SHADOW_SHAPE_NAME), "asked off: no one shape").toBeUndefined();
    // As the game is set (the lead's B803): the 21 at rest cast by the shop's one shape, none by its own shapes, and
    // each still takes shadow.
    const set = drawn("rough");
    const oneShape = set.stage.scene.getObjectByName(SHADOW_SHAPE_NAME) as THREE.Mesh | undefined;
    const byOneShape = ROUGH_THINGS_CAST_SHADOW && ROUGH_THINGS_ONE_SHADOW_SHAPE !== "off";
    let m = 0;
    for (const [thing, model] of set.byThing)
      for (const mesh of meshesOf(model)) {
        expect(mesh.castShadow, `${thing}: rough, as set`).toBe(ROUGH_THINGS_CAST_SHADOW && !byOneShape);
        expect(mesh.receiveShadow, `${thing}: rough, as set, takes shadow`).toBe(true);
        m += 1;
      }
    expect(m).toBe(22);
    if (byOneShape) {
      expect(oneShape?.castShadow).toBe(true);
      expect(oneShape?.visible).toBe(true);
      expect(oneShape?.userData.things).toBe(set.byThing.size);
      expect(set.byThing.size).toBe(21);
    } else expect(oneShape).toBeUndefined();
    set.shop.dispose();
    for (const [thing, model] of film.byThing)
      for (const mesh of meshesOf(model)) {
        expect(mesh.castShadow, `${thing}: film`).toBe(true);
        expect(mesh.receiveShadow, `${thing}: film`).toBe(true);
      }
    // the flag's other value, on the same code: every shape follows it
    for (const cast of [true, false]) {
      const g = new THREE.Group();
      for (const x of [0, 1, 2]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), new THREE.MeshStandardMaterial({ color: 0x804020 + x, roughness: 0.5, metalness: 0.1, transparent: x === 2, opacity: x === 2 ? 0.5 : 1 }));
        m.position.x = x * 0.02;
        m.castShadow = true;
        m.receiveShadow = true;
        g.add(m);
      }
      const done = mergeThingForRough(g, makeRoughTable(), cast);
      expect(done.joined).toBe(2);
      expect(done.kept).toBe(1);
      const all = meshesOf(g);
      expect(all).toHaveLength(2);
      for (const m of all) expect(m.castShadow, `cast ${cast}`).toBe(cast);
    }
    rough.shop.dispose();
    film.shop.dispose();
  });

  it("a thing put away leaves the shop's small picture; the shop's scene taken down disposes of it", () => {
    const { shop, world, byThing } = drawn("rough");
    const camera = [...byThing.values()].find((m) => m.userData.item === "camera")!;
    const mesh = meshesOf(camera)[0];
    const picture = (mesh.material as THREE.MeshStandardMaterial).roughnessMap!;
    let pictureGone = 0;
    let geometryGone = 0;
    let materialGone = 0;
    picture.addEventListener("dispose", () => void pictureGone++);
    mesh.geometry.addEventListener("dispose", () => void geometryGone++);
    (mesh.material as THREE.Material).addEventListener("dispose", () => void materialGone++);
    world.shop.gone = [camera.userData.boughtUid as string];
    tableStandIn(world);
    shop.draw(world, frame(2), closed, 500);
    expect(shop.activePropsGroup.children).toHaveLength(20);
    expect([geometryGone, materialGone, pictureGone]).toEqual([1, 1, 0]);
    shop.dispose();
    expect(pictureGone).toBe(1);
  });
});

describe("a label's picture on the one material", () => {
  // An 8 x 4 picture: a dark frame, a cream field (the flat texels), one red texel of print.
  const CREAM = [230, 213, 178, 255];
  const picture = (): THREE.DataTexture => {
    const data = new Uint8Array(8 * 4 * 4);
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 8; x++) {
        const edge = x === 0 || y === 0;
        const print = x === 6 && y === 2;
        data.set(edge ? [20, 20, 20, 255] : print ? [142, 27, 24, 255] : CREAM, (y * 8 + x) * 4);
      }
    const tex = new THREE.DataTexture(data, 8, 4, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };
  const lin = (c: number): number => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const thing = (tex: THREE.Texture | null) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.03), new THREE.MeshStandardMaterial({ color: 0x1f7a3e, roughness: 0.34, metalness: 0.04 }));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.013, 12), new THREE.MeshStandardMaterial({ color: 0xc89a38, roughness: 0.36, metalness: 0.55 }));
    cap.position.y = 0.05;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.048), new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.82, metalness: 0 }));
    label.position.z = 0.0151;
    for (const m of [body, cap, label]) {
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    }
    return { g, body, cap, label, labelUv: Array.from((label.geometry.attributes.uv as THREE.BufferAttribute).array) };
  };

  it("finds a flat texel: opaque, its eight neighbours the same colour, the brightest by its darkest channel", () => {
    const flat = flatTexelOf(picture())!;
    expect(flat).not.toBeNull();
    // (2,2) is the first texel whose neighbours are all cream: column 1 and row 1 touch the frame
    expect(flat.texel).toEqual([2, 2]);
    expect(flat.uv[0]).toBeCloseTo(2.5 / 8, 12);
    expect(flat.uv[1]).toBeCloseTo(2.5 / 4, 12);
    expect(flat.linear.map((v) => +v.toFixed(9))).toEqual(CREAM.slice(0, 3).map((c) => +lin(c).toFixed(9)));
    // a canvas is read through its own getImageData and is upside down on the shape (flipY)
    const tex = picture();
    const asCanvas = new THREE.Texture({ width: 8, height: 4, getContext: () => ({ getImageData: () => ({ data: (tex.image as { data: Uint8Array }).data }) }) } as unknown as HTMLCanvasElement);
    asCanvas.colorSpace = THREE.SRGBColorSpace;
    expect(asCanvas.flipY).toBe(true);
    const flipped = flatTexelOf(asCanvas)!;
    expect(flipped.texel).toEqual([2, 2]);
    expect(flipped.uv[1]).toBeCloseTo(1 - 2.5 / 4, 12);
    // not found: no picture to read, a picture moved on its shape, a picture with no flat texel
    expect(flatTexelOf(new THREE.Texture())).toBeNull();
    const moved = picture();
    moved.repeat.set(2, 1);
    expect(flatTexelOf(moved)).toBeNull();
    const noisy = new Uint8Array(4 * 4 * 4).map((_, i) => (i % 4 === 3 ? 255 : (i * 37) % 251));
    expect(flatTexelOf(new THREE.DataTexture(noisy, 4, 4, THREE.RGBAFormat, THREE.UnsignedByteType))).toBeNull();
  });

  it("the label's part keeps its picture and its uv; the other parts read the flat texel and carry their colour divided by it", () => {
    const tex = picture();
    const { g, labelUv } = thing(tex);
    const table = makeRoughTable();
    const done = mergeThingForRough(g, table, true);
    expect(done.joined).toBe(3);
    expect(done.kept).toBe(0);
    const all = meshesOf(g);
    expect(all).toHaveLength(1);
    const mesh = all[0];
    const m = mesh.material as THREE.MeshStandardMaterial;
    expect(m.map).toBe(tex);
    expect(mesh.castShadow).toBe(true);
    const geo = mesh.geometry;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const colour = geo.attributes.color as THREE.BufferAttribute;
    const uv1 = geo.attributes.uv1 as THREE.BufferAttribute;
    const flat = flatTexelOf(tex)!;
    const want: Record<string, THREE.Color> = { body: new THREE.Color(0x1f7a3e), cap: new THREE.Color(0xc89a38) };
    const seen = { body: 0, cap: 0, label: 0 };
    const labelCorners: number[] = [];
    for (let i = 0; i < uv.count; i++) {
      const pair = table.pairAt(uv1.getX(i))!;
      const part = pair.roughness === f(0.34) ? "body" : pair.roughness === f(0.36) ? "cap" : "label";
      seen[part] += 1;
      if (part === "label") {
        expect(pair).toEqual({ roughness: f(0.82), metalness: 0 });
        expect([colour.getX(i), colour.getY(i), colour.getZ(i)]).toEqual([1, 1, 1]);
        labelCorners.push(uv.getX(i), uv.getY(i));
        continue;
      }
      expect(pair.metalness).toBe(f(part === "body" ? 0.04 : 0.55));
      expect(uv.getX(i)).toBe(f(flat.uv[0]));
      expect(uv.getY(i)).toBe(f(flat.uv[1]));
      // colour in the corner times the texel's colour is the part's colour
      const c = want[part];
      expect(colour.getX(i) * flat.linear[0]).toBeCloseTo(c.r, 6);
      expect(colour.getY(i) * flat.linear[1]).toBeCloseTo(c.g, 6);
      expect(colour.getZ(i) * flat.linear[2]).toBeCloseTo(c.b, 6);
    }
    expect(seen).toEqual({ body: 24, cap: uv.count - 24 - 4, label: 4 });
    expect(labelCorners).toEqual(labelUv);
  });

  it("a picture that cannot be read here: the label stays a shape of its own with its own material, the other parts are joined", () => {
    const tex = new THREE.Texture();
    const { g, label } = thing(tex);
    const own = label.material;
    const done = mergeThingForRough(g, makeRoughTable(), true);
    expect(done.joined).toBe(2);
    expect(done.kept).toBe(1);
    const all = meshesOf(g);
    expect(all).toHaveLength(2);
    expect(all).toContain(label);
    expect(label.material).toBe(own);
    const merged = all.find((m) => m !== label)!;
    expect((merged.material as THREE.MeshStandardMaterial).map).toBeNull();
    // The joined shape reads no picture through its first uv, and still has them, a pair for each corner, as
    // every shape of the film tier has (tests/shop.props3d.audit.test.ts holds every shape to that).
    expect(merged.geometry.attributes.uv.count).toBe(merged.geometry.attributes.position.count);
  });

  it("one solid part without a picture is a join of one: the one material, its colour in its corners, its roughness in the table, fit for the one still shape; a see-through part is never joined (B1262, 2)", () => {
    const g = new THREE.Group();
    const solid = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshStandardMaterial({ color: 0xb04020, roughness: 0.78, metalness: 0 }));
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xd6cab6, roughness: 0.24, metalness: 0.06, transparent: true, opacity: 0.42, side: THREE.DoubleSide }));
    for (const m of [solid, wall]) {
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    }
    solid.position.set(0, 0.02, 0);
    const corners = solid.geometry.attributes.position.count;
    const triangles = (solid.geometry.index as THREE.BufferAttribute).count / 3;
    const colour = (solid.material as THREE.MeshStandardMaterial).color.clone();
    const wallMaterial = wall.material;
    const table = makeRoughTable();
    const done = mergeThingForRough(g, table, false);
    expect(done.joined).toBe(1);
    expect(done.kept).toBe(1);
    const merged = done.merged!;
    expect(meshesOf(g).sort((a, b) => a.id - b.id)).toEqual([wall, merged].sort((a, b) => a.id - b.id));
    // the shape: the same corners and triangles, where the part stood in the thing
    expect(merged.geometry.attributes.position.count).toBe(corners);
    expect((merged.geometry.index as THREE.BufferAttribute).count / 3).toBe(triangles);
    merged.geometry.computeBoundingBox();
    expect(merged.geometry.boundingBox!.min.y).toBeCloseTo(0, 6);
    expect(merged.geometry.boundingBox!.max.y).toBeCloseTo(0.04, 6);
    // the material: the one plain material, the part's colour in every corner, its roughness and metalness in the table
    const m = merged.material as THREE.MeshStandardMaterial;
    expect(m.name).toBe("shop.thing.rough");
    expect(m.map).toBeNull();
    expect(m.color.getHex()).toBe(0xffffff);
    expect(m.vertexColors).toBe(true);
    expect([m.roughness, m.metalness]).toEqual([1, 1]);
    expect(m.roughnessMap).toBe(table.texture);
    expect(m.metalnessMap).toBe(table.texture);
    const c = merged.geometry.attributes.color as THREE.BufferAttribute;
    const uv1 = merged.geometry.attributes.uv1 as THREE.BufferAttribute;
    for (let i = 0; i < corners; i++) {
      expect([c.getX(i), c.getY(i), c.getZ(i)]).toEqual([f(colour.r), f(colour.g), f(colour.b)]);
      expect(table.pairAt(uv1.getX(i))).toEqual({ roughness: f(0.78), metalness: 0 });
    }
    // it can stand in the one still shape; it casts no shadow here because the flag given is off
    expect(stillPartOf(merged, table)).toBe(merged);
    expect(merged.receiveShadow).toBe(true);
    expect(merged.castShadow).toBe(false);
    // the see-through part: the same shape, the same material, never joined
    expect(wall.material).toBe(wallMaterial);
    expect(wall.castShadow).toBe(false);
    expect(stillPartOf(wall, table)).toBeNull();
  });

  it("one solid part with a picture of its own that can be read (a die) is a join of one with its picture: the one material, its own uv, its colour in its corners, its roughness in the table (B930 (7) step B); with a picture that cannot be read here it is left as it is made; so is a thing with no solid part", () => {
    const tex = picture();
    const g = new THREE.Group();
    const die = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.016), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, map: tex }));
    die.castShadow = true;
    die.receiveShadow = true;
    g.add(die);
    const made = new THREE.BoxGeometry(0.016, 0.016, 0.016);
    const table = makeRoughTable();
    const done = mergeThingForRough(g, table, false);
    expect({ joined: done.joined, kept: done.kept }).toEqual({ joined: 1, kept: 0 });
    const one = done.merged as THREE.Mesh;
    expect(meshesOf(g)).toEqual([one]);
    const mat = one.material as THREE.MeshStandardMaterial;
    expect(mat.name).toBe("shop.thing.rough");
    expect(mat.map).toBe(tex);
    expect(mat.roughnessMap).toBe(table.texture);
    expect(mat.metalnessMap).toBe(table.texture);
    expect([mat.roughness, mat.metalness, mat.color.getHex(), mat.vertexColors]).toEqual([1, 1, 0xffffff, true]);
    expect(one.castShadow).toBe(false);
    expect(one.receiveShadow).toBe(true);
    // corner for corner: where it was made, its own uv, white in every corner, one texel of the table for all
    const at = one.geometry.attributes;
    expect(at.position.count).toBe(made.attributes.position.count);
    expect(Array.from(at.position.array)).toEqual(Array.from(made.attributes.position.array));
    expect(Array.from(at.uv.array)).toEqual(Array.from(made.attributes.uv.array));
    expect(Array.from(at.color.array).every((c) => c === 1)).toBe(true);
    const [u1, v1] = table.uvOf(table.slotOf(0.5, 0));
    for (let i = 0; i < at.uv1.count; i++) expect([at.uv1.getX(i), at.uv1.getY(i)]).toEqual([Math.fround(u1), Math.fround(v1)]);
    expect(Array.from((one.geometry.index as THREE.BufferAttribute).array)).toEqual(Array.from((made.index as THREE.BufferAttribute).array));
    // the same with a picture that cannot be read here
    const g2 = new THREE.Group();
    const die2 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.016), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, map: new THREE.Texture() }));
    g2.add(die2);
    const material2 = die2.material;
    expect(mergeThingForRough(g2, makeRoughTable(), true)).toEqual({ merged: null, joined: 0, kept: 1 });
    expect(die2.material).toBe(material2);
    // and a thing that is a see-through wall alone
    const g3 = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xd6cab6, transparent: true, opacity: 0.42, side: THREE.DoubleSide }));
    g3.add(wall);
    const wallMaterial = wall.material;
    expect(mergeThingForRough(g3, makeRoughTable(), true)).toEqual({ merged: null, joined: 0, kept: 1 });
    expect(wall.material).toBe(wallMaterial);
  });
});
