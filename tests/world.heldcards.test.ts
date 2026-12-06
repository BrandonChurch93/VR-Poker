import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, HELD_CARD_FILL_UNIFORM, type LightsNow } from "../src/world/lights";

const makeFrame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: -1,
  seed: 1987,
  tier,
  diagnostic: "none",
  captions: false,
});

const makeNow = (lamp: number): LightsNow => ({
  lamp,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
});

describe("B1236 (3) / B1244 (2)(c): HELD_CARD_FILL_UNIFORM tracks lamp state", () => {
  it("sets HELD_CARD_FILL_UNIFORM > 0 when lamp is on and 0 when lamp is off", () => {
    const scene = new THREE.Scene();
    const lights = buildLights(scene, [0, 2.0, -3.5]);

    lights.set(makeNow(1), makeFrame("rough"));
    expect(HELD_CARD_FILL_UNIFORM.value.x).toBeGreaterThan(0);
    expect(HELD_CARD_FILL_UNIFORM.value.y).toBeGreaterThan(0);
    expect(HELD_CARD_FILL_UNIFORM.value.z).toBeGreaterThan(0);
    const fullX = HELD_CARD_FILL_UNIFORM.value.x;

    lights.set(makeNow(0.5), makeFrame("film"));
    expect(HELD_CARD_FILL_UNIFORM.value.x).toBeCloseTo(fullX * 0.5, 5);

    lights.set(makeNow(0), makeFrame("rough"));
    expect(HELD_CARD_FILL_UNIFORM.value.x).toBe(0);
    expect(HELD_CARD_FILL_UNIFORM.value.y).toBe(0);
    expect(HELD_CARD_FILL_UNIFORM.value.z).toBe(0);
  });
});
