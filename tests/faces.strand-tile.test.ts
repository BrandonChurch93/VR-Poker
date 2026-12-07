import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { applyStrandTile, makeStrandTileTexture, STRAND_TILE_KEY } from "../src/faces/strand-tile";

const tilePath = join(resolve(__dirname, ".."), "src/faces/strand-tile.json");

describe("B2200 (3) Donnie rough hair strand tile (kind T15s8, tl18.tile.json)", () => {
  it("keeps the exact tl18.tile.json data and builds the 256x4 RGBA8 DataTexture with matching texels", () => {
    const raw = readFileSync(tilePath);
    const sha = createHash("sha256").update(raw).digest("hex");
    expect(sha).toBe("a464595aeb453ff59a23be72437853fbe224f114d8c298d02f2a2d8d8ce57b55");

    const tile = JSON.parse(raw.toString("utf8")) as { tileM: number; maxSlope: number; slopes: number[] };
    expect(tile.tileM).toBe(0.032);
    expect(tile.maxSlope).toBe(0.8);
    expect(tile.slopes).toHaveLength(256);

    const tex = makeStrandTileTexture();
    expect(tex.image.width).toBe(256);
    expect(tex.image.height).toBe(4);
    expect(tex.wrapS).toBe(THREE.RepeatWrapping);
    expect(tex.wrapT).toBe(THREE.RepeatWrapping);
    expect(tex.magFilter).toBe(THREE.LinearFilter);
    expect(tex.minFilter).toBe(THREE.LinearMipmapLinearFilter);
    expect(tex.generateMipmaps).toBe(true);
    expect(tex.colorSpace).toBe(THREE.NoColorSpace);

    const data = tex.image.data as Uint8Array;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 256; x++) {
        const expected = Math.round((tile.slopes[x]! * 0.5 + 0.5) * 255);
        const i = (y * 256 + x) * 4;
        expect(data[i]).toBe(expected);
        expect(data[i + 1]).toBe(expected);
        expect(data[i + 2]).toBe(expected);
        expect(data[i + 3]).toBe(255);
      }
    }
  });

  it("wires strand-tile uniforms, cache key, and vertex/fragment lines only onto meshes carrying _flow, chaining after prior onBeforeCompile", () => {
    const root = new THREE.Group();

    const hairGeo = new THREE.BufferGeometry();
    hairGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
    hairGeo.setAttribute("_flow", new THREE.BufferAttribute(new Float32Array([0.1, 0.2, 0.3]), 1));
    hairGeo.setAttribute("_flowg", new THREE.BufferAttribute(new Float32Array([1, 0, 0, 1, 0, 0, 1, 0, 0]), 3));
    const hairMat = new THREE.MeshStandardMaterial({ name: "donnie_clay_face" });
    let priorCalled = 0;
    hairMat.onBeforeCompile = (shader) => {
      priorCalled++;
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\n// prior_hook");
    };
    hairMat.customProgramCacheKey = () => "prior_key";
    root.add(new THREE.Mesh(hairGeo, hairMat));

    const plainGeo = new THREE.BufferGeometry();
    plainGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
    const plainMat = new THREE.MeshStandardMaterial({ name: "donnie_clay_eye" });
    const origPlainCompile = plainMat.onBeforeCompile;
    root.add(new THREE.Mesh(plainGeo, plainMat));

    const applied = applyStrandTile(root);
    expect(applied).toBe(1);
    // Idempotent if called again on the same root.
    expect(applyStrandTile(root)).toBe(0);

    // Plain mesh without _flow is untouched.
    expect(plainMat.onBeforeCompile).toBe(origPlainCompile);
    expect(plainMat.customProgramCacheKey()).not.toContain(STRAND_TILE_KEY);

    // Hair mesh has cache key + chained onBeforeCompile with exact uniforms and GLSL lines.
    expect(hairMat.customProgramCacheKey()).toBe(`prior_key${STRAND_TILE_KEY}`);
    const fakeShader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: "#include <common>\nvoid main() {\n#include <begin_vertex>\n}",
      fragmentShader: "#include <common>\nvoid main() {\n#include <normal_fragment_maps>\n}",
    };
    hairMat.onBeforeCompile(fakeShader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);

    expect(priorCalled).toBe(1);
    expect(fakeShader.uniforms.uStrandTile?.value).toBeInstanceOf(THREE.DataTexture);
    expect(fakeShader.uniforms.uStrandTileM?.value).toBe(0.032);
    expect(fakeShader.uniforms.uStrandSlope?.value).toBe(0.8);
    expect(fakeShader.vertexShader).toContain("// prior_hook");
    expect(fakeShader.vertexShader).toContain("attribute float _flow; attribute vec3 _flowg; varying float vStrandFlow; varying vec3 vStrandG; varying vec3 vStrandP;");
    expect(fakeShader.vertexShader).toContain("vStrandFlow = _flow - dot(_flowg, position); vStrandG = _flowg; vStrandP = position;");
    expect(fakeShader.fragmentShader).toContain("varying float vStrandFlow; varying vec3 vStrandG; varying vec3 vStrandP; uniform sampler2D uStrandTile; uniform float uStrandTileM; uniform float uStrandSlope;");
    expect(fakeShader.fragmentShader).toContain("normal = normalize(normal - s_ * gc_);");
  });
});
