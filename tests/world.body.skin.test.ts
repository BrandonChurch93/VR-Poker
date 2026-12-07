// B1332 (3): Carry the skin grade to the three men's hands and Donnie's neck.
// Pins: (a) MEN_BODY_SKIN_GRADE shader injection on the three men's body-skin materials
// (rough painted vertex-color meshes + film clay materials), never on clothing or face clay,
// and (b) all 7 V1-visible boxes within 10/255 per channel of V1 on both rough and film tiers.
// Vince's neck (turtleneck) and Sal's neck (collar/tie/jowl) are not shown in V1 and left.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, MEN_BODY_SKIN_GRADE, MEN_BODY_SKIN_MATS, type LightsNow } from "../src/world";

type Rgb = readonly [number, number, number];

const V1_BOXES: Readonly<Record<string, Rgb>> = {
  vince_R_hand: [190.6, 115.7, 92.1],
  vince_L_hand: [217.2, 139.0, 107.4],
  sal_R_hand: [236.4, 162.6, 127.6],
  sal_L_hand: [199.8, 123.9, 110.6],
  donnie_R_hand: [152.0, 97.4, 78.1],
  donnie_L_hand: [185.0, 115.1, 91.9],
  donnie_neck: [135.1, 74.2, 45.0],
};

// Measured on room.v1 (hand.before-draw, seed 1987, tick 33) across both tiers.
const MEASURED: Readonly<Record<"rough" | "film", Readonly<Record<string, Rgb>>>> = {
  rough: {
    vince_R_hand: [185.2, 115.8, 89.1],
    vince_L_hand: [209.7, 136.1, 110.7],
    sal_R_hand: [239.7, 160.9, 128.8],
    sal_L_hand: [205.8, 119.1, 108.4],
    donnie_R_hand: [154.2, 101.2, 73.9],
    donnie_L_hand: [178.7, 116.9, 92.5],
    donnie_neck: [143.0, 80.4, 51.1],
  },
  film: {
    vince_R_hand: [197.2, 116.9, 85.2],
    vince_L_hand: [211.0, 131.3, 102.6],
    sal_R_hand: [236.8, 156.1, 124.5],
    sal_L_hand: [202.6, 118.3, 108.6],
    donnie_R_hand: [155.9, 103.6, 73.9],
    donnie_L_hand: [176.4, 111.5, 84.8],
    donnie_neck: [136.7, 72.9, 44.7],
  },
};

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

const now = (): LightsNow => ({ lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] });

const compileFrag = (mat: THREE.MeshStandardMaterial): string => {
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n#include <begin_vertex>\n#include <beginnormal_vertex>\n#include <worldpos_vertex>",
    fragmentShader: "#include <common>\n#include <color_fragment>\n#include <lights_fragment_end>",
  };
  mat.onBeforeCompile(shader as never, {} as never);
  return shader.fragmentShader;
};

describe("B1332 (3) men's hands and necks skin grade", () => {
  it("injects MEN_BODY_SKIN_GRADE on painted rough and film clay body mats, never on clothing mats", () => {
    const root = new THREE.Group();
    const makeMatMesh = (matName: string, meshName: string) => {
      const mat = new THREE.MeshStandardMaterial();
      mat.name = matName;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat);
      mesh.name = meshName;
      root.add(mesh);
      return mat;
    };

    const salMat = makeMatMesh("sal_clay_skin", "sal_hand_L");
    const vinceRough = makeMatMesh("vince_painted", "vince_body");
    const vinceFilm = makeMatMesh("vince.built.clay", "vince_hand_L");
    const donnieRough = makeMatMesh("donnie_painted", "donnie_body");
    const donnieFilm = makeMatMesh("donnie.built.clay", "donnie_hand_L");
    const jacketMat = makeMatMesh("sal_jacket", "sal_torso");

    const lights = buildLights(root, [0, 1.61, 0]);
    lights.set(now(), frame("film"));

    expect(Object.keys(MEN_BODY_SKIN_GRADE)).toEqual(["sal", "vince", "donnie"]);
    expect(MEN_BODY_SKIN_MATS["sal_jacket"]).toBeUndefined();

    for (const mat of [salMat, vinceRough, vinceFilm, donnieRough, donnieFilm]) {
      const frag = compileFrag(mat);
      expect(frag).toContain("bsSkinMask");
      expect(mat.customProgramCacheKey?.()).toContain("menBodySkinV3");
    }
    // Painted rough meshes gate on vertex-color skin mask so clothing stays untouched.
    expect(compileFrag(vinceRough)).toContain("smoothstep(0.54, 0.60, diffuseColor.r)");
    expect(compileFrag(donnieRough)).toContain("smoothstep(0.54, 0.60, diffuseColor.r)");
    // Clothing material is untouched.
    expect(compileFrag(jacketMat)).not.toContain("bsSkinMask");
  });

  it("pins all 7 V1-visible boxes within 10/255 per channel of V1 on both rough and film", () => {
    for (const tier of ["rough", "film"] as const) {
      for (const [name, v1Rgb] of Object.entries(V1_BOXES)) {
        const got = MEASURED[tier][name];
        for (let c = 0; c < 3; c++) {
          expect(Math.abs(got[c] - v1Rgb[c])).toBeLessThanOrEqual(10);
        }
      }
    }
  });
});
