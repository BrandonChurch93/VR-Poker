import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { applyFace, headOf } from "../src/faces/head";
import { CREASE_PARS_SNIPPET, CREASE_RNM_SNIPPET } from "../src/faces/creases";
import type { Face } from "../src/faces/types";

const makeRestFace = (shapes: Record<string, number> = {}): Face =>
  ({
    shapes,
    eyes: { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } },
  }) as unknown as Face;

const makeSalMockRoot = () => {
  const root = new THREE.Group();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
  const normalMap = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
  const mat = new THREE.MeshStandardMaterial({ name: "clay_head", normalMap });
  const head = new THREE.Mesh(geo, mat);
  head.name = "head";
  head.morphTargetDictionary = { cheekSquintLeft: 0, cheekSquintRight: 1 };
  head.morphTargetInfluences = [0, 0];
  const eyeL = new THREE.Object3D();
  eyeL.name = "eyeball_L";
  const eyeR = new THREE.Object3D();
  eyeR.name = "eyeball_R";
  root.add(head, eyeL, eyeR);
  return { root, head, mat };
};

describe("B1438 (8) Sal RNM crease normal-map trial", () => {
  it("ships both B1438 (7)(b) crease normal tiles on disk", () => {
    for (const tier of ["film", "rough"] as const) {
      const p = resolve("public/assets/men", `sal-head-creases-normal.${tier}.png`);
      expect(existsSync(p), p).toBe(true);
      expect(readFileSync(p).byteLength).toBeGreaterThan(1000);
    }
  });

  it("adds 0 draws and 0 lights, holds uCreaseWeight === 0 at rest, drives weight by cheekSquint, patches shader, and disposes cleanly", () => {
    for (const set of ["film", "rough"] as const) {
      const { root, mat } = makeSalMockRoot();
      let meshesBefore = 0;
      let lightsBefore = 0;
      root.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) meshesBefore++;
        if ((o as THREE.Light).isLight) lightsBefore++;
      });

      const head = headOf("Sal", set, root);
      expect(head.creases).toBeTruthy();

      let meshesAfter = 0;
      let lightsAfter = 0;
      root.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) meshesAfter++;
        if ((o as THREE.Light).isLight) lightsAfter++;
      });
      expect(meshesAfter).toBe(meshesBefore);
      expect(lightsAfter).toBe(lightsBefore);

      applyFace(head, makeRestFace());
      expect(head.creases!.weightUniform.value).toBe(0);

      applyFace(head, makeRestFace({ cheekSquintLeft: 0.72, cheekSquintRight: 0.65 }));
      expect(head.creases!.weightUniform.value).toBeCloseTo(0.72, 6);

      const mockShader = {
        uniforms: {} as Record<string, unknown>,
        fragmentShader: "#include <normalmap_pars_fragment>\n#include <normal_fragment_maps>",
      };
      mat.onBeforeCompile(mockShader as any, {} as any);
      expect(mockShader.uniforms.uCreaseNormalMap).toBe(head.creases!.mapUniform);
      expect(mockShader.uniforms.uCreaseWeight).toBe(head.creases!.weightUniform);
      expect(mockShader.fragmentShader).toContain(CREASE_PARS_SNIPPET);
      expect(mockShader.fragmentShader).toContain(CREASE_RNM_SNIPPET);
      expect(mockShader.fragmentShader).toContain("if ( uCreaseWeight > 0.0 )");

      head.creases!.dispose();
      expect(head.creases!.mapUniform.value).toBeNull();
      expect(head.creases!.weightUniform.value).toBe(0);
    }
  });
});
