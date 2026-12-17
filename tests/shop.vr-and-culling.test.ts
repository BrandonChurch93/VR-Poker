import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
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
      let emptyFields = 0;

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
        // The prints' one field (src/shop/printpicture3d.ts, `shop.print.field.all`) is one instanced mesh for every
        // kept print: with no print laid its count is 0 and it is hidden, so it has nothing in the world to box (the
        // lead's B10194, Dec 17: "trace instanced field at count zero"). It is the only mesh let off the box here, by
        // its name, its count and its being hidden; what it is once it carries a print is the row at the foot of
        // this file. three.js keeps the first box it makes for an instanced mesh, so none is asked of it here.
        const many = mesh as THREE.InstancedMesh;
        if (many.isInstancedMesh === true && many.count === 0) {
          expect(`${mesh.parent?.name}/${mesh.name}`, `${label}: the only mesh with nothing to draw`).toBe("shop.print.pictures/shop.print.field.all");
          expect(mesh.visible, `${label} at count zero is hidden`).toBe(false);
          emptyFields += 1;
          continue;
        }
        worldBox.setFromObject(mesh);
        expect(worldBox.isEmpty(), `${label} (${mesh.name || "no name"}; instanced ${many.isInstancedMesh === true}, count ${many.count}, visible ${mesh.visible}) has a box in the world`).toBe(false);
        // Check world box center is strictly inside worldSphere
        worldBox.getCenter(corner);
        expect(corner.distanceTo(worldSphere.center)).toBeLessThanOrEqual(worldSphere.radius + 1e-4);
      }
      expect(emptyFields, `${tier}: one field for the prints, and no other mesh with nothing to draw`).toBe(1);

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

// THE PRINTS' FIELD ONCE IT CARRIES A PRINT (the lead's B10194, Dec 17, 2026: "which mesh on 211? trace instanced field
// at count zero; prove its actual box once carrying prints ... hold counts to exact ownership"). The mesh the row
// above met with no box is `shop.print.field.all`: one instanced mesh for every kept print's picture, made with a
// count of 0 and hidden (src/shop/printpicture3d.ts). Here it is carried through a real night: the camera bought on
// tick 30, served by Sal, the shutter pressed once it lies. The lens's draw wants a renderer, and the unit project
// has none, so the renderer is the stand-in tests/shop.lensview.test.ts uses (it counts its draws and draws nothing):
// what is read here is the field's count, its places, its box and its sphere, none of which is a picture's px.
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
let snapAt = -1;
/** The first whole second 60 ticks or more after the bought camera lies at rest, in ticks from the night's start (as tests/shop.printpicture.rows.ts `firstUseTick`). */
const firstSnapTick = (): number => {
  if (snapAt >= 0) return snapAt;
  const hz = config.clock.tickHz;
  const night = startNight({ preset: "night.later", seed: config.seed, script: [{ tick: 30, presses: ["shop.buy:camera"] }] });
  const w = night.engine.world;
  const lies = (): boolean => w.things.list.some((t) => t && t.kind === "camera" && t.owner === "You" && t.where !== "away" && t.where !== "air" && t.asleep === true);
  while (w.tick - night.startTick < 2_400 && !lies()) night.engine.step(1);
  if (!lies()) throw new Error("the camera: not at rest in the room within 2400 ticks of the night's start");
  snapAt = Math.ceil((w.tick - night.startTick + 60) / hz) * hz;
  return snapAt;
};

describe("the prints' field (shop.print.field.all): nothing to box at count zero, its own box and sphere once it carries a print", () => {
  for (const tier of TIERS) {
    it(`[${tier}] one field; count 0 and hidden before the snap; count 1 with the print's place inside its box and sphere after; never culled where the print is in a VR eye's view; let go once`, () => {
      const T = firstSnapTick();
      const night = startNight({ preset: "night.later", seed: config.seed, script: [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T, presses: [SNAP] }] });
      const w = night.engine.world;
      const stage = makeStage(tier);
      const scene = stage.scene as unknown as THREE.Scene;
      const drawer = buildShopScene(stage, makeCtx(), { createCanvas: () => null });
      const state = createHouseCardState(config);
      const fields: THREE.InstancedMesh[] = [];
      drawer.group.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh === true) fields.push(o as THREE.InstancedMesh);
      });
      expect(fields.map((f) => `${f.parent?.name}/${f.name}`), "the shop's instanced meshes").toEqual(["shop.print.pictures/shop.print.field.all"]);
      const field = fields[0]!;
      const let_go = { mesh: 0, shape: 0, material: 0 };
      field.addEventListener("dispose", () => void (let_go.mesh += 1));
      field.geometry.addEventListener("dispose", () => void (let_go.shape += 1));
      (field.material as THREE.Material).addEventListener("dispose", () => void (let_go.material += 1));

      let draws = 0;
      const renderer = {
        info: { autoReset: true, render: { calls: 0, triangles: 0, points: 0, lines: 0, frame: 0 } },
        xr: { enabled: false },
        shadowMap: { autoUpdate: true },
        autoClear: true,
        getRenderTarget: () => null, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0,
        setRenderTarget: () => undefined, clear: () => undefined,
        render: () => void (draws += 1),
      };
      const eye = new THREE.PerspectiveCamera(60, 16 / 9, 0.05, 20);
      const frame = (rel: number): void => {
        drawer.draw(w, makeFrame(rel), state, 200);
        scene.updateMatrixWorld(true);
        (scene.onAfterRender as unknown as (...a: unknown[]) => void)(renderer, scene, eye);
      };
      const rel = (): number => w.tick - night.startTick;
      const prints = () => w.things.list.filter((t) => t.kind === "print" && t.where !== "away");

      // Before the snap: no row, no print, nothing laid.
      while (rel() < T - 1) night.engine.step(1);
      frame(rel());
      expect(w.shop.prints.length, "before the snap: the world's print rows").toBe(0);
      expect([field.count, field.visible], "before the snap: the field's count and whether it is shown").toEqual([0, false]);
      // Why line 211 above cannot be asked of it: at count zero three.js boxes nothing.
      expect(new THREE.Box3().setFromObject(field).isEmpty(), "before the snap: three.js's box of the field is empty").toBe(true);

      // The snap, and on till its print lies at rest: the field is read on every tick.
      const counts: string[] = [];
      let laidOn = -1;
      while (rel() < T + 240) {
        night.engine.step(1);
        frame(rel());
        const now = `${field.count}${field.visible ? " shown" : " hidden"}`;
        if (counts[counts.length - 1] !== now) counts.push(now);
        if (laidOn < 0 && field.count > 0) laidOn = rel();
        if (laidOn >= 0 && prints().length === 1 && prints()[0]!.asleep && prints()[0]!.where !== "air") break;
      }
      const told = `the snap on tick ${T}, the field first laid on tick ${laidOn}, read to tick ${rel()}; counts ${counts.join(" -> ")}; the lens's draws ${draws}; rows ${w.shop.prints.length}; prints ${prints().map((t) => `${t.where} ${t.p.map((v) => v.toFixed(3)).join(" ")}`).join("; ")}`;
      console.log(`FIELD ${tier}: ${told}`);
      expect(w.shop.prints.length, `one row for the one snap (${told})`).toBe(1);
      expect(prints().length, `one print in the room (${told})`).toBe(1);
      expect(draws, `the lens drew once (${told})`).toBe(1);
      // Exact ownership: one kept print, one place in the field; never two, and none once laid goes back to none.
      expect(counts, `the field's counts, in order (${told})`).toEqual(["0 hidden", "1 shown"]);
      expect(laidOn, `laid after the snap's tick (${told})`).toBeGreaterThan(T);
      const print = prints()[0]!;
      expect(print.asleep && print.where !== "air", `the print lies at rest (${told})`).toBe(true);

      // Its box: three.js keeps the empty one it made at count zero until it is made again.
      expect(new THREE.Box3().setFromObject(field).isEmpty(), "with a print laid: the box three.js kept from count zero is still the empty one").toBe(true);
      field.computeBoundingBox();
      const box = new THREE.Box3().setFromObject(field);
      expect(box.isEmpty(), `with a print laid and its box made again: a box in the world (${told})`).toBe(false);
      for (const c of [...box.min.toArray(), ...box.max.toArray()]) expect(Number.isFinite(c), "the box is finite").toBe(true);
      const at = new THREE.Vector3(print.p[0], print.p[1], print.p[2]);
      // The field lies on the print's face, a sheet with no height of its own: the print's middle is under it, inside its sides.
      const lift = box.min.y - at.y;
      console.log(`FIELD ${tier}: the box ${box.min.toArray().map((v) => v.toFixed(4)).join(" ")} to ${box.max.toArray().map((v) => v.toFixed(4)).join(" ")}; the print's middle ${at.toArray().map((v) => v.toFixed(4)).join(" ")}; the field ${(lift * 1000).toFixed(2)} mm over it`);
      expect(at.x > box.min.x && at.x < box.max.x && at.z > box.min.z && at.z < box.max.z, `the print's middle ${at.toArray().map((v) => v.toFixed(3)).join(" ")} is inside the sides of the field's box ${box.min.toArray().map((v) => v.toFixed(3)).join(" ")} to ${box.max.toArray().map((v) => v.toFixed(3)).join(" ")}`).toBe(true);
      expect(lift, "the field is over the print's middle, m").toBeGreaterThan(0);
      expect(lift, "the field is on the print, not above it: within 3 mm of its middle, m").toBeLessThan(0.003);
      const size = box.getSize(new THREE.Vector3());
      // One print's field is of the print's own size: no side of the box is longer than the shape's own sphere across, and a little.
      const across = 2 * field.geometry.boundingSphere!.radius;
      expect(Math.max(size.x, size.y, size.z), `the box of one print is one print's (sides ${size.toArray().map((v) => v.toFixed(4)).join(" ")} m; the shape's sphere ${across.toFixed(4)} m across)`).toBeLessThanOrEqual(across + 1e-6);

      // Its sphere: the drawer's own, written each frame; every corner of every laid place is inside it and inside the box.
      const ball = field.boundingSphere!.clone().applyMatrix4(field.matrixWorld);
      expect(Number.isFinite(ball.radius) && ball.radius > 0, `the field's sphere, radius ${ball.radius}`).toBe(true);
      const place = new THREE.Matrix4();
      const corner = new THREE.Vector3();
      const pos = field.geometry.attributes.position!;
      let outside = 0, read = 0;
      const wide = box.clone().expandByScalar(1e-5);
      for (let i = 0; i < field.count; i++) {
        field.getMatrixAt(i, place);
        place.premultiply(field.matrixWorld);
        for (let k = 0; k < pos.count; k++) {
          corner.fromBufferAttribute(pos, k).applyMatrix4(place);
          read += 1;
          if (!wide.containsPoint(corner) || corner.distanceTo(ball.center) > ball.radius + 1e-5) outside += 1;
        }
      }
      expect(read, "corners read").toBe(pos.count);
      expect(outside, `corners of the laid field outside its box or its sphere, of ${read}`).toBe(0);

      // A VR eye at the player's seat, 72 headings: wherever the print's place is in view the field is not culled.
      const vrCam = new THREE.PerspectiveCamera(90, 1.0, 0.05, 20);
      vrCam.position.set(0, config.seat.eyeHeightM, SEATS.You.at[1]);
      vrCam.rotation.order = "YXZ";
      const projScreen = new THREE.Matrix4();
      const frustum = new THREE.Frustum();
      const ndc = new THREE.Vector3();
      let inView = 0, culled = 0, culledAway = 0, unlaidCulled = 0;
      // The control: the sphere the field holds with no place laid (the drawer's own, as it is made: no middle, radius -1).
      const unlaid = new THREE.Sphere();
      for (let yi = 0; yi < 24; yi++) {
        for (const pitchDeg of [-35, 0, 25]) {
          vrCam.rotation.set(THREE.MathUtils.degToRad(pitchDeg), THREE.MathUtils.degToRad(yi * 15), 0);
          vrCam.updateMatrixWorld(true);
          vrCam.updateProjectionMatrix();
          projScreen.multiplyMatrices(vrCam.projectionMatrix, vrCam.matrixWorldInverse);
          frustum.setFromProjectionMatrix(projScreen);
          const seen = isPointInsideClipVolume(at, projScreen, ndc);
          const drawn = frustum.intersectsObject(field);
          if (seen) inView += 1;
          if (seen && !drawn) culled += 1;
          if (!seen && !drawn) culledAway += 1;
          if (seen && !frustum.intersectsSphere(unlaid)) unlaidCulled += 1;
        }
      }
      console.log(`FIELD ${tier}: of 72 headings the print's place is in view on ${inView}, culled there on ${culled}; culled on ${culledAway} of the headings that do not see it; the sphere of no places would be culled on ${unlaidCulled} of the ${inView}`);
      expect(inView, "headings that see the print's place").toBeGreaterThan(0);
      expect(culled, "headings that see the print's place and cull its field").toBe(0);
      expect(unlaidCulled, "the control: headings that see the print's place and would cull a field left with the sphere of no places").toBeGreaterThan(0);
      // The sphere is the print's own, not the room's: looking away it is culled.
      expect(culledAway, "headings that look away from the print and cull its field").toBeGreaterThan(0);

      // Let go once, with the drawer; a second teardown lets nothing go again.
      drawer.dispose();
      expect(let_go, "teardown: what of the field was let go").toEqual({ mesh: 1, shape: 1, material: 1 });
      expect(field.parent?.parent ?? null, "teardown: the field is out of the scene").toBeNull();
      drawer.dispose();
      expect(let_go, "a second teardown: nothing let go twice").toEqual({ mesh: 1, shape: 1, material: 1 });
    });
  }
});
