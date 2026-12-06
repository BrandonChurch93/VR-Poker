import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { SEATS, TABLE } from "../src/scenes/table/layout";
import {
  applyHouseCardHoverHit,
  buildShopScene as buildShopSceneAlone,
  getHouseCardLayout,
  hitTestHouseCardUv,
  houseCardUvToWorldPoint,
  raycastHouseCard,
  updateHouseCardHoverFromUv,
} from "../src/shop/draw3d";
import { createShopEngine } from "../src/shop/engine";
import { createHouseCardState, type HouseCardState } from "../src/shop/menu";
import { SHOWCASE_PROP_IDS } from "../src/shop/props3d";
import { drawnCountOf, heldInStillShape, modelsNotDrawn, withTable } from "./shop.things-helper";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself). Of the eighteen
// things on the menu the shop draws a model for each thing of all eighteen (B421, point 3; it was eleven).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));
const DRAWN_OF_18 = drawnCountOf(SHOWCASE_PROP_IDS.map((item) => ({ item })));
import { applyHouseCardHit } from "../src/shop/system";

type ShopTier = Stage["tier"];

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

const makeWorld = (
  heldBy: "left" | "right" | null,
  where: "table" | "away" = "table",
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
    where,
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

const ALL_4_CARD_POSES: readonly {
  readonly label: string;
  readonly heldBy: "left" | "right" | null;
  readonly open: boolean;
}[] = [
  { label: "felt-rest (closed)", heldBy: null, open: false },
  { label: "felt-rest (open)", heldBy: null, open: true },
  { label: "held-in-hand (left)", heldBy: "left", open: true },
  { label: "held-in-hand (right)", heldBy: "right", open: true },
] as const;

const TIERS: readonly ShopTier[] = ["film", "rough"] as const;

const collectMeshes = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) out.push(mesh);
  });
  return out;
};

const isPointInsideClipVolume = (p: THREE.Vector3, projScreen: THREE.Matrix4, out: THREE.Vector3): boolean => {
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

describe("Pass 23 — 360-degree VR frustum-culling bounding-sphere safety", () => {
  for (const tier of TIERS) {
    it(`[${tier}] precomputes finite boundingBox and boundingSphere on the House Card and all 18 mounted 3D props`, () => {
      const stage = makeStage(tier);
      const drawer = buildShopScene(stage, makeCtx(), { createCanvas: () => null });
      const world = makeWorld(null, "table", true);
      const state: HouseCardState = {
        ...createHouseCardState(config),
        open: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
      };
      drawer.draw(world, makeFrame(0), state, 200);
      stage.root.updateMatrixWorld(true);

      // B421, point 3: a model for each thing of all eighteen (two dice, three darts), 21; it was eleven.
      expect(DRAWN_OF_18).toBe(21);
      expect(drawer.activePropsGroup.children.length).toBe(DRAWN_OF_18);
      const meshes = collectMeshes(drawer.group);
      // 1 house card + a mesh or more for each of the shop's models (each has >= 1 merged material mesh)
      expect(meshes.length).toBeGreaterThanOrEqual(DRAWN_OF_18 + 1);

      const posVec = new THREE.Vector3();
      const worldSphere = new THREE.Sphere();
      const worldBox = new THREE.Box3();
      const corner = new THREE.Vector3();

      for (const mesh of meshes) {
        const geo = mesh.geometry;
        const label = `${tier} ${mesh.parent?.name || mesh.name || "mesh"}`;

        // Must be precomputed at build time (never null on first frame)
        expect(geo.boundingBox, `${label} boundingBox precomputed`).not.toBeNull();
        expect(geo.boundingSphere, `${label} boundingSphere precomputed`).not.toBeNull();

        const bb = geo.boundingBox!;
        const bs = geo.boundingSphere!;

        expect(bb.isEmpty(), `${label} boundingBox non-empty`).toBe(false);
        for (const c of [bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z]) {
          expect(Number.isFinite(c), `${label} boundingBox finite`).toBe(true);
        }

        expect(Number.isFinite(bs.radius), `${label} boundingSphere radius finite`).toBe(true);
        expect(bs.radius, `${label} boundingSphere radius > 0`).toBeGreaterThan(0);
        for (const c of [bs.center.x, bs.center.y, bs.center.z]) {
          expect(Number.isFinite(c), `${label} boundingSphere center finite`).toBe(true);
        }

        // Every local vertex must be contained within precomputed boundingBox & boundingSphere
        const pos = geo.attributes.position;
        expect(pos.count, `${label} has vertices`).toBeGreaterThan(0);
        const eps = 1e-5;
        let outOfBoundsVerts = 0;
        for (let i = 0; i < pos.count; i++) {
          posVec.fromBufferAttribute(pos, i);
          if (
            posVec.x < bb.min.x - eps ||
            posVec.x > bb.max.x + eps ||
            posVec.y < bb.min.y - eps ||
            posVec.y > bb.max.y + eps ||
            posVec.z < bb.min.z - eps ||
            posVec.z > bb.max.z + eps ||
            posVec.distanceTo(bs.center) > bs.radius + eps
          ) {
            outOfBoundsVerts += 1;
          }
        }
        expect(outOfBoundsVerts, `${label} all vertices enclosed by bounds`).toBe(0);

        // World-transformed boundingSphere (used by Three.js WebGLRenderer frustum culling)
        // must have finite radius > 0 and enclose every vertex in world space
        worldSphere.copy(bs).applyMatrix4(mesh.matrixWorld);
        expect(Number.isFinite(worldSphere.radius)).toBe(true);
        expect(worldSphere.radius).toBeGreaterThan(0);
        worldBox.setFromObject(mesh);
        expect(worldBox.isEmpty()).toBe(false);
        // Check world box center is strictly inside worldSphere
        worldBox.getCenter(corner);
        expect(corner.distanceTo(worldSphere.center)).toBeLessThanOrEqual(worldSphere.radius + 1e-4);
      }

      drawer.dispose();
    });

    it(`[${tier}] passes 72-heading 360-degree VR frustum-culling audit across all 4 House Card poses and all 18 mounted 3D props with zero false culls`, () => {
      const stage = makeStage(tier);
      const drawer = buildShopScene(stage, makeCtx(), { createCanvas: () => null });

      // VR eye camera (90 deg vertical FOV, 1:1 per-eye aspect, near 0.05 m, far 20 m)
      const vrCam = new THREE.PerspectiveCamera(90, 1.0, 0.05, 20);
      const eyePos = new THREE.Vector3(0, config.seat.eyeHeightM, SEATS.You.at[1]);
      vrCam.position.copy(eyePos);
      vrCam.rotation.order = "YXZ";

      // 24 yaw headings (every 15 deg across full 360 deg) x 3 pitch angles (-35, 0, +25 deg) = 72 headings
      const yawCount = 24;
      const pitchDegs = [-35, 0, 25] as const;
      const headings: { yawDeg: number; pitchDeg: number }[] = [];
      for (let yi = 0; yi < yawCount; yi++) {
        const yawDeg = yi * (360 / yawCount);
        for (const pitchDeg of pitchDegs) {
          headings.push({ yawDeg, pitchDeg });
        }
      }
      expect(headings.length).toBe(72);

      const projScreen = new THREE.Matrix4();
      const frustum = new THREE.Frustum();
      const ndcOut = new THREE.Vector3();
      const falseCulls: string[] = [];

      let totalChecks = 0;
      let totalVisibleChecks = 0;
      let totalCulledChecks = 0;
      let checksAsked = 0;

      for (let poseIdx = 0; poseIdx < ALL_4_CARD_POSES.length; poseIdx++) {
        const pose = ALL_4_CARD_POSES[poseIdx];
        const world = makeWorld(pose.heldBy, "table", true);
        const state: HouseCardState = {
          ...createHouseCardState(config),
          open: pose.open,
          category: "Buy it again",
          view: "grid",
          selectedItemId: null,
        };
        drawer.draw(world, makeFrame(poseIdx), state, 200);
        stage.root.updateMatrixWorld(true);

        const meshes = collectMeshes(drawer.group).filter((m) => m.visible);
        // The lead's B930, point 7 (Dec 5): on the rough tier the joined shapes of the resting plain things are drawn as
        // ONE shape, `shop.things.still`, so "a seen shape or more for each model" is no longer true there, and the claim
        // is changed and said here: every model is drawn, by a seen shape of its own or by the one still shape that holds
        // its joined shape (by name, `modelsNotDrawn`), the one still shape is itself one of the shapes swept, and the
        // count of shapes swept is the card, the one shape, and a shape or more for each model not in it. On the film tier
        // nothing is in the one shape and the count asked is the old one. That the one shape holds every corner of each
        // joined shape where its thing stands is held by tests/shop.onestill.test.ts.
        const models = drawer.activePropsGroup.children;
        expect(models.length).toBe(DRAWN_OF_18);
        expect(modelsNotDrawn(models, meshes), `${tier} ${pose.label} models not drawn`).toEqual([]);
        const inOne = heldInStillShape(models);
        if (tier === "film") expect(inOne).toBe(0);
        const shapesAsked = DRAWN_OF_18 + 1 - inOne + (inOne > 0 ? 1 : 0);
        expect(meshes.length).toBeGreaterThanOrEqual(shapesAsked);
        checksAsked += headings.length * shapesAsked;

        // Precompute exact world-space vertices for each mesh in this pose
        const worldVertsByMesh = new Map<THREE.Mesh, THREE.Vector3[]>();
        for (const m of meshes) {
          const pos = m.geometry.attributes.position;
          const verts: THREE.Vector3[] = [];
          for (let i = 0; i < pos.count; i++) {
            verts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));
          }
          worldVertsByMesh.set(m, verts);
        }

        const seenCount = new Map<THREE.Mesh, number>();
        const culledCount = new Map<THREE.Mesh, number>();
        for (const m of meshes) {
          seenCount.set(m, 0);
          culledCount.set(m, 0);
        }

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
            totalChecks += 1;
            const intersects = frustum.intersectsObject(mesh);
            if (intersects) {
              seenCount.set(mesh, (seenCount.get(mesh) ?? 0) + 1);
              totalVisibleChecks += 1;
            } else {
              culledCount.set(mesh, (culledCount.get(mesh) ?? 0) + 1);
              totalCulledChecks += 1;
              // Ground-truth false-cull check: if frustum.intersectsObject returned false,
              // ZERO actual world-space vertices of the mesh may lie inside the VR clip volume.
              const verts = worldVertsByMesh.get(mesh)!;
              for (let vi = 0; vi < verts.length; vi++) {
                if (isPointInsideClipVolume(verts[vi], projScreen, ndcOut)) {
                  falseCulls.push(
                    `[${tier}] false frustum cull on ${mesh.parent?.name || mesh.name} in pose "${pose.label}" at yaw=${yawDeg} pitch=${pitchDeg} (vertex ${vi})`,
                  );
                  break;
                }
              }
            }
          }
        }

        // Every single mesh must be visible in at least 1 heading (facing table) AND culled in at least 1 heading (facing away)
        for (const mesh of meshes) {
          const label = `${tier} ${pose.label} ${mesh.parent?.name || mesh.name}`;
          expect(seenCount.get(mesh) ?? 0, `${label} seen in VR`).toBeGreaterThan(0);
          expect(culledCount.get(mesh) ?? 0, `${label} culled when facing away`).toBeGreaterThan(0);
        }
      }

      expect(falseCulls).toEqual([]);

      // 4 poses * 72 headings * (the card + the shop's models) frustum checks on the film tier; on the rough tier
      // the models whose joined shape is in the one still shape are swept as that one shape (the note above)
      expect(checksAsked).toBeGreaterThan(0);
      if (tier === "film") expect(checksAsked).toBe(4 * 72 * (DRAWN_OF_18 + 1));
      expect(totalChecks).toBeGreaterThanOrEqual(checksAsked);
      expect(totalVisibleChecks).toBeGreaterThan(0);
      expect(totalCulledChecks).toBeGreaterThan(0);

      drawer.dispose();
    });
  }
});

describe("Pass 23 — WebXR & Desktop pointer/raycast edge-case resilience", () => {
  it("handles NaN, Infinity, -Infinity, and out-of-range UVs (-1, 2, etc.) with zero exceptions and clean recovery", () => {
    const gridState: HouseCardState = {
      ...createHouseCardState(config),
      open: true,
      category: "Buy it again",
      view: "grid",
      selectedItemId: null,
    };
    const detailState: HouseCardState = {
      ...createHouseCardState(config),
      open: true,
      category: "Fun and games",
      view: "detail",
      selectedItemId: "boombox",
      detailFocus: "buy",
    };

    const gridLayout = getHouseCardLayout(gridState, config);
    const validTile = gridLayout.tiles[0];
    const validU = (validTile.uv[0] + validTile.uv[2]) / 2;
    const validV = (validTile.uv[1] + validTile.uv[3]) / 2;

    const badCoords: readonly [number, number][] = [
      [Number.NaN, 0.5],
      [0.5, Number.NaN],
      [Number.NaN, Number.NaN],
      [Number.POSITIVE_INFINITY, 0.5],
      [0.5, Number.POSITIVE_INFINITY],
      [Number.NEGATIVE_INFINITY, 0.5],
      [0.5, Number.NEGATIVE_INFINITY],
      [-1, 0.5],
      [0.5, -1],
      [2, 0.5],
      [0.5, 2],
      [-1, 2],
      [2, -1],
      [-1e9, 1e9],
      [-0.0001, 0.5],
      [1.0001, 0.5],
    ];

    // Establish valid hover first
    const initHit = updateHouseCardHoverFromUv(gridState, validU, validV, config);
    expect(initHit.kind).toBe("tile");
    expect(gridState.hoveredItemId).toBe(validTile.id);

    for (const [u, v] of badCoords) {
      expect(() => hitTestHouseCardUv(u, v, gridState, config)).not.toThrow();
      expect(hitTestHouseCardUv(u, v, gridState, config)).toEqual({ kind: "none" });
      expect(hitTestHouseCardUv(u, v, detailState, config)).toEqual({ kind: "none" });

      const hoverRes = updateHouseCardHoverFromUv(gridState, u, v, config);
      expect(hoverRes).toEqual({ kind: "none" });
      expect(gridState.hoveredItemId).toBeUndefined();

      // Detail focus stays valid ("buy") and is never corrupted to NaN/undefined
      const detailHoverRes = updateHouseCardHoverFromUv(detailState, u, v, config);
      expect(detailHoverRes).toEqual({ kind: "none" });
      expect(detailState.detailFocus).toBe("buy");
    }

    // Null UVs (pointer leave)
    expect(updateHouseCardHoverFromUv(gridState, null, null, config)).toEqual({ kind: "none" });
    expect(gridState.hoveredItemId).toBeUndefined();

    // Clean recovery on next valid UV hit
    const recovered = updateHouseCardHoverFromUv(gridState, validU, validV, config);
    expect(recovered.kind).toBe("tile");
    expect(recovered.id).toBe(validTile.id);
    expect(gridState.hoveredItemId).toBe(validTile.id);
  });

  for (const tier of TIERS) {
    it(`[${tier}] rejects zero-length, NaN/Infinity, parallel, and behind-card 3D rays without throwing and recovers on the next valid hit`, () => {
      const stage = makeStage(tier);
      const drawer = buildShopScene(stage, makeCtx(), { createCanvas: () => null });

      for (let poseIdx = 0; poseIdx < ALL_4_CARD_POSES.length; poseIdx++) {
        const pose = ALL_4_CARD_POSES[poseIdx];
        const world = makeWorld(pose.heldBy, "table", false);
        const state: HouseCardState = {
          ...createHouseCardState(config),
          open: pose.open,
          category: "Buy it again",
          view: "grid",
          selectedItemId: null,
        };
        drawer.draw(world, makeFrame(poseIdx), state, 200);

        const layout = getHouseCardLayout(state, config);
        const tile = layout.tiles[0];
        const u = (tile.uv[0] + tile.uv[2]) / 2;
        const v = (tile.uv[1] + tile.uv[3]) / 2;
        const cardCenter = houseCardUvToWorldPoint(drawer.cardMesh, u, v);
        const cardNormal = new THREE.Vector3(0, 1, 0)
          .transformDirection(drawer.cardMesh.matrixWorld)
          .normalize();
        const cardRight = new THREE.Vector3(1, 0, 0)
          .transformDirection(drawer.cardMesh.matrixWorld)
          .normalize();

        // 1. Zero-length ray directions (both off-card and directly on the card surface)
        const zeroRays = [
          new THREE.Raycaster(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0)),
          new THREE.Raycaster(cardCenter.clone(), new THREE.Vector3(0, 0, 0)),
          new THREE.Raycaster(cardCenter.clone(), new THREE.Vector3(1e-9, -1e-9, 0)),
        ];
        for (const r of zeroRays) {
          const hit = drawer.hitTestRay(r, state);
          expect(hit.kind).toBe("none");
          expect(hit.hitMesh).toBe(false);
          const hov = drawer.hoverFromRay(r, state);
          expect(hov.kind).toBe("none");
          expect(state.hoveredItemId).toBeUndefined();
        }

        // 2. Non-finite ray origins, directions, near/far
        const nanRayNear = makeFrontFaceRaycaster(drawer.cardMesh, u, v);
        nanRayNear.near = Number.NaN;
        const nanRayFar = makeFrontFaceRaycaster(drawer.cardMesh, u, v);
        nanRayFar.far = Number.NaN;

        const nonFiniteRays = [
          new THREE.Raycaster(new THREE.Vector3(Number.NaN, 1, 0), new THREE.Vector3(0, -1, 0)),
          new THREE.Raycaster(new THREE.Vector3(0, Number.POSITIVE_INFINITY, 0), new THREE.Vector3(0, -1, 0)),
          new THREE.Raycaster(new THREE.Vector3(0, Number.NEGATIVE_INFINITY, 0), new THREE.Vector3(0, -1, 0)),
          new THREE.Raycaster(cardCenter.clone().addScaledVector(cardNormal, 0.2), new THREE.Vector3(Number.NaN, -1, 0)),
          new THREE.Raycaster(cardCenter.clone().addScaledVector(cardNormal, 0.2), new THREE.Vector3(0, Number.NEGATIVE_INFINITY, 0)),
          nanRayNear,
          nanRayFar,
        ];
        for (const r of nonFiniteRays) {
          const hit = drawer.hitTestRay(r, state);
          expect(hit.kind).toBe("none");
          expect(hit.hitMesh).toBe(false);
        }

        // 3. Parallel rays: (a) grazing above the card face, (b) coplanar hitting side edge
        const parallelAbove = new THREE.Raycaster(
          cardCenter.clone().addScaledVector(cardNormal, 0.02).addScaledVector(cardRight, -0.3),
          cardRight.clone(),
        );
        expect(drawer.hitTestRay(parallelAbove, state)).toEqual({ kind: "none", hitMesh: false });

        const parallelEdge = new THREE.Raycaster(
          cardCenter.clone().addScaledVector(cardNormal, -0.0008).addScaledVector(cardRight, -0.3),
          cardRight.clone(),
        );
        expect(drawer.hitTestRay(parallelEdge, state).kind).toBe("none");

        // 4. Behind-card rays: (a) behind aiming at back (-Y) face, (b) in front aiming away, (c) behind aiming away
        const behindTowardBack = new THREE.Raycaster(
          cardCenter.clone().addScaledVector(cardNormal, -0.25),
          cardNormal.clone(),
        );
        expect(drawer.hitTestRay(behindTowardBack, state).kind).toBe("none");

        const frontAway = new THREE.Raycaster(
          cardCenter.clone().addScaledVector(cardNormal, 0.25),
          cardNormal.clone(),
        );
        expect(drawer.hitTestRay(frontAway, state)).toEqual({ kind: "none", hitMesh: false });

        const behindAway = new THREE.Raycaster(
          cardCenter.clone().addScaledVector(cardNormal, -0.25),
          cardNormal.clone().negate(),
        );
        expect(drawer.hitTestRay(behindAway, state)).toEqual({ kind: "none", hitMesh: false });

        // 5. Clean recovery on the very next valid front-face ray
        const validRay = makeFrontFaceRaycaster(drawer.cardMesh, u, v);
        const recovered = drawer.hitTestRay(validRay, state);
        expect(recovered.hitMesh, `${tier} ${pose.label} recovery`).toBe(true);
        expect(recovered.kind).toBe("tile");
        expect(recovered.id).toBe(tile.id);
      }

      drawer.dispose();
    });

    it(`[${tier}] survives rapid simultaneous hover+press+close sequences without state corruption and recovers cleanly`, () => {
      const stage = makeStage(tier);
      const drawer = buildShopScene(stage, makeCtx(), { createCanvas: () => null });
      const world = makeWorld("right", "table", false);
      const engine = createShopEngine({
        config,
        startTick: 0,
        wallet: { looseStacks: 10, rolls: 5, potDollars: 0 },
      });

      const drawTick = (f: number) => drawer.draw(world, makeFrame(f), engine.menu, engine.availableDollars);
      let f = 0;

      // 50 rapid interleaved cycles of open -> hover -> bad rays -> tap -> close -> stale hover/press -> reopen
      for (let cycle = 0; cycle < 50; cycle++) {
        engine.pickUpCard();
        drawTick(f++);

        const gridLayout = getHouseCardLayout(engine.menu, config);
        const tile = gridLayout.tiles[cycle % gridLayout.tiles.length];
        const tileU = (tile.uv[0] + tile.uv[2]) / 2;
        const tileV = (tile.uv[1] + tile.uv[3]) / 2;

        // Valid hover
        const hoverRes = drawer.hoverFromRay(makeFrontFaceRaycaster(drawer.cardMesh, tileU, tileV), engine.menu);
        expect(hoverRes.kind).toBe("tile");
        expect(engine.menu.hoveredItemId).toBe(tile.id);

        // Interleave NaN UV + zero-length ray right before clicking
        updateHouseCardHoverFromUv(engine.menu, Number.NaN, Number.POSITIVE_INFINITY, config);
        drawer.hoverFromRay(new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3()), engine.menu);
        expect(engine.menu.hoveredItemId).toBeUndefined();

        // Click tile into Detail View
        const clickTile = drawer.hitTestRay(makeFrontFaceRaycaster(drawer.cardMesh, tileU, tileV), engine.menu);
        expect(applyHouseCardHit(engine, clickTile)).toBe(true);
        expect(engine.menu.view).toBe("detail");
        expect(engine.menu.selectedItemId).toBe(tile.id);
        drawTick(f++);

        // Hover BUY button in Detail View
        const detailLayout = getHouseCardLayout(engine.menu, config);
        const buyU = (detailLayout.buy!.uv[0] + detailLayout.buy!.uv[2]) / 2;
        const buyV = (detailLayout.buy!.uv[1] + detailLayout.buy!.uv[3]) / 2;
        const buyHover = drawer.hoverFromRay(makeFrontFaceRaycaster(drawer.cardMesh, buyU, buyV), engine.menu);
        expect(buyHover.kind).toBe("buy");
        expect(engine.menu.detailFocus).toBe("buy");

        // Simultaneous close + stale hover + stale BUY press must NOT buy or corrupt closed state
        const dollarsBeforeClose = engine.availableDollars;
        engine.putDownCard();
        drawTick(f++);

        drawer.hoverFromRay(makeFrontFaceRaycaster(drawer.cardMesh, tileU, tileV), engine.menu);
        applyHouseCardHoverHit(engine.menu, { kind: "tile", id: tile.id, press: `shop.tile:${tile.id}` });
        applyHouseCardHoverHit(engine.menu, { kind: "buy", press: "shop.buy" });
        engine.tapBuy(); // stale BUY press on closed card must be ignored

        expect(engine.menu.open).toBe(false);
        expect(engine.menu.view).toBe("grid");
        expect(engine.menu.selectedItemId).toBeNull();
        expect(engine.menu.hoveredItemId).toBeUndefined();
        expect(engine.menu.detailFocus).toBeNull();
        expect(engine.availableDollars).toBe(dollarsBeforeClose);
      }

      // Clean recovery after 50 chaos cycles: open, hover, select, and buy a valid item
      engine.pickUpCard();
      drawTick(f++);
      const finalLayout = getHouseCardLayout(engine.menu, config);
      const firstTile = finalLayout.tiles[0];
      const u = (firstTile.uv[0] + firstTile.uv[2]) / 2;
      const v = (firstTile.uv[1] + firstTile.uv[3]) / 2;

      const recoveredHover = drawer.hoverFromRay(makeFrontFaceRaycaster(drawer.cardMesh, u, v), engine.menu);
      expect(recoveredHover.kind).toBe("tile");
      expect(engine.menu.hoveredItemId).toBe(firstTile.id);

      const recoveredClick = drawer.hitTestRay(makeFrontFaceRaycaster(drawer.cardMesh, u, v), engine.menu);
      expect(applyHouseCardHit(engine, recoveredClick)).toBe(true);
      expect(engine.menu.view).toBe("detail");
      expect(engine.menu.selectedItemId).toBe(firstTile.id);

      drawer.dispose();
    });

    it(`[${tier}] safely ignores hits on hidden, detached/unmounted, and disposed cards, and recovers when remounted or rebuilt`, () => {
      const stage = makeStage(tier);
      const drawer = buildShopScene(stage, makeCtx(), { createCanvas: () => null });
      const world = makeWorld("left", "table", false);
      const state: HouseCardState = {
        ...createHouseCardState(config),
        open: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
      };
      drawer.draw(world, makeFrame(0), state, 200);

      const layout = getHouseCardLayout(state, config);
      const tile = layout.tiles[0];
      const u = (tile.uv[0] + tile.uv[2]) / 2;
      const v = (tile.uv[1] + tile.uv[3]) / 2;
      const validRay = makeFrontFaceRaycaster(drawer.cardMesh, u, v);

      // Baseline valid hit works
      expect(drawer.hoverFromRay(validRay, state).kind).toBe("tile");
      expect(state.hoveredItemId).toBe(tile.id);

      // (a) Card hidden via world.where === "away"
      const awayWorld = makeWorld(null, "away", false);
      drawer.draw(awayWorld, makeFrame(1), state, 200);
      expect(drawer.cardMesh.visible).toBe(false);
      expect(drawer.hitTestRay(validRay, state)).toEqual({ kind: "none", hitMesh: false });
      expect(drawer.hoverFromRay(validRay, state)).toEqual({ kind: "none", hitMesh: false });
      expect(state.hoveredItemId).toBeUndefined();

      // Restore visible
      drawer.draw(world, makeFrame(2), state, 200);
      expect(drawer.hitTestRay(validRay, state).kind).toBe("tile");

      // (b) Ancestor group hidden while cardMesh.visible === true
      drawer.group.visible = false;
      expect(drawer.cardMesh.visible).toBe(true);
      expect(drawer.hitTestRay(validRay, state)).toEqual({ kind: "none", hitMesh: false });
      expect(raycastHouseCard(validRay, drawer.cardMesh, state, config)).toEqual({
        kind: "none",
        hitMesh: false,
      });
      drawer.group.visible = true;
      expect(drawer.hitTestRay(validRay, state).kind).toBe("tile");

      // (c) Detached/unmounted cardMesh from drawer.group
      drawer.group.remove(drawer.cardMesh);
      expect(drawer.hitTestRay(validRay, state)).toEqual({ kind: "none", hitMesh: false });
      expect(drawer.hoverFromRay(validRay, state)).toEqual({ kind: "none", hitMesh: false });
      expect(raycastHouseCard(validRay, drawer.cardMesh, state, config)).toEqual({
        kind: "none",
        hitMesh: false,
      });
      // Re-mount -> immediate clean recovery
      drawer.group.add(drawer.cardMesh);
      expect(drawer.hitTestRay(validRay, state).kind).toBe("tile");
      expect(drawer.hoverFromRay(validRay, state).kind).toBe("tile");
      expect(state.hoveredItemId).toBe(tile.id);

      // (d) Disposed drawer -> zero exceptions, no hits, hover cleared
      drawer.dispose();
      expect(drawer.cardMesh.visible).toBe(false);
      expect(drawer.hitTestRay(validRay, state)).toEqual({ kind: "none", hitMesh: false });
      expect(drawer.hoverFromRay(validRay, state)).toEqual({ kind: "none", hitMesh: false });
      expect(state.hoveredItemId).toBeUndefined();
      expect(raycastHouseCard(validRay, drawer.cardMesh, state, config)).toEqual({
        kind: "none",
        hitMesh: false,
      });

      // Fresh rebuild recovers cleanly
      const rebuilt = buildShopScene(stage, makeCtx(), { createCanvas: () => null });
      rebuilt.draw(world, makeFrame(3), state, 200);
      const rebuiltRay = makeFrontFaceRaycaster(rebuilt.cardMesh, u, v);
      const rebuiltHit = rebuilt.hoverFromRay(rebuiltRay, state);
      expect(rebuiltHit.hitMesh).toBe(true);
      expect(rebuiltHit.kind).toBe("tile");
      expect(state.hoveredItemId).toBe(tile.id);

      rebuilt.dispose();
    });
  }
});
