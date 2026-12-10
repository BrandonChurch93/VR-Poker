// The camera's slot and the paper that leaves by it (the lead's rulings B5482 (2), B5491 (2) and (3), B5515,
// Dec 9, 2026). The row, held in the same words by the first table's builder:
//
//   "No paper stands in or out of the camera's slot when no print is on its way: not before the first snap, and
//    not after a print has left. From a snap's tick T the shop draws the paper coming out of the slot, level, along
//    the camera's +z, its far short edge at the slot's mouth on tick T and moving out evenly. On the tick H that the
//    table names, the paper is the print's whole length (107 mm) out; from H the shop draws no paper and the
//    table's print is in the room where the paper stood: the middle of its short edge nearest the camera on the
//    middle of the slot, (0.0, -38.3, +22.3) mm in the camera's own space, no more than 1.0 mm off, the print level
//    and along the camera's +z as the camera stood on tick H. ... The paper is the print's width, 88.0 mm within
//    0.5 mm."
//
// With it: "H less T is ONE number in config.shop: 60 ticks stands as its first value" (B5515 (1)); "the slot as
// drawn is no narrower than the print that leaves by it" (B5482 (2)); "the paper in the slot 88.0 mm wide within
// 0.5 mm, no wider than the body's front. Neither the slot's middle nor the lens moves" (B5491 (2)).
//
// What is read: the shop's own drawing of a bought camera in the room, both tiers, with no table system running
// (tests/shop.things-helper.ts stands in for it and makes no print thing), in the camera thing's own space: the
// thing's middle at the origin, its turn undone, the lens toward +z. The camera is turned and lifted off the felt
// so that a paper laid by the room's axes would fail. On the film tier the model is a shape a material, on the
// rough tier one shape with its parts' colours in its corners; the body, the lens's glass and the slot's mouth are
// told by their colours, which are this file's to name and the model's to keep. The paper is the one shape named
// `shop.slot.paper`. The table's half (the print made on H at the slot's place) is the table's and is not read here.
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Quat, type Stage, type Thing, type World } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { PRINT_PICTURE } from "../src/shop/printpicture";
import { buildShopPropMesh } from "../src/shop/props3d";
import { tableStandIn } from "./shop.things-helper";

/** The model's paper and the dark field on it, as the card's picture has them: neither is in the room's model. */
const MODEL_PAPER = 0xb4a994;
const MODEL_FIELD = 0x3a4d3f;
const BODY = 0x282422;
const GLASS = 0x16242c;
const MOUTH = 0x0c0c0d;
/**
 * The slot's middle and the lens's front in the camera's own space, mm: each is written ONCE, in config.shop
 * (the lead's B5521 (2) 5), and this file casts the drawn model against them; it carries no number of either.
 * As the model stands today they read (0.0, -38.3, +22.3) and (0.0, +14.1, +27.0) mm; both move, in the config
 * alone, in the join that shortens the camera's kind box to the body.
 */
const three = (v: unknown): [number, number, number] =>
  Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number" && Number.isFinite(n)) ? [v[0] * 1000, v[1] * 1000, v[2] * 1000] : [NaN, NaN, NaN];
const SHOP = config.shop as unknown as Record<string, unknown>;
const SLOT_MM = three(SHOP.cameraSlotM);
const LENS_MM = three(SHOP.cameraLensM);
/** H less T, ticks (B5515 (1)). */
const OUT_TICKS = 60;
const T = 600;
const PRINT_MM = KINDS.print.size.map((m) => m * 1000) as [number, number, number];

const makeStage = (tier: "rough" | "film"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier, standIn: () => {} } as unknown as Stage;
};
const ctx = { config } as unknown as Ctx;
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
/** A turn that is no turn about one axis alone. */
const TURNED: Quat = (() => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.7, -1.9, 0.4));
  return [q.x, q.y, q.z, q.w];
})();

interface Stand {
  world: World;
  camera: Thing;
  /** Draws the room at a tick (the frame's number is the tick's). */
  at: (tick: number) => void;
  /** The boxes, in mm in the camera's own space, of the drawn camera's model, by colour. */
  parts: () => { box: (colour: number) => THREE.Box3; has: (colour: number) => boolean; names: string[] };
  /** The papers drawn: every shape named `shop.slot.paper` that is shown, with its box in mm in the camera's own space. */
  papers: () => { box: THREE.Box3; colour: number; triangles: number; boxMade: boolean; sphereMade: boolean }[];
  /** Every shape named `shop.slot.paper`, shown or not. */
  paperShapes: () => number;
}

const stand = (tier: "rough" | "film"): Stand => {
  const stage = makeStage(tier);
  const drawer = buildShopScene(stage, ctx);
  const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.shop.bought = [{ uid: "bought.1", item: "camera", tick: 10 }];
  tableStandIn(world);
  const camera = world.things.list.find((x) => x.kind === "camera") as Thing;
  expect(camera, `${tier}: the camera thing is made`).toBeDefined();
  camera.p = [camera.p[0] + 0.07, camera.p[1] + 0.31, camera.p[2] - 0.05];
  camera.q = TURNED;
  const undo = (): THREE.Matrix4 => new THREE.Matrix4().compose(new THREE.Vector3(...camera.p), new THREE.Quaternion(...camera.q), new THREE.Vector3(1, 1, 1)).invert();
  const shown = (o: THREE.Object3D): boolean => {
    for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false;
    return true;
  };
  const v = new THREE.Vector3();
  return {
    world,
    camera,
    at: (tick) => {
      world.tick = tick;
      drawer.draw(world, frame(tick), closed, 500);
      stage.scene.updateMatrixWorld(true);
    },
    parts: () => {
      const model = drawer.activePropsGroup.children.find((m) => m.userData.thing === camera.id) as THREE.Object3D;
      expect(model, `${tier}: the camera's model is drawn`).toBeDefined();
      const back = undo();
      const boxes = new Map<number, THREE.Box3>();
      const c = new THREE.Color();
      model.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const own = (mesh.material as THREE.MeshStandardMaterial).color;
        const at = mesh.geometry.getAttribute("position");
        // A corner's colour is the material's times the corner's own (the rough tier's one shape).
        const corner = (mesh.material as THREE.MeshStandardMaterial).vertexColors ? mesh.geometry.getAttribute("color") : undefined;
        for (let i = 0; i < at.count; i++) {
          if (corner) c.setRGB(corner.getX(i) * own.r, corner.getY(i) * own.g, corner.getZ(i) * own.b);
          else c.copy(own);
          const colour = c.getHex();
          const box = boxes.get(colour) ?? new THREE.Box3();
          box.expandByPoint(v.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(back).multiplyScalar(1000));
          boxes.set(colour, box);
        }
      });
      const names = [...boxes.keys()].map((k) => k.toString(16).padStart(6, "0"));
      return {
        names,
        has: (colour) => boxes.has(colour),
        box: (colour) => {
          const b = boxes.get(colour);
          expect(b, `${tier}: a shape of the colour ${colour.toString(16).padStart(6, "0")} among ${names.join(" ")}`).toBeDefined();
          return b as THREE.Box3;
        },
      };
    },
    papers: () => {
      const back = undo();
      const out: ReturnType<Stand["papers"]> = [];
      stage.scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh || mesh.name !== "shop.slot.paper" || !shown(mesh)) return;
        const at = mesh.geometry.getAttribute("position");
        const box = new THREE.Box3();
        for (let i = 0; i < at.count; i++) box.expandByPoint(v.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(back).multiplyScalar(1000));
        const index = mesh.geometry.getIndex();
        out.push({ box, colour: (mesh.material as THREE.MeshStandardMaterial).color.getHex(), triangles: (index ? index.count : at.count) / 3, boxMade: mesh.geometry.boundingBox !== null, sphereMade: mesh.geometry.boundingSphere !== null });
      });
      return out;
    },
    paperShapes: () => {
      let n = 0;
      stage.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.name === "shop.slot.paper") n++; });
      return n;
    },
  };
};
const snap = (world: World, tick: number, n = 1): void => {
  world.shop.prints.push({ id: `print_${n}`, tick, developedAt: tick + Math.round(config.shop.printDevelopSeconds * config.clock.tickHz), subject: null });
};
const mm = (b: THREE.Box3): string => `x ${b.min.x.toFixed(2)} to ${b.max.x.toFixed(2)}, y ${b.min.y.toFixed(2)} to ${b.max.y.toFixed(2)}, z ${b.min.z.toFixed(2)} to ${b.max.z.toFixed(2)} mm`;

describe("the two numbers of the slot are in config.shop (B5482 (2), B5515 (1))", () => {
  it("W0: config.shop.printOutTicks is 60; config.shop.cameraSlotM and config.shop.cameraLensM are each three numbers of metres, and the lens the picture is taken from is the config's", () => {
    expect(SHOP.printOutTicks).toBe(OUT_TICKS);
    expect(SLOT_MM.every((v) => Number.isFinite(v)), `config.shop.cameraSlotM: ${JSON.stringify(SHOP.cameraSlotM)}`).toBe(true);
    expect(LENS_MM.every((v) => Number.isFinite(v)), `config.shop.cameraLensM: ${JSON.stringify(SHOP.cameraLensM)}`).toBe(true);
    // Written once: the print's picture reads the lens's place from the config, not from a number of its own.
    expect([...PRINT_PICTURE.lensAt]).toEqual(SHOP.cameraLensM);
    const own = fs.readFileSync(path.resolve(__dirname, "../src/shop/printpicture.ts"), "utf8");
    expect(/lensAt:\s*\[/.test(own), "src/shop/printpicture.ts writes lensAt as numbers of its own").toBe(false);
    // Under the camera's recharge: no two papers are on their way at once.
    expect(OUT_TICKS).toBeLessThan(Math.round(config.shop.cameraRechargeSeconds * config.clock.tickHz));
  });
});

describe("the card's picture keeps the camera's model as it was (B5491 (2))", () => {
  it("S1: the paper on the card's picture of the camera is the print's width against the body: 88.0 mm where the body is 120.1 mm, within 0.5 mm", () => {
    const model = buildShopPropMesh("camera");
    model.updateMatrixWorld(true);
    const wide = (colour: number): number => {
      const box = new THREE.Box3();
      const v = new THREE.Vector3();
      model.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh || (mesh.material as THREE.MeshStandardMaterial).color.getHex() !== colour) return;
        const at = mesh.geometry.getAttribute("position");
        for (let i = 0; i < at.count; i++) box.expandByPoint(v.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld));
      });
      expect(box.isEmpty(), `the card's model has a shape of the colour ${colour.toString(16).padStart(6, "0")}`).toBe(false);
      return box.max.x - box.min.x;
    };
    const paper = (wide(MODEL_PAPER) / wide(BODY)) * 120.14;
    console.log(`MEASURED: the card's model: its paper is ${paper.toFixed(2)} mm wide where its body is 120.14 mm`);
    expect(Math.abs(paper - 88.0)).toBeLessThanOrEqual(0.5);
  });
});

for (const tier of ["rough", "film"] as const) {
  describe(`the camera's slot and its paper, ${tier} tier (B5491 (2) and (3), B5515)`, () => {
    it("W1: no paper stands in or out of the slot when no print is on its way: before the first snap, on the snap's own tick, from H on, and with the camera put away", () => {
      const s = stand(tier);
      s.at(500);
      const before = s.parts();
      console.log(`MEASURED ${tier}: before the first snap the camera's model has the colours ${before.names.join(" ")}; ${s.papers().length} paper shown of ${s.paperShapes()} shapes of that name`);
      expect(before.has(MODEL_PAPER), "the model's own paper is not in the room").toBe(false);
      expect(before.has(MODEL_FIELD), "the dark field on the model's paper is not in the room").toBe(false);
      expect(s.papers()).toHaveLength(0);
      snap(s.world, T);
      const shownOn: number[] = [];
      for (const tick of [T, T + OUT_TICKS, T + OUT_TICKS + 1, T + OUT_TICKS + 2, T + 240, T + 2000]) {
        s.at(tick);
        if (s.papers().length > 0) shownOn.push(tick);
      }
      expect(shownOn, "the ticks a paper was shown on, of T, H, H + 1, H + 2, T + 240, T + 2000").toEqual([]);
      // On its way, and the camera put away: nothing of it is drawn.
      s.at(T + 30);
      expect(s.papers(), "T + 30, the camera in the room").toHaveLength(1);
      s.camera.where = "away";
      s.at(T + 31);
      expect(s.papers(), "T + 31, the camera away").toHaveLength(0);
      // Never more than the one shape, shown or not.
      expect(s.paperShapes()).toBeLessThanOrEqual(1);
    });

    it("W2: on every tick from T + 1 to H - 1 the paper is out of the slot by 107 mm x (tick - T) / 60, level, along the camera's +z, 88.0 mm wide, its near short edge on the slot's middle", () => {
      const s = stand(tier);
      snap(s.world, T);
      let worstLong = 0, worstWide = 0, worstAt = 0, seen = 0;
      const said: string[] = [];
      for (let tick = T + 1; tick <= T + OUT_TICKS - 1; tick++) {
        s.at(tick);
        const papers = s.papers();
        expect(papers, `tick ${tick}: one paper shown`).toHaveLength(1);
        const b = papers[0].box;
        seen++;
        const want = (PRINT_MM[2] * (tick - T)) / OUT_TICKS;
        const long = b.max.z - b.min.z, wide = b.max.x - b.min.x, thick = b.max.y - b.min.y;
        if (tick === T + 1 || tick === T + 30 || tick === T + OUT_TICKS - 1) said.push(`tick T + ${tick - T}: ${mm(b)}`);
        worstLong = Math.max(worstLong, Math.abs(long - want));
        worstWide = Math.max(worstWide, Math.abs(wide - 88.0));
        worstAt = Math.max(worstAt, Math.abs((b.min.x + b.max.x) / 2 - SLOT_MM[0]), Math.abs((b.min.y + b.max.y) / 2 - SLOT_MM[1]), Math.abs(b.min.z - SLOT_MM[2]));
        expect(Math.abs(long - want), `tick ${tick}: ${long.toFixed(3)} mm out against ${want.toFixed(3)}`).toBeLessThanOrEqual(0.05);
        expect(Math.abs(wide - 88.0), `tick ${tick}: ${wide.toFixed(3)} mm wide`).toBeLessThanOrEqual(0.5);
        // Level and along +z in the camera's own space: its box there is the print's own thickness, no more.
        expect(Math.abs(thick - PRINT_MM[1]), `tick ${tick}: ${thick.toFixed(3)} mm thick in the camera's space`).toBeLessThanOrEqual(0.01);
        // Its near short edge's middle on the slot's middle, no more than 1.0 mm off.
        expect(Math.abs((b.min.x + b.max.x) / 2 - SLOT_MM[0]), `tick ${tick}: across`).toBeLessThanOrEqual(1.0);
        expect(Math.abs((b.min.y + b.max.y) / 2 - SLOT_MM[1]), `tick ${tick}: up`).toBeLessThanOrEqual(1.0);
        expect(Math.abs(b.min.z - SLOT_MM[2]), `tick ${tick}: the near edge along`).toBeLessThanOrEqual(1.0);
      }
      console.log(`MEASURED ${tier}: ${seen} ticks from T + 1 to H - 1, a paper on each; ${said.join("; ")}; the worst: ${worstLong.toFixed(4)} mm off the length owed, ${worstWide.toFixed(4)} mm off 88.0 wide, ${worstAt.toFixed(3)} mm off the slot's middle`);
      expect(seen).toBe(OUT_TICKS - 1);
    });

    it("W3: the paper is the print's own: its colour, its thickness, 12 triangles, its box and sphere made at the build; a second snap's paper comes out the same way", () => {
      const s = stand(tier);
      snap(s.world, T);
      s.at(T + 45);
      const first = s.papers();
      expect(first).toHaveLength(1);
      console.log(`MEASURED ${tier}: the paper at T + 45: colour ${first[0].colour.toString(16).padStart(6, "0")} (the print's ${KINDS.print.colour.toString(16).padStart(6, "0")}), ${first[0].triangles} triangles, ${mm(first[0].box)}`);
      expect(first[0].colour).toBe(KINDS.print.colour);
      expect(first[0].triangles).toBe(12);
      expect(first[0].boxMade).toBe(true);
      expect(first[0].sphereMade).toBe(true);
      const T2 = T + 400;
      snap(s.world, T2, 2);
      s.at(T2);
      expect(s.papers(), "the second snap's own tick").toHaveLength(0);
      s.at(T2 + 15);
      const second = s.papers();
      expect(second).toHaveLength(1);
      expect(Math.abs(second[0].box.max.z - second[0].box.min.z - (PRINT_MM[2] * 15) / OUT_TICKS)).toBeLessThanOrEqual(0.05);
      expect(s.paperShapes()).toBe(1);
    });

    it("S2: the slot as drawn is no narrower than the print that leaves by it, and neither it nor the paper is wider than the body's front, which stands 120.1 mm wide", () => {
      const s = stand(tier);
      snap(s.world, T);
      s.at(T + 30);
      const parts = s.parts();
      const body = parts.box(BODY), mouth = parts.box(MOUTH), paper = s.papers()[0]?.box;
      expect(paper, "a paper at T + 30").toBeDefined();
      const front = body.max.x - body.min.x;
      console.log(`MEASURED ${tier}: the body ${front.toFixed(2)} mm wide, its front face at z ${body.max.z.toFixed(2)} mm; the slot's mouth ${mm(mouth)}; the paper ${(paper.max.x - paper.min.x).toFixed(2)} mm wide`);
      expect(Math.abs(front - 120.1)).toBeLessThanOrEqual(0.1);
      expect(mouth.max.x - mouth.min.x).toBeGreaterThanOrEqual(PRINT_MM[0]);
      expect(mouth.max.y - mouth.min.y).toBeGreaterThanOrEqual(PRINT_MM[1]);
      for (const b of [mouth, paper]) {
        expect(b.min.x).toBeGreaterThanOrEqual(body.min.x);
        expect(b.max.x).toBeLessThanOrEqual(body.max.x);
      }
      // The paper passes through the mouth: within it across and up.
      expect(paper.min.x).toBeGreaterThanOrEqual(mouth.min.x);
      expect(paper.max.x).toBeLessThanOrEqual(mouth.max.x);
      expect(paper.min.y).toBeGreaterThanOrEqual(mouth.min.y);
      expect(paper.max.y).toBeLessThanOrEqual(mouth.max.y);
    });

    it("S3: the drawn slot's middle is config.shop.cameraSlotM and the drawn lens's front is config.shop.cameraLensM, each within 0.1 mm", () => {
      const s = stand(tier);
      s.at(500);
      const parts = s.parts();
      const mouth = parts.box(MOUTH), body = parts.box(BODY), glass = parts.box(GLASS);
      // The slot's middle: the mouth's middle across and up, on the body's front face.
      const slot = [(mouth.min.x + mouth.max.x) / 2, (mouth.min.y + mouth.max.y) / 2, body.max.z];
      // The lens's front: the glass's middle across and up, at its front.
      const lens = [(glass.min.x + glass.max.x) / 2, (glass.min.y + glass.max.y) / 2, glass.max.z];
      console.log(`MEASURED ${tier}: the slot's middle ${slot.map((c) => c.toFixed(2)).join(" ")} mm; the lens's front ${lens.map((c) => c.toFixed(2)).join(" ")} mm`);
      for (let i = 0; i < 3; i++) {
        expect(Math.abs(slot[i] - SLOT_MM[i]), `the slot's middle, axis ${i}: ${slot[i].toFixed(2)} mm against the config's ${SLOT_MM[i]}`).toBeLessThanOrEqual(0.1);
        expect(Math.abs(lens[i] - LENS_MM[i]), `the lens's front, axis ${i}: ${lens[i].toFixed(2)} mm against the config's ${LENS_MM[i]}`).toBeLessThanOrEqual(0.1);
      }
      // The mouth lies on the front face: it stands no more than 1.0 mm out of it.
      expect(mouth.max.z - body.max.z).toBeLessThanOrEqual(1.0);
      expect(mouth.max.z).toBeGreaterThanOrEqual(body.max.z);
    });
  });
}
