// B1953 (the lead, Dec 6, 2026): the lifted buy card gives a share of its own picture as light (CARD_OWN_LIGHT in
// src/shop/draw3d.ts), on the material, where this file reads it. The row named below is reworded to what it is
// for: no light of the card's own with the lamp out, and none where the card lies on the felt. It read the letter
// of the material before (emissive colour 0, no emissiveMap). Seen failing first on a tree that gave the light at
// lamp 0 and lying. Row: "audits all 18 mounted props and house card across both rough and film tiers with matching world placement bounds".
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { CARD_PALETTE } from "../src/shop/card";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { buildShopScene as buildShopSceneAlone, renderHouseCardCanvas } from "../src/shop/draw3d";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { drawnCountOf, modelNameOf, SHOP_DRAWN_ITEMS, withTable } from "./shop.things-helper";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself). Of the eighteen
// things on the menu the shop draws a model for each thing of all eighteen (B421, point 3; it was eleven).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));
const DRAWN_ITEMS = SHOP_ITEMS.filter((item) => SHOP_DRAWN_ITEMS.includes(item.id));
import type { HouseCardState } from "../src/shop/menu";
import { buildShopPropMesh, disposeObject3D, SHOWCASE_PROP_IDS } from "../src/shop/props3d";
import { ROUGH_THINGS_CAST_SHADOW, ROUGH_THINGS_ONE_SHADOW_SHAPE, SHADOW_SHAPE_NAME } from "../src/shop/roughthing";

interface RecordedCanvas {
  canvas: HTMLCanvasElement;
  fillStyles: string[];
  strokeStyles: string[];
  texts: string[];
}

const makeMockCanvas = (width: number, height: number): RecordedCanvas => {
  const fillStyles: string[] = [];
  const strokeStyles: string[] = [];
  const texts: string[] = [];
  let currentFill = "";
  let currentStroke = "";

  const ctx2d = {
    get fillStyle() {
      return currentFill;
    },
    set fillStyle(v: string) {
      currentFill = v;
      fillStyles.push(v);
    },
    get strokeStyle() {
      return currentStroke;
    },
    set strokeStyle(v: string) {
      currentStroke = v;
      strokeStyles.push(v);
    },
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "",
    textAlign: "left",
    textBaseline: "middle",
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    fillText: vi.fn((text: string) => {
      texts.push(text);
    }),
    strokeText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 14 })),
  };

  const canvas = {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;

  return { canvas, fillStyles, strokeStyles, texts };
};

const makeStage = (tier: Stage["tier"]): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return {
    scene,
    root,
    tier,
    standIn: vi.fn(),
  } as unknown as Stage;
};

const makeCtx = (): Ctx => ({ config }) as unknown as Ctx;

const makeFrame = (): FrameInfo =>
  ({
    frame: 0,
    dt: 1 / 60,
    t: 0,
    diagnostic: "none",
  }) as unknown as FrameInfo;

const makeWorldWithAll18Bought = (): World => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  w.things.list.push({
    id: "house_card.0",
    kind: "house_card",
    p: [0.055, TABLE.feltY, 0.29],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    heldBy: null,
    where: "table",
    owner: "You",
    data: {},
  });
  SHOP_ITEMS.forEach((item, idx) => {
    w.shop.bought.push({ uid: `bought.${idx + 1}`, item: item.id, tick: 10 + idx });
  });
  return w;
};

interface PropAuditStats {
  readonly id: ShopItemId;
  readonly meshCount: number;
  readonly drawCalls: number;
  readonly triangles: number;
  readonly worldBox: THREE.Box3;
  /** The box of the corners themselves (`precise`), for the comparison across the tiers. */
  readonly trueBox: THREE.Box3;
  readonly position: THREE.Vector3;
  readonly rotationY: number;
}

/** B1953: the house card where it lies on the felt gives no light of its own; the light it can give is its own picture's. */
const assertCardGivesNoLight = (mat: THREE.Material, label: string): void => {
  expect(mat, `${label} must be MeshStandardMaterial`).toBeInstanceOf(THREE.MeshStandardMaterial);
  const std = mat as THREE.MeshStandardMaterial;
  expect(std.emissiveIntensity, `${label} gives light of its own where it lies (intensity=${std.emissiveIntensity})`).toBe(0);
  expect(std.emissiveMap, `${label}: the map of its own light must be its own picture`).toBe(std.map);
  expect(Number.isFinite(std.roughness) && std.roughness >= 0 && std.roughness <= 1, `${label} roughness`).toBe(true);
  expect(Number.isFinite(std.metalness) && std.metalness >= 0 && std.metalness <= 1, `${label} metalness`).toBe(true);
  expect(Number.isFinite(std.opacity) && std.opacity > 0 && std.opacity <= 1, `${label} opacity`).toBe(true);
};

const assertZeroEmissive = (mat: THREE.Material, label: string): void => {
  expect(mat, `${label} must be MeshStandardMaterial`).toBeInstanceOf(THREE.MeshStandardMaterial);
  const std = mat as THREE.MeshStandardMaterial;
  const isDarkEmissive = std.emissive.getHex() === 0x000000 || std.emissiveIntensity === 0;
  expect(
    isDarkEmissive,
    `${label} has self-lit emissive (hex=0x${std.emissive.getHexString()}, intensity=${std.emissiveIntensity})`,
  ).toBe(true);
  expect(std.emissiveMap, `${label} must not have an emissiveMap`).toBeNull();
  expect(Number.isFinite(std.roughness) && std.roughness >= 0 && std.roughness <= 1, `${label} roughness`).toBe(true);
  expect(Number.isFinite(std.metalness) && std.metalness >= 0 && std.metalness <= 1, `${label} metalness`).toBe(true);
  expect(Number.isFinite(std.opacity) && std.opacity > 0 && std.opacity <= 1, `${label} opacity`).toBe(true);
};

const assertGeometryIntegrity = (geo: THREE.BufferGeometry, label: string): number => {
  const pos = geo.attributes.position;
  expect(pos, `${label} missing position attribute`).toBeDefined();
  expect(pos.count, `${label} has 0 vertices`).toBeGreaterThan(0);
  expect(pos.itemSize, `${label} position itemSize`).toBe(3);
  for (let i = 0; i < pos.array.length; i++) {
    expect(Number.isFinite(pos.array[i]), `${label} non-finite position at index ${i}`).toBe(true);
  }

  const norm = geo.attributes.normal;
  expect(norm, `${label} missing normal attribute`).toBeDefined();
  expect(norm.count, `${label} normal count mismatch`).toBe(pos.count);
  expect(norm.itemSize, `${label} normal itemSize`).toBe(3);
  for (let i = 0; i < norm.count; i++) {
    const nx = norm.getX(i);
    const ny = norm.getY(i);
    const nz = norm.getZ(i);
    expect(
      Number.isFinite(nx) && Number.isFinite(ny) && Number.isFinite(nz),
      `${label} non-finite normal at vertex ${i}`,
    ).toBe(true);
    const len = Math.hypot(nx, ny, nz);
    expect(Math.abs(len - 1), `${label} non-unit normal length=${len} at vertex ${i}`).toBeLessThan(1e-3);
  }

  const uv = geo.attributes.uv;
  expect(uv, `${label} missing uv attribute`).toBeDefined();
  expect(uv.count, `${label} uv count mismatch`).toBe(pos.count);
  expect(uv.itemSize, `${label} uv itemSize`).toBe(2);
  for (let i = 0; i < uv.array.length; i++) {
    expect(Number.isFinite(uv.array[i]), `${label} non-finite uv at index ${i}`).toBe(true);
  }

  const color = geo.attributes.color;
  if (color) {
    expect(color.count, `${label} color count mismatch`).toBe(pos.count);
    for (let i = 0; i < color.array.length; i++) {
      const v = color.array[i];
      expect(Number.isFinite(v) && v >= 0 && v <= 1, `${label} invalid vertex color ${v} at ${i}`).toBe(true);
    }
  }

  const idx = geo.index;
  if (idx) {
    expect(idx.count, `${label} empty index buffer`).toBeGreaterThan(0);
    expect(idx.count % 3, `${label} index count not multiple of 3`).toBe(0);
    for (let i = 0; i < idx.count; i++) {
      const vi = idx.getX(i);
      expect(Number.isInteger(vi) && vi >= 0 && vi < pos.count, `${label} out-of-range index ${vi}`).toBe(true);
    }
    return idx.count / 3;
  }
  expect(pos.count % 3, `${label} non-indexed vertex count not multiple of 3`).toBe(0);
  return pos.count / 3;
};

const auditPropGroup = (
  prop: THREE.Object3D,
  id: ShopItemId,
  tierLabel: string,
  expectedBaseY: number,
): PropAuditStats => {
  prop.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  let drawCalls = 0;
  let triangles = 0;

  prop.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    meshes.push(mesh);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    drawCalls += Array.isArray(mesh.material)
      ? Math.max(1, mesh.geometry.groups.length || mesh.material.length)
      : 1;
    for (let mi = 0; mi < mats.length; mi++) {
      assertZeroEmissive(mats[mi], `${tierLabel}:${id}:mesh[${meshes.length - 1}]:mat[${mi}]`);
    }
    // On the rough tier whether a bought thing is drawn in the lamp's shadow pass is the shop's one flag (B656,
    // point 3: src/shop/roughthing.ts), and a thing at rest is drawn there by the shop's one shape, not by its own
    // (the lead's B803; the one shape is held where this is called); on the film tier every shape casts, as before.
    expect(mesh.castShadow, `${tierLabel}:${id} castShadow`).toBe(tierLabel === "rough" ? ROUGH_THINGS_CAST_SHADOW && ROUGH_THINGS_ONE_SHADOW_SHAPE === "off" : true);
    expect(mesh.receiveShadow, `${tierLabel}:${id} receiveShadow`).toBe(true);
    triangles += assertGeometryIntegrity(mesh.geometry, `${tierLabel}:${id}:mesh[${meshes.length - 1}]`);
  });

  expect(meshes.length, `${tierLabel}:${id} mesh count`).toBeGreaterThanOrEqual(1);
  expect(meshes.length, `${tierLabel}:${id} mesh count exceeds budget`).toBeLessThanOrEqual(8);
  expect(drawCalls, `${tierLabel}:${id} draw calls exceed budget`).toBeLessThanOrEqual(8);
  expect(triangles, `${tierLabel}:${id} triangles below minimum`).toBeGreaterThanOrEqual(12);
  expect(triangles, `${tierLabel}:${id} triangles exceed budget`).toBeLessThanOrEqual(3500);

  const worldBox = new THREE.Box3().setFromObject(prop);
  expect(worldBox.isEmpty(), `${tierLabel}:${id} empty Box3`).toBe(false);
  const size = new THREE.Vector3();
  worldBox.getSize(size);
  for (const v of [
    worldBox.min.x,
    worldBox.min.y,
    worldBox.min.z,
    worldBox.max.x,
    worldBox.max.y,
    worldBox.max.z,
  ]) {
    expect(Number.isFinite(v), `${tierLabel}:${id} non-finite Box3 bound`).toBe(true);
  }
  expect(size.x, `${tierLabel}:${id} degenerate size.x`).toBeGreaterThan(0.004);
  expect(size.y, `${tierLabel}:${id} degenerate size.y`).toBeGreaterThan(0.008);
  expect(size.z, `${tierLabel}:${id} degenerate size.z`).toBeGreaterThan(0.004);
  // A model in the room is drawn at the size of its thing (the kind's row in src/scenes/table/kinds.ts), no longer
  // shrunk to fit a slot (the old bound here was 0.25 m for every model). Its box in the room, turned as the thing
  // is turned, is no longer than the kind's longest side across a square's corners (x 1.42), and no shorter than it.
  // A model built alone (the card's pictures, the tray) is still the miniature: the old bound holds for it.
  if (expectedBaseY === 0) {
    expect(Math.max(size.x, size.y, size.z), `${tierLabel}:${id} oversized prop`).toBeLessThan(0.25);
  } else {
    const kindLongest = Math.max(...KINDS[BOUGHT[id].kind].size);
    expect(Math.max(size.x, size.y, size.z), `${tierLabel}:${id} oversized prop`).toBeLessThanOrEqual(kindLongest * 1.42 + 0.001);
    expect(Math.max(size.x, size.y, size.z), `${tierLabel}:${id} undersized prop`).toBeGreaterThanOrEqual(kindLongest * 0.7);
  }
  expect(
    Math.abs(worldBox.min.y - expectedBaseY),
    `${tierLabel}:${id} base min.y=${worldBox.min.y} vs expected ${expectedBaseY}`,
  ).toBeLessThanOrEqual(0.002);

  return {
    id,
    meshCount: meshes.length,
    drawCalls,
    triangles,
    worldBox,
    trueBox: new THREE.Box3().setFromObject(prop, true),
    position: prop.position.clone(),
    rotationY: prop.rotation.y,
  };
};

// ---- WCAG 2.1 relative luminance & contrast ratio helpers ----
const parseHexRgb = (hex: string): readonly [number, number, number] => {
  expect(hex, `invalid hex color "${hex}"`).toMatch(/^#[0-9a-fA-F]{6}$/);
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
};

const relativeLuminance = (hex: string): number => {
  const [r, g, b] = parseHexRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const wcagContrastRatio = (fgHex: string, bgHex: string): number => {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

describe("Shop Pass 17: 18-prop 3D material, geometry & draw-call audit", () => {
  it("verifies all 18 procedural props have zero emissive, finite geometry/normals/UVs, non-degenerate boxes, and bounded draw calls (headless + canvas-textured)", () => {
    const catalogIds: ShopItemId[] = SHOP_ITEMS.map((item) => item.id);
    expect(catalogIds).toHaveLength(18);
    expect(new Set(SHOWCASE_PROP_IDS)).toEqual(new Set(catalogIds));

    // Pass 1: headless Node (no document)
    let totalDrawCalls = 0;
    for (const id of catalogIds) {
      const prop = buildShopPropMesh(id);
      const stats = auditPropGroup(prop, id, "headless", 0);
      totalDrawCalls += stats.drawCalls;
      disposeObject3D(prop);
    }
    expect(totalDrawCalls / catalogIds.length).toBeLessThanOrEqual(5);

    // Pass 2: browser-like document canvas path (exercises labelTexture & dieAtlasTexture)
    const origDocument = globalThis.document;
    const createdCanvases: RecordedCanvas[] = [];
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      writable: true,
      value: {
        createElement: (tag: string) => {
          if (tag === "canvas") {
            const rec = makeMockCanvas(256, 160);
            createdCanvases.push(rec);
            return rec.canvas;
          }
          return null;
        },
      },
    });
    try {
      let texturedMatCount = 0;
      for (const id of catalogIds) {
        const prop = buildShopPropMesh(id);
        auditPropGroup(prop, id, "textured", 0);
        prop.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            const std = m as THREE.MeshStandardMaterial;
            if (std.map) {
              texturedMatCount++;
              expect(std.map.colorSpace, `${id} CanvasTexture colorSpace`).toBe(THREE.SRGBColorSpace);
            }
          }
        });
        disposeObject3D(prop);
      }
      // 5 props carry procedural CanvasTextures: tonic, extinguisher, whiskey_bottle, beer, dice
      expect(texturedMatCount).toBe(5);
      expect(createdCanvases).toHaveLength(5);
    } finally {
      if (origDocument === undefined) {
        Reflect.deleteProperty(globalThis, "document");
      } else {
        Object.defineProperty(globalThis, "document", {
          configurable: true,
          writable: true,
          value: origDocument,
        });
      }
    }
  });

  it("audits all 18 mounted props and house card across both rough and film tiers with matching world placement bounds", () => {
    const tiers: readonly Stage["tier"][] = ["rough", "film"];
    const tierResults = new Map<
      Stage["tier"],
      {
        props: Map<string, PropAuditStats>;
        cardWorldBox: THREE.Box3;
        canvasSize: readonly [number, number];
        anisotropy: number;
      }
    >();

    const openGridState: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Buy it again",
      view: "grid",
      selectedItemId: null,
    };

    for (const tier of tiers) {
      const stage = makeStage(tier);
      let canvasSize: [number, number] = [0, 0];
      const drawer = buildShopScene(stage, makeCtx(), {
        createCanvas: (w, h) => {
          canvasSize = [w, h];
          return makeMockCanvas(w, h).canvas;
        },
      });
      const world = makeWorldWithAll18Bought();
      drawer.draw(world, makeFrame(), openGridState, 200);

      // House card material: zero self-lit emissive. One material for all six sides since the lead's ruling
      // B373 (one draw); it was six, with the picture on the third.
      expect(Array.isArray(drawer.cardMesh.material)).toBe(false);
      const cardMats = [drawer.cardMesh.material as THREE.MeshStandardMaterial];
      expect(cardMats).toHaveLength(1);
      for (let i = 0; i < cardMats.length; i++) {
        assertCardGivesNoLight(cardMats[i], `${tier}:house_card:face[${i}]`);
      }
      const faceTex = cardMats[0].map!;
      expect(faceTex).toBeInstanceOf(THREE.CanvasTexture);
      drawer.cardMesh.updateMatrixWorld(true);
      const cardWorldBox = new THREE.Box3().setFromObject(drawer.cardMesh);
      expect(cardWorldBox.isEmpty()).toBe(false);

      // Every bought thing the shop draws, on the felt
      // B421, point 3: all eighteen items are the shop's to draw, a model for each thing of each (two dice, three
      // darts): 21 models, each audited as an item's model was, and kept under its thing's id (it was eleven
      // models kept under the item's id). The mean of draw calls is still taken over the items.
      expect(DRAWN_ITEMS).toHaveLength(18);
      expect(drawer.activePropsGroup.children).toHaveLength(drawnCountOf(DRAWN_ITEMS.map((item) => ({ item: item.id }))));
      expect(drawer.activePropsGroup.children).toHaveLength(21);
      // The lead's B803: on the rough tier all 21, at rest here, cast by one shape of the shop's.
      const oneShape = stage.scene.getObjectByName(SHADOW_SHAPE_NAME) as THREE.Mesh | undefined;
      if (tier === "rough" && ROUGH_THINGS_CAST_SHADOW && ROUGH_THINGS_ONE_SHADOW_SHAPE !== "off") {
        expect(oneShape?.castShadow, `${tier}: the one shape casts`).toBe(true);
        expect(oneShape?.visible, `${tier}: the one shape is drawn`).toBe(true);
        expect(oneShape?.userData.things, `${tier}: the one shape holds every thing`).toBe(21);
        expect(oneShape?.userData.triangles, `${tier}: the one shape has triangles`).toBeGreaterThan(0);
      } else expect(oneShape, `${tier}: no one shape`).toBeUndefined();
      const propsMap = new Map<string, PropAuditStats>();
      let tierDrawCalls = 0;
      for (const prop of drawer.activePropsGroup.children) {
        const id = prop.userData.item as ShopItemId;
        expect(DRAWN_ITEMS.some((item) => item.id === id), prop.name).toBe(true);
        expect(prop.name).toBe(modelNameOf(id));
        const stats = auditPropGroup(prop, id, tier, TABLE.feltY);
        expect(propsMap.has(prop.userData.thing as string), `${prop.userData.thing} drawn once`).toBe(false);
        propsMap.set(prop.userData.thing as string, stats);
        tierDrawCalls += stats.drawCalls;
      }
      expect(tierDrawCalls / DRAWN_ITEMS.length).toBeLessThanOrEqual(5);

      tierResults.set(tier, {
        props: propsMap,
        cardWorldBox,
        canvasSize,
        anisotropy: faceTex.anisotropy,
      });

      drawer.dispose();
    }

    const rough = tierResults.get("rough")!;
    const film = tierResults.get("film")!;

    // Tier-specific card texture resolution & anisotropy
    expect(rough.canvasSize[0]).toBe(512);
    expect(film.canvasSize[0]).toBe(1024);
    expect(rough.anisotropy).toBe(2);
    expect(film.anisotropy).toBe(8);

    // House card world placement bounds match identically between rough and film
    expect(rough.cardWorldBox.min.distanceTo(film.cardWorldBox.min)).toBeLessThan(1e-6);
    expect(rough.cardWorldBox.max.distanceTo(film.cardWorldBox.max)).toBeLessThan(1e-6);

    // Every model the shop draws has matching draw calls, mesh/tri counts, and world placement bounds across rough and film
    expect([...rough.props.keys()]).toEqual([...film.props.keys()]);
    expect(film.props.size).toBe(21);
    for (const thingId of film.props.keys()) {
      const item = { id: thingId };
      const r = rough.props.get(thingId)!;
      const f = film.props.get(thingId)!;
      // By tier (the lead's B605 and B656, Dec 5; the shapes and draws were "the same on both"): on the rough
      // tier the solid parts of a thing are one shape, so a thing there is never more shapes or draws than on the
      // film tier and never more than three (the joined solid parts, a label this test's stand-in canvas cannot
      // be read from, a see-through part). Its triangles are the film tier's, every one,
      expect(r.meshCount, `${item.id} meshCount rough vs film`).toBeLessThanOrEqual(f.meshCount);
      expect(r.meshCount, `${item.id} meshCount rough`).toBeLessThanOrEqual(3);
      expect(r.drawCalls, `${item.id} drawCalls rough vs film`).toBeLessThanOrEqual(f.drawCalls);
      // But for the three kinds cut on the rough tier only (the lead's B851, 2), whose two counts are held by name.
      const cut = ({ firecrackers: [704, 992], boombox: [716, 960], ball: [720, 816] } as Record<string, [number, number]>)[r.id];
      expect(f.id, `${item.id}: one kind on both tiers`).toBe(r.id);
      if (cut) {
        expect(r.triangles, `${item.id} (${r.id}) triangles rough`).toBe(cut[0]);
        expect(f.triangles, `${item.id} (${r.id}) triangles film`).toBe(cut[1]);
      } else {
        expect(r.triangles, `${item.id} triangles rough vs film`).toBe(f.triangles);
      }
      expect(r.position.distanceTo(f.position), `${item.id} position rough vs film`).toBeLessThan(1e-6);
      expect(Math.abs(r.rotationY - f.rotationY), `${item.id} yaw rough vs film`).toBeLessThan(1e-6);
      // The box of the corners themselves: the loose box around each shape's own box is not the same for one
      // shape as for several once the thing is turned; the corners are where they were.
      expect(r.trueBox.min.distanceTo(f.trueBox.min), `${item.id} worldBox.min rough vs film`).toBeLessThan(1e-6);
      expect(r.trueBox.max.distanceTo(f.trueBox.max), `${item.id} worldBox.max rough vs film`).toBeLessThan(1e-6);
    }
  });
});

describe("Shop Pass 17: house-card WCAG color-contrast & palette regression", () => {
  it("keeps all CARD_PALETTE hex tokens valid and within Join 37 G3 non-clipping luminance headroom", () => {
    for (const [key, value] of Object.entries(CARD_PALETTE)) {
      if (key === "coffeeRing") {
        expect(value).toMatch(/^rgba\(/);
        continue;
      }
      const [r, g, b] = parseHexRgb(value);
      // Calibrated under Join 37 overhead lamp + G3 [1.13, 0.93, 0.93] + ACES: no channel >= 245
      expect(Math.max(r, g, b), `CARD_PALETTE.${key} (${value}) exceeds G3 headroom`).toBeLessThan(245);
    }
  });

  it("enforces minimum WCAG contrast ratios for tabs, item labels, affordable vs SHORT prices/badges, and BUY/BACK buttons", () => {
    const P = CARD_PALETTE;

    // 1. Category tabs (active & inactive)
    expect(wcagContrastRatio(P.creamText, P.activeTabBg), "active tab text").toBeGreaterThanOrEqual(7.0);
    expect(wcagContrastRatio(P.activeTabAccent, P.activeTabBg), "active tab brass accent").toBeGreaterThanOrEqual(4.5);
    expect(wcagContrastRatio(P.ink, P.inactiveTabBg), "inactive tab text").toBeGreaterThanOrEqual(7.0);

    // 2. Detail view item title label on card stock
    expect(wcagContrastRatio(P.ink, P.cardBg), "detail item label").toBeGreaterThanOrEqual(7.0);

    // 3. Affordable tile price text (regular ink, Sal's blue pen repricing, struck old price)
    expect(wcagContrastRatio(P.ink, P.tileBg), "affordable regular price").toBeGreaterThanOrEqual(7.0);
    expect(wcagContrastRatio(P.penBlue, P.tileBg), "affordable repriced blue pen").toBeGreaterThanOrEqual(7.0);
    expect(wcagContrastRatio(P.inkMuted, P.tileBg), "affordable struck old price").toBeGreaterThanOrEqual(4.5);
    expect(wcagContrastRatio(P.ink, P.hoverTileBg), "hovered affordable regular price").toBeGreaterThanOrEqual(7.0);
    expect(wcagContrastRatio(P.penBlue, P.hoverTileBg), "hovered affordable repriced blue pen").toBeGreaterThanOrEqual(
      7.0,
    );

    // 4. SHORT (unaffordable) tile price text & corner badges
    expect(wcagContrastRatio(P.ink, P.unaffordableBg), "SHORT tile regular price").toBeGreaterThanOrEqual(4.5);
    expect(wcagContrastRatio(P.penBlue, P.unaffordableBg), "SHORT tile repriced blue pen").toBeGreaterThanOrEqual(4.5);
    expect(wcagContrastRatio(P.inkMuted, P.unaffordableBg), "SHORT tile struck old price").toBeGreaterThanOrEqual(3.0);
    expect(wcagContrastRatio(P.ink, P.unaffordableHoverBg), "hovered SHORT regular price").toBeGreaterThanOrEqual(4.5);
    expect(wcagContrastRatio(P.penBlue, P.unaffordableHoverBg), "hovered SHORT repriced blue pen").toBeGreaterThanOrEqual(
      4.5,
    );
    expect(wcagContrastRatio(P.creamText, P.shortBadgeBg), "SHORT badge text").toBeGreaterThanOrEqual(7.0);
    expect(wcagContrastRatio(P.creamText, P.ownedBadgeBg), "OWNED badge text").toBeGreaterThanOrEqual(7.0);

    // 5. Detail view BUY & BACK buttons (affordable BUY, struck/short BUY, BACK)
    expect(wcagContrastRatio(P.creamText, P.crimson), "affordable BUY button text").toBeGreaterThanOrEqual(7.0);
    expect(wcagContrastRatio(P.struckText, P.struckFill), "struck SHORT BUY button text").toBeGreaterThanOrEqual(3.0);
    expect(wcagContrastRatio(P.ink, P.backFill), "BACK button text").toBeGreaterThanOrEqual(7.0);
  });

  it("renders audited CARD_PALETTE tokens in Grid View and Detail View for both affordable and SHORT bankrolls", () => {
    const gridRec = makeMockCanvas(1024, 674);
    renderHouseCardCanvas(
      gridRec.canvas,
      {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
        hoveredItemId: "whiskey_bottle",
      },
      10, // affordable for peanuts ($5), beer ($10), lighter ($5); SHORT for whiskey_bottle ($20)
      config,
      { ownedCounts: { lighter: 1 } },
    );
    expect(gridRec.fillStyles).toContain(CARD_PALETTE.activeTabBg);
    expect(gridRec.fillStyles).toContain(CARD_PALETTE.inactiveTabBg);
    expect(gridRec.fillStyles).toContain(CARD_PALETTE.tileBg);
    expect(gridRec.fillStyles).toContain(CARD_PALETTE.unaffordableHoverBg);
    expect(gridRec.fillStyles).toContain(CARD_PALETTE.shortBadgeBg);
    expect(gridRec.fillStyles).toContain(CARD_PALETTE.ownedBadgeBg);
    expect(gridRec.fillStyles).toContain(CARD_PALETTE.penBlue);
    expect(gridRec.fillStyles).toContain(CARD_PALETTE.ink);
    expect(gridRec.fillStyles).toContain(CARD_PALETTE.creamText);

    const detailAff = makeMockCanvas(1024, 674);
    renderHouseCardCanvas(
      detailAff.canvas,
      {
        open: true,
        pickedUpTonight: true,
        category: "Bad ideas",
        view: "detail",
        selectedItemId: "tonic",
        detailFocus: "buy",
      },
      200,
      config,
    );
    expect(detailAff.fillStyles).toContain(CARD_PALETTE.crimson);
    expect(detailAff.fillStyles).toContain(CARD_PALETTE.creamText);
    expect(detailAff.fillStyles).toContain(CARD_PALETTE.backFill);
    expect(detailAff.fillStyles).toContain(CARD_PALETTE.ink);

    const detailShort = makeMockCanvas(1024, 674);
    renderHouseCardCanvas(
      detailShort.canvas,
      {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "detail",
        selectedItemId: "boombox",
        detailFocus: "back",
      },
      10,
      config,
    );
    expect(detailShort.fillStyles).toContain(CARD_PALETTE.struckFill);
    expect(detailShort.fillStyles).toContain(CARD_PALETTE.struckText);
    expect(detailShort.fillStyles).toContain(CARD_PALETTE.backFill);
  });
});
