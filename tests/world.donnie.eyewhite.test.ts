// B1404 (4): lamp-scaled sclera fill on Donnie's eye material (donnie_clay_eye, both tiers).
// Zero new draws, zero new lights; scales by lamp and drops to 0 when the lamp is out;
// holds the eye specular catchlight untouched via wSpecHold.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import {
  buildLights,
  DONNIE_EYE_SCLERA_FILL,
  injectEyePointShader,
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

describe("B1404 (4) Donnie eye sclera fill (both tiers)", () => {
  it("injects uEyeLamp sclera fill with specular catchlight hold (wSpecHold) and lamp gate", () => {
    const cfg = { cornea: 0.45, roughness: 0.14, strength: 1.5, salBias: [0, 0] as const };
    const src = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], DONNIE_EYE_SCLERA_FILL);
    expect(src).toContain("uniform float uEyeLamp;");
    expect(src).toContain("if ( uEyeLamp > 0.0 )");
    expect(src).toContain("wSpecHold");
    expect(src).toContain("smoothstep( 0.24, 0.38, diffuseColor.g )");
  });

  it("tags Donnie's donnie_clay_eye with DONNIE_EYE_SCLERA_FILL, leaves non-eye materials untagged, and drops to 0 when lamp is out", () => {
    const root = new THREE.Group();
    const donnieRoot = new THREE.Group();
    donnieRoot.name = "donnie.built";
    const donnieEyeMat = new THREE.MeshStandardMaterial({ name: "donnie_clay_eye" });
    const donnieSkinMat = new THREE.MeshStandardMaterial({ name: "donnie_clay_head" });
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.01), donnieEyeMat);
    eyeR.name = "eyeball_R";
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1), donnieSkinMat);
    head.name = "head";
    donnieRoot.add(eyeR, head);
    root.add(donnieRoot);

    const lights = buildLights(root, [1.2, 2.0, -1.9]);
    lights.set(lightsNow(1), frame("rough"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(1);

    expect(donnieEyeMat.customProgramCacheKey?.()).toContain(
      `.sf.${DONNIE_EYE_SCLERA_FILL[0].toFixed(3)}.${DONNIE_EYE_SCLERA_FILL[1].toFixed(3)}.${DONNIE_EYE_SCLERA_FILL[2].toFixed(3)}`,
    );
    expect(donnieSkinMat.customProgramCacheKey?.()).not.toContain(".sf.");

    lights.set(lightsNow(0.5), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBeCloseTo(0.5, 5);
    lights.set(lightsNow(0), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(0);
  });
});
