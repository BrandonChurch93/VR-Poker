// B1515 (3): Sal's rough body (sal_clay_skin) must mask its in-shader skin grade to skin pixels only
// (0 extra draws), keeping his wine tie, cream shirt, and vest within 6 Lab of film at rest from the seat
// while keeping his hand skin's Lab within 1.0 of its graded rough baseline.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, type LightsNow } from "../src/world";
import {
  DRAWN,
  GRADE_DRAWN,
  GRADE_ROW,
  LAB_ROW,
  RECORD_SCRIPT,
  gradeRow,
  labRowAtRest,
  readFilmRecord,
} from "./world.sal.bodymask.helpers";

const SAL_FILM_INPUTS = [
  "public/assets/men/sal-body.film.glb",
  "public/assets/men/sal-head.film.glb",
  "public/models/room/room.film.glb",
  "public/models/table/table.film.glb",
  "config/look.json",
  "src/world/lights.ts",
  "src/world/look.ts",
  "src/world/materials.ts",
  "src/scenes/sal/built/man.ts",
  "src/scenes/sal/puppet/system.ts",
  // B2583 (2): a change of the film focus (src/capture/focus.ts) asks for a new record.
  "src/capture/focus.ts",
] as const;

const sha256File = (relPath: string): string =>
  createHash("sha256").update(readFileSync(resolve(process.cwd(), relPath))).digest("hex");

const frame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 42,
  tier,
  diagnostic: "none",
  captions: false,
});

const now = (): LightsNow => ({ lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] });

const compileFrag = (mat: THREE.MeshStandardMaterial): string => {
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n#include <begin_vertex>\n#include <beginnormal_vertex>\n#include <worldpos_vertex>",
    fragmentShader: "#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <lights_fragment_end>",
  };
  mat.onBeforeCompile(shader as never, {} as never);
  return shader.fragmentShader;
};

describe("B1515 (3) Sal rough body in-shader skin mask", () => {
  it("gates sal_clay_skin with a vertex-color skin mask on rough while keeping film unmasked", () => {
    const rootRough = new THREE.Group();
    const salRough = new THREE.MeshStandardMaterial({ name: "sal_clay_skin" });
    rootRough.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), salRough));
    buildLights(rootRough, [0, 1.61, 0]).set(now(), frame("rough"));
    const roughFrag = compileFrag(salRough);
    expect(roughFrag).toContain("bsSkinMask");
    expect(roughFrag).not.toContain("float bsMask = 1.0;");
    expect(roughFrag).toContain("diffuseColor.r - diffuseColor.g");

    const rootFilm = new THREE.Group();
    const salFilm = new THREE.MeshStandardMaterial({ name: "sal_clay_skin" });
    rootFilm.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), salFilm));
    buildLights(rootFilm, [0, 1.61, 0]).set(now(), frame("film"));
    const filmFrag = compileFrag(salFilm);
    expect(filmFrag).toContain("float bsMask = 1.0;");
  });

  it("film Lab record matches current film assets and light settings", () => {
    const rec = readFilmRecord();
    for (const relPath of SAL_FILM_INPUTS) {
      const actual = sha256File(relPath);
      const recorded = rec.sha256?.[relPath];
      expect(
        recorded,
        `Film Lab record sha256 mismatch for ${relPath} (recorded=${recorded ?? "missing"}, tree=${actual}); run: ${RECORD_SCRIPT}`,
      ).toBe(actual);
    }
  });

  it(LAB_ROW, () => labRowAtRest(DRAWN), 120_000);

  it(GRADE_ROW, () => gradeRow(GRADE_DRAWN), 120_000);
});
