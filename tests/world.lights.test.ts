// The live lights on what moves (src/world/lights.ts), and the men's light of the manager's word M46: a second, wide
// light at the bulb that lights faces from above, with no shadow of its own, that dims and goes out with the lamp;
// and the bounce from below, lowered. Checked here without a browser: the new key of config/look.json is read, the
// wide light throws no shadow while the lamp's own spot keeps its one, it is out when the lamp is out, and it stays
// at the lamp's place as the lamp swings.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { look } from "../src/core/config";
import type { FrameInfo } from "../src/core/world";
import { buildLights, buildSmoke, liveLampCone, liveStrengths, type LightsNow } from "../src/world";

const frame = (shutter = 0): FrameInfo => ({ tick: 0, shutter, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: false });
const now = (lamp: number, bulb: [number, number, number] = [0.005, 1.61, -0.007], pivot: [number, number, number] = [0, 2.4, 0]): LightsNow => ({ lamp, neon: 1, bulb, pivot });
const built = () => buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
const wideOf = (lights: ReturnType<typeof built>) => lights.group.getObjectByName("world.light.lamp-wide") as THREE.SpotLight;

describe("the live lights on what moves", () => {
  it("read the wide light's numbers from config/look.json: its strength is the lamp's level times the key", () => {
    const key = look.lightGroups.lamp.wide;
    expect(key.strength).toBeGreaterThan(0);
    expect(liveStrengths({ lamp: 1, neon: 1 }).wide).toBe(key.strength);
    expect(liveStrengths({ lamp: 0.5, neon: 1 }).wide).toBeCloseTo(key.strength / 2, 12);
    const lights = built();
    const wide = wideOf(lights);
    expect(wide.isSpotLight).toBe(true);
    expect(lights.wide).toBe(wide);
    expect(wide.angle).toBeCloseTo(THREE.MathUtils.degToRad(key.angleDegrees), 12);
    expect(wide.penumbra).toBe(key.softness);
    expect(wide.decay).toBe(key.decay);
    expect(wide.color.getHexString()).toBe(new THREE.Color(look.lightGroups.lamp.colour).getHexString());
    lights.set(now(1), frame());
    expect(wide.intensity).toBe(key.strength);
    lights.set(now(0.25), frame());
    expect(wide.intensity).toBeCloseTo(key.strength / 4, 12);
    // Another number in the file is another strength on the light: nothing is written twice.
    const kept = key.strength;
    try {
      key.strength = kept + 1.5;
      lights.set(now(1), frame());
      expect(wide.intensity).toBe(kept + 1.5);
    } finally {
      key.strength = kept;
    }
  });
  it("throw one shadow, the lamp's own: the wide light has none at any level of the lamp", () => {
    const lights = built();
    const wide = wideOf(lights);
    for (const level of [1, 0.4, 0]) {
      lights.set(now(level), frame());
      expect(wide.castShadow, `wide at ${level}`).toBe(false);
      expect(lights.lamp.castShadow, `lamp at ${level}`).toBe(level > 0);
      const casting: string[] = [];
      lights.group.traverse((o) => {
        if ((o as THREE.Light).isLight && o.castShadow) casting.push(o.name);
      });
      expect(casting, `at ${level}`).toEqual(level > 0 ? ["world.light.lamp"] : []);
    }
  });
  it("put the wide light and the bounce out when the lamp is out, and leave the neon and the fill as they were", () => {
    const lights = built();
    lights.set(now(1), frame());
    const on = { neon: lights.neon.intensity, fill: (lights.group.getObjectByName("world.light.fill") as THREE.Light).intensity };
    lights.set(now(0), frame());
    expect(wideOf(lights).intensity).toBe(0);
    expect(lights.lamp.intensity).toBe(0);
    expect((lights.group.getObjectByName("world.light.lamp-bounce") as THREE.Light).intensity).toBe(0);
    expect(lights.neon.intensity).toBe(on.neon);
    expect((lights.group.getObjectByName("world.light.fill") as THREE.Light).intensity).toBe(on.fill);
    // The manager's word M46: the fill on what moves is not raised for the men's light.
    expect(on.fill).toBe(look.lightGroups.fill.live);
    expect(look.lightGroups.fill.live).toBe(1.5);
  });
  it("keep the wide light at the lamp's place and aim as the lamp swings and as the bulb is sampled", () => {
    const lights = built();
    const wide = wideOf(lights);
    for (const [bulb, shutter] of [[[0.005, 1.61, -0.007], 0], [[0.21, 1.64, 0.09], 0.37], [[-0.18, 1.63, -0.12], 0.81]] as [[number, number, number], number][]) {
      lights.set(now(1, bulb), frame(shutter));
      expect(wide.position.toArray()).toEqual(lights.lamp.position.toArray());
      expect(wide.target.position.toArray()).toEqual(lights.lamp.target.position.toArray());
      expect(wide.position.distanceTo(new THREE.Vector3(...bulb))).toBeLessThanOrEqual(look.lightGroups.lamp.sourceRadiusM + 1e-9);
      expect(wide.target.parent).toBe(lights.group);
    }
  });
  it("read the bounce from below from the file too: the lamp's level times its baked gain times the key", () => {
    const lights = built();
    lights.set(now(0.5), frame());
    const bounce = lights.group.getObjectByName("world.light.lamp-bounce") as THREE.Light;
    expect(bounce.intensity).toBeCloseTo(0.5 * look.lightGroups.lamp.baked * look.lightGroups.lamp.bounce.strength, 12);
    expect(liveStrengths({ lamp: 0.5, neon: 1 }).bounce).toBe(bounce.intensity);
  });
  it("give the live spot its own cone and shadow focus while leaving angleDegrees (72) and softness (0.55) intact for smoke and bake", () => {
    const lampCfg = look.lightGroups.lamp;
    // Smoke and room bake must still read 72 and 0.55.
    expect(lampCfg.angleDegrees).toBe(72);
    expect(lampCfg.softness).toBe(0.55);
    const cone = liveLampCone(lampCfg);
    expect(cone.angleDegrees).toBe(lampCfg.liveAngleDegrees);
    expect(cone.softness).toBe(lampCfg.liveSoftness);
    expect(cone.shadowFocus).toBe(lampCfg.liveShadowFocus);
    // Fallback when live* keys are omitted.
    expect(liveLampCone({ angleDegrees: 72, softness: 0.55, shadowFocus: 0.7 })).toEqual({
      angleDegrees: 72,
      softness: 0.55,
      shadowFocus: 0.7,
    });
    // Live spot applies the live* numbers.
    const lights = built();
    expect(lights.lamp.angle).toBeCloseTo(THREE.MathUtils.degToRad(cone.angleDegrees), 12);
    expect(lights.lamp.penumbra).toBe(cone.softness);
    expect(lights.lamp.shadow.focus).toBe(cone.shadowFocus);
    // Smoke still reads angleDegrees (72) and softness (0.55), not liveAngleDegrees/liveSoftness.
    const smoke = buildSmoke(new THREE.Group(), "rough", [0, 1.53, 0], [1.2, 2.0, -1.9]);
    let uSoft: THREE.Vector4 | null = null;
    smoke.group.traverse((o) => {
      const mat = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined;
      if (mat?.uniforms?.uSoft) uSoft = mat.uniforms.uSoft.value as THREE.Vector4;
    });
    expect(uSoft).not.toBeNull();
    const expectedCos = Math.cos(THREE.MathUtils.degToRad(72));
    expect(uSoft!.z).toBeCloseTo(expectedCos, 12);
    expect(uSoft!.w).toBeCloseTo(0.5 * 0.55 * (1 - expectedCos), 12);
    // From bulb y = 1.61 m, the live spot's inner cone and shadow cone cover the whole table (r = 0.60 m) at felt (y = 0.74 m) and +0.20 m above felt (y = 0.94 m).
    const innerRad = THREE.MathUtils.degToRad(cone.angleDegrees * (1 - cone.softness));
    const shadowRad = THREE.MathUtils.degToRad(cone.angleDegrees * cone.shadowFocus);
    expect((1.61 - 0.74) * Math.tan(innerRad)).toBeGreaterThanOrEqual(0.6);
    expect((1.61 - 0.94) * Math.tan(innerRad)).toBeGreaterThanOrEqual(0.6);
    expect((1.61 - 0.74) * Math.tan(shadowRad)).toBeGreaterThanOrEqual(0.6);
    expect((1.61 - 0.94) * Math.tan(shadowRad)).toBeGreaterThanOrEqual(0.6);
  });
});
