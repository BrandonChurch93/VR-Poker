// B1570 (5) / B1615 (5): Donnie neck-to-chin step mend:
// widened hfDownCap (-0.02..-0.85) on Donnie head + lamp-scaled shadow fill on Donnie's neck (donnie_clay_skin).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, DONNIE_NECK_FILL_STRENGTH, type LightsNow } from "../src/world/lights";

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

const compileMat = (manName: string, meshName: string, matName: string, lamp: number) => {
  const root = new THREE.Group();
  const lights = buildLights(root, [0, 2.0, -2.5]);
  const grp = new THREE.Group();
  grp.name = `${manName}.built`;
  const mat = new THREE.MeshStandardMaterial({ name: matName });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat);
  mesh.name = meshName;
  grp.add(mesh);
  root.add(grp);
  lights.set(lightsNow(lamp), frame("film"));
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n#include <worldpos_vertex>\n",
    fragmentShader: "#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <lights_fragment_end>\n",
  };
  mat.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
  return { shader };
};

describe("B1570 (5) / B1615 (5) Donnie neck step mend", () => {
  it("exports positive DONNIE_NECK_FILL_STRENGTH and widens hfDownCap on Donnie head + neck fill on donnie_clay_skin", () => {
    expect(DONNIE_NECK_FILL_STRENGTH).toBeGreaterThan(0.15);
    expect(DONNIE_NECK_FILL_STRENGTH).toBeLessThan(0.75);

    const head = compileMat("donnie", "head", "donnie_clay_face", 1);
    expect(head.shader.fragmentShader).toContain("smoothstep(-0.02, -0.85, hfN.y)");

    const body = compileMat("donnie", "body", "donnie_clay_skin", 1);
    expect(body.shader.fragmentShader).toContain("bsDonnieNeck");
    expect(body.shader.fragmentShader).toContain("uBodySkinLamp");
  });

  it("drops uBodySkinLamp to zero when the lamp is out", () => {
    const off = compileMat("donnie", "body", "donnie_clay_skin", 0);
    const u = off.shader.uniforms.uBodySkinLamp?.value as THREE.Vector3;
    expect(u.x).toBe(0);
    expect(u.y).toBe(0);
    expect(u.z).toBe(0);
  });
});
