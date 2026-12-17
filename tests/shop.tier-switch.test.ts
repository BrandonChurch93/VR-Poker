// B1953 (the lead, Dec 6, 2026): the lifted buy card gives a share of its own picture as light (CARD_OWN_LIGHT in
// src/shop/draw3d.ts), on the material, where this file reads it. The row named below is reworded to what it is
// for: no light of the card's own with the lamp out, and none where the card lies on the felt. It read the letter
// of the material before (emissive colour 0, no emissiveMap). Seen failing first on a tree that gave the light at
// lamp 0 and lying. Row: "produces identical ?lamp=0 and lampLevel = 0, 0.5, 1 material & lighting responses before and after every film <-> rough tier switch".
import * as THREE from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type Stage, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import {
  resolveSoundPlacement,
  SHOP_ITEMS,
  shopSystem,
  type ShopItemId,
} from "../src/shop";
import {
  buildShopScene as buildShopSceneAlone,
  CARD_OWN_LIGHT,
  cardOwnLight,
  getHouseCardLayout,
  houseCardUvToWorldPoint,
} from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { ROUGH_THINGS_ONE_SHADOW_SHAPE, SHADOW_SHAPE_NAME, STILL_SHAPE_NAME } from "../src/shop/roughthing";
import { buildLights, liveStrengths, SEAT_NAMES } from "../src/world";
import { drawnCountOf, modelNameOf, SHOP_DRAWN_ITEMS, tableStandIn, withTable, picturesOf, PICTURES_WITH_ALL_BOUGHT, picturesWithAllBought } from "./shop.things-helper";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself). Of the eighteen
// things on the menu the shop draws a model for each thing of all eighteen (B421, point 3; it was eleven).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));
const DRAWN_ITEMS = SHOP_ITEMS.filter((item) => SHOP_DRAWN_ITEMS.includes(item.id));
// B421, point 3: a model for each thing of each of the eighteen (two dice, three darts), 21; the counts below
// were of eleven models, one for each item the shop drew, and the models were kept under the item's id.
const DRAWN_MODELS = drawnCountOf(DRAWN_ITEMS.map((item) => ({ item: item.id })));

const TIER_CYCLE: readonly Stage["tier"][] = ["film", "rough", "film", "rough"] as const;

const makeMockCanvas = (width = 256, height = 160): HTMLCanvasElement => {
  const ctx2d = {
    fillStyle: "",
    strokeStyle: "",
    globalAlpha: 1,
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "",
    textAlign: "left",
    textBaseline: "middle",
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

interface MockCanvasEnv {
  canvasCreateCount: () => number;
  restore: () => void;
}

const installMockDocumentCanvas = (): MockCanvasEnv => {
  const origDocument = globalThis.document;
  let created = 0;
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    writable: true,
    value: {
      createElement: (tag: string) => {
        if (tag === "canvas") {
          created += 1;
          return makeMockCanvas(256, 160);
        }
        return null;
      },
    },
  });
  return {
    canvasCreateCount: () => created,
    restore: () => {
      if (origDocument === undefined) {
        Reflect.deleteProperty(globalThis, "document");
      } else {
        Object.defineProperty(globalThis, "document", {
          configurable: true,
          writable: true,
          value: origDocument,
        });
      }
    },
  };
};

interface ResourceSnapshot {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
}

const collectResources = (root: THREE.Object3D): ResourceSnapshot => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const r = obj as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (r.geometry) geometries.add(r.geometry);
    if (!r.material) return;
    const mats = Array.isArray(r.material) ? r.material : [r.material];
    for (const m of mats) {
      if (!m) continue;
      materials.add(m);
      for (const value of Object.values(m)) {
        if (value && typeof value === "object" && (value as THREE.Texture).isTexture) {
          textures.add(value as THREE.Texture);
        }
      }
    }
  });

  return { geometries, materials, textures };
};

interface DisposeTracker {
  geoCounts: Map<THREE.BufferGeometry, number>;
  matCounts: Map<THREE.Material, number>;
  texCounts: Map<THREE.Texture, number>;
  totalDisposals: () => number;
  restore: () => void;
}

const trackDisposals = (): DisposeTracker => {
  const geoCounts = new Map<THREE.BufferGeometry, number>();
  const matCounts = new Map<THREE.Material, number>();
  const texCounts = new Map<THREE.Texture, number>();

  const origGeo = THREE.BufferGeometry.prototype.dispose;
  const origMat = THREE.Material.prototype.dispose;
  const origTex = THREE.Texture.prototype.dispose;

  const geoSpy = vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (
    this: THREE.BufferGeometry,
  ) {
    geoCounts.set(this, (geoCounts.get(this) ?? 0) + 1);
    return origGeo.call(this);
  });
  const matSpy = vi.spyOn(THREE.Material.prototype, "dispose").mockImplementation(function (
    this: THREE.Material,
  ) {
    matCounts.set(this, (matCounts.get(this) ?? 0) + 1);
    return origMat.call(this);
  });
  const texSpy = vi.spyOn(THREE.Texture.prototype, "dispose").mockImplementation(function (
    this: THREE.Texture,
  ) {
    texCounts.set(this, (texCounts.get(this) ?? 0) + 1);
    return origTex.call(this);
  });

  return {
    geoCounts,
    matCounts,
    texCounts,
    totalDisposals: () => {
      let sum = 0;
      for (const n of geoCounts.values()) sum += n;
      for (const n of matCounts.values()) sum += n;
      for (const n of texCounts.values()) sum += n;
      return sum;
    },
    restore: () => {
      geoSpy.mockRestore();
      matSpy.mockRestore();
      texSpy.mockRestore();
    },
  };
};

const makeStage = (tier: Stage["tier"]): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  root.name = "stage.root";
  scene.add(root);
  return {
    scene,
    root,
    tier,
    standIn: vi.fn(),
  } as unknown as Stage;
};

const makeCtx = (): Ctx => ({ config }) as unknown as Ctx;

const makeFrame = (tier: Stage["tier"], frame = 0): FrameInfo => ({
  tick: frame,
  shutter: 0,
  next: null,
  frame,
  seed: config.seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const emptyInputs = (presses: string[] = []): Inputs =>
  ({
    presses,
  }) as unknown as Inputs;

const makeWorldWithAll18Props = (opts?: {
  heldBy?: "left" | "right" | null;
  lampLevel?: number;
}): World => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  const level = opts?.lampLevel ?? 1;
  w.room.lamp.level = level;
  w.room.lamp.on = level > 0;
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
  // The bought things themselves, made as the table's system makes them (this list was hand-made rows of kind
  // = the menu's name at the shop's old fixed places until the kinds had rows of their own).
  tableStandIn(w);
  return w;
};

interface TransformSnapshot {
  readonly position: readonly [number, number, number];
  readonly quaternion: readonly [number, number, number, number];
  readonly scale: readonly [number, number, number];
  readonly matrixWorld: readonly number[];
  readonly boxMin: readonly [number, number, number];
  readonly boxMax: readonly [number, number, number];
}

const snapshotObjectTransform = (obj: THREE.Object3D): TransformSnapshot => {
  obj.updateMatrixWorld(true);
  // The box of the corners themselves (`precise`). Since B605 and B656 a bought thing is one shape on the rough
  // tier and several on the film tier, and the loose box (a box around each shape's own box, turned with it) is
  // not the same for one shape as for several when the thing is turned: a dart's differed by 5.3 mm. The corners
  // are where they were, and their box is held to the same 1e-10 across the tiers.
  const box = new THREE.Box3().setFromObject(obj, true);
  return {
    position: [obj.position.x, obj.position.y, obj.position.z],
    quaternion: [obj.quaternion.x, obj.quaternion.y, obj.quaternion.z, obj.quaternion.w],
    scale: [obj.scale.x, obj.scale.y, obj.scale.z],
    matrixWorld: Array.from(obj.matrixWorld.elements),
    boxMin: [box.min.x, box.min.y, box.min.z],
    boxMax: [box.max.x, box.max.y, box.max.z],
  };
};

const expectTransformParity = (
  actual: TransformSnapshot,
  expected: TransformSnapshot,
  label: string,
): void => {
  for (let i = 0; i < 3; i++) {
    expect(actual.position[i], `${label}.position[${i}]`).toBeCloseTo(expected.position[i], 10);
    expect(actual.scale[i], `${label}.scale[${i}]`).toBeCloseTo(expected.scale[i], 10);
    expect(actual.boxMin[i], `${label}.boxMin[${i}]`).toBeCloseTo(expected.boxMin[i], 10);
    expect(actual.boxMax[i], `${label}.boxMax[${i}]`).toBeCloseTo(expected.boxMax[i], 10);
  }
  for (let i = 0; i < 4; i++) {
    expect(actual.quaternion[i], `${label}.quaternion[${i}]`).toBeCloseTo(expected.quaternion[i], 10);
  }
  for (let i = 0; i < 16; i++) {
    expect(actual.matrixWorld[i], `${label}.matrixWorld[${i}]`).toBeCloseTo(expected.matrixWorld[i], 10);
  }
};

interface MaterialResponseEntry {
  readonly meshPath: string;
  readonly materialIndex: number;
  readonly type: string;
  readonly colorHex: number;
  readonly roughness: number;
  readonly metalness: number;
  readonly emissiveHex: number;
  readonly emissiveIntensity: number;
  readonly hasEmissiveMap: boolean;
  readonly transparent: boolean;
  readonly opacity: number;
  readonly side: THREE.Side;
  readonly vertexColors: boolean;
  readonly toneMapped: boolean;
  readonly hasMap: boolean;
  readonly mapColorSpace: string | null;
}

/** The shop's one shadow shape: on the film tier there is none; on the rough tier, where there is one, it puts nothing in the frame. */
const shadowShapeWritesNothing = (root: THREE.Object3D, tier: string, label: string): void => {
  const shape = root.getObjectByName(SHADOW_SHAPE_NAME) as THREE.Mesh | undefined;
  if (tier !== "rough" || ROUGH_THINGS_ONE_SHADOW_SHAPE === "off") {
    expect(shape, `${label}: no one shadow shape`).toBeUndefined();
    return;
  }
  if (!shape) return; // none of the things rests in this draw (held in a hand)
  const m = shape.material as THREE.Material;
  expect(Array.isArray(shape.material), `${label}: one material`).toBe(false);
  expect(m.colorWrite, `${label}: the shadow shape writes no colour`).toBe(false);
  expect(m.depthWrite, `${label}: the shadow shape writes no depth`).toBe(false);
  expect(shape.receiveShadow, `${label}: the shadow shape takes no shadow`).toBe(false);
};

/**
 * The flare's pieces in one shape (the trial of one shape for the flare, 1d7c6b801): they were sprites, which were
 * never in this list (a sprite is no mesh); as one shape they are a mesh with a material of the shop's own, lit by
 * nothing. It is not in the list, as before; what it is, is held here wherever the list is read.
 */
const FLARE_PIECES_NAME = "shop.flare.pieces";
/** The used things' pieces (src/shop/uses3d.ts, Dec 15, 2026): the second shape made as the flare's is, held to the same words. */
const USES_PIECES_NAME = "shop.uses.pieces";
const flarePiecesAreLitByNothing = (root: THREE.Object3D, label: string): void => {
  for (const name of [FLARE_PIECES_NAME, USES_PIECES_NAME]) piecesAreLitByNothing(root, name, `${label} ${name}`);
};
const piecesAreLitByNothing = (root: THREE.Object3D, name: string, label: string): void => {
  const shape = root.getObjectByName(name) as THREE.Mesh | undefined;
  if (!shape) return; // no flare made in this draw
  const m = shape.material as THREE.ShaderMaterial;
  expect(Array.isArray(shape.material), `${label}: one material`).toBe(false);
  expect(m.isShaderMaterial, `${label}: the flare's pieces have the shop's own material`).toBe(true);
  expect(m.lights, `${label}: the flare's pieces take no light`).toBe(false);
  expect(m.fog, `${label}: the flare's pieces take no fog`).toBe(false);
  expect(m.depthWrite, `${label}: the flare's pieces write no depth`).toBe(false);
  expect(shape.castShadow || shape.receiveShadow, `${label}: the flare's pieces cast and take no shadow`).toBe(false);
};

const snapshotMaterials = (root: THREE.Object3D): MaterialResponseEntry[] => {
  const entries: MaterialResponseEntry[] = [];
  let meshIdx = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    // The shop's one shadow shape (the lead's B803) is no lit material: it writes no colour and no depth in the
    // frame, which the test holds where it reads these (`shadowShapeWritesNothing`); it is not in this list.
    if (mesh.name === SHADOW_SHAPE_NAME) return;
    if (mesh.name === FLARE_PIECES_NAME || mesh.name === USES_PIECES_NAME) return;
    const meshPath = `${mesh.parent?.name ?? "root"}/${mesh.name || `mesh#${meshIdx}`}`;
    meshIdx += 1;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m, materialIndex) => {
      const std = m as THREE.MeshStandardMaterial;
      entries.push({
        meshPath,
        materialIndex,
        type: std.type,
        colorHex: std.color.getHex(),
        roughness: std.roughness,
        metalness: std.metalness,
        emissiveHex: std.emissive.getHex(),
        emissiveIntensity: std.emissiveIntensity,
        hasEmissiveMap: std.emissiveMap !== null,
        transparent: std.transparent,
        opacity: std.opacity,
        side: std.side,
        vertexColors: std.vertexColors,
        toneMapped: std.toneMapped,
        hasMap: std.map !== null,
        mapColorSpace: std.map ? std.map.colorSpace : null,
      });
    });
  });
  return entries;
};

describe("Shop Pass 28: 4-cycle film <-> rough tier-switch rebuild, GPU disposal & spatial anchor parity", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("disposes 100% of geometries, materials, and canvas textures, detaches all scene children, is double-dispose idempotent, and allocates 0 GPU resources on post-dispose draw() across 4 film -> rough -> film -> rough cycles", () => {
    const canvasEnv = installMockDocumentCanvas();
    const tracker = trackDisposals();

    try {
      // Shared stage whose tier toggles film -> rough -> film -> rough
      const stage = makeStage("film");
      const standIn = new THREE.Mesh(
        new THREE.BoxGeometry(0.19, 0.002, 0.125),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
      );
      standIn.name = "every house_card";
      stage.root.add(standIn);

      const openState: HouseCardState = {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
      };
      const detailState: HouseCardState = {
        open: true,
        pickedUpTonight: true,
        category: "Bad ideas",
        view: "detail",
        selectedItemId: "flare",
        detailFocus: "buy",
      };

      for (let cycle = 0; cycle < TIER_CYCLE.length; cycle++) {
        const tier = TIER_CYCLE[cycle];
        (stage as { tier: Stage["tier"] }).tier = tier;
        const frame = makeFrame(tier, cycle);
        const drawer = buildShopScene(stage, makeCtx());

        // Verify tier-specific House Card canvas texture dimensions & anisotropy
        const cardMat = drawer.cardMesh.material as THREE.MeshStandardMaterial;
        const faceTex = cardMat.map as THREE.CanvasTexture;
        expect(faceTex, `cycle ${cycle} (${tier}) card face texture`).toBeInstanceOf(THREE.CanvasTexture);
        expect(faceTex.anisotropy).toBe(tier === "rough" ? 2 : 8);
        const faceCanvas = faceTex.image as HTMLCanvasElement;
        expect(faceCanvas.width).toBe(tier === "rough" ? 512 : 1024);

        // Draw with all 18 props active and House Card open on felt, then held in hand
        const worldOpen = makeWorldWithAll18Props({ heldBy: null });
        drawer.draw(worldOpen, frame, openState, 250);
        expect(drawer.activePropsGroup.children.length).toBe(DRAWN_MODELS);
        expect(standIn.visible).toBe(false);

        const worldHeld = makeWorldWithAll18Props({ heldBy: cycle % 2 === 0 ? "left" : "right" });
        drawer.draw(worldHeld, frame, detailState, 250);
        expect(drawer.activePropsGroup.children.length).toBe(DRAWN_MODELS);

        // Snapshot 100% of live GPU resources owned by this cycle's shop scene
        const snap = collectResources(drawer.group);
        expect(snap.geometries.size).toBeGreaterThanOrEqual(19);
        expect(snap.materials.size).toBeGreaterThanOrEqual(20);
        // By name (the lead's ruling B359, point 2: no count moves without its names): the house card's face, the
        // labels of the two models the shop draws that wear one (tonic, extinguisher), and the 2 pictures of the
        // flare's pieces (src/shop/flare3d.ts: its soft spot and its smoke), which are in the scene from the build
        // on so that striking a flare makes nothing new. The count was 8 while the shop also drew the whiskey
        // bottle, the beer and the dice, each with a label: those three are the table's models now (the lead's
        // ruling of Dec 4, 4:27 PM MT, point 7), so their three pictures are no longer the shop's. 8 - 3 = 5.
        // B421, point 3 (9:05 PM MT): every bought thing is the shop's to draw again, so the whiskey bottle's and
        // the beer's labels are back and the dice's picture too, once for each of the two dice (each die is a
        // model of its own now, at its own thing's place): thing.beer, thing.dice, thing.dice,
        // thing.whiskey_bottle. 5 + 4 = 9, the names in tests/shop.things-helper.ts.
        // B605, B656 (Dec 5): on the rough tier one picture more, by name: `shop.rough-table`, the shop's one small
        // picture of the roughness and metalness of the parts of its things, which are one shape each there. 9 on
        // the film tier, 10 on the rough. Step B of the one shape (B1562): 11 on the rough, the one more by name
        // `shop.things.still.faces`, the dice's faces as the one shape of the things at rest reads them. 12 on the
        // rough with `shop.things.still.labels`, that shape's labels: in the scene since Step B, seen by this count
        // since the material names them (src/shop/roughthing.ts makeStillShape).
        expect(picturesOf(drawer.group)).toEqual(picturesWithAllBought(tier));
        expect(snap.textures.size).toBe(picturesWithAllBought(tier).length);
        // B9631, named in the list by B10194 (Dec 17, 2026): one more on every tier, the kept prints' 1 px blank
        // (`shop.print.field.blank`, src/shop/printpicture3d.ts): 10 on the film tier, 13 on the rough.
        expect(PICTURES_WITH_ALL_BOUGHT.length).toBe(10);
        expect(picturesWithAllBought("rough")).toEqual([...PICTURES_WITH_ALL_BOUGHT.slice(0, 4), "shop.rough-table", "shop.things.still.faces", "shop.things.still.labels", ...PICTURES_WITH_ALL_BOUGHT.slice(4)]);
        expect([...snap.textures].map((t) => t.name).filter((n) => n.startsWith("shop.flare.")).sort()).toEqual(["shop.flare.smoke", "shop.flare.spot"]);

        // Teardown this cycle
        drawer.dispose();

        // 100% of geometries, materials, and textures disposed exactly once
        for (const g of snap.geometries) {
          expect(tracker.geoCounts.get(g), `cycle ${cycle} (${tier}) geometry dispose count`).toBe(1);
        }
        for (const m of snap.materials) {
          expect(tracker.matCounts.get(m), `cycle ${cycle} (${tier}) material dispose count`).toBe(1);
        }
        for (const t of snap.textures) {
          expect(tracker.texCounts.get(t), `cycle ${cycle} (${tier}) texture dispose count`).toBe(1);
        }

        // 100% of shop scene children detached and stand-in restored
        expect(stage.root.getObjectByName("shop.scene")).toBeUndefined();
        expect(stage.root.children).toEqual([standIn]);
        expect(standIn.visible).toBe(true);
        expect(drawer.group.parent).toBeNull();
        expect(drawer.group.children.length).toBe(0);
        expect(drawer.activePropsGroup.parent).toBeNull();
        expect(drawer.activePropsGroup.children.length).toBe(0);
        expect(drawer.cardMesh.parent).toBeNull();
        expect(drawer.cardMesh.visible).toBe(false);

        // Double-dispose (and triple-dispose) idempotency
        const disposalsAfterFirst = tracker.totalDisposals();
        expect(() => drawer.dispose()).not.toThrow();
        expect(() => drawer.dispose()).not.toThrow();
        expect(tracker.totalDisposals()).toBe(disposalsAfterFirst);

        // Post-dispose draw() & raycast calls allocate 0 GPU resources and throw 0 errors
        const canvasesBeforePostDraw = canvasEnv.canvasCreateCount();
        const redrawsBeforePostDraw = drawer.canvasRedrawCount;
        const raycaster = new THREE.Raycaster(
          new THREE.Vector3(0, 1.5, 0.24),
          new THREE.Vector3(0, -1, 0),
        );
        for (let i = 0; i < 4; i++) {
          expect(() => drawer.draw(worldOpen, frame, openState, 250)).not.toThrow();
          expect(() => drawer.draw(worldHeld, frame, detailState, 250)).not.toThrow();
          expect(drawer.hitTestRay(raycaster, openState)).toEqual({ kind: "none", hitMesh: false });
          expect(drawer.hoverFromRay(raycaster, { ...openState })).toEqual({ kind: "none", hitMesh: false });
        }
        expect(canvasEnv.canvasCreateCount()).toBe(canvasesBeforePostDraw);
        expect(drawer.canvasRedrawCount).toBe(redrawsBeforePostDraw);
        expect(tracker.totalDisposals()).toBe(disposalsAfterFirst);
        expect(stage.root.children).toEqual([standIn]);
        expect(drawer.group.children.length).toBe(0);
        expect(drawer.activePropsGroup.children.length).toBe(0);
      }

      // Clean up the test stand-in itself
      standIn.geometry.dispose();
      (standIn.material as THREE.Material).dispose();
    } finally {
      tracker.restore();
      canvasEnv.restore();
    }
  });

  it("rebuilds cleanly through shopSystem across 4 film -> rough -> film -> rough cycles, handles overlapping async builds, double-dispose, and post-dispose draw()", async () => {
    const canvasEnv = installMockDocumentCanvas();
    const tracker = trackDisposals();

    try {
      const sys = shopSystem({ config });
      const world = makeWorldWithAll18Props({ heldBy: "right" });
      const ctx = makeCtx();
      sys.init(world, ctx);
      sys.step(world, emptyInputs(["shop.card.pick"]), 1, ctx);
      // Restore all 18 bought props on world.shop.bought so every build spawns all 18 props
      world.shop.bought = SHOP_ITEMS.map((item, idx) => ({ uid: `bought.${idx + 1}`, item: item.id, tick: 10 + idx }));

      const stage = makeStage("film");
      let prevSnap: ResourceSnapshot | null = null;

      for (let cycle = 0; cycle < TIER_CYCLE.length; cycle++) {
        const tier = TIER_CYCLE[cycle];
        (stage as { tier: Stage["tier"] }).tier = tier;
        await sys.build!(stage, ctx);

        // Previous cycle's resources were 100% disposed on rebuild
        if (prevSnap) {
          for (const g of prevSnap.geometries) expect(tracker.geoCounts.get(g)).toBe(1);
          for (const m of prevSnap.materials) expect(tracker.matCounts.get(m)).toBe(1);
          for (const t of prevSnap.textures) expect(tracker.texCounts.get(t)).toBe(1);
        }

        // Only 1 active shop.scene attached to stage.root
        expect(stage.root.children.length).toBe(1);
        const shopGroup = stage.root.getObjectByName("shop.scene")!;
        expect(shopGroup).toBeDefined();

        tableStandIn(world);
        sys.draw!(world, makeFrame(tier, cycle));
        const activeProps = shopGroup.getObjectByName("shop.active.props") as THREE.Group;
        expect(activeProps.children.length).toBe(DRAWN_MODELS);

        prevSnap = collectResources(shopGroup);
        expect(picturesOf(shopGroup)).toEqual(picturesWithAllBought(tier));
        expect(prevSnap.textures.size).toBe(picturesWithAllBought(tier).length);
      }

      // Overlapping concurrent tier-switch builds (film superseded by rough) leak 0 resources
      const overlapStageA = makeStage("film");
      const overlapStageB = makeStage("rough");
      const buildA = sys.build!(overlapStageA, ctx);
      const buildB = sys.build!(overlapStageB, ctx);
      await Promise.all([buildA, buildB]);

      // Final cycle before overlap was disposed
      if (prevSnap) {
        for (const g of prevSnap.geometries) expect(tracker.geoCounts.get(g)).toBe(1);
        for (const m of prevSnap.materials) expect(tracker.matCounts.get(m)).toBe(1);
        for (const t of prevSnap.textures) expect(tracker.texCounts.get(t)).toBe(1);
      }
      expect(stage.root.children.length).toBe(0);
      expect(overlapStageA.root.children.length).toBe(0);
      expect(overlapStageB.root.children.length).toBe(1);

      sys.draw!(world, makeFrame("rough", 99));
      const finalSnap = collectResources(overlapStageB.root);
      expect(picturesOf(overlapStageB.root)).toEqual(picturesWithAllBought("rough"));
      expect(finalSnap.textures.size).toBe(picturesWithAllBought("rough").length);

      // Teardown + double-dispose + post-dispose draw()
      sys.dispose();
      for (const g of finalSnap.geometries) expect(tracker.geoCounts.get(g)).toBe(1);
      for (const m of finalSnap.materials) expect(tracker.matCounts.get(m)).toBe(1);
      for (const t of finalSnap.textures) expect(tracker.texCounts.get(t)).toBe(1);
      expect(overlapStageB.root.children.length).toBe(0);

      const disposalsAfterDispose = tracker.totalDisposals();
      const canvasesAfterDispose = canvasEnv.canvasCreateCount();
      expect(() => sys.dispose()).not.toThrow();
      expect(() => sys.draw!(world, makeFrame("rough", 100))).not.toThrow();
      expect(tracker.totalDisposals()).toBe(disposalsAfterDispose);
      expect(canvasEnv.canvasCreateCount()).toBe(canvasesAfterDispose);
      expect(overlapStageB.root.children.length).toBe(0);
    } finally {
      tracker.restore();
      canvasEnv.restore();
    }
  });

  it("maintains bit-for-bit identical spatial anchors (House Card felt/held transforms, raycast UV hit points, all 18 prop placements, and resolveSoundPlacement coordinates) across film <-> rough and all 4 rebuilds", async () => {
    const canvasEnv = installMockDocumentCanvas();

    try {
      const closedState: HouseCardState = {
        open: false,
        pickedUpTonight: false,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
      };
      const openGridState: HouseCardState = {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "grid",
        selectedItemId: null,
      };
      const openDetailState: HouseCardState = {
        open: true,
        pickedUpTonight: true,
        category: "Bad ideas",
        view: "detail",
        selectedItemId: "boombox",
        detailFocus: "buy",
      };

      const soundSources: readonly string[] = [
        "player.cheek",
        "player.shoulder",
        "seat:You",
        "house_card",
        "Sal",
        "Vince",
        "Donnie",
        "dartboard",
        "wall",
        "floor",
        ...SHOP_ITEMS.map((it) => it.id),
      ];

      interface AnchorSnapshot {
        cardClosed: TransformSnapshot;
        cardOpenFelt: TransformSnapshot;
        cardHeldLeft: TransformSnapshot;
        cardHeldRight: TransformSnapshot;
        props: Map<string, TransformSnapshot>;
        raycastHits: { press: string; worldPoint: [number, number, number] }[];
        soundPlacements: Map<string, { source: string | null; at: readonly [number, number, number] }>;
        emittedSoundCoords: readonly { id: string; source: string | null; at?: readonly [number, number, number] }[];
      }

      let baseline: AnchorSnapshot | null = null;
      const stage = makeStage("film");

      for (let cycle = 0; cycle < TIER_CYCLE.length; cycle++) {
        const tier = TIER_CYCLE[cycle];
        (stage as { tier: Stage["tier"] }).tier = tier;
        const frame = makeFrame(tier, cycle);
        const drawer = buildShopScene(stage, makeCtx());

        // 1. Closed on felt
        const worldFelt = makeWorldWithAll18Props({ heldBy: null });
        drawer.draw(worldFelt, frame, closedState, 250);
        const cardClosed = snapshotObjectTransform(drawer.cardMesh);

        // 2. Open on felt + all 18 prop placements
        drawer.draw(worldFelt, frame, openGridState, 250);
        const cardOpenFelt = snapshotObjectTransform(drawer.cardMesh);

        const props = new Map<string, TransformSnapshot>();
        expect(DRAWN_MODELS).toBe(21);
        expect(drawer.activePropsGroup.children.length).toBe(DRAWN_MODELS);
        for (const propObj of drawer.activePropsGroup.children) {
          expect(propObj.name).toBe(modelNameOf(propObj.userData.item as string));
          expect(props.has(propObj.userData.thing as string)).toBe(false);
          props.set(propObj.userData.thing as string, snapshotObjectTransform(propObj));
        }
        expect(props.size).toBe(DRAWN_MODELS);

        // 3. House Card 3D raycast UV hit parity on Grid + Detail layouts
        const raycastHits: { press: string; worldPoint: [number, number, number] }[] = [];
        const testLayoutHits = (state: HouseCardState): void => {
          drawer.draw(worldFelt, frame, state, 250);
          const layout = getHouseCardLayout(state, config);
          const cardNormal = new THREE.Vector3(0, 1, 0)
            .applyQuaternion(drawer.cardMesh.getWorldQuaternion(new THREE.Quaternion()))
            .normalize();
          for (const region of layout.regions) {
            const u = (region.uv[0] + region.uv[2]) * 0.5;
            const v = (region.uv[1] + region.uv[3]) * 0.5;
            const target = houseCardUvToWorldPoint(drawer.cardMesh, u, v);
            const origin = target.clone().addScaledVector(cardNormal, 0.25);
            const raycaster = new THREE.Raycaster(origin, cardNormal.clone().negate());
            const hit = drawer.hitTestRay(raycaster, state);
            expect(hit.hitMesh, `cycle ${cycle} (${tier}) hit ${region.press}`).toBe(true);
            expect(hit.press, `cycle ${cycle} (${tier}) press ${region.press}`).toBe(region.press);
            raycastHits.push({
              press: hit.press!,
              worldPoint: [hit.point!.x, hit.point!.y, hit.point!.z],
            });
          }
        };
        testLayoutHits(openGridState);
        testLayoutHits(openDetailState);

        // 4. Held in left & right hand
        const worldLeft = makeWorldWithAll18Props({ heldBy: "left" });
        drawer.draw(worldLeft, frame, openGridState, 250);
        const cardHeldLeft = snapshotObjectTransform(drawer.cardMesh);

        const worldRight = makeWorldWithAll18Props({ heldBy: "right" });
        drawer.draw(worldRight, frame, openGridState, 250);
        const cardHeldRight = snapshotObjectTransform(drawer.cardMesh);

        // 5. resolveSoundPlacement direct parity for every sound source
        const soundPlacements = new Map<string, { source: string | null; at: readonly [number, number, number] }>();
        for (const src of soundSources) {
          const resolved = resolveSoundPlacement(src, worldFelt, config);
          soundPlacements.set(src, { source: resolved.source, at: [...resolved.at] });
        }

        // 6. Live shopSystem sound event placement parity across rebuilds
        const sys = shopSystem({ config });
        const liveWorld = makeWorldWithAll18Props({ heldBy: null });
        const sysStage = makeStage(tier);
        const liveCtx = makeCtx();
        sys.init(liveWorld, liveCtx);
        await sys.build!(sysStage, liveCtx);
        sys.step(liveWorld, emptyInputs(["shop.card.pick", "shop.buy:lighter"]), 2, liveCtx);
        sys.draw!(liveWorld, frame);
        const emittedSoundCoords = liveWorld.sound.events.map((ev) => ({
          id: ev.id,
          source: ev.source,
          at: ev.at ? ([ev.at[0], ev.at[1], ev.at[2]] as const) : undefined,
        }));
        expect(emittedSoundCoords.length).toBeGreaterThan(0);
        sys.dispose();

        const current: AnchorSnapshot = {
          cardClosed,
          cardOpenFelt,
          cardHeldLeft,
          cardHeldRight,
          props,
          raycastHits,
          soundPlacements,
          emittedSoundCoords,
        };

        if (!baseline) {
          baseline = current;
        } else {
          expectTransformParity(current.cardClosed, baseline.cardClosed, `cycle${cycle}(${tier}).cardClosed`);
          expectTransformParity(current.cardOpenFelt, baseline.cardOpenFelt, `cycle${cycle}(${tier}).cardOpenFelt`);
          expectTransformParity(current.cardHeldLeft, baseline.cardHeldLeft, `cycle${cycle}(${tier}).cardHeldLeft`);
          expectTransformParity(current.cardHeldRight, baseline.cardHeldRight, `cycle${cycle}(${tier}).cardHeldRight`);

          expect([...current.props.keys()]).toEqual([...baseline.props.keys()]);
          for (const thingId of baseline.props.keys()) {
            expectTransformParity(
              current.props.get(thingId)!,
              baseline.props.get(thingId)!,
              `cycle${cycle}(${tier}).prop.${thingId}`,
            );
          }

          expect(current.raycastHits.length).toBe(baseline.raycastHits.length);
          for (let i = 0; i < baseline.raycastHits.length; i++) {
            expect(current.raycastHits[i].press).toBe(baseline.raycastHits[i].press);
            for (let k = 0; k < 3; k++) {
              expect(current.raycastHits[i].worldPoint[k]).toBeCloseTo(
                baseline.raycastHits[i].worldPoint[k],
                10,
              );
            }
          }

          for (const src of soundSources) {
            const act = current.soundPlacements.get(src)!;
            const exp = baseline.soundPlacements.get(src)!;
            expect(act.source, `cycle${cycle}(${tier}).sound.${src}.source`).toBe(exp.source);
            for (let k = 0; k < 3; k++) {
              expect(act.at[k], `cycle${cycle}(${tier}).sound.${src}.at[${k}]`).toBeCloseTo(exp.at[k], 10);
            }
          }

          expect(current.emittedSoundCoords).toEqual(baseline.emittedSoundCoords);
        }

        drawer.dispose();
      }
    } finally {
      canvasEnv.restore();
    }
  });

  it("produces identical ?lamp=0 and lampLevel = 0, 0.5, 1 material & lighting responses before and after every film <-> rough tier switch", () => {
    const canvasEnv = installMockDocumentCanvas();

    try {
      const lampLevels: readonly number[] = [0, 0.5, 1];
      const openState: HouseCardState = {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
      };

      interface LampLevelSnapshot {
        readonly lampIntensity: number;
        readonly lampCastShadow: boolean;
        readonly wideIntensity: number;
        readonly bounceIntensity: number;
        readonly neonIntensity: number;
        readonly fillIntensity: number;
        readonly menIntensities: Record<string, { top: number; fill: number }>;
        readonly materials: MaterialResponseEntry[];
      }

      const baselineByLamp = new Map<number, LampLevelSnapshot>();
      // The materials are held by tier (B605, B656, Dec 5): on the rough tier a bought thing is one shape with one
      // material, so its list of materials is not the film tier's. Held here: a tier's materials are the same
      // every time that tier comes round, and the materials of everything that is not a bought thing are the same
      // on both tiers. That the one shape carries the film shapes' colour, roughness and metalness triangle for
      // triangle is held by tests/shop.roughthing.test.ts.
      const materialsByTierAndLamp = new Map<string, MaterialResponseEntry[]>();
      // The one still shape (the lead's B930, point 7, Dec 5) is a bought thing's shape too: on the rough tier it
      // draws the joined shapes of the resting plain things as one, with their material's numbers, and is not
      // built on the film tier. It is left out here with them and by its name only; its material goes through
      // the strict checks below like every other, and that its numbers are the joined shape's is held by
      // tests/shop.onestill.test.ts.
      const notOfThings = (list: readonly MaterialResponseEntry[]): MaterialResponseEntry[] =>
        list
          .filter((e) => !/^shop\.(prop|thing)\./.test(e.meshPath) && !e.meshPath.endsWith(`/${STILL_SHAPE_NAME}`))
          .map((e) => ({ ...e, meshPath: e.meshPath.replace(/mesh#\d+/, "mesh") }));
      const stage = makeStage("film");
      const lights = buildLights(stage.root, [1.2, 2.0, -1.9]);

      for (let cycle = 0; cycle < TIER_CYCLE.length; cycle++) {
        const tier = TIER_CYCLE[cycle];
        (stage as { tier: Stage["tier"] }).tier = tier;
        const frame = makeFrame(tier, cycle);
        const drawer = buildShopScene(stage, makeCtx());

        for (const lampLevel of lampLevels) {
          lights.set({ lamp: lampLevel, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] }, frame);
          const world = makeWorldWithAll18Props({ heldBy: cycle % 2 === 0 ? null : "left", lampLevel });
          drawer.draw(world, frame, openState, 250);

          // Zero rogue lights injected by shop scene
          const rogueLights: string[] = [];
          drawer.group.traverse((obj) => {
            if ((obj as THREE.Light).isLight) rogueLights.push(obj.name || obj.type);
          });
          expect(rogueLights, `cycle ${cycle} (${tier}) lamp=${lampLevel} rogue lights`).toEqual([]);

          const seen = snapshotMaterials(drawer.group);
          // B1953: the house card's own light. None with the lamp out and none where the card lies on the felt;
          // in the hand with the lamp on it is the rule's own number for the card's height and the lamp's level,
          // and no more than the whole. Read here, by itself; the lists compared below carry the card with that
          // one number left out, since the card lies in two of the four cycles and is held in the other two.
          const held = cycle % 2 !== 0;
          const cards = seen.filter((e) => e.meshPath.endsWith("/shop.house-card.lit"));
          expect(cards, `cycle ${cycle} (${tier}) lamp=${lampLevel}: the house card's one material`).toHaveLength(1);
          const overFelt = drawer.cardMesh.position.y - TABLE.feltY;
          if (lampLevel === 0 || !held) expect(cards[0].emissiveIntensity, `cycle ${cycle} (${tier}) lamp=${lampLevel} held=${held}: the card gives light of its own`).toBe(0);
          else {
            expect(cards[0].emissiveIntensity).toBeCloseTo(cardOwnLight(overFelt, lampLevel), 12);
            expect(cards[0].emissiveIntensity).toBeLessThanOrEqual(CARD_OWN_LIGHT * lampLevel);
          }
          expect(cards[0].hasEmissiveMap, "the map of the card's own light is its own picture").toBe(cards[0].hasMap);
          const materials = seen.map((e) => (e === cards[0] ? { ...e, emissiveIntensity: 0 } : e));
          expect(materials.length).toBeGreaterThan(20);
          shadowShapeWritesNothing(stage.scene, tier, `cycle ${cycle} (${tier}) lamp=${lampLevel}`);
          flarePiecesAreLitByNothing(stage.scene, `cycle ${cycle} (${tier}) lamp=${lampLevel}`);

          // Strict PBR + ?lamp=0 emissive discipline on every mesh material
          for (const entry of materials) {
            expect(entry.type, `${entry.meshPath} must be MeshStandardMaterial`).toBe("MeshStandardMaterial");
            if (entry.meshPath.endsWith("/shop.house-card.lit")) {
              expect(entry.emissiveIntensity, `${entry.meshPath}: read above (B1953)`).toBe(0);
            } else {
              expect(entry.emissiveHex, `${entry.meshPath} emissive must be 0x000000`).toBe(0x000000);
              expect(entry.hasEmissiveMap, `${entry.meshPath} emissiveMap must be null`).toBe(false);
            }
            expect(entry.toneMapped, `${entry.meshPath} must remain toneMapped`).toBe(true);
            if (entry.hasMap) {
              expect(entry.mapColorSpace, `${entry.meshPath} map colorSpace`).toBe(THREE.SRGBColorSpace);
            }
          }

          const bounce = lights.group.getObjectByName("world.light.lamp-bounce") as THREE.Light;
          const fill = lights.group.getObjectByName("world.light.fill") as THREE.Light;
          const expectedStrengths = liveStrengths({ lamp: lampLevel, neon: 1 });

          expect(lights.lamp.intensity).toBeCloseTo(expectedStrengths.lamp, 12);
          expect(lights.lamp.castShadow).toBe(lampLevel > 0);
          expect(lights.wide.intensity).toBeCloseTo(expectedStrengths.wide, 12);
          expect(bounce.intensity).toBeCloseTo(expectedStrengths.bounce, 12);

          const menIntensities: Record<string, { top: number; fill: number }> = {};
          for (const seat of SEAT_NAMES) {
            menIntensities[seat] = {
              top: lights.men[seat].top.intensity,
              fill: lights.men[seat].fill.intensity,
            };
            if (lampLevel === 0) {
              expect(lights.men[seat].top.intensity).toBe(0);
              expect(lights.men[seat].fill.intensity).toBe(0);
            } else {
              expect(lights.men[seat].top.intensity).toBeGreaterThan(0);
              expect(lights.men[seat].fill.intensity).toBeGreaterThan(0);
            }
          }

          const current: LampLevelSnapshot = {
            lampIntensity: lights.lamp.intensity,
            lampCastShadow: lights.lamp.castShadow,
            wideIntensity: lights.wide.intensity,
            bounceIntensity: bounce.intensity,
            neonIntensity: lights.neon.intensity,
            fillIntensity: fill.intensity,
            menIntensities,
            materials,
          };

          const base = baselineByLamp.get(lampLevel);
          if (!base) {
            baselineByLamp.set(lampLevel, current);
          } else {
            expect(current.lampIntensity).toBeCloseTo(base.lampIntensity, 12);
            expect(current.lampCastShadow).toBe(base.lampCastShadow);
            expect(current.wideIntensity).toBeCloseTo(base.wideIntensity, 12);
            expect(current.bounceIntensity).toBeCloseTo(base.bounceIntensity, 12);
            expect(current.neonIntensity).toBeCloseTo(base.neonIntensity, 12);
            expect(current.fillIntensity).toBeCloseTo(base.fillIntensity, 12);
            expect(current.menIntensities).toEqual(base.menIntensities);
            expect(notOfThings(current.materials)).toEqual(notOfThings(base.materials));
            expect(notOfThings(current.materials).length).toBeGreaterThanOrEqual(1);
          }
          const sameTier = materialsByTierAndLamp.get(`${tier}|${lampLevel}`);
          if (!sameTier) materialsByTierAndLamp.set(`${tier}|${lampLevel}`, materials);
          else expect(materials, `cycle ${cycle} (${tier}) lamp=${lampLevel}: the tier's materials as on its first time round`).toEqual(sameTier);
          // each tier comes round twice in the four cycles
          if (cycle === TIER_CYCLE.length - 1) expect(materialsByTierAndLamp.size).toBe(2 * lampLevels.length);
        }

        drawer.dispose();
        // Lights group remains intact on stage.root while shop.scene is completely detached
        expect(stage.root.getObjectByName("shop.scene")).toBeUndefined();
        expect(stage.root.children).toEqual([lights.group]);
      }
    } finally {
      canvasEnv.restore();
    }
  });
});
