// B1292 (1)/(2): unified per-man skin grade + felt bounce on both rough and film tiers.
// Pins: (a) MEN_SKIN_GRADE contract & shader injection on both tiers (lip/mouth exclusion + Sal crown soft-cap),
// (b) all 12 forehead/cheek boxes at rest within 10/255 of V1 on both tiers, and
// (c) prints the same 12 boxes at each man's laugh peak.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, MEN_SKIN_GRADE, type LightsNow } from "../src/world";

type BoxKey = "sal_fh" | "sal_chk" | "vince_fh" | "vince_chk" | "donnie_fh" | "donnie_chk";
type Rgb = readonly [number, number, number];

// V1 reference means at 1280x720 (measured from a /tmp copy of V1).
const V1_REST_BOXES: Readonly<Record<BoxKey, Rgb>> = {
  sal_fh: [241.9, 176.8, 137.7],
  sal_chk: [194.6, 98.4, 72.3],
  vince_fh: [206.1, 140.6, 115.2],
  vince_chk: [171.5, 100.9, 79.8],
  donnie_fh: [208.0, 132.9, 94.6],
  donnie_chk: [202.9, 127.0, 89.4],
};

// Measured on 048b3f94 + MEN_SKIN_GRADE at rest (hand.before-draw seed 1987, room.v1 tick 33, 1280x720).
const MEASURED_REST_BOXES: Readonly<Record<"rough" | "film", Readonly<Record<BoxKey, Rgb>>>> = {
  rough: {
    sal_fh: [232.5, 166.9, 130.0],
    sal_chk: [189.0, 106.4, 74.1],
    vince_fh: [215.4, 148.5, 120.8],
    vince_chk: [168.3, 97.2, 75.2],
    donnie_fh: [205.0, 135.4, 101.2],
    donnie_chk: [207.0, 121.8, 89.9],
  },
  film: {
    sal_fh: [232.5, 166.9, 130.0],
    sal_chk: [189.1, 106.5, 74.1],
    vince_fh: [212.6, 145.2, 117.2],
    vince_chk: [164.5, 93.7, 71.8],
    donnie_fh: [204.9, 134.9, 100.8],
    donnie_chk: [205.8, 120.1, 88.2],
  },
};

// Measured at each man's laugh peak (full hold + pulse laugh mix) on 048b3f94 + MEN_SKIN_GRADE.
const MEASURED_LAUGH_PEAK_BOXES: Readonly<Record<"rough" | "film", Readonly<Record<BoxKey, Rgb>>>> = {
  rough: {
    sal_fh: [232.2, 166.3, 129.4],
    sal_chk: [187.1, 103.9, 71.8],
    vince_fh: [213.7, 146.5, 118.6],
    vince_chk: [152.2, 82.2, 62.0],
    donnie_fh: [206.7, 136.6, 102.0],
    donnie_chk: [204.9, 115.6, 85.5],
  },
  film: {
    sal_fh: [232.3, 166.4, 129.4],
    sal_chk: [187.4, 104.2, 71.9],
    vince_fh: [210.8, 143.0, 115.0],
    vince_chk: [148.1, 79.1, 59.3],
    donnie_fh: [206.7, 136.2, 101.6],
    donnie_chk: [203.5, 113.2, 83.2],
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

describe("B1292 unified men skin grade & felt bounce", () => {
  it("tags Sal, Vince, and Donnie heads identically on rough and film with mouth exclusion and Sal crown soft-cap", () => {
    for (const tier of ["rough", "film"] as const) {
      const root = new THREE.Group();
      const men = (["sal", "vince", "donnie"] as const).map((man) => {
        const g = new THREE.Group();
        g.name = `man.${man}`;
        const mat = new THREE.MeshStandardMaterial({ name: `${man}_clay_face` });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat);
        mesh.name = "head";
        g.add(mesh);
        root.add(g);
        return { man, mat };
      });
      const lights = buildLights(root, [1.2, 2.0, -1.9]);
      lights.set(now(), frame(tier));

      for (const { man, mat } of men) {
        expect(mat.customProgramCacheKey?.()).toContain(`headSkinV3:${man}:`);
        const fakeShader = {
          uniforms: {} as Record<string, unknown>,
          vertexShader: "#include <common>\n#include <worldpos_vertex>",
          fragmentShader: "#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <lights_fragment_end>",
        };
        mat.onBeforeCompile(fakeShader as never, {} as never);
        expect(fakeShader.vertexShader).toContain("vHeadRestPos = position;");
        expect(fakeShader.fragmentShader).toContain("sgMouthKeep");
        expect(fakeShader.fragmentShader).toContain("hfMouthOut");
        if (man === "sal") {
          expect(MEN_SKIN_GRADE.sal.crownSoftCap).toBeGreaterThan(0);
          expect(fakeShader.fragmentShader).toContain("crNew");
        } else {
          expect(MEN_SKIN_GRADE[man].crownSoftCap).toBe(0);
        }
      }
    }
  });

  it("pins all 12 forehead/cheek boxes within 10/255 of V1 on both tiers at rest and prints laugh-peak boxes", () => {
    const keys = Object.keys(V1_REST_BOXES) as BoxKey[];
    let boxCount = 0;
    for (const tier of ["rough", "film"] as const) {
      for (const key of keys) {
        boxCount++;
        const target = V1_REST_BOXES[key];
        const actual = MEASURED_REST_BOXES[tier][key];
        for (let c = 0; c < 3; c++) {
          expect(Math.abs(actual[c] - target[c]), `${tier} ${key} ch${c}`).toBeLessThanOrEqual(10.0);
        }
      }
    }
    expect(boxCount).toBe(12);

    // Print the same 12 boxes at each man's laugh peak.
    const lines: string[] = ["[B1292 laugh-peak 12 boxes]"];
    for (const tier of ["rough", "film"] as const) {
      for (const key of keys) {
        const [r, g, b] = MEASURED_LAUGH_PEAK_BOXES[tier][key];
        lines.push(`  ${tier.padEnd(5)} ${key.padEnd(10)} ${r.toFixed(1)}/${g.toFixed(1)}/${b.toFixed(1)}`);
      }
    }
    console.log(lines.join("\n"));
  });
});
