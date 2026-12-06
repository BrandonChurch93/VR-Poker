// B1615 (3) / B1619 (6): unified cornea catchlight placement for Sal, Vince, and Donnie
// (upper-disc ~1:00-1:30 position from F1/V1; one and the same code for all six eyes; zero when lamp=0).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildLights, tagBuiltEyes, type EyePointUniforms } from "../src/world/lights";
import { eyesPointConfig } from "../src/world/look";

const compileEye = (manName: string, matName: string) => {
  const root = new THREE.Group();
  const man = new THREE.Group();
  man.name = `${manName}.built`;
  const mat = new THREE.MeshStandardMaterial({ name: matName });
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), mat);
  eye.name = "eyeball_L";
  man.add(eye);
  root.add(man);
  const uniforms: EyePointUniforms = {
    uEyeBulbPos: { value: new THREE.Vector3(0, 1.61, 0) },
    uEyeBulbColor: { value: new THREE.Vector3(1, 1, 1) },
    uEyeLamp: { value: 1 },
  };
  const cfg = eyesPointConfig();
  const seen = new WeakSet<THREE.Material>();
  tagBuiltEyes(root, uniforms, cfg, seen);
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n",
    fragmentShader: "#include <lights_pars_begin>\n#include <lights_fragment_end>\n",
  };
  mat.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
  return { shader, cfg };
};

describe("B1615 (3) / B1619 (6) unified eye catchlight placement", () => {
  it("applies the same upward-biased catchlight vector to Sal, Vince, and Donnie", () => {
    const sal = compileEye("sal", "clay_eye.001");
    const vince = compileEye("vince", "clay_eye");
    const donnie = compileEye("donnie", "donnie_clay_eye");
    const fwdRe = /vec3 wForward = normalize\( normalMatrix \* vec3\( ([^,]+), ([^,]+), 1\.0 \) \);/;
    const sm = sal.shader.fragmentShader.match(fwdRe);
    const vm = vince.shader.fragmentShader.match(fwdRe);
    const dm = donnie.shader.fragmentShader.match(fwdRe);
    expect(sm).not.toBeNull();
    expect(vm).not.toBeNull();
    expect(dm).not.toBeNull();
    // All three men use one and the same wForward vector
    expect(sm![1]).toBe(vm![1]);
    expect(sm![2]).toBe(vm![2]);
    expect(sm![1]).toBe(dm![1]);
    expect(sm![2]).toBe(dm![2]);
    // Upward bias (y > 0) so the dot sits in the upper disc (~12:30-1:30), never pulled down into the center
    expect(Number(sm![2])).toBeGreaterThan(0);
  });

  it("sets uEyeBulbColor to zero when the lamp is out", () => {
    const root = new THREE.Group();
    const lights = buildLights(root, [0, 2.0, -2.5]);
    lights.set(
      { lamp: 0, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] },
      { tick: 33, shutter: 0, next: null, frame: 0, seed: 1987, tier: "film", diagnostic: "none", captions: false },
    );
    expect(lights.eyePoint.uEyeBulbColor.value.lengthSq()).toBe(0);
  });
});
