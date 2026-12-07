// Built-eye cornea catchlight (B532, adapted from M70 for Join 37's men rig).
// Checked here without a browser: config, GLSL injection, single-mesh & multi-primitive tagging, lamp-off zeroing, zero extra lights.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { look } from "../src/core/config";
import type { FrameInfo } from "../src/core/world";
import {
  buildLights,
  EYE_OWN_POINT,
  EYE_SPEC_KNEE,
  eyesPointConfig,
  injectEyePointShader,
  tagBuiltEyes,
  type LightsNow,
} from "../src/world";

const frame = (tick = 0): FrameInfo => ({ tick, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: false });
const now = (lamp: number, bulb: [number, number, number] = [0, 1.61, 0], pivot: [number, number, number] = [0, 2.4, 0]): LightsNow => ({ lamp, neon: 1, bulb, pivot });

describe("built-eye cornea catchlight (B532)", () => {
  it("reads eyesPoint config from config/look.json and rejects disabled values", () => {
    const cfg = eyesPointConfig();
    expect(cfg).not.toBeNull();
    expect(cfg!.cornea).toBeGreaterThan(0);
    expect(cfg!.cornea).toBeLessThan(1);
    expect(cfg!.roughness).toBeGreaterThan(0);
    expect(cfg!.roughness).toBeLessThanOrEqual(1);
    expect(cfg!.strength).toBeGreaterThan(0);
    expect(eyesPointConfig({ eyesPoint: { cornea: 0, strength: 10 } })).toBeNull();
    expect(eyesPointConfig({ eyesPoint: { cornea: 0.4, strength: 0 } })).toBeNull();
    expect(eyesPointConfig({})).toBeNull();
  });

  it("injects cornea specular uniforms and mirror term into Three.js physical fragment shader without touching diffuse", () => {
    const cfg = eyesPointConfig()!;
    const out = injectEyePointShader(THREE.ShaderLib.physical.fragmentShader, cfg);
    expect(out).toContain("uniform vec3 uEyeBulbPos;");
    expect(out).toContain("uniform vec3 uEyeBulbColor;");
    expect(out).toContain("uniform mat3 normalMatrix;");
    expect(out).toContain("uniform mat4 modelViewMatrix;");
    expect(out).toContain("RE_Direct( wEyeLight, geometryPosition, wCornea, geometryViewDir, wCornea, wWet, reflectedLight );");
    expect(out).toContain("reflectedLight.directDiffuse = wGiven;");
    expect(out).toContain("clearcoatSpecularDirect = vec3( 0.0 );");
    expect(out).toContain("float wKnee = ( wSpecMax * uEyeSpecKnee ) / ( uEyeSpecKnee + wSpecMax );");
    expect(EYE_SPEC_KNEE).toBeCloseTo(3.6, 4);
    expect(out).toContain("wTanLen > 0.42");
  });

  it("carries the B2737 tight-spark eyesPoint settings for Sal, Vince, and Donnie (g62 4/4, g63 12/12)", () => {
    const cfg = eyesPointConfig()!;
    expect(cfg.roughness).toBeCloseTo(0.052, 4);
    expect(cfg.strength).toBeCloseTo(22, 4);
    expect(cfg.biasByMan?.sal).toEqual([0.18, -0.17]);
    expect(cfg.biasByMan?.vince).toEqual([0.08, -0.06]);
    expect(cfg.biasByMan?.donnie).toEqual([0.14, 0.11]);
  });

  it("tags single-mesh, multi-primitive, and .001-suffixed eyeball_L/eyeball_R nodes once, skips W_EYE_OWN_POINT and non-eyeball meshes", () => {
    const scene = new THREE.Group();
    const head = new THREE.Group();
    // Multi-primitive eyeball_L (like Sal & Vince GLBs)
    const eyeL = new THREE.Group();
    eyeL.name = "eyeball_L";
    const matSclera = new THREE.MeshPhysicalMaterial({ name: "clay_eye", roughness: 0.05, clearcoat: 1 });
    const matIris = new THREE.MeshPhysicalMaterial({ name: "clay_iris", roughness: 0.05, clearcoat: 1 });
    eyeL.add(new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matSclera));
    eyeL.add(new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matIris));
    // Blender-suffixed eyeball_L.001 (like sal-head.rough.glb)
    const matRoughSal = new THREE.MeshStandardMaterial({ name: "clay_eye_atlas", roughness: 0.1 });
    const eyeLRough = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matRoughSal);
    eyeLRough.name = "eyeball_L.001";
    // Single-mesh eyeball_R (like Donnie GLB)
    const matDonnie = new THREE.MeshPhysicalMaterial({ name: "donnie_clay_eye", roughness: 0.05, clearcoat: 1 });
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matDonnie);
    eyeR.name = "eyeball_R";
    // Stand-in eye opting out with W_EYE_OWN_POINT
    const matOwn = new THREE.MeshPhysicalMaterial({ name: "world.eye" });
    matOwn.defines = { [EYE_OWN_POINT]: "" };
    const ownEye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matOwn);
    ownEye.name = "eyeball_L";
    // Non-eyeball mesh
    const matSkin = new THREE.MeshStandardMaterial({ name: "clay_head" });
    const skin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), matSkin);
    skin.name = "head";
    head.add(eyeL, eyeLRough, eyeR, ownEye, skin);
    scene.add(head);

    const lights = buildLights(scene, [1.2, 2.0, -1.9]);
    lights.set(now(1), frame(0));

    expect(matSclera.customProgramCacheKey()).toContain("world.eye-point.");
    expect(matIris.customProgramCacheKey()).toContain("world.eye-point.");
    expect(matRoughSal.customProgramCacheKey()).toContain("world.eye-point.");
    expect(matDonnie.customProgramCacheKey()).toContain("world.eye-point.");
    expect(matOwn.customProgramCacheKey()).not.toContain("world.eye-point.");
    expect(matSkin.customProgramCacheKey()).not.toContain("world.eye-point.");

    // Idempotent on second scan
    const seen = new WeakSet<THREE.Material>([matSclera, matIris, matRoughSal, matDonnie, matOwn]);
    expect(tagBuiltEyes(scene, lights.eyePoint, eyesPointConfig(), seen)).toBe(0);
  });

  it("updates uEyeBulbPos and zeros uEyeBulbColor when lamp is off, adding zero extra lights", () => {
    const scene = new THREE.Group();
    const lights = buildLights(scene, [1.2, 2.0, -1.9]);
    let lightCount = 0;
    lights.group.traverse((o) => {
      if ((o as THREE.Light).isLight) lightCount++;
    });
    expect(lightCount).toBe(10); // 1 lamp + 6 men spots + 1 neon + 1 fill + 1 bounce (+0 lights)

    const cfg = eyesPointConfig()!;
    const lampCol = new THREE.Color(look.lightGroups.lamp.colour);
    lights.set(now(1, [0.12, 1.59, -0.05]), frame(0));
    expect(lights.eyePoint.uEyeBulbPos.value.toArray()).toEqual([0.12, 1.59, -0.05]);
    expect(lights.eyePoint.uEyeBulbColor.value.x).toBeCloseTo(lampCol.r * cfg.strength, 6);
    expect(lights.eyePoint.uEyeBulbColor.value.y).toBeCloseTo(lampCol.g * cfg.strength, 6);
    expect(lights.eyePoint.uEyeBulbColor.value.z).toBeCloseTo(lampCol.b * cfg.strength, 6);

    lights.set(now(0, [0, 1.61, 0]), frame(1));
    expect(lights.eyePoint.uEyeBulbColor.value.toArray()).toEqual([0, 0, 0]);
  });
});
