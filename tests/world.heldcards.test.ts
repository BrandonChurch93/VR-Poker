import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import {
  buildLights,
  CARD_HELD_ATTR,
  HAND_CUFF_LIFT_NAMES,
  HAND_EXEMPT_NAMES,
  HAND_FILL_NAMES,
  HELD_CARD_FILL_UNIFORM,
  HELD_CARD_FILL_YOU_COLOR,
  HELD_CARD_FILL_YOU_FROM_POINT,
  HELD_CARD_FILL_YOU_FROM_UNIFORM,
  HELD_CARD_FILL_YOU_UNIFORM,
  type LightsNow,
} from "../src/world/lights";
import { buildTable, CARD_HELD_EASE_TICKS, disposeTable } from "../src/scenes/table/draw";
import * as table from "../src/scenes/table";
import { config } from "../src/core/config";

const frame = (tier: "rough" | "film" = "rough"): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: -1,
  seed: 1987,
  tier,
  diagnostic: "none",
  captions: false,
});

const now = (lamp: number): LightsNow => ({
  lamp,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
});

describe("B1292 (4) / B1280 (3) held-card fills and player hand cuff lift", () => {
  it("exports HELD_CARD_FILL_YOU_UNIFORM and HELD_CARD_FILL_YOU_FROM_UNIFORM, scales with lamp, and zeros at lamp=0", () => {
    const scene = new THREE.Group();
    const lights = buildLights(scene, [1.2, 2.0, -1.9]);

    lights.set(now(1), frame("rough"));
    expect(HELD_CARD_FILL_UNIFORM.value.x).toBeGreaterThan(0);
    expect(HELD_CARD_FILL_YOU_UNIFORM.value.x).toBeCloseTo(HELD_CARD_FILL_YOU_COLOR[0], 6);
    expect(HELD_CARD_FILL_YOU_UNIFORM.value.y).toBeCloseTo(HELD_CARD_FILL_YOU_COLOR[1], 6);
    expect(HELD_CARD_FILL_YOU_UNIFORM.value.z).toBeCloseTo(HELD_CARD_FILL_YOU_COLOR[2], 6);
    expect(HELD_CARD_FILL_YOU_FROM_UNIFORM.value.toArray()).toEqual([...HELD_CARD_FILL_YOU_FROM_POINT]);

    lights.set(now(0), frame("rough"));
    expect(HELD_CARD_FILL_UNIFORM.value.toArray()).toEqual([0, 0, 0]);
    expect(HELD_CARD_FILL_YOU_UNIFORM.value.toArray()).toEqual([0, 0, 0]);
  });

  it("tags film-tier hand fill meshes and denim cuff meshes without touching exempt meshes", () => {
    const scene = new THREE.Group();
    const mats: Record<string, THREE.MeshStandardMaterial> = {};
    for (const name of [...HAND_FILL_NAMES, ...HAND_CUFF_LIFT_NAMES, ...HAND_EXEMPT_NAMES]) {
      const mat = new THREE.MeshStandardMaterial({ name: `mat_${name}` });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat);
      mesh.name = name;
      scene.add(mesh);
      mats[name] = mat;
    }

    const lights = buildLights(scene, [1.2, 2.0, -1.9]);
    lights.set(now(1), frame("film"));

    for (const name of HAND_FILL_NAMES) {
      expect(mats[name].customProgramCacheKey()).toContain("handFillV1");
    }
    for (const name of HAND_CUFF_LIFT_NAMES) {
      expect(mats[name].customProgramCacheKey()).toContain("handCuffLiftV1");
    }
    for (const name of HAND_EXEMPT_NAMES) {
      expect(mats[name].customProgramCacheKey()).not.toContain("handFillV1");
      expect(mats[name].customProgramCacheKey()).not.toContain("handCuffLiftV1");
    }
  });

  it("B1352 (1): injects heldCardYouV1 on 'every card' gated to player-held card faces (raised y, +z, face UV > 0.33)", () => {
    const scene = new THREE.Group();
    const cardMat = new THREE.MeshStandardMaterial({ name: "table_card_mat" });
    const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.001, 0.09), cardMat);
    cardMesh.name = "every card";
    const feltMat = new THREE.MeshStandardMaterial({ name: "felt_mat" });
    const feltMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.01, 1), feltMat);
    feltMesh.name = "tablefelt";
    scene.add(cardMesh, feltMesh);

    const lights = buildLights(scene, [1.2, 2.0, -1.9]);
    lights.set(now(1), frame("film"));

    expect(cardMat.customProgramCacheKey?.()).toContain("heldCardYouV1");
    expect(feltMat.customProgramCacheKey?.()).not.toContain("heldCardYouV1");

    const shader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: "#include <common>\n#include <worldpos_vertex>",
      fragmentShader: "#include <common>\n#include <lights_fragment_end>",
    };
    cardMat.onBeforeCompile(shader as never, {} as never);
    expect(shader.uniforms.uHeldCardFillYou).toBe(HELD_CARD_FILL_YOU_UNIFORM);
    expect(shader.uniforms.uHeldCardFillYouFrom).toBe(HELD_CARD_FILL_YOU_FROM_UNIFORM);
    expect(shader.fragmentShader).toContain("smoothstep(0.90, 0.96, vHeldCardWorldPos.y)");
    expect(shader.fragmentShader).toContain("step(0.33, vMapUv.y)");
  });

  it("B1377 (1)/(4): reads per-instance cardHeld attribute and drops the place gate when cardHeld is present", () => {
    const scene = new THREE.Group();
    const cardGeom = new THREE.BoxGeometry(0.06, 0.001, 0.09);
    cardGeom.setAttribute(CARD_HELD_ATTR, new THREE.InstancedBufferAttribute(new Float32Array(52), 1));
    const cardMat = new THREE.MeshStandardMaterial({ name: "table_card_mat_attr" });
    const cardMesh = new THREE.Mesh(cardGeom, cardMat);
    cardMesh.name = "every card";
    scene.add(cardMesh);

    const lights = buildLights(scene, [1.2, 2.0, -1.9]);
    lights.set(now(1), frame("film"));

    expect(cardMat.customProgramCacheKey?.()).toContain("heldCardYouV2Attr");
    const shader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: "#include <common>\n#include <worldpos_vertex>",
      fragmentShader: "#include <common>\n#include <lights_fragment_end>",
    };
    cardMat.onBeforeCompile(shader as never, {} as never);
    expect(shader.vertexShader).toContain(`attribute float ${CARD_HELD_ATTR};`);
    expect(shader.fragmentShader).toContain("clamp(vCardHeld, 0.0, 1.0)");
    expect(shader.fragmentShader).not.toContain("smoothstep(0.90, 0.96");
  });

  it("B1377 (2)/(3)/(4) & B1435 (5): eases player cardHeld 0->1 over CARD_HELD_EASE_TICKS on pick-up and 1->0 on put-down; dealt card in flight and men's cards read 0", async () => {
    const scene = new THREE.Scene();
    const root = new THREE.Group();
    scene.add(root);
    const stage = { scene, root, tier: "rough", standIn: () => {} };
    const ctx = { clock: { dt: 1 / 60, fixed: 1 / 60 }, config };
    await buildTable(stage as never, ctx as never);
    try {
      const makeCard = (id: string, where: string, heldBy: string | null, seat: string, y = 0.78) => ({
        id,
        kind: "card",
        p: [0, y, 0.4],
        q: [0, 0, 0, 1],
        v: [0, 0, 0],
        w: [0, 0, 0],
        asleep: false,
        heldBy,
        where,
        owner: null,
        data: { index: 0, seat, spot: where === "hand" || where === "man" ? "fan" : "row", slot: 0 },
      });

      const readHeldById = (id: string): number => {
        let mesh: THREE.InstancedMesh | null = null;
        scene.traverse((o) => {
          if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
        });
        expect(mesh).not.toBeNull();
        const rows = (mesh!.userData.rows as string[]) ?? [];
        const row = rows.indexOf(id);
        expect(row).toBeGreaterThanOrEqual(0);
        const attr = mesh!.geometry.getAttribute(CARD_HELD_ATTR) as THREE.InstancedBufferAttribute;
        expect(attr).toBeDefined();
        return attr.getX(row);
      };

      const playerCard = makeCard("card.you.0", "table", null, "You", 0.76);
      const dealtFlying = makeCard("card.deal.1", "air", null, "You", 0.98);
      const salCard = makeCard("card.sal.2", "man", null, "Sal", 1.02);
      const vinceCard = makeCard("card.vince.3", "man", null, "Vince", 1.02);
      const donnieCard = makeCard("card.donnie.4", "man", null, "Donnie", 1.02);
      const world = {
        things: { list: [playerCard, dealtFlying, salCard, vinceCard, donnieCard] },
        men: {},
      };

      // Tick 0: all at rest (player card on table)
      table.system.draw?.(world as never, { ...frame("rough"), tick: 0 });
      expect(readHeldById("card.you.0")).toBe(0);
      expect(readHeldById("card.deal.1")).toBe(0);
      expect(readHeldById("card.sal.2")).toBe(0);
      expect(readHeldById("card.vince.3")).toBe(0);
      expect(readHeldById("card.donnie.4")).toBe(0);

      // Pick-up at tick 1..8: eases 0 -> 1 in 8 ticks (1/8 per tick)
      playerCard.where = "hand";
      playerCard.heldBy = "left";
      for (let t = 1; t <= CARD_HELD_EASE_TICKS; t++) {
        table.system.draw?.(world as never, { ...frame("rough"), tick: t });
        expect(readHeldById("card.you.0")).toBeCloseTo(t / CARD_HELD_EASE_TICKS, 6);
        expect(readHeldById("card.deal.1")).toBe(0);
        expect(readHeldById("card.sal.2")).toBe(0);
        expect(readHeldById("card.vince.3")).toBe(0);
        expect(readHeldById("card.donnie.4")).toBe(0);
      }

      // Put-down at tick 9..16: eases 1 -> 0 in 8 ticks
      playerCard.where = "table";
      playerCard.heldBy = null;
      for (let k = 1; k <= CARD_HELD_EASE_TICKS; k++) {
        table.system.draw?.(world as never, { ...frame("rough"), tick: CARD_HELD_EASE_TICKS + k });
        expect(readHeldById("card.you.0")).toBeCloseTo(1 - k / CARD_HELD_EASE_TICKS, 6);
      }
    } finally {
      disposeTable();
    }
  });
});
