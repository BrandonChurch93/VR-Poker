import * as THREE from "three";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import {
  emptyWorld,
  type Ctx,
  type FrameInfo,
  type Inputs,
  type Stage,
  type World,
} from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { SEATS, TABLE } from "../src/scenes/table/layout";
import {
  REACH_UNDER_SECONDS,
  secondsToTicks,
  SHOP_CATEGORIES,
  SHOP_ITEMS,
  shopSystem,
  SLIDE_ACROSS_SECONDS,
} from "../src/shop";
import {
  buildShopScene as buildShopSceneAlone,
  getHouseCardLayout,
  houseCardUvToWorldPoint,
} from "../src/shop/draw3d";
import { createHouseCardState, type HouseCardState } from "../src/shop/menu";
import { SHOWCASE_PROP_IDS } from "../src/shop/props3d";
import { drawnCountOf, heldInStillShape, modelsNotDrawn, tableStandIn, withTable } from "./shop.things-helper";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself). Of the eighteen
// things on the menu the shop draws a model for each thing of all eighteen (B421, point 3; it was eleven).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));
const DRAWN_OF_18 = drawnCountOf(SHOP_ITEMS.map((item) => ({ item: item.id })));

type ShopTier = Stage["tier"];
const TIERS: readonly ShopTier[] = ["film", "rough"] as const;

const makeMockCanvas = (width = 256, height = 160): HTMLCanvasElement => {
  const noop = () => {};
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
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    arc: noop,
    ellipse: noop,
    fill: noop,
    stroke: noop,
    fillRect: noop,
    strokeRect: noop,
    fillText: noop,
    strokeText: noop,
    measureText: (text: string) => ({ width: text.length * 14 }),
  };
  return {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;
};

const makeStage = (tier: ShopTier): Stage => {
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

const makeFrame = (n = 0): FrameInfo =>
  ({
    frame: n,
    dt: 1 / 60,
    t: n / 60,
    diagnostic: "none",
  }) as unknown as FrameInfo;

const makeInputs = (presses: string[] = []): Inputs =>
  ({
    presses,
  }) as unknown as Inputs;

const makeWorldWithHouseCard = (
  heldBy: "left" | "right" | null = null,
  mountAll18Props = false,
): World => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  const leftRest = restPose("left", config);
  const rightRest = restPose("right", config);
  w.hands.left.wrist.p = [...leftRest.p];
  w.hands.right.wrist.p = [...rightRest.p];
  w.things.list.push({
    id: "house_card_0",
    kind: "house_card",
    where: "table",
    heldBy,
    p: [0.06, TABLE.feltY + 0.0008, 0.27],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    owner: "You",
    data: {},
  });
  if (mountAll18Props) {
    w.shop.bought = SHOWCASE_PROP_IDS.map((item, idx) => ({ uid: `bought.${idx + 1}`, item, tick: 10 + idx }));
  }
  return w;
};

const collectMeshes = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) out.push(mesh);
  });
  return out;
};

const countDrawCalls = (root: THREE.Object3D): number => {
  let calls = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    if (Array.isArray(mesh.material)) {
      const groupCount = mesh.geometry?.groups?.length ?? 0;
      calls += Math.max(1, groupCount || mesh.material.length);
    } else {
      calls += 1;
    }
  });
  return calls;
};

const isPointInsideClipVolume = (
  p: THREE.Vector3,
  projScreen: THREE.Matrix4,
  out: THREE.Vector3,
): boolean => {
  out.copy(p).applyMatrix4(projScreen);
  return (
    Number.isFinite(out.x) &&
    Number.isFinite(out.y) &&
    Number.isFinite(out.z) &&
    out.x >= -1 &&
    out.x <= 1 &&
    out.y >= -1 &&
    out.y <= 1 &&
    out.z >= -1 &&
    out.z <= 1
  );
};

const makeFrontFaceRaycaster = (
  cardMesh: THREE.Mesh,
  u: number,
  v: number,
  distance = 0.25,
): THREE.Raycaster => {
  cardMesh.updateMatrixWorld(true);
  const target = houseCardUvToWorldPoint(cardMesh, u, v);
  const normal = new THREE.Vector3(0, 1, 0)
    .transformDirection(cardMesh.matrixWorld)
    .normalize();
  const origin = target.clone().addScaledVector(normal, distance);
  const dir = target.clone().sub(origin).normalize();
  return new THREE.Raycaster(origin, dir);
};

interface GpuAllocationTracker {
  readonly allocatedSinceStart: () => {
    readonly geometries: number;
    readonly materials: number;
    readonly textures: number;
  };
  readonly disposedSinceStart: () => {
    readonly geometries: number;
    readonly materials: number;
    readonly textures: number;
  };
  readonly restore: () => void;
}

const startGpuTracker = (): GpuAllocationTracker => {
  const sentinelGeos = new Set<THREE.BufferGeometry>();
  const sentinelMats = new Set<THREE.Material>();
  const sentinelTexs = new Set<THREE.Texture>();

  const nextSentinelIds = () => {
    const g = new THREE.BufferGeometry();
    const m = new THREE.MeshStandardMaterial();
    const t = new THREE.Texture();
    sentinelGeos.add(g);
    sentinelMats.add(m);
    sentinelTexs.add(t);
    const ids = {
      geoId: g.id,
      matId: (m as unknown as { id: number }).id,
      texId: t.id,
    };
    g.dispose();
    m.dispose();
    t.dispose();
    return ids;
  };

  const geoDisposed = new Set<THREE.BufferGeometry>();
  const matDisposed = new Set<THREE.Material>();
  const texDisposed = new Set<THREE.Texture>();

  const start = nextSentinelIds();

  const origGeoDispose = THREE.BufferGeometry.prototype.dispose;
  const origMatDispose = THREE.Material.prototype.dispose;
  const origTexDispose = THREE.Texture.prototype.dispose;

  const geoSpy = vi
    .spyOn(THREE.BufferGeometry.prototype, "dispose")
    .mockImplementation(function (this: THREE.BufferGeometry) {
      if (!sentinelGeos.has(this)) geoDisposed.add(this);
      return origGeoDispose.call(this);
    });
  const matSpy = vi
    .spyOn(THREE.Material.prototype, "dispose")
    .mockImplementation(function (this: THREE.Material) {
      if (!sentinelMats.has(this)) matDisposed.add(this);
      return origMatDispose.call(this);
    });
  const texSpy = vi
    .spyOn(THREE.Texture.prototype, "dispose")
    .mockImplementation(function (this: THREE.Texture) {
      if (!sentinelTexs.has(this)) texDisposed.add(this);
      return origTexDispose.call(this);
    });

  let extraSentinels = 0;

  return {
    allocatedSinceStart() {
      extraSentinels += 1;
      const now = nextSentinelIds();
      return {
        geometries: now.geoId - start.geoId - extraSentinels,
        materials: now.matId - start.matId - extraSentinels,
        textures: now.texId - start.texId - extraSentinels,
      };
    },
    disposedSinceStart() {
      return {
        geometries: geoDisposed.size,
        materials: matDisposed.size,
        textures: texDisposed.size,
      };
    },
    restore() {
      geoSpy.mockRestore();
      matSpy.mockRestore();
      texSpy.mockRestore();
    },
  };
};

describe("Shop Pass 27: 360-degree VR Frustum-Culling Safety & 1,000-Tick Zero-GPU-Allocation Audit", () => {
  const originalDocument = globalThis.document;
  let tracker: GpuAllocationTracker;

  beforeEach(() => {
    (globalThis as unknown as { document: unknown }).document = {
      createElement: (tag: string) => (tag === "canvas" ? makeMockCanvas() : {}),
    };
    tracker = startGpuTracker();
  });

  afterEach(() => {
    tracker.restore();
    (globalThis as unknown as { document: unknown }).document = originalDocument;
  });

  describe("360-degree VR frustum-culling safety across House Card poses and all 18 3D props", () => {
    const CARD_POSES: readonly {
      readonly label: string;
      readonly heldBy: "left" | "right" | null;
      readonly open: boolean;
      readonly wristOffset?: readonly [number, number, number];
    }[] = [
      { label: "felt-rest (closed)", heldBy: null, open: false },
      { label: "felt-rest (open)", heldBy: null, open: true },
      { label: "held-in-hand (left default)", heldBy: "left", open: true },
      { label: "held-in-hand (right default)", heldBy: "right", open: true },
      { label: "held-in-hand (left raised)", heldBy: "left", open: true, wristOffset: [-0.08, 0.14, -0.06] },
      { label: "held-in-hand (right raised)", heldBy: "right", open: true, wristOffset: [0.08, 0.14, -0.06] },
    ];

    for (const tier of TIERS) {
      it(`[${tier}] guarantees valid finite bounding boxes/spheres and zero false frustum culls across 120 VR yaw/pitch headings, 6 card poses, and all 18 active props`, () => {
        const stage = makeStage(tier);
        const drawer = buildShopScene(stage, makeCtx(), {
          createCanvas: (w, h) => makeMockCanvas(w, h),
        });

        const vrCam = new THREE.PerspectiveCamera(90, 1.0, 0.05, 20);
        vrCam.position.set(0, config.seat.eyeHeightM, SEATS.You.at[1]);
        vrCam.rotation.order = "YXZ";

        // 24 yaw angles (every 15 deg across 360 deg) x 5 pitch angles (-45..+45 deg) = 120 headings
        const headings: { yawDeg: number; pitchDeg: number }[] = [];
        for (let yi = 0; yi < 24; yi++) {
          const yawDeg = yi * 15;
          for (const pitchDeg of [-45, -20, 0, 20, 45]) {
            headings.push({ yawDeg, pitchDeg });
          }
        }
        expect(headings.length).toBe(120);

        const projScreen = new THREE.Matrix4();
        const frustum = new THREE.Frustum();
        const ndcOut = new THREE.Vector3();
        const worldSphere = new THREE.Sphere();
        const worldBox = new THREE.Box3();
        const posVec = new THREE.Vector3();
        const falseCulls: string[] = [];

        for (let poseIdx = 0; poseIdx < CARD_POSES.length; poseIdx++) {
          const pose = CARD_POSES[poseIdx];
          const world = makeWorldWithHouseCard(pose.heldBy, true);
          if (pose.heldBy && pose.wristOffset) {
            const wp = world.hands[pose.heldBy].wrist.p;
            world.hands[pose.heldBy].wrist.p = [
              wp[0] + pose.wristOffset[0],
              wp[1] + pose.wristOffset[1],
              wp[2] + pose.wristOffset[2],
            ];
          }
          // Activate prop animation/state flags on world.shop
          world.shop.boomboxPlaying = true;
          world.shop.vinceDodging = true;

          const state: HouseCardState = {
            ...createHouseCardState(config),
            open: pose.open,
            category: SHOP_CATEGORIES[poseIdx % SHOP_CATEGORIES.length],
            view: "grid",
            selectedItemId: null,
          };

          // Draw without external updateMatrixWorld to verify drawer keeps matrixWorld fresh immediately
          drawer.draw(world, makeFrame(poseIdx), state, 200);

          // B421, point 3: a model for each thing of all eighteen (two dice, three darts), 21; it was eleven.
          expect(DRAWN_OF_18).toBe(21);
          expect(drawer.activePropsGroup.children.length).toBe(DRAWN_OF_18);
          const meshes = collectMeshes(drawer.group).filter((m) => m.visible);
          // The lead's B930, point 7 (Dec 5): on the rough tier the joined shapes of the resting plain things are drawn as
          // ONE shape, `shop.things.still`, so "a seen shape or more for each model" is no longer true there, and the claim
          // is changed and said here: every model is drawn, by a seen shape of its own or by the one still shape that holds
          // its joined shape (by name, `modelsNotDrawn`), the one still shape is itself one of the shapes swept, and the
          // count of shapes swept is the card, the one shape, and a shape or more for each model not in it. On the film tier
          // nothing is in the one shape and the count asked is the old one. That the one shape holds every corner of each
          // joined shape where its thing stands is held by tests/shop.onestill.test.ts.
          const models = drawer.activePropsGroup.children;
          expect(modelsNotDrawn(models, meshes), `${tier} ${pose.label} models not drawn`).toEqual([]);
          const inOne = heldInStillShape(models);
          if (tier === "film") expect(inOne).toBe(0);
          expect(meshes.length).toBeGreaterThanOrEqual(DRAWN_OF_18 + 1 - inOne + (inOne > 0 ? 1 : 0));

          // 1. Validate local & world bounding boxes/spheres and frustumCulled flags on every mesh
          const worldVertsByMesh = new Map<THREE.Mesh, THREE.Vector3[]>();
          for (const mesh of meshes) {
            const label = `${tier} ${pose.label} ${mesh.parent?.name || mesh.name}`;
            expect(mesh.frustumCulled, `${label} frustumCulled`).toBe(true);
            expect(mesh.matrixWorld.elements.every(Number.isFinite), `${label} matrixWorld finite`).toBe(true);

            const geo = mesh.geometry;
            expect(geo.boundingBox, `${label} boundingBox`).not.toBeNull();
            expect(geo.boundingSphere, `${label} boundingSphere`).not.toBeNull();

            const bb = geo.boundingBox!;
            const bs = geo.boundingSphere!;
            expect(bb.isEmpty(), `${label} boundingBox non-empty`).toBe(false);
            expect(Number.isFinite(bs.radius) && bs.radius > 0, `${label} boundingSphere radius > 0`).toBe(true);
            for (const val of [bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z, bs.center.x, bs.center.y, bs.center.z]) {
              expect(Number.isFinite(val), `${label} finite bound`).toBe(true);
            }

            worldSphere.copy(bs).applyMatrix4(mesh.matrixWorld);
            expect(Number.isFinite(worldSphere.radius) && worldSphere.radius > 0, `${label} worldSphere valid`).toBe(true);
            worldBox.setFromObject(mesh);
            expect(worldBox.isEmpty(), `${label} worldBox non-empty`).toBe(false);

            const pos = geo.attributes.position;
            const verts: THREE.Vector3[] = [];
            for (let i = 0; i < pos.count; i++) {
              posVec.fromBufferAttribute(pos, i);
              expect(posVec.distanceTo(bs.center), `${label} vert ${i} in local sphere`).toBeLessThanOrEqual(
                bs.radius + 1e-5,
              );
              verts.push(posVec.clone().applyMatrix4(mesh.matrixWorld));
            }
            worldVertsByMesh.set(mesh, verts);
          }

          // 2. Sweep all 120 VR camera headings and verify zero false frustum culls
          const seenCount = new Map<THREE.Mesh, number>();
          const culledCount = new Map<THREE.Mesh, number>();

          for (const { yawDeg, pitchDeg } of headings) {
            vrCam.rotation.set(
              THREE.MathUtils.degToRad(pitchDeg),
              THREE.MathUtils.degToRad(yawDeg),
              0,
              "YXZ",
            );
            vrCam.updateMatrixWorld(true);
            projScreen.multiplyMatrices(vrCam.projectionMatrix, vrCam.matrixWorldInverse);
            frustum.setFromProjectionMatrix(projScreen);

            for (const mesh of meshes) {
              if (frustum.intersectsObject(mesh)) {
                seenCount.set(mesh, (seenCount.get(mesh) ?? 0) + 1);
              } else {
                culledCount.set(mesh, (culledCount.get(mesh) ?? 0) + 1);
                const verts = worldVertsByMesh.get(mesh)!;
                for (let vi = 0; vi < verts.length; vi++) {
                  if (isPointInsideClipVolume(verts[vi], projScreen, ndcOut)) {
                    falseCulls.push(
                      `[${tier}] false cull on ${mesh.parent?.name || mesh.name} (${pose.label}) at yaw=${yawDeg} pitch=${pitchDeg}`,
                    );
                    break;
                  }
                }
              }
            }
          }

          for (const mesh of meshes) {
            const label = `${tier} ${pose.label} ${mesh.parent?.name || mesh.name}`;
            expect(seenCount.get(mesh) ?? 0, `${label} seen in at least 1 VR heading`).toBeGreaterThan(0);
            expect(culledCount.get(mesh) ?? 0, `${label} culled in at least 1 away heading`).toBeGreaterThan(0);
          }
        }

        expect(falseCulls).toEqual([]);

        drawer.dispose();
        const alloc = tracker.allocatedSinceStart();
        const disp = tracker.disposedSinceStart();
        expect(disp.geometries).toBe(alloc.geometries);
        expect(disp.materials).toBe(alloc.materials);
        expect(disp.textures).toBe(alloc.textures);
      });
    }
  });

  describe("1,000-tick zero-GPU-allocation & mesh-count constancy across shopSystem + 3D draw loop", () => {
    for (const tier of TIERS) {
      it(`[${tier}] runs 1,000 steady-state ticks with active tab switches, hover/raycast, purchases, and all 18 props + prop states active with ZERO GPU allocations and constant mesh/child counts`, async () => {
        const sys = shopSystem({ config });
        const ctx = makeCtx();
        const stage = makeStage(tier);
        const world = makeWorldWithHouseCard(null, false);
        // The cap (B813, src/shop/cap.ts): with eight bought things in the head's view a ninth order waits under
        // the table. The head looks behind the player, so every order comes and the oldest goes before it.
        world.hands.head.q = [0, 1, 0, 0];

        sys.init(world, ctx);
        await sys.build!(stage, ctx);

        const shopGroup = stage.root.getObjectByName("shop.scene") as THREE.Group;
        expect(shopGroup).toBeDefined();
        const cardMesh = shopGroup.getObjectByName("shop.house-card.lit") as THREE.Mesh;
        const activePropsGroup = shopGroup.getObjectByName("shop.active.props") as THREE.Group;
        expect(cardMesh).toBeDefined();
        expect(activePropsGroup).toBeDefined();

        // Warmup: buy all 18 items through live shopSystem + game payment confirmation so all 18 props mount.
        const engine = sys.engine();
        engine.wallet.looseStacks = 40;
        engine.wallet.rolls = 40;
        let simTick = 1;
        const serveTicks =
          secondsToTicks(REACH_UNDER_SECONDS, config) +
          secondsToTicks(SLIDE_ACROSS_SECONDS, config) +
          4;

        for (const item of SHOP_ITEMS) {
          sys.step(world, makeInputs([`shop.buy:${item.id}`]), simTick++, ctx);
          // Confirm game payment for the pending spend
          const pending = world.shop.spends.splice(0, world.shop.spends.length);
          world.game.happenings = pending.map((sp) => ({
            kind: "money_spent" as const,
            tick: simTick,
            hand: 1,
            to: sp.to,
            stacks: sp.stacks,
            dollars: sp.stacks * config.game.stackValue,
            what: sp.what,
          }));
          sys.step(world, makeInputs([]), simTick++, ctx);
          world.game.happenings = [];
          for (let s = 0; s < serveTicks; s++) {
            sys.step(world, makeInputs([]), simTick++, ctx);
          }
          tableStandIn(world);
          sys.draw!(world, makeFrame(simTick));
        }

        // Open house card; all 18 bought things are on the table, all the shop's models (21; B421, point 3)
        sys.step(world, makeInputs(["shop.card.pick"]), simTick++, ctx);
        tableStandIn(world);
        sys.draw!(world, makeFrame(simTick));

        expect(world.shop.bought.length).toBe(SHOP_ITEMS.length);
        expect(activePropsGroup.children.length).toBe(DRAWN_OF_18);
        const baselineGroupChildren = shopGroup.children.length;
        const baselinePropChildren = activePropsGroup.children.length;
        const baselineMeshes = collectMeshes(shopGroup).length;
        const baselineDrawCalls = countDrawCalls(shopGroup);
        expect(baselineMeshes).toBeGreaterThanOrEqual(DRAWN_OF_18 + 1);
        expect(baselineDrawCalls).toBeGreaterThan(0);

        // Capture exact GPU allocation & disposal baselines BEFORE the 1,000-tick steady-state loop
        const allocBefore = tracker.allocatedSinceStart();
        const disposedBefore = tracker.disposedSinceStart();

        const men = ["Sal", "Vince", "Donnie"] as const;
        const hcThing = world.things.list.find((t) => t.kind === "house_card")!;

        // 1,000-tick steady-state loop: tab switches, hover/raycast, detail view, purchase attempts,
        // held-card pose transitions, and all active prop states cycling
        for (let i = 0; i < 1000; i++) {
          const tick = simTick + i;
          const presses: string[] = [];

          // 1) Active tab switches
          if (i % 7 === 0) {
            presses.push(`shop.category:${SHOP_CATEGORIES[(i / 7) % SHOP_CATEGORIES.length]}`);
          } else if (i % 11 === 0) {
            presses.push("shop.nav:nextTab");
          }

          // 2) Detail view open / back & purchase attempts (post-18-slot cap or short-bankroll)
          if (i % 13 === 0) {
            const item = SHOP_ITEMS[i % SHOP_ITEMS.length];
            presses.push(`shop.tile:${item.id}`);
          } else if (i % 13 === 2) {
            presses.push("shop.buy");
          } else if (i % 13 === 4) {
            presses.push("shop.back");
          }

          // 3) Card pose transitions (open on felt / held left / held right)
          if (i % 25 === 0) {
            const poseMod = (i / 25) % 3;
            hcThing.heldBy = poseMod === 0 ? null : poseMod === 1 ? "left" : "right";
          }

          // 4) Hover via 3D raycast against the live cardMesh
          const layout = getHouseCardLayout(engine.menu, config);
          if (layout.view === "grid" && layout.tiles.length > 0) {
            const tile = layout.tiles[i % layout.tiles.length];
            const u = (tile.uv[0] + tile.uv[2]) / 2;
            const v = (tile.uv[1] + tile.uv[3]) / 2;
            const ray = makeFrontFaceRaycaster(cardMesh, u, v);
            const hits = ray.intersectObject(cardMesh, false);
            expect(hits.length).toBeGreaterThan(0);
            presses.push(`shop.hover:${tile.id}`);
          }

          // 5) Active prop states (boombox, extinguisher, camera, flare, hairspray, tonic, clippers, etc.)
          if (i % 19 === 0) {
            engine.useItem({ item: "boombox", kind: (i / 19) % 2 === 0 ? "play" : "stop" });
          } else if (i % 23 === 0) {
            engine.useItem({ item: "extinguisher", kind: "pull_pin" });
            engine.useItem({ item: "extinguisher", kind: "blast", men: [men[i % men.length]] });
          } else if (i % 23 === 3) {
            engine.useItem({ item: "extinguisher", kind: "release" });
          } else if (i % 29 === 0) {
            engine.useItem({ item: "camera", kind: "snap", centerMan: men[i % men.length] });
          } else if (i % 31 === 0) {
            engine.useItem({ item: "flare", kind: "strike" });
          } else if (i % 37 === 0) {
            engine.useItem({ item: "hairspray", kind: "spray_through_flame", men: [men[i % men.length]] });
          } else if (i % 41 === 0) {
            engine.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
          } else if (i % 43 === 0) {
            engine.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
          }

          // Keep pending spends refused/drained cleanly so active prop list stays at steady-state 18 slots
          if (world.shop.spends.length > 0) {
            world.shop.spends.length = 0;
            world.game.happenings = [
              { kind: "move_refused", tick, hand: 1, tried: "spend", reason: "not_now", words: "Table full" },
            ];
          } else {
            world.game.happenings = [];
          }

          sys.step(world, makeInputs(presses), tick, ctx);
          tableStandIn(world);
          sys.draw!(world, makeFrame(tick));

          // Verify constant mesh/child counts & draw calls on every single tick
          expect(shopGroup.children.length, `tick ${i} shopGroup children`).toBe(baselineGroupChildren);
          expect(activePropsGroup.children.length, `tick ${i} activePropsGroup children`).toBe(
            baselinePropChildren,
          );
          expect(collectMeshes(shopGroup).length, `tick ${i} total mesh count`).toBe(baselineMeshes);
          expect(countDrawCalls(shopGroup), `tick ${i} draw calls`).toBe(baselineDrawCalls);
          expect(cardMesh.matrixWorld.elements.every(Number.isFinite), `tick ${i} card matrixWorld finite`).toBe(
            true,
          );
        }

        // Verify ZERO new BufferGeometry, Material, or Texture allocations across all 1,000 ticks
        const allocAfter = tracker.allocatedSinceStart();
        const disposedAfter = tracker.disposedSinceStart();
        expect(allocAfter.geometries - allocBefore.geometries, `[${tier}] 0 new BufferGeometries`).toBe(0);
        expect(allocAfter.materials - allocBefore.materials, `[${tier}] 0 new Materials`).toBe(0);
        expect(allocAfter.textures - allocBefore.textures, `[${tier}] 0 new Textures`).toBe(0);
        expect(disposedAfter.geometries - disposedBefore.geometries, `[${tier}] 0 steady-state geo disposals`).toBe(0);
        expect(disposedAfter.materials - disposedBefore.materials, `[${tier}] 0 steady-state mat disposals`).toBe(0);
        expect(disposedAfter.textures - disposedBefore.textures, `[${tier}] 0 steady-state tex disposals`).toBe(0);

        // Clean teardown: 100% of GPU resources released with zero leaks
        sys.dispose();
        const finalAlloc = tracker.allocatedSinceStart();
        const finalDisposed = tracker.disposedSinceStart();
        expect(finalDisposed.geometries, `[${tier}] zero leaked BufferGeometries`).toBe(finalAlloc.geometries);
        expect(finalDisposed.materials, `[${tier}] zero leaked Materials`).toBe(finalAlloc.materials);
        expect(finalDisposed.textures, `[${tier}] zero leaked Textures`).toBe(finalAlloc.textures);
        expect(stage.root.children.length).toBe(0);
      });
    }
  });
});
