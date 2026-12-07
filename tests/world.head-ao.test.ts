import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, SAL_HEAD_AO_EXPONENT, type LightsNow } from "../src/world/lights";

const makeFrame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: -1,
  seed: 1987,
  tier,
  diagnostic: "none",
  captions: false,
});

const makeNow = (lamp = 1): LightsNow => ({
  lamp,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
});

describe("B1236 (2) / B1244 (2)(b): Sal _HEAD_AO exponent locked at 0.0", () => {
  it("exports SAL_HEAD_AO_EXPONENT as 0.0", () => {
    expect(SAL_HEAD_AO_EXPONENT).toBe(0.0);
  });

  it("applies no _HEAD_AO darkening term to Sal's head on rough or film", () => {
    for (const tier of ["rough", "film"] as const) {
      const scene = new THREE.Scene();
      const lights = buildLights(scene, [0, 2.0, -3.5]);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
      geo.setAttribute("_head_ao", new THREE.BufferAttribute(new Float32Array([0.5, 0.5, 0.5]), 1));
      const mat = new THREE.MeshStandardMaterial({ name: "clay_head.004" });
      const head = new THREE.Mesh(geo, mat);
      head.name = "head";
      scene.add(head);

      lights.set(makeNow(1), makeFrame(tier));

      const fakeShader = {
        uniforms: {} as Record<string, unknown>,
        vertexShader: "#include <common>\n#include <worldpos_vertex>\n",
        fragmentShader: "#include <common>\n#include <lights_fragment_end>\n",
      };
      mat.onBeforeCompile(fakeShader as never, {} as never);
      expect(fakeShader.vertexShader).not.toContain("_head_ao");
      expect(fakeShader.fragmentShader).not.toContain("vHeadAo");
    }
  });
});
