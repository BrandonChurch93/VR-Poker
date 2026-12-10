// The paper drawn in the camera's slot is the print's own width (the lead's ruling B5491 (2), 4:47 PM MT,
// Dec 9, 2026): "the paper in the slot 88.0 mm wide within 0.5 mm, no wider than the body's front. Neither the
// slot's middle nor the lens moves." With it the lead's line of B5482 (2): "The slot as drawn is no narrower
// than the print that leaves by it."
//
// What is read: the shop's model of a bought camera as it is drawn in the room, on both tiers, in the camera
// thing's own space (the thing's middle at the origin, its turn undone, the lens toward +z). On the film tier
// the model is one mesh a material, on the rough tier one shape with its parts' colours in its corners; the
// paper, the body and the lens's glass are told by their colours, which are this file's to name and the
// model's to keep (a colour that is not there fails the row by name).
//
// S1 is the row that was red: the paper stood 70.8 mm wide against the print's 88.0 mm. S2 and S3 hold what
// the ruling says does not move: the body's front, the slot's middle (0.0, -38.3, +22.3) mm and the lens's front
// (PRINT_PICTURE.lensAt), each as it stood before the paper was widened.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { PRINT_PICTURE } from "../src/shop/printpicture";
import { tableStandIn } from "./shop.things-helper";

const PAPER = 0xb4a994;
const BODY = 0x282422;
const GLASS = 0x16242c;
/** The slot's middle in the camera's own space, mm (agreed with the first table's builder, 4:38 PM MT, Dec 9). */
const SLOT_MM: readonly [number, number, number] = [0.0, -38.3, 22.3];

const makeStage = (tier: "rough" | "film"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier, standIn: () => {} } as unknown as Stage;
};
const ctx = { config } as unknown as Ctx;
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };

/** The boxes, in mm in the camera thing's own space, of the drawn camera's meshes of one colour. */
const partsOf = (tier: "rough" | "film"): { box: (colour: number) => THREE.Box3; names: string[] } => {
  const stage = makeStage(tier);
  const drawer = buildShopScene(stage, ctx);
  const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.shop.bought = [{ uid: "bought.1", item: "camera", tick: 10 }];
  tableStandIn(world);
  drawer.draw(world, frame(1), closed, 500);
  const t = world.things.list.find((x) => x.kind === "camera") as Thing;
  const model = drawer.activePropsGroup.children.find((m) => m.userData.thing === t.id) as THREE.Object3D;
  expect(model, `${tier}: the camera's model is drawn`).toBeDefined();
  model.updateMatrixWorld(true);
  const undo = new THREE.Matrix4().compose(new THREE.Vector3(...t.p), new THREE.Quaternion(...t.q), new THREE.Vector3(1, 1, 1)).invert();
  const boxes = new Map<number, THREE.Box3>();
  const v = new THREE.Vector3();
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const own = (mesh.material as THREE.MeshStandardMaterial).color;
    const at = mesh.geometry.getAttribute("position");
    // The rough tier's thing is one shape with its parts' colours in its corners (src/shop/roughthing.ts); the
    // film tier's is a shape a material. A corner's colour is the material's times the corner's own.
    const corner = (mesh.material as THREE.MeshStandardMaterial).vertexColors ? mesh.geometry.getAttribute("color") : undefined;
    const c = new THREE.Color();
    for (let i = 0; i < at.count; i++) {
      if (corner) c.setRGB(corner.getX(i) * own.r, corner.getY(i) * own.g, corner.getZ(i) * own.b);
      else c.copy(own);
      const colour = c.getHex();
      const box = boxes.get(colour) ?? new THREE.Box3();
      box.expandByPoint(v.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(undo).multiplyScalar(1000));
      boxes.set(colour, box);
    }
  });
  const names = [...boxes.keys()].map((c) => c.toString(16).padStart(6, "0"));
  return {
    names,
    box: (colour) => {
      const b = boxes.get(colour);
      expect(b, `${tier}: a mesh of the colour ${colour.toString(16)} among ${names.join(" ")}`).toBeDefined();
      return b as THREE.Box3;
    },
  };
};

for (const tier of ["rough", "film"] as const) {
  describe(`the paper in the camera's slot, ${tier} tier (B5491 (2))`, () => {
    it("S1: the paper drawn in the slot is the print's own width, 88.0 mm, within 0.5 mm", () => {
      const paper = partsOf(tier).box(PAPER);
      const wide = paper.max.x - paper.min.x;
      const print = KINDS.print.size[0] * 1000;
      console.log(`MEASURED ${tier}: the paper in the slot ${wide.toFixed(2)} mm wide, ${(paper.max.y - paper.min.y).toFixed(2)} mm high, from z ${paper.min.z.toFixed(2)} to ${paper.max.z.toFixed(2)} mm; the print ${print.toFixed(1)} mm wide`);
      expect(print).toBeCloseTo(88.0, 6);
      expect(Math.abs(wide - print), `the paper ${wide.toFixed(2)} mm against the print's ${print.toFixed(1)} mm`).toBeLessThanOrEqual(0.5);
    });

    it("S2: the paper is no wider than the body's front, and the body's front stands 120.1 mm wide", () => {
      const parts = partsOf(tier);
      const paper = parts.box(PAPER), body = parts.box(BODY);
      const wide = paper.max.x - paper.min.x, front = body.max.x - body.min.x;
      console.log(`MEASURED ${tier}: the body ${front.toFixed(2)} mm wide, its front face at z ${body.max.z.toFixed(2)} mm; the paper ${wide.toFixed(2)} mm`);
      expect(wide).toBeLessThanOrEqual(front);
      expect(paper.min.x).toBeGreaterThanOrEqual(body.min.x);
      expect(paper.max.x).toBeLessThanOrEqual(body.max.x);
      expect(Math.abs(front - 120.1)).toBeLessThanOrEqual(0.1);
    });

    it("S3: the slot's middle is (0.0, -38.3, +22.3) mm and the lens's front is PRINT_PICTURE.lensAt, each within 0.1 mm", () => {
      const parts = partsOf(tier);
      const paper = parts.box(PAPER), body = parts.box(BODY), glass = parts.box(GLASS);
      // The slot's middle: the paper's middle across and up, on the body's front face.
      const slot = [(paper.min.x + paper.max.x) / 2, (paper.min.y + paper.max.y) / 2, body.max.z];
      // The lens's front: the glass's middle across and up, at its front.
      const lens = [(glass.min.x + glass.max.x) / 2, (glass.min.y + glass.max.y) / 2, glass.max.z];
      console.log(`MEASURED ${tier}: the slot's middle ${slot.map((c) => c.toFixed(2)).join(" ")} mm; the lens's front ${lens.map((c) => c.toFixed(2)).join(" ")} mm`);
      for (let i = 0; i < 3; i++) {
        expect(Math.abs(slot[i] - SLOT_MM[i]), `the slot's middle, axis ${i}: ${slot[i].toFixed(2)} mm`).toBeLessThanOrEqual(0.1);
        expect(Math.abs(lens[i] - PRINT_PICTURE.lensAt[i] * 1000), `the lens's front, axis ${i}: ${lens[i].toFixed(2)} mm`).toBeLessThanOrEqual(0.1);
      }
    });
  });
}
