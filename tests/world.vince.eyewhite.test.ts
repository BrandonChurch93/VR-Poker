// B1355 (4) / B1377 (6): lamp-scaled sclera fill on Vince's clay_eye material only.
// Zero new draws, zero new lights; scales by lamp and drops to 0 when the lamp is out.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, injectEyePointShader, VINCE_EYE_SCLERA_FILL, type LightsNow } from "../src/world/lights";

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

describe("B1355 (4) / B1377 (6) Vince clay_eye sclera fill", () => {
  it("injects uEyeLamp sclera fill only when scleraFill is supplied and keeps it gated by uEyeLamp > 0", () => {
    const cfg = { cornea: 0.45, roughness: 0.14, strength: 1.5, salBias: [0, 0] as const };
    const withoutFill = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], null);
    const withFill = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], VINCE_EYE_SCLERA_FILL);
    expect(withoutFill).not.toContain("uEyeLamp");
    expect(withFill).toContain("uniform float uEyeLamp;");
    expect(withFill).toContain("if ( uEyeLamp > 0.0 )");
    expect(withFill).toContain("smoothstep( 0.18, 0.35, diffuseColor.g )");
  });

  it("tags only Vince's clay_eye with sclera fill (not iris/pupil, not Sal or Donnie), scales with lamp, and drops to 0 when lamp is out", () => {
    const root = new THREE.Group();
    const vinceRoot = new THREE.Group();
    vinceRoot.name = "vince.built";
    const vinceSclera = new THREE.MeshStandardMaterial({ name: "clay_eye" });
    const vinceIris = new THREE.MeshStandardMaterial({ name: "clay_iris" });
    const vinceEye = new THREE.Mesh(new THREE.SphereGeometry(0.01), [vinceSclera, vinceIris]);
    vinceEye.name = "eyeball_R";
    vinceRoot.add(vinceEye);
    root.add(vinceRoot);

    const salRoot = new THREE.Group();
    salRoot.name = "sal.built";
    const salEyeMat = new THREE.MeshStandardMaterial({ name: "clay_eye" });
    const salEye = new THREE.Mesh(new THREE.SphereGeometry(0.01), salEyeMat);
    salEye.name = "eyeball_R";
    salRoot.add(salEye);
    root.add(salRoot);

    const lights = buildLights(root, [1.2, 2.0, -1.9]);
    lights.set(lightsNow(1), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(1);

    // Check customProgramCacheKey carries .sf. ONLY on Vince's clay_eye
    expect(vinceSclera.customProgramCacheKey?.()).toContain(".sf.");
    expect(vinceIris.customProgramCacheKey?.()).not.toContain(".sf.");
    expect(salEyeMat.customProgramCacheKey?.()).not.toContain(".sf.");

    // Scales with lamp and drops to 0 when lamp is out
    lights.set(lightsNow(0.4), frame("rough"));
    expect(lights.eyePoint.uEyeLamp.value).toBeCloseTo(0.4, 5);
    lights.set(lightsNow(0), frame("rough"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(0);
  });
});
