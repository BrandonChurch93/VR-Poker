// B1615 (3) / B1619 (6) / B1644 (4): per-man cornea catchlight bias for Sal, Vince, and Donnie
// (Donnie keeps [0.14, 0.11]; Sal and Vince use per-man bias clearing their upper lids; zero when lamp=0).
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

describe("B1644 (4) per-man eye catchlight bias", () => {
  it("keeps Donnie at [0.14, 0.11] and lowers y-bias per man for Sal and Vince to clear their upper lids", () => {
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
    // Donnie keeps [0.14, 0.11]
    expect(Number(dm![1])).toBeCloseTo(0.14, 4);
    expect(Number(dm![2])).toBeCloseTo(0.11, 4);
    // Sal and Vince keep viewer-right bias (> 0) and lower y-bias below Donnie's 0.11 so the dot clears the upper lid
    expect(Number(sm![1])).toBeGreaterThan(0);
    expect(Number(vm![1])).toBeGreaterThan(0);
    expect(Number(sm![2])).toBeLessThan(0);
    expect(Number(vm![2])).toBeLessThan(0.02);
    expect(Number(sm![2])).toBeLessThan(Number(vm![2]));
    // Config exposes biasByMan for all three men
    expect(sal.cfg?.biasByMan?.donnie).toEqual([0.14, 0.11]);
    expect(sal.cfg?.biasByMan?.sal?.[1]).toBeLessThan(0);
    expect(sal.cfg?.biasByMan?.vince?.[1]).toBeLessThan(0.02);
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
