import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { PAINTED_SHEEN, wearWorld } from "../src/scenes/donnie/built/wear";

describe("Donnie's painted rough material: the sheen factor on his skin (scratch)", () => {
  it("carries the typed factors into the cache key and the shader text", () => {
    const m = new THREE.MeshPhysicalMaterial({ name: "donnie_painted" });
    const keyBefore = m.customProgramCacheKey();
    wearWorld(new THREE.Mesh(new THREE.BufferGeometry(), m), "rough", () => m);
    expect(PAINTED_SHEEN).toEqual({ skin: 1, cloth: 1 });
    expect(m.customProgramCacheKey()).toBe(`${keyBefore}|donnie.sheenBySkin.1:1:1`);
    const shader = { fragmentShader: "#include <lights_physical_fragment>" };
    m.onBeforeCompile(shader as never, {} as never);
    expect(shader.fragmentShader).toContain("material.sheenColor *= mix(1.0000, 1.0000, smoothstep(0.54, 0.60, vColor.r)");
    expect(shader.fragmentShader.indexOf("#include <lights_physical_fragment>")).toBeLessThan(shader.fragmentShader.indexOf("material.sheenColor *="));
  });
});
