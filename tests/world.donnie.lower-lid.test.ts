import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import {
  buildLights,
  DONNIE_LOWER_LID_LAUGH_SHADE,
  type LightsNow,
} from "../src/world/lights";

const frame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 33,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 1987,
  tier,
  diagnostic: "none",
  captions: false,
});

const lightsNow = (lamp: number): LightsNow => ({
  lamp,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
});

describe("Donnie lower-lid laugh shade (B3031 (4) / B3164 (1) / m123)", () => {
  it("exports the m123 lower-lid attenuation constants", () => {
    expect(DONNIE_LOWER_LID_LAUGH_SHADE.minScale).toBeCloseTo(0.30, 5);
    expect(DONNIE_LOWER_LID_LAUGH_SHADE.xLo).toBeLessThan(DONNIE_LOWER_LID_LAUGH_SHADE.xHi);
    expect(DONNIE_LOWER_LID_LAUGH_SHADE.xOutLo).toBeLessThan(DONNIE_LOWER_LID_LAUGH_SHADE.xOutHi);
    expect(DONNIE_LOWER_LID_LAUGH_SHADE.yLo).toBeLessThan(DONNIE_LOWER_LID_LAUGH_SHADE.yHi);
    expect(DONNIE_LOWER_LID_LAUGH_SHADE.yTopLo).toBeLessThan(DONNIE_LOWER_LID_LAUGH_SHADE.yTopHi);
    expect(DONNIE_LOWER_LID_LAUGH_SHADE.upLo).toBeLessThan(DONNIE_LOWER_LID_LAUGH_SHADE.upHi);
  });

  it("injects uDonnieLowerLidGain on Donnie head skin only and drops to 0 when the lamp is out", () => {
    const root = new THREE.Group();

    const makeHead = (manName: string, matName: string) => {
      const man = new THREE.Group();
      man.name = manName;
      const mat = new THREE.MeshStandardMaterial({ name: matName });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat);
      mesh.name = "head";
      man.add(mesh);
      root.add(man);
      return mat;
    };

    const donnieMat = makeHead("donnie.built", "donnie_clay_skin");
    const salMat = makeHead("sal.built", "sal_clay_skin");
    const vinceMat = makeHead("vince.built", "vince_clay_skin");

    const lights = buildLights(root, [1.2, 2.0, -1.9]);
    lights.set(lightsNow(1), frame("film"));

    expect(donnieMat.customProgramCacheKey?.()).toContain("|dl1");
    expect(salMat.customProgramCacheKey?.()).not.toContain("|dl1");
    expect(vinceMat.customProgramCacheKey?.()).not.toContain("|dl1");

    const compileMat = (mat: THREE.MeshStandardMaterial) => {
      const shader = {
        uniforms: {} as Record<string, { value: unknown }>,
        vertexShader: "#include <common>\n#include <worldpos_vertex>\n",
        fragmentShader:
          "#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <lights_fragment_end>\n",
      };
      mat.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
      return shader;
    };

    const dShader = compileMat(donnieMat);
    expect(dShader.fragmentShader).toContain("uniform float uDonnieLowerLidGain;");
    expect(dShader.fragmentShader).toContain("float dlScale = mix(1.0, 0.30, dlMask);");
    expect(dShader.uniforms.uDonnieLowerLidGain?.value).toBeGreaterThan(0.5);

    const sShader = compileMat(salMat);
    expect(sShader.fragmentShader).not.toContain("uDonnieLowerLidGain");

    // Lamp out drops gain to 0
    lights.set(lightsNow(0), frame("film"));
    expect(dShader.uniforms.uDonnieLowerLidGain?.value).toBe(0);
  });
});
