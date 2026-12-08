import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import {
  buildLights,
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
      expect(mats[name].customProgramCacheKey()).toContain("handFillV2");
    }
    for (const name of HAND_CUFF_LIFT_NAMES) {
      expect(mats[name].customProgramCacheKey()).toContain("handCuffLiftV1");
    }
    for (const name of HAND_EXEMPT_NAMES) {
      expect(mats[name].customProgramCacheKey()).not.toContain("handFillV2");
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
});
