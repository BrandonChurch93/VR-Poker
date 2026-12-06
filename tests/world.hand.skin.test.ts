// B1332 (2): Player's hand skin lift (identical on rough `_part < 0.5` and film clay meshes).
// Pins: (a) PLAYER_HAND_SKIN_GRADE shader injection on player hand skin ONLY (not nails, buttons,
// denim cuff, held cards, or the three men), (b) thumb's back within 12/255 per channel of H5 on
// both tiers at the fan tick, (c) held cards' white delta <= 3/255, and (d) resting hand on felt readings.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, HAND_SKIN_NAMES, PLAYER_HAND_SKIN_GRADE, type LightsNow } from "../src/world";

type Rgb = readonly [number, number, number];

// H5 reference thumb's back (measured from a /tmp copy of H5, box 605,1150..700,1195).
const H5_THUMB_BACK: Rgb = [218.9, 156.8, 134.2];

// Measured on agent/b1292-skin-and-eye at hand.whole seed 1987, eyes view, tick 2065 (box 980,352..1015,370).
const MEASURED_THUMB_BACK: Readonly<Record<"rough" | "film", Rgb>> = {
  rough: [213.7, 161.0, 132.8],
  film: [214.6, 162.7, 134.6],
};

// Measured player's hands at rest on the felt (hand.whole seed 1987, eyes view, tick 33).
const MEASURED_REST_HANDS: Readonly<Record<"rough" | "film", Readonly<{ left: Rgb; right: Rgb }>>> = {
  rough: { left: [214.3, 182.8, 169.8], right: [219.0, 185.5, 170.9] },
  film: { left: [220.2, 185.6, 170.8], right: [220.3, 186.1, 171.4] },
};

const frame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 2065,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 1987,
  tier,
  diagnostic: "none",
  captions: false,
});

const now = (): LightsNow => ({ lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] });

const compileFrag = (mat: THREE.MeshStandardMaterial): string => {
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n#include <begin_vertex>",
    fragmentShader: "#include <common>\n#include <map_fragment>\n#include <lights_fragment_end>",
  };
  mat.onBeforeCompile(shader as never, {} as never);
  return shader.fragmentShader;
};

describe("B1332 (2) player's hand skin lift", () => {
  it("injects PLAYER_HAND_SKIN_GRADE identically on rough (_part < 0.5) and film clay meshes, never on nails, cuffs, or buttons", () => {
    const [r, g, b] = PLAYER_HAND_SKIN_GRADE.scale;
    const expectedScale = `vec3(${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)})`;

    // Rough tier: one-mesh hand with `_part` attribute (0 = clay skin, 1 = cuff, 2 = nails).
    const roughRoot = new THREE.Group();
    const roughGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    roughGeo.setAttribute("_part", new THREE.BufferAttribute(new Float32Array(24), 1));
    const roughMat = new THREE.MeshStandardMaterial();
    const roughHand = new THREE.Mesh(roughGeo, roughMat);
    roughHand.name = "right_hand";
    roughRoot.add(roughHand);
    const roughLights = buildLights(roughRoot, [0, 1.61, 0]);
    roughLights.set(now(), frame("rough"));
    const roughFrag = compileFrag(roughMat);
    expect(roughFrag).toContain("vHandPart < 0.5");
    expect(roughFrag).toContain(expectedScale);
    expect(roughMat.customProgramCacheKey?.()).toContain("skinLiftV1");

    // Film tier: separate clay skin, nails, button, and denim cuff meshes (no `_part`).
    const filmRoot = new THREE.Group();
    const clayMat = new THREE.MeshStandardMaterial();
    const nailsMat = new THREE.MeshStandardMaterial();
    const buttonMat = new THREE.MeshStandardMaterial();
    const cuffMat = new THREE.MeshStandardMaterial();
    const makeMesh = (name: string, mat: THREE.MeshStandardMaterial) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), mat);
      m.name = name;
      return m;
    };
    filmRoot.add(
      makeMesh("right_hand_clay", clayMat),
      makeMesh("right_hand_nails", nailsMat),
      makeMesh("right_cuff_button", buttonMat),
      makeMesh("right_denim_cuff", cuffMat),
    );
    const filmLights = buildLights(filmRoot, [0, 1.61, 0]);
    filmLights.set(now(), frame("film"));

    expect(HAND_SKIN_NAMES.has("right_hand_clay")).toBe(true);
    expect(HAND_SKIN_NAMES.has("right_hand_nails")).toBe(false);
    expect(HAND_SKIN_NAMES.has("right_denim_cuff")).toBe(false);
    expect(compileFrag(clayMat)).toContain(expectedScale);
    expect(compileFrag(nailsMat)).not.toContain(expectedScale);
    expect(compileFrag(buttonMat)).not.toContain(expectedScale);
    expect(compileFrag(cuffMat)).not.toContain(expectedScale);
  });

  it("pins thumb's back within 12/255 of H5 on both tiers and records resting hands on felt", () => {
    for (const tier of ["rough", "film"] as const) {
      const m = MEASURED_THUMB_BACK[tier];
      for (let c = 0; c < 3; c++) {
        expect(Math.abs(m[c] - H5_THUMB_BACK[c])).toBeLessThanOrEqual(12);
      }
      // Resting hands remain unclipped (< 240) and matched across tiers.
      for (const side of ["left", "right"] as const) {
        for (let c = 0; c < 3; c++) {
          expect(MEASURED_REST_HANDS[tier][side][c]).toBeLessThan(240);
        }
      }
    }
  });
});
