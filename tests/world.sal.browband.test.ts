// B1576 (6) / B1615 (2): lamp-scaled warm indirect lift on Sal's brow-to-lid skin band
// (rest-pose y in [-0.005, 0.030], front z > 0.005, warm skin hue + luma gate).
// Zero new draws, zero new lights; drops to 0 when the lamp is out; never applied to Vince or Donnie.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, SAL_BROW_BAND_STRENGTH, type LightsNow } from "../src/world/lights";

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

const compileHeadMat = (manName: string, matName: string, lamp: number) => {
  const root = new THREE.Group();
  const lights = buildLights(root, [0, 2.0, -2.5]);
  const head = new THREE.Group();
  head.name = `${manName}.built`;
  const mat = new THREE.MeshStandardMaterial({ name: matName });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat);
  mesh.name = "head";
  head.add(mesh);
  root.add(head);
  lights.set(lightsNow(lamp), frame("film"));
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n#include <worldpos_vertex>\n",
    fragmentShader: "#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <lights_fragment_end>\n",
  };
  mat.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
  return { shader, mat, lights };
};

describe("B1576 (6) / B1615 (2) Sal brow-to-lid band lift", () => {
  it("exports positive SAL_BROW_BAND_STRENGTH and injects brow-to-lid lift on Sal head only", () => {
    expect(SAL_BROW_BAND_STRENGTH).toBeGreaterThan(0.1);
    expect(SAL_BROW_BAND_STRENGTH).toBeLessThan(0.5);

    const sal = compileHeadMat("sal", "clay_head.004", 1);
    expect(sal.shader.fragmentShader).toContain("sbMask");
    expect(sal.shader.fragmentShader).toContain("vHeadRestPos.y");
    expect(sal.shader.fragmentShader).toContain("uHeadFeltLamp");

    const vince = compileHeadMat("vince", "vince_clay_face", 1);
    expect(vince.shader.fragmentShader).not.toContain("sbMask");

    const donnie = compileHeadMat("donnie", "donnie_clay_face", 1);
    expect(donnie.shader.fragmentShader).not.toContain("sbMask");
  });

  it("drops uHeadFeltLamp to zero when the lamp is out", () => {
    const salOff = compileHeadMat("sal", "clay_head.004", 0);
    const u = salOff.shader.uniforms.uHeadFeltLamp?.value as THREE.Vector3;
    expect(u.x).toBe(0);
    expect(u.y).toBe(0);
    expect(u.z).toBe(0);
  });
});
