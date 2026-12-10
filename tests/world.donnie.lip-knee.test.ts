// B5455 (2) / B5532 (1): Donnie film-only lower-lip highlight knee uses slope 1.350 on film
// (eliminating R=255 clipping on Donnie's lower lip) while keeping rough at 2.200.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildLights } from "../src/world/lights";

const compileDonnieHead = (tier: "rough" | "film") => {
  const root = new THREE.Group();
  const man = new THREE.Group();
  man.name = "donnie.built";
  const mat = new THREE.MeshStandardMaterial({ name: "donnie_clay_face" });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), mat);
  head.name = "head";
  man.add(head);
  root.add(man);

  const lights = buildLights(root, [0, 2.0, -2.5]);
  lights.set(
    { lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] },
    { tick: 33, shutter: 0, next: null, frame: 0, seed: 1987, tier, diagnostic: "none", captions: false },
  );

  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "#include <common>\n#include <begin_vertex>\n#include <project_vertex>\n",
    fragmentShader: "#include <common>\n#include <lights_fragment_end>\n",
  };
  mat.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
  return {
    cacheKey: mat.customProgramCacheKey(),
    fragmentShader: shader.fragmentShader,
  };
};

describe("B5455 (2) / B5532 (1) Donnie film-only lower-lip knee", () => {
  it("applies slope 1.350 on film tier and keeps rough tier at 2.200", () => {
    const film = compileDonnieHead("film");
    const rough = compileDonnieHead("rough");

    expect(film.cacheKey).toContain("|dlp:1.350");
    expect(film.fragmentShader).toContain("1.0 + dlpOver * 1.350");

    expect(rough.cacheKey).toContain("|dlp:2.200");
    expect(rough.fragmentShader).toContain("1.0 + dlpOver * 2.200");
  });
});
