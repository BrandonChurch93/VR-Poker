import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, headHasOwnMouthShade, type LightsNow } from "../src/world/lights";

const frame: FrameInfo = {
  tick: 1260,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 1987,
  tier: "rough",
  diagnostic: "none",
  captions: false,
};

const now: LightsNow = {
  lamp: 1,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
};

function makeHeadScene(manName: string, withOwnMouthShade: boolean) {
  const root = new THREE.Group();
  const man = new THREE.Group();
  man.name = manName;
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
  geom.setAttribute("_part", new THREE.BufferAttribute(new Float32Array([0, 1, 3]), 1));
  const mat = new THREE.MeshStandardMaterial({ name: `${manName.toLowerCase()}_clay_face` });
  const head = new THREE.Mesh(geom, mat);
  head.name = "head";
  if (withOwnMouthShade) {
    head.userData.mouthInside = { by: "pipeline/mouth/fit_mouth.py", triangles: 1200 };
  }
  man.add(head);
  root.add(man);
  const lights = buildLights(root, [0, 2, -2]);
  lights.set(now, frame);
  return { head, mat };
}

describe("B3284 (2): Vince mouth-inside switch gating", () => {
  it("detects userData.mouthInside on the head mesh or its parent", () => {
    const parent = new THREE.Group();
    const head = new THREE.Mesh();
    parent.add(head);
    expect(headHasOwnMouthShade(head)).toBe(false);
    head.userData.mouthInside = { by: "pipeline/mouth/fit_mouth.py" };
    expect(headHasOwnMouthShade(head)).toBe(true);
    delete head.userData.mouthInside;
    parent.userData.mouthInside = { by: "pipeline/mouth/fit_mouth.py" };
    expect(headHasOwnMouthShade(head)).toBe(true);
  });

  it("enables the switch on Vince's game-drawn mouth (no userData.mouthInside)", () => {
    const { mat } = makeHeadScene("Vince", false);
    expect(mat.customProgramCacheKey()).toContain("|vm2");
  });

  it("keeps the switch OFF on Vince when userData.mouthInside is present", () => {
    const { mat } = makeHeadScene("Vince", true);
    expect(mat.customProgramCacheKey()).not.toContain("|vm2");
  });

  it("keeps the switch OFF on Sal and Donnie (0.0 effect)", () => {
    const sal = makeHeadScene("Sal", false);
    const donnie = makeHeadScene("Donnie", false);
    expect(sal.mat.customProgramCacheKey()).not.toContain("|vm2");
    expect(donnie.mat.customProgramCacheKey()).not.toContain("|vm2");
  });
});
