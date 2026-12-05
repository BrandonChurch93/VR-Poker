// The live lights on what moves (src/world/lights.ts), with the M144 table lock and the L6c/M151 men's light rig
// (two non-shadow spots per seat anchored at rest geometry with swing-modulated intensity, three per-seat strengths
// read from config/look.json). Checked here without a browser.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { look } from "../src/core/config";
import type { FrameInfo } from "../src/core/world";
import { buildLights, buildSmoke, liveLampCone, liveStrengths, menRigConfig, menSwingGain, SEAT_NAMES, type LightsNow } from "../src/world";

const frame = (shutter = 0): FrameInfo => ({ tick: 0, shutter, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: false });
const now = (lamp: number, bulb: [number, number, number] = [0, 1.61, 0], pivot: [number, number, number] = [0, 2.4, 0]): LightsNow => ({ lamp, neon: 1, bulb, pivot });
const built = () => buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);

describe("the live lights on what moves", () => {
  it("read the M144 table lock and L6c men's rig from config/look.json, with three per-seat strengths", () => {
    const menCfg = menRigConfig();
    expect(menCfg.seats).toEqual({ sal: 1, vince: 1, donnie: 1 });
    expect(look.lightGroups.lamp.wide.strength).toBe(0);
    expect(liveStrengths({ lamp: 1, neon: 1 }).wide).toBe(0);
    expect(liveStrengths({ lamp: 1, neon: 1 }).lamp).toBeCloseTo(2.4 * 3.98 * 0.43, 12);
    expect(liveStrengths({ lamp: 1, neon: 1 }).bounce).toBeCloseTo(2.4 * 0.49, 12);

    const lights = built();
    expect(lights.group.getObjectByName("world.light.lamp-wide")).toBeUndefined();
    let spotCount = 0;
    lights.group.traverse((o) => {
      if ((o as THREE.SpotLight).isSpotLight) spotCount++;
    });
    expect(spotCount).toBe(7); // 1 shadowed lamp + 6 non-shadow men spots

    lights.set(now(1), frame());
    for (const seat of SEAT_NAMES) {
      expect(lights.men[seat].top.intensity).toBeCloseTo(menCfg.top.strength, 12);
      expect(lights.men[seat].fill.intensity).toBeCloseTo(menCfg.fill.strength, 12);
      expect(lights.men[seat].top.color.getHexString()).toBe(new THREE.Color(look.lightGroups.lamp.colour).getHexString());
      expect(lights.men[seat].fill.color.getHexString()).toBe(new THREE.Color(look.lightGroups.lamp.colour).getHexString());
    }

    // Changing one seat's strength affects only that seat.
    const kept = menCfg.seats.vince;
    try {
      menCfg.seats.vince = 0.5;
      lights.set(now(1), frame());
      expect(lights.men.vince.top.intensity).toBeCloseTo(menCfg.top.strength * 0.5, 12);
      expect(lights.men.vince.fill.intensity).toBeCloseTo(menCfg.fill.strength * 0.5, 12);
      expect(lights.men.sal.top.intensity).toBeCloseTo(menCfg.top.strength, 12);
      expect(lights.men.donnie.top.intensity).toBeCloseTo(menCfg.top.strength, 12);
    } finally {
      menCfg.seats.vince = kept;
    }
  });

  it("throw one shadow, the lamp's own: none of the six men spots cast shadows at any lamp level", () => {
    const lights = built();
    for (const level of [1, 0.4, 0]) {
      lights.set(now(level), frame());
      expect(lights.lamp.castShadow, `lamp at ${level}`).toBe(level > 0);
      for (const seat of SEAT_NAMES) {
        expect(lights.men[seat].top.castShadow, `${seat}.top at ${level}`).toBe(false);
        expect(lights.men[seat].fill.castShadow, `${seat}.fill at ${level}`).toBe(false);
      }
      const casting: string[] = [];
      lights.group.traverse((o) => {
        if ((o as THREE.Light).isLight && o.castShadow) casting.push(o.name);
      });
      expect(casting, `at ${level}`).toEqual(level > 0 ? ["world.light.lamp"] : []);
    }
  });

  it("put the men's rig, lamp, and bounce out when the lamp is out, and leave neon and fill unchanged", () => {
    const lights = built();
    lights.set(now(1), frame());
    const on = {
      neon: lights.neon.intensity,
      fill: (lights.group.getObjectByName("world.light.fill") as THREE.Light).intensity,
    };
    lights.set(now(0), frame());
    expect(lights.lamp.intensity).toBe(0);
    expect(lights.wide.intensity).toBe(0);
    for (const seat of SEAT_NAMES) {
      expect(lights.men[seat].top.intensity).toBe(0);
      expect(lights.men[seat].fill.intensity).toBe(0);
    }
    expect((lights.group.getObjectByName("world.light.lamp-bounce") as THREE.Light).intensity).toBe(0);
    expect(lights.neon.intensity).toBe(on.neon);
    expect((lights.group.getObjectByName("world.light.fill") as THREE.Light).intensity).toBe(on.fill);
    expect(on.fill).toBe(look.lightGroups.fill.live);
    expect(look.lightGroups.fill.live).toBe(1.5);
  });

  it("anchor men's rig geometry at rest across lamp swing while modulating intensity toward/away from the bulb", () => {
    const lights = built();
    const restBulb: [number, number, number] = [0, 1.61, 0];
    const pivot: [number, number, number] = [0, 2.4, 0];
    lights.set(now(1, restBulb, pivot), frame());
    const restPositions = Object.fromEntries(
      SEAT_NAMES.map((s) => [s, { top: lights.men[s].top.position.toArray(), fill: lights.men[s].fill.position.toArray(), topT: lights.men[s].top.target.position.toArray(), fillT: lights.men[s].fill.target.position.toArray() }]),
    );

    // Swing toward Sal (-Z): Sal gains light, positions stay anchored.
    const knockSalBulb: [number, number, number] = [0, 2.4 - 0.79 * Math.cos(0.154), -0.79 * Math.sin(0.154)];
    lights.set(now(1, knockSalBulb, pivot), frame());
    expect(menSwingGain(knockSalBulb, pivot, "sal")).toBeGreaterThan(1);
    expect(menSwingGain(knockSalBulb, pivot, "vince")).toBeCloseTo(1, 12);
    expect(menSwingGain(knockSalBulb, pivot, "donnie")).toBeCloseTo(1, 12);
    for (const seat of SEAT_NAMES) {
      for (let i = 0; i < 3; i++) {
        expect(lights.men[seat].top.position.toArray()[i]).toBeCloseTo(restPositions[seat].top[i], 12);
        expect(lights.men[seat].fill.position.toArray()[i]).toBeCloseTo(restPositions[seat].fill[i], 12);
        expect(lights.men[seat].top.target.position.toArray()[i]).toBeCloseTo(restPositions[seat].topT[i], 12);
        expect(lights.men[seat].fill.target.position.toArray()[i]).toBeCloseTo(restPositions[seat].fillT[i], 12);
      }
    }

    // Swing toward Donnie (+X): Donnie gains light, Vince loses light, Sal unchanged, positions stay anchored.
    const maxDonnieBulb: [number, number, number] = [0.79 * Math.sin(0.6), 2.4 - 0.79 * Math.cos(0.6), 0];
    lights.set(now(1, maxDonnieBulb, pivot), frame());
    expect(menSwingGain(maxDonnieBulb, pivot, "donnie")).toBeGreaterThan(1);
    expect(menSwingGain(maxDonnieBulb, pivot, "vince")).toBeLessThan(1);
    expect(menSwingGain(maxDonnieBulb, pivot, "sal")).toBeCloseTo(1, 12);
    expect(lights.men.vince.top.intensity).toBeLessThan(menRigConfig().top.strength);
    expect(lights.men.donnie.top.intensity).toBeGreaterThan(menRigConfig().top.strength);
  });

  it("read the bounce from config/look.json: lamp level * baked * bounce.strength", () => {
    const lights = built();
    lights.set(now(0.5), frame());
    const bounce = lights.group.getObjectByName("world.light.lamp-bounce") as THREE.Light;
    expect(bounce.intensity).toBeCloseTo(0.5 * look.lightGroups.lamp.baked * look.lightGroups.lamp.bounce.strength, 12);
    expect(liveStrengths({ lamp: 0.5, neon: 1 }).bounce).toBe(bounce.intensity);
  });

  it("give the live spot its M144 cone (38 deg, 0.22) while leaving angleDegrees (72) and softness (0.55) intact for smoke and bake", () => {
    const lampCfg = look.lightGroups.lamp;
    expect(lampCfg.angleDegrees).toBe(72);
    expect(lampCfg.softness).toBe(0.55);
    const cone = liveLampCone(lampCfg);
    expect(cone.angleDegrees).toBe(38);
    expect(cone.softness).toBe(0.22);
    expect(cone.shadowFocus).toBe(0.95);
    expect(liveLampCone({ angleDegrees: 72, softness: 0.55, shadowFocus: 0.7 })).toEqual({
      angleDegrees: 72,
      softness: 0.55,
      shadowFocus: 0.7,
    });
    const lights = built();
    expect(lights.lamp.angle).toBeCloseTo(THREE.MathUtils.degToRad(38), 12);
    expect(lights.lamp.penumbra).toBe(0.22);
    expect(lights.lamp.shadow.focus).toBe(0.95);
    // Smoke still reads angleDegrees (72) and softness (0.55).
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
  });

  it("caps neon reach to reachWhenLitM when the lamp is on and restores reachM when lamp is out (B574)", () => {
    const lights = built();
    const reachLit = (look.lightGroups.neon as { reachWhenLitM: number }).reachWhenLitM;
    expect(reachLit).toBeGreaterThan(0);
    expect(reachLit).toBeLessThan(look.lightGroups.neon.reachM);
    lights.set(now(1), frame());
    expect(lights.neon.distance).toBeCloseTo(reachLit, 12);
    lights.set(now(0), frame());
    expect(lights.neon.distance).toBeCloseTo(look.lightGroups.neon.reachM, 12);
  });

  it("enables 512 head shadows on men.<who>.top only on film tier with lamp on, keeping rough unshadowed and lamp map untouched (B588)", () => {
    const lights = built();
    const filmFrame = (): FrameInfo => ({ ...frame(), tier: "film" });
    lights.set(now(1), filmFrame());
    expect(lights.lamp.shadow.mapSize.x).toBe(2048);
    expect(lights.lamp.shadow.mapSize.y).toBe(2048);
    for (const seat of SEAT_NAMES) {
      expect(lights.men[seat].top.castShadow).toBe(true);
      expect(lights.men[seat].top.shadow.mapSize.x).toBe(512);
      expect(lights.men[seat].top.shadow.mapSize.y).toBe(512);
      expect(lights.men[seat].fill.castShadow).toBe(false);
    }
    lights.set(now(0), filmFrame());
    for (const seat of SEAT_NAMES) {
      expect(lights.men[seat].top.castShadow).toBe(false);
    }
    lights.set(now(1), frame());
    for (const seat of SEAT_NAMES) {
      expect(lights.men[seat].top.castShadow).toBe(false);
    }
  });

  it("uses a 1024x1024 lamp shadow map on rough tier and keeps 2048x2048 on film tier (B784-3)", () => {
    const lights = built();
    lights.set(now(1), frame());
    expect(lights.lamp.shadow.mapSize.x).toBe(1024);
    expect(lights.lamp.shadow.mapSize.y).toBe(1024);
    lights.set(now(1), { ...frame(), tier: "film" });
    expect(lights.lamp.shadow.mapSize.x).toBe(2048);
    expect(lights.lamp.shadow.mapSize.y).toBe(2048);
    lights.set(now(1), frame());
    expect(lights.lamp.shadow.mapSize.x).toBe(1024);
    expect(lights.lamp.shadow.mapSize.y).toBe(1024);
  });
});
