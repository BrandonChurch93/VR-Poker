import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { DRAWN } from "../src/hands/draw";
import { restPose } from "../src/hands/poses";
import { JOINT_NAMES, jointsOf } from "../src/hands/skeleton";
import { PLACES, SEATS, TABLE } from "../src/scenes/table/layout";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import {
  buildShopScene,
  CARD_HEIGHT_M,
  CARD_THICKNESS_M,
  CARD_WIDTH_M,
  computeHeldCardPose,
  OPEN_CARD_FELT_POSE,
} from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import {
  ACTIVE_PROP_SLOTS,
  buildShopPropMesh,
  disposeObject3D,
  SHOWCASE_PROP_IDS,
} from "../src/shop/props3d";

const makeStage = (): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return {
    scene,
    root,
    tier: "rough",
    standIn: () => {},
  } as unknown as Stage;
};

const makeCtx = (): Ctx =>
  ({
    config,
  }) as unknown as Ctx;

const makeFrame = (frame = 0): FrameInfo =>
  ({
    frame,
    dt: 1 / 60,
    t: frame / 60,
    diagnostic: "none",
  }) as unknown as FrameInfo;

const makeRestingHandBox = (side: "left" | "right"): THREE.Box3 => {
  const wrist = restPose(side, config);
  const j = jointsOf(side, { p: wrist.p, q: wrist.q }, wrist.pinch, wrist.curl);
  const box = new THREE.Box3();
  for (let i = 0; i < JOINT_NAMES.length; i++) {
    box.expandByPoint(new THREE.Vector3(j[i * 7], j[i * 7 + 1], j[i * 7 + 2]));
  }
  box.expandByScalar(DRAWN.jointRadiusM);

  const pq = new THREE.Quaternion(...wrist.q);
  const palmCenter = new THREE.Vector3(...DRAWN.palmAtM)
    .applyQuaternion(pq)
    .add(new THREE.Vector3(...wrist.p));
  for (const sx of [-0.5, 0.5]) {
    for (const sy of [-0.5, 0.5]) {
      for (const sz of [-0.5, 0.5]) {
        const corner = new THREE.Vector3(
          sx * DRAWN.palmM[0],
          sy * DRAWN.palmM[1],
          sz * DRAWN.palmM[2],
        )
          .applyQuaternion(pq)
          .add(palmCenter);
        box.expandByPoint(corner);
      }
    }
  }
  return box;
};

const makeCardBox = (pose: {
  p: readonly [number, number, number];
  rot: readonly [number, number, number];
  scale: number;
}): THREE.Box3 => {
  const geo = new THREE.BoxGeometry(CARD_WIDTH_M, CARD_THICKNESS_M, CARD_HEIGHT_M);
  const mesh = new THREE.Mesh(geo);
  mesh.position.set(pose.p[0], pose.p[1], pose.p[2]);
  mesh.rotation.set(pose.rot[0], pose.rot[1], pose.rot[2]);
  mesh.scale.setScalar(pose.scale);
  mesh.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(mesh);
  geo.dispose();
  return box;
};

const aabbCornersXZ = (box: THREE.Box3): readonly [number, number][] => [
  [box.min.x, box.min.z],
  [box.max.x, box.min.z],
  [box.min.x, box.max.z],
  [box.max.x, box.max.z],
];

describe("Shop Pass 14 — 18-item ACTIVE_PROP_SLOTS clearance audit", () => {
  it("provides 18 active felt slots covering the entire shop catalog", () => {
    expect(ACTIVE_PROP_SLOTS.length).toBe(SHOP_ITEMS.length);
    expect(ACTIVE_PROP_SLOTS.length).toBe(SHOWCASE_PROP_IDS.length);
    expect(ACTIVE_PROP_SLOTS.length).toBe(18);
  });

  it("audits all 18 simultaneously mounted 3D prop AABBs against felt support, rail radius, pairwise separation, and hand/card zones", () => {
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const eyePos: [number, number, number] = [SEATS.You.at[0], config.seat.eyeHeightM, SEATS.You.at[1]];

    const forbiddenZones: ReadonlyArray<{ name: string; box: THREE.Box3 }> = [
      { name: "left_resting_hand", box: makeRestingHandBox("left") },
      { name: "right_resting_hand", box: makeRestingHandBox("right") },
      { name: "open_house_card_on_felt", box: makeCardBox(OPEN_CARD_FELT_POSE) },
      { name: "left_held_house_card", box: makeCardBox(computeHeldCardPose("left", leftRest.p, eyePos)) },
      { name: "right_held_house_card", box: makeCardBox(computeHeldCardPose("right", rightRest.p, eyePos)) },
    ];

    const orderings: ReadonlyArray<{ label: string; ids: readonly ShopItemId[] }> = [
      { label: "SHOP_ITEMS", ids: SHOP_ITEMS.map((i) => i.id) },
      { label: "SHOWCASE_PROP_IDS", ids: SHOWCASE_PROP_IDS },
    ];

    for (const { label, ids } of orderings) {
      const stage = makeStage();
      const drawer = buildShopScene(stage, makeCtx());
      const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
      world.shop.bought = ids.map((item, idx) => ({ uid: `bought.${idx + 1}`, item, tick: 100 + idx }));

      const state: HouseCardState = {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
        hoveredItemId: null,
      };
      drawer.draw(world, makeFrame(1), state, 500);
      drawer.activePropsGroup.updateMatrixWorld(true);

      expect(drawer.activePropsGroup.children, `${label} mounted count`).toHaveLength(18);

      const mounted: Array<{ id: ShopItemId; slotIndex: number; box: THREE.Box3 }> = [];
      for (let i = 0; i < 18; i++) {
        const child = drawer.activePropsGroup.children[i];
        const box = new THREE.Box3().setFromObject(child);
        const id = ids[i];
        mounted.push({ id, slotIndex: i, box });

        // (a) Poker table felt vertical support: zero floating or sinking
        expect(
          box.min.y,
          `${label} slot ${i} (${id}) sinks below felt: minY=${box.min.y.toFixed(4)}`,
        ).toBeGreaterThanOrEqual(TABLE.feltY - 0.002);
        expect(
          box.min.y,
          `${label} slot ${i} (${id}) floats above felt: minY=${box.min.y.toFixed(4)}`,
        ).toBeLessThanOrEqual(TABLE.feltY + 0.005);
        expect(box.max.y, `${label} slot ${i} (${id}) non-zero height`).toBeGreaterThan(TABLE.feltY);

        // (b) Poker table felt radius: every AABB corner strictly inside rail inner radius
        for (const [cx, cz] of aabbCornersXZ(box)) {
          const r = Math.hypot(cx, cz);
          expect(
            r,
            `${label} slot ${i} (${id}) overhangs rail: corner r=${r.toFixed(4)} > feltRadius=${TABLE.feltRadius}`,
          ).toBeLessThanOrEqual(TABLE.feltRadius);
        }

        // (d) Player hand rest and open/held house-card zones: zero AABB overlap
        for (const zone of forbiddenZones) {
          expect(
            box.intersectsBox(zone.box),
            `${label} slot ${i} (${id}) overlaps ${zone.name}`,
          ).toBe(false);
        }
      }

      // (c) Pairwise prop-to-prop separation: 0 AABB intersections across all 18 mounted props
      for (let a = 0; a < mounted.length; a++) {
        for (let b = a + 1; b < mounted.length; b++) {
          expect(
            mounted[a].box.intersectsBox(mounted[b].box),
            `${label} AABB collision between slot ${a} (${mounted[a].id}) and slot ${b} (${mounted[b].id})`,
          ).toBe(false);
        }
      }

      drawer.dispose();
    }
  });

  it("keeps every prop-to-slot combination (18x18 = 324) inside feltRadius and clear of resting hands, held card, and standing table hazards", () => {
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const eyePos: [number, number, number] = [SEATS.You.at[0], config.seat.eyeHeightM, SEATS.You.at[1]];

    const forbiddenZones: ReadonlyArray<{ name: string; box: THREE.Box3 }> = [
      { name: "left_resting_hand", box: makeRestingHandBox("left") },
      { name: "right_resting_hand", box: makeRestingHandBox("right") },
      { name: "open_house_card_on_felt", box: makeCardBox(OPEN_CARD_FELT_POSE) },
      { name: "left_held_house_card", box: makeCardBox(computeHeldCardPose("left", leftRest.p, eyePos)) },
      { name: "right_held_house_card", box: makeCardBox(computeHeldCardPose("right", rightRest.p, eyePos)) },
    ];

    const feltHazards: Array<{ name: string; x: number; z: number; minClear: number }> = [
      { name: "pot", x: 0, z: 0, minClear: 0.19 },
    ];
    for (const place of PLACES) {
      if (place.on !== "felt" || place.id === "pot") continue;
      const minClear =
        place.id === "whiskey_bottle"
          ? 0.13
          : place.id === "ashtray" || place.id === "house_card"
            ? 0.11
            : 0.085;
      if (place.parts.length > 0) {
        for (let pi = 0; pi < place.parts.length; pi++) {
          const part = place.parts[pi];
          feltHazards.push({ name: `${place.id}[${pi}]`, x: part.at[0], z: part.at[1], minClear });
        }
      } else {
        feltHazards.push({ name: place.id, x: place.at[0], z: place.at[1], minClear });
      }
    }

    for (let si = 0; si < ACTIVE_PROP_SLOTS.length; si++) {
      const slot = ACTIVE_PROP_SLOTS[si];
      for (const h of feltHazards) {
        const d = Math.hypot(slot.x - h.x, slot.z - h.z);
        expect(d, `slot ${si} (${slot.x}, ${slot.z}) too close to ${h.name}`).toBeGreaterThanOrEqual(
          h.minClear,
        );
      }

      for (const id of SHOWCASE_PROP_IDS) {
        const prop = buildShopPropMesh(id);
        prop.position.set(slot.x, TABLE.feltY, slot.z);
        prop.rotation.y = slot.yaw;
        prop.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(prop);

        expect(box.min.y).toBeGreaterThanOrEqual(TABLE.feltY - 0.002);
        expect(box.min.y).toBeLessThanOrEqual(TABLE.feltY + 0.005);

        for (const [cx, cz] of aabbCornersXZ(box)) {
          expect(
            Math.hypot(cx, cz),
            `prop ${id} at slot ${si} overhangs rail`,
          ).toBeLessThanOrEqual(TABLE.feltRadius);
        }

        for (const zone of forbiddenZones) {
          expect(
            box.intersectsBox(zone.box),
            `prop ${id} at slot ${si} overlaps ${zone.name}`,
          ).toBe(false);
        }

        disposeObject3D(prop);
      }
    }
  });
});
