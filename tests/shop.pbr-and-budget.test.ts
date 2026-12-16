// B1953 (the lead, Dec 6, 2026): the lifted buy card gives a share of its own picture as light (CARD_OWN_LIGHT in
// src/shop/draw3d.ts), on the material, where this file reads it. The row named below is reworded to what it is
// for: no light of the card's own with the lamp out, and none where the card lies on the felt. It read the letter
// of the material before (emissive colour 0, no emissiveMap). Seen failing first on a tree that gave the light at
// lamp 0 and lying. Row: "enforces ?lamp=0 emissive discipline across all 18 props, all House Card poses, and active pyrotechnic/boombox shop states".
// B1978 (3) (the lead, Dec 6, 2026): the card's plate has round corners of 6 mm. The row "verifies film/rough tier
// budget ..." read the box's count (12 triangles, 24 corners); it reads the round plate's count, 108 and 324, made
// from the outline's own number of points, the same on both tiers.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { buildShopScene as buildShopSceneAlone, HOUSE_CARD_CORNER_STEPS, houseCardOutline } from "../src/shop/draw3d";
import { createShopEngine } from "../src/shop/engine";
import type { HouseCardState } from "../src/shop/menu";
import { buildShopPropMesh, disposeObject3D } from "../src/shop/props3d";
import { ROUGH_THINGS_CAST_SHADOW, ROUGH_THINGS_ONE_SHADOW_SHAPE, SHADOW_SHAPE_NAME } from "../src/shop/roughthing";
import { buildLights, SEAT_NAMES } from "../src/world";
import { BOUGHT } from "../src/scenes/table/kinds";
import { drawnCountOf, modelNameOf, withTable } from "./shop.things-helper";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself). Of the eighteen
// things on the menu the shop draws a model for each thing of every one (B421, point 3; it was eleven of them).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));
const DRAWN_COUNT = drawnCountOf(SHOP_ITEMS.map((item) => ({ item: item.id })));

/**
 * The models of the catalog in the menu's order, for an audit of every one: for each of the eighteen items the
 * models the scene draws for it, one for each thing of the order (two dice, three darts, one for every other).
 * B421, point 3: before it the scene drew eleven of the eighteen and the other seven were built alone here;
 * now all are the scene's, 21 models, and what was measured of an item is measured of all its models together.
 * `loose` is kept for the callers and is empty.
 */
const modelsOfAll18 = (drawer: { activePropsGroup: THREE.Group }): { models: THREE.Object3D[][]; loose: THREE.Object3D[] } => {
  expect(DRAWN_COUNT).toBe(21);
  expect(drawer.activePropsGroup.children).toHaveLength(DRAWN_COUNT);
  const models = SHOP_ITEMS.map((item) => {
    const drawn = drawer.activePropsGroup.children.filter((c) => c.userData.item === item.id);
    expect(drawn, `the scene's models of ${item.id}`).toHaveLength(BOUGHT[item.id].count);
    for (const one of drawn) expect(one.name).toBe(modelNameOf(item.id));
    return drawn;
  });
  return { models, loose: [] };
};

const LINEAR_DATA_MAP_SLOTS = [
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "aoMap",
  "bumpMap",
  "displacementMap",
  "alphaMap",
] as const;

const makeMockCanvas = (width: number, height: number): HTMLCanvasElement => {
  const ctx2d = {
    fillStyle: "",
    strokeStyle: "",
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
    scale: vi.fn(),
    rotate: vi.fn(),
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
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 14 })),
  };
  return {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;
};

const withMockDocumentCanvas = <T>(fn: () => T): T => {
  const origDocument = globalThis.document;
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    writable: true,
    value: {
      createElement: (tag: string) => (tag === "canvas" ? makeMockCanvas(256, 160) : null),
    },
  });
  try {
    return fn();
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

const makeFrame = (tier: Stage["tier"]): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: 0,
  seed: config.seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const makeWorldWithAll18Bought = (opts?: { lampOff?: boolean; heldBy?: "left" | "right" | null }): World => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  if (opts?.lampOff) {
    w.room.lamp.on = false;
    w.room.lamp.level = 0;
  }
  w.things.list.push({
    id: "house_card.0",
    kind: "house_card",
    p: [0.055, TABLE.feltY, 0.29],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    heldBy: opts?.heldBy ?? null,
    where: opts?.heldBy ? "hand" : "table",
    owner: "You",
    data: {},
  });
  SHOP_ITEMS.forEach((item, idx) => {
    w.shop.bought.push({ uid: `bought.${idx + 1}`, item: item.id, tick: 10 + idx });
  });
  return w;
};

interface GeometryBudget {
  readonly meshCount: number;
  readonly drawCalls: number;
  readonly triangles: number;
  readonly vertices: number;
}

const countMeshGeometry = (mesh: THREE.Mesh): { drawCalls: number; triangles: number; vertices: number } => {
  const geo = mesh.geometry;
  const pos = geo.attributes.position;
  expect(pos, `${mesh.name || "mesh"} missing position attribute`).toBeDefined();
  const vertices = pos.count;
  const triangles = geo.index ? geo.index.count / 3 : vertices / 3;
  const drawCalls = Array.isArray(mesh.material)
    ? Math.max(1, geo.groups.length || mesh.material.length)
    : 1;
  expect(Number.isFinite(vertices) && Number.isInteger(vertices) && vertices > 0).toBe(true);
  expect(Number.isFinite(triangles) && Number.isInteger(triangles) && triangles > 0).toBe(true);
  expect(Number.isFinite(drawCalls) && Number.isInteger(drawCalls) && drawCalls >= 1).toBe(true);
  return { drawCalls, triangles, vertices };
};

const measureObjectBudget = (obj: THREE.Object3D): GeometryBudget => {
  let meshCount = 0;
  let drawCalls = 0;
  let triangles = 0;
  let vertices = 0;
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    meshCount += 1;
    const stats = countMeshGeometry(mesh);
    drawCalls += stats.drawCalls;
    triangles += stats.triangles;
    vertices += stats.vertices;
  });
  return { meshCount, drawCalls, triangles, vertices };
};

const assertPbrMaterialBounds = (mat: THREE.Material, label: string): void => {
  expect(mat, `${label} must be MeshStandardMaterial`).toBeInstanceOf(THREE.MeshStandardMaterial);
  const std = mat as THREE.MeshStandardMaterial;

  // Finite roughness in [0.04, 1.0] (avoids GGX mirror singularity at 0)
  expect(
    Number.isFinite(std.roughness) && std.roughness >= 0.04 && std.roughness <= 1.0,
    `${label} roughness=${std.roughness} out of [0.04, 1.0]`,
  ).toBe(true);

  // Finite metalness in [0, 1]
  expect(
    Number.isFinite(std.metalness) && std.metalness >= 0 && std.metalness <= 1,
    `${label} metalness=${std.metalness} out of [0, 1]`,
  ).toBe(true);

  // Finite opacity in [0, 1] consistent with transparent flag
  expect(
    Number.isFinite(std.opacity) && std.opacity >= 0 && std.opacity <= 1,
    `${label} opacity=${std.opacity} out of [0, 1]`,
  ).toBe(true);
  if (std.transparent) {
    expect(std.opacity, `${label} transparent material must have opacity in (0, 1)`).toBeGreaterThan(0);
    expect(std.opacity, `${label} transparent material must have opacity in (0, 1)`).toBeLessThan(1);
  } else {
    expect(std.opacity, `${label} opaque material must have opacity === 1`).toBe(1);
  }

  // Non-negative finite envMapIntensity
  expect(
    Number.isFinite(std.envMapIntensity) && std.envMapIntensity >= 0,
    `${label} envMapIntensity=${std.envMapIntensity} must be finite >= 0`,
  ).toBe(true);

  // Finite base albedo color channels in [0, 1]
  for (const [ch, val] of [
    ["r", std.color.r],
    ["g", std.color.g],
    ["b", std.color.b],
  ] as const) {
    expect(
      Number.isFinite(val) && val >= 0 && val <= 1,
      `${label} color.${ch}=${val} out of [0, 1]`,
    ).toBe(true);
  }

  // Must participate in ACES + G3 tone mapping
  expect(std.toneMapped, `${label} must have toneMapped=true`).toBe(true);
};

const assertTextureColorSpaces = (mat: THREE.MeshStandardMaterial, label: string): void => {
  // Albedo / canvas / label maps must use sRGB colorSpace
  if (mat.map) {
    expect(mat.map.colorSpace, `${label}.map must use SRGBColorSpace`).toBe(THREE.SRGBColorSpace);
    expect(Number.isFinite(mat.map.anisotropy) && mat.map.anisotropy >= 1, `${label}.map anisotropy`).toBe(true);
    expect(mat.map.generateMipmaps, `${label}.map generateMipmaps`).toBe(true);
    expect(mat.map.flipY, `${label}.map flipY`).toBe(true);
  }

  // Linear data maps must use NoColorSpace whenever present
  for (const slot of LINEAR_DATA_MAP_SLOTS) {
    const tex = mat[slot];
    if (tex) {
      expect(tex.colorSpace, `${label}.${slot} linear data map must use NoColorSpace`).toBe(THREE.NoColorSpace);
    }
  }
};

/**
 * THE THINGS THAT BURN (the lead's B4118, Dec 8, 2026): the shapes of the shop's scene that are left out of the
 * ?lamp=0 list below BY NAME, because they are fire and are seen with the lamp out. One today: the flare's pieces
 * in one shape (1d7c6b801; sprites before, which the list never read, a sprite being no mesh). The list's length is
 * asserted in the row, and what the shape is has a row of its own, so that a second unlit thing cannot come in here
 * unseen: it fails the list as before.
 *
 * Two since Dec 15, 2026 (shop_builder, the shop's phase: what the used things show, kit/13-SHOP.md section 5): the
 * second is `shop.uses.pieces` (src/shop/uses3d.ts), the lighter's flame, the ball of fire, the flash, the crackers'
 * pops, with the spray and the extinguisher's cloud that dim with the lamp (src/shop/uses.ts, `grey`). It is made
 * as the flare's shape is (src/shop/pieces3d.ts) and the row below holds it to the same words.
 */
const THINGS_THAT_BURN = ["shop.flare.pieces", "shop.uses.pieces"] as const;

const assertLampZeroEmissiveDiscipline = (mat: THREE.Material, label: string): void => {
  expect(mat, `${label} must be MeshStandardMaterial (no unlit MeshBasicMaterial at ?lamp=0)`).toBeInstanceOf(
    THREE.MeshStandardMaterial,
  );
  const std = mat as THREE.MeshStandardMaterial;
  const zeroEmissive = std.emissive.getHex() === 0x000000 || std.emissiveIntensity === 0;
  expect(
    zeroEmissive,
    `${label} has unintended emissive at ?lamp=0 (hex=0x${std.emissive.getHexString()}, intensity=${std.emissiveIntensity})`,
  ).toBe(true);
  if (label.includes(":shop.house-card.lit:")) {
    // B1953: the house card's own light is its own picture's, and is nothing at ?lamp=0 in every pose.
    expect(std.emissiveIntensity, `${label} gives light of its own at ?lamp=0 (intensity=${std.emissiveIntensity})`).toBe(0);
    expect(std.emissiveMap, `${label}: the map of its own light must be its own picture`).toBe(std.map);
  } else {
    expect(std.emissiveMap, `${label} must not carry an emissiveMap at ?lamp=0`).toBeNull();
  }
  expect(std.lightMap, `${label} must not carry a baked lightMap that stays lit at ?lamp=0`).toBeNull();
  expect(std.toneMapped, `${label} must be toneMapped at ?lamp=0`).toBe(true);
};

describe("Shop Pass 25: PBR material bounds, texture colorSpace, ?lamp=0 emissive discipline & film/rough budget audit", () => {
  it("enforces strict PBR bounds (roughness [0.04, 1.0], metalness [0, 1], opacity [0, 1], finite envMapIntensity >= 0) across all 18 props and House Card in both film and rough tiers", () => {
    const tiers: readonly Stage["tier"][] = ["film", "rough"];
    const openGridState: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Buy it again",
      view: "grid",
      selectedItemId: null,
    };

    withMockDocumentCanvas(() => {
      for (const tier of tiers) {
        const stage = makeStage(tier);
        const drawer = buildShopScene(stage, makeCtx(), {
          createCanvas: (w, h) => makeMockCanvas(w, h),
        });
        const world = makeWorldWithAll18Bought();
        drawer.draw(world, makeFrame(tier), openGridState, 200);

        // Audit House Card: one material for all six sides (the lead's ruling B373: one draw)
        const cardMats = Array.isArray(drawer.cardMesh.material)
          ? drawer.cardMesh.material
          : [drawer.cardMesh.material];
        expect(Array.isArray(drawer.cardMesh.material)).toBe(false);
        expect(cardMats).toHaveLength(1);
        cardMats.forEach((m, idx) => {
          assertPbrMaterialBounds(m, `${tier}:house_card:mat[${idx}]`);
        });

        // Audit all 18 bespoke props, every model the scene draws for each (B421, point 3)
        const all18 = modelsOfAll18(drawer);
        expect(all18.models).toHaveLength(18);
        let auditedMaterials = cardMats.length;
        for (const prop of all18.models.flat()) {
          prop.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (!mesh.isMesh) return;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m, mi) => {
              assertPbrMaterialBounds(m, `${tier}:${prop.name}:mat[${mi}]`);
              auditedMaterials += 1;
            });
          });
        }
        // 6 card face slots + >= 40 distinct prop mesh material slots across the 18 props
        // By tier (the lead's B605 and B656, Dec 5): on the rough tier the solid parts of a bought thing are one
        // shape with one material, so the count there is at least one for each of the 21 models and the card's,
        // and at most three a model (the joined solid parts, a label this test's stand-in canvas cannot be read
        // from, a see-through part). Every one of them is held to the same bounds above; the film tier's count is
        // as it was.
        if (tier === "rough") {
          expect(auditedMaterials).toBeGreaterThanOrEqual(cardMats.length + all18.models.flat().length);
          expect(auditedMaterials).toBeLessThanOrEqual(cardMats.length + 3 * all18.models.flat().length);
          expect(all18.models.flat().length).toBe(21);
        } else {
          expect(auditedMaterials).toBeGreaterThanOrEqual(46);
        }

        for (const m of all18.loose) disposeObject3D(m);
        drawer.dispose();
      }
    });
  });

  it("verifies SRGBColorSpace on all albedo/canvas/label textures and NoColorSpace on any linear data maps across film and rough tiers", () => {
    const tiers: readonly Stage["tier"][] = ["film", "rough"];
    const expectedTexturedProps = new Set<ShopItemId>([
      "tonic",
      "extinguisher",
      "whiskey_bottle",
      "beer",
      "dice",
    ]);

    withMockDocumentCanvas(() => {
      for (const tier of tiers) {
        const stage = makeStage(tier);
        const drawer = buildShopScene(stage, makeCtx(), {
          createCanvas: (w, h) => makeMockCanvas(w, h),
        });
        const world = makeWorldWithAll18Bought();
        const state: HouseCardState = {
          open: true,
          pickedUpTonight: true,
          category: "Bad ideas",
          view: "detail",
          selectedItemId: "tonic",
          detailFocus: "buy",
        };
        drawer.draw(world, makeFrame(tier), state, 200);

        // House Card: its one material carries the sRGB CanvasTexture (the lead's ruling B373: one material,
        // one picture for its faces; the edges and the back take one texel of the picture's card stock)
        const cardMats = [drawer.cardMesh.material as THREE.MeshStandardMaterial];
        cardMats.forEach((m, idx) => {
          assertTextureColorSpaces(m, `${tier}:house_card:mat[${idx}]`);
          expect(m.map).toBeInstanceOf(THREE.CanvasTexture);
          expect(m.map!.colorSpace).toBe(THREE.SRGBColorSpace);
          for (const slot of LINEAR_DATA_MAP_SLOTS) {
            expect(m[slot], `${tier}:house_card:mat[${idx}].${slot}`).toBeNull();
          }
        });

        // All 18 props: verify sRGB on every CanvasTexture label/atlas & NoColorSpace on any linear map
        const foundTexturedProps = new Set<ShopItemId>();
        const all18 = modelsOfAll18(drawer);
        for (let i = 0; i < SHOP_ITEMS.length; i++) {
          const itemId = SHOP_ITEMS[i].id;
          for (const prop of all18.models[i]) prop.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (!mesh.isMesh) return;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m, mi) => {
              const std = m as THREE.MeshStandardMaterial;
              assertTextureColorSpaces(std, `${tier}:${itemId}:mat[${mi}]`);
              if (std.map) {
                foundTexturedProps.add(itemId);
              }
            });
          });
        }
        expect(foundTexturedProps).toEqual(expectedTexturedProps);

        for (const m of all18.loose) disposeObject3D(m);
        drawer.dispose();
      }
    });
  });

  it("the things that burn, left out of the ?lamp=0 list by name: the flare's pieces and the used things' pieces are each one shape with one ShaderMaterial, tone-mapped, and no scene light of its own (B4118)", () => {
    expect(THINGS_THAT_BURN, "the things that burn: two today").toHaveLength(2);
    const tiers: Stage["tier"][] = ["film", "rough"];
    for (const tier of tiers) {
      const stage = makeStage(tier);
      const drawer = buildShopScene(stage, makeCtx(), { createCanvas: (w, h) => makeMockCanvas(w, h) });
      for (const name of THINGS_THAT_BURN) {
        const found: THREE.Mesh[] = [];
        drawer.group.traverse((obj) => {
          if (obj.name === name && (obj as THREE.Mesh).isMesh) found.push(obj as THREE.Mesh);
        });
        expect(found, `${tier}: one shape named ${name} in the shop's scene`).toHaveLength(1);
        const shape = found[0];
        expect(Array.isArray(shape.material), `${tier} ${name}: one material`).toBe(false);
        const own = shape.material as THREE.ShaderMaterial;
        expect(own.isShaderMaterial, `${tier} ${name}: the shop's own material`).toBe(true);
        expect(own.toneMapped, `${tier} ${name}: tone-mapped`).toBe(true);
        expect(own.lights, `${tier} ${name}: reads no scene light`).toBe(false);
        // No scene light of its own: nothing under it, and no light anywhere in the shop's scene.
        expect(shape.children, `${tier} ${name}: nothing hangs under it`).toHaveLength(0);
        const lights: string[] = [];
        drawer.group.traverse((obj) => {
          if ((obj as THREE.Light).isLight) lights.push(obj.name || obj.type);
        });
        expect(lights, `${tier}: lights in the shop's scene`).toEqual([]);
        expect(shape.castShadow || shape.receiveShadow, `${tier} ${name}: casts and takes no shadow`).toBe(false);
      }
      drawer.dispose();
    }
  });

  it("enforces ?lamp=0 emissive discipline across all 18 props, all House Card poses, and active pyrotechnic/boombox shop states", () => {
    expect(THINGS_THAT_BURN, "the things that burn, left out of this list by name: two today").toHaveLength(2);
    const tiers: readonly Stage["tier"][] = ["film", "rough"];
    const cardPoses: readonly {
      label: string;
      state: HouseCardState;
      heldBy: "left" | "right" | null;
    }[] = [
      {
        label: "closed-on-felt",
        state: { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null },
        heldBy: null,
      },
      {
        label: "open-grid-on-felt",
        state: { open: true, pickedUpTonight: true, category: "Fun and games", view: "grid", selectedItemId: null },
        heldBy: null,
      },
      {
        label: "open-detail-on-felt",
        state: {
          open: true,
          pickedUpTonight: true,
          category: "Bad ideas",
          view: "detail",
          selectedItemId: "flare",
          detailFocus: "buy",
        },
        heldBy: null,
      },
      {
        label: "held-left",
        state: { open: true, pickedUpTonight: true, category: "Buy it again", view: "grid", selectedItemId: null },
        heldBy: "left",
      },
      {
        label: "held-right",
        state: { open: true, pickedUpTonight: true, category: "Bad ideas", view: "grid", selectedItemId: null },
        heldBy: "right",
      },
    ];

    withMockDocumentCanvas(() => {
      for (const tier of tiers) {
        const stage = makeStage(tier);
        const lights = buildLights(stage.root, [1.2, 2.0, -1.9]);
        const frame = makeFrame(tier);

        // Put the world into ?lamp=0 (lamp off)
        lights.set({ lamp: 0, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] }, frame);
        expect(lights.lamp.intensity).toBe(0);
        expect(lights.lamp.castShadow).toBe(false);
        expect(lights.wide.intensity).toBe(0);
        for (const seat of SEAT_NAMES) {
          expect(lights.men[seat].top.intensity).toBe(0);
          expect(lights.men[seat].fill.intensity).toBe(0);
        }
        const bounce = lights.group.getObjectByName("world.light.lamp-bounce") as THREE.Light;
        expect(bounce.intensity).toBe(0);

        const drawer = buildShopScene(stage, makeCtx(), {
          createCanvas: (w, h) => makeMockCanvas(w, h),
        });

        // Drive active shop effects (lighter, flare, firecrackers, bottle_rocket, boombox) via ShopEngine
        const engine = createShopEngine({ config, startTick: 0 });
        for (const id of ["lighter", "flare", "firecrackers", "bottle_rocket", "boombox"] as const) {
          engine.buyDirect(id);
          engine.step({ level1TalkActive: false, salDealing: false, nightOver: false });
          engine.step({ level1TalkActive: false, salDealing: false, nightOver: false });
        }

        for (const pose of cardPoses) {
          const world = makeWorldWithAll18Bought({ lampOff: true, heldBy: pose.heldBy });
          engine.syncWorld(world, 0);
          drawer.draw(world, frame, pose.state, 200);

          // Zero rogue THREE.Light objects inside drawer.group
          const rogueLights: string[] = [];
          drawer.group.traverse((obj) => {
            if ((obj as THREE.Light).isLight) rogueLights.push(obj.name || obj.type);
          });
          expect(rogueLights, `${tier}:${pose.label} rogue lights in shop scene`).toEqual([]);

          // Every mesh material in drawer.group (House Card + all 18 props) has zero unintended emissive
          drawer.group.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            if (!mesh.isMesh) return;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            // A thing that burns is left out by name (THINGS_THAT_BURN, above); any other unlit thing still fails.
            if ((THINGS_THAT_BURN as readonly string[]).includes(mesh.name)) return;
            mats.forEach((m, mi) => {
              assertLampZeroEmissiveDiscipline(m, `${tier}:${pose.label}:${mesh.name || mesh.parent?.name}:mat[${mi}]`);
            });
          });
        }

        // World lights remain untouched at lamp=0 after drawing shop
        expect(lights.lamp.intensity).toBe(0);
        expect(lights.lamp.castShadow).toBe(false);

        drawer.dispose();
      }
    });
  });

  it("verifies film/rough tier budget (rough <= film for triangles, vertices, draw calls, canvas texels & anisotropy) and shadow/culling flags across all 18 props + House Card", () => {
    const tiers: readonly Stage["tier"][] = ["film", "rough"];
    const results = new Map<
      Stage["tier"],
      {
        perProp: Map<ShopItemId, GeometryBudget>;
        totalProps: GeometryBudget;
        card: GeometryBudget;
        cardCanvasPx: readonly [number, number];
        cardAnisotropy: number;
      }
    >();

    const openState: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Buy it again",
      view: "grid",
      selectedItemId: null,
    };

    withMockDocumentCanvas(() => {
      for (const tier of tiers) {
        const stage = makeStage(tier);
        let canvasPx: [number, number] = [0, 0];
        const drawer = buildShopScene(stage, makeCtx(), {
          createCanvas: (w, h) => {
            canvasPx = [w, h];
            return makeMockCanvas(w, h);
          },
        });
        const world = makeWorldWithAll18Bought();
        drawer.draw(world, makeFrame(tier), openState, 200);

        // House Card shadow, culling & geometry budget
        // On the rough tier the house card casts no shadow in the lamp's pass (the lead's ruling B373); it was
        // `true` on both tiers before.
        expect(drawer.cardMesh.castShadow, `${tier}:house_card castShadow`).toBe(tier !== "rough");
        expect(drawer.cardMesh.receiveShadow, `${tier}:house_card receiveShadow`).toBe(true);
        expect(drawer.cardMesh.frustumCulled, `${tier}:house_card frustumCulled`).toBe(true);
        const cardBudget = measureObjectBudget(drawer.cardMesh);
        expect(cardBudget.meshCount).toBe(1);
        // The plate has round corners of HOUSE_CARD_CORNER_M (the lead's B1978, 3): it was a box of 12 triangles
        // and 24 corners. Its count now follows from the one outline it is made from: n points round it, a face
        // of n - 2 triangles on each side and 2 triangles a step round its edge, no corner shared.
        const outlinePoints = 4 * (HOUSE_CARD_CORNER_STEPS + 1);
        expect(houseCardOutline()).toHaveLength(outlinePoints);
        expect(outlinePoints).toBe(28);
        expect(cardBudget.triangles).toBe(2 * (outlinePoints - 2) + 2 * outlinePoints);
        expect(cardBudget.triangles).toBe(108);
        expect(cardBudget.vertices).toBe(3 * cardBudget.triangles);
        expect(cardBudget.drawCalls).toBe(1);

        const cardFaceMat = drawer.cardMesh.material as THREE.MeshStandardMaterial;
        const cardAnisotropy = cardFaceMat.map!.anisotropy;

        // Per-prop shadow, culling & geometry budget across all 18 props
        const perProp = new Map<ShopItemId, GeometryBudget>();
        let totalMeshes = 0;
        let totalDrawCalls = 0;
        let totalTriangles = 0;
        let totalVertices = 0;

        const all18 = modelsOfAll18(drawer);
        // The lead's B803: on the rough tier the things that rest cast by one shape of the shop's, not each by its
        // own shapes. All 21 rest here, so the one shape holds all 21 and casts, and none of their own shapes does.
        const byOneShape = tier === "rough" && ROUGH_THINGS_CAST_SHADOW && ROUGH_THINGS_ONE_SHADOW_SHAPE !== "off";
        const oneShape = stage.scene.getObjectByName(SHADOW_SHAPE_NAME) as THREE.Mesh | undefined;
        if (byOneShape) {
          expect(oneShape?.castShadow, `${tier}: the one shape casts`).toBe(true);
          expect(oneShape?.visible, `${tier}: the one shape is drawn`).toBe(true);
          expect(oneShape?.userData.things, `${tier}: the one shape holds every thing`).toBe(drawer.activePropsGroup.children.length);
          expect(oneShape?.userData.triangles, `${tier}: the one shape has triangles`).toBeGreaterThan(0);
        } else expect(oneShape, `${tier}: no one shape`).toBeUndefined();
        for (let i = 0; i < SHOP_ITEMS.length; i++) {
          const itemId = SHOP_ITEMS[i].id;
          // The models of the item together (B421, point 3: two dice, three darts): the same bounds an item had.
          const props = all18.models[i];
          for (const prop of props) {
            expect(prop.name).toBe(modelNameOf(itemId));
            prop.traverse((child) => {
              const mesh = child as THREE.Mesh;
              if (!mesh.isMesh) return;
              // On the rough tier whether a bought thing is drawn in the lamp's shadow pass is the shop's one flag
              // (B656, point 3: src/shop/roughthing.ts), and at rest it is drawn there by the one shape (above), not
              // by its own; on the film tier every shape casts, as before.
              expect(mesh.castShadow, `${tier}:${itemId} castShadow`).toBe(tier === "rough" ? ROUGH_THINGS_CAST_SHADOW && !byOneShape : true);
              expect(mesh.receiveShadow, `${tier}:${itemId} receiveShadow`).toBe(true);
              expect(mesh.frustumCulled, `${tier}:${itemId} frustumCulled`).toBe(true);
            });
          }

          const each = props.map((prop) => measureObjectBudget(prop));
          const budget: GeometryBudget = {
            meshCount: each.reduce((n, b) => n + b.meshCount, 0),
            drawCalls: each.reduce((n, b) => n + b.drawCalls, 0),
            triangles: each.reduce((n, b) => n + b.triangles, 0),
            vertices: each.reduce((n, b) => n + b.vertices, 0),
          };
          expect(budget.meshCount, `${tier}:${itemId} meshCount`).toBeGreaterThanOrEqual(1);
          expect(budget.meshCount, `${tier}:${itemId} meshCount`).toBeLessThanOrEqual(8);
          expect(budget.drawCalls, `${tier}:${itemId} drawCalls`).toBeGreaterThanOrEqual(1);
          expect(budget.drawCalls, `${tier}:${itemId} drawCalls`).toBeLessThanOrEqual(8);
          expect(budget.triangles, `${tier}:${itemId} triangles`).toBeGreaterThanOrEqual(12);
          expect(budget.triangles, `${tier}:${itemId} triangles`).toBeLessThanOrEqual(3500);
          expect(budget.vertices, `${tier}:${itemId} vertices`).toBeGreaterThanOrEqual(8);

          perProp.set(itemId, budget);
          totalMeshes += budget.meshCount;
          totalDrawCalls += budget.drawCalls;
          totalTriangles += budget.triangles;
          totalVertices += budget.vertices;
        }

        // Aggregate 18-prop budgets stay well within mobile/VR tabletop headroom
        expect(totalDrawCalls, `${tier} total 18-prop drawCalls`).toBeLessThanOrEqual(90);
        expect(totalTriangles, `${tier} total 18-prop triangles`).toBeLessThanOrEqual(25000);
        expect(totalVertices, `${tier} total 18-prop vertices`).toBeLessThanOrEqual(25000);

        results.set(tier, {
          perProp,
          totalProps: {
            meshCount: totalMeshes,
            drawCalls: totalDrawCalls,
            triangles: totalTriangles,
            vertices: totalVertices,
          },
          card: cardBudget,
          cardCanvasPx: canvasPx,
          cardAnisotropy,
        });

        for (const m of all18.loose) disposeObject3D(m);
        drawer.dispose();
      }
    });

    const film = results.get("film")!;
    const rough = results.get("rough")!;

    // Rough <= film across every single prop
    for (const item of SHOP_ITEMS) {
      const r = rough.perProp.get(item.id)!;
      const f = film.perProp.get(item.id)!;
      expect(r.meshCount, `${item.id} rough meshCount <= film`).toBeLessThanOrEqual(f.meshCount);
      expect(r.drawCalls, `${item.id} rough drawCalls <= film`).toBeLessThanOrEqual(f.drawCalls);
      expect(r.triangles, `${item.id} rough triangles <= film`).toBeLessThanOrEqual(f.triangles);
      expect(r.vertices, `${item.id} rough vertices <= film`).toBeLessThanOrEqual(f.vertices);
      // B605, B656: joined, not thinned. The triangles of a thing on the rough tier are the film tier's, but for the
      // three kinds cut on the rough tier only (the lead's B851, 2), whose two counts are held by name.
      const cut = ({ firecrackers: [704, 992], boombox: [716, 960], ball: [720, 816] } as Record<string, [number, number]>)[item.id];
      if (cut) {
        expect(r.triangles, `${item.id} rough triangles`).toBe(cut[0]);
        expect(f.triangles, `${item.id} film triangles`).toBe(cut[1]);
      } else {
        expect(r.triangles, `${item.id} rough triangles = film`).toBe(f.triangles);
      }
    }
    // B605, B656: the eighteen together are fewer shapes on the rough tier than on the film tier.
    expect(rough.totalProps.meshCount).toBeLessThan(film.totalProps.meshCount);

    // Aggregate 18-prop rough <= film
    expect(rough.totalProps.meshCount).toBeLessThanOrEqual(film.totalProps.meshCount);
    expect(rough.totalProps.drawCalls).toBeLessThanOrEqual(film.totalProps.drawCalls);
    expect(rough.totalProps.triangles).toBeLessThanOrEqual(film.totalProps.triangles);
    expect(rough.totalProps.vertices).toBeLessThanOrEqual(film.totalProps.vertices);

    // House Card rough <= film (and strictly lower canvas texel count & anisotropy)
    expect(rough.card.triangles).toBeLessThanOrEqual(film.card.triangles);
    expect(rough.card.vertices).toBeLessThanOrEqual(film.card.vertices);
    expect(rough.card.drawCalls).toBeLessThanOrEqual(film.card.drawCalls);
    expect(rough.cardCanvasPx[0] * rough.cardCanvasPx[1]).toBeLessThan(film.cardCanvasPx[0] * film.cardCanvasPx[1]);
    expect(rough.cardAnisotropy).toBeLessThanOrEqual(film.cardAnisotropy);
  });

  it("audits standalone buildShopPropMesh() outputs and ?shopbench=1 tray materials for PBR bounds, zero emissive, and shadow flags", () => {
    withMockDocumentCanvas(() => {
      // Standalone buildShopPropMesh for all 18 catalog items
      for (const item of SHOP_ITEMS) {
        const prop = buildShopPropMesh(item.id);
        prop.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          expect(mesh.castShadow, `standalone:${item.id} castShadow`).toBe(true);
          expect(mesh.receiveShadow, `standalone:${item.id} receiveShadow`).toBe(true);
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m, mi) => {
            assertPbrMaterialBounds(m, `standalone:${item.id}:mat[${mi}]`);
            assertTextureColorSpaces(m as THREE.MeshStandardMaterial, `standalone:${item.id}:mat[${mi}]`);
            assertLampZeroEmissiveDiscipline(m, `standalone:${item.id}:mat[${mi}]`);
          });
        });
        disposeObject3D(prop);
      }

      // ?shopbench=1 tray & showcase groups
      const origWindow = globalThis.window;
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        writable: true,
        value: { location: { search: "?shopbench=1" } },
      });
      try {
        const stage = makeStage("film");
        const drawer = buildShopScene(stage, makeCtx(), {
          createCanvas: (w, h) => makeMockCanvas(w, h),
        });
        const benchProps = drawer.group.getObjectByName("shop.bench.props");
        expect(benchProps).toBeDefined();
        benchProps!.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          expect(mesh.receiveShadow, `bench:${mesh.name || mesh.parent?.name} receiveShadow`).toBe(true);
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m, mi) => {
            assertPbrMaterialBounds(m, `bench:${mesh.name || mesh.parent?.name}:mat[${mi}]`);
            assertTextureColorSpaces(m as THREE.MeshStandardMaterial, `bench:${mesh.name || mesh.parent?.name}:mat[${mi}]`);
            assertLampZeroEmissiveDiscipline(m, `bench:${mesh.name || mesh.parent?.name}:mat[${mi}]`);
          });
        });
        drawer.dispose();
      } finally {
        if (origWindow === undefined) {
          Reflect.deleteProperty(globalThis, "window");
        } else {
          Object.defineProperty(globalThis, "window", {
            configurable: true,
            writable: true,
            value: origWindow,
          });
        }
      }
    });
  });
});
