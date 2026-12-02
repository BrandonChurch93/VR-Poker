// The stand-in drawing of the table, built with no browser: three.js makes shapes without one. What is
// checked is what the picture stands on: every thing has one flagged shape at its place, and the line is drawn where the rule puts it.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn, standInsSeen, STAND_IN_MARK } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { KINDS, LINE, SEAT_NAMES, SEATS, TABLE, VIEW_FROM_ABOVE, VIEW_FROM_SEAT, isPastTheLine, system } from "../src/scenes/table";
import { FLAGGED_PARTS, VIEWS, applyView } from "../src/scenes/table/draw";

const build = async () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  system.init(world, ctx);
  const root = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 30);
  const stage = { root, scene: new THREE.Scene(), camera, tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  await system.build!(stage, ctx);
  const frame = { diagnostic: "none" } as FrameInfo;
  system.draw!(world, frame);
  return { world, root, camera, frame };
};
const meshesOf = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => void ((o as THREE.Mesh).isMesh && out.push(o as THREE.Mesh)));
  return out;
};

describe("the table drawn as stand-ins", () => {
  it("has a flag written out for the part of every kind of loose thing", () => {
    for (const [name, kind] of Object.entries(KINDS)) expect(FLAGGED_PARTS, `${name}: ${kind.part}`).toContain(kind.part);
  });

  it("draws every thing of the world as one plain unlit shape at its place, flagged as a stand-in", async () => {
    const { world, root } = await build();
    const meshes = meshesOf(root);
    for (const t of world.things.list) {
      const mesh = meshes.find((m) => m.name === t.id)!;
      expect(mesh, t.id).toBeTruthy();
      expect(mesh.visible).toBe(true);
      expect(mesh.position.toArray()).toEqual(t.p);
      expect(mesh.quaternion.toArray()).toEqual(t.q);
      expect(mesh.userData[STAND_IN_MARK]).toBe(KINDS[t.kind].part);
    }
    // Every drawn shape but T's reach guide is flagged, and none of them takes light.
    for (const m of meshes) {
      const guide = m.parent?.name.startsWith("reach line") ?? false;
      expect(typeof m.userData[STAND_IN_MARK] === "string" || guide, m.name).toBe(true);
      for (const material of [m.material].flat()) expect((material as THREE.MeshBasicMaterial).isMeshBasicMaterial).toBe(true);
    }
    for (const id of ["table.table", "table.felt", "table.rail", "table.the-line", "table.chairs", "table.side-table", "table.side-crate", "table.thing.liquid", "table.thing.cards"]) expect(standInsSeen()).toContain(id);
  });

  it("lays the page's ranking card picture on the ranking card, whole and unstretched, inside the card's box", async () => {
    const { root } = await build();
    const face = meshesOf(root).find((m) => m.name === "ranking_card face")!;
    expect(face).toBeTruthy();
    expect(face.parent!.name).toBe("ranking_card");
    expect(face.userData[STAND_IN_MARK]).toBe("table.words.ranking-card");
    const material = face.material as THREE.MeshBasicMaterial;
    expect(material.isMeshBasicMaterial).toBe(true);
    expect((material.map as THREE.DataTexture).image.width).toBeGreaterThan(100);
    const { widthM, heightM, shrink } = face.userData.readAt as { widthM: number; heightM: number; shrink: number };
    const plane = (face.geometry as THREE.PlaneGeometry).parameters;
    const box = KINDS.ranking_card.size;
    expect(plane.width).toBeLessThanOrEqual(box[0] + 1e-9);
    expect(plane.height).toBeLessThanOrEqual(box[2] + 1e-9);
    expect(plane.width / plane.height).toBeCloseTo(widthM / heightM, 9);
    // Its upper side, facing up, just over the card. And the open end, written down where it is seen: the
    // card on the felt is smaller than the size its words are read at.
    face.updateWorldMatrix(true, false);
    expect(new THREE.Vector3(0, 0, 1).transformDirection(face.matrixWorld).y).toBeGreaterThan(0.999);
    expect(shrink).toBeLessThan(1);
  });

  it("draws the line on the ring of LINE.radius, an arc before every seat, just over the felt", async () => {
    const { root } = await build();
    const stitches = meshesOf(root).filter((m) => m.userData[STAND_IN_MARK] === "table.the-line");
    expect(stitches.length).toBeGreaterThanOrEqual(SEAT_NAMES.length);
    const seen = new Set<string>();
    for (const m of stitches) {
      const at = m.geometry.getAttribute("position");
      for (let i = 0; i < at.count; i++) {
        const r = Math.hypot(at.getX(i), at.getZ(i));
        expect(Math.abs(r - LINE.radius)).toBeLessThanOrEqual(0.0041);
        expect(at.getY(i)).toBeGreaterThan(TABLE.feltY);
        expect(at.getY(i)).toBeLessThan(TABLE.feltY + 0.002);
        // Which seat's quarter this stitch lies in.
        for (const s of SEAT_NAMES) if ((-SEATS[s].facing[0] * at.getX(i) - SEATS[s].facing[1] * at.getZ(i)) / r > Math.cos(LINE.halfAngle) + 1e-6) seen.add(s);
      }
    }
    expect([...seen].sort()).toEqual([...SEAT_NAMES].sort());
    // The drawn line is the rule's line: a step inside it is past the line, a step outside is not.
    expect(isPastTheLine([0, LINE.radius - 0.005])).toBe(true);
    expect(isPastTheLine([0, LINE.radius + 0.005])).toBe(false);
  });

  it("has the two named views, and from each the player's arc of the line is inside the picture", async () => {
    const { camera } = await build();
    expect(Object.keys(VIEWS).sort()).toEqual(["table.player", "table.top"]);
    for (const view of [VIEW_FROM_ABOVE, VIEW_FROM_SEAT]) {
      applyView(camera, view);
      camera.updateMatrixWorld(true);
      for (let i = -4; i <= 4; i++) {
        const a = (LINE.halfAngle * i) / 4;
        const p = new THREE.Vector3(Math.sin(a) * LINE.radius, TABLE.feltY, Math.cos(a) * LINE.radius).project(camera);
        expect(Math.abs(p.x), `${view.name} x`).toBeLessThan(0.9);
        expect(Math.abs(p.y), `${view.name} y`).toBeLessThan(0.9);
        expect(p.z).toBeLessThan(1);
      }
    }
    // From above the player's edge is at the bottom of the picture, as in T.
    applyView(camera, VIEW_FROM_ABOVE);
    camera.updateMatrixWorld(true);
    expect(new THREE.Vector3(0, TABLE.feltY, TABLE.radius).project(camera).y).toBeLessThan(0);
    expect(new THREE.Vector3(0.3, TABLE.feltY, 0).project(camera).x).toBeGreaterThan(0);
  });
});
