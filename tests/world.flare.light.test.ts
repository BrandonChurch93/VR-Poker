// B4894 (4)(b): Struck shop flare light — live PointLight (`world.light.flare`) for men/hands/table
// plus baked-room uniform + shader term (`uFlarePos`, `uFlareColour`, `uFlareLevel`) on `room.stand-in.baked`.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildLights } from "../src/world/lights";
import { bakedLight, worldMaterial } from "../src/world/materials";
import { FLARE_LOOK } from "../src/shop/flare3d";

const FRAME = {
  frame: 0,
  tick: 120,
  shutter: 0,
  seed: 1,
  tier: "rough" as const,
  next: null,
  diagnostic: "none" as const,
  captions: false,
};

describe("B4894 (4)(b): flare light on live scene and baked room", () => {
  it("world.light.flare is 0 when unlit and matches FLARE_LOOK (0xff3418, reach 6 m, 1.6 * level) when burning", () => {
    const parent = new THREE.Group();
    const lights = buildLights(parent, [0, 2, -2]);
    expect(lights.flare.name).toBe("world.light.flare");
    expect(lights.flare.color.getHex()).toBe(FLARE_LOOK.colour);
    expect(lights.flare.distance).toBe(FLARE_LOOK.lightReachM);
    expect(lights.flare.castShadow).toBe(false);

    lights.set({ lamp: 1, neon: 1, bulb: [0, 1.9, 0], pivot: [0, 2.5, 0] }, FRAME);
    expect(lights.flare.intensity).toBe(0);

    lights.set(
      { lamp: 1, neon: 1, bulb: [0, 1.9, 0], pivot: [0, 2.5, 0], flare: { tip: [0.3, 0.85, -0.2], level: 0.75 } },
      FRAME,
    );
    expect(lights.flare.intensity).toBeCloseTo(FLARE_LOOK.lightStrength * 0.75, 10);
    expect(lights.flare.position.toArray()).toEqual([0.3, 0.85, -0.2]);

    lights.set({ lamp: 1, neon: 1, bulb: [0, 1.9, 0], pivot: [0, 2.5, 0], flare: null }, FRAME);
    expect(lights.flare.intensity).toBe(0);
  });

  it("bakedLight exposes uFlarePos/uFlareColour/uFlareLevel (default 0) and injects the flare term into W_BAKED shaders", () => {
    const baked = bakedLight(null, [1, 1, 1]);
    expect(baked.uFlareLevel.value).toBe(0);
    expect(baked.uFlareColour.value.getHex()).toBe(FLARE_LOOK.colour);
    expect(baked.uFlarePos.value.toArray()).toEqual([0, 0, 0]);

    const mat = worldMaterial("plaster", "rough", { space: "room", baked, name: "room.stand-in.baked" });
    const shader = {
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: "#include <common>\n#include <begin_vertex>",
      fragmentShader:
        "#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>\n#include <lights_fragment_begin>\n#include <lights_fragment_end>\n#include <opaque_fragment>",
    };
    mat.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
    expect(shader.uniforms.uFlareLevel).toBe(baked.uFlareLevel);
    expect(shader.uniforms.uFlarePos).toBe(baked.uFlarePos);
    expect(shader.uniforms.uFlareColour).toBe(baked.uFlareColour);
    expect(shader.fragmentShader).toContain("if (uFlareLevel > 0.0)");
  });
});
