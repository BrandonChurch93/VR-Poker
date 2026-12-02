// The live lights on what moves (src/world/lights.ts), and the men's light of the manager's word M46: a second, wide
// light over the bulb (`upM`, the lead's ruling of Dec 2 2026) that lights faces from above, with a shadow of its own cut to the heads' height, that dims and goes out with the lamp;
// and the bounce from below, lowered. Checked here without a browser: the new key of config/look.json is read, the
// wide light throws its cut shadow while the lamp's own spot keeps its one, it is out when the lamp is out, and it stays
// `upM` over the lamp's place as the lamp swings.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { look } from "../src/core/config";
import type { FrameInfo } from "../src/core/world";
import { buildLights, liveStrengths, type LightsNow } from "../src/world";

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
  it("throw two shadows while the lamp is lit, the lamp's own and the wide light's cut one, and none when it is out", () => {
    const lights = built();
    const wide = wideOf(lights);
    for (const level of [1, 0.4, 0]) {
      lights.set(now(level), frame());
      expect(wide.castShadow, `wide at ${level}`).toBe(level > 0);
      expect(lights.lamp.castShadow, `lamp at ${level}`).toBe(level > 0);
      const casting: string[] = [];
      lights.group.traverse((o) => {
        if ((o as THREE.Light).isLight && o.castShadow) casting.push(o.name);
      });
      expect(casting, `at ${level}`).toEqual(level > 0 ? ["world.light.lamp", "world.light.lamp-wide"] : []);
    }
    // The wide light's picture: its numbers are the file's, and its box holds the heads' height and no more.
    const key = look.lightGroups.lamp.wide.shadow;
    expect(wide.shadow.bias).toBe(key.bias);
    expect(wide.shadow.normalBias).toBe(key.normalBias);
    expect(wide.shadow.focus).toBe(key.focus);
    expect(wide.shadow.camera.near).toBe(key.nearM);
    expect(wide.shadow.camera.far).toBe(key.farM);
    expect(wide.shadow.mapSize.x).toBe(look.lightGroups.lamp.shadowMapPx);
    lights.set(now(1), frame());
    wide.updateMatrixWorld(true);
    wide.target.updateMatrixWorld(true);
    wide.shadow.updateMatrices(wide);
    // three.js keeps the box's far end as set, since the wide light has no reach of its own (distance 0).
    expect(wide.distance).toBe(0);
    expect(wide.shadow.camera.far).toBe(key.farM);
    const top = wide.position.y - key.nearM;
    const bottom = wide.position.y - key.farM;
    // Crowns stand at most 1.48 m up and chins at least 1.12 m (eyes 1.30 to 1.37 m; the head 0.105 over, 0.181 under).
    expect(top).toBeGreaterThan(1.48);
    expect(bottom).toBeLessThan(1.12);
    // The felt is at 0.74 m: it and what lies on it are under the box.
    expect(bottom).toBeGreaterThan(0.9);
  });

  it("walk into the cut shadow's picture only a thing whose own box meets the picture's box (B223)", () => {
    const lights = built();
    const wide = wideOf(lights);
    lights.set(now(1), frame());
    wide.updateMatrixWorld(true);
    wide.target.updateMatrixWorld(true);
    wide.shadow.updateMatrices(wide);
    const picture = wide.shadow.getFrustum();
    const floor = wide.position.y - look.lightGroups.lamp.wide.shadow.farM;
    // A long thin thing lying flat: the ball around it is 0.3 m, its own box 0.04 m tall. `topM` is its top.
    const thing = (topM: number, mesh: THREE.Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.04))): THREE.Mesh => {
      mesh.position.set(0, topM - 0.02, 0);
      mesh.updateMatrixWorld(true);
      return mesh;
    };
    // Three.js's own walk (the ball) draws all of these; so the lamp's own picture, walked as three.js walks it, would.
    const ball = new THREE.Frustum().copy(picture);
    for (const topM of [floor - 0.1, floor - 0.01, floor + 0.01, floor + 0.2]) expect(ball.intersectsObject(thing(topM)), `the ball, top at ${topM}`).toBe(true);
    // Wholly under the floor: not walked. Across the floor or in the band: walked.
    expect(picture.intersectsObject(thing(floor - 0.1))).toBe(false);
    expect(picture.intersectsObject(thing(floor - 0.01))).toBe(false);
    expect(picture.intersectsObject(thing(floor + 0.01))).toBe(true);
    expect(picture.intersectsObject(thing(floor + 0.2))).toBe(true);
    // Wholly over the picture's top: not walked.
    const top = wide.position.y - look.lightGroups.lamp.wide.shadow.nearM;
    expect(picture.intersectsObject(thing(top + 0.06))).toBe(false);
    // Far away to the side: the ball's answer, no.
    const away = thing(floor + 0.2);
    away.position.x = 40;
    away.updateMatrixWorld(true);
    expect(picture.intersectsObject(away)).toBe(false);
    // A mesh that bones move, and a mesh of many copies: three.js's answer is kept (their box is not their drawn place).
    const skinned = new THREE.SkinnedMesh(new THREE.BoxGeometry(0.6, 0.04, 0.04));
    skinned.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0.31);
    expect(picture.intersectsObject(thing(floor - 0.1, skinned))).toBe(ball.intersectsObject(skinned));
    expect(picture.intersectsObject(skinned)).toBe(true);
    const copies = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.04, 0.04), new THREE.MeshBasicMaterial(), 2);
    copies.computeBoundingSphere();
    expect(picture.intersectsObject(thing(floor - 0.1, copies))).toBe(ball.intersectsObject(copies));
    // The lamp's own picture is walked as three.js walks it.
    expect(lights.lamp.shadow.getFrustum().intersectsObject).toBe(THREE.Frustum.prototype.intersectsObject);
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
  it("keep the wide light `upM` over the lamp's place, with the lamp's aim, as the lamp swings and as the bulb is sampled", () => {
    const lights = built();
    const wide = wideOf(lights);
    for (const [bulb, shutter] of [[[0.005, 1.61, -0.007], 0], [[0.21, 1.64, 0.09], 0.37], [[-0.18, 1.63, -0.12], 0.81]] as [[number, number, number], number][]) {
      lights.set(now(1, bulb), frame(shutter));
      const up = look.lightGroups.lamp.wide.upM;
      expect(up).toBe(0.5);
      expect(wide.position.x).toBe(lights.lamp.position.x);
      expect(wide.position.z).toBe(lights.lamp.position.z);
      expect(wide.position.y).toBeCloseTo(lights.lamp.position.y + up, 12);
      expect(wide.target.position.toArray()).toEqual(lights.lamp.target.position.toArray());
      expect(wide.position.distanceTo(new THREE.Vector3(bulb[0], bulb[1] + up, bulb[2]))).toBeLessThanOrEqual(look.lightGroups.lamp.sourceRadiusM + 1e-9);
      // It stands under the ceiling (the lamp's pivot is on it).
      expect(wide.position.y).toBeLessThan(2.6);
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
});
