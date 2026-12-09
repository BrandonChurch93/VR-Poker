// B1404 (3): lamp-scaled sclera fill on Sal's eye materials (clay_eye_atlas on rough, clay_eye.001 on film).
// Zero new draws, zero new lights; scales by lamp and drops to 0 when the lamp is out;
// holds the eye specular catchlight untouched via wSpecHold.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import {
  buildLights,
  injectEyePointShader,
  SAL_EYE_LID_SHADE_FILM,
  SAL_EYE_SCLERA_CAP_FILM,
  SAL_EYE_SCLERA_FILL_FILM,
  SAL_EYE_SCLERA_FILL_ROUGH,
  SAL_EYE_SCLERA_TARGET,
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

const DUMMY_FRAG = `#include <lights_pars_begin>\n#include <lights_fragment_end>\n`;

describe("B1404 (3) / B2737 Sal eye sclera fill (both tiers)", () => {
  it("injects uEyeLamp neutral sclera fill with specular catchlight hold (wSpecHold), lamp gate, and no flat orange target (w64 4/4)", () => {
    expect(SAL_EYE_SCLERA_TARGET).toBeNull();
    expect(SAL_EYE_SCLERA_FILL_ROUGH).toEqual([0.54, 0.54, 0.48]);
    // B3031 (1) / m98 (6/6 both readers): Sal film neutral-ivory fill + upper-lid/side-ball shade + 0.70 cap.
    expect(SAL_EYE_SCLERA_FILL_FILM).toEqual([0.40, 0.68, 0.66]);
    expect(SAL_EYE_SCLERA_CAP_FILM).toBe(0.70);
    const cfg = { cornea: 0.42, roughness: 0.052, strength: 22, salBias: [0.18, -0.17] as const };
    const roughShader = injectEyePointShader(DUMMY_FRAG, cfg, [0.18, -0.17], SAL_EYE_SCLERA_FILL_ROUGH, SAL_EYE_SCLERA_TARGET);
    const filmShader = injectEyePointShader(
      DUMMY_FRAG,
      cfg,
      [0.18, -0.17],
      SAL_EYE_SCLERA_FILL_FILM,
      SAL_EYE_SCLERA_TARGET,
      false,
      null,
      SAL_EYE_LID_SHADE_FILM,
      SAL_EYE_SCLERA_CAP_FILM,
    );
    expect(roughShader).toContain("vec3( 0.5400, 0.5400, 0.4800 )");
    expect(filmShader).toContain("vec3( 0.4000, 0.6800, 0.6600 )");
    expect(filmShader).toContain("wSideShade");
    expect(filmShader).toContain("0.7000 / max( wSumMax, 0.0001 )");
    for (const src of [roughShader, filmShader]) {
      expect(src).toContain("uniform float uEyeLamp;");
      expect(src).toContain("if ( uEyeLamp > 0.0 )");
      expect(src).toContain("wSpecHold");
      expect(src).not.toContain("vec3 wFill = max(");
    }
    expect(roughShader).toContain("smoothstep( 0.24, 0.38, diffuseColor.g )");
    expect(filmShader).toContain("smoothstep( 0.18, 0.32, diffuseColor.g )");
  });

  it("tags Sal's clay_eye_atlas (rough) and clay_eye.001 (film) with tier-matched sclera fill, leaves unrelated eye materials untagged, and drops to 0 when lamp is out", () => {
    const root = new THREE.Group();
    const salRoot = new THREE.Group();
    salRoot.name = "sal.built";
    const salRoughMat = new THREE.MeshStandardMaterial({ name: "clay_eye_atlas" });
    const salFilmMat = new THREE.MeshStandardMaterial({ name: "clay_eye.001" });
    const salEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.01), salRoughMat);
    salEyeL.name = "eyeball_L";
    const salEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.01), salFilmMat);
    salEyeR.name = "eyeball_R";
    salRoot.add(salEyeL, salEyeR);
    root.add(salRoot);

    const otherRoot = new THREE.Group();
    otherRoot.name = "other.built";
    const otherEyeMat = new THREE.MeshStandardMaterial({ name: "clay_eye_other" });
    const otherEye = new THREE.Mesh(new THREE.SphereGeometry(0.01), otherEyeMat);
    otherEye.name = "eyeball_R";
    otherRoot.add(otherEye);
    root.add(otherRoot);

    const lights = buildLights(root, [1.2, 2.0, -1.9]);
    lights.set(lightsNow(1), frame("rough"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(1);

    expect(salRoughMat.customProgramCacheKey?.()).toContain(
      `.sf.${SAL_EYE_SCLERA_FILL_ROUGH[0].toFixed(3)}.${SAL_EYE_SCLERA_FILL_ROUGH[1].toFixed(3)}.${SAL_EYE_SCLERA_FILL_ROUGH[2].toFixed(3)}`,
    );
    expect(salFilmMat.customProgramCacheKey?.()).toContain(
      `.sf.${SAL_EYE_SCLERA_FILL_FILM[0].toFixed(3)}.${SAL_EYE_SCLERA_FILL_FILM[1].toFixed(3)}.${SAL_EYE_SCLERA_FILL_FILM[2].toFixed(3)}`,
    );
    expect(otherEyeMat.customProgramCacheKey?.()).not.toContain(".sf.");

    lights.set(lightsNow(0.5), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBeCloseTo(0.5, 5);
    lights.set(lightsNow(0), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(0);
  });
});
