// B1570 (4) / B1615 (4): Donnie hair warm-brown hue grade (red 0.695 or 0.725, green 1.500, blue 2.080)
// on both film (donnie_clay_hair) and rough (donnie_clay_face hair-region mask), zero when lamp=0.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, DONNIE_HAIR_HUE_SCALE, type LightsNow } from "../src/world/lights";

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

const compileDonnieMat = (meshName: string, matName: string, lamp: number) => {
  const root = new THREE.Group();
  const lights = buildLights(root, [0, 2.0, -2.5]);
  const head = new THREE.Group();
  head.name = "donnie.built";
  const mat = new THREE.MeshStandardMaterial({ name: matName });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat);
  mesh.name = meshName;
  head.add(mesh);
  root.add(head);
  lights.set(lightsNow(lamp), frame("film"));
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n#include <worldpos_vertex>\n",
    fragmentShader: "#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <lights_fragment_end>\n",
  };
  mat.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
  return { shader };
};

describe("B1570 (4) / B1615 (4) Donnie hair hue grade", () => {
  it("exports DONNIE_HAIR_HUE_SCALE and injects it into both film donnie_clay_hair and rough donnie_clay_face", () => {
    expect(DONNIE_HAIR_HUE_SCALE).toHaveLength(3);
    expect(DONNIE_HAIR_HUE_SCALE[0]).toBeGreaterThanOrEqual(0.69);
    expect(DONNIE_HAIR_HUE_SCALE[0]).toBeLessThanOrEqual(0.73);
    expect(DONNIE_HAIR_HUE_SCALE[1]).toBeCloseTo(1.5, 3);
    expect(DONNIE_HAIR_HUE_SCALE[2]).toBeCloseTo(2.08, 3);

    const vecStr = `vec3(${DONNIE_HAIR_HUE_SCALE[0].toFixed(3)}, ${DONNIE_HAIR_HUE_SCALE[1].toFixed(3)}, ${DONNIE_HAIR_HUE_SCALE[2].toFixed(3)})`;
    const filmHair = compileDonnieMat("hair", "donnie_clay_hair", 1);
    expect(filmHair.shader.fragmentShader).toContain(vecStr);
    expect(filmHair.shader.uniforms.uDonnieHairGain?.value).toBeCloseTo(1, 3);
    const roughHead = compileDonnieMat("head", "donnie_clay_face", 1);
    expect(roughHead.shader.fragmentShader).toContain(vecStr);
  });

  it("drops uDonnieHairGain to zero when the lamp is out", () => {
    const off = compileDonnieMat("hair", "donnie_clay_hair", 0);
    expect(off.shader.uniforms.uDonnieHairGain?.value).toBe(0);
  });
});
